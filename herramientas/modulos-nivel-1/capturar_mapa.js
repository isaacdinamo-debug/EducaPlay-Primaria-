// Captura el mapa de 2.º (#/descubrir/2) en apaisado y parado. Uso: node capturar_mapa.js <carpeta>
const puppeteer = require('puppeteer-core'), path = require('path'), fs = require('fs');
const BASE = process.env.MEDIR_BASE || 'http://localhost:8791/';
const OUT = process.argv[2] || path.join(__dirname, 'mapa'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio'] });
  for (const [W, H] of [[1366, 768], [390, 844]]) {
    const p = await b.newPage(); const err = [];
    p.on('pageerror', e => err.push(e.message));
    await p.setViewport({ width: W, height: H, isMobile: W < 1100, hasTouch: W < 1100 });
    await p.goto(BASE + 'index.html#/descubrir/2', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1500));
    // si pide elegir compañero, toca el primero
    await p.evaluate(() => { const c = [...document.querySelectorAll('button, [role=button], a')].find(e => /Yrupe/.test(e.textContent)); if (c) c.click(); });
    await new Promise(r => setTimeout(r, 1500));
    if (!/descubrir\/2/.test(await p.evaluate(() => location.hash))) { await p.goto(BASE + 'index.html#/descubrir/2', { waitUntil: 'networkidle2' }); }
    await new Promise(r => setTimeout(r, 2500));
    await p.screenshot({ path: path.join(OUT, `mapa2-${W}x${H}.png`) });
    console.log(W, H, err.join(' | ') || 'sin errores'); await p.close();
  }
  await b.close();
})();
