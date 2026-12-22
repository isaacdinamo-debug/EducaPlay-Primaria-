// Prueba de la versión de doble clic (item 207): abre el index.html armado por herramientas/armar_doble_clic.py con file://
// (sin servidor) en Chrome y, para cada uno de los seis juegos: toca su tarjeta, toca dentro del juego (el primer toque
// del chico, que habilita el sonido), juega el primer momento con las voces de verdad y vuelve al índice con «Volver a los
// juegos». Falla si:
//   - hay errores en la consola o en la página, o algún archivo no carga (pedidos fallidos),
//   - una grabación da error, o alguna frase cae a la voz del dispositivo (speechSynthesis),
//   - no sonó entera ninguna voz, o el primer momento no se pudo jugar,
//   - una grabación empezó y no llegó al final (22/12, item 275): la prueba espera a que el juego quede callado 1,5 s antes de
//     volver al índice; antes volvía en el hueco entre dos frases, cortaba la segunda y no lo contaba como falla,
//   - al volver no está el índice o el juego sigue abierto.
// Después abre cada juego en un celular parado (390×844) y vuelve, para ver que arranca sin errores.
//   NODE_PATH=<carpeta con puppeteer-core> node herramientas/probar_doble_clic.js <carpeta de la versión de doble clic> [1g-m01 ...] [--juntos]
// Con --juntos los juegos van a la vez, en un solo navegador (algo más de un minuto en lugar de cinco).
const puppeteer = require('puppeteer-core');
const path = require('path'), url = require('url');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const DIR = path.resolve(process.argv[2] || '');
const INDICE = url.pathToFileURL(path.join(DIR, 'index.html')).href;
const M3 = require('./probar_partida_1g_m03.js');
const RATE = 2.5;
const PEDIDOS = process.argv.slice(3).filter(a => a !== '--juntos'), JUNTOS = process.argv.includes('--juntos');
const CALMA = 1500;   // ms sin ninguna voz para dar por terminado lo que se estaba diciendo (entre dos frases seguidas pasan 0,4 s o menos)
const dormir = ms => new Promise(r => setTimeout(r, ms));

// el primer momento de cada juego: las primeras pantallas de su guion, hasta la primera actividad jugada
const guion = j => require(`./modulos-nivel-1/partidas/guion-${j}.js`).pasos;
const PRIMERO = {
  '1g-m01': [
    ['portada → COMENZAR', async () => { await T.pantalla('portada'); await T.tocar('COMENZAR'); }],
    ['P1-01 y P1-02', async () => { await T.seguir('P1-01'); await T.seguir('P1-02'); }],
    ['P1-03 · tres frutos a la canasta y LISTO (faltan)', async () => {   // como auditoria-m1/fase-b/probar_fase_b.js
      await T.pantalla('P1-03', 90000); await T.hasta(() => typeof Inact !== 'undefined' && Inact.lista != null, 90000, 'P1-03 jugable'); await T.quieto();
      for (const z of ['tr', 'tr', 'h1']) { const e = await T.hasta(() => document.querySelector(`.zona[data-id="${z}"]`), 30000, 'la zona ' + z);
        e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); e.dispatchEvent(new MouseEvent('click', { bubbles: true })); await T.z(400); }
      const n = window.__dichos.length; await T.tocar('LISTO');
      await T.hasta(() => window.__dichos.length > n, 30000, 'la devolución de LISTO'); await T.z(600); await T.quieto(); }]
  ],
  '1g-m02': () => guion('1g-m02').slice(0, 3),
  '1g-m03': () => guion('1g-m03').slice(0, 2),
  '2g-m01': () => guion('2g-m01').slice(0, 3),
  '2g-m02': () => guion('2g-m02').slice(0, 2),
  '2g-m03': () => guion('2g-m03').slice(0, 3)
};

// en cada marco: anota cada grabación que suena (elemento de audio) y cada frase que cae a la voz del dispositivo
function oir(RATE) {
  // cada vez que suena una grabación es una vuelta aparte: { src, dur, ct, fin }. Queda cortada si el elemento cambia de
  // grabación, o si la prueba termina, sin que haya llegado al final (una pausa que después sigue no la corta).
  window.__audio = []; window.__errAudio = []; window.__sintetizadas = []; window.__ultima = performance.now();
  const P = HTMLMediaElement.prototype, play = P.play, corto = el => (el.currentSrc || el.src || '').split('/').slice(-3).join('/');
  P.play = function () {
    if (window.__cerrada) return new Promise(() => {});   // la prueba ya contó y está volviendo al índice: nada nuevo empieza a sonar
    if (!(this instanceof HTMLVideoElement) && !this.__oido) {
      this.__oido = true; let v = null;
      const toque = () => { window.__ultima = performance.now(); };
      this.addEventListener('playing', () => { toque(); if (v && v.src === corto(this)) return; v = { src: corto(this), dur: this.duration, ct: 0, fin: false }; window.__audio.push(v); });
      this.addEventListener('timeupdate', () => { if (v && this.currentTime > v.ct) v.ct = this.currentTime; if (v) toque(); });
      this.addEventListener('ended', () => { toque(); if (v) v.fin = true; v = null; });
      this.addEventListener('emptied', () => { v = null; });
      this.addEventListener('error', () => window.__errAudio.push(corto(this)));
      this.addEventListener('play', () => { this.playbackRate = RATE; });
    }
    return play.apply(this, arguments);
  };
  if ('speechSynthesis' in window) { const sp = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = u => { window.__sintetizadas.push(u.text); return sp(u); }; }
}
// las ayudas del guion (como en probar_voces_juegos.js, sin ?prueba: esperas ×5)
function ayudas() {
  const K = 5;
  window.__dichos = []; const d0 = window.decir;
  window.decir = function (q, t, o) { window.__dichos.push([typeof S !== 'undefined' ? S.id : '', q, String(t)]); return d0.apply(this, arguments); };
  window.T = {
    z: ms => new Promise(r => setTimeout(r, ms)),
    async hasta(fn, ms = 25000, que = '') { ms *= K; const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const v = fn(); if (v) return v; } catch (e) { } await T.z(80); } throw new Error('no llegó: ' + (que || fn.toString().slice(0, 90)) + ' (en ' + S.id + ')'); },
    boton(txt) { return [...document.querySelectorAll('button, .accion')].find(b => (b.dataset.boton === txt || b.getAttribute('aria-label') === txt) && !b.disabled && b.isConnected && getComputedStyle(b).visibility !== 'hidden'); },
    async tocar(txt, ms = 30000) { const b = await T.hasta(() => T.boton(txt), ms, 'botón ' + txt); await T.z(150); b.click(); await T.z(250); },
    async quieto(extra = 250) { await T.z(120); await T.hasta(() => !Voz.hablando && !(Voz.n > 0), 40000, 'que termine la voz'); await T.z(extra); },
    async pantalla(id, ms = 30000) { await T.hasta(() => S.id === id, ms, 'pantalla ' + id); await T.z(300); },
    ev(el, tipo) { el.dispatchEvent(new PointerEvent(tipo, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true })); },
    dijo(txt) { return window.__dichos.some(d => d[2].includes(txt)); },
    async seguir(id) { await T.pantalla(id); const b = await T.hasta(() => S.id !== id ? 'sigue' : T.boton('CONTINUAR'), 60000, 'CONTINUAR o pantalla siguiente'); if (b !== 'sigue') { await T.z(150); b.click(); await T.z(250); } }
  };
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio'] });   // sin --autoplay-policy: el sonido lo habilita el toque
  let fallas = 0;
  const abrir = async (w, h) => {
    const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
    await page.setViewport({ width: w, height: h, isMobile: w < 1100, hasTouch: w < 1100 });
    const errs = [];
    page.on('pageerror', e => errs.push('página: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errs.push('consola: ' + m.text() + ' ' + (m.location()?.url || '').split('/').slice(-2).join('/')); });
    page.on('requestfailed', r => errs.push('no cargó: ' + decodeURIComponent(r.url()).replace(url.pathToFileURL(DIR).href, '') + ' (' + (r.failure()?.errorText || '') + ')'));
    page.on('response', r => { if (r.status() >= 400) errs.push('no cargó: ' + r.url() + ' ' + r.status()); });
    await page.evaluateOnNewDocument(oir, RATE);
    // 1G-M03 tiene su propio reproductor: se instrumenta como en probar_partida_1g_m03.js (anota lo dicho y lo pendiente)
    await page.evaluateOnNewDocument(`if (/1G-M03-/.test(location.href)) (${M3.instrumentar.toString()})(${RATE});`);
    await page.goto(INDICE, { waitUntil: 'load' });
    return { ctx, page, errs };
  };
  const juego = async (page, j) => {
    await page.click(`.tarjeta[data-id="${j}"]`);
    let f; for (let i = 0; i < 100 && !f; i++) { f = page.frames().find(x => x.url().includes('/modulos/')); if (!f) await dormir(100); }
    if (!f) throw new Error('el juego no se abrió');
    await f.waitForFunction(j === '1g-m03' ? () => typeof E !== 'undefined' && typeof decir === 'function' : () => typeof S !== 'undefined' && S.id && typeof Voz !== 'undefined', { timeout: 60000, polling: 200 });
    return f;
  };
  const volver = async page => {
    await page.click('.volver'); await dormir(700);
    return page.evaluate(() => !document.body.classList.contains('abierto') && !document.querySelector('iframe') && !!document.querySelector('.tarjeta') && document.querySelector('.indice').getBoundingClientRect().height > 0);
  };

  // 1366×768: los seis juegos, cada uno con su primer momento y las voces de verdad
  const { ctx, page, errs } = await abrir(1366, 768);
  const nombres = await page.$$eval('.tarjeta', ts => ts.map(t => t.dataset.id + ' «' + t.querySelector('h2').textContent + '»'));
  console.log('Índice (file://): ' + nombres.length + ' tarjetas: ' + nombres.join(', '));
  if (nombres.length !== 6) fallas++;
  const LISTA = Object.keys(PRIMERO).filter(j => !PEDIDOS.length || PEDIDOS.includes(j));
  const probar = async (j, { page, errs }) => {
    const t0 = Date.now(), antes = errs.length, pasos = [];
    let f, a = { sonaron: 0, enteras: 0, cortadas: [], error: [], sintetizadas: [] }, vuelve = false;
    try {
      f = await juego(page, j);
      await dormir(1500);
      const caja = await page.$eval('iframe', e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y }; });
      await page.mouse.click(caja.x + 4, caja.y + 4);   // el primer toque del chico
      await f.evaluate(j === '1g-m03' ? M3.ayudas : ayudas);
      const lista = typeof PRIMERO[j] === 'function' ? PRIMERO[j]() : PRIMERO[j];
      for (const [n, fn] of lista) {
        try { await f.evaluate(fn); pasos.push([n, 'ok']); }
        catch (e) { pasos.push([n, 'FALLA: ' + e.message.split('\n')[0]]); break; }
      }
      // callado de verdad: nadie habla ni hay voces en cola desde hace CALMA; en ese mismo instante se cierra el paso a otra voz
      await f.waitForFunction((m3, CALMA) => { if (m3 ? SONANDO : Voz.hablando || Voz.n > 0) window.__ultima = performance.now();
        return performance.now() - window.__ultima > CALMA && (window.__cerrada = true); }, { timeout: 90000, polling: 100 }, j === '1g-m03', CALMA)
        .catch(e => pasos.push(['que el juego quede callado', 'FALLA: ' + e.message.split('\n')[0]]));
      a = await f.evaluate(() => {
        const v = window.__audio;
        return { sonaron: v.length, enteras: v.filter(x => x.fin).length, cortadas: v.filter(x => !x.fin).map(x => `${x.src}, en ${x.ct.toFixed(1)} s de ${(x.dur || 0).toFixed(1)} s`), error: window.__errAudio, sintetizadas: window.__sintetizadas };
      });
    } catch (e) { pasos.push(['abrir', 'FALLA: ' + e.message.split('\n')[0]]); }
    try { vuelve = await volver(page); } catch (e) { errs.push('volver: ' + e.message); }
    const nuevos = errs.slice(antes), mal = pasos.filter(p => p[1] !== 'ok');
    const ok = !mal.length && !nuevos.length && a.enteras > 0 && !a.cortadas.length && !a.error.length && !a.sintetizadas.length && vuelve;
    if (!ok) fallas++;
    console.log(`${ok ? 'ok   ' : 'FALLA'} ${j} · 1366×768: primer momento ${pasos.filter(p => p[1] === 'ok').length}/${pasos.length} (${pasos.map(p => p[0]).join(' · ')}); ` +
      `${a.sonaron} grabaciones sonaron, ${a.enteras} enteras, ${a.error.length} con error; voz del dispositivo: ${a.sintetizadas.length}; errores y pedidos fallidos: ${nuevos.length}; volvió al índice: ${vuelve ? 'sí' : 'NO'}; ${Math.round((Date.now() - t0) / 1000)} s`);
    for (const m of [...mal.map(p => p[0] + ': ' + p[1]), ...nuevos, ...a.cortadas.map(s => 'grabación cortada: ' + s), ...a.error.map(s => 'grabación con error: ' + s), ...a.sintetizadas.map(s => 'voz del dispositivo: ' + s)].slice(0, 12)) console.log('      ' + m);
  };
  if (JUNTOS) await Promise.all(LISTA.map(async j => { const a = await abrir(1366, 768); await probar(j, a); await a.ctx.close(); }));
  else for (const j of LISTA) await probar(j, { page, errs });
  await ctx.close();

  // 390×844: cada juego arranca sin errores y se vuelve
  {
    const { ctx, page, errs } = await abrir(390, 844);
    for (const j of Object.keys(PRIMERO).filter(j => !PEDIDOS.length || PEDIDOS.includes(j))) {
      const antes = errs.length; let vuelve = false, arranca = false;
      try { await juego(page, j); arranca = true; await dormir(2500); vuelve = await volver(page); } catch (e) { errs.push(e.message.split('\n')[0]); }
      const nuevos = errs.slice(antes), ok = arranca && vuelve && !nuevos.length; if (!ok) fallas++;
      console.log(`${ok ? 'ok   ' : 'FALLA'} ${j} · 390×844: arranca ${arranca ? 'sí' : 'NO'}, vuelve ${vuelve ? 'sí' : 'NO'}, errores ${nuevos.length}`);
      for (const m of nuevos.slice(0, 6)) console.log('      ' + m);
    }
    await ctx.close();
  }
  await browser.close();
  console.log(fallas ? `\n${fallas} con fallas` : '\nTodo bien: los seis juegos con doble clic.');
  process.exitCode = fallas ? 1 : 0;
})().catch(e => { console.error(e); process.exitCode = 1; });
