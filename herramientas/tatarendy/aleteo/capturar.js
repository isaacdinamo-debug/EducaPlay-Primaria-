// Pantallas reales para ALETEO.html: el juego del módulo 1 acostado (844×390) y parado (390×844),
// con Tatarendy escondido, y el recorrido que hace hoy al llegar volando (rectángulo cada 50 ms).
//   python3 -m http.server 8793 --bind 127.0.0.1        (desde la raíz del sitio)
//   NODE_PATH=<puppeteer-core> node herramientas/tatarendy/aleteo/capturar.js http://127.0.0.1:8793/ herramientas/tatarendy/aleteo/pantallas
const puppeteer = require('puppeteer-core'); const fs = require('fs'), path = require('path');
const BASE = process.argv[2], OUT = path.resolve(process.argv[3]); fs.mkdirSync(OUT, { recursive: true });
const dormir = ms => new Promise(r => setTimeout(r, ms));
const PANT = [['P1-01', 'vuela'], ['P5-02', 'vmapa']];
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const datos = {}, errores = [];
  for (const [pant, pieza] of PANT) for (const [o, W, H] of [['h', 844, 390], ['v', 390, 844]]) {
    const page = await browser.newPage(); page.on('pageerror', e => errores.push(e.message));
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await page.goto(BASE + `modulos/1G-M01-tesoros-en-el-ibera.html?p=${pant}&subs=0&c=${Date.now()}`, { waitUntil: 'networkidle2' });
    await page.waitForFunction(p => typeof S !== 'undefined' && S.id === p, { timeout: 60000, polling: 50 }, pant);
    // recorrido: el elemento que vuela (personaje o la tira del mapa) cada 50 ms durante 6 s
    const camino = await page.evaluate(async () => {
      const q = () => document.querySelector('.tvmapa') || document.querySelector('.pj[data-tipo=tata]');
      const out = []; const t0 = performance.now();
      while (performance.now() - t0 < 6000) {
        const e = q(); const vis = e && (e.closest('.obj') || e).style.opacity !== '0';
        const v = document.querySelector('.pj[data-tipo=tata] .tvuelo2, .tvmapa') ;
        if (e && v && getComputedStyle(v).opacity > .5 && vis) { const r = v.getBoundingClientRect(); out.push([Math.round(performance.now() - t0), +r.x.toFixed(1), +r.y.toFixed(1), +r.width.toFixed(1), +r.height.toFixed(1)]); }
        await new Promise(r => setTimeout(r, 50));
      }
      return out;
    });
    await dormir(1500);
    const fin = await page.evaluate(() => {
      const e = document.querySelector('.pj[data-tipo=tata] .tposada') || [...document.querySelectorAll('img')].find(i => /tata-c-mapa/.test(i.src));
      const r = e.getBoundingClientRect(); const bb = { x: r.x, y: r.y, w: r.width, h: r.height };
      const st = document.createElement('style'); st.textContent = '.pj[data-tipo=tata],.tvmapa,img[src*="tata-c-mapa"],.mapa-frag{visibility:hidden!important}'; document.head.appendChild(st);
      document.querySelectorAll('.subtitulo,.globo').forEach(g => g.style.visibility = 'hidden');
      return bb;
    });
    await dormir(300);
    await page.screenshot({ path: path.join(OUT, `${pant}-${o}.png`) });
    datos[`${pant}-${o}`] = { W, H, pieza, fin, camino: camino.filter((c, k) => k % 2 === 0) };
    console.log(pant, o, JSON.stringify(fin), camino.length, camino[0], camino[camino.length - 1]);
    await page.close();
  }
  fs.writeFileSync(path.join(OUT, 'pantallas.json'), JSON.stringify(datos));
  console.log('errores', errores); await browser.close();
})();
