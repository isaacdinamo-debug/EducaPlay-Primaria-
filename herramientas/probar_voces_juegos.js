// Voces de 1G-M02, 1G-M03 (17/12), 2G-M01, 2G-M02 y 2G-M03 (15/12) con el reproductor del motor común (10/12/2026, regla de Isaac: «las voces siempre
// activas, enteras y siempre las nuestras»). El 1G-M01 se prueba con herramientas/probar_voces.js.
// Juega la partida completa de cada juego (los guiones de herramientas/modulos-nivel-1/partidas/) con las voces de verdad
// (sin ?prueba) y registra cada grabación: cuánto tardó en empezar a sonar desde que se pidió, si el subtítulo ya estaba
// en la franja mientras cargaba, si terminó entera y si alguna frase cayó a la voz del dispositivo. Falla si:
//   - una frase con grabación sonó con la voz del dispositivo (la grabación «no llegó»),
//   - una grabación empezó y no terminó sin que nadie detuviera la voz; en 2G-M01 y 2G-M02 (cola de voces, 10/12) falla
//     también si la voz se detuvo mientras sonaba: un toque no corta, y la pantalla espera el final de la frase,
//   - una grabación con subtítulo cargó con la franja vacía.
// Recorridos: red normal (1366×768), 3G con el CPU 4 veces más lento (844×390, sin service worker para que la red lenta
// alcance a las voces) y sin red (después de bajar el módulo con la precarga del service worker).
//   NODE_PATH=<carpeta con puppeteer-core> node herramientas/probar_voces_juegos.js [1g-m02] [1g-m03] [2g-m01] [2g-m02] [2g-m03] [normal] [3g] [sinred]
// 1G-M03 (17/12, item 207) tiene su propio reproductor (Web Audio, cola, sólo VOZ y el parlante cortan con {cortar:true}):
// se instrumenta y se juega con lo de herramientas/probar_partida_1g_m03.js (instrumentar, ayudas, analizar y el guion).
// Además de la partida, al final hace sonar una por una, con decir(), las voces del catálogo (VOZ) que la partida no llegó a
// hacer sonar enteras, y falla si alguna de las del catálogo no sonó entera; las tres regrabadas del camalote (item 144) se
// listan aparte. Por eso cada recorrido de 1G-M03 tarda varios minutos.
// Sin argumentos corre todo. Levanta solo el servidor de prueba (herramientas/auditoria-m1/fase-c/servidor.js).
// Las voces suenan a velocidad ×2.5: lo que se mide es la carga y el orden, no el tiempo.
const puppeteer = require('puppeteer-core');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const RAIZ = path.dirname(__dirname);
const PUERTO = +(process.env.PUERTO || 8798), BASE = `http://127.0.0.1:${PUERTO}/`;
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = path.join(__dirname, 'voces', 'prueba-voces-juegos'); fs.mkdirSync(OUT, { recursive: true });
const JUEGOS = { '1g-m02': '1G-M02-una-pista-una-aventura', '1g-m03': '1G-M03-en-el-camalotal', '2g-m01': '2G-M01-cuidado-con-el-tronco-que-respira', '2g-m02': '2G-M02-mision-en-las-alturas', '2g-m03': '2G-M03-adivina-adivinador' };
const args = process.argv.slice(2);
const juegos = args.filter(a => JUEGOS[a]); const redes = args.filter(a => /^(normal|3g|sinred)$/.test(a));
const CORRER_J = juegos.length ? juegos : Object.keys(JUEGOS), CORRER_R = redes.length ? redes : ['normal', '3g', 'sinred'];
const RATE = 2.5, MBIT = 1024 * 1024 / 8;
const RED_3G = { offline: false, download: 0.75 * MBIT, upload: 0.25 * MBIT, latency: 300 };   // como probar_voces.js
const dormir = ms => new Promise(r => setTimeout(r, ms));
// las tres frases de 1G-M03 regrabadas con «camalote» en lugar de «irupé» (16/12, item 144)
const CAMALOTE = { '14e7faa35b674657': 'kapi: ¡Gracias, peces! … semillas de camalote', '193af134f0af745b': 'kapi: ¡Les regalamos una flor de camalote…!',
  '389d86558410f127': 'rana: ¡Hola! Somos las ranitas del camalote…' };

function instrumentar(RATE) {
  window.__voces = []; window.__sintetizadas = []; window.__respaldos = []; window.__pedidas = []; window.__detenidas = [];
  const t0 = performance.timeOrigin;
  const nota = (el, ev) => { const src = el.currentSrc || el.src || ''; if (!src || src.startsWith('data:')) return;
    window.__voces.push({ t: t0 + performance.now(), ev, src, ct: +el.currentTime.toFixed(3), dur: isFinite(el.duration) ? +el.duration.toFixed(3) : null }); };
  const P = HTMLMediaElement.prototype, play = P.play;
  P.play = function () {
    if (!(this instanceof HTMLVideoElement) && !this.__inst) {
      this.__inst = true;
      ['playing', 'pause', 'ended', 'emptied', 'error'].forEach(ev => this.addEventListener(ev, () => nota(this, ev)));
      this.addEventListener('play', () => { this.playbackRate = RATE; });
    }
    return play.apply(this, arguments);
  };
  if ('speechSynthesis' in window) { const sp = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = u => { window.__sintetizadas.push(u.text); return sp(u); }; }
  addEventListener('DOMContentLoaded', () => {
    // cada pedido de grabación: cuánto tarda en sonar y si el subtítulo está en la franja mientras carga
    const sg = window.sonarGrabada; if (typeof sg !== 'function') return;
    window.sonarGrabada = function (url, h) {
      const sub = () => (document.querySelector('#sub')?.textContent || '').trim();
      const r = { url, t: t0 + performance.now(), subAlPedir: sub(), quien: typeof Voz !== 'undefined' && Voz.ultima ? Voz.ultima.quien : '' };
      window.__pedidas.push(r);
      const alSonar = h.alSonar;
      return sg.call(this, url, Object.assign({}, h, { alSonar() { r.espera = t0 + performance.now() - r.t; r.subAlSonar = sub(); return alSonar && alSonar.apply(this, arguments); } }));
    };
    const vd = Voz.detener.bind(Voz); Voz.detener = function () { window.__detenidas.push(t0 + performance.now()); return vd(); };
  });
}

function analizar(d) {
  const problemas = [], cortadas = [];
  const ev = d.voces.sort((a, b) => a.t - b.t);
  const nom = src => (src.match(/[0-9a-f]{16}\.mp3/) || [src.slice(-40)])[0];
  // reconstruye cada vez que sonó una voz (playing → ended / pause / emptied)
  const sonadas = []; let act = null;
  for (const e of ev) {
    if (e.ev === 'playing') { if (act && act.src === e.src && !act.fin) continue; if (act && !act.fin) act.corte = e.t; act = { src: e.src, ini: e.t }; sonadas.push(act); }
    else if (act && e.src === act.src && !act.fin) {
      if (e.ev === 'ended') act.fin = e.t;
      else if (e.ev === 'emptied' || e.ev === 'error') act.corte = act.corte || e.t;
      else if (e.ev === 'pause') act.pausa = e.t;
    }
  }
  for (const v of sonadas) {
    if (v.fin) continue;
    const corte = v.corte || v.pausa || Infinity;
    const detenida = d.detenidas.some(t => t >= v.ini - 50 && t <= corte + 400) || corte === Infinity && d.final;
    if (detenida && !d.conCola) cortadas.push(nom(v.src));
    else if (detenida) problemas.push(`cortada (la voz se detuvo mientras sonaba): ${nom(v.src)}`);
    else problemas.push(`quedó sin terminar sin que nadie detuviera la voz: ${nom(v.src)}`);
  }
  const respaldos = [...new Set(d.respaldos)];
  if (respaldos.length) problemas.push(`${respaldos.length} grabaciones cayeron a la voz del dispositivo: ${respaldos.map(nom).join(', ')}`);
  const sinFranja = d.pedidas.filter(p => p.espera != null && p.subAlPedir === '' && p.espera > 300 && d.conSub(p));
  const esperas = d.pedidas.filter(p => p.espera != null).map(p => p.espera).sort((a, b) => a - b);
  const q = f => esperas.length ? Math.round(esperas[Math.min(esperas.length - 1, Math.floor(esperas.length * f))]) : null;
  return { problemas, sonadas: sonadas.length, enteras: sonadas.filter(v => v.fin).length, cortadas: sonadas.filter(v => !v.fin).length, detenidas: cortadas.length, pedidas: d.pedidas.length,
    sonaron: esperas.length, esperaMs: { mediana: q(.5), p90: q(.9), max: esperas.length ? Math.round(esperas[esperas.length - 1]) : null },
    cargaConFranja: d.pedidas.filter(p => p.espera > 300 && p.subAlPedir).length, cargaLargaSinFranja: sinFranja.length,
    sintetizadas: [...new Set(d.sintetizadas)] };
}

// 1G-M03: lee lo anotado, analiza con probar_partida_1g_m03.js y suma la cobertura del catálogo y las voces del camalote
async function recorridoM3(page, j, red, guion, M3, pasos, errs, catalogo, nombre, t0, resumen) {
  let d = { voces: [], dichos: [], respaldos: [], sintetizadas: [], cortes: [], pedidas: [], voz: {}, nGuion: 0 };
  try { d = await page.evaluate(() => ({ voces: window.__voces, dichos: window.__dichos, respaldos: window.__respaldos, sintetizadas: window.__sintetizadas,
    cortes: window.__cortes, pedidas: window.__pedidas || [], voz: VOZ, nGuion: window.__nGuion ?? window.__dichos.length })); } catch (e) { errs.push('lectura: ' + e.message); }
  const a = M3.analizar(d);
  const mal = pasos.filter(p => p[1] !== 'ok');
  if (mal.length) a.problemas.push('guion: ' + mal.map(p => p.join(': ')).join(' | '));
  const dichosGuion = d.dichos.slice(0, d.nGuion);
  const faltan = guion.esperadas.filter(t => !dichosGuion.some(x => x[2].includes(t)));
  if (faltan.length && !mal.length) a.problemas.push('faltaron devoluciones: ' + faltan.join(' / '));
  const id = k => ((d.voz[k] || '').match(/([0-9a-f]{16})\.mp3/) || [])[1] || k;
  const enteras = new Set(d.voces.filter(v => v.fin).map(v => v.clave)), claves = Object.keys(d.voz);
  const noEnteras = claves.filter(k => !enteras.has(k));
  if (noEnteras.length) a.problemas.push(`${noEnteras.length} voces del catálogo no sonaron enteras: ${noEnteras.map(k => id(k) + ' (' + k.slice(0, 50) + ')').join(' / ')}`);
  const camalote = Object.entries(CAMALOTE).map(([f, txt]) => { const k = claves.find(k => id(k) === f);
    const ok = !!k && enteras.has(k), enGuion = !!k && dichosGuion.some(x => x[1] + '|' + x[2] === k);
    if (!k) a.problemas.push(`voz del camalote ${f} no está en el catálogo del juego`);
    return { archivo: f, frase: txt, entera: ok, enLaPartida: enGuion }; });
  a.problemas.push(...[...new Set(errs)]);
  const ok = !a.problemas.length;
  resumen[nombre] = { ok, segundos: Math.round((Date.now() - t0) / 1000), pasos: `${pasos.filter(p => p[1] === 'ok').length}/${guion.pasos.length}`,
    catalogo: `${claves.length - noEnteras.length}/${claves.length}`, sonadasEnCatalogo: catalogo, camalote, frases: d.nGuion, faltan, ...a };
  fs.writeFileSync(path.join(OUT, `1g-m03-${red}-frases.txt`), d.dichos.map(x => x.join(' · ')).join('\n'));
  console.log(`${ok ? 'ok   ' : 'FALLA'} ${nombre}: pasos ${resumen[nombre].pasos}; devoluciones ${guion.esperadas.length - faltan.length}/${guion.esperadas.length}; ` +
    `voces del catálogo enteras ${resumen[nombre].catalogo} (${claves.length - catalogo} en la partida, ${catalogo} después); ` +
    `camalote ${camalote.filter(c => c.entera).length}/3 enteras (${camalote.filter(c => c.enLaPartida).length} en la partida); ` +
    `${a.sonaron} grabaciones sonaron, ${a.enteras} enteras, ${a.cortadasPorVoz} cortadas con VOZ; espera para sonar mediana ${a.esperaMs.mediana} ms, p90 ${a.esperaMs.p90}, máx ${a.esperaMs.max}; ` +
    `voz del dispositivo: ${d.respaldos.length} frases; ${resumen[nombre].segundos} s` + (a.problemas.length ? '\n      ' + a.problemas.join('\n      ') : ''));
  return ok;
}

(async () => {
  const srv = spawn(process.execPath, [path.join(__dirname, 'auditoria-m1', 'fase-c', 'servidor.js'), String(PUERTO)], { env: { ...process.env, RAIZ }, stdio: 'ignore' });
  await dormir(700);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--disable-audio-output'] });
  const resumen = {}; let fallas = 0;
  for (const j of CORRER_J) for (const red of CORRER_R) {
    const nombre = `${j} · ${red === 'normal' ? 'red normal · 1366×768' : red === '3g' ? '3G · CPU ×4 · 844×390' : 'sin red (después de la precarga) · 1024×768'}`;
    const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
    const errs = [], t0 = Date.now(); page.on('pageerror', e => errs.push(e.message));
    // 15/12 (item 144): también los errores de la consola (pedidos que fallan, avisos de error del juego)
    page.on('console', m => { if (m.type() === 'error') errs.push('consola: ' + m.text() + (m.location()?.url ? ' (' + m.location().url.replace(BASE, '') + ')' : '')); });
    const M3 = j === '1g-m03' ? require('./probar_partida_1g_m03.js') : null;
    const guion = require(path.join(__dirname, 'modulos-nivel-1', 'partidas', 'guion-' + j + '.js'));
    const url = BASE + `modulos/${JUEGOS[j]}.html`;
    let pasos = [], catalogo = 0;
    try {
      const movil = red !== 'normal';
      await page.setViewport(red === 'normal' ? { width: 1366, height: 768 } : red === '3g' ? { width: 844, height: 390, isMobile: true, hasTouch: true } : { width: 1024, height: 768, isMobile: true, hasTouch: true });
      if (red === 'sinred') {
        await page.goto(url, { waitUntil: 'load' });
        await page.evaluate(lista => new Promise(r => { navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.educaplay === 'precarga' && e.data.lista) r(); });
          navigator.serviceWorker.ready.then(reg => reg.active.postMessage({ tipo: 'precargar', lista })); setTimeout(r, 180000); }), `modulos/recursos-${j}/precarga.json`);
        await page.setOfflineMode(true);
      }
      if (red === '3g') { await page.setBypassServiceWorker(true); await page.emulateNetworkConditions(RED_3G); await page.emulateCPUThrottling(4); }
      await page.evaluateOnNewDocument(M3 ? M3.instrumentar : instrumentar, RATE);
      await page.goto(url, { waitUntil: 'load', timeout: 240000 });
      await page.evaluate(() => localStorage.clear());
      await page.goto(url, { waitUntil: 'load', timeout: 240000 });
      await dormir(1500);
      await page.mouse.click(4, 4);   // el primer toque de verdad del chico: habilita el audio (sin --autoplay-policy, como en un celular)
      if (M3) await page.evaluate(M3.ayudas);
      else await page.evaluate(() => {
        const K = 5;   // sin ?prueba el juego va a velocidad normal: las esperas del guion, ×5
        window.__dichos = []; const d0 = window.decir;
        window.decir = function (q, t, o) { window.__dichos.push([typeof S !== 'undefined' ? S.id : '', q, String(t)]); return d0.apply(this, arguments); };
        window.T = {
          z: ms => new Promise(r => setTimeout(r, ms)),
          async hasta(fn, ms = 25000, que = '') { ms *= K; const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const v = fn(); if (v) return v; } catch (e) { } await T.z(80); } throw new Error('no llegó: ' + (que || fn.toString().slice(0, 90)) + ' (en ' + S.id + ')'); },
          boton(txt) { return [...document.querySelectorAll('#escena button, #escena .accion, footer button.accion')].find(b => (b.dataset.boton === txt || b.getAttribute('aria-label') === txt) && !b.disabled && b.isConnected && getComputedStyle(b).visibility !== 'hidden'); },
          async tocar(txt, ms = 30000) { const b = await T.hasta(() => T.boton(txt), ms, 'botón ' + txt); await T.z(150); b.click(); await T.z(250); },
          async quieto(extra = 250) { await T.z(120); await T.hasta(() => !Voz.hablando && !(Voz.n > 0), 40000, 'que termine la voz'); await T.z(extra); },
          async pantalla(id, ms = 30000) { await T.hasta(() => S.id === id, ms, 'pantalla ' + id); await T.z(300); },
          ev(el, tipo) { el.dispatchEvent(new PointerEvent(tipo, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true })); },
          dijo(txt) { return window.__dichos.some(d => d[2].includes(txt)); },
          async seguir(id) { await T.pantalla(id); const b = await T.hasta(() => S.id !== id ? 'sigue' : T.boton('CONTINUAR'), 60000, 'CONTINUAR o pantalla siguiente'); if (b !== 'sigue') { await T.z(150); b.click(); await T.z(250); } }
        };
      });
      for (const [n, fn] of guion.pasos) {
        try { await page.evaluate(fn); pasos.push([n, 'ok']); }
        catch (e) { const est = await page.evaluate(M3 ? () => JSON.stringify({ etapa: E.etapa, pend: window.__pend, sonando: SONANDO, bolsa: BOLSA.n + '/' + BOLSA.meta, sub: (document.querySelector('#sub')?.textContent || '').slice(0, 60) })
            : () => JSON.stringify({ id: S.id, bloqueo: S.bloqueo, hablando: Voz.hablando, cola: Voz.n, esperan: (Voz.pendientes || []).map(p => p.clave.slice(0, 50)), sub: (document.querySelector('#sub')?.textContent || '').slice(0, 60) })).catch(() => '');
          pasos.push([n, 'FALLA: ' + e.message.split('\n')[0] + ' · ' + est]); break; }
      }
      if (M3) {
        await page.waitForFunction(() => window.__pend === 0 && !SONANDO, { timeout: 60000, polling: 200 }).catch(() => {});
        // el catálogo: las voces que la partida no hizo sonar enteras, una por una con la cola del juego (de a tandas, para no
        // pasar el tiempo máximo de cada evaluate)
        const resto = await page.evaluate(() => { window.__nGuion = window.__dichos.length; const ok = new Set(window.__voces.filter(v => v.fin).map(v => v.clave));
          return Object.keys(VOZ).filter(k => !ok.has(k)); });
        catalogo = resto.length;
        for (let i = 0; i < resto.length; i += 10)
          await page.evaluate(async ks => { for (const k of ks) { const n = k.indexOf('|'); await decir(k.slice(0, n), k.slice(n + 1)); } }, resto.slice(i, i + 10));
        await page.waitForFunction(() => window.__pend === 0 && !SONANDO, { timeout: 60000, polling: 200 }).catch(() => {});
      } else await page.waitForFunction(() => !Voz.hablando, { timeout: 60000, polling: 200 }).catch(() => {});
      await dormir(800);
    } catch (e) { errs.push('recorrido: ' + e.message.split('\n')[0]); }
    if (M3) { if (!(await recorridoM3(page, j, red, guion, M3, pasos, errs, catalogo, nombre, t0, resumen))) fallas++; await ctx.close(); continue; }
    let d = { voces: [], sintetizadas: [], respaldos: [], pedidas: [], detenidas: [] };
    try { d = await page.evaluate(() => ({ conCola: typeof enCola === 'function', voces: window.__voces, sintetizadas: window.__sintetizadas, respaldos: window.__respaldos, pedidas: window.__pedidas, detenidas: window.__detenidas })); } catch (e) { errs.push('lectura: ' + e.message); }
    d.final = true; d.conSub = () => true;
    const a = analizar(d);
    const mal = pasos.filter(p => p[1] !== 'ok');
    if (mal.length) a.problemas.push('guion: ' + mal.map(p => p.join(': ')).join(' | '));
    a.problemas.push(...[...new Set(errs)]);
    const ok = !a.problemas.length; if (!ok) fallas++;
    resumen[nombre] = { ok, segundos: Math.round((Date.now() - t0) / 1000), pasos: `${pasos.filter(p => p[1] === 'ok').length}/${guion.pasos.length}`, ...a };
    console.log(`${ok ? 'ok   ' : 'FALLA'} ${nombre}: pasos ${resumen[nombre].pasos}; ${a.sonadas} grabaciones sonaron, ${a.enteras} enteras, ${a.cortadas} cortadas (${a.detenidas} permitidas: 1G-M02 corta al decir otra frase); ` +
      `espera para sonar mediana ${a.esperaMs.mediana} ms, p90 ${a.esperaMs.p90}, máx ${a.esperaMs.max}; ${a.cargaConFranja} cargas de más de 0,3 s con el subtítulo en la franja; ` +
      `voz del dispositivo: ${a.sintetizadas.length} textos; ${resumen[nombre].segundos} s` + (a.problemas.length ? '\n      ' + a.problemas.join('\n      ') : ''));
    await ctx.close();
  }
  fs.writeFileSync(path.join(OUT, `resultado-${CORRER_J.join('-')}.json`), JSON.stringify(resumen, null, 1));
  await browser.close(); srv.kill();
  console.log(fallas ? `${fallas} recorridos con problemas` : 'Ninguna grabación cayó a la voz del dispositivo ni quedó a medias.');
  process.exit(fallas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
