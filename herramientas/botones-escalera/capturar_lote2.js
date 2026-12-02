// Lote del 2/12 en pantalla real: orejas de Kapi sobre el aro del botón de ayuda, Kapi lejos del nido (P2-01),
// el nido de P5-01 entero (sin la «franja»), la pose «busca» sin la elipse de arena (P1-01) y la escalera de Kapi.
// Antes = main sin el cambio (8798), después = este cambio (8797).
//   NODE_PATH=<puppeteer-core> node herramientas/botones-escalera/capturar_lote2.js
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const LADOS = { antes: 'http://127.0.0.1:8798/', despues: 'http://127.0.0.1:8797/' };
const OUT = path.join(__dirname, 'capturas-lote2');
const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const d = ms => new Promise(r => setTimeout(r, ms));
const TAM_JUEGO = [[390, 844], [844, 390], [768, 1024], [1024, 768], [1366, 768]];
const TAM_SITIO = [[390, 844], [844, 390], [1366, 768]];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CH, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const errores = [], faltan = [], recortes = {}, medidas = {};
  const nueva = async (lado, W, H) => { const page = await browser.newPage(); const eti = `${lado} ${W}x${H}`;
    page.on('pageerror', e => errores.push(`${eti}: ${e.message}`));
    page.on('response', r => { if (r.status() >= 400 && !r.url().includes('favicon')) faltan.push(`${eti}: ${r.status()} ${r.url()}`); });
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1.5, isMobile: W < 1100, hasTouch: W < 1100 }); return page; };
  const rect = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }, sel);
  for (const [lado, BASE] of Object.entries(LADOS)) {
    for (const [W, H] of TAM_JUEGO) {
      const eti = `${W}x${H}`, page = await nueva(lado, W, H);
      const abrir = async p => { await page.goto(BASE + `modulos/1G-M01-tesoros-en-el-ibera.html?p=${p}&subs=0&prueba&c=${Date.now()}`, { waitUntil: 'networkidle2' }); };
      const quieto = () => page.waitForFunction(() => !document.querySelector('.pj.camina, .pj.vuela'), { timeout: 10000, polling: 100 }).catch(() => {});
      // P1-01: Kapi busca el mapa (pose «busca») y el botón de ayuda
      await abrir('P1-01'); await d(2600);
      await page.screenshot({ path: path.join(OUT, `p101-${lado}-${eti}.png`) });
      recortes[`p101-${lado}-${eti}`] = { ayuda: await rect(page, '#ayuda'), kapi: await rect(page, '#escena .pj[data-tipo=kapi]') };
      // P2-01: el árbol de los nidos
      await abrir('P2-01'); await page.waitForFunction(() => document.querySelectorAll('.pichon').length, { timeout: 30000 }); await d(1500); await quieto(); await d(800);
      await page.screenshot({ path: path.join(OUT, `p201-${lado}-${eti}.png`) });
      // P5-01: el nido grande
      await abrir('P5-01'); await page.waitForFunction(() => document.querySelector('.consigna'), { timeout: 60000 }).catch(() => {}); await d(1500); await quieto(); await d(600);
      await page.screenshot({ path: path.join(OUT, `p501-${lado}-${eti}.png`) });
      medidas[`${lado} ${eti}`] = await page.evaluate(() => { const e = document.querySelector('#escena').getBoundingClientRect(), n = document.querySelector('#escena img[src*="nido.webp"]').getBoundingClientRect();
        return { nidoSobraAbajo: Math.round(n.bottom - e.bottom) }; });
      await page.close();
    }
    for (const [W, H] of TAM_SITIO) {
      const eti = `${W}x${H}`, page = await nueva(lado, W, H);
      await page.goto(BASE + 'index.html#/inicio', { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => localStorage.setItem('educaplay-primaria-v2', JSON.stringify({ me: 'guacamayo', vozVersion: 1, voz: false })));
      await page.goto(BASE + 'index.html?c=' + Date.now() + '#/acompanar/habitar/autonomia', { waitUntil: 'networkidle2' }); await d(1200);
      await page.evaluate(() => { const b = [...document.querySelectorAll('.hab-item.j')].find(b => b.textContent.toLowerCase().includes('escalera')); b && b.click(); }); await d(900);
      await page.evaluate(() => { hjAccion('2'); HJ.cola = []; HJ.actual = null; hjPintar(); }); await d(900);
      await page.evaluate(() => document.querySelector('.hj-esc')?.scrollIntoView({ block: 'center' })); await d(600);
      await page.screenshot({ path: path.join(OUT, `escalera-${lado}-${eti}.png`) });
      if (lado === 'despues') medidas[`escalera ${eti}`] = await page.evaluate(() => {
        const k = document.querySelector('.hj-col .hj-pj.mini img'), b = k && k.closest('.hj-col').querySelector('.hj-esc-b');
        return { kapiAire: k && b ? Math.round(b.getBoundingClientRect().top - k.getBoundingClientRect().bottom) : null,
          rotulosQueSeSalen: [...document.querySelectorAll('.hj-esc-b span')].filter(s => s.scrollWidth > s.clientWidth + 1 || s.getBoundingClientRect().bottom > s.closest('button').getBoundingClientRect().bottom + 1).map(s => s.textContent),
          iconos: [...document.querySelectorAll('.hj-esc-ico')].filter(i => i.naturalWidth).length, desborde: document.documentElement.scrollWidth > innerWidth }; });
      await page.close();
    }
  }
  await browser.close();
  fs.writeFileSync(path.join(__dirname, 'medidas-lote2.json'), JSON.stringify({ medidas, recortes }, null, 1));
  console.log(JSON.stringify(medidas));
  console.log(errores.length ? 'Errores: ' + errores.join(' | ') : 'Sin errores de JS.', faltan.length ? 'Faltan: ' + faltan.join(' | ') : 'Sin pedidos fallidos.');
})().catch(e => { console.error(e); process.exit(1); });
