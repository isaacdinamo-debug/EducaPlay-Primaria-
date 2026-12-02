// Antes/después del aleteo integrado: Tatarendy llega a P2-01 (entrar) y a P5-02 (con el mapa), acostado y parado.
// Un cuadro cada 150 ms desde que arranca la pantalla, en el sitio de antes y en el de después.
//   python3 -m http.server <puerto> --bind 127.0.0.1   (raíz del sitio de antes y del de después)
//   NODE_PATH=<puppeteer-core> node herramientas/tatarendy/aleteo/capturar_integrado.js <base antes> <base después> <carpeta>
const puppeteer = require('puppeteer-core'); const fs = require('fs'), path = require('path');
const [ANTES, DESPUES, OUT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  for (const [nom, base] of [['antes', ANTES], ['despues', DESPUES]]) for (const pant of ['P2-01', 'P5-02']) for (const [o, W, H] of [['h', 844, 390], ['v', 390, 844]]) {
    const p = await b.newPage(); await p.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    // las tiras ya en caché, como en el juego cuando llega (la portada las pide antes)
    await p.goto(base + 'modulos/1G-M01-tesoros-en-el-ibera.html?p=portada&subs=0', { waitUntil: 'networkidle2' }); await p.evaluate(() => Sprites.todos()); await new Promise(r => setTimeout(r, 1500));
    await p.goto(base + `modulos/1G-M01-tesoros-en-el-ibera.html?p=${pant}&subs=0`, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(x => typeof S !== 'undefined' && S.id === x && document.querySelector('.pj[data-tipo=tata], .tvmapa'), { timeout: 60000, polling: 16 }, pant);
    const t0 = Date.now();
    for (let k = 0; k < 24; k++) { const w = k * 150 - (Date.now() - t0); if (w > 0) await new Promise(r => setTimeout(r, w)); await p.screenshot({ path: path.join(OUT, `${nom}-${pant}-${o}-${String(k).padStart(2, '0')}.png`) }); }
    console.log(nom, pant, o); await p.close();
  }
  await b.close();
})();
