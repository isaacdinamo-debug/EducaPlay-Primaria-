// Capturas comparables de todas las pantallas de los cuatro juegos en siete tamaños (9/12/2026, peso y motor común).
// Cada pantalla se abre con ?prueba&p=<id>, con el azar fijo (Math.random con semilla) y, pasada la espera, se
// congelan las animaciones: las que terminan, en su final; las que se repiten, en su comienzo; los videos, en 0.
// Así dos corridas del mismo código dan la misma imagen y se puede comparar antes y después de un cambio.
// También anota en qué tamaño se ve cada imagen (px del escenario) para exportarlas al doble (aligerar_imagenes.py).
//   python3 -m http.server 8791            (desde la raíz del sitio)
//   node herramientas/peso-y-motor-12-09/capturar.js <salida> [juegos=1g-m01,1g-m02,2g-m01,2g-m02] [tamaños]
const puppeteer = require('puppeteer-core'), fs = require('fs'), path = require('path');
const BASE = process.env.MEDIR_BASE || 'http://localhost:8791/';
const JUEGOS = { '1g-m01': '1G-M01-tesoros-en-el-ibera', '1g-m02': '1G-M02-una-pista-una-aventura', '2g-m01': '2G-M01-cuidado-con-el-tronco-que-respira', '2g-m02': '2G-M02-mision-en-las-alturas' };
const TAM = ['390x844', '844x390', '768x1024', '1024x768', '1366x768', '375x667', '360x640'];
const [salida, juegosArg, tamArg] = process.argv.slice(2);
if (!salida) { console.error('Uso: capturar.js <salida> [juegos] [tamaños]'); process.exit(2); }
const juegos = juegosArg ? juegosArg.split(',') : Object.keys(JUEGOS), tams = tamArg ? tamArg.split(',') : TAM;
const ESPERA = +(process.env.ESPERA || 3000);
fs.mkdirSync(salida, { recursive: true });

function enPagina() {   // corre antes que el juego
  let s = 9122026; Math.random = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  window.__imgs = {};
  window.__medir = () => {
    const esc = (window.VISTA && VISTA.s) || 1;
    for (const el of document.querySelectorAll('body *')) {
      const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const urls = [];
      if (el.tagName === 'IMG' && el.currentSrc) urls.push(['img', el.currentSrc]);
      else if (el.tagName === 'image') urls.push(['svg', el.href.baseVal]);
      for (const m of (cs.backgroundImage || '').matchAll(/url\("?([^")]+)"?\)/g)) urls.push(['fondo', m[1]]);
      if (!urls.length) continue;
      const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
      for (let [tag, u] of urls) {
        u = decodeURI(u.replace(/^.*?\/(modulos|arte|materiales|fuentes)\//, '$1/').split('?')[0]);
        const a = window.__imgs[u] ||= { w: 0, h: 0, usos: {} };
        a.w = Math.max(a.w, Math.round(r.width / esc)); a.h = Math.max(a.h, Math.round(r.height / esc));
        a.usos[tag + ' ' + (tag === 'fondo' ? cs.backgroundSize : '')] = 1;
      }
    }
  };
}
function congelar() {
  for (const a of document.getAnimations()) { try { const t = a.effect.getComputedTiming(); if (t.iterations === Infinity) { a.pause(); a.currentTime = 0; } else a.finish(); } catch (e) { try { a.pause(); } catch (_) {} } }
  document.querySelectorAll('video').forEach(v => { v.pause(); try { v.currentTime = 0; } catch (e) {} });
  const st = document.createElement('style'); st.textContent = '*,*::before,*::after{caret-color:transparent!important}'; document.head.appendChild(st);
}

(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required', '--hide-scrollbars', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
  const previo = path.join(salida, 'imagenes.json');   // se suman a las de una corrida anterior en la misma carpeta
  const medidas = fs.existsSync(previo) ? JSON.parse(fs.readFileSync(previo, 'utf8')) : {}, errores = [];
  for (const j of juegos) {
    const p0 = await b.newPage(); await p0.goto(BASE + `modulos/${JUEGOS[j]}.html?prueba`, { waitUntil: 'load' });
    const ids = await p0.evaluate(() => Object.keys(PANTALLAS)); await p0.close();
    const tareas = []; for (const t of tams) for (const id of ids) tareas.push([t, id]);
    const una = async (tarea, intento = 1) => { try { await una0(tarea); } catch (e) { if (intento < 3) return una(tarea, intento + 1); errores.push(`${j} ${tarea.join(' ')}: no se pudo capturar (${e.message})`); } };
    const una0 = async ([t, id]) => {
      const ctx = await b.createBrowserContext();   // cada pantalla con su propio almacenamiento (sin avance de otra pestaña)
      const [W, H] = t.split('x').map(Number), p = await ctx.newPage();
      try {
      p.on('pageerror', e => errores.push(`${j} ${t} ${id}: ${e.message}`));
      await p.evaluateOnNewDocument(enPagina);
      await p.setViewport({ width: W, height: H, isMobile: W < 1100, hasTouch: W < 1100 });
      await p.goto(BASE + `modulos/${JUEGOS[j]}.html?prueba&p=${id}`, { waitUntil: 'load' });
      await p.evaluate(() => localStorage.clear());
      await new Promise(r => setTimeout(r, ESPERA));
      await p.evaluate(() => { if (typeof ajustar === 'function') ajustar(); }); await new Promise(r => setTimeout(r, 400));
      await p.evaluate(congelar); await new Promise(r => setTimeout(r, 300));
      await p.evaluate(() => window.__medir());
      await p.screenshot({ path: path.join(salida, `${j}-${t}-${id}.png`), captureBeyondViewport: false });
      const m = await p.evaluate(() => window.__imgs);
      for (const [u, a] of Object.entries(m)) { const x = medidas[u] ||= { w: 0, h: 0, usos: {}, juegos: {} }; x.w = Math.max(x.w, a.w); x.h = Math.max(x.h, a.h); Object.assign(x.usos, a.usos); x.juegos[j] = 1; }
      fs.writeFileSync(previo, JSON.stringify(medidas, null, 1));
      } finally { await ctx.close().catch(() => {}); }
    };
    for (let i = 0; i < tareas.length; i += 4) await Promise.all(tareas.slice(i, i + 4).map(una));
    console.log(`${j}: ${tareas.length} capturas`);
  }
  fs.writeFileSync(path.join(salida, 'imagenes.json'), JSON.stringify(medidas, null, 1));
  fs.writeFileSync(path.join(salida, 'errores.json'), JSON.stringify([...new Set(errores)], null, 1));
  console.log(errores.length ? `${errores.length} errores de página (errores.json)` : 'sin errores de página');
  await b.close();
})();
