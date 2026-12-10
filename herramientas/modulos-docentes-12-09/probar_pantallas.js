// Fase B para los juegos de los docentes (9/12): recorre cada pantalla del juego (?p=<id>, las de PANTALLAS) en los
// 7 tamaños de la fase B del módulo 1 y, en cada una, cuando la voz terminó y no hay nadie caminando, mide si algo
// queda tapado: botones que se pisan entre sí (con su nombre), botones sobre la consigna o el título, la franja de
// subtítulos sobre los personajes o las piezas, y piezas fuera de la pantalla. Saca una captura de cada pantalla.
// Después de medir toca COMENZAR / CONTINUAR (si están) para pasar a la pantalla siguiente y medirla también.
//   python3 -m http.server 8791   (desde la raíz del sitio)
//   NODE_PATH=node_modules node herramientas/modulos-docentes-12-09/probar_pantallas.js <juego> [tamaño…]
//   juego: 1g-m02 | 2g-m01 | 2g-m02 (o el nombre del HTML)
// Con VOCES=1 juega con la voz prendida (sin ?prueba, en silencio) y anota cada frase que el juego no encuentra
// grabada (cae a la voz del dispositivo): sale en voces-faltan.json, para generarlas.
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const BASE = process.env.MEDIR_BASE || 'http://localhost:8791/';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const JUEGOS = { '1g-m02': '1G-M02-una-pista-una-aventura', '2g-m01': '2G-M01-cuidado-con-el-tronco-que-respira', '2g-m02': '2G-M02-mision-en-las-alturas' };
const juego = JUEGOS[process.argv[2]] || process.argv[2];
const TODOS = [[390, 844], [844, 390], [768, 1024], [1024, 768], [1366, 768], [375, 667], [360, 640]];
const pedidos = process.argv.slice(3).map(t => t.split('x').map(Number));
const TAM = pedidos.length ? pedidos : TODOS;
const OUT = process.env.MEDIR_OUT || path.join(__dirname, 'capturas', process.argv[2] || 'juego');
fs.mkdirSync(OUT, { recursive: true });
const dormir = ms => new Promise(r => setTimeout(r, ms));
const VOCES = !!process.env.VOCES, Q = VOCES ? '' : 'prueba';

function medir() {
  const R = el => el.getBoundingClientRect();
  const corta = (a, b) => { const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return x > 4 && y > 4 ? x * y : 0; };
  const vis = el => { const r = R(el), cs = getComputedStyle(el); return r.width > 2 && r.height > 2 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > .05 && !el.closest('[hidden]'); };
  const caja = b => { const r = R(b), e = b.querySelector('.etq, span'); if (!e || !vis(e)) return r; const q = R(e); return { left: Math.min(r.left, q.left), right: Math.max(r.right, q.right), top: Math.min(r.top, q.top), bottom: Math.max(r.bottom, q.bottom) }; };
  const nombre = b => b.getAttribute('aria-label') || b.dataset.boton || b.id || (b.textContent || '').trim().slice(0, 20);
  const pausa = document.querySelector('.velo-pausa, #pausaVelo.on, .modal');
  const botones = [...document.querySelectorAll('#controles .b, header button, footer button, #escena button.accion, #escena .b, #acciones .b')].filter(vis).filter(b => !b.closest('.velo-pausa, .modal, .hojaP'));
  const prob = [];
  for (let i = 0; i < botones.length; i++) for (let j = i + 1; j < botones.length; j++)
    if (!botones[i].contains(botones[j]) && !botones[j].contains(botones[i]) && corta(caja(botones[i]), caja(botones[j])) > 0) prob.push(`${nombre(botones[i])} se pisa con ${nombre(botones[j])}`);
  const textos = [...document.querySelectorAll('#escena .consigna, #escena .titulo-act, #escena .cartel-fin, #escena .fin h2, #escena .portada-t, #escena .panel, #escena .saber')].filter(vis);
  textos.forEach(t => botones.forEach(b => { if (!t.contains(b) && corta(caja(b), R(t)) > 0) prob.push(`${nombre(b)} sobre ${t.className.split(' ')[0]}`); }));
  // las huellas de avance no se pisan con botones, consigna ni títulos
  const hs = document.querySelector('#huellas');
  if (hs && vis(hs)) { botones.forEach(b => { if (corta(R(hs), caja(b)) > 0) prob.push(`huellas detrás de ${nombre(b)}`); });
    textos.forEach(t => { if (corta(R(hs), R(t)) > 0) prob.push(`huellas sobre ${t.className.split(' ')[0]}`); }); }
  // los botones de arriba y AYUDA no tapan personajes ni paneles grandes de la escena
  const fijos = [...document.querySelectorAll('#controles .b, header button, #escena .accion.b')].filter(vis);
  [...document.querySelectorAll('#escena .pj, #escena .columna, #escena .col, #escena .cartel, #escena .tarjeta, #escena .carta')].filter(vis).filter(e => !e.matches('.camina, .vuela, .sale, .entra')).forEach(e => {
    const r = R(e.querySelector('.in, img, .kbox') || e); const c = { left: r.left + r.width * .18, right: r.right - r.width * .18, top: r.top + r.height * .08, bottom: r.bottom - r.height * .08 };
    fijos.forEach(b => { if (corta(caja(b), c) > 0) prob.push(`${nombre(b)} sobre ${e.matches('.pj') ? 'personaje ' + (e.dataset.tipo || '') : e.className.split(' ')[0]}`); }); });
  // el nombre de un botón de la escena no se mete en la franja de subtítulos ni se sale de la pantalla
  const pie0 = document.querySelector('footer');
  const esc0 = document.querySelector('#escena'), zoom = esc0 && (getComputedStyle(esc0).scale !== 'none' && getComputedStyle(esc0).scale !== '1');   // la cámara del juego acerca la escena un momento
  if (pie0 && vis(pie0) && !zoom) { const rf = R(pie0); botones.filter(b => b.closest('#escena')).forEach(b => { const c = caja(b); if (c.bottom > rf.top + 3 && c.top < rf.top) prob.push(`${nombre(b)} cortado por la franja`); }); }
  // la franja de subtítulos (footer) no tapa personajes, piezas jugables ni la consigna
  const pie = document.querySelector('footer');
  if (pie && vis(pie)) {
    const rf = R(pie);
    [...document.querySelectorAll('#escena .pj, #escena .consigna, #escena .tarjeta, #escena .celda, #escena .carta, #escena .alg, #escena .num')].filter(vis)
      .filter(e => !e.matches('.camina, .vuela, .sale, .entra'))
      .forEach(e => { const r = R(e.querySelector('.in, img, .kbox') || e); const cuerpo = { left: r.left + r.width * .15, right: r.right - r.width * .15, top: r.top, bottom: r.bottom - r.height * .08 };
        if (corta(rf, cuerpo) > (cuerpo.right - cuerpo.left) * (cuerpo.bottom - cuerpo.top) * .04) prob.push(`franja de subtítulos sobre ${e.matches('.pj') ? 'personaje ' + (e.dataset.tipo || '') : e.className.split(' ')[0]}`); });
  }
  // lo que se toca, adentro de la pantalla
  const fuera = [...document.querySelectorAll('#escena button, #escena [tabindex="0"], #escena .tarjeta, #escena .celda')].filter(vis).filter(e => { const r = R(e); return r.right < 2 || r.left > innerWidth - 2 || r.bottom < 2 || r.top > innerHeight - 2; }).length;
  if (fuera) prob.push(`${fuera} piezas fuera de la pantalla`);
  // tamaño de letra real del subtítulo y de la consigna (D-04: ≥ 18 px reales)
  const sub = document.querySelector('#sub');
  if (sub && sub.textContent.trim() && vis(sub)) { const st = document.querySelector('#stage'); let k = 1; if (st && st.contains(sub)) { const m = new DOMMatrix(getComputedStyle(st).transform); k = Math.hypot(m.a, m.b); } const px = parseFloat(getComputedStyle(sub).fontSize) * Math.abs(k); if (px < 17.9) prob.push(`subtítulo chico (${px.toFixed(1)} px)`); }
  return { id: (typeof S !== 'undefined' && S.id) || '?', problemas: [...new Set(prob)], pausa: !!pausa };
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const res = { juego, tamaños: {} };
  let total = 0;
  for (const [W, H] of TAM) {
    const eti = `${W}x${H}`, pantallas = {}, errores = [];
    const page = await browser.newPage();
    page.on('pageerror', e => errores.push(e.message));
    page.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errores.push(r.status() + ' ' + r.url()); });
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: W < 1100, hasTouch: true });
    if (VOCES) await page.evaluateOnNewDocument(() => { window.__faltan = {}; addEventListener('load', () => { const orig = window.rutaGrabada; if (typeof orig !== 'function') return;
      window.rutaGrabada = function (quien, texto) { const g = orig.apply(this, arguments); if (!g || g.manifiesto === false) { const k = (QUIEN[quien] || {}).clave + '|' + texto; window.__faltan[k] = (window.__faltan[k] || 0) + 1; } return g; }; }); });
    await page.goto(BASE + `modulos/${juego}.html?${Q}`, { waitUntil: 'networkidle2' });
    const ids = await page.evaluate(() => Object.keys(PANTALLAS));
    const quieto = () => page.waitForFunction(() => !Voz.hablando && !document.querySelector('.pj.camina, .pj.vuela'), { timeout: VOCES ? 120000 : 30000, polling: 150 }).catch(() => {});
    const faltan = {};
    for (const id of ids) {
      await page.goto(BASE + `modulos/${juego}.html?${Q}&p=${id}`, { waitUntil: 'networkidle2' });
      if (VOCES) await page.evaluate(() => { try { audio && audio(); } catch (e) {} });
      await page.waitForFunction(id => typeof S !== 'undefined' && S.id === id, { timeout: 15000, polling: 100 }, id).catch(() => {});
      for (let paso = 0; paso < 4; paso++) {
        await quieto(); await dormir(900);
        const m = await page.evaluate(medir);
        const k = paso ? `${id} · ${paso}` : id;
        pantallas[k] = m.problemas; total += m.problemas.length;
        await page.screenshot({ path: path.join(OUT, `${eti}-${k.replace(/[ ·]+/g, '-')}.png`) });
        // seguir: COMENZAR / CONTINUAR / ESCUCHAR si están; si no hay, termina esta pantalla
        const siguio = await page.evaluate(id => { const b = [...document.querySelectorAll('#escena button, #acciones button')].find(b => /^(COMENZAR|CONTINUAR|ESCUCHAR|ADELANTAR)$/i.test((b.dataset.boton || b.getAttribute('aria-label') || b.textContent || '').trim()) && !b.disabled && getComputedStyle(b).display !== 'none');
          if (!b) return false; b.click(); return true; }, id);
        if (!siguio) break;
        await dormir(600);
        const nuevo = await page.evaluate(() => S.id);
        if (nuevo !== id && ids.includes(nuevo)) break;   // pasó a otra pantalla: esa se mide en su vuelta
      }
      if (VOCES) Object.assign(faltan, await page.evaluate(() => window.__faltan || {}));
    }
    res.tamaños[eti] = { pantallas, errores };
    if (VOCES) { fs.writeFileSync(path.join(OUT, 'voces-faltan.json'), JSON.stringify(Object.keys(faltan), null, 1)); console.log(Object.keys(faltan).length, 'frases sin grabación'); }
    const con = Object.entries(pantallas).filter(([, p]) => p.length);
    console.log(eti, ids.length, 'pantallas ·', con.length ? con.map(([k, p]) => `${k}: ${p.join('; ')}`).join(' | ') : '0 superposiciones', errores.length ? '· errores: ' + [...new Set(errores)].join(' / ') : '');
    await page.close();
  }
  fs.writeFileSync(path.join(OUT, 'resultado.json'), JSON.stringify(res, null, 1));
  await browser.close();
  if (total || Object.values(res.tamaños).some(t => t.errores.length)) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
