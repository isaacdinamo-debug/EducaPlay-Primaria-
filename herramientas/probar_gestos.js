// Gestos, piezas y pistas en los seis juegos (15/12/2026, item 144). Juega cada módulo con las piezas de verdad (los
// guiones de herramientas/modulos-nivel-1/partidas/, con aciertos y errores) en un celular parado (390×844) y acostado
// (844×390) y, además:
//   - el dedo: cada toque del guion pasa por un «dedo» que mira si la pieza está en la pantalla y si un dedo en ese lugar
//     la alcanza (document.elementFromPoint), o si otra capa la tapa;
//   - el giro: cada vez que se elige una pieza (tarjeta, pieza, carta elegida) y cada 6 toques, se gira el celular antes
//     del toque siguiente (la pieza elegida tiene que seguir en la pantalla y llegar al lugar que se toca después); el
//     guion sigue jugando girado, así que las devoluciones y el avance confirman que cada pieza llegó a destino;
//   - lo que se puede tocar en la escena (tarjetas, piezas, celdas, opciones, fichas) queda dentro de la pantalla;
//   - el arrastre de verdad del tablero de 2G-M02 (dedo que apoya en una celda y se desliza a la de al lado): parado,
//     acostado y girando el celular con el dedo apoyado (después del giro no queda un arrastre «fantasma»);
//   - las pistas: en cada pantalla jugable de 1G-M01, 1G-M02 y 2G-M01..03 (con ?p=) se espera la pista por inactividad
//     y se toca AYUDA con el dedo: tiene que decirse algo, con subtítulo y con su grabación; y lo tocable se alcanza
//     con Tab (teclado y pulsador). En 1G-M03 (sin ?p=) se mira la AYUDA que toca el guion y el teclado al jugar.
//   NODE_PATH=<carpeta con puppeteer-core> node herramientas/probar_gestos.js [1g-m02] [1g-m03] [2g-m01] [2g-m02] [2g-m03] [pistas] [tablero]
// Sin argumentos corre todo (el 1G-M01 se juega con el dedo en herramientas/auditoria-m1/fase-b/probar_fase_b.js).
const { servidor, navegador } = require('./navegador_prueba.js');   // 22/12 (item 274): tapa cerrada, navegador cerrado desde afuera, puerto ocupado
const fs = require('fs'), path = require('path');
const RAIZ = path.dirname(__dirname);
const PUERTO = +(process.env.PUERTO || 8813), BASE = `http://127.0.0.1:${PUERTO}/`;
const OUT = path.join(__dirname, 'modulos-nivel-1', 'partidas', 'resultados'); fs.mkdirSync(OUT, { recursive: true });
const JUEGOS = { '1g-m01': '1G-M01-tesoros-en-el-ibera', '1g-m02': '1G-M02-una-pista-una-aventura', '1g-m03': '1G-M03-en-el-camalotal', '2g-m01': '2G-M01-cuidado-con-el-tronco-que-respira', '2g-m02': '2G-M02-mision-en-las-alturas', '2g-m03': '2G-M03-adivina-adivinador' };
const args = process.argv.slice(2);
const todo = !args.length;
const PARTIDAS = todo ? ['1g-m02', '1g-m03', '2g-m01', '2g-m02', '2g-m03'] : args.filter(a => JUEGOS[a] && a !== '1g-m01');
const TAM = [[390, 844], [844, 390]];
const dormir = ms => new Promise(r => setTimeout(r, ms));
const PIEZAS = '#escena .carta, #escena .tarjeta3, #escena .pieza, #escena .alg, #escena .celda, #escena .op, #escena .ficha, #escena .casilla, #escena .casillero, #escena .encastre, #escena .elegida, #escena .sel, #escena [role="button"]';

// ---- en la página: el dedo ----
function instrumentarDedo() {
  window.__dedo = []; window.__girar = false; window.__toques = 0; window.__ayudas = []; window.__dichos = window.__dichos || [];
  const id = () => typeof S !== 'undefined' && S && S.id ? S.id : typeof E !== 'undefined' && E ? 'etapa ' + E.etapa : '?';
  const desc = el => { if (!el || !el.tagName) return 'nada'; const c = String(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.');
    return (el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (c ? '.' + c : '') + (el.dataset && (el.dataset.id || el.dataset.boton || el.dataset.v) ? `[${el.dataset.id || el.dataset.boton || el.dataset.v}]` : '') + (el.getAttribute && el.getAttribute('aria-label') ? `[${el.getAttribute('aria-label')}]` : '')).slice(0, 90); };
  // un dedo alcanza la pieza si en alguno de cinco puntos de su interior (dentro de la pantalla) lo primero que hay es ella
  const alcanza = el => {
    if (!el.isConnected) return 'ya no está en la página';
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return 'no se ve';
    const pts = [[.5, .5], [.3, .3], [.7, .3], [.3, .7], [.7, .7]].map(([a, b]) => [r.left + r.width * a, r.top + r.height * b]).filter(([x, y]) => x >= 0 && y >= 0 && x < innerWidth && y < innerHeight);
    if (!pts.length) return `fuera de la pantalla (${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}×${Math.round(r.height)} en ${innerWidth}×${innerHeight})`;
    let h = null;
    for (const [x, y] of pts) { h = document.elementFromPoint(x, y); if (h && (h === el || el.contains(h))) return null; }
    // un lugar (casillero, columna, encastre) ocupado por una pieza ya puesta: el dedo toca la pieza, que hace lo mismo (cambia de lugar)
    const pieza = h && h.closest && h.closest('.carta, .tarjeta3, .pieza');
    if (pieza && el.matches('.casillero, .col, .encastre, .ranura, .cartel, .zona3, [class*="casill"], [class*="encastre"]')) return null;
    const q = h && h.getBoundingClientRect ? h.getBoundingClientRect() : null, caja = x => `${Math.round(x.left)},${Math.round(x.top)} ${Math.round(x.width)}×${Math.round(x.height)}`;
    return `tapado por ${desc(h)} (${caja(r)}${q ? ' bajo ' + caja(q) : ''} en ${innerWidth}×${innerHeight})`;
  };
  window.__alcanza = alcanza; window.__desc = desc;
  const anotar = (el, como) => {
    const m = alcanza(el); if (m) window.__dedo.push(`${id()} · ${como} ${desc(el)}: ${m}`);
    if (el.id === 'ayuda') window.__ayudas.push({ id: id(), t: performance.now(), n: window.__dichos.length });
  };
  const clic = HTMLElement.prototype.click;
  HTMLElement.prototype.click = function () {
    if (this.closest && this.closest('#stage, #escena, footer, #controles, #acciones, .velo-pausa, .modal')) {
      anotar(this, 'toque'); window.__toques++;
      const antes = this.matches('.elegida, .sel'); const r = clic.apply(this, arguments);
      if ((!antes && this.matches('.elegida, .sel')) || window.__toques % 6 === 0) window.__girar = true;
      return r;
    }
    return clic.apply(this, arguments);
  };
  window.__anotarDedo = anotar;
}
// lo tocable que quedó fuera de la pantalla (después de girar o de cada paso)
function piezasFuera(PIEZAS) {
  const vis = el => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 2 && r.height > 2 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > .05 && cs.pointerEvents !== 'none'; };
  // lo que está entrando o moviéndose (animación o transición en curso) todavía no está en su lugar: no cuenta
  const quieta = el => !el.getAnimations().some(a => a.playState === 'running');
  return [...document.querySelectorAll(PIEZAS)].filter(vis).filter(quieta).filter(el => !el.closest('.flota, .mundo > .pj'))
    .filter(el => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return x < 0 || y < 0 || x > innerWidth || y > innerHeight; })
    .map(el => window.__desc(el));
}
// teclado: lo que el juego deja tocar en la escena tiene que entrar en el orden de Tab
function sinTeclado() {
  const vis = el => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 4 && r.height > 4 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > .05 && cs.pointerEvents !== 'none'; };
  const esc = document.querySelector('#escena'); if (!esc) return [];
  const tocables = [...esc.querySelectorAll('*')].filter(el => (el.onclick || el.onpointerdown || el.onpointerup || el.getAttribute('role') === 'button') && vis(el) && !el.closest('[aria-hidden="true"], [inert]'));
  return tocables.filter(el => !(el.tabIndex >= 0 && !el.disabled)).filter(el => !el.closest('button, [tabindex="0"]') || el.closest('button, [tabindex="0"]') === el && el.tabIndex < 0).map(el => window.__desc(el));
}

async function preparar(page, W, H) {
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
}

// ---- una partida con el dedo y girando ----
async function partida(browser, j, W, H) {
  const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
  const errs = [], fuera = new Set(), sinTec = new Set(), giros = [], pasos = [], t0 = Date.now();
  page.on('pageerror', e => errs.push('página: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_FILE_NOT_FOUND/.test(m.text())) errs.push('consola: ' + m.text()); });
  let ancho = W, alto = H;
  await preparar(page, W, H);
  await page.exposeFunction('__girarYa', async () => {
    [ancho, alto] = [alto, ancho];
    await page.setViewport({ width: ancho, height: alto, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await dormir(450);
    const r = await page.evaluate(sel => { const e = document.querySelector('#escena .elegida, #escena .sel');
      return { id: typeof S !== 'undefined' && S ? S.id : typeof E !== 'undefined' ? 'etapa ' + E.etapa : '?', elegida: e ? window.__desc(e) : null, mal: e ? window.__alcanza(e) : null }; }).catch(() => null);
    if (r) { giros.push(r); if (r.mal) fuera.add(`${r.id} · al girar a ${ancho}×${alto}, la pieza elegida ${r.elegida}: ${r.mal}`); }
  });
  const es1g03 = j === '1g-m03';
  const url = BASE + `modulos/${JUEGOS[j]}.html` + (es1g03 ? '' : '?prueba');
  const p13 = es1g03 ? require('./probar_partida_1g_m03.js') : null;
  if (es1g03) await page.evaluateOnNewDocument(p13.instrumentar, 4);
  await page.evaluateOnNewDocument(instrumentarDedo);
  await page.goto(url, { waitUntil: 'load', timeout: 120000 });
  await page.evaluate(() => localStorage.clear());
  await page.goto(url, { waitUntil: 'load', timeout: 120000 });
  await dormir(1200);
  await page.touchscreen.tap(4, 4);
  if (es1g03) { await page.evaluate(p13.ayudas);
    // el guion elige grupitos por su número aunque todavía no hayan entrado a la pantalla; un chico espera a que lleguen:
    // la juntada de este recorrido sólo toca los que el dedo alcanza (en la pantalla y sin otra capa encima)
    await page.evaluate(() => {
      const juntar0 = T.juntar;
      T.juntar = async (o = {}) => {
        const qs = document.querySelectorAll.bind(document);
        document.querySelectorAll = sel => sel === '.flota' ? [...qs(sel)].filter(g => !window.__alcanza(g)) : qs(sel);
        try { return await juntar0(o); } finally { document.querySelectorAll = qs; }
      };
    }); }
  else await page.evaluate(() => {
    const d0 = window.decir;
    window.decir = function (q, t, o) { window.__dichos.push([typeof S !== 'undefined' ? S.id : '', q, String(t), performance.now()]); return d0.apply(this, arguments); };
    window.T = {
      z: ms => new Promise(r => setTimeout(r, ms)),
      async hasta(fn, ms = 25000, que = '') { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const v = fn(); if (v) return v; } catch (e) { } await T.z(80); } throw new Error('no llegó: ' + (que || fn.toString().slice(0, 90)) + ' (en ' + S.id + ')'); },
      boton(txt) { return [...document.querySelectorAll('#escena button, #escena .accion, footer button.accion')].find(b => (b.dataset.boton === txt || b.getAttribute('aria-label') === txt) && !b.disabled && b.isConnected && getComputedStyle(b).visibility !== 'hidden'); },
      async tocar(txt, ms = 30000) { const b = await T.hasta(() => T.boton(txt), ms, 'botón ' + txt); await T.z(150); b.click(); await T.z(250); },
      async quieto(extra = 250) { await T.z(120); await T.hasta(() => !Voz.hablando && !(Voz.n > 0), 40000, 'que termine la voz'); await T.z(extra); },
      async pantalla(id, ms = 30000) { await T.hasta(() => S.id === id, ms, 'pantalla ' + id); await T.z(300); },
      ev(el, tipo) { if (tipo === 'pointerdown') { window.__anotarDedo(el, 'apoyo'); window.__toques++; } el.dispatchEvent(new PointerEvent(tipo, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true })); },
      dijo(txt) { return window.__dichos.some(d => d[2].includes(txt)); },
      async seguir(id) { await T.pantalla(id); const b = await T.hasta(() => S.id !== id ? 'sigue' : T.boton('CONTINUAR'), 60000, 'CONTINUAR o pantalla siguiente'); if (b !== 'sigue') { await T.z(150); b.click(); await T.z(250); } }
    };
  });
  // el giro entra en las esperas del guion: después de elegir una pieza, antes del toque que la pone
  await page.evaluate(() => { const z0 = T.z; T.z = async ms => { if (window.__girar) { window.__girar = false; await window.__girarYa(); } return z0(ms); }; });
  const guion = require(path.join(__dirname, 'modulos-nivel-1', 'partidas', 'guion-' + j + '.js'));
  for (const [n, fn] of guion.pasos) {
    try { await page.evaluate(fn); pasos.push([n, 'ok']); }
    catch (e) { pasos.push([n, 'FALLA: ' + e.message.split('\n')[0]]); await page.screenshot({ path: path.join(OUT, `gestos-${j}-${W}x${H}-falla.png`) }).catch(() => {}); break; }
    // dos miradas separadas: sólo cuenta lo que sigue fuera de la pantalla (lo que entra con una animación ya llegó)
    (await page.evaluate(sinTeclado).catch(() => [])).forEach(t => sinTec.add(t));
    const f1 = await page.evaluate(piezasFuera, PIEZAS).catch(() => []);
    if (f1.length) { await dormir(1200); (await page.evaluate(piezasFuera, PIEZAS).catch(() => [])).filter(f => f1.includes(f)).forEach(f => fuera.add(`después de «${n}»: ${f} fuera de la pantalla`)); }
  }
  const d = await page.evaluate(() => ({ dedo: window.__dedo, ayudas: window.__ayudas, dichos: window.__dichos.map(x => x.slice(0, 3)), toques: window.__toques, sinId: [...(window.__sinId || [])] })).catch(() => ({ dedo: [], ayudas: [], dichos: [], toques: 0, sinId: [] }));
  // en 1G-M03 el teclado se mira al final de cada etapa jugable no se puede sin ?p=: se mira la escena como quedó en cada falla
  const problemas = [];
  const mal = pasos.filter(p => p[1] !== 'ok'); if (mal.length) problemas.push('guion: ' + mal.map(p => p.join(': ')).join(' | '));
  const faltan = guion.esperadas.filter(t => !d.dichos.some(x => x[2].includes(t))); if (faltan.length && !mal.length) problemas.push('faltaron devoluciones: ' + faltan.join(' / '));
  if (d.dedo.length) problemas.push('el dedo no alcanza: ' + [...new Set(d.dedo)].join(' | '));
  if (fuera.size) problemas.push([...fuera].join(' | '));
  if (sinTec.size) problemas.push('sin teclado (no entra en el orden de Tab): ' + [...sinTec].join(', '));
  // la AYUDA que tocó el guion: después tiene que decirse algo
  for (const a of d.ayudas) if (d.dichos.length <= a.n) problemas.push(`${a.id} · AYUDA no dijo nada`);
  problemas.push(...new Set(errs));
  await ctx.close();
  return { ok: !problemas.length, nombre: `${j} ${W}×${H}`, pasos: `${pasos.filter(p => p[1] === 'ok').length}/${guion.pasos.length}`, toques: d.toques, giros: giros.length, ayudas: d.ayudas.length, segundos: Math.round((Date.now() - t0) / 1000), problemas };
}

// ---- arrastre de verdad en el tablero de 2G-M02 ----
async function tablero(browser) {
  const problemas = [], hechos = [];
  for (const [W, H] of TAM) {
    const ctx = await browser.createBrowserContext(); const page = await ctx.newPage(); const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await preparar(page, W, H);
    await page.evaluateOnNewDocument(instrumentarDedo);
    await page.goto(BASE + 'modulos/2G-M02-mision-en-las-alturas.html?prueba&p=P1-01', { waitUntil: 'load' });
    await dormir(800); await page.touchscreen.tap(4, 4);
    await page.waitForFunction(() => document.querySelector('.tablero:not(.bloq)') && !S.bloqueo && !Voz.hablando && !(Voz.n > 0), { timeout: 90000, polling: 150 });
    await dormir(400);
    // un par de celdas vecinas que suman 10 y otro par vecino que no
    const par = async (suma10) => page.evaluate(s10 => {
      const cel = (r, c) => document.querySelector(`.tablero .celda[data-r="${r}"][data-c="${c}"]`), libre = d => d && !d.classList.contains('usada');
      for (let r = 0; r < TABLERO.length; r++) for (let c = 0; c < TABLERO[r].length; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const a = cel(r, c), b = cel(r + dr, c + dc); if (!libre(a) || !libre(b)) continue;
        if ((TABLERO[r][c] + TABLERO[r + dr][c + dc] === 10) === s10) { const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
          return { a: [ra.left + ra.width / 2, ra.top + ra.height / 2], b: [rb.left + rb.width / 2, rb.top + rb.height / 2], txt: `${TABLERO[r][c]}+${TABLERO[r + dr][c + dc]}` }; } }
      return null; }, suma10);
    const deslizar = async (p, girarEnMedio) => {
      await page.touchscreen.touchStart(...p.a);
      const pasos = 8;
      for (let i = 1; i <= pasos; i++) {
        if (girarEnMedio && i === 3) {
          await page.setViewport({ width: H, height: W, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); await dormir(500);
          await page.touchscreen.touchEnd(); return;   // al girar, el sistema cancela el gesto: el dedo se levanta
        }
        await page.touchscreen.touchMove(p.a[0] + (p.b[0] - p.a[0]) * i / pasos, p.a[1] + (p.b[1] - p.a[1]) * i / pasos); await dormir(30);
      }
      await page.touchscreen.touchEnd();
    };
    const pares = () => page.evaluate(() => document.querySelectorAll('.tablero .celda.usada').length / 2);
    const libre = () => page.waitForFunction(() => !S.bloqueo && document.querySelector('.tablero:not(.bloq)') && !Voz.hablando && !(Voz.n > 0), { timeout: 60000, polling: 150 }).then(() => dormir(300));
    // 1) deslizar sobre un par que suma 10: se forma la decena
    let p = await par(true), n0 = await pares();
    const alc = await page.evaluate((x, y) => { const h = document.elementFromPoint(x, y); return h && h.closest('.celda') ? null : window.__desc(h); }, ...p.a);
    if (alc) problemas.push(`${W}×${H}: el dedo sobre la celda toca ${alc}`);
    await deslizar(p); await libre();
    if (await pares() !== n0 + 1) problemas.push(`${W}×${H}: deslizar de ${p.txt} no armó la decena`); else hechos.push(`${W}×${H} deslizar ${p.txt}`);
    // 2) deslizar sobre un par que no suma 10: no se arma nada
    p = await par(false); n0 = await pares();
    if (p) { await deslizar(p); await libre(); if (await pares() !== n0) problemas.push(`${W}×${H}: deslizar de ${p.txt} armó una decena equivocada`); else hechos.push(`${W}×${H} ${p.txt} no arma`); }
    // 3) apoyar en una celda, girar el celular con el dedo apoyado, y después pasar el mouse (sin apretar) por la de al lado
    p = await par(true); n0 = await pares();
    await deslizar(p, true); await dormir(400);
    p = await par(true);
    const q = await page.evaluate(() => { const a = document.querySelector('.tablero .celda.sel'); return a ? window.__desc(a) : null; });
    if (p) { await page.mouse.move(...p.a); await page.mouse.move(...p.b, { steps: 6 }); await dormir(600); }
    if (await pares() !== n0) problemas.push(`${W}×${H}: después de girar con el dedo apoyado quedó un arrastre «fantasma» (se armó una decena sin apretar)`);
    else hechos.push(`${W}×${H} giro con el dedo apoyado sin arrastre fantasma${q ? ' (queda elegida ' + q + ')' : ''}`);
    // 4) ya girado: deslizar otra vez arma la decena
    await libre(); p = await par(true); n0 = await pares();
    if (p) { await deslizar(p); await libre(); if (await pares() !== n0 + 1) problemas.push(`${H}×${W} (girado): deslizar de ${p.txt} no armó la decena`); else hechos.push(`${H}×${W} girado: deslizar ${p.txt}`); }
    problemas.push(...errs.map(e => `${W}×${H}: ${e}`));
    await ctx.close();
  }
  return { ok: !problemas.length, hechos, problemas };
}

// ---- pistas y teclado pantalla por pantalla ----
// item 253: en el tablero de 2G-M02 (P1-01) AYUDA es la demostración de los docentes, una manito que une dos casilleros, sin palabras
const AYUDA_SIN_PALABRAS = { '2g-m02': ['P1-01'] };
async function pantallaPistas(ctx, j, id) {
  const page = await ctx.newPage(); const errs = [];
  try {
    page.on('pageerror', e => errs.push(e.message));
    await preparar(page, 390, 844);
    await page.evaluateOnNewDocument(instrumentarDedo);
    await page.evaluateOnNewDocument(() => { addEventListener('DOMContentLoaded', () => { const d0 = window.decir; window.decir = function (q, t, o) { window.__dichos.push([typeof S !== 'undefined' ? S.id : '', q, String(t), performance.now()]); return d0.apply(this, arguments); }; }); });
    await page.goto(BASE + `modulos/${JUEGOS[j]}.html?prueba&p=${id}`, { waitUntil: 'load' });
    await dormir(500); await page.touchscreen.tap(4, 4);
    const jugable = await page.waitForFunction(id => S.id === id && Inact.lista && !S.bloqueo && !Voz.hablando && !(Voz.n > 0), { timeout: 15000, polling: 150 }, id).then(() => true, () => false);
    if (!jugable) return null;
    const problemas = [];
    // la pista por inactividad (20 s a velocidad normal; con ?prueba, un doceavo)
    const n0 = await page.evaluate(() => window.__dichos.length);
    const sola = await page.waitForFunction(n => window.__dichos.length > n, { timeout: 8000, polling: 150 }, n0).then(() => true, () => false);
    await page.waitForFunction(() => !Voz.hablando && !(Voz.n > 0) && !S.bloqueo, { timeout: 30000, polling: 150 }).catch(() => {});
    await dormir(300);
    // AYUDA con el dedo
    const b = await page.evaluate(() => { const a = document.querySelector('#ayuda'); if (!a) return { mal: 'no hay AYUDA' }; const m = window.__alcanza(a); const r = a.getBoundingClientRect(); return { mal: m, x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    let dicho = null, sub = '';
    if (b.mal) problemas.push(`${id}: AYUDA ${b.mal}`);
    else {
      const n1 = await page.evaluate(() => window.__dichos.length);
      const muda = (AYUDA_SIN_PALABRAS[j] || []).includes(id);
      const demoP = muda ? page.waitForFunction(() => !!document.querySelector('.manoDemo'), { timeout: 8000, polling: 50 }).then(() => true, () => false) : null;
      await page.touchscreen.tap(b.x, b.y);
      dicho = await page.waitForFunction(n => window.__dichos.length > n && window.__dichos[n], { timeout: muda ? 3000 : 8000, polling: 100 }, n1).then(h => h.jsonValue(), () => null);
      if (muda) { const demo = await demoP;
        if (dicho) problemas.push(`${id}: AYUDA dijo «${dicho[2]}» y tenía que ser sólo la demostración`); else if (!demo) problemas.push(`${id}: AYUDA no mostró la demostración`);
        const tec = await page.evaluate(sinTeclado).catch(() => []); if (tec.length) problemas.push(`${id}: sin teclado: ${[...new Set(tec)].join(', ')}`);
        errs.forEach(e => problemas.push(`${id}: ${e}`));
        return { problemas, vista: `${id}: ${sola ? 'pista sola ✓' : 'sin pista sola en 8 s'} · AYUDA → ${demo && !dicho ? 'demostración sin palabras ✓' : '—'}` }; }
      // la pista se lee en la pantalla (en la franja de subtítulos o en el globo del personaje): su comienzo aparece en el texto visible
      if (dicho) sub = await page.waitForFunction(t => { const k = x => String(x).replace(/[^\p{L}\p{N}]+/gu, '').toLowerCase();
        const ini = k(t).slice(0, 14); return k(document.body.innerText).includes(ini) ? (document.querySelector('#sub') && k(document.querySelector('#sub').innerText).includes(ini) ? 'franja' : 'globo') : ''; },
        { timeout: 4000, polling: 50 }, dicho[2]).then(h => h.jsonValue(), () => '');
      if (!dicho) problemas.push(`${id}: AYUDA no dijo nada`);
      else if (!sub) problemas.push(`${id}: la pista «${dicho[2]}» no se lee en la pantalla (ni en la franja ni en un globo)`);
      else if (!(await page.evaluate(d => {
        const cl = (typeof QUIEN !== 'undefined' && QUIEN[d[1]] ? QUIEN[d[1]].clave : d[1]);
        const hay = t => !!((typeof IDS_VOZ !== 'undefined' && IDS_VOZ[cl + '|' + t]) || (typeof AUDIOS_VOZ !== 'undefined' && AUDIOS_VOZ[cl + '|' + t]) || (typeof rutaGrabada === 'function' && rutaGrabada(d[1], t)));
        if (hay(d[2])) return true;
        // las frases largas se dicen por tramos (TRAMOS): vale si se arma entera con tramos grabados
        const tramos = typeof TRAMOS !== 'undefined' ? Object.values(TRAMOS).flat().sort((a, b) => b.length - a.length) : [];
        let resto = d[2].trim();
        while (resto) { const t = tramos.find(x => resto.startsWith(x) && hay(x)); if (!t) return false; resto = resto.slice(t.length).trim(); }
        return true; }, dicho))) problemas.push(`${id}: la pista «${dicho[2]}» no tiene grabación`);
    }
    const tec = await page.evaluate(sinTeclado).catch(() => []);
    if (tec.length) problemas.push(`${id}: sin teclado: ${[...new Set(tec)].join(', ')}`);
    errs.forEach(e => problemas.push(`${id}: ${e}`));
    return { problemas, vista: `${id}: ${sola ? 'pista sola ✓' : 'sin pista sola en 8 s'} · AYUDA → ${dicho ? `${dicho[1]}: «${dicho[2].slice(0, 70)}»${sub ? ' (se lee en ' + (sub === 'franja' ? 'la franja' : 'un globo') + ')' : ''}` : '—'}` };
  } finally { await page.close().catch(() => {}); }
}
async function pistas(nav) {
  const res = {};
  for (const j of ['1g-m01', '1g-m02', '2g-m01', '2g-m02', '2g-m03'].filter(j => !process.env.PISTAS || process.env.PISTAS.split(',').includes(j))) {
    // un contexto por juego, como antes; si el navegador se cerró desde afuera, uno nuevo en el navegador nuevo
    let ctx = null, deQuien = null; const enCtx = async b => { if (deQuien !== b) { ctx = await b.createBrowserContext(); deQuien = b; } return ctx; };
    const ids = await nav.tramo(`pistas de ${j}`, async b => { const p0 = await (await enCtx(b)).newPage(); await p0.goto(BASE + `modulos/${JUEGOS[j]}.html?prueba`, { waitUntil: 'load' });
      const l = (await p0.evaluate(() => Object.keys(PANTALLAS))).filter(id => !/^(portada|fin|cierre|final)/i.test(id)); await p0.close(); return l; });
    const fila = res[j] = { pantallas: 0, problemas: [], vistas: [] };
    for (const id of ids) {
      const r = await nav.tramo(`${j} ${id}`, async b => { const c = await enCtx(b); let r; for (let intento = 0; intento < 2; intento++) {
        // tope de 90 s por pantalla: si algo se traba (una página que no responde), se anota y se sigue
        try { r = await Promise.race([pantallaPistas(c, j, id), dormir(90000).then(() => { throw new Error('la pantalla no respondió en 90 s'); })]); break; }
        catch (e) { r = { problemas: [`${id}: ${e.message.split('\n')[0]}`], vista: `${id}: —` }; }
      } return r; }).catch(e => ({ problemas: [`${id}: ${e.message.split('\n')[0]}`], vista: `${id}: —` }));
      if (process.env.DETALLE) console.log('   ', j, id, r ? (r.problemas.length ? r.problemas.join(' | ') : 'ok') : 'no jugable');
      if (!r) continue;
      fila.pantallas++; fila.problemas.push(...r.problemas); fila.vistas.push(r.vista);
    }
    if (deQuien && deQuien.connected) await ctx.close().catch(() => {});
  }
  return res;
}

(async () => {
  const srv = await servidor(RAIZ, PUERTO);
  const nav = navegador({ args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const resumen = { partidas: [], tablero: null, pistas: null }; let fallas = 0;
  for (const j of PARTIDAS) for (const [W, H] of TAM) {
    const r = await nav.tramo(`${j} ${W}×${H}`, b => partida(b, j, W, H)).catch(e => ({ ok: false, nombre: `${j} ${W}×${H}`, problemas: ['recorrido: ' + e.message.split('\n')[0]] }));
    resumen.partidas.push(r); if (!r.ok) fallas++;
    console.log(`${r.ok ? 'ok   ' : 'FALLA'} ${r.nombre}: pasos ${r.pasos}; ${r.toques} toques con el dedo, ${r.giros} giros, ${r.ayudas} AYUDA; ${r.segundos} s` + (r.problemas.length ? '\n      ' + r.problemas.join('\n      ') : ''));
  }
  if (todo || args.includes('tablero')) {
    const r = resumen.tablero = await nav.tramo('tablero', tablero).catch(e => ({ ok: false, hechos: [], problemas: [e.message.split('\n')[0]] }));
    if (!r.ok) fallas++;
    console.log(`${r.ok ? 'ok   ' : 'FALLA'} arrastre en el tablero de 2G-M02: ${r.hechos.join(' · ')}` + (r.problemas.length ? '\n      ' + r.problemas.join('\n      ') : ''));
  }
  if (todo || args.includes('pistas')) {
    const r = resumen.pistas = await pistas(nav);
    for (const [j, f] of Object.entries(r)) {
      if (f.problemas.length) fallas++;
      console.log(`${f.problemas.length ? 'FALLA' : 'ok   '} pistas y teclado de ${j}: ${f.pantallas} pantallas jugables` + (f.problemas.length ? '\n      ' + f.problemas.join('\n      ') : ''));
      f.vistas.forEach(v => console.log('        ' + v));
    }
  }
  fs.writeFileSync(path.join(OUT, 'gestos.json'), JSON.stringify(resumen, null, 1));
  await nav.cerrar(); srv.kill();
  console.log(fallas ? `${fallas} pruebas de gestos con problemas` : 'Gestos, giros, tablero, pistas y teclado: todo en orden.');
  process.exit(fallas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
