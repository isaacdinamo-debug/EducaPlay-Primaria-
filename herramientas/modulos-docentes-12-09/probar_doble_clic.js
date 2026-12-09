// Abrir con doble clic (file://, sin servidor ni service worker): el sitio en los cuatro módulos y cada juego suelto.
// Falla si hay errores de JavaScript, de consola o archivos que no se encuentran.
//   NODE_PATH=node_modules node herramientas/modulos-docentes-12-09/probar_doble_clic.js
const puppeteer = require('puppeteer-core'), path = require('path'), fs = require('fs');
const RAIZ = path.resolve(__dirname, '..', '..'), U = r => 'file://' + path.join(RAIZ, r);
const OUT = path.join(__dirname, 'capturas', 'doble-clic'); fs.mkdirSync(OUT, { recursive: true });
const PAGS = [['sitio-mapa-2', U('index.html') + '#/descubrir/2'], ['sitio-1g-02', U('index.html') + '#/descubrir/1/mddi/1g-02'], ['sitio-2g-01', U('index.html') + '#/descubrir/2/mddi/2g-01'],
  ['sitio-2g-02', U('index.html') + '#/descubrir/2/mddi/2g-02'], ['guia-2g-01', U('index.html') + '#/proyectar/guias/2g-01?tab=materiales'],
  ['juego-1g-01', U('modulos/1G-M01-tesoros-en-el-ibera.html') + '?p=P3-01'], ['juego-1g-02', U('modulos/G1-M02-una-pista-una-aventura.html') + '?p=P2-01'],
  ['juego-2g-01', U('modulos/2G-M01-cuidado-con-el-tronco-que-respira.html') + '?p=P4-02'], ['juego-2g-02', U('modulos/2G-M02-mision-en-las-alturas.html') + '?p=P3-02'],
  ['tarjetas-1g-02', U('materiales/tarjetas-una-pista-una-aventura.html')], ['cuadernillo-2g-01', U('materiales/cuadernillo-cuidado-con-el-tronco-que-respira.html')], ['tableros-2g-02', U('materiales/tableros-mision-en-las-alturas.html')]];
(async () => {
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--allow-file-access-from-files', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  let mal = 0;
  for (const [n, url] of PAGS) {
    const p = await b.newPage(), err = [];
    p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); }); p.on('requestfailed', r => err.push('falta ' + r.url().replace('file://' + RAIZ, '')));
    await p.evaluateOnNewDocument(() => { try { localStorage.setItem('educaplay-primaria-v2', JSON.stringify({ me: 'garza' })); } catch (e) {} });
    await p.setViewport({ width: 1280, height: 720 }); await p.goto(url, { waitUntil: 'load' }); await new Promise(r => setTimeout(r, 4000));
    await p.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 70 });
    console.log(n.padEnd(20), err.length ? 'ERRORES: ' + [...new Set(err)].join(' | ').slice(0, 400) : 'sin errores'); mal += err.length; await p.close();
  }
  await b.close(); process.exitCode = mal ? 1 : 0;
})();
