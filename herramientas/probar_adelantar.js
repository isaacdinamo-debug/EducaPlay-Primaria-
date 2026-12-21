// ADELANTAR en los seis juegos (19/12/2026, item 242, tanda 2). Prueba con las voces de verdad (velocidad real, sin ?prueba),
// en celular parado (390×844, táctil) y pantalla ancha (1366×768), con Chrome sin interfaz y mudo:
//   1. mientras suena un relato, el botón ADELANTAR está a la vista, dentro de la pantalla, mide 46 px o más y no es rojo;
//   2. al tocarlo, la frase de relato se corta enseguida, el botón se va y no vuelve a sonar relato hasta la próxima
//      consigna o hasta que el juego deja tocar algo;
//   3. ninguna consigna (ni ninguna otra frase que no sea relato) se corta: todas terminan enteras, y mientras suena una
//      consigna el botón no está y pedir ADELANTAR por código no la corta;
//   4. después de adelantar, VOZ vuelve a hacer sonar una frase;
//   5. no hay errores de la página.
// Las voces se miden por código (elemento de audio y Web Audio), no se escuchan.
//   NODE_PATH=<carpeta con puppeteer-core> node herramientas/probar_adelantar.js [1g-m01] … [2g-m03] [--cuadros <carpeta>]
// 1.º M2 (item 253): vuelve al ADELANTAR de los docentes (#pieAdelantar): está en todas las pantallas P, corta la frase
// que suena y sigue con la que viene. Se prueba aparte (docentes1gm02). En 2.º M3, «El agua sube por el bañado.» no se saltea.
// Levanta solo el servidor de prueba (herramientas/auditoria-m1/fase-c/servidor.js). Sale con 1 si algo falla.
const puppeteer = require('puppeteer-core');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const RAIZ = path.dirname(__dirname);
const PUERTO = +(process.env.PUERTO || 8797), BASE = `http://127.0.0.1:${PUERTO}/`;
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dormir = ms => new Promise(r => setTimeout(r, ms));
// la pantalla de cada juego donde arranca un relato largo
const JUEGOS = {
  '1g-m01': { html: '1G-M01-tesoros-en-el-ibera', p: 'P1-01' },
  '1g-m02': { html: '1G-M02-una-pista-una-aventura', p: 'P1-01', docentes: true },
  '1g-m03': { html: '1G-M03-en-el-camalotal', p: 'viaje' },
  '2g-m01': { html: '2G-M01-cuidado-con-el-tronco-que-respira', p: 'P1-01' },
  '2g-m02': { html: '2G-M02-mision-en-las-alturas', p: 'P1-01' },
  '2g-m03': { html: '2G-M03-adivina-adivinador', p: 'P1-01' },
};
const VISTAS = [{ n: '390', width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, { n: '1366', width: 1366, height: 768 }];
const args = process.argv.slice(2);
const iC = args.indexOf('--cuadros'), CUADROS = iC >= 0 ? path.resolve(args[iC + 1]) : null;
const pedidos = args.filter(a => JUEGOS[a]), CORRER = pedidos.length ? pedidos : Object.keys(JUEGOS);

function sonda() {
  const L = window.__ad = { ev: [], enCurso: [], t0: performance.now() };
  const nota = (tipo, o) => L.ev.push(Object.assign({ t: Math.round(performance.now() - L.t0), tipo }, o));
  // voces por elemento de audio
  const P = HTMLMediaElement.prototype, play = P.play;
  P.play = function () {
    if (!(this instanceof HTMLVideoElement) && !this.__s) { this.__s = true;
      const real = () => { const s = this.currentSrc || this.src || ''; return s && !s.startsWith('data:audio/wav'); };
      this.addEventListener('playing', () => { if (real()) nota('ini', { rel: L.rel() }); });
      this.addEventListener('ended', () => { if (real()) nota('fin', { rel: L.rel() }); });
      this.addEventListener('pause', () => { if (real() && !this.ended && this.duration - this.currentTime > .3) nota('corte', { rel: L.rel(), en: +this.currentTime.toFixed(2), de: +this.duration.toFixed(2) }); }); }
    return play.apply(this, arguments);
  };
  // voces por Web Audio (1G-M03 y las incrustadas)
  try { const BA = (window.BaseAudioContext || window.AudioContext).prototype, dec = BA.decodeAudioData;
    BA.decodeAudioData = function (ab, ok, mal) { const p = dec.call(this, ab, b => { if (b) b.__voz = true; ok && ok(b); }, e => { mal && mal(e); }); if (p && p.then) p.then(b => { if (b) b.__voz = true; }, () => {}); return p; };
    const SP = AudioBufferSourceNode.prototype, start = SP.start, stop = SP.stop;
    SP.start = function () { if (this.buffer && this.buffer.__voz) { this.__v = performance.now(); nota('ini', { rel: L.rel() }); this.addEventListener('ended', () => { if (!this.__parado) nota('fin', { rel: L.rel() }); }); } return start.apply(this, arguments); };
    SP.stop = function () { if (this.__v && !this.__parado) { this.__parado = true; if ((performance.now() - this.__v) / 1000 < this.buffer.duration - .3) nota('corte', { rel: L.rel() }); } return stop.apply(this, arguments); };
  } catch (e) {}
  L.rel = () => L.enCurso.length ? L.enCurso[L.enCurso.length - 1] : null;
  addEventListener('DOMContentLoaded', () => {
    let esperarA = null; const envolver = () => {
      if (typeof Adelantar === 'undefined') return; clearInterval(esperarA);
      const entra = Adelantar.entra.bind(Adelantar);
      Adelantar.entra = rel => { L.enCurso.push(!!rel); nota('entra', { rel: !!rel }); const sale = entra(rel); let ya = false;
        return () => { if (!ya) { ya = true; const i = L.enCurso.lastIndexOf(!!rel); if (i >= 0) L.enCurso.splice(i, 1); nota('sale', { rel: !!rel }); } sale(); }; };
      const tocar = Adelantar.tocar.bind(Adelantar);
      Adelantar.tocar = () => { nota('tocar', { visible: Adelantar.visible() }); return tocar(); };
      const reiniciar = Adelantar.reiniciar.bind(Adelantar);
      Adelantar.reiniciar = () => { L.enCurso.length = 0; nota('pantalla', {}); return reiniciar(); };
    };
    esperarA = setInterval(envolver, 20); envolver();
    const frase = (q, t) => nota('decir', { q: String(q), txt: String(t).slice(0, 90) });
    ['decir'].forEach(n => { const f = window[n]; if (typeof f === 'function') window[n] = function (q, t) { frase(q, t); return f.apply(this, arguments); }; });
    // cada 100 ms: con una consigna sonando, el botón no puede estar a la vista
    setInterval(() => { if (typeof Adelantar === 'undefined' || !Adelantar.boton) return;
      if (Adelantar.consignas > 0 && !Adelantar.boton.hidden) { L.conBoton = (L.conBoton || 0) + 1; if (L.conBoton === 6) nota('botonEnConsigna', {}); } else L.conBoton = 0; }, 100);
  });
}
const estado = page => page.evaluate(() => {
  const A = typeof Adelantar !== 'undefined' ? Adelantar : null, b = A && A.boton, r = b && !b.hidden ? b.getBoundingClientRect() : null;
  const cs = b && !b.hidden ? getComputedStyle(b) : null;
  // ¿se puede tocar algo del juego? (un botón de acción a la vista y habilitado, fuera de los de la barra)
  const accion = [...document.querySelectorAll('#escena button, #escena [role=button], #acciones button, footer .enPie, button.accion, .op')]
    .filter(x => { if (x.disabled || x.id === 'btnAdelantar' || x.closest('#controles')) return false; const q = x.getBoundingClientRect(), c = getComputedStyle(x);
      return q.width > 8 && q.height > 8 && c.visibility !== 'hidden' && c.display !== 'none' && c.pointerEvents !== 'none' && +c.opacity > .3; })
    .map(x => x.dataset.boton || x.getAttribute('aria-label') || x.textContent.trim().slice(0, 18));
  return { hay: !!A, visible: !!r, rect: r && { x: r.left, y: r.top, w: r.width, h: r.height }, vw: innerWidth, vh: innerHeight,
    color: cs && [cs.backgroundColor, cs.color, cs.borderColor].join(' '), saltando: A && A.saltando, relatos: A && A.relatos, consignas: A && A.consignas, bloques: A && A.bloques,
    accion, n: window.__ad.ev.length };
});
// 1.º M2: el ADELANTAR de los docentes
async function docentes1gm02(page, V, mal, dato, j) {
  const boton = () => page.evaluate(() => { const b = document.getElementById('pieAdelantar'); if (!b || b.hidden) return null; const r = b.getBoundingClientRect(), cs = getComputedStyle(b);
    if (cs.display === 'none' || r.width < 2) return null;
    const x = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { x: r.left, y: r.top, w: r.width, h: r.height, vw: innerWidth, vh: innerHeight, color: [cs.backgroundColor, cs.color, cs.borderColor].join(' '), tapa: x && (x === b || b.contains(x)) ? '' : (x ? x.tagName + '.' + x.className : 'nada'), n: window.__ad.ev.length }; });
  // 1) esperar a que suene una frase con el botón a la vista
  let b = null, ev = []; const t0 = Date.now();
  while (Date.now() - t0 < 45000) { b = await boton(); ev = await eventos(page, 0); const iU = ev.map(k => k.tipo).lastIndexOf('ini'); if (b && iU >= 0 && !ev.slice(iU).some(k => k.tipo === 'fin' || k.tipo === 'corte')) break; await dormir(150); }
  if (!b) { mal.push('el ADELANTAR de los docentes (#pieAdelantar) no está a la vista en ' + JUEGOS[j].p); return; }
  await dormir(700); b = await boton(); if (!b) { mal.push('el botón se fue antes de poder tocarlo'); return; }
  dato.px = Math.round(Math.min(b.w, b.h));
  if (Math.min(b.w, b.h) < 46) mal.push(`el botón mide ${b.w.toFixed(0)}×${b.h.toFixed(0)} px (menos de 46)`);
  if (b.x < 0 || b.y < 0 || b.x + b.w > b.vw + .5 || b.y + b.h > b.vh + .5) mal.push('el botón se sale de la pantalla');
  if (rojo(b.color || '')) mal.push('el botón tiene rojo: ' + b.color);
  if (b.tapa) mal.push('el botón está tapado por ' + b.tapa);
  if (CUADROS) await page.screenshot({ path: path.join(CUADROS, `${j}-relato-${V.n}.jpg`), type: 'jpeg', quality: 84 });
  // 2) tocarlo: corta la frase que suena y pasa a la que viene
  const n0 = b.n, x = b.x + b.w / 2, y = b.y + b.h / 2;
  if (V.hasTouch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y);
  const tToque = Date.now(); await dormir(450);
  ev = await eventos(page, n0);
  if (!ev.some(k => k.tipo === 'corte')) mal.push('la frase que sonaba no se cortó al tocar ADELANTAR');
  let sigue = false; while (Date.now() - tToque < 15000 && !sigue) { await dormir(200); ev = await eventos(page, n0); const iC = ev.findIndex(k => k.tipo === 'corte'); sigue = iC >= 0 && ev.slice(iC + 1).some(k => k.tipo === 'ini'); }
  if (!sigue) mal.push('después de ADELANTAR no empezó la frase siguiente'); else dato.aInteraccion = +((Date.now() - tToque) / 1000).toFixed(1);
  dato.llego = 'la frase siguiente';
  if (!(await boton())) mal.push('el botón no sigue a la vista en la pantalla de juego');
  // 3) en la portada no está
  const enPortada = await page.evaluate(async () => { await ir('portada', { sinVelo: true }); const b = document.getElementById('pieAdelantar'); return !b.hidden && getComputedStyle(b).display !== 'none'; });
  if (enPortada) mal.push('el botón está a la vista en la portada');
}
const eventos = (page, desde) => page.evaluate(d => window.__ad.ev.slice(d), desde);
const rojo = c => (c.match(/rgba?\([^)]+\)/g) || []).some(x => { const [r, g, b, a] = x.match(/[\d.]+/g).map(Number); return (a === undefined || a > .3) && r > 150 && g < 90 && b < 90; });

(async () => {
  const srv = spawn(process.execPath, [path.join(__dirname, 'auditoria-m1', 'fase-c', 'servidor.js'), String(PUERTO)], { env: { ...process.env, RAIZ }, stdio: 'ignore' });
  await dormir(700);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  if (CUADROS) fs.mkdirSync(CUADROS, { recursive: true });
  let fallas = 0; const resumen = [];
  for (const j of CORRER) for (const V of VISTAS) {
    const J = JUEGOS[j], mal = [], errs = []; const dato = {};
    const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
    await page.setViewport(V); page.on('pageerror', e => errs.push(e.message));
    await page.evaluateOnNewDocument(sonda);
    try {
      await page.goto(BASE + 'modulos/' + J.html + '.html?p=' + J.p, { waitUntil: 'load', timeout: 60000 });
      if (J.docentes) { await docentes1gm02(page, V, mal, dato, j); throw 0; }
      if (j === '2g-m03') { const fija = await page.evaluate(() => { const g = Adelantar.abrir(); const r = Adelantar.esRelato('El agua sube por el bañado.', {}); Adelantar.cerrar(g); return !r; }); if (!fija) mal.push('ADELANTAR puede saltear «El agua sube por el bañado.»'); }
      // 1) esperar a que suene un relato con el botón a la vista
      let e = null; const t0 = Date.now();
      while (Date.now() - t0 < 45000) { e = await estado(page); if (e.hay && e.visible && e.relatos > 0) break; await dormir(150); }
      if (!e || !e.visible) { mal.push('el botón ADELANTAR nunca apareció con un relato sonando'); throw 0; }
      await dormir(900); e = await estado(page);
      if (!e.visible || !e.rect) { mal.push('el botón se fue antes de poder tocarlo'); throw 0; }
      const r = e.rect; dato.px = Math.round(Math.min(r.w, r.h));
      if (Math.min(r.w, r.h) < 46) mal.push(`el botón mide ${r.w.toFixed(0)}×${r.h.toFixed(0)} px (menos de 46)`);
      if (r.x < 0 || r.y < 0 || r.x + r.w > e.vw + .5 || r.y + r.h > e.vh + .5) mal.push('el botón se sale de la pantalla');
      if (rojo(e.color || '')) mal.push('el botón tiene rojo: ' + e.color);
      const tapa = await page.evaluate(() => { const b = Adelantar.boton, q = b.getBoundingClientRect(), x = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return x && (x === b || b.contains(x)) ? '' : (x ? x.tagName + '.' + x.className : 'nada'); });
      if (tapa) mal.push('el botón está tapado por ' + tapa);
      if (CUADROS) await page.screenshot({ path: path.join(CUADROS, `${j}-relato-${V.n}.jpg`), type: 'jpeg', quality: 84 });
      // 2) tocarlo
      const n0 = e.n, x = r.x + r.w / 2, y = r.y + r.h / 2;
      if (V.hasTouch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y);
      const tToque = Date.now(); await dormir(450);
      let ev = await eventos(page, n0); e = await estado(page);
      if (!ev.some(k => k.tipo === 'tocar')) mal.push('el toque no llegó al botón');
      if (!ev.some(k => k.tipo === 'corte' && k.rel !== false) && !ev.some(k => k.tipo === 'sale' && k.rel === true)) mal.push('la frase de relato no se cortó al tocar ADELANTAR');
      if (e.visible) mal.push('el botón sigue a la vista después de tocarlo');
      // 3) hasta la próxima consigna o interacción: nada de relato; la consigna, entera
      let llego = null, consignaProbada = false; const t1 = Date.now();
      while (Date.now() - t1 < 60000) {
        await dormir(150); e = await estado(page); ev = await eventos(page, n0);
        const iT = ev.findIndex(k => k.tipo === 'tocar'), despues = ev.slice(iT + 1);
        const iC1 = despues.findIndex(k => k.tipo === 'entra' && k.rel === false);
        if (iC1 >= 0 && !consignaProbada) { consignaProbada = true; dato.aConsigna = +((Date.now() - tToque) / 1000).toFixed(1);
          // pedir ADELANTAR por código en plena consigna no tiene que cortarla
          await dormir(500); await page.evaluate(() => { try { Adelantar.tocar(); } catch (x) {} }); if (CUADROS) await page.screenshot({ path: path.join(CUADROS, `${j}-consigna-${V.n}.jpg`), type: 'jpeg', quality: 84 }); }
        if (iC1 >= 0 && despues.slice(iC1).some(k => k.tipo === 'sale' && k.rel === false)) { llego = 'consigna'; break; }
        if (iC1 < 0 && e.accion.length && !e.relatos && !e.bloques) { llego = 'interacción (' + e.accion[0] + ')'; dato.aInteraccion = +((Date.now() - tToque) / 1000).toFixed(1); break; }
      }
      ev = await eventos(page, n0); const iT = ev.findIndex(k => k.tipo === 'tocar'), despues = ev.slice(iT + 1);
      if (!llego) mal.push('pasaron 60 s sin llegar a una consigna ni a algo para tocar');
      const iC1 = despues.findIndex(k => k.tipo === 'entra' && k.rel === false);
      const antesDeConsigna = iC1 >= 0 ? despues.slice(0, iC1) : despues;
      const sono = antesDeConsigna.filter(k => k.tipo === 'ini' && k.rel === true);
      if (sono.length) mal.push(`sonó relato después de adelantar (${sono.length} frases)`);
      const cortes = ev.filter(k => k.tipo === 'corte' && k.rel === false);
      if (cortes.length) mal.push(`se cortó una frase que no era relato (${cortes.length})`);
      if (ev.some(k => k.tipo === 'botonEnConsigna')) mal.push('el botón estuvo a la vista mientras sonaba una consigna');
      dato.llego = llego; dato.salteadas = despues.filter(k => k.tipo === 'decir').length;
      // 4) VOZ vuelve a decir
      await page.evaluate(() => new Promise(r => { const t = Date.now(), i = setInterval(() => { const A = Adelantar; if ((!A.relatos && !A.consignas) || Date.now() - t > 20000) { clearInterval(i); r(); } }, 100); }));
      const n1 = (await estado(page)).n;
      const hayVoz = await page.evaluate(() => { const b = document.querySelector('#btnVoz, #pieVoz, button[aria-label^="Voz"]'); if (!b) return false; b.click(); return true; });
      if (!hayVoz) mal.push('no encontré el botón VOZ');
      else { let ok = false; const t2 = Date.now(); while (Date.now() - t2 < 8000 && !ok) { await dormir(200); ok = (await eventos(page, n1)).some(k => k.tipo === 'ini'); } if (!ok) mal.push('VOZ no volvió a decir nada después de adelantar'); }
    } catch (x) { if (x !== 0) mal.push('la prueba se rompió: ' + (x && x.message || x)); }
    [...new Set(errs)].forEach(m => mal.push('error de la página: ' + m));
    await ctx.close();
    const ok = !mal.length; if (!ok) fallas++;
    resumen.push({ juego: j, vista: V.n, ok, ...dato, fallas: mal });
    console.log(`${ok ? 'ok   ' : 'FALLA'} ${j} ${V.n.padEnd(4)}: botón de ${dato.px || '?'} px; después de adelantar llegó a ${dato.llego || 'nada'}` +
      (dato.aConsigna != null ? ` (la consigna empezó a los ${dato.aConsigna} s)` : dato.aInteraccion != null ? ` a los ${dato.aInteraccion} s` : '') + (mal.length ? '\n      ' + mal.join('\n      ') : ''));
  }
  await browser.close(); srv.kill();
  if (CUADROS) fs.writeFileSync(path.join(CUADROS, 'adelantar.json'), JSON.stringify(resumen, null, 1));
  console.log(fallas ? `\n${fallas} caso(s) con problemas` : `\n${CORRER.length === 6 ? 'los seis juegos' : CORRER.join(', ')}: ADELANTAR saltea el relato y no corta ninguna consigna (1.º M2: el de los docentes, pasa a la frase siguiente)`);
  process.exit(fallas ? 1 : 0);
})();
