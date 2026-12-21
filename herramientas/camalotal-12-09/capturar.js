// Capturas antes/después del cambio irupé → camalotal (9/12).
//   NODE_PATH=node_modules node herramientas/camalotal-12-09/capturar.js <base-url> <prefijo>
const puppeteer = require('puppeteer-core');
const path = require('path');
const BASE = process.argv[2], PRE = process.argv[3];
const OUT = path.join(__dirname, 'capturas');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dormir = ms => new Promise(r => setTimeout(r, ms));
const LISTA = [
  ['bienvenida-1366', 'index.html', 1366, 768],
  ['bienvenida-panoramica', 'index.html', 1920, 820],
  ['bienvenida-celular', 'index.html', 390, 844],
  ['1g02-fondo', 'modulos/1G-M02-una-pista-una-aventura.html?prueba&p=P1-01', 1366, 768],
  ['1g02-vista-aerea', 'modulos/1G-M02-una-pista-una-aventura.html?prueba&p=P1-03', 1366, 768],
  ['2g01-fondo', 'modulos/2G-M01-cuidado-con-el-tronco-que-respira.html?prueba&p=P1-01', 1366, 768],
  ['2g01-pedestales', 'modulos/2G-M01-cuidado-con-el-tronco-que-respira.html?prueba&p=P3-02', 1366, 768],
];
(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  for (const [n, u, w, h] of LISTA) {
    const p = await b.newPage(); await p.setViewport({ width: w, height: h });
    await p.goto(BASE + u, { waitUntil: 'networkidle2' }).catch(() => {});
    await dormir(n.startsWith('2g01-pedestales') ? 9000 : 4500);
    await p.screenshot({ path: path.join(OUT, `${PRE}-${n}.png`) });
    await p.close();
  }
  await b.close();
})();
