// «El personaje que suena es el que habla» (18/12/2026, item 234): prueba liviana de los seis juegos.
// Abre varias pantallas de cada juego con las voces de verdad (a velocidad ×3) y, cada 100 ms, mira quién suena y quién
// se anima. Falla si:
//   - suena un personaje que está a la vista y no se anima (no tiene la marca de habla o no corre ninguna animación de habla),
//   - mientras suena un personaje se anima otro (o se anima alguien mientras habla el narrador),
//   - termina la voz y alguien sigue animado (más de 400 ms después).
// Quién suena se toma del reproductor: en los juegos del motor común (1G-M01, 1G-M02, 2G-M01, 2G-M02, 2G-M03) la ruta de
// cada grabación (rutaGrabada) dice de quién es y el elemento de audio dice cuándo empieza y termina; en 1G-M03 (Web Audio)
// la frase que pide hablar() y el nodo que la hace sonar.
// Las marcas de habla: .pj.habla[data-tipo] (motor común), [data-habla] (1G-M03) y #ayuda.kapiHabla (la cara de Kapi del
// botón AYUDA cuando Kapi no está en la escena).
//   NODE_PATH=<carpeta con puppeteer-core> node herramientas/probar_quien_habla.js [1g-m01] … [2g-m03] [--cuadros <carpeta>]
// Con --cuadros guarda, por juego, tres capturas del que habla mientras suena (para la lámina del antes y después).
// Con --demora [ms] (22/12, item 275; 1800 si no se dice) cada grabación tarda eso en llegar, como con señal floja: falla
// si alguien mueve la boca antes de que empiece su voz.
// Con --vueltas aprieta PAUSAR (y sigue) y AYUDA mientras habla un personaje de cada pantalla: falla si al volver la
// frase se retoma y el personaje no se anima, o si se anima en silencio.
// Sin argumentos corre los seis. Levanta solo el servidor de prueba (herramientas/auditoria-m1/fase-c/servidor.js).
const { servidor, navegador } = require('./navegador_prueba.js');   // 22/12 (item 274): tapa cerrada, navegador cerrado desde afuera, puerto ocupado
const fs = require('fs'), path = require('path');
const RAIZ = path.dirname(__dirname);
const PUERTO = +(process.env.PUERTO || 8799), BASE = `http://127.0.0.1:${PUERTO}/`;
const dormir = ms => new Promise(r => setTimeout(r, ms));
const RATE = 3;
// pantallas de cada juego (las del arranque de cada actividad, donde más se conversa) y cuánto se escucha cada una
const JUEGOS = {
  '1g-m01': { html: '1G-M01-tesoros-en-el-ibera', p: ['P1-01', 'P2-01', 'P3-01', 'P4-01', 'P5-01'] },
  '1g-m02': { html: '1G-M02-una-pista-una-aventura', p: ['P1-01', 'P2-01', 'P3-01', 'P4-01', 'P5-01'] },
  '1g-m03': { html: '1G-M03-en-el-camalotal', p: ['viaje', 'peces', 'ranitas', 'patitos', 'cuadros', 'mariposas'], m3: true },
  '2g-m01': { html: '2G-M01-cuidado-con-el-tronco-que-respira', p: ['P1-01', 'P2-01', 'P3-01', 'P4-01', 'P5-01'] },
  '2g-m02': { html: '2G-M02-mision-en-las-alturas', p: ['P1-01', 'P2-01', 'P3-01', 'P4-01', 'P5-01'] },
  '2g-m03': { html: '2G-M03-adivina-adivinador', p: ['P1-01', 'P2-01', 'P3-01', 'P4-01', 'P5-01'] },
};
const SEGUNDOS = +(process.env.SEGUNDOS || 22);
const args = process.argv.slice(2);
const iC = args.indexOf('--cuadros'), CUADROS = iC >= 0 ? path.resolve(args[iC + 1]) : null;
const iD = args.indexOf('--demora'), DEMORA = iD >= 0 ? (+args[iD + 1] || 1800) : 0, VUELTAS = args.includes('--vueltas');
const pedidos = args.filter(a => JUEGOS[a]), CORRER = pedidos.length ? pedidos : Object.keys(JUEGOS);

function instrumentar(RATE) {
  const ahora = () => performance.now();
  window.__qh = { suena: null, desde: 0, termino: -1e9, porUrl: {}, pend: null, muestras: [], vistos: {} };
  const Q = window.__qh;
  const empieza = q => { Q.suena = q; Q.desde = ahora(); };
  const termina = () => { if (Q.suena) { Q.suena = null; Q.termino = ahora(); } };
  // motor común: un solo elemento de audio para todas las voces
  const P = HTMLMediaElement.prototype, play = P.play;
  P.play = function () {
    if (!(this instanceof HTMLVideoElement) && !this.__qh) {
      this.__qh = true;
      this.addEventListener('play', () => { this.playbackRate = RATE; });
      this.addEventListener('playing', () => { const src = this.currentSrc || this.src || ''; if (src.startsWith('data:audio/wav')) return; empieza(this.__quien || Q.pend || '?'); });
      ['pause', 'ended', 'emptied', 'error'].forEach(ev => this.addEventListener(ev, termina));
    }
    return play.apply(this, arguments);
  };
  // 1G-M03: Web Audio; las voces son lo único que se decodifica
  const BA = (window.BaseAudioContext || window.AudioContext).prototype, dec = BA.decodeAudioData;
  BA.decodeAudioData = function (ab, ok, mal) { return dec.call(this, ab, b => { if (b) b.__voz = true; ok && ok(b); }, e => { mal && mal(e); }); };
  const SP = AudioBufferSourceNode.prototype, start = SP.start, stop = SP.stop;
  SP.start = function () {
    if (this.buffer && this.buffer.__voz) { this.playbackRate.value = RATE; const q = Q.pend || '?'; this.addEventListener('ended', () => { if (Q.suena === q) termina(); }); setTimeout(() => empieza(q), 0); }
    return start.apply(this, arguments);
  };
  SP.stop = function () { if (this.buffer && this.buffer.__voz) termina(); return stop.apply(this, arguments); };
  addEventListener('DOMContentLoaded', () => {
    // motor común: la ruta de cada grabación dice de quién es; sonarGrabada la pide justo antes de sonar
    const rg = window.rutaGrabada;
    if (typeof rg === 'function') window.rutaGrabada = function (quien) { const g = rg.apply(this, arguments); if (g && g.src) Q.porUrl[g.src] = quien; return g; };
    const sg = window.sonarGrabada;
    if (typeof sg === 'function') window.sonarGrabada = function (url) { Q.pend = Q.porUrl[url] || '?'; Q.pide = ahora(); return sg.apply(this, arguments); };
    const h0 = window.hablar;   // 1G-M03
    if (typeof h0 === 'function' && typeof VOZ === 'object') window.hablar = function (q) { Q.pend = q; Q.pide = ahora(); return h0.apply(this, arguments); };
  });
  const NOMBRES = /^(habla|hablar|hablaK|charla|charlaK|charlaY|consulta|preguntar|pico|abreBoca|rebotaHabla|hablaApoyo|dice|diceKapi|diceIta|diceVuelo|boca3|boca3o|boca3y|bocaK5|bocaI5|aleteoHabla|apHabla|apRebotaHabla|apPico)$/;   // ap…: los actores de las aperturas (js/apertura.js)
  const marcados = () => {
    const out = [];
    document.querySelectorAll('.pj.habla[data-tipo]').forEach(e => out.push([e.dataset.tipo, e]));
    document.querySelectorAll('[data-habla]').forEach(e => out.push([e.dataset.habla, e]));
    const ay = document.querySelector('#ayuda.kapiHabla'); if (ay && !out.some(([, e]) => e === ay)) out.push(['kapi', ay]);
    return out;
  };
  // si el que habla está haciendo otra acción del cuerpo (se asusta, salta, camina), esa acción también cuenta como moverse
  const ACCION = /^(susto|salta|camina|corre|duda|festeja|brinco|brinco2|mece|saltaIta)$/;
  // 1G-M01 y 1G-M02: Tatarendy habla con una tira de cuadros (pico que se abre y se cierra) que sólo se ve mientras habla
  const tira = a => { const t = a.effect && a.effect.target; return a.animationName === 'sprite' && t && /habla/.test(t.className) && +getComputedStyle(t).opacity > 0; };
  // también cuenta un video de acción que está corriendo (1G-M01: Tatarendy aterriza en su rama mientras empieza a hablar)
  const video = e => [...e.querySelectorAll('video')].some(v => !v.paused && +getComputedStyle(v.parentElement).opacity > 0);
  const anima = e => { try { return video(e) || e.getAnimations({ subtree: true }).some(a => a.playState === 'running' && (NOMBRES.test(a.animationName || '') || ACCION.test(a.animationName || '') || tira(a))); } catch (err) { return false; } };
  const visto = e => { if (!e || !e.isConnected) return false; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; };
  // ¿el que suena está a la vista? (si no está, no se le exige animarse)
  const aLaVista = q => {
    if (typeof HABLA === 'object' && HABLA.de) return !!HABLA.de(q);   // 1G-M03 (const global, no está en window)
    return [...document.querySelectorAll(`.pj[data-tipo="${q}"]`)].some(visto) || q === 'kapi';
  };
  // un problema cuenta si se repite en dos muestras seguidas (200 ms): justo al cambiar de clase la animación tarda un cuadro en arrancar
  const anotar = (q, err) => { const ok = !err || err !== Q.antes; Q.antes = err; Q.muestras.push({ q, ok, err }); };
  setInterval(() => {
    const t = ahora(), m = marcados(), q = Q.suena, mk = m.map(([k]) => k).join();
    if (mk !== Q.mk) { Q.mk = mk; Q.marca = t; }   // desde cuándo está esta marca
    // en pausa la marca queda, pero con la animación detenida: sólo falla si alguien se mueve
    if ((typeof Pausa === 'object' && Pausa.on) || (typeof pausado !== 'undefined' && pausado === true)) {
      if (!Q.enPausa) { Q.enPausa = t; } const mm = t - Q.enPausa > 400 ? m.filter(([, e]) => anima(e)) : [];
      if (mm.length) anotar('(nadie)', 'en pausa y se anima ' + mm.map(([k]) => k).join(', ')); else Q.antes = '';
      Q.sale = t; return;
    }
    Q.enPausa = 0; if (t - (Q.sale || -1e9) < 400) return;
    if (q && t - Q.desde > 150) {
      const otros = m.filter(([k]) => k !== q).map(([k]) => k);
      const suyo = m.filter(([k]) => k === q);
      const err = [];
      if (q === 'narrador' || q === '?') { if (m.length) err.push(`habla ${q} y se anima ${m.map(([k]) => k).join(', ')}`); }
      else {
        if (otros.length) err.push(`habla ${q} y se anima también ${otros.join(', ')}`);
        if (!suyo.length) { if (aLaVista(q)) err.push(`habla ${q} y no se anima`); }
        else if (!suyo.some(([, e]) => anima(e))) err.push(`habla ${q}: tiene la marca pero no corre ninguna animación de habla`);
      }
      Q.vistos[q] = (Q.vistos[q] || 0) + 1;
      anotar(q, err.join('; '));
    } else if (!q && t - Q.termino > 400 && m.length) {
      anotar('(nadie)', (Q.marca > Q.termino + 60 ? 'todavía no empezó la voz y ya se anima ' : 'terminó la voz y sigue animado ') + mk);
    }
    else Q.antes = '';
  }, 100);
}

(async () => {
  const srv = await servidor(RAIZ, PUERTO);
  const nav = navegador({ args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  let fallas = 0;
  if (CUADROS) fs.mkdirSync(CUADROS, { recursive: true });
  await Promise.all(CORRER.map(async j => {
   const { resumen, errs } = await nav.tramo(j, async browser => {
    const J = JUEGOS[j], resumen = { muestras: 0, bien: 0, quienes: {}, errores: {} }, errs = [];
    const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
    await page.setViewport({ width: 1366, height: 768 });
    page.on('pageerror', e => errs.push(e.message));
    await page.evaluateOnNewDocument(instrumentar, RATE);
    if (DEMORA) {
      await page.setBypassServiceWorker(true); await page.setCacheEnabled(false); await page.setRequestInterception(true);
      page.on('request', async r => { if (/voces[^?]*\.mp3/.test(r.url())) await dormir(DEMORA); r.continue().catch(() => {}); });
    }
    let fotos = 0;
    // --vueltas: con un personaje hablando, PAUSAR y seguir; con el próximo, AYUDA
    const habla = () => page.evaluate(() => { const Q = window.__qh; return !!Q.suena && !['narrador', '?'].includes(Q.suena) && performance.now() - Q.desde > 200; }).catch(() => false);
    const toca = sel => page.evaluate(s => { const b = document.querySelector(s); if (b) b.click(); return !!b; }, sel).catch(() => false);
    // con --demora además: PAUSAR mientras la voz de un personaje todavía no llegó (nadie se tiene que mover en la pausa)
    const espera = () => page.evaluate(() => { const Q = window.__qh; return !Q.suena && !!Q.pend && !['narrador', '?'].includes(Q.pend) && Q.pide > Q.desde && performance.now() - Q.pide > 300; }).catch(() => false);
    const pausa = async ms => { if (!await toca('#btnPausa')) return; await dormir(ms); if (await toca('.velo-pausa .grande, #pausaPlay')) resumen.pausas = (resumen.pausas || 0) + 1; else errs.push('PAUSAR: no se encontró cómo seguir'); };
    for (const p of J.p) {
      const url = BASE + 'modulos/' + J.html + '.html?p=' + p;
      try { await page.goto(url, { waitUntil: 'load', timeout: 60000 }); } catch (e) { errs.push(p + ': ' + e.message); continue; }
      const t0 = Date.now();
      let paso = VUELTAS ? 0 : 9, falta = VUELTAS && DEMORA;
      while (Date.now() - t0 < SEGUNDOS * 1000) {
        await dormir(paso < 2 || falta ? 100 : 400);
        if (falta && await espera()) { falta = false; await pausa(DEMORA + 1200); }
        else if (paso < 2 && await habla()) {
          if (paso++ === 0) { await pausa(1500); await dormir(1200); }
          else if (await toca('#ayuda')) resumen.ayudas = (resumen.ayudas || 0) + 1;
        }
        if (CUADROS && fotos < 3) {
          const listo = await page.evaluate(() => { const Q = window.__qh; return Q.suena && Q.suena !== 'narrador' && Q.suena !== '?' && performance.now() - Q.desde > 250 ? Q.suena : null; }).catch(() => null);
          if (listo) { fotos++; await page.screenshot({ path: path.join(CUADROS, `${j}-${fotos}-${listo}.png`) }); await dormir(1200); }
        }
      }
      const m = await page.evaluate(() => { const r = window.__qh.muestras; window.__qh.muestras = []; return r; }).catch(() => []);
      for (const x of m) { resumen.muestras++; if (x.ok) resumen.bien++; else resumen.errores[p + ' · ' + x.err] = (resumen.errores[p + ' · ' + x.err] || 0) + 1;
        if (x.q !== '(nadie)') resumen.quienes[x.q] = (resumen.quienes[x.q] || 0) + 1; }
    }
    await ctx.close();
    return { resumen, errs };
   }).catch(e => ({ resumen: { muestras: 0, bien: 0, quienes: {}, errores: {} }, errs: ['recorrido: ' + e.message.split('\n')[0]] }));
    const malos = Object.entries(resumen.errores).concat([...new Set(errs)].map(e => ['error de la página: ' + e, 1]));
    if (VUELTAS && !(resumen.pausas && resumen.ayudas)) malos.push(['no se llegó a probar PAUSAR y AYUDA con un personaje hablando', 1]);
    const ok = !malos.length && resumen.muestras > 0;
    if (!ok) fallas++;
    console.log(`${ok ? 'ok   ' : 'FALLA'} ${j}: ${resumen.bien}/${resumen.muestras} muestras bien; sonaron ${Object.entries(resumen.quienes).map(([k, n]) => `${k} ${n}`).join(', ') || 'nadie'}${VUELTAS ? ` · ${resumen.pausas || 0} pausas, ${resumen.ayudas || 0} AYUDA` : ''}` +
      (malos.length ? '\n      ' + malos.map(([e, n]) => `${e} (×${n})`).join('\n      ') : ''));
  }));
  await nav.cerrar(); srv.kill();
  console.log(fallas ? `\n${fallas} juego(s) con problemas` : `\n${CORRER.length === 6 ? 'los seis juegos' : CORRER.join(', ')}: el que suena es el que habla`);
  process.exit(fallas ? 1 : 0);
})();
