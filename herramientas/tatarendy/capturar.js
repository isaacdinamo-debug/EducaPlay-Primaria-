// Monta las propuestas de Tatarendy sobre las pantallas reales del juego del módulo 1, sin tocar su código:
// cambia en vivo la tira de Tatarendy (parada, vuelo, con el mapa) por la pose propuesta y saca fotos
// acostado (844×390) y parado (390×844). Modo «hoy» = sin cambios.
//   python3 -m http.server 8823 --bind 127.0.0.1   (desde la raíz del sitio)
//   NODE_PATH=<carpeta con puppeteer-core> node herramientas/tatarendy/capturar.js
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const BASE = process.env.BASE || 'http://127.0.0.1:8823/';
const OUT = path.join(__dirname, 'capturas');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const VISTAS = [['h', 844, 390], ['v', 390, 844]];
const dormir = ms => new Promise(r => setTimeout(r, ms));
const T = '../herramientas/tatarendy/img/';
// pose posada / en vuelo / con el mapa parada / con el mapa volando; espejo = la figura mira a la derecha
// (la tira de hoy mira a la izquierda, así que se espeja para que el juego la gire igual que antes)
const MODOS = {
  A: { posada: ['var-A', 0] },
  B: { posada: ['var-B', 0] },
  C: { posada: ['parada-sin-piso', 1], habla: ['habla', 1], vuelo: ['vuelo-arriba', 0], mapa: ['papel-sin-piso', 1], vmapa: 'vuelo-papel' },
};
// alto de la figura respecto del alto del cuadro de la tira de hoy (C7: pichón ≈ ½ Tatarendy)
const ALTO = { A: 1.25, B: 1.3, C: 1.08 };

function montar(M, T, alto) {
  const css = document.createElement('style');
  css.textContent = `.tposada.m>.tsp,.tvuelo2.m>.tsp{visibility:hidden!important}
   .tposada.m>img.m{position:absolute;left:50%;bottom:-2%;height:${alto * 100}%;width:auto;max-width:none;z-index:2;translate:-50% 0}
   .tposada.m>img.m.esp{transform:scaleX(-1)}
   .tvuelo2.m>img.m{position:absolute;left:50%;top:50%;width:105%;height:auto;max-width:none;translate:-50% -50%}`;
  document.head.appendChild(css);
  const poner = () => {
    document.querySelectorAll('.tposada:not(.m)').forEach(d => { d.classList.add('m');
      const [n, e] = M.posada; d.insertAdjacentHTML('beforeend', `<img class="m ${e ? 'esp' : ''}" src="${T}${n}.webp" alt="">`); });
    if (M.vuelo) document.querySelectorAll('.tvuelo2:not(.m)').forEach(d => { d.classList.add('m');
      d.insertAdjacentHTML('beforeend', `<img class="m" src="${T}${M.vuelo[0]}.webp" alt="">`); });
    if (M.mapa) document.querySelectorAll('img[src$="tata-mapa.webp"]').forEach(i => { i.src = T + M.mapa[0] + '.webp'; i.style.height = (parseFloat(i.style.height) * 1.0) + 'px'; i.style.transform = M.mapa[1] ? 'scaleX(-1)' : ''; });
    if (M.vmapa) document.querySelectorAll('img[src$="tata-vuela-mapa.webp"]').forEach(i => { i.src = T + M.vmapa + '.webp'; i.style.transform = ''; i.style.width = '200px'; });
  };
  poner(); new MutationObserver(poner).observe(document.body, { childList: true, subtree: true });
}

const ESCENAS = [
  // [nombre, pantalla, espera ms, modos]
  ['portada', 'portada', 2500, ['hoy', 'A', 'B', 'C']],
  ['P1-01-vuelo', 'P1-01', 4100, ['hoy', 'C']],
  ['P1-01', 'P1-01', 5200, ['hoy', 'C']],
  ['P1-03', 'P1-03', 0, ['hoy', 'A', 'B', 'C']],
  ['P5-01', 'P5-01', 0, ['hoy', 'A', 'B', 'C']],
  ['P5-02-vuelo', 'P5-02', 1300, ['hoy', 'C']],
  ['P5-02', 'P5-02', 4000, ['hoy', 'C']],
];
const SOLO = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const errores = [], medidas = {};
  for (const [nombre, p, espera, modos] of ESCENAS) {
    if (SOLO.length && !SOLO.includes(nombre)) continue;
    for (const modo of modos) for (const [o, W, H] of VISTAS) {
      const page = await browser.newPage();
      page.on('pageerror', e => errores.push(`${nombre} ${modo} ${o}: ${e.message}`));
      await page.setViewport({ width: W, height: H, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true });
      if (modo !== 'hoy') await page.evaluateOnNewDocument((M, T, a) => { document.addEventListener('DOMContentLoaded', () => (new Function('M', 'T', 'a', `(${M.f})(M.m,T,a)`))({ f: M.f, m: M.m }, T, a)); }, { f: montar.toString(), m: MODOS[modo] }, T, ALTO[modo]);
      await page.goto(BASE + `modulos/1G-M01-tesoros-en-el-ibera.html?p=${p}&subs=0&c=${Date.now()}`, { waitUntil: 'networkidle2' });
      await page.waitForFunction(p => typeof S !== 'undefined' && S.id === p, { timeout: 60000, polling: 100 }, p);
      if (nombre === 'P1-03') await page.waitForFunction(() => typeof Inact !== 'undefined' && Inact.lista != null, { timeout: 90000, polling: 100 }).catch(() => {});
      if (nombre === 'P5-01') await page.waitForFunction(() => [...document.querySelectorAll('.pichon')].length >= 5 && [...document.querySelectorAll('.pichon')].every(p => getComputedStyle(p).opacity > .9), { timeout: 40000, polling: 100 }).catch(() => {});
      await dormir(espera + 700);
      medidas[`${nombre}-${modo}-${o}`] = await page.evaluate(() => {
        const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return Math.round(b.height); };
        const t = document.querySelector('.tposada img.m') || document.querySelector('.tposada .tsp.tparada');
        const k = document.querySelector('.pj[data-tipo=kapi] .in');
        const pi = document.querySelector('.pichon .in');
        return { tata: r(t), kapi: r(k), pichon: r(pi) };
      });
      await page.screenshot({ path: path.join(OUT, `${nombre}-${modo}-${o}.png`) });
      await page.close();
    }
  }
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'medidas.json'), JSON.stringify(medidas, null, 1));
  console.log(errores.length ? 'Errores: ' + errores.join(' | ') : 'Sin errores de JS.');
})().catch(e => { console.error(e); process.exit(1); });
