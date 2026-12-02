// Cambios de los docentes del 2/12/2026 · capturas antes y después, acostado (844×390) y parado (390×844).
//   NODE_PATH=<puppeteer-core> node herramientas/cambios-2-12/capturar.js <carpeta> <base>
// <base> es la raíz del sitio servida por http (por ejemplo la versión anterior en otro puerto).
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2], BASE = process.argv[3];
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const VISTAS = [['h', 844, 390], ['v', 390, 844]];
const dormir = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });
const JUEGO = [   // [nombre, pantalla, espera (ms), acción opcional]
  ['p1-01', 'P1-01', 9000], ['p1-02', 'P1-02', 6000], ['p1-03', 'P1-03', 5000],
  ['p2-01', 'P2-01', 7000], ['p2-01-conteo', 'P2-01', 7000, 'contar'], ['p2-02', 'P2-02', 6000], ['p2-03', 'P2-03', 9000],
  ['p3-02', 'P3-02', 5000], ['p4-02', 'P4-02', 6000], ['p4-03', 'P4-03', 6000], ['p5-01', 'P5-01', 6000], ['fin', 'fin', 6000], ['pausa', 'P2-02', 4000, 'pausa']];
const SITIO = [
  ['mapa', '#/descubrir/1', 2500], ['mapa-tesoros', '#/descubrir/1', 2500, 'pop'], ['mundos', '#/descubrir', 2000],
  ['modulo', '#/descubrir/1/mddi/1g-01', 9000], ['guias', '#/proyectar/guias', 2000], ['guia-m1', '#/proyectar/guias/1g-01?tab=actividades', 2000],
  ['aprendizajes', '#/proyectar/aprendizajes', 2000], ['estar-cerca', '#/acompanar/estar-cerca', 2000]];
(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const errores = [];
  for (const [o, W, H] of VISTAS) {
    const page = await browser.newPage();
    page.on('pageerror', e => errores.push(`${o}: ${e.message}`));
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true });
    for (const [n, p, ms, acc] of JUEGO) {
      await page.goto(BASE + `modulos/1G-M01-tesoros-en-el-ibera.html?p=${p}&prueba&c=${Date.now()}`, { waitUntil: 'networkidle2' });
      await dormir(ms);
      if (acc === 'contar') { await page.evaluate(() => document.querySelectorAll('.pichon').forEach(e => e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })))); await dormir(1500); }
      if (acc === 'pausa') { await page.evaluate(() => document.querySelector('#btnPausa').click()); await dormir(800); }
      await page.screenshot({ path: path.join(OUT, `${n}-${o}.png`) });
    }
    await page.goto(BASE + 'index.html', { waitUntil: 'networkidle2' });
    await page.evaluate(() => { try { const s = JSON.parse(localStorage.getItem('educaplay_estado') || '{}'); } catch (e) {} });
    for (const [n, h, ms, acc] of SITIO) {
      await page.goto(BASE + 'index.html' + h, { waitUntil: 'networkidle2' });
      await page.evaluate(() => { if (typeof state !== 'undefined' && !state.me) { state.me = 'garza'; try { guardar(); } catch (e) {} route(); } });
      await dormir(ms);
      if (acc === 'pop') { await page.evaluate(() => { openPop('n1'); }); await dormir(1500); }
      await page.screenshot({ path: path.join(OUT, `sitio-${n}-${o}.png`), fullPage: n !== 'modulo' && n !== 'mapa-tesoros' && n !== 'mapa' });
    }
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'errores.txt'), errores.join('\n'));
  console.log('capturas en', OUT, '· errores:', errores.length); errores.slice(0, 10).forEach(e => console.log('  ', e));
})();
