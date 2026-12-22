// Peso hasta el primer botón (vuelta 2, común). Navegador mudo, perfil nuevo en cada juego (caché vacía, sin service worker)
// y la red de un celular con 3G rápido (1,6 Mbps, 150 ms), como en las pruebas de voces. Cuenta los bytes que llegan por la
// red hasta que se ve el botón de la portada (COMENZAR / EMPEZAR / JUGAR, visible y habilitado).
//   BASE=http://localhost:<PUERTO>/ node primer_boton.js <salida.json> [juego…]
const puppeteer = require('puppeteer-core'), fs = require('fs'), os = require('os'), path = require('path');
const BASE = process.env.BASE, CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const H = {'1g-m01':'1G-M01-tesoros-en-el-ibera.html','1g-m02':'1G-M02-una-pista-una-aventura.html','1g-m03':'1G-M03-en-el-camalotal.html','2g-m01':'2G-M01-cuidado-con-el-tronco-que-respira.html','2g-m02':'2G-M02-mision-en-las-alturas.html','2g-m03':'2G-M03-adivina-adivinador.html'};
const TAM = [[390, 844], [1366, 768]];
const dormir = ms => new Promise(r => setTimeout(r, ms));
(async () => { const [salida, ...js] = process.argv.slice(2); const out = {};
  for (const j of (js.length ? js : Object.keys(H))) for (const [W, Hh] of TAM) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pb-'));
    const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', userDataDir: dir, args: ['--mute-audio'] });
    const p = await b.newPage(); await p.setViewport({ width: W, height: Hh, isMobile: W < 700, hasTouch: W < 700 });
    const cdp = await p.createCDPSession(); await cdp.send('Network.enable'); await cdp.send('Network.setBypassServiceWorker', { bypass: true });
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
    const ped = new Map(); let t0 = 0, tB = null, llegado = 0;
    cdp.on('Network.requestWillBeSent', e => { if (!e.request.url.startsWith('data:')) ped.set(e.requestId, { url: e.request.url.replace(BASE, '').split('?')[0], ini: Date.now() - t0, kb: 0 }); });
    /* lo recibido de cada pedido mientras no se ve el botón; al terminar vale el total (el documento no avisa por partes) */
    cdp.on('Network.dataReceived', e => { const q = ped.get(e.requestId); if (q && tB === null) q.kb += e.encodedDataLength / 1000; });
    cdp.on('Network.loadingFinished', e => { const q = ped.get(e.requestId); if (q && tB === null) q.kb = Math.max(q.kb, e.encodedDataLength / 1000); });
    t0 = Date.now(); const nav = p.goto(BASE + 'modulos/' + H[j], { waitUntil: 'domcontentloaded', timeout: 120000 }).catch(() => {});
    for (let i = 0; i < 1200 && tB === null; i++) {
      const hay = await p.evaluate(() => [...document.querySelectorAll('button,[role=button]')].some(b => { if (!/COMENZAR|EMPEZAR|JUGAR/i.test(b.textContent)) return false; const r = b.getBoundingClientRect(), s = getComputedStyle(b); return r.width > 30 && r.bottom > 0 && r.top < innerHeight && s.visibility !== 'hidden' && +s.opacity > .5 && !b.disabled; })).catch(() => false);
      if (hay) { tB = Date.now() - t0; llegado = [...ped.values()].reduce((s, q) => s + q.kb * 1000, 0); break; } await dormir(25); }
    await nav; await dormir(300);
    const lista = [...ped.values()].filter(q => q.kb > 0).sort((a, b) => b.kb - a.kb);
    out[`${j}-${W}`] = { msBoton: tB, kbHastaBoton: +(llegado / 1000).toFixed(1), pedidos: lista.length, mayores: lista.slice(0, 12).map(q => [q.url, +q.kb.toFixed(1)]) };
    console.log(j, W, 'botón a', tB, 'ms', out[`${j}-${W}`].kbHastaBoton, 'KB', lista.length, 'pedidos');
    await Promise.race([b.close(), dormir(4000)]); try { b.process().kill('SIGKILL'); } catch (e) {} fs.rmSync(dir, { recursive: true, force: true });
  }
  if (salida) fs.writeFileSync(salida, JSON.stringify(out, null, 1)); process.exit(0); })();
