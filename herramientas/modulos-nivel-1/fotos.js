// Capturas rápidas de pantallas de un juego: node fotos.js <juego> <WxH,WxH> [pantalla…] (sin pantallas: todas)
//   juego: 1g-m02 | 2g-m01 | 2g-m02. Salida: FOTOS_OUT (por defecto ./fotos). Espera ESPERA ms (3500) en cada una.
const puppeteer = require('puppeteer-core'), fs = require('fs'), path = require('path');
const BASE = process.env.MEDIR_BASE || 'http://localhost:8791/';
const JUEGOS = { '1g-m02': '1G-M02-una-pista-una-aventura', '2g-m01': '2G-M01-cuidado-con-el-tronco-que-respira', '2g-m02': '2G-M02-mision-en-las-alturas', '1g-m01': '1G-M01-tesoros-en-el-ibera' };
const [j, tams, ...pedidas] = process.argv.slice(2);
const OUT = process.env.FOTOS_OUT || 'fotos'; fs.mkdirSync(OUT, { recursive: true });
const ESPERA = +(process.env.ESPERA || 3500);
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const p0 = await b.newPage(); await p0.goto(BASE + `modulos/${JUEGOS[j]}.html?prueba`, { waitUntil: 'load' });
  const ids = pedidas.length ? pedidas : await p0.evaluate(() => Object.keys(PANTALLAS)); await p0.close();
  const tareas = [];
  for (const t of tams.split(',')) for (const id of ids) tareas.push([t, id]);
  const errores = [];
  const una = async ([t, id]) => {
    const [W, H] = t.split('x').map(Number); const p = await b.newPage();
    p.on('pageerror', e => errores.push(`${t} ${id}: ${e.message}`));
    await p.setViewport({ width: W, height: H, isMobile: W < 1100, hasTouch: W < 1100 });
    await p.goto(BASE + `modulos/${JUEGOS[j]}.html?prueba&p=${id}`, { waitUntil: 'load' });
    await new Promise(r => setTimeout(r, ESPERA));
    if (process.env.ACCION) await p.evaluate(process.env.ACCION).catch(e => errores.push(e.message));
    if (process.env.ACCION) await new Promise(r => setTimeout(r, 1500));
    await p.screenshot({ path: path.join(OUT, `${j}-${t}-${id}.png`) }); await p.close();
  };
  for (let i = 0; i < tareas.length; i += 6) await Promise.all(tareas.slice(i, i + 6).map(una));
  console.log(tareas.length, 'capturas', errores.length ? '\n' + [...new Set(errores)].join('\n') : 'sin errores');
  await b.close();
})();
