// Fondo B integrado · antes (main sin integrar) y después (este cambio) en pantalla real, en las 17 pantallas del
// juego del módulo 1 (portada, P1-01 a P5-02 y fin), acostado 844×390 y parado 390×844.
//   python3 -m http.server <puerto> --bind 127.0.0.1 --directory <raíz del sitio>   (uno para antes y otro para después)
//   NODE_PATH=<carpeta con puppeteer-core> node herramientas/fondo-ibera/capturar_integrado.js <base> <antes|despues>
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const BASE = process.argv[2], SUF = process.argv[3];
const OUT = path.join(__dirname, 'integrado-capturas'); fs.mkdirSync(OUT, { recursive: true });
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dormir = ms => new Promise(r => setTimeout(r, ms));
// [pantalla, espera, con «prueba» (salta la narración)]
const PANT = [['portada', 1500, false], ['P1-01', 2600, false], ['P1-02', 3800, true], ['P1-03', 900, false], ['P2-01', 3800, true], ['P2-02', 3800, true],
  ['P2-03', 3800, true], ['P2-04', 3800, true], ['P3-01', 3800, true], ['P3-02', 3800, true], ['P4-01', 3500, true], ['P4-02', 4000, true],
  ['P4-03', 3800, true], ['P4-04', 3800, true], ['P5-01', 3800, true], ['P5-02', 1700, false], ['fin', 3000, true]];
(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const errores = [];
  for (const [o, W, H] of [['h', 844, 390], ['v', 390, 844]]) {
    const page = await browser.newPage();
    page.on('pageerror', e => errores.push(`${o}: ${e.message}`));
    page.on('response', r => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) errores.push(`${o}: ${r.status()} ${r.url()}`); });
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true });
    for (const [p, ms, prueba] of PANT) {
      await page.goto(BASE + `modulos/1G-M01-tesoros-en-el-ibera.html?p=${p}&subs=0${prueba ? '&prueba' : ''}&c=${Date.now()}`, { waitUntil: 'networkidle2' });
      await page.waitForFunction(p => typeof S !== 'undefined' && S.id === p, { timeout: 60000, polling: 100 }, p).catch(() => {});
      if (p === 'P1-03') await page.waitForFunction(() => Inact.lista != null, { timeout: 90000, polling: 100 }).catch(() => {});
      if (p === 'P5-02') await page.waitForFunction(() => { const f = document.querySelector('.mapa-frag'); return f && /scale\(1\)/.test(f.style.transform); }, { timeout: 30000, polling: 100 }).catch(() => {});
      await dormir(ms);
      await page.screenshot({ path: path.join(OUT, `${p}-${o}-${SUF}.webp`), type: 'webp', quality: 60 });
    }
    await page.close();
  }
  await browser.close();
  console.log(errores.length ? 'Errores: ' + [...new Set(errores)].join(' | ') : 'Sin errores.');
})().catch(e => { console.error(e); process.exit(1); });
