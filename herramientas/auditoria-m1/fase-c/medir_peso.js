// Fase C · peso y red: cuánto se baja hasta poder jugar, qué es, y cuánto tarda con red móvil.
// También prueba que el módulo 1 se pueda volver a abrir y jugar sin conexión después de la primera visita.
//   python3 -m http.server 8791   (desde la raíz del sitio)
//   NODE_PATH=<puppeteer-core> node herramientas/auditoria-m1/fase-c/medir_peso.js [salida.json]
// Las cifras son bytes transferidos sin compresión del servidor (python http.server no comprime).
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const BASE = process.env.MEDIR_BASE || 'http://localhost:8791/';
const OUT = process.argv[2] || path.join(__dirname, 'medidas.json');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dormir = ms => new Promise(r => setTimeout(r, ms));
// perfiles de red (Chrome DevTools): «4G lenta» y «3G rápida»
const REDES = {
  '4g-lenta': { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 0.75e6 / 8 },
  '3g': { offline: false, latency: 300, downloadThroughput: 0.75e6 / 8, uploadThroughput: 0.25e6 / 8 }
};

async function abrir(browser, { red, vista = [1024, 768], conSW = false } = {}) {
  const ctx = await browser.createBrowserContext();   // perfil limpio: sin caché ni service worker
  const page = await ctx.newPage();
  // para contar bytes se saltea el service worker: lo que él pide no se ve desde la página (en la primera visita
  // baja lo mismo; la precarga del módulo empieza recién cuando ya se puede jugar)
  if (!conSW) await page.setBypassServiceWorker(true);
  await page.setViewport({ width: vista[0], height: vista[1], deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const cdp = await page.target().createCDPSession(); await cdp.send('Network.enable');
  if (red) { await cdp.send('Network.emulateNetworkConditions', REDES[red]); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); }
  const pedidos = new Map(); let bytes = 0;
  cdp.on('Network.responseReceived', e => { const p = pedidos.get(e.requestId) || {}; p.url = e.response.url; p.tipo = e.type; pedidos.set(e.requestId, p); });
  cdp.on('Network.loadingFinished', e => { const p = pedidos.get(e.requestId) || {}; p.bytes = e.encodedDataLength; bytes += e.encodedDataLength; pedidos.set(e.requestId, p); });
  return { ctx, page, cdp, pedidos, total: () => bytes };
}
const resumen = pedidos => {
  const l = [...pedidos.values()].filter(p => p.url && p.bytes > 0);
  const porTipo = {}; l.forEach(p => { const ext = (p.url.split('?')[0].match(/\.(\w+)$/) || [, 'otro'])[1]; porTipo[ext] = (porTipo[ext] || 0) + p.bytes; });
  return { pedidos: l.length, bytes: l.reduce((a, p) => a + p.bytes, 0), porTipo, mayores: l.sort((a, b) => b.bytes - a.bytes).slice(0, 200).map(p => [p.url.replace(BASE, ''), p.bytes]) };
};

// recorrido de un chico desde la bienvenida hasta poder jugar la actividad 1 (5 toques)
async function recorrido(page) {
  const t0 = Date.now();
  // PAUSA=ms: el chico mira cada pantalla ese tiempo antes de tocar (por defecto toca apenas aparece el botón)
  const toque = async (fr, sel) => { await fr.waitForSelector(sel, { visible: true, timeout: 180000 }); if (process.env.PAUSA) await dormir(+process.env.PAUSA); await fr.click(sel); };
  await page.goto(BASE + 'index.html#/', { waitUntil: 'domcontentloaded', timeout: 180000 });
  await toque(page, '.intro-go'); await dormir(700);
  await toque(page, '.door.descubrir'); await dormir(700);
  await toque(page, '.comp');
  await page.waitForSelector('.gcard', { timeout: 60000 }); await dormir(400);
  await toque(page, '.gcard.g1'); await dormir(900);
  const tToque5 = Date.now(); await toque(page, 'g.node.actual');
  await page.waitForSelector('iframe', { timeout: 60000 }); const fr = await (await page.$('iframe')).contentFrame();
  await fr.waitForFunction(() => typeof S !== 'undefined' && S.id === 'P1-03' && Inact.lista != null, { timeout: 300000, polling: 200 });
  // «se puede jugar»: además, que la canasta, los escondites y las crías ya se vean (imágenes cargadas)
  await fr.waitForFunction(() => [...document.querySelectorAll('#escena img')].every(i => i.complete && i.naturalWidth > 0), { timeout: 300000, polling: 200 });
  return { segundos: (Date.now() - t0) / 1000, desdeElMapa: (Date.now() - tToque5) / 1000 };
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const res = {};
  // 1. del sitio al primer toque de la actividad 1, red local
  { const a = await abrir(browser); const t = await recorrido(a.page); await dormir(500); res.sitioHastaJugar = { ...t, ...resumen(a.pedidos) }; await a.ctx.close(); }
  if (process.env.SOLO === 'recorrido') { fs.writeFileSync(OUT, JSON.stringify(res, null, 1)); console.log('sitio→jugar', res.sitioHastaJugar.bytes, res.sitioHastaJugar.pedidos); await browser.close(); return; }
  // 2. P1-03 directa, en frío
  { const a = await abrir(browser); await a.page.goto(BASE + 'modulos/1G-M01-tesoros-en-el-ibera.html?p=P1-03', { waitUntil: 'networkidle0' }); await dormir(1500); res.p103 = resumen(a.pedidos); await a.ctx.close(); }
  // 3. portada del juego, en frío
  { const a = await abrir(browser); await a.page.goto(BASE + 'modulos/1G-M01-tesoros-en-el-ibera.html', { waitUntil: 'networkidle0' }); await dormir(1500); res.portada = resumen(a.pedidos); await a.ctx.close(); }
  // 4. con red móvil simulada (y CPU ×4): segundos hasta poder jugar
  for (const red of Object.keys(REDES)) { const a = await abrir(browser, { red, vista: [844, 390] }); try { const t = await recorrido(a.page); res['red-' + red] = { ...t, bytes: a.total() }; } catch (e) { res['red-' + red] = { error: e.message.slice(0, 120), bytes: a.total() }; } await a.ctx.close(); }
  // 5. sin conexión: primera visita con red (el chico llega a jugar la actividad 1 y el juego precarga el resto),
  //    después se corta la red y se vuelve a abrir el sitio, el juego dentro del sitio y la última actividad.
  {
    const a = await abrir(browser, { conSW: true });
    await a.page.goto(BASE + 'index.html#/', { waitUntil: 'networkidle2' });
    await a.page.evaluate(() => { state.me = 'garza'; guardar(); });
    await a.page.goto(BASE + 'index.html#/descubrir/1/mddi/1g-01', { waitUntil: 'networkidle2' });
    const t0 = Date.now();
    const lista = await a.page.waitForFunction(async () => { for (const n of await caches.keys()) { const c = await caches.open(n); for (const k of await c.keys()) if (k.url.includes('precarga-modulo-1-lista')) return true; } return false; }, { timeout: 240000, polling: 1000 }).then(() => true).catch(() => false);
    const segPrecarga = (Date.now() - t0) / 1000, bytesPrimeraVisita = a.total();
    await a.cdp.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await a.page.setOfflineMode(true);
    const probar = async (url, ok, marco) => { try { await a.page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 20000 }); await dormir(6000);
      if (marco) { const f = await (await a.page.$('iframe'))?.contentFrame(); if (!f) return 'sin iframe'; return await f.evaluate(ok); }
      return await a.page.evaluate(ok); } catch (e) { return 'error: ' + e.message.slice(0, 80); } };
    const imgsOk = () => [...document.querySelectorAll('#escena img')].every(i => i.complete && i.naturalWidth > 0);
    res.sinRed = {
      precargaCompleta: lista, segundosPrecarga: segPrecarga, bytesPrimeraVisita,
      sitioMapa: await probar('index.html#/descubrir/1', () => !!document.querySelector('g.node')),
      juegoEnElSitio: await probar('index.html#/descubrir/1/mddi/1g-01', () => typeof S !== 'undefined' && !!S.id, true),
      juegoP103: await probar('modulos/1G-M01-tesoros-en-el-ibera.html?p=P1-03', () => typeof S !== 'undefined' && S.id === 'P1-03' && [...document.querySelectorAll('#escena img')].every(i => i.complete && i.naturalWidth > 0)),
      juegoP302: await probar('modulos/1G-M01-tesoros-en-el-ibera.html?p=P3-02', () => typeof S !== 'undefined' && S.id === 'P3-02' && document.querySelectorAll('.tarjeta').length === 4),
      juegoP501: await probar('modulos/1G-M01-tesoros-en-el-ibera.html?p=P5-01', () => typeof S !== 'undefined' && S.id === 'P5-01' && document.querySelectorAll('.pichon').length >= 10),
      vozSinRed: await probar('modulos/1G-M01-tesoros-en-el-ibera.html?p=P1-03', async () => { const r = await fetch('recursos-1g-m01/voces/7f05668e700b5ab0.mp3'); return r.ok && (await r.arrayBuffer()).byteLength > 1000; })
    };
    await a.ctx.close();
  }
  // 6. abrir index.html con doble clic (file://): no hay service worker y el sitio anda igual
  {
    const ctx = await browser.createBrowserContext(), page = await ctx.newPage(); const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.goto('file://' + path.resolve(__dirname, '../../../index.html') + '#/inicio', { waitUntil: 'load' }); await dormir(2000);
    res.dobleClic = { muestra: await page.evaluate(() => document.querySelectorAll('.door').length), serviceWorker: await page.evaluate(() => 'serviceWorker' in navigator && !!navigator.serviceWorker.controller), errores: errs };
    await ctx.close();
  }
  fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
  const mb = b => (b / 1048576).toFixed(2) + ' MB';
  console.log('sitio→jugar', mb(res.sitioHastaJugar.bytes), res.sitioHastaJugar.pedidos, 'pedidos', res.sitioHastaJugar.segundos + ' s',
    '| P1-03', mb(res.p103.bytes), '| portada', (res.portada.bytes / 1024).toFixed(0) + ' KB',
    '| 4G lenta', res['red-4g-lenta'].segundos || res['red-4g-lenta'].error, '| 3G', res['red-3g'].segundos || res['red-3g'].error, '| sin red', JSON.stringify(res.sinRed), '| doble clic', JSON.stringify(res.dobleClic));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
