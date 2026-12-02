// Kapi caminando en el juego del módulo 1, cuadro por cuadro, acostado (844×390) y parado (390×844).
// Abre P2-01 (Kapi entra caminando por la izquierda) y saca una foto cada 120 ms mientras camina.
//   python3 -m http.server 8792 --bind 127.0.0.1   (desde la raíz del sitio)
//   NODE_PATH=<puppeteer-core> node herramientas/kapi-camina/capturar_caminata.js
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'capturas');
const BASE = process.env.MEDIR_BASE || 'http://127.0.0.1:8792/';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dormir = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  for (const [o, W, H] of [['h', 844, 390], ['v', 390, 844]]) {
    const page = await browser.newPage();
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true });
    // las tiras de cuadros se precargan antes de abrir la escena, para ver la caminata desde el primer paso
    await page.goto(BASE + `modulos/1G-M01-tesoros-en-el-ibera.html?p=portada&subs=0`, { waitUntil: 'networkidle2' });
    await page.evaluate(() => Sprites.todos()); await dormir(1500);
    await page.goto(BASE + `modulos/1G-M01-tesoros-en-el-ibera.html?p=P2-01&subs=0`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('.pj[data-tipo=kapi]'), { timeout: 60000, polling: 20 });
    await page.evaluate(() => Sprites.todos());
    let n = 0;
    for (let t = 0; t < 40; t++) {
      const camina = await page.evaluate(() => { const k = document.querySelector('.pj[data-tipo=kapi]'); return k && k.classList.contains('camina'); });
      if (camina || n) { await page.screenshot({ path: path.join(OUT, `juego-${o}-${String(n).padStart(2, '0')}.png`) }); n++; }
      if (n && !camina) break;
      await dormir(120);
    }
    console.log(o, n, 'fotos');
    await page.close();
  }
  await browser.close();
})();
