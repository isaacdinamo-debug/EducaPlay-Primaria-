// Lo que baja un chico al abrir cada módulo dentro del sitio (9/12/2026), servido como GitHub Pages
// (gzip, max-age=600; herramientas/auditoria-proyecto-2026-12/medir/servidor_pages.js), sin caché ni service worker.
//   - «arranque»: desde abrir #/descubrir/<grado>/mddi/<módulo> hasta que la primera pantalla del juego
//     tiene todas sus imágenes y la red queda quieta 1,5 s;
//   - «primer minuto»: lo que siguió bajando con el juego abierto y sin tocar nada (sprites, voces, videos).
// Con red normal y con 3G (0,75 Mbit/s, 300 ms, CPU 4× más lenta). El juego completo se mide con
// recorrido_chico.js (de la auditoría) y la precarga sin red con medir_peso.js.
//   NODE_PATH=…/node_modules node herramientas/peso-7-grados/arranque_modulos.js [normal] [3g]
// Variables: RAIZ (árbol a servir; por defecto el repo), MODULOS («1g-01,2g-01»), MEDIR_OUT.
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const levantar = require('../auditoria-proyecto-2026-12/medir/servidor_pages.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const SALIDA = process.env.MEDIR_OUT || path.join(__dirname, 'datos/arranque.json');
const PUERTO = 8797, BASE = `http://localhost:${PUERTO}/EducaPlay-Primaria-/`;
const dormir = ms => new Promise(r => setTimeout(r, ms));
const REDES = { normal: null, '3g': { offline: false, latency: 300, downloadThroughput: 0.75e6 / 8, uploadThroughput: 0.25e6 / 8 } };
const MODULOS = (process.env.MODULOS || '1g-01,1g-02,2g-01,2g-02').split(',');
const redes = process.argv.slice(2).length ? process.argv.slice(2) : ['normal', '3g'];

const tipoDe = u => { const e = (u.split('?')[0].match(/\.(\w+)$/) || [, ''])[1].toLowerCase();
  if (['webp', 'avif', 'png', 'jpg', 'svg'].includes(e)) return 'imagenes'; if (e === 'mp3') return 'voces'; if (['webm', 'mp4'].includes(e)) return 'video';
  if (e === 'woff2') return 'fuentes'; if (['html', 'js', 'css'].includes(e)) return 'codigo'; return 'otros'; };
function resumen(pedidos, desde, hasta = Infinity) {
  const l = [...pedidos.values()].filter(p => p.url && p.bytes > 0 && p.t >= desde && p.t <= hasta);
  const porTipo = {}; for (const p of l) porTipo[tipoDe(p.url)] = (porTipo[tipoDe(p.url)] || 0) + p.bytes;
  return { pedidos: l.length, KB: Math.round(l.reduce((a, p) => a + p.bytes, 0) / 1024), porTipoKB: Object.fromEntries(Object.entries(porTipo).map(([k, v]) => [k, Math.round(v / 1024)])),
    mayores: l.sort((a, b) => b.bytes - a.bytes).slice(0, 12).map(p => [p.url.replace(BASE, '').split('?')[0], Math.round(p.bytes / 1024)]) };
}

(async () => {
  const srv = await levantar(PUERTO);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio', '--disable-audio-output'] });
  const out = fs.existsSync(SALIDA) ? JSON.parse(fs.readFileSync(SALIDA)) : {};
  out.fecha = new Date().toISOString(); out.raiz = process.env.RAIZ ? 'RAIZ externa' : 'repo';
  for (const red of redes) for (const m of MODULOS) {
    const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
    await page.setBypassServiceWorker(true);
    await page.setViewport({ width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true });   // celular apaisado
    const cdp = await page.target().createCDPSession(); await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    if (REDES[red]) { await cdp.send('Network.emulateNetworkConditions', REDES[red]); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); }
    const pedidos = new Map(); let ultimo = Date.now();
    cdp.on('Network.requestWillBeSent', () => { ultimo = Date.now(); });
    cdp.on('Network.responseReceived', e => { const p = pedidos.get(e.requestId) || {}; p.url = e.response.url; pedidos.set(e.requestId, p); });
    cdp.on('Network.loadingFinished', e => { const p = pedidos.get(e.requestId) || {}; p.bytes = e.encodedDataLength; p.t = Date.now(); pedidos.set(e.requestId, p); ultimo = Date.now(); });
    await page.evaluateOnNewDocument(() => { try { localStorage.setItem('educaplay-primaria-v2', JSON.stringify({ me: 'garza' })); } catch (e) {} });
    const t0 = Date.now(); const g = m[0];
    try {
      await page.goto(BASE + `index.html#/descubrir/${g}/mddi/${m}`, { waitUntil: 'domcontentloaded', timeout: 300000 });
      const fr = await (await page.waitForSelector('iframe', { timeout: 300000 })).contentFrame();
      await fr.waitForFunction(() => document.readyState === 'complete' && [...document.images].filter(i => i.getBoundingClientRect().width > 0).every(i => i.complete), { timeout: 300000, polling: 300 });
      while (Date.now() - ultimo < 1500 && Date.now() - t0 < 300000) await dormir(250);
      const tArranque = Date.now();
      const arranque = resumen(pedidos, 0, tArranque);
      await dormir(red === 'normal' ? 60000 : 30000);
      out[red + ':' + m] = { segundosArranque: +((tArranque - t0) / 1000).toFixed(1), arranque, despues: resumen(pedidos, tArranque + 1), total: resumen(pedidos, 0) };
      console.log(red, m, out[red + ':' + m].segundosArranque, 's', arranque.KB, 'KB arranque', out[red + ':' + m].total.KB, 'KB con el primer minuto');
    } catch (e) { out[red + ':' + m] = { error: e.message, hastaAhora: resumen(pedidos, 0) }; console.log(red, m, 'ERROR', e.message); }
    await ctx.close();
    fs.mkdirSync(path.dirname(SALIDA), { recursive: true }); fs.writeFileSync(SALIDA, JSON.stringify(out, null, 1));
  }
  await browser.close(); srv.close();
})();
