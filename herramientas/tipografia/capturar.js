// Captura cada dirección tipográfica sobre las pantallas del juego (acostado y parado).
//   python3 -m http.server 8765   (en la raíz del sitio, en otra terminal)
//   NODE_PATH=<carpeta con puppeteer-core> node herramientas/tipografia/capturar.js [puerto] [DIR,...]
// Deja webp en herramientas/tipografia/capturas/{dir}-{pantalla}-{h|v}.webp
const puppeteer = require('puppeteer-core');
const path = require('path'), fs = require('fs');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = process.argv[2] || 8765;
const DIRS = (process.argv[3] || 'hoy,A,B,C,D').split(',');
const PANT = ['P1-01', 'P2-02', 'P3-02', 'P5-01n', 'fin'];
const SALIDA = path.join(__dirname, 'capturas');
fs.mkdirSync(SALIDA, { recursive: true });
(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const p = await b.newPage();
  p.on('pageerror', e => console.log('error en la página:', e.message));
  for (const [w, h, o] of [[844, 390, 'h'], [390, 844, 'v']]) {
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    for (const d of DIRS) for (const pa of PANT) {
      await p.goto(`http://localhost:${PUERTO}/herramientas/tipografia/PROPUESTAS.html?captura=${d},${pa}`, { waitUntil: 'load' });
      await p.waitForFunction('window.__listo===true', { timeout: 30000 }).catch(() => console.log('no terminó:', d, pa, o));
      const f = path.join(SALIDA, `${d}-${pa}-${o}.webp`);
      await p.screenshot({ path: f, type: 'webp', quality: 72 });
      console.log(path.basename(f), Math.round(fs.statSync(f).size / 1024) + ' KB');
    }
  }
  await b.close();
})();
