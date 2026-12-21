// Capturas de 2G-M01 para la lámina del pulido (item 207). Usa los momentos del rearmado y agrega el vuelo de Ñasaindy.
//   [RAIZ=<otra copia del repo>] [PAISAJE=neutro|A|B|C] [PUERTO=8823] node herramientas/rediseno-2026-12-16/pulido-2g-m01/capturar.js <carpeta-salida> [momento ...]
// Sin PAISAJE se ve el que trae el juego. Con RAIZ se captura otra copia (el rearmado, para el «antes»).
const puppeteer = require('puppeteer-core');
const path = require('path'), fs = require('fs');
const levantar = require('../../auditoria-proyecto-2026-12/medir/servidor_pages.js');
const { MOMENTOS: BASE } = require('../rearmado-2g-m01/capturar.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = +process.env.PUERTO || 8823;
const SAL = path.resolve(process.argv[2] || '/tmp/p2g01/cap');
const VISTAS = [[390, 844], [1366, 768]];
const dormir = ms => new Promise(r => setTimeout(r, ms));
// La jabirú cruza la pantalla en menos de medio segundo en modo de prueba: para verla con lupa se la dibuja quieta, con el mismo código del juego.
const jabiru = async page => {
  await page.waitForSelector('#escena .captura', { timeout: 60000 }); await dormir(1500);
  await page.evaluate(() => { const n = crear(`<svg width="330" viewBox="0 0 270 140">${vuelo()}</svg>`, 300, 96, 'yabiru'); });
  await dormir(900);
};
const MOMENTOS = [...BASE.slice(0, 2), ['02b-P1-02-jabiru', 'P1-02', 'Actividad 1 · Ñasaindy lleva el aviso (cuadro armado para la lámina)', null, jabiru], ...BASE.slice(2)];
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
