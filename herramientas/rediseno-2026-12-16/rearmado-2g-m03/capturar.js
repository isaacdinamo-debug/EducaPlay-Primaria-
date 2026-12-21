// Capturas de 2G-M03 para la lámina de antes y después (item 207, rearmado con el kit).
// Cada momento abre el juego de cero en su pantalla (?prueba&p=…), con el avance guardado que haga falta, y toca lo necesario.
//   [PAISAJE=A|B|C] [VISTAS=768x1024,...] [PUERTO=8823] node herramientas/rediseno-2026-12-16/rearmado-2g-m03/capturar.js <carpeta-salida> [momento ...]
const puppeteer = require('puppeteer-core');
const path = require('path'), fs = require('fs');
const levantar = require('../../auditoria-proyecto-2026-12/medir/servidor_pages.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = +process.env.PUERTO || 8823;
const SAL = path.resolve(process.argv[2] || '/tmp/r2g03/cap');
const VISTAS = process.env.VISTAS ? process.env.VISTAS.split(',').map(v => v.split('x').map(Number)) : [[390, 844], [1366, 768]];   // VISTAS=768x1024,360x640 para otras pantallas
// VIEJO=1: tiempos para capturar el juego anterior al rearmado (sus pantallas de paso duran menos en modo de prueba)
const VIEJO = !!process.env.VIEJO;
const dormir = ms => new Promise(r => setTimeout(r, ms));
const ver = (sel, ms = 1200) => async page => { await page.waitForSelector(sel, { timeout: 60000 }); await dormir(ms); };
// El modo de prueba corre 12 veces más rápido: para los momentos de paso se reinicia la pantalla y se captura a los ms pedidos;
// `css` detiene una entrada o una salida para que el cuadro se vea entero.
const desde = (ms, css, sel) => async (page, id) => { if (css) await page.addStyleTag({ content: css });
  await page.evaluate(id => { ir(id, { sinVelo: true, cortar: true }); }, id); if (sel) await page.waitForSelector(sel, { timeout: 60000 }); await dormir(ms); };
const tocar = (sel, luego, ms = 1500) => async page => {
  await page.waitForSelector(sel, { timeout: 60000 }); await dormir(900);
  await page.evaluate(() => typeof vozLibre === 'function' && Promise.race([vozLibre(), new Promise(r => setTimeout(r, 8000))]));
  await page.evaluate(s => document.querySelector(s).click(), sel);
  if (luego) await page.waitForSelector(luego, { timeout: 60000 }); await dormir(ms);
};
// [nombre, pantalla, título de la lámina, avance guardado, pasos después de cargar]
const MOMENTOS = [
  ['01-portada', 'portada', 'Portada'],
  ['02-P1-01', 'P1-01', 'Actividad 1 · Las pajas coloradas cierran el camino', null, VIEJO ? async p => { await dormir(120); } : desde(450)],
  ['03-P1-02', 'P1-02', 'Actividad 1 · La adivinanza y las cuatro tarjetas'],
  ['04-P1-03', 'P1-03', 'Actividad 1 · Morotí festeja', null, VIEJO ? async p => { await dormir(350); } : desde(420)],
  ['05-P1-03-clave', 'P1-03', 'Actividad 1 · La primera clave: pistas', null, VIEJO ? async p => { await dormir(1100); } : desde(160, '#escena .clave3,#escena .velo3{opacity:1!important;animation:none!important}', '#escena .clave3')],
  ['06-P1-04', 'P1-04', 'Actividad 1 · El sendero abierto', null, VIEJO ? ver('#escena .clave3', 480) : desde(300)],
  ['07-P2-01', 'P2-01', 'Actividad 2 · Las sombras del estero'],
  ['08-P2-02', 'P2-02', 'Actividad 2 · Tocá donde se esconde'],
  ['09-P2-03', 'P2-03', 'Actividad 2 · El yacaré sale de los juncos', null, VIEJO ? async p => { await dormir(150); } : desde(200, '#escena .yacare3{animation:none!important;transition-delay:9s!important}#escena .junco3{transition:none!important}', '#escena .yacare3')],
  ['10-P2-04', 'P2-04', 'Actividad 2 · La enredadera y Tatarendy', null, async p => { await dormir(1500); }],
  ['11-P3-01', 'P3-01', 'Actividad 3 · Las frutas del mburucuyá'],
  ['12-P3-02', 'P3-02', 'Actividad 3 · Tocá una fruta'],
  ['13-P3-02-decide', 'P3-02', 'Actividad 3 · ¿Adivinanza o versito?', null, tocar('#escena .fruta[data-i="0"]', '#escena .idea')],
  ['14-P3-02-dos', 'P3-02', 'Actividad 3 · Dos frutas resueltas', { a3: { res: { 0: true, 1: false } } }],
  ['15-P3-06', 'P3-06', 'Actividad 3 · La mona carayá'],
  ['16-P3-07', 'P3-07', 'Actividad 3 · Las luciérnagas entre las raíces', null, async p => { await dormir(450); }],
  ['17-P4-01', 'P4-01', 'Actividad 4 · El tronco a oscuras', null, ver('#escena .cartel', 900)],
  ['18-P4-02', 'P4-02', 'Actividad 4 · Las palabras de las luciérnagas'],
  ['19-P4-02-pares', 'P4-02', 'Actividad 4 · Dos tramos con luz', { a4: { pares: [0, 1] } }],
  ['20-P4-03', 'P4-03', 'Actividad 4 · El tronco brilla de punta a punta', null, async p => { await dormir(1300); }],
  ['21-P4-04', 'P4-04', 'Actividad 4 · La palabra que falta'],
  ['22-P4-04-quien', 'P4-04', 'Actividad 4 · ¿Quién soy?', null, tocar('#escena .palabra3[data-w="luna"]', '#escena .quien3')],
  ['23-P4-05', 'P4-05', 'Actividad 4 · Las tres claves'],
  ['24-P4-07', 'P4-07', 'Actividad 4 · El ombú', null, async p => { await dormir(1300); }],
  ['25-P5-01', 'P5-01', 'Actividad 5 · Mbyja cuida el hueco'],
  ['26-P5-02', 'P5-02', 'Actividad 5 · Pistas y cierre con rima'],
  ['27-P5-02-armada', 'P5-02', 'Actividad 5 · La adivinanza elegida', { a5: { adj: 0, ver: 1 } }],
  ['28-P5-04', 'P5-04', 'Actividad 5 · Las dos palabras que riman', { a5: { adj: 0, ver: 1 } }],
  ['29-P5-05', 'P5-05', 'Cierre · El pedacito del mensaje', { a5: { adj: 0, ver: 1, rima: true } }, ver('#escena .papel3', 420)],
  ['30-fin', 'fin', 'Módulo completado']
];
module.exports = { MOMENTOS };
if (require.main === module) (async () => {
  fs.mkdirSync(SAL, { recursive: true });
  const pedidos = process.argv.slice(3), lista = MOMENTOS.filter(m => !pedidos.length || pedidos.some(p => m[0].includes(p)));
  const srv = await levantar(PUERTO);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const tareas = []; for (const m of lista) for (const v of VISTAS) tareas.push([m, v]);
  const errores = [];
  const una = async ([[nombre, id, , estado, pasos], [w, h]]) => {
    if (VIEJO && nombre === '06-P1-04') id = 'P1-03';   // en el juego anterior el sendero se ve al cerrarse la primera clave
    const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    page.on('pageerror', e => errores.push(nombre + '@' + w + ': ' + e.message));
    const d = Object.assign({ pantalla: null, hechas: [], a2: null, a3: null, a4: null, a5: null, claves: [], presentados: ['cabecera'] }, estado || {});
    await page.evaluateOnNewDocument((d, paisaje) => { try { localStorage.setItem('educaplay_2G-M03_modulo', JSON.stringify(d)); } catch (e) {}
      if (paisaje) addEventListener('DOMContentLoaded', () => { document.documentElement.dataset.paisaje = paisaje; }); }, d, process.env.PAISAJE || '');
    try {
      await page.goto(`http://localhost:${PUERTO}/modulos/2G-M03-adivina-adivinador.html?prueba&p=${id}`, { waitUntil: 'networkidle2' });
      await page.waitForFunction(() => typeof ir === 'function' && document.querySelector('#escena')?.childElementCount > 0, { timeout: 30000 });
      if (pasos) await pasos(page, id); else { await dormir(3200); await page.evaluate(() => typeof vozLibre === 'function' && Promise.race([vozLibre(), new Promise(r => setTimeout(r, 6000))])); await dormir(600); }
      await page.screenshot({ path: path.join(SAL, `${nombre}-${w}.png`) });
      process.stdout.write(nombre + '@' + w + ' ');
    } catch (e) { errores.push(nombre + '@' + w + ': ' + e.message); }
    await ctx.close();
  };
  let i = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (i < tareas.length) await una(tareas[i++]); }));
  if (errores.length) console.log('\nERRORES\n' + [...new Set(errores)].join('\n'));
  console.log('\nlisto', SAL);
  await browser.close(); srv.close && srv.close(); process.exit(0);
})();
