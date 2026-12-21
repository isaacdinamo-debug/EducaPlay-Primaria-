// Partida completa del 1G-M03 «En el camalotal» con las voces de verdad (15/12/2026, item 144).
// El 1G-M03 tiene su propio reproductor (Web Audio: cada grabación se baja entera, se decodifica y suena; cola de voces;
// la voz del dispositivo sólo si el archivo no carga). Juega el viaje entero con el guion de
// herramientas/modulos-nivel-1/partidas/guion-1g-m03.js (respuestas correctas e incorrectas) y falla si:
//   - hubo errores en la consola o en la página,
//   - una frase sonó con la voz del dispositivo (sin grabación o la grabación no llegó),
//   - una grabación empezó y no terminó entera (sólo VOZ y el parlante pueden cortarla, con {cortar:true}),
//   - el guion se trabó o faltó alguna devolución esperada.
// Recorridos: red normal (1366×768), 3G con el CPU 4 veces más lento (844×390, sin service worker para que la red lenta
// alcance a las voces) y sin red (después de bajar el módulo con la precarga del service worker, 1024×768).
//   node herramientas/probar_partida_1g_m03.js [normal] [3g] [sinred]
// Sin argumentos corre los tres. Levanta solo el servidor de prueba (herramientas/auditoria-m1/fase-c/servidor.js).
// Las voces suenan a velocidad ×2.5: lo que se mide es la carga y el orden, no el tiempo. El viaje no tiene modo de
// prueba: Itá nada y salta a su ritmo, así que cada recorrido tarda varios minutos.
const puppeteer = require('puppeteer-core');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const RAIZ = path.dirname(__dirname);
const PUERTO = +(process.env.PUERTO || 8797), BASE = `http://127.0.0.1:${PUERTO}/`;
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = path.join(__dirname, 'modulos-nivel-1', 'partidas', 'resultados'); fs.mkdirSync(OUT, { recursive: true });
const URL_JUEGO = BASE + 'modulos/1G-M03-en-el-camalotal.html';
const redes = process.argv.slice(2).filter(a => /^(normal|3g|sinred)$/.test(a));
const CORRER_R = redes.length ? redes : ['normal', '3g', 'sinred'];
const RATE = 2.5, MBIT = 1024 * 1024 / 8;
const RED_3G = { offline: false, download: 0.75 * MBIT, upload: 0.25 * MBIT, latency: 300 };   // como probar_voces.js
const dormir = ms => new Promise(r => setTimeout(r, ms));
const guion = require('./modulos-nivel-1/partidas/guion-1g-m03.js');

function instrumentar(RATE) {
  const ahora = () => performance.timeOrigin + performance.now();
  window.__voces = []; window.__dichos = []; window.__respaldos = []; window.__sintetizadas = []; window.__cortes = []; window.__pend = 0;
  // las grabaciones son lo único que el juego decodifica (los sonidos se sintetizan): se marcan al decodificarse
  const BA = (window.BaseAudioContext || window.AudioContext).prototype, dec = BA.decodeAudioData;
  BA.decodeAudioData = function (ab, ok, mal) {
    return dec.call(this, ab, b => { if (b) b.__voz = true; ok && ok(b); }, e => { mal && mal(e); });
  };
  const SP = AudioBufferSourceNode.prototype, start = SP.start, stop = SP.stop;
  SP.start = function () {
    if (this.buffer && this.buffer.__voz) {
      const v = { ini: ahora(), dur: this.buffer.duration, clave: window.__ultimaClave || '' }; window.__voces.push(v); this.__v = v;
      this.playbackRate.value = RATE;
      this.addEventListener('ended', () => { if (!v.parada) v.fin = ahora(); });
    }
    return start.apply(this, arguments);
  };
  SP.stop = function () { if (this.__v && !this.__v.fin) this.__v.parada = ahora(); return stop.apply(this, arguments); };
  if ('speechSynthesis' in window) { const sp = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = u => { window.__sintetizadas.push(u.text); return sp(u); }; }
  addEventListener('DOMContentLoaded', () => {
    // hablar, dispositivo y decir son funciones globales del juego: se envuelven para anotar qué se dijo y cuándo
    const h0 = window.hablar; window.hablar = function (q, t, o) { window.__ultimaClave = q + '|' + t; window.__pedidas = (window.__pedidas || []); window.__pedidas.push({ clave: q + '|' + t, t: ahora() }); return h0.apply(this, arguments); };
    const d0 = window.dispositivo; window.dispositivo = function (t) { window.__respaldos.push((window.__ultimaClave || '') + ' → ' + t); return d0.apply(this, arguments); };
    const x0 = window.decir; window.decir = function (q, t, o) {
      window.__dichos.push([typeof E !== 'undefined' ? E.etapa : '', q, String(t)]); if (o && o.cortar) window.__cortes.push(ahora());
      window.__pend++; const p = x0.apply(this, arguments); const listo = () => { window.__pend--; }; p.then(listo, listo); return p; };
  });
}

function ayudas() {
  window.T = {
    z: ms => new Promise(r => setTimeout(r, ms)),
    async hasta(fn, ms = 60000, que = '') { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const v = fn(); if (v) return v; } catch (e) { } await T.z(100); } throw new Error('no llegó: ' + (que || fn.toString().slice(0, 90)) + ' (etapa ' + E.etapa + ')'); },
    async quieto(extra = 250) { await T.z(150); await T.hasta(() => window.__pend === 0 && !SONANDO, 240000, 'que termine la voz'); await T.z(extra); },
    boton(txt) { return [...document.querySelectorAll('button.accion')].find(b => b.getAttribute('aria-label') === txt && b.isConnected && !pausado); },
    dijo(txt) { return window.__dichos.some(d => d[2].includes(txt)); },
    op(n) { return [...document.querySelectorAll('.op')].find(o => o.textContent.trim() === String(n)); },
    // espera las opciones (preguntar), deja terminar la consigna y elige n; con voz=true antes toca VOZ (vuelve a decir la consigna)
    async elegir(n, ms = 120000, voz = false) {
      await T.hasta(() => T.op(n), ms, 'la opción ' + n); await T.quieto(300);
      if (voz) { document.querySelector('#btnVoz').click(); await T.z(600); await T.quieto(300); }
      T.op(n).click(); await T.z(400); },
    // junta del agua justo lo que pide la bolsita tocando grupitos que no se pasan.
    // apuro: dos grupitos seguidos (antes de que el primero llegue a la bolsa) que juntos se pasan: el segundo no entra.
    // pasarse: un grupito que solo ya se pasa. ayuda: toca AYUDA una vez.
    async juntar(o = {}) {
      await T.hasta(() => document.querySelector('#bolsa.on') && document.querySelectorAll('.flota').length, 120000, 'los grupitos en el agua');
      await T.quieto(200);
      const libres = () => [...document.querySelectorAll('.flota')].filter(g => !g.dataset.ido && g.isConnected);
      if (o.ayuda) { document.querySelector('#ayuda').click(); await T.z(300); await T.quieto(200); }
      let apuro = !!o.apuro, pasarse = !!o.pasarse; const t0 = Date.now();
      while (BOLSA.n < BOLSA.meta) {
        if (Date.now() - t0 > 240000) throw new Error('la bolsita no se llenó: ' + BOLSA.n + ' de ' + BOLSA.meta);
        const f = BOLSA.meta - BOLSA.n, gs = libres();
        if (apuro) { const a = gs.find(g => +g.dataset.n < f && gs.some(b => b !== g && +b.dataset.n <= f && +g.dataset.n + +b.dataset.n > f));
          if (a) { const b = gs.find(x => x !== a && +x.dataset.n <= f && +a.dataset.n + +x.dataset.n > f); a.click(); await T.z(60); b.click(); apuro = false; await T.z(1200); await T.quieto(200);
            if (BOLSA.n > BOLSA.meta) throw new Error('dos toques seguidos se pasaron de la bolsita: ' + BOLSA.n + ' de ' + BOLSA.meta); continue; } }
        if (pasarse) { const g = gs.find(g => +g.dataset.n > f); if (g) { g.click(); pasarse = false; await T.z(500); await T.quieto(200); continue; } }
        // si todavía falta pasarse, no llena la bolsita del todo: deja lugar para el grupito que se pasa (puede tardar en entrar a la pantalla)
        const g = gs.filter(g => pasarse ? +g.dataset.n < f : +g.dataset.n <= f).sort((a, b) => b.dataset.n - a.dataset.n)[0];
        if (!g) { await T.z(400); continue; }
        g.click(); await T.z(900);
      }
      await T.hasta(() => !document.querySelector('.flota'), 30000, 'que se termine la juntada'); },
    async escribir(fichas) { for (const v of fichas) { const b = await T.hasta(() => document.querySelector(`.fichas .ficha[data-v="${v}"]:not(.usada)`), 30000, 'la ficha ' + v); b.click(); await T.z(180); } }
  };
}

function analizar(d) {
  const problemas = [];
  const enteras = d.voces.filter(v => v.fin), paradas = d.voces.filter(v => v.parada), colgadas = d.voces.filter(v => !v.fin && !v.parada);
  const permitida = v => d.cortes.some(t => t >= v.ini - 50 && t <= v.parada + 400);
  const cortadas = paradas.filter(v => !permitida(v));
  if (cortadas.length) problemas.push(`${cortadas.length} grabaciones cortadas: ${cortadas.map(v => v.clave).join(' / ')}`);
  if (colgadas.length) problemas.push(`${colgadas.length} grabaciones quedaron sin terminar: ${colgadas.map(v => v.clave).join(' / ')}`);
  const resp = [...new Set(d.respaldos)];
  if (resp.length) problemas.push(`${resp.length} frases con la voz del dispositivo: ${resp.join(' / ')}`);
  const esperas = []; let k = 0;
  for (const v of d.voces) { while (k < d.pedidas.length - 1 && d.pedidas[k + 1].t <= v.ini) k++; const p = [...d.pedidas.slice(0, k + 1)].reverse().find(p => p.clave === v.clave); if (p) esperas.push(v.ini - p.t); }
  esperas.sort((a, b) => a - b);
  const q = f => esperas.length ? Math.round(esperas[Math.min(esperas.length - 1, Math.floor(esperas.length * f))]) : null;
  return { problemas, sonaron: d.voces.length, enteras: enteras.length, cortadasPorVoz: paradas.length - cortadas.length, esperaMs: { mediana: q(.5), p90: q(.9), max: esperas.length ? Math.round(esperas[esperas.length - 1]) : null } };
}

// 15/12 (item 144): probar_gestos.js usa instrumentar y ayudas para jugar el viaje con el dedo y girando el aparato.
module.exports = { instrumentar, ayudas, analizar, guion };   // 17/12 (item 207): probar_voces_juegos.js 1g-m03 usa también analizar
if (require.main === module) (async () => {
  const srv = spawn(process.execPath, [path.join(__dirname, 'auditoria-m1', 'fase-c', 'servidor.js'), String(PUERTO)], { env: { ...process.env, RAIZ }, stdio: 'ignore' });
  await dormir(700);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--disable-audio-output'] });
  const resumen = {}; let fallas = 0;
  for (const red of CORRER_R) {
    const nombre = `1g-m03 · ${red === 'normal' ? 'red normal · 1366×768' : red === '3g' ? '3G · CPU ×4 · 844×390' : 'sin red (después de la precarga) · 1024×768'}`;
    const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
    const errs = [], t0 = Date.now(), pasos = [];
    page.on('pageerror', e => errs.push('página: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errs.push('consola: ' + m.text() + (m.location()?.url ? ' (' + m.location().url.replace(BASE, '') + ')' : '')); });
    try {
      await page.setViewport(red === 'normal' ? { width: 1366, height: 768 } : red === '3g' ? { width: 844, height: 390, isMobile: true, hasTouch: true } : { width: 1024, height: 768, isMobile: true, hasTouch: true });
      if (red === 'sinred') {
        await page.goto(URL_JUEGO, { waitUntil: 'load' });
        await page.evaluate(lista => new Promise(r => { navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.educaplay === 'precarga' && e.data.lista) r(); });
          navigator.serviceWorker.ready.then(reg => reg.active.postMessage({ tipo: 'precargar', lista })); setTimeout(r, 180000); }), 'modulos/recursos-1g-m03/precarga.json');
        await page.setOfflineMode(true);
      }
      if (red === '3g') { await page.setBypassServiceWorker(true); await page.emulateNetworkConditions(RED_3G); await page.emulateCPUThrottling(4); }
      await page.evaluateOnNewDocument(instrumentar, RATE);
      await page.goto(URL_JUEGO, { waitUntil: 'load', timeout: 240000 });
      await page.evaluate(() => localStorage.clear());
      await page.goto(URL_JUEGO, { waitUntil: 'load', timeout: 240000 });
      await dormir(1500);
      await page.mouse.click(4, 4);   // el primer toque de verdad del chico: habilita el audio (sin --autoplay-policy, como en un celular)
      await page.evaluate(ayudas);
      for (const [n, fn] of guion.pasos) {
        try { await page.evaluate(fn); pasos.push([n, 'ok']); }
        catch (e) { const est = await page.evaluate(() => JSON.stringify({ etapa: E.etapa, pend: window.__pend, sonando: SONANDO, bolsa: BOLSA.n + '/' + BOLSA.meta, sub: (document.querySelector('#sub')?.textContent || '').slice(0, 60) })).catch(() => '');
          pasos.push([n, 'FALLA: ' + e.message.split('\n')[0] + ' · ' + est]);
          await page.screenshot({ path: path.join(OUT, `1g-m03-${red}-falla.png`) }).catch(() => {}); break; }
      }
      await page.waitForFunction(() => window.__pend === 0 && !SONANDO, { timeout: 60000, polling: 200 }).catch(() => {});
      await dormir(800);
    } catch (e) { errs.push('recorrido: ' + e.message.split('\n')[0]); }
    let d = { voces: [], dichos: [], respaldos: [], sintetizadas: [], cortes: [], pedidas: [] };
    try { d = await page.evaluate(() => ({ voces: window.__voces, dichos: window.__dichos, respaldos: window.__respaldos, sintetizadas: window.__sintetizadas, cortes: window.__cortes, pedidas: window.__pedidas || [] })); } catch (e) { errs.push('lectura: ' + e.message); }
    const a = analizar(d);
    const mal = pasos.filter(p => p[1] !== 'ok');
    if (mal.length) a.problemas.push('guion: ' + mal.map(p => p.join(': ')).join(' | '));
    const faltan = guion.esperadas.filter(t => !d.dichos.some(x => x[2].includes(t)));
    if (faltan.length && !mal.length) a.problemas.push('faltaron devoluciones: ' + faltan.join(' / '));
    a.problemas.push(...[...new Set(errs)]);
    const ok = !a.problemas.length; if (!ok) fallas++;
    resumen[nombre] = { ok, segundos: Math.round((Date.now() - t0) / 1000), pasos: `${pasos.filter(p => p[1] === 'ok').length}/${guion.pasos.length}`, frases: d.dichos.length, faltan, ...a };
    fs.writeFileSync(path.join(OUT, `1g-m03-${red}-frases.txt`), d.dichos.map(x => x.join(' · ')).join('\n'));
    console.log(`${ok ? 'ok   ' : 'FALLA'} ${nombre}: pasos ${resumen[nombre].pasos}; ${d.dichos.length} frases, devoluciones ${guion.esperadas.length - faltan.length}/${guion.esperadas.length}; ` +
      `${a.sonaron} grabaciones sonaron, ${a.enteras} enteras, ${a.cortadasPorVoz} cortadas con VOZ; espera para sonar mediana ${a.esperaMs.mediana} ms, p90 ${a.esperaMs.p90}, máx ${a.esperaMs.max}; ` +
      `voz del dispositivo: ${d.respaldos.length} frases; ${resumen[nombre].segundos} s` + (a.problemas.length ? '\n      ' + a.problemas.join('\n      ') : ''));
    await ctx.close();
  }
  fs.writeFileSync(path.join(OUT, 'resultado-1g-m03.json'), JSON.stringify(resumen, null, 1));
  await Promise.race([browser.close(), dormir(10000)]); try { browser.process()?.kill('SIGKILL'); } catch (e) { } srv.kill();
  console.log(fallas ? `${fallas} recorridos con problemas` : 'Partida entera en los tres recorridos: ninguna voz cortada ni del dispositivo, sin errores.');
  process.exit(fallas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
