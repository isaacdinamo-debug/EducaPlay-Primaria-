// Capturas de las 17 pantallas de 1G-M01 a 390 × 844 y 1366 × 768 (item 207, integración).
//   PUERTO=8811 node herramientas/rediseno-2026-12-16/integracion/capturar.js <carpeta-salida> [P1-02 ...]
// Guarda PNG; integrar.py las pasa a WebP para la lámina.
const puppeteer = require('puppeteer-core');
const path = require('path'), fs = require('fs');
const levantar = require('../../auditoria-proyecto-2026-12/medir/servidor_pages.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = +process.env.PUERTO || 8811;
const SAL = path.resolve(process.argv[2] || '/tmp/integ/cap');
const PANT = process.argv.slice(3).length ? process.argv.slice(3) : ['portada','P1-01','P1-02','P1-03','P2-01','P2-02','P2-03','P2-04','P3-01','P3-02','P4-01','P4-02','P4-03','P4-04','P5-01','P5-02','fin'];
const VISTAS = [[390, 844], [1366, 768]];
const dormir = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(SAL, { recursive: true });
  const srv = await levantar(PUERTO);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  for (const [w, h] of VISTAS) {
    const page = await browser.newPage(); await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    const errores = []; page.on('pageerror', e => errores.push(e.message));
    await page.goto(`http://localhost:${PUERTO}/modulos/1G-M01-tesoros-en-el-ibera.html?prueba`, { waitUntil: 'networkidle2' });
    await page.waitForFunction(() => typeof ir === 'function' && typeof PANTALLAS !== 'undefined', { timeout: 30000 });
    for (const id of PANT) {
      await page.evaluate(id => ir(id, { sinVelo: true }), id);
      await dormir(4200);
      await page.evaluate(() => document.querySelectorAll('video').forEach(v => { try { v.pause(); } catch (e) {} }));
      await page.screenshot({ path: path.join(SAL, `${id}-${w}.png`) });
      process.stdout.write(id + '@' + w + ' ');
    }
    if (errores.length) console.log('\nERRORES', w, errores.slice(0, 5).join(' | '));
    await page.close();
  }
  console.log('\nlisto', SAL);
  await browser.close(); srv.close && srv.close(); process.exit(0);
})();
