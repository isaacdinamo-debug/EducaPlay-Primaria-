// Fase B · prueba de punta a punta: un «chico simulado» juega las 5 actividades enteras (con un error y su
// reintento en cada una), gira el aparato en el medio de la actividad 1 y, en cada pantalla, mide si algo
// queda tapado: el botón de Kapi sobre Kapi, un botón sobre lo que se toca o se cuenta, crías que se pisan.
//   python3 -m http.server 8791   (desde la raíz del sitio)
//   NODE_PATH=<puppeteer-core> node herramientas/auditoria-m1/fase-b/probar_fase_b.js [rapido]
// Por defecto usa ?prueba (esperas ×12, sin voz). Con «lento» juega a velocidad real en 390×844.
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const BASE = process.env.MEDIR_BASE || 'http://localhost:8791/';
const OUT = process.env.MEDIR_OUT || path.join(__dirname, 'despues');
fs.mkdirSync(OUT, { recursive: true });
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const LENTO = process.argv.includes('lento');
const dormir = ms => new Promise(r => setTimeout(r, ms));
const TAM = LENTO ? [[390, 844]] : [[390, 844], [844, 390], [768, 1024], [1024, 768], [1366, 768], [375, 667], [360, 640]];   // 2/12: + celulares chicos (iPhone SE, Android)

// medición dentro de la página: qué se tapa con qué (en px reales)
function medirTapados() {
  const R = el => el.getBoundingClientRect();
  const corta = (a, b) => { const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return x > 4 && y > 4 ? x * y : 0; };
  const vis = el => { const r = R(el), cs = getComputedStyle(el); return r.width > 2 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > .05; };
  const botones = [...document.querySelectorAll('#controles>.b, #acciones .b')].filter(vis);
  const kapiBtn = document.querySelector('#ayuda');
  const kapi = document.querySelector('.pj[data-tipo=kapi] .kbox, .pj[data-tipo=kapi] img');
  const prob = [];
  // el cuerpo de Kapi: se mide la mitad de abajo del dibujo (los pies y la panza), que es lo que cae en la esquina
  if (kapi && vis(kapi)) { const r = R(kapi), cuerpo = { left: r.left + r.width * .2, right: r.right - r.width * .2, top: r.top + r.height * .25, bottom: r.bottom - 6 };
    if (kapiBtn && corta(R(kapiBtn), cuerpo) > 0) prob.push('botón de Kapi sobre Kapi'); }
  const jugables = [...document.querySelectorAll('#escena .zona, #escena .fruto:not(.enCanasta), #escena .pichon, #escena .tarjeta:not(.suelta), #escena .num')].filter(vis);
  jugables.forEach(j => botones.forEach(b => { const a = corta(R(j), R(b)); const rj = R(j); if (a > rj.width * rj.height * .15) prob.push(`${b.getAttribute('aria-label')} tapa ${j.className.split(' ')[0]}`); }));
  // crías que se pisan (C4): se mide el dibujo visible de la cría (≈ 72 % del ancho del cuadrado)
  const crias = [...document.querySelectorAll('#escena .pichon')].filter(vis).map(p => { const r = R(p.querySelector('svg') || p); const m = r.width * .14; return { left: r.left + m, right: r.right - m, top: r.top + r.height * .02, bottom: r.bottom - r.height * .04 }; });
  let pisan = 0; for (let i = 0; i < crias.length; i++) for (let j = i + 1; j < crias.length; j++) if (corta(crias[i], crias[j]) > 0) pisan++;
  if (pisan) prob.push(`${pisan} pares de crías se pisan`);
  // Kapi y el nido no se tocan (pedido de Isaac, 2/12): el dibujo de Kapi (sin el aire de los costados de la imagen)
  // contra cada nido, con 8 px de aire alrededor. Así no queda el nido «apoyado» en la cabeza de Kapi.
  const kapis = [...document.querySelectorAll('#escena .pj[data-tipo=kapi]')].filter(vis).map(k => k.querySelector('.kbox, img, .in') || k).filter(vis);
  const nidos = [...document.querySelectorAll('#escena img[src*="nido.webp"]')].filter(vis).filter(n => !/inset/.test(n.style.clipPath || ''));
  const AIRE = 8;
  kapis.forEach(k => { const r = R(k), cuerpo = { left: r.left + r.width * .16 - AIRE, right: r.right - r.width * .16 + AIRE, top: r.top - AIRE, bottom: r.bottom + AIRE };
    nidos.forEach(n => { const q = R(n), nid = { left: q.left + q.width * .04, right: q.right - q.width * .04, top: q.top + q.height * .1, bottom: q.bottom - q.height * .04 };
      if (corta(cuerpo, nid) > 0) prob.push('Kapi toca el nido'); }); });
  // nada queda recortado por otra capa (pedido de Isaac, 2/12: el nido de P5-01 cortado por una franja): personajes,
  // nidos, pichones y piezas jugables tienen que entrar enteros en el escenario, que recorta lo que se sale (overflow).
  const esc = document.querySelector('#escena'), re = R(esc);
  if (getComputedStyle(esc).overflow !== 'visible' || getComputedStyle(esc.parentElement).overflow !== 'visible') {
    // los personajes que entran o se van (su lugar está fuera del escenario) no cuentan
    const piezas = [...document.querySelectorAll('#escena .pj, #escena img[src*="nido.webp"], #escena .pichon, #escena .zona, #escena .fruto, #escena .tarjeta, #escena .num')].filter(vis)
      .filter(e => !e.matches('.pj') || (e._lx >= 0 && e._lx <= 1280 && e._ly >= 0 && !e.matches('.camina, .vuela') && !e.getAnimations().some(x => x.playState === 'running' && /^(left|top)$/.test(x.transitionProperty || ''))));
    piezas.forEach(e => { const r = R(e.matches('.pj') ? (e.querySelector('.kbox, img, .in') || e) : e);
      const lados = [r.top < re.top - 3 && 'arriba', r.bottom > re.bottom + 3 && 'abajo', r.left < re.left - 3 && 'izquierda', r.right > re.right + 3 && 'derecha'].filter(Boolean);
      if (lados.length) prob.push(`${e.matches('.pj') ? 'personaje ' + e.dataset.tipo : e.matches('img') ? 'nido' : e.className.split(' ')[0]} recortado (${lados.join(', ')})`); });
  }
  // pedido de Isaac (2/12): los botones (con su nombre) no se pisan entre sí, y la consigna no se pisa con la mesa de tarjetas
  const caja = b => { const r = R(b), e = b.querySelector('.etq'); if (!e || !vis(e)) return r; const q = R(e); return { left: Math.min(r.left, q.left), right: Math.max(r.right, q.right), top: Math.min(r.top, q.top), bottom: Math.max(r.bottom, q.bottom) }; };
  const todos = [...document.querySelectorAll('#controles>.b, #acciones .b')].filter(vis);
  for (let i = 0; i < todos.length; i++) for (let j = i + 1; j < todos.length; j++) if (corta(caja(todos[i]), caja(todos[j])) > 0) prob.push(`${todos[i].getAttribute('aria-label') || todos[i].dataset.boton} se pisa con ${todos[j].getAttribute('aria-label') || todos[j].dataset.boton}`);
  // los botones (con su nombre) tampoco tapan textos ni carteles: consigna, título, hojas del repaso, serie de números, cierre
  const textos = [...document.querySelectorAll('#escena .consigna, #escena .titulo-act, #escena .panel, #escena .serie, #escena .cartel-fin, #escena .fin h2, #escena .fin p, #escena .portada-t')].filter(vis);
  textos.forEach(t => todos.forEach(b => { if (corta(caja(b), R(t)) > 0) prob.push(`${b.getAttribute('aria-label') || b.dataset.boton} sobre ${t.matches('.fin h2, .fin p') ? 'cierre' : t.className.split(' ')[0]}`); }));
  const cons = document.querySelector('#escena .consigna');
  if (cons && vis(cons)) [...document.querySelectorAll('#escena .velo-tarjetas, #escena .tarjeta:not(.suelta), #escena .panel')].filter(vis).forEach(t => { if (corta(R(cons), R(t)) > 0) prob.push(`consigna sobre ${t.className.split(' ')[0]}`); });
  // lo jugable tiene que estar adentro de la pantalla
  const fuera = jugables.filter(j => { const r = R(j); return r.right < 0 || r.left > innerWidth || r.bottom < 0 || r.top > innerHeight; }).length;
  if (fuera) prob.push(`${fuera} piezas jugables fuera de la pantalla`);
  return { pantalla: S.id, retrato: document.documentElement.classList.contains('retrato'), problemas: [...new Set(prob)] };
}

// capas que quedan encima de un personaje (pedido de Isaac, 2/12: «se pisa ese recuadro», el velo claro de las
// tarjetas sobre la cabeza de Tatarendy). Se muestrea cada 150 ms, también mientras vuela o camina: cualquier capa
// de la escena o botón que se dibuje por encima del dibujo de Kapi o de Tatarendy cuenta (salvo las que cubren
// toda la pantalla a propósito, como la pausa o el cierre, y de los objetos que el personaje pisa o lleva: la rama,
// el nido, el bolsito y el pedacito de mapa). Al entrar o salir por un borde puede pasar por detrás de un botón
// de la barra un instante: eso se anota «en movimiento» y no cuenta como falla.
function capasSobrePersonajes() {
  const R = el => el.getBoundingClientRect();
  const corta = (a, b) => { const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return x > 4 && y > 4 ? x * y : 0; };
  const vis = el => { const r = R(el), cs = getComputedStyle(el); return r.width > 2 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > .05; };
  const esc = document.querySelector('#escena'); if (!esc) return [];
  const re = R(esc), z = el => parseInt(getComputedStyle(el).zIndex) || 0;
  const pjs = [...esc.querySelectorAll(':scope > .pj')].filter(vis);
  const capas = [...esc.children, ...document.querySelectorAll('#controles .b, #acciones .b')].filter(c => !c.matches('.pj, .pichon, .fruto, .chispa, .confeti, .cuenta-b, #velo, .modal, .fin, .velo-pausa, .obj, .bolsito, .mapa-frag') && vis(c))
    .filter(c => { const r = R(c); return r.width * r.height < re.width * re.height * .6; });
  const prob = [];
  pjs.forEach(p => { const zp = z(p), d = R(p.querySelector('.in') || p);
    const cuerpo = { left: d.left + d.width * .16, right: d.right - d.width * .16, top: d.top + d.height * .05, bottom: d.bottom - d.height * .05 }, area = (cuerpo.right - cuerpo.left) * (cuerpo.bottom - cuerpo.top);
    if (area <= 0) return;
    capas.forEach(c => { if (c.parentElement === esc && z(c) <= zp) return;
      const cajaC = c.matches('.b') && c.querySelector('.etq') ? [R(c), R(c.querySelector('.etq'))] : [R(c)];   // el botón y su nombre
      if (cajaC.some(q => corta(q, cuerpo) > area * .06)) prob.push(`${(c.className.baseVal ?? c.className).split(' ')[0] || c.tagName.toLowerCase()} tapa a ${p.dataset.tipo === 'tata' ? 'Tatarendy' : 'Kapi'}${p.matches('.vuela, .camina') || p.getAnimations().some(x => x.playState === 'running' && /^(left|top)$/.test(x.transitionProperty || '')) ? ' (en movimiento)' : ''}`); }); });
  return [...new Set(prob)];
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const res = { tamaños: {}, errores: [] };
  for (const [W, H] of TAM) {
    const eti = `${W}x${H}`, page = await browser.newPage(), errs = [], pantallas = {}, pasos = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: W < 1100, hasTouch: true });
    const t0 = Date.now(); const nota = s => { pasos.push(`[${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`); };
    await page.goto(BASE + `modulos/1G-M01-tesoros-en-el-ibera.html?p=P1-01&subs=0${LENTO ? '' : '&prueba'}`, { waitUntil: 'networkidle2' });
    const ev = (f, ...a) => page.evaluate(f, ...a);
    // muestreo continuo de capas sobre los personajes
    await ev(`window.__capas = {}; ${capasSobrePersonajes.toString()}; setInterval(() => { try { capasSobrePersonajes().forEach(t => { const k = (typeof S !== 'undefined' ? S.id : '?') + ': ' + t; window.__capas[k] = (window.__capas[k] || 0) + 1; }); } catch (e) {} }, 150);`);
    const pant = id => page.waitForFunction(id => typeof S !== 'undefined' && S.id === id, { timeout: 180000, polling: 100 }, id);
    const boton = async (q, clic = true) => { await page.waitForFunction(q => { const b = document.querySelector(`#acciones [data-boton="${q}"]`); return b && !b.disabled && b.style.display !== 'none' && !Voz.hablando; }, { timeout: 180000, polling: 100 }, q); if (clic) await ev(q => document.querySelector(`#acciones [data-boton="${q}"]`).click(), q); };
    const toca = (sel, i = 0) => ev((sel, i) => { const e = document.querySelectorAll(sel)[i]; if (!e) return false; e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); e.dispatchEvent(new MouseEvent('click', { bubbles: true })); return true; }, sel, i);
    const mide = async n => { await page.waitForFunction(() => !document.querySelector('.pj.camina, .pj.vuela'), { timeout: 8000, polling: 100 }).catch(() => {}); await dormir(1200); const m = await ev(medirTapados); pantallas[`${m.pantalla}${n ? ' · ' + n : ''}`] = m.problemas; };
    const foto = n => page.screenshot({ path: path.join(OUT, `${eti}-${n}.png`) });
    const quieto = () => page.waitForFunction(() => !Voz.hablando, { timeout: 60000, polling: 100 });
    const ms = x => dormir(LENTO ? x : Math.max(120, x / 6));

    // ---- Actividad 1 ----
    await pant('P1-01'); await ms(1500); await mide(); await foto('P1-01');
    await boton('CONTINUAR'); await pant('P1-02'); await ms(1500); await mide(); await foto('P1-02'); await boton('CONTINUAR');   // cambios 2/12: P1-01 y P1-02 como la referencia
    await pant('P1-03'); await page.waitForFunction(() => Inact.lista != null, { timeout: 60000, polling: 100 }); nota('P1-03 jugable');
    await mide('al empezar'); await foto('P1-03');
    for (const z of ['tr', 'tr', 'h1']) { await toca(`.zona[data-id="${z}"]`); await ms(400); }
    await boton('LISTO'); await ms(1800); await mide('faltan'); await foto('P1-03-faltan');
    // girar el aparato en el medio de la actividad: el estado tiene que quedar igual
    const antes = await ev(() => ({ n: document.querySelectorAll('.fruto.enCanasta').length, id: S.id }));
    await page.setViewport({ width: H, height: W, deviceScaleFactor: 1, isMobile: W < 1100, hasTouch: true }); await ms(1600);
    const desp = await ev(() => ({ n: document.querySelectorAll('.fruto.enCanasta').length, id: S.id, retrato: document.documentElement.classList.contains('retrato'), pausa: Pausa.on }));
    const giro = { antes, despues: desp, ok: antes.n === desp.n && antes.id === desp.id && !desp.pausa };
    await mide('girado'); await foto('P1-03-girado');
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: W < 1100, hasTouch: true }); await ms(1200);
    await boton('LISTO', false);
    for (const z of ['a1', 'a1', 'pj', 'a2', 'a2']) { await toca(`.zona[data-id="${z}"]`); await ms(300); }
    await ms(600); await boton('LISTO'); await ms(1500); await mide('sobran'); await foto('P1-03-sobran');
    await boton('LISTO', false); await toca('.fruto.enCanasta', 7); await ms(1200);
    await boton('LISTO'); await ms(LENTO ? 2600 : 900); await mide('justo'); await foto('P1-03-justo');
    await pant('P2-01'); nota('actividad 1 terminada');

    // ---- Actividad 2 ----
    await boton('CONTINUAR', false); await mide(); await foto('P2-01');
    const n2 = await ev(() => cantA2());
    for (let i = 0; i < n2; i++) { await toca('.pichon.toca', i); await ms(500); }
    await quieto(); await boton('CONTINUAR');
    await pant('P2-02'); await page.waitForFunction(() => document.querySelector('.consigna'), { timeout: 60000 }); await quieto(); await ms(800);
    for (let i = 0; i < n2 - 1; i++) { await toca('.fruto.g', i); await ms(250); }   // uno de menos
    await mide(); await foto('P2-02');
    await boton('LISTO'); await pant('P2-03'); nota('P2: faltó un fruto, va a contar de nuevo');   // «Contemos juntos»: cuenta Kapi
    await page.waitForFunction(n => document.querySelectorAll('.cuenta-b').length >= n, { timeout: 60000, polling: 100 }, n2); await mide('contado'); await foto('P2-03');
    await boton('VOLVER'); await pant('P2-02'); await ms(1500);
    await page.waitForFunction(() => document.querySelectorAll('.fruto.g').length, { timeout: 30000 }); await quieto(); await ms(600);
    for (let i = 0; i < n2; i++) { await toca('.fruto.g', i); await ms(250); }
    await boton('LISTO'); await pant('P2-04'); await boton('CONTINUAR', false); await mide(); await foto('P2-04'); await boton('CONTINUAR');
    nota('actividad 2 terminada');

    // ---- Actividad 3 ----
    await pant('P3-01'); await ms(800); await mide(); await foto('P3-01');
    await pant('P3-02'); await page.waitForFunction(() => document.querySelectorAll('.tarjeta:not(.suelta)').length === 5 && !Voz.hablando, { timeout: 60000, polling: 100 });
    await ms(600); await toca('.tarjeta:not(.suelta)', 1); await ms(300); await mide(); await foto('P3-02');   // la de 5 frutos (no tiene la misma cantidad)
    await boton('LISTO'); await ms(800); await quieto(); await ms(800);
    await toca('.tarjeta:not(.suelta)', 1); for (const i of [0, 2, 3]) { await toca('.tarjeta:not(.suelta)', i); await ms(250); }
    await boton('LISTO');
    await page.waitForFunction(() => document.querySelectorAll('.tarjeta:not(.suelta):not(.sel)').length === 4 && !Voz.hablando && document.querySelector('#acciones [data-boton="LISTO"]'), { timeout: 90000, polling: 200 }); await ms(800);
    for (const i of [1, 2, 3]) { await toca('.tarjeta:not(.suelta)', i); await ms(250); }
    await mide('segundo mazo'); await boton('LISTO');
    await pant('P4-01'); nota('actividad 3 terminada');

    // ---- Actividad 4 ----
    await ms(1500); await mide(); await foto('P4-01');
    for (const id of ['P4-02', 'P4-03', 'P4-04']) { await pant(id); await boton('CONTINUAR', false); await mide(); await foto(id); await boton('CONTINUAR'); }
    nota('actividad 4 terminada');

    // ---- Actividad 5 ----
    await pant('P5-01');
    await page.waitForFunction(() => document.querySelector('.consigna') && !Voz.hablando, { timeout: 90000, polling: 100 }); await ms(800);
    for (let i = 0; i < 4; i++) { await toca('.pichon.toca', i); await ms(400); }
    await mide('grupo'); await foto('P5-01');
    await boton('LISTO'); await page.waitForFunction(() => document.querySelectorAll('.num').length === 10 && !Voz.hablando, { timeout: 60000, polling: 100 });
    await ms(500); await ev(() => document.querySelectorAll('.num')[2].click()); await mide('números'); await foto('P5-01-numeros');
    await boton('LISTO'); await ms(800); await quieto(); await page.waitForFunction(() => !Voz.hablando && !document.querySelector('.num.sel'), { timeout: 90000, polling: 200 }); await ms(800);
    await ev(() => document.querySelectorAll('.num')[3].click()); await boton('LISTO');
    await boton('CONTINUAR'); await pant('P5-02'); await boton('CONTINUAR', false); await mide(); await foto('P5-02'); await boton('CONTINUAR');
    await pant('fin'); await ms(2500); await mide(); await foto('fin');
    nota('módulo terminado');
    const hechas = await ev(() => Estado.d.hechas.slice());
    const capas = await ev(() => window.__capas);
    res.tamaños[eti] = { segundos: (Date.now() - t0) / 1000, hechas, giro, pantallas, capas, pasos, errores: errs };
    errs.forEach(e => res.errores.push(`${eti}: ${e}`));
    console.log(eti, 'hechas', hechas.join(','), 'giro', giro.ok ? 'ok' : JSON.stringify(giro), 'errores', errs.length, 'tapados', Object.entries(pantallas).filter(([, p]) => p.length).map(([k, p]) => k + ': ' + p.join('; ')).join(' | ') || 'ninguno',
      'capas sobre personajes', Object.keys(capas).filter(k => !/en movimiento\)$/.test(k) || !/^\S+ b tapa/.test(k)).join(' | ') || 'ninguna');
    await page.close();
  }
  fs.writeFileSync(path.join(OUT, LENTO ? 'juego-lento.json' : 'juego.json'), JSON.stringify(res, null, 1));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
