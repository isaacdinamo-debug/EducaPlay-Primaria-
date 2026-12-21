// Capturas de 2G-M01 para la lámina del pulido 2 (item 207): los momentos del pulido, en celular, tablets y escritorio.
//   [VISTAS=390x844,768x1024,…] [PUERTO=8825] node herramientas/rediseno-2026-12-16/pulido2-2g-m01/capturar.js <carpeta-salida> [momento ...]
// Para el «antes», correrlo en una copia del commit anterior (git worktree) con su propia carpeta de salida.
const puppeteer = require('puppeteer-core');
const path = require('path'), fs = require('fs');
const levantar = require('../../auditoria-proyecto-2026-12/medir/servidor_pages.js');
const { MOMENTOS: BASE } = require('../pulido-2g-m01/capturar.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = +process.env.PUERTO || 8825;
const SAL = path.resolve(process.argv[2] || '/tmp/p2g01b/cap');
const TODAS = [[390, 844], [768, 1024], [820, 1180], [1024, 768], [1366, 768]];
const VISTAS = process.env.VISTAS ? process.env.VISTAS.split(',').map(v => v.split('x').map(Number)) : TODAS;
const dormir = ms => new Promise(r => setTimeout(r, ms));
// Momentos que faltaban: P4-02 a medio ordenar (tarjetas en el pasto y en los carteles) y el papel picado del final.
const MEDIO = { c0: 0, c3: 1, c7: 2 };
const picado = async page => { await dormir(1500); await page.evaluate(() => { document.querySelectorAll('.confeti i,.picado i').forEach(n => { n.style.animationPlayState = 'paused'; }); }); };
const MOMENTOS = [...BASE];
MOMENTOS.splice(MOMENTOS.findIndex(m => m[0] === '15-P4-02-partes'), 0, ['14b-P4-02-medio', 'P4-02', 'Actividad 4 · A medio ordenar', { a4: { col: MEDIO, orden: { c0: 1, c3: 2, c7: 3 } } }]);
module.exports = { MOMENTOS, TODAS };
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
    await page.evaluateOnNewDocument(d => { try { localStorage.setItem('educaplay_2G-M01_modulo_visor', JSON.stringify(d)); } catch (e) {} }, d);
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
