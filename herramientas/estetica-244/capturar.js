// Item 244 (pasada de estética): captura cada pantalla del sitio y de los seis juegos a 390×844 y 1366×768.
// Chromium headless con --mute-audio: nada suena por los parlantes.
//   NODE_PATH=<puppeteer-core> node herramientas/estetica-244/capturar.js <raíz del sitio> <salida> [filtro]
const puppeteer = require('puppeteer-core');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const [RAIZ, SALIDA, FILTRO] = process.argv.slice(2);
const PUERTO = 8800 + Math.floor(Math.random() * 150), BASE = `http://127.0.0.1:${PUERTO}/`;
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dormir = ms => new Promise(r => setTimeout(r, ms));
const SERVIDOR = path.join(__dirname, '..', 'auditoria-m1', 'fase-c', 'servidor.js');
const VISTAS = [[390, 844], [1366, 768]];
const JUEGOS = {
  '1g-m01': ['1G-M01-tesoros-en-el-ibera.html', ["portada","P1-01","P1-02","P1-03","P2-01","P2-02","P2-03","P2-04","P3-01","P3-02","P4-01","P4-02","P4-03","P4-04","P5-01","P5-02","fin"]],
  '1g-m02': ['1G-M02-una-pista-una-aventura.html', ["portada","P1-01","P1-03","P1-04","P2-01","P2-02","P2-03","P2-04","P3-01","P3-02","P4-01","P4-02","P4-03","P4-04","P5-01","P5-02","P5-03","P5-04","fin"]],
  '1g-m03': ['1G-M03-en-el-camalotal.html', ["portada","peces","ranitas","patitos","cuadros","mariposas","niebla","final"]],
  '2g-m01': ['2G-M01-cuidado-con-el-tronco-que-respira.html', ["portada","P1-01","P1-02","P1-03","P2-01","P2-02","P3-01","P3-02","P4-01","P4-02","P4-03","P5-01","P5-02","P5-03","P5-04","fin"]],
  '2g-m02': ['2G-M02-mision-en-las-alturas.html', ["portada","P1-01","P2-01","P2-02","P3-01","P3-02","P3-04","P4-01","P4-02","P4-04","P5-01","P5-02","P5-03","P5-04","P5-05"]],
  '2g-m03': ['2G-M03-adivina-adivinador.html', ["portada","P1-01","P1-02","P1-03","P1-04","P2-01","P2-02","P2-03","P2-04","P3-01","P3-02","P3-06","P3-07","P4-01","P4-02","P4-03","P4-04","P4-05","P4-06","P4-07","P5-01","P5-02","P5-03","P5-04","P5-05","fin"]],
};
const SITIO = { bienvenida: '#/', inicio: '#/inicio', descubrir: '#/descubrir', mapa1: '#/descubrir/1', mapa2: '#/descubrir/2', mapa3: '#/descubrir/3', proyectar: '#/proyectar', guias: '#/proyectar/guias', acompanar: '#/acompanar', estarcerca: '#/acompanar/estar-cerca', habitar: '#/acompanar/habitar' };
(async () => {
  fs.mkdirSync(SALIDA, { recursive: true });
  const srv = spawn(process.execPath, [SERVIDOR, String(PUERTO)], { env: { ...process.env, RAIZ }, stdio: 'ignore' });
  await dormir(800);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const lista = [];
  for (const [k, h] of Object.entries(SITIO)) lista.push(['sitio-' + k, 'index.html' + h, 2200]);
  for (const [j, [html, ps]] of Object.entries(JUEGOS)) for (const p of ps) lista.push([j + '-' + p, 'modulos/' + html + '?prueba&p=' + p, 3200]);
  for (const [nombre, url, espera] of lista) {
    if (FILTRO && !new RegExp(FILTRO).test(nombre)) continue;
    for (const [W, H] of VISTAS) {
      const page = await browser.newPage();
      const errores = [];
      page.on('pageerror', e => errores.push(String(e).slice(0, 160)));
      await page.setViewport({ width: W, height: H, hasTouch: W < 700, isMobile: W < 700, deviceScaleFactor: W < 700 ? 2 : 1 });
      try {
        await page.goto(BASE + url, { waitUntil: 'load', timeout: 60000 });
        await dormir(espera);
        await page.screenshot({ path: path.join(SALIDA, `${nombre}-${W}.jpg`), type: 'jpeg', quality: 82 });
      } catch (e) { errores.push(String(e).slice(0, 160)); }
      if (errores.length) console.log(nombre, W, errores.join(' | '));
      await page.close();
    }
    console.log('ok', nombre);
  }
  await browser.close(); srv.kill();
})();
