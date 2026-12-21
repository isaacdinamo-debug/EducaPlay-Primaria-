// Verificación del sitio publicado (10/12/2026, cuatro módulos): perfil vacío por pantalla (sin caché ni service worker),
// inicio, mapas de 1.º y 2.º y los cuatro juegos (COMENZAR, imágenes, voces que suenan); guarda capturas en la carpeta dada.
//   NODE_PATH=<puppeteer-core> node herramientas/publicar-4-modulos/verificar_publicado.js herramientas/publicar-4-modulos [mapa-1,juego-2g-m01]
const puppeteer = require('puppeteer-core');
const OUT = process.argv[2];
const BASE = 'https://isaacdinamo-debug.github.io/EducaPlay-Primaria-/';
const dormir = ms => new Promise(r => setTimeout(r, ms));
let PANTALLAS = [
  ['inicio', ''], ['mapa-1', '#/descubrir/1'], ['mapa-2', '#/descubrir/2'],
  ['juego-1g-m01', 'modulos/1G-M01-tesoros-en-el-ibera.html'],
  ['juego-1g-m02', 'modulos/1G-M02-una-pista-una-aventura.html'],
  ['juego-2g-m01', 'modulos/2G-M01-cuidado-con-el-tronco-que-respira.html'],
  ['juego-2g-m02', 'modulos/2G-M02-mision-en-las-alturas.html'],
];
if (process.argv[3]) PANTALLAS = PANTALLAS.filter(([n]) => process.argv[3].split(',').includes(n));
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new',
    args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  for (const [nom, ruta] of PANTALLAS) {
    const ctx = await browser.createBrowserContext();   // perfil vacío: sin caché ni service worker
    const page = await ctx.newPage();
    await page.setCacheEnabled(false);
    await page.setViewport({ width: 1366, height: 768 });
    const res = { malos: [], audios: [], errores: [] };
    page.on('response', r => { const u = r.url(); if (r.status() >= 400) res.malos.push(r.status() + ' ' + u);
      if (/\.(mp3|m4a|ogg|opus|webm|aac)(\?|$)/.test(u)) res.audios.push(r.status() + ' ' + u.replace(BASE, '')); });
    page.on('pageerror', e => res.errores.push(String(e).slice(0, 150)));
    await page.evaluateOnNewDocument(() => { window.__sonaron = []; const P = HTMLMediaElement.prototype, play = P.play;
      P.play = function () { if (!this.__i) { this.__i = 1; this.addEventListener('playing', () => window.__sonaron.push(this.currentSrc)); } return play.apply(this, arguments); }; });
    await page.goto(BASE + ruta, { waitUntil: 'networkidle2', timeout: 90000 });
    await dormir(2500);
    if (nom.startsWith('mapa')) {
      await page.goto(BASE + '#/descubrir', { waitUntil: 'networkidle2' }); await dormir(1000);
      await page.evaluate(() => document.querySelector('.comp') && document.querySelector('.comp').click()); await dormir(1500);
      await page.evaluate(h => location.hash = h, ruta.slice(1)); await dormir(5000);
      res.mapa = await page.evaluate(() => ({ nodos: [...document.querySelectorAll("[href*=mddi], [aria-label*=roceso], [data-act]")].map(x => (x.getAttribute("aria-label")||x.textContent.trim()).slice(0,50) + " → " + (x.getAttribute("href")||x.dataset.act||"") + " [" + x.className + "]"),
        enProceso: (document.body.innerText.match(/En proceso/g) || []).length, hash: location.hash }));
    }
    if (nom.startsWith('juego')) {
      // primer toque: el botón de empezar (o un toque en el centro)
      const hecho = await page.evaluate(() => { const b = [...document.querySelectorAll('button, [role=button], a')].find(x => x.offsetWidth && /jugar|empez|comenz|inicio|vamos|entrar/i.test(x.textContent));
        if (b) { b.click(); return b.textContent.trim().slice(0, 40); } return null; });
      res.boton = hecho;
      if (!hecho) await page.mouse.click(683, 384);
      await dormir(9000);
    }
    const img = await page.evaluate(() => { const imgs = [...document.querySelectorAll('img')].filter(i => i.offsetWidth);
      return { visibles: imgs.length, rotas: imgs.filter(i => i.complete && !i.naturalWidth).map(i => i.src) }; });
    res.sonaron = await page.evaluate(() => [...new Set(window.__sonaron)].map(s => s.split('/').slice(-2).join('/')));
    await page.screenshot({ path: `${OUT}/${nom}.png` });
    console.log(JSON.stringify({ nom, ...img, boton: res.boton, mapa: res.mapa, sonaron: res.sonaron.length, ej: res.sonaron.slice(0, 2), audiosPedidos: res.audios.length, malos: res.malos.slice(0, 5), errores: res.errores.slice(0, 3) }));
    await ctx.close();
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
