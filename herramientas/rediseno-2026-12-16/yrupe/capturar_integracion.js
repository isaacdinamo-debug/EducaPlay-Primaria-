// Capturas de Yrupe en 2.º M1, antes y después de integrar la tira H1 (item 235, etapa 2).
//   [RAIZ=<copia del repo>] [PUERTO=8861] node herramientas/rediseno-2026-12-16/yrupe/capturar_integracion.js <salida> [momento ...]
// Con RAIZ apuntando a una copia del commit anterior se sacan las del «antes». Chrome sin ventana y sin sonido.
const puppeteer = require('puppeteer-core');
const path = require('path'), fs = require('fs');
const levantar = require('../../auditoria-proyecto-2026-12/medir/servidor_pages.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = +process.env.PUERTO || 8861;
const SAL = path.resolve(process.argv[2]);
const VISTAS = [[390, 844], [1366, 768]];
const dormir = ms => new Promise(r => setTimeout(r, ms));
const yr = '.pj[data-tipo=yrupe]';
// nombre, pantalla, qué esperar (selector) y cuánto como máximo
const MOMENTOS = [
  ['portada', 'portada', null, 3500],
  ['P1-01-habla', 'P1-01', `${yr}.habla`, 40000],
  ['P1-03-camina', 'P1-03', `${yr}.camina`, 30000],
  ['P1-03-picotea', 'P1-03', `${yr}.picotea`, 40000],
  ['P2-01', 'P2-01', null, 4500],
  ['P2-02', 'P2-02', null, 6000],
  ['P3-02', 'P3-02', null, 6000],
  ['P4-02', 'P4-02', null, 6000],
  ['P4-03', 'P4-03', null, 4000],
  ['P5-04', 'P5-04', null, 6000],
  ['fin', 'fin', null, 4000],
];

(async () => {
  fs.mkdirSync(SAL, { recursive: true });
  const pedidos = process.argv.slice(3), lista = MOMENTOS.filter(m => !pedidos.length || pedidos.some(p => m[0].includes(p)));
  const srv = await levantar(PUERTO);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const tareas = []; for (const m of lista) for (const v of VISTAS) tareas.push([m, v]);
  const errores = [];
  const una = async ([[nombre, id, sel, ms], [w, h]]) => {
    const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    await page.setBypassServiceWorker(true);
    const d = { pantalla: null, hechas: [], a2: { rail: [] }, a4: { col: {} }, a5: null, presentados: ['cabecera', 'ESCUCHAR', 'LISTO2', 'LISTO4', 'CONTAR', 'REINICIAR'] };
    await page.evaluateOnNewDocument(d => { try { localStorage.setItem('educaplay_2G-M01_modulo_visor', JSON.stringify(d)); } catch (e) {} }, d);
    try {
      await page.goto(`http://localhost:${PUERTO}/modulos/2G-M01-cuidado-con-el-tronco-que-respira.html?${sel ? "" : "prueba&"}p=${id}`, { waitUntil: 'networkidle2' });
      await page.waitForFunction(() => typeof ir === 'function' && document.querySelector('#escena')?.childElementCount > 0, { timeout: 30000 });
      if (sel) { try { await page.waitForSelector(sel, { timeout: ms }); await dormir(sel.includes('camina') ? 500 : 250); } catch (e) { errores.push(`${nombre}@${w}: no apareció ${sel}`); } }
      else await dormir(ms);
      await page.screenshot({ path: path.join(SAL, `${nombre}-${w}.png`) });
      process.stdout.write(`${nombre}-${w} `);
    } catch (e) { errores.push(`${nombre}@${w}: ${e.message}`); }
    await ctx.close();
  };
  let i = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (i < tareas.length) await una(tareas[i++]); }));
  if (errores.length) console.log('\nAVISOS\n' + errores.join('\n'));
  console.log('\nlisto', SAL);
  await browser.close(); srv.close(); process.exit(0);
})();
