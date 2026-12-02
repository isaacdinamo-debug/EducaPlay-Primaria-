// Antes/después de Tatarendy C en pantalla real: el juego del módulo 1 (acostado 844×390 y parado 390×844)
// y las pantallas del sitio donde aparece (bienvenida, «¿Quién sos hoy?», mapa, Habitar, guía y visor).
//   python3 -m http.server <puerto> --bind 127.0.0.1   (desde la raíz del sitio de antes y del de después)
//   NODE_PATH=<puppeteer-core> node herramientas/tatarendy/capturar_integrado.js <base> <carpeta> [nombre ...]
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const BASE = process.argv[2], OUT = path.resolve(process.argv[3]), SOLO = process.argv.slice(4);
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dormir = ms => new Promise(r => setTimeout(r, ms));
const JUEGO = [   // [nombre, pantalla, espera en ms después de que arranca]
  ['portada', 'portada', 2500], ['P1-01-vuelo', 'P1-01', 4100], ['P1-01', 'P1-01', 5600], ['P1-01-habla', 'P1-01', 7600],
  ['P1-03', 'P1-03', 0], ['P2-04', 'P2-04', 3500], ['P4-02', 'P4-02', 4500], ['P5-01', 'P5-01', 0],
  ['P5-02-vuelo', 'P5-02', 1300], ['P5-02', 'P5-02', 4000], ['fin', 'fin', 2500],
];
const SITIO = [   // [nombre, hash, código extra]
  ['bienvenida', '#/', ''], ['quien-sos', '#/descubrir', ''], ['mapa-1', '#/descubrir/1', "state.me='guacamayo';"],
  ['habitar-escalera', '#/acompanar/habitar/autonomia', "document.querySelectorAll('.hab-item')[4].click(); await dormir(500); document.querySelector('.hj-pj.tata')?.scrollIntoView({block:'center'});"],
  ['guia', '#/proyectar/guias/1g-01', ''], ['visor', '#/proyectar/actividad/1g-01', ''],
];
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const errores = [], faltan = [];
  const nueva = async (W, H, movil) => { const p = await browser.newPage();
    p.on('pageerror', e => errores.push(e.message)); p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) faltan.push(r.status() + ' ' + r.url()); });
    await p.setViewport({ width: W, height: H, deviceScaleFactor: 1.5, isMobile: movil, hasTouch: movil }); return p; };
  for (const [nombre, pant, espera] of JUEGO) {
    if (SOLO.length && !SOLO.includes(nombre)) continue;
    for (const [o, W, H] of [['h', 844, 390], ['v', 390, 844]]) {
      const page = await nueva(W, H, true);
      await page.goto(BASE + `modulos/1G-M01-tesoros-en-el-ibera.html?p=${pant}&subs=0&c=${Date.now()}`, { waitUntil: 'networkidle2' });
      await page.waitForFunction(p => typeof S !== 'undefined' && S.id === p, { timeout: 60000, polling: 100 }, pant);
      if (nombre === 'P1-03') await page.waitForFunction(() => typeof Inact !== 'undefined' && Inact.lista != null, { timeout: 90000, polling: 100 }).catch(() => {});
      if (nombre === 'P5-01') await page.waitForFunction(() => [...document.querySelectorAll('.pichon')].length >= 5 && [...document.querySelectorAll('.pichon')].every(p => getComputedStyle(p).opacity > .9), { timeout: 40000, polling: 100 }).catch(() => {});
      await dormir(espera + 700);
      await page.screenshot({ path: path.join(OUT, `${nombre}-${o}.png`) }); await page.close();
    }
  }
  for (const [nombre, hash, extra] of SITIO) {
    if (SOLO.length && !SOLO.includes(nombre)) continue;
    for (const [o, W, H, movil] of [['v', 390, 844, true], ['h', 844, 390, true], ['e', 1366, 768, false]]) {
      const page = await nueva(W, H, movil);
      await page.goto(BASE + `index.html?c=${Date.now()}${hash}`, { waitUntil: 'networkidle2' });
      await dormir(1200);
      await page.evaluate(`(async()=>{ const dormir=ms=>new Promise(r=>setTimeout(r,ms)); ${extra} await dormir(300); if(${JSON.stringify(nombre)}==='mapa-1'){ if(typeof route==='function') route(); await dormir(800);} })()`).catch(e => errores.push(nombre + ': ' + e.message));
      await dormir(1500);
      await page.screenshot({ path: path.join(OUT, `${nombre}-${o}.png`) }); await page.close();
    }
  }
  await browser.close();
  console.log(errores.length ? 'Errores: ' + [...new Set(errores)].join(' | ') : 'Sin errores de JS.');
  console.log(faltan.length ? 'Faltan: ' + [...new Set(faltan)].join(' | ') : 'Sin pedidos fallidos.');
})().catch(e => { console.error(e); process.exit(1); });
