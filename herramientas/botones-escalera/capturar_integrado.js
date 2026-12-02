// Familia «Entrar» integrada (estilo A): antes (main sin el cambio) y después, en pantalla real.
//   python3 -m http.server 8797 --bind 127.0.0.1   (este cambio)   y  8798 (main sin el cambio)
//   NODE_PATH=<puppeteer-core> node herramientas/botones-escalera/capturar_integrado.js
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const LADOS = { antes: 'http://127.0.0.1:8798/', despues: 'http://127.0.0.1:8797/' };
const OUT = path.join(__dirname, 'capturas-integrado');
const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const TAM = [[390, 844], [844, 390], [1366, 768]];
const d = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CH, headless: 'new', args: ['--mute-audio'] });
  const errores = [], faltan = [], medidas = {};
  for (const [lado, BASE] of Object.entries(LADOS)) for (const [W, H] of TAM) {
    const eti = `${W}x${H}`, movil = W < 1100;
    const page = await browser.newPage();
    page.on('pageerror', e => errores.push(`${lado} ${eti}: ${e.message}`));
    page.on('response', r => { if (r.status() >= 400 && !r.url().includes('favicon')) faltan.push(`${lado} ${eti}: ${r.status()} ${r.url()}`); });
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1.5, isMobile: movil, hasTouch: movil });
    await page.goto(BASE + 'index.html#/inicio', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => localStorage.setItem('educaplay-primaria-v2', JSON.stringify({ me: 'guacamayo', vozVersion: 1, voz: false })));
    const ir = async h => { await page.goto(BASE + 'index.html?c=' + Date.now() + h, { waitUntil: 'networkidle2' }); await d(1300); };
    const foto = async (n, sel, block = 'center') => { if (sel) await page.evaluate((s, b) => document.querySelector(s)?.scrollIntoView({ block: b }), sel, block); await d(500);
      await page.screenshot({ path: path.join(OUT, `${n}-${lado}-${eti}.png`) }); };
    const recorte = async (n, sel) => { const r = await page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x + scrollX - 22, y: r.y + scrollY - 22, width: r.width + 44, height: r.height + 44 }; }, sel);
      await page.screenshot({ path: path.join(OUT, `${n}-${lado}.png`), clip: r }); };
    await ir('#/descubrir'); await foto('descubrir', '.gcard.g1', W > H && movil ? 'start' : 'center');
    medidas[`${lado} ${eti}`] = await page.evaluate(() => { const b = document.querySelector('.gcard.g1 .gir'), cs = getComputedStyle(b);
      return { fondo: cs.getPropertyValue('--ficha-color').trim(), alto: Math.round(b.getBoundingClientRect().height), flecha: !!b.querySelector('svg,.ico'), desborde: document.documentElement.scrollWidth > innerWidth }; });
    if (eti === '1366x768') {   // estados con mouse y teclado de verdad
      await recorte('estado-normal', '.gcard.g1 .gir');
      await page.hover('.gcard.g1'); await d(600); await recorte('estado-hover', '.gcard.g1 .gir');
      await page.mouse.down(); await d(300); await recorte('estado-active', '.gcard.g1 .gir'); await page.mouse.up();
      await ir('#/descubrir'); await page.mouse.move(5, 5);
      await page.evaluate(() => document.activeElement?.blur());
      for (let i = 0; i < 30; i++) { await page.keyboard.press('Tab'); if (await page.evaluate(() => document.activeElement?.classList.contains('g1'))) break; }
      await d(500); await recorte('estado-focus', '.gcard.g1 .gir');
    }
    await ir('#/inicio'); await foto('inicio', '.door.descubrir .door-go');
    await ir('#/descubrir/1'); await page.evaluate(() => { window.nodeStatus = () => 'hecho'; openPop(WORLDS[1].nodes[0].id); }); await d(900);
    await page.screenshot({ path: path.join(OUT, `mapa-${lado}-${eti}.png`) });
    await ir('#/proyectar'); await foto('proyectar', '.tcard', 'start');
    await ir('#/acompanar'); await foto('acompanar', '.tcard', 'start');
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(__dirname, 'medidas-integrado.json'), JSON.stringify(medidas, null, 1));
  console.log(JSON.stringify(medidas));
  console.log(errores.length ? 'Errores: ' + errores.join(' | ') : 'Sin errores de JS.', faltan.length ? 'Faltan: ' + faltan.join(' | ') : 'Sin pedidos fallidos.');
})().catch(e => { console.error(e); process.exit(1); });
