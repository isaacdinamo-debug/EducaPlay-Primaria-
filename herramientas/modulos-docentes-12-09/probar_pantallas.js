// Fase B para los juegos de los docentes (9/12): recorre cada pantalla del juego (?p=<id>, las de PANTALLAS) en los
// 7 tamaños (y en 320×568, desde el 29/12) de la fase B del módulo 1 y, en cada una, cuando la voz terminó y no hay nadie caminando, mide si algo
// queda tapado: botones que se pisan entre sí (con su nombre), botones sobre la consigna o el título, la franja de
// subtítulos sobre los personajes o las piezas, y piezas fuera de la pantalla. Saca una captura de cada pantalla.
// Después de medir toca COMENZAR / CONTINUAR (si están) para pasar a la pantalla siguiente y medirla también.
//   python3 -m http.server 8791   (desde la raíz del sitio)
//   NODE_PATH=node_modules node herramientas/modulos-docentes-12-09/probar_pantallas.js <juego> [tamaño…]
//   juego: 1g-m02 | 2g-m01 | 2g-m02 (o el nombre del HTML)
// Con VOCES=1 juega con la voz prendida (sin ?prueba, en silencio) y anota cada frase que el juego no encuentra
// grabada (cae a la voz del dispositivo): sale en voces-faltan.json, para generarlas.
// 29/12/2026: tres errores de medida daban avisos falsos, y se corrigieron sin sacar ningún control:
//   - cada botón se medía como un solo rectángulo que abarcaba el dibujo redondo y el rótulo, con sus esquinas vacías
//     («huellas detrás de SONIDO» en todas las pantallas de celular): ahora se miden el círculo y el rótulo por separado;
//   - la capa de hojitas con viento («brisa cartel», de toda la pantalla y sin toque) contaba como un cartel;
//   - se medía con los personajes todavía entrando («ELEGIR sobre Kapi»): ahora se espera a que queden quietos. Los botones
//     entre sí se miden además antes, porque dos pueden pisarse sólo un momento (CONTINUAR sobre ADELANTAR).
//   - el rectángulo de un personaje o del título incluye sus esquinas transparentes: ese aviso ahora se confirma con los
//     píxeles (se saca una foto del lugar del botón con el dibujo y otra sin él; hasta 20 píxeles, un roce del contorno, no se avisa como falla
//     pero queda en la lista de rectángulos que se tocan).
//     Los botones se miden quietos: el latido que llama la atención los agranda un momento.
//   Y se sumaron tres cosas que no miraba: los personajes de las aperturas (.ap-a), los botones de la
//   escena sobre un personaje (también con los píxeles) y las tarjetas sobre la cara de un personaje.
// Para comprobar que el medidor sigue viendo las fallas de verdad: ROTO='<reglas de estilo>' las agrega al juego sólo durante
// la prueba y tiene que avisar. Ejemplo: ROTO='#controles #btnReiniciar{translate:0 -60px}'
// La letra del subtítulo se informa aparte de las superposiciones: falla por debajo de 16 px (mínimo del proyecto) y se
// avisa, sin contarla como falla, si está entre 16 y 18 (la pauta D-04).
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const BASE = process.env.MEDIR_BASE || 'http://localhost:8791/';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const JUEGOS = { '1g-m02': '1G-M02-una-pista-una-aventura', '2g-m01': '2G-M01-cuidado-con-el-tronco-que-respira', '2g-m02': '2G-M02-mision-en-las-alturas' };
const juego = JUEGOS[process.argv[2]] || process.argv[2];
const TODOS = [[390, 844], [844, 390], [768, 1024], [1024, 768], [1366, 768], [375, 667], [360, 640], [320, 568]];
const pedidos = process.argv.slice(3).map(t => t.split('x').map(Number));
const TAM = pedidos.length ? pedidos : TODOS;
const OUT = process.env.MEDIR_OUT || path.join(__dirname, 'capturas', process.argv[2] || 'juego');
fs.mkdirSync(OUT, { recursive: true });
const dormir = ms => new Promise(r => setTimeout(r, ms));
const VOCES = !!process.env.VOCES, Q = VOCES ? '' : 'prueba';

function medir(soloBotones) {
  // el latido y el vaivén que llaman la atención sobre un botón no se terminan nunca: se miden en su lugar de reposo
  document.getAnimations().forEach(a => { const t = a.effect?.target; if (t?.closest?.('.b, button') && a.effect.getTiming().iterations === Infinity) { a.pause(); a.currentTime = 0; } });
  const R = el => el.getBoundingClientRect();
  const corta = (a, b) => { const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return x > 4 && y > 4 ? x * y : 0; };
  const vis = el => { const r = R(el), cs = getComputedStyle(el); return r.width > 2 && r.height > 2 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > .05 && !el.closest('[hidden]'); };
  const caja = b => { const r = R(b), e = b.querySelector('.etq, span'); if (!e || !vis(e)) return r; const q = R(e); return { left: Math.min(r.left, q.left), right: Math.max(r.right, q.right), top: Math.min(r.top, q.top), bottom: Math.max(r.bottom, q.bottom) }; };
  // las partes que se ven de un botón: el dibujo (redondo, si es tan alto como ancho) y su rótulo
  const partes = b => { const r = R(b), e = b.querySelector('.etq, span'), k = r.width / r.height, p = [{ r, redondo: k > .8 && k < 1.25 }]; if (e && vis(e)) p.push({ r: R(e) }); return p; };
  const toca = (p, q) => { if (!p.redondo && q.redondo) return toca(q, p); if (corta(p.r, q.r) <= 0) return false; if (!p.redondo) return true;
    const cx = (p.r.left + p.r.right) / 2, cy = (p.r.top + p.r.bottom) / 2, rad = Math.min(p.r.width, p.r.height) / 2;
    if (q.redondo) return Math.hypot(cx - (q.r.left + q.r.right) / 2, cy - (q.r.top + q.r.bottom) / 2) < rad + Math.min(q.r.width, q.r.height) / 2 - 4;
    return Math.hypot(cx - Math.max(q.r.left, Math.min(cx, q.r.right)), cy - Math.max(q.r.top, Math.min(cy, q.r.bottom))) < rad - 2; };
  const pisa = (b, r) => partes(b).some(p => toca(p, { r })), pisanse = (a, b) => partes(a).some(p => partes(b).some(q => toca(p, q)));
  const nombre = b => b.getAttribute('aria-label') || b.dataset.boton || b.id || (b.textContent || '').trim().slice(0, 20);
  const pausa = document.querySelector('.velo-pausa, #pausaVelo.on, .modal');
  const botones = [...document.querySelectorAll('#controles .b, header button, footer button, #escena button.accion, #escena .b, #acciones .b')].filter(vis).filter(b => !b.closest('.velo-pausa, .modal, .hojaP'));
  const prob = [], dudas = [];
  const duda = (txt, e, b, zona) => { e.dataset.duda = e.dataset.duda || String(dudas.length + 1); b.dataset.dudab = b.dataset.dudab || String(dudas.length + 1);
    dudas.push({ txt, e: e.dataset.duda, b: b.dataset.dudab, zonas: partes(b).filter(p => toca(p, { r: zona })).map(p => ({ x: p.r.left, y: p.r.top, width: p.r.width, height: p.r.height, redondo: !!p.redondo })) }); };
  for (let i = 0; i < botones.length; i++) for (let j = i + 1; j < botones.length; j++)
    if (!botones[i].contains(botones[j]) && !botones[j].contains(botones[i]) && pisanse(botones[i], botones[j])) prob.push(`${nombre(botones[i])} se pisa con ${nombre(botones[j])}`);
  if (soloBotones) return prob;
  const textos = [...document.querySelectorAll('#escena .consigna, #escena .titulo-act, #escena .cartel-fin, #escena .fin h2, #escena .portada-t, #escena .panel, #escena .saber')].filter(vis);
  textos.forEach(t => botones.forEach(b => { if (!t.contains(b) && pisa(b, R(t))) { const x = `${nombre(b)} sobre ${t.className.split(' ')[0]}`; t.matches('.portada-t') ? duda(x, t, b, R(t)) : prob.push(x); }; }));
  // las huellas de avance no se pisan con botones, consigna ni títulos
  const hs = document.querySelector('#huellas');
  if (hs && vis(hs)) { botones.forEach(b => { if (pisa(b, R(hs))) prob.push(`huellas detrás de ${nombre(b)}`); });
    textos.forEach(t => { if (corta(R(hs), R(t)) > 0) prob.push(`huellas sobre ${t.className.split(' ')[0]}`); }); }
  // los botones de arriba y AYUDA no tapan personajes ni paneles grandes de la escena
  const fijos = [...document.querySelectorAll('#controles .b, header button, #escena .accion.b')].filter(vis);
  [...document.querySelectorAll('#escena .pj, #escena .columna, #escena .col, #escena .cartel, #escena .tarjeta, #escena .carta, #escena .ap-a[data-quien] .ap-fig')].filter(vis).filter(e => !e.matches('.camina, .vuela, .sale, .entra, .brisa')).forEach(e => {
    const r = R(e.querySelector('.in, img, .kbox') || e); const c = { left: r.left + r.width * .18, right: r.right - r.width * .18, top: r.top + r.height * .08, bottom: r.bottom - r.height * .08 };
    (e.matches('.ap-fig, .pj') ? botones : fijos).filter(b => !e.contains(b) && !b.contains(e)).forEach(b => { const pj = e.matches('.pj, .ap-fig'); if (!pisa(b, pj ? r : c)) return; const x = `${nombre(b)} sobre ${pj ? 'personaje ' + (e.dataset.tipo || e.closest('[data-quien]')?.dataset.quien || '') : e.className.split(' ')[0]}`; pj ? duda(x, e, b, r) : prob.push(x); }); });
  // las tarjetas no tapan la cara de un personaje quieto
  [...document.querySelectorAll('#escena .ventana .pj')].filter(vis).forEach(e => { const r = R(e.querySelector('.in, img, .kbox') || e), c = { left: r.left + r.width * .18, right: r.right - r.width * .18, top: r.top + r.height * .08, bottom: r.top + r.height * .4 };
    if ([...document.querySelectorAll('#escena .carta')].filter(vis).some(k => corta(R(k), c) > 0)) prob.push(`tarjeta sobre la cara de ${e.dataset.tipo || 'un personaje'}`); });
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
  const sub = document.querySelector('#sub'); let letra = 0;
  if (sub && sub.textContent.trim() && vis(sub)) { const st = document.querySelector('#stage'); let k = 1; if (st && st.contains(sub)) { const m = new DOMMatrix(getComputedStyle(st).transform); k = Math.hypot(m.a, m.b); } const px = parseFloat(getComputedStyle(sub).fontSize) * Math.abs(k); if (px < 15.95) prob.push(`subtítulo chico (${px.toFixed(1)} px)`); else if (px < 17.9) letra = +px.toFixed(1); }
  return { id: (typeof S !== 'undefined' && S.id) || '?', problemas: [...new Set(prob)], dudas, letra, pausa: !!pausa };
}

// ¿hay dibujo de verdad debajo del botón? Con todo quieto y el botón escondido, se compara el lugar con y sin el dibujo
async function confirmar(page, d) {
  const ver = v => page.evaluate((d, v) => { const e = document.querySelector(`[data-duda="${d.e}"]`), b = document.querySelector(`[data-dudab="${d.b}"]`);
    document.getAnimations().forEach(a => { try { v === 'fin' ? a.play() : a.pause(); } catch (x) { } }); if (!e || !b) return;
    b.style.opacity = v === 'fin' ? '' : '0'; b.style.transition = e.style.transition = v === 'fin' ? '' : 'none'; e.style.setProperty('opacity', v === 'sin' ? '0' : '', 'important'); if (v === 'fin') e.style.removeProperty('opacity'); }, d, v);
  let n = 0;
  for (const z of d.zonas) { const clip = { x: Math.round(z.x), y: Math.round(z.y), width: Math.round(z.width), height: Math.round(z.height) }, f = [];
    for (const v of ['con', 'sin']) { await ver(v); await dormir(120); f.push(await page.screenshot({ clip, encoding: 'base64', captureBeyondViewport: false })); }
    n += await page.evaluate(async (f, redondo) => { const d = []; for (const x of f) { const i = new Image(); i.src = 'data:image/png;base64,' + x; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); d.push(g.getImageData(0, 0, c.width, c.height)); }
      const [a, b] = d, W = a.width, H = a.height; let n = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (redondo && Math.hypot(x - W / 2, y - H / 2) > Math.min(W, H) / 2 - 1) continue; const k = (y * W + x) * 4; if (Math.abs(a.data[k] - b.data[k]) + Math.abs(a.data[k + 1] - b.data[k + 1]) + Math.abs(a.data[k + 2] - b.data[k + 2]) > 60) n++; } return n; }, f, z.redondo); }
  await ver('fin'); return n;
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const res = { juego, tamaños: {} };
  let total = 0;
  const k0 = (id, paso) => paso ? `${id} · ${paso}` : id;
  for (const [W, H] of TAM) {
    const descartes = [], letras = [];
    const eti = `${W}x${H}`, pantallas = {}, errores = [];
    const page = await browser.newPage();
    page.on('pageerror', e => errores.push(e.message));
    page.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errores.push(r.status() + ' ' + r.url()); });
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: W < 1100, hasTouch: true });
    if (process.env.ROTO) await page.evaluateOnNewDocument(css => addEventListener('DOMContentLoaded', () => { const e = document.createElement('style'); e.textContent = css; document.body.append(e); }), process.env.ROTO);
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
        const antes = await page.evaluate(medir, true);
        // que nadie esté entrando: las posiciones de personajes y tarjetas iguales en dos miradas seguidas (hasta 8 s)
        let foto = ''; for (let n = 0; n < 20; n++) { const f = await page.evaluate(() => [...document.querySelectorAll('#escena .pj, #escena .ap-a, #escena .carta, #escena .ventana')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width].map(x => Math.round(x / 4)); }).join()); if (f === foto) break; foto = f; await dormir(400); }
        const m = await page.evaluate(medir); m.problemas = [...new Set([...antes, ...m.problemas])];
        if (m.letra) letras.push(m.letra);
        for (const d of m.dudas) { const px = await confirmar(page, d); if (px > 20) m.problemas.push(`${d.txt} (${px} px)`); else descartes.push(`${k0(id, paso)}: ${d.txt}${px ? ` (${px} px)` : ''}`); }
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
    res.tamaños[eti] = { pantallas, errores, descartes, letras };
    if (letras.length) console.log(`   ${eti}: aviso, letra del subtítulo entre 16 y 18 px (${[...new Set(letras)].join(', ')} px) en ${letras.length} pantallas`);
    if (descartes.length) console.log(`   ${eti}: rectángulos que se tocan sin tapar el dibujo: ${descartes.join(' | ')}`);
    if (VOCES) { fs.writeFileSync(path.join(OUT, 'voces-faltan.json'), JSON.stringify(Object.keys(faltan), null, 1)); console.log(Object.keys(faltan).length, 'frases sin grabación'); }
    const con = Object.entries(pantallas).filter(([, p]) => p.length);
    console.log(eti, ids.length, 'pantallas ·', con.length ? con.map(([k, p]) => `${k}: ${p.join('; ')}`).join(' | ') : '0 superposiciones', errores.length ? '· errores: ' + [...new Set(errores)].join(' / ') : '');
    await page.close();
  }
  fs.writeFileSync(path.join(OUT, 'resultado.json'), JSON.stringify(res, null, 1));
  await Promise.race([browser.close(), dormir(8000)]); browser.process()?.kill('SIGKILL');
  process.exit(total || Object.values(res.tamaños).some(t => t.errores.length) ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
