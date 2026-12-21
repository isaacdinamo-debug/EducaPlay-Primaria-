// Capturas de 2G-M01 para la lámina de antes y después (item 207, rearmado con el kit).
// Cada momento abre el juego de cero en su pantalla (?prueba&p=…), con el avance guardado que haga falta, y toca lo necesario.
//   [RAIZ=<otra copia del repo>] [PAISAJE=A|B|C] [PUERTO=8821] node herramientas/rediseno-2026-12-16/rearmado-2g-m01/capturar.js <carpeta-salida> [momento ...]
const puppeteer = require('puppeteer-core');
const path = require('path'), fs = require('fs');
const levantar = require('../../auditoria-proyecto-2026-12/medir/servidor_pages.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = +process.env.PUERTO || 8821;
const SAL = path.resolve(process.argv[2] || '/tmp/r2g01/cap');
const VISTAS = [[390, 844], [1366, 768]];
const dormir = ms => new Promise(r => setTimeout(r, ms));
const ORDEN = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'];
const PARTE = { c0: 0, c1: 0, c2: 0, c3: 1, c4: 1, c5: 1, c6: 1, c7: 2, c8: 2 };
const hito = n => async page => {   // toca n señales del relato y espera la siguiente (o el final)
  for (let i = 0; i < n; i++) { await page.waitForSelector('#escena .captura', { timeout: 60000 }); await dormir(250); await page.evaluate(() => document.querySelector('#escena .captura').click()); await dormir(350); }
  if (n < 4) { await page.waitForSelector("#escena .captura", { timeout: 60000 }); await dormir(3200); } else await dormir(1500);
};
// [nombre, pantalla, título de la lámina, avance guardado, pasos después de cargar]
const MOMENTOS = [
  ['01-portada', 'portada', 'Portada'],
  ['02-P1-01', 'P1-01', 'Actividad 1 · Kapi llega embarrado'],
  ['03-P1-02-nube', 'P1-02', 'Actividad 1 · La nube oscura', null, hito(0)],
  ['04-P1-02-tronco', 'P1-02', 'Actividad 1 · El tronco entre los pastos', null, hito(1)],
  ['05-P1-02-pozo', 'P1-02', 'Actividad 1 · Mbyja y el pozo de barro', null, hito(2)],
  ['06-P1-02-yvytu', 'P1-02', 'Actividad 1 · Yvytu se asoma', null, hito(3)],
  ['07-P1-03', 'P1-03', 'Actividad 1 · El pedazo del mensaje'],
  ['08-P2-01', 'P2-01', 'Actividad 2 · La consigna'],
  ['09-P2-02', 'P2-02', 'Actividad 2 · Las tarjetas en la bandeja'],
  ['10-P2-02-orden', 'P2-02', 'Actividad 2 · La aventura en orden', { a2: { rail: ORDEN } }],
  ['11-P3-01', 'P3-01', 'Actividad 3 · La consigna'],
  ['12-P3-02', 'P3-02', 'Actividad 3 · Los tres relatos', { a3oidos: ['mbyja', 'tata'] }],
  ['13-P4-01', 'P4-01', 'Actividad 4 · Las tres partes'],
  ['14-P4-02', 'P4-02', 'Actividad 4 · Las escenas en la bandeja'],
  ['15-P4-02-partes', 'P4-02', 'Actividad 4 · Cada escena en su parte', { a4: { col: PARTE, orden: Object.fromEntries(ORDEN.map((c, i) => [c, i + 1])) } }],
  ['16-P4-03', 'P4-03', 'Actividad 4 · El collar'],
  ['17-P5-01', 'P5-01', 'Actividad 5 · Elegir un personaje'],
  ['18-P5-02', 'P5-02', 'Actividad 5 · Las frases de Yvytu', { a5: { pj: 'yvytu', sel: [null, null, null] } }],
  ['19-P5-02-armada', 'P5-02', 'Actividad 5 · La anécdota armada', { a5: { pj: 'tata', sel: [0, 0, 0] } }],
  ['20-P5-03-yvytu', 'P5-03', 'Actividad 5 · La anécdota de Yvytu', { a5: { pj: 'yvytu', sel: [0, 3, 1] } }],
  ['21-P5-03-tata', 'P5-03', 'Actividad 5 · La anécdota de Tatarendy', { a5: { pj: 'tata', sel: [0, 0, 0] } }],
  ['22-P5-03-yvy', 'P5-03', 'Actividad 5 · La anécdota de Yvy', { a5: { pj: 'yvy', sel: [0, 0, 1] } }],
  ['23-P5-04', 'P5-04', 'Cierre · El mensaje va al mapa'],
  ['24-fin', 'fin', 'Módulo completado']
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
    const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    page.on('pageerror', e => errores.push(nombre + '@' + w + ': ' + e.message));
    const d = Object.assign({ pantalla: null, hechas: [], a2: { rail: [] }, a4: { col: {} }, a5: null, presentados: ['cabecera', 'ESCUCHAR', 'LISTO2', 'LISTO4', 'CONTAR', 'REINICIAR'] }, estado || {});
    await page.evaluateOnNewDocument((d, paisaje) => { try { localStorage.setItem('educaplay_2G-M01_modulo_visor', JSON.stringify(d)); } catch (e) {}
      if (paisaje) addEventListener('DOMContentLoaded', () => { document.documentElement.dataset.paisaje = paisaje; }); }, d, process.env.PAISAJE || '');
    try {
      await page.goto(`http://localhost:${PUERTO}/modulos/2G-M01-cuidado-con-el-tronco-que-respira.html?prueba&p=${id}`, { waitUntil: 'networkidle2' });
      await page.waitForFunction(() => typeof ir === 'function' && document.querySelector('#escena')?.childElementCount > 0, { timeout: 30000 });
      if (pasos) await pasos(page); else await dormir(id === 'P1-01' ? 5200 : 4200);
      await page.evaluate(() => typeof vozLibre === 'function' && Promise.race([vozLibre(), new Promise(r => setTimeout(r, 6000))]));
      await dormir(700);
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
