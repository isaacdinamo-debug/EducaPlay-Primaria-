// Capturas de Kapi habla (juego, P1-03) y del Kapi del mapa de 1.º, acostado y parado.
//   python3 -m http.server 8791 --bind 127.0.0.1   (desde la raíz del sitio)
//   NODE_PATH=<puppeteer-core> node herramientas/kapi-camina/habla-mapa/capturar.js
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const OUT = process.env.MEDIR_OUT || require('os').tmpdir(); fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.MEDIR_BASE || 'http://127.0.0.1:8791/';
const dormir = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const errores = [];
  for (const [o, W, H] of [['h', 844, 390], ['v', 390, 844]]) {
    const page = await browser.newPage(); page.on('pageerror', e => errores.push(o + ' ' + e.message));
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    // mapa de 1.º
    await page.goto(BASE + 'index.html#/inicio', { waitUntil: 'networkidle2' });
    await page.evaluate(() => { localStorage.setItem(CLAVE, JSON.stringify({ done: {}, col: [], voz: false, vozVersion: 1, me: 'garza' })); });
    await page.goto(BASE + 'index.html#/descubrir/1', { waitUntil: 'networkidle2' }); await page.reload({ waitUntil: 'networkidle2' }); await dormir(2500);
    const av = await page.evaluate(() => { const a = document.querySelector('#avatar .km-tira'); if (!a) return null; const r = a.closest('svg').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, href: a.getAttribute('href'), ok: a.getBBox().width > 0 }; });
    console.log(o, 'mapa', JSON.stringify(av));
    await page.screenshot({ path: path.join(OUT, `mapa-${o}.png`) });
    if (av) for (let k = 0; k < 5; k++) {   // cada cuadro de la tira, forzado
      await page.evaluate(k => { const t = document.querySelector('#avatar .km-tira'); t.style.animation = 'none'; t.style.transform = `translateX(${-176 * k}px)`; }, k);
      await page.screenshot({ path: path.join(OUT, `mapa-${o}-k${k}.png`), clip: { x: av.x - 30, y: av.y - 20, width: av.w + 60, height: av.h + 30 } });
    }
    // juego: Kapi hablando en P1-03
    await page.goto(BASE + 'modulos/1G-M01-tesoros-en-el-ibera.html?p=portada&subs=0', { waitUntil: 'networkidle2' });
    await page.evaluate(() => Sprites.todos()); await dormir(1500);
    await page.goto(BASE + 'modulos/1G-M01-tesoros-en-el-ibera.html?p=P1-03&subs=0', { waitUntil: 'networkidle2' });
    await page.evaluate(() => Sprites.todos());
    // sin un toque no arranca la voz: se espera a que Kapi esté quieto en escena y se lo pone a hablar a mano
    await page.waitForFunction(() => { const k = document.querySelector('.pj[data-tipo=kapi]'); return k && !k.classList.contains('camina') && document.documentElement.classList.contains('sp-khabla'); }, { timeout: 60000, polling: 100 });
    await dormir(600);
    await page.evaluate(() => document.querySelector('.pj[data-tipo=kapi]').classList.add('habla'));
    let n = 0;
    for (; n < 6; n++) { await page.screenshot({ path: path.join(OUT, `habla-${o}-${n}.png`) }); await dormir(330); }
    const k = await page.evaluate(() => { const r = document.querySelector('.pj[data-tipo=kapi] .khabla').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
    await page.screenshot({ path: path.join(OUT, `habla-${o}-cerca.png`), clip: { x: Math.max(0, k.x - 40), y: Math.max(0, k.y - 30), width: k.w + 80, height: k.h + 40 } });
    console.log(o, 'habla', n, 'fotos');
    await page.close();
  }
  console.log('errores', errores);
  await browser.close();
})();
