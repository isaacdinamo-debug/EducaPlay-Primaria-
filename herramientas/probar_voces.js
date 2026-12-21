// Voces enteras (pedido de Isaac, 02/12/2026): un «chico simulado» juega las 5 actividades del módulo 1 con las
// voces de verdad (sin ?prueba) y se registra cada voz que suena en el reproductor: cuándo empieza (playing),
// cuándo termina (ended) y si alguien la pausó o le cambió el archivo antes de terminar. Falla si:
//   - una voz empieza antes de que la anterior haya terminado (se pisan),
//   - una voz no llega a «ended» (quedó cortada o inconclusa),
//   - una frase del juego cae a la voz del dispositivo porque su grabación no llegó.
// Recorridos: red normal (1366×768), 4G lenta y 3G con el CPU 4 veces más lento (celular 390×844), sin red
// (después de una visita, con el service worker) y el juego dentro del sitio (#/descubrir/1/mddi/1g-01), donde
// el marco usa el reproductor del sitio ya desbloqueado por el toque del chico.
//   NODE_PATH=<carpeta con puppeteer-core> node herramientas/probar_voces.js [normal] [4g] [3g] [sinred] [sitio]
// Sin argumentos corre todo. Levanta solo el servidor de prueba (herramientas/auditoria-m1/fase-c/servidor.js).
// Las esperas del juego van ×3 (?vel=3) y las voces suenan a velocidad ×2.5: lo que se mide es el orden, no el tiempo.
const puppeteer = require('puppeteer-core');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const RAIZ = path.dirname(__dirname);
const PUERTO = +(process.env.PUERTO || 8797), BASE = process.env.PROBAR_BASE || `http://127.0.0.1:${PUERTO}/`;   // PROBAR_BASE=https://…/ prueba la versión publicada
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = path.join(__dirname, 'voces', 'prueba-voces'); fs.mkdirSync(OUT, { recursive: true });
const pedidos = process.argv.slice(2).filter(a => /^(normal|4g|3g|sinred|sitio)$/.test(a));
const CORRER = pedidos.length ? pedidos : ['normal', '4g', '3g', 'sinred', 'sitio'];
const VEL = 3, RATE = 2.5;
const dormir = ms => new Promise(r => setTimeout(r, ms));
const MBIT = 1024 * 1024 / 8;
const REDES = {   // como el panel de red de Chrome (descarga, subida, latencia)
  '4g': { offline: false, download: 1.6 * MBIT, upload: 0.75 * MBIT, latency: 150 },
  '3g': { offline: false, download: 0.75 * MBIT, upload: 0.25 * MBIT, latency: 300 },
};

// se inyecta en cada documento (sitio y marco del juego): registra lo que hace cada elemento de audio
function instrumentar(RATE) {
  window.__voces = []; window.__sintetizadas = [];
  const t0 = performance.timeOrigin;
  const nota = (el, ev) => { const src = el.currentSrc || el.src || ''; if (!src || src.startsWith('data:')) return;
    window.__voces.push({ t: t0 + performance.now(), ev, src, ct: +el.currentTime.toFixed(3), dur: isFinite(el.duration) ? +el.duration.toFixed(3) : null, doc: location.pathname + location.hash }); };
  const P = HTMLMediaElement.prototype, play = P.play;
  P.play = function () {
    if (!(this instanceof HTMLVideoElement) && !this.__inst) {
      this.__inst = true;
      ['playing', 'pause', 'ended', 'emptied', 'error'].forEach(ev => this.addEventListener(ev, () => nota(this, ev)));
      this.addEventListener('play', () => { this.playbackRate = RATE; });
    }
    return play.apply(this, arguments);
  };
}

// análisis: cada voz que empieza tiene que terminar (ended) antes de que empiece la siguiente
function analizar(eventos, nombres) {
  const nom = src => nombres[src] || src.replace(/^.*\//, '');
  const voces = []; let actual = null; const problemas = [];
  eventos.sort((a, b) => a.t - b.t);
  for (const e of eventos) {
    if (e.ev === 'playing') {
      if (actual && actual.src === e.src && !actual.fin) { actual.reanudada = (actual.reanudada || 0) + 1; continue; }   // vuelve de la pausa
      if (actual && !actual.fin) problemas.push(`se pisan: «${nom(e.src)}» empezó antes de que terminara «${nom(actual.src)}» (iba ${actual.ultimoCt ?? '?'} de ${actual.dur ?? '?'} s)`);
      actual = { src: e.src, ini: e.t, dur: e.dur }; voces.push(actual);
    } else if (actual && e.src === actual.src) {
      if (e.ev === 'ended') { actual.fin = e.t; actual.dur = e.dur; }
      else if (e.ev === 'pause' && !actual.fin) actual.ultimoCt = e.ct;
      else if (e.ev === 'error') problemas.push(`error de audio en «${nom(e.src)}»`);
    }
  }
  if (actual && !actual.fin) problemas.push(`quedó sin terminar: «${nom(actual.src)}»`);
  return { voces: voces.map(v => ({ voz: nom(v.src), seg: v.fin ? +((v.fin - v.ini) / 1000).toFixed(2) : null, terminó: !!v.fin })), problemas };
}

async function nombresDe(frame) {
  return frame.evaluate(() => {
    const inv = {}; const m = typeof AUDIOS_VOZ !== 'undefined' ? AUDIOS_VOZ : {};
    Object.entries(m).forEach(([k, v]) => { inv[new URL(v, location.href).href] = k; });
    const cache = typeof VozCache !== 'undefined' ? VozCache : (typeof VOZ_CACHE !== 'undefined' ? VOZ_CACHE : new Map());
    cache.forEach((p, u) => { if (p.listo) inv[p.listo] = inv[new URL(u, location.href).href] || u; });
    return inv;
  });
}

// el recorrido del chico (igual que la prueba de la fase B, pero esperando también la cola de voces)
async function jugar(page, f, nota) {
  const ev = (fn, ...a) => f.evaluate(fn, ...a);
  const T = 240000;
  const pant = id => f.waitForFunction(id => typeof S !== 'undefined' && S.id === id, { timeout: T, polling: 100 }, id);
  const quieto = () => f.waitForFunction(() => !Voz.hablando && !(Voz.n > 0), { timeout: T, polling: 100 });
  const boton = async (q, clic = true) => { await f.waitForFunction(q => { const b = document.querySelector(`#acciones [data-boton="${q}"]`); return b && !b.disabled && b.style.display !== 'none' && !Voz.hablando && !(Voz.n > 0); }, { timeout: T, polling: 100 }, q);
    if (clic) await ev(q => document.querySelector(`#acciones [data-boton="${q}"]`).click(), q); };
  const toca = (sel, i = 0) => ev((sel, i) => { const e = document.querySelectorAll(sel)[i]; if (!e) return false; e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); e.dispatchEvent(new MouseEvent('click', { bubbles: true })); return true; }, sel, i);
  const ms = x => dormir(x / VEL);

  // ---- Actividad 1 ----
  // cambios 2/12: P1-01 (cuento con el narrador) y P1-02 terminan con CONTINUAR, como la referencia
  await pant('P1-01'); await boton('CONTINUAR'); await pant('P1-02'); await boton('CONTINUAR'); await pant('P1-03'); await f.waitForFunction(() => Inact.lista != null, { timeout: T, polling: 100 }); nota('P1-03 jugable');
  for (const z of ['tr', 'tr', 'h1']) { await toca(`.zona[data-id="${z}"]`); await ms(400); }   // toca mientras hablan: las voces esperan su turno
  await boton('LISTO'); await ms(1800);
  await boton('LISTO', false);
  for (const z of ['a1', 'a1', 'pj', 'a2', 'a2']) { await toca(`.zona[data-id="${z}"]`); await ms(300); }
  await ms(600); await boton('LISTO'); await ms(1500);
  await boton('LISTO', false); await toca('.fruto.enCanasta', 7); await ms(1200);
  await boton('LISTO'); await pant('P2-01'); nota('actividad 1 terminada');
  // ---- Actividad 2 ----
  await f.waitForFunction(() => document.querySelector('.pichon.toca'), { timeout: T, polling: 100 });
  const n2 = await ev(() => cantA2());
  for (let i = 0; i < n2; i++) { await toca('.pichon.toca', i); await ms(250); }   // cuenta rápido: los números van en cola
  await quieto(); await boton('CONTINUAR');
  await pant('P2-02'); await f.waitForFunction(() => document.querySelector('.consigna'), { timeout: T }); await quieto(); await ms(800);
  for (let i = 0; i < n2 - 1; i++) { await toca('.fruto.g', i); await ms(250); }
  await boton('LISTO'); await pant('P2-03');   // «Contemos juntos»: Kapi cuenta solo, cada número con su pichón
  await boton('VOLVER'); await pant('P2-02'); await ms(1500);
  await f.waitForFunction(() => document.querySelectorAll('.fruto.g').length, { timeout: T }); await quieto(); await ms(600);
  for (let i = 0; i < n2; i++) { await toca('.fruto.g', i); await ms(250); }
  await boton('LISTO'); await pant('P2-04'); await boton('CONTINUAR');
  nota('actividad 2 terminada');
  // ---- Actividad 3 ----
  await pant('P3-01');
  await pant('P3-02'); await f.waitForFunction(() => document.querySelectorAll('.tarjeta:not(.suelta)').length === 4 && !Voz.hablando && !(Voz.n > 0), { timeout: T, polling: 100 });
  await ms(600); await toca('.tarjeta:not(.suelta)', 1); await ms(300);
  await boton('LISTO'); await ms(800); await quieto(); await ms(800);
  await ev(() => document.getElementById('ayuda').click()); await ms(300);   // pide ayuda: «Contá los puntos… dicen la misma cantidad» (frase unida)
  await quieto();
  await toca('.tarjeta:not(.suelta)', 1); for (const i of [0, 2, 3]) { await toca('.tarjeta:not(.suelta)', i); await ms(250); }
  await boton('LISTO');
  await f.waitForFunction(() => document.querySelectorAll('.tarjeta:not(.suelta):not(.sel)').length === 4 && !Voz.hablando && document.querySelector('#acciones [data-boton="LISTO"]'), { timeout: T, polling: 200 }); await ms(800);
  for (const i of [1, 2, 3]) { await toca('.tarjeta:not(.suelta)', i); await ms(250); }
  await boton('LISTO');
  await pant('P4-01'); nota('actividad 3 terminada');
  // ---- Actividad 4 ----
  for (const id of ['P4-02', 'P4-03', 'P4-04']) { await pant(id); await boton('CONTINUAR'); }
  nota('actividad 4 terminada');
  // ---- Actividad 5 ----
  await pant('P5-01');
  await f.waitForFunction(() => document.querySelector('.consigna') && !Voz.hablando && !(Voz.n > 0), { timeout: T, polling: 100 }); await ms(800);
  for (let i = 0; i < 4; i++) { await toca('.pichon.toca', i); await ms(400); }
  await boton('LISTO'); await f.waitForFunction(() => document.querySelectorAll('.num').length === 10 && !Voz.hablando && !(Voz.n > 0), { timeout: T, polling: 100 });
  await ms(500); await ev(() => document.querySelectorAll('.num')[2].click());
  await boton('LISTO'); await ms(800); await quieto(); await f.waitForFunction(() => !Voz.hablando && !document.querySelector('.num.sel'), { timeout: T, polling: 200 }); await ms(800);
  await ev(() => document.querySelectorAll('.num')[3].click()); await boton('LISTO');
  await boton('CONTINUAR'); await pant('P5-02'); await boton('CONTINUAR');
  await pant('fin'); await quieto(); await dormir(1500);
  nota('módulo terminado');
  return ev(() => Estado.d.hechas.slice());
}

(async () => {
  const srv = process.env.PROBAR_BASE ? { kill() {} } : spawn(process.execPath, [path.join(__dirname, 'auditoria-m1', 'fase-c', 'servidor.js'), String(PUERTO)], { env: { ...process.env, RAIZ }, stdio: 'ignore' });
  await dormir(600);
  // sin --autoplay-policy: el primer audio necesita un toque de verdad, como en un celular
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--disable-audio-output'] });
  const resumen = {}; let fallas = 0;
  const correr = async (nombre, fn) => {
    const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
    const errs = [], pasos = [], t0 = Date.now(); const nota = s => pasos.push(`[${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
    page.on('pageerror', e => errs.push(e.message));
    await page.evaluateOnNewDocument(instrumentar, RATE);
    let r;
    try { r = await fn(page, nota, ctx); } catch (e) { errs.push('recorrido: ' + e.message.split('\n')[0]); }
    const frames = page.frames(); let eventos = [], nombres = {}, sint = [];
    for (const fr of frames) { try { eventos = eventos.concat(await fr.evaluate(() => window.__voces || [])); Object.assign(nombres, await nombresDe(fr)); sint = sint.concat(await fr.evaluate(() => window.__sintetizadas || [])); } catch (e) {} }
    const a = analizar(eventos, nombres);
    if (sint.length) a.problemas.push(`con la voz del dispositivo (sin grabación o sin llegar): ${[...new Set(sint)].join(' · ')}`);
    a.problemas.push(...errs);
    const ok = !a.problemas.length && (r?.hechas ? r.hechas.length === 5 : true);
    if (!ok) fallas++;
    resumen[nombre] = { ok, segundos: (Date.now() - t0) / 1000, voces: a.voces.length, terminaron: a.voces.filter(v => v.terminó).length, hechas: r?.hechas, problemas: a.problemas, pasos, detalle: a.voces };
    console.log(`${ok ? 'ok   ' : 'FALLA'} ${nombre}: ${a.voces.length} voces, ${a.voces.filter(v => v.terminó).length} terminaron; actividades ${r?.hechas?.join(',') ?? '-'}; ${resumen[nombre].segundos.toFixed(0)} s` + (a.problemas.length ? '\n      ' + a.problemas.join('\n      ') : ''));
    await ctx.close();
  };
  const juego = async (page, nota, { W, H, movil, red, cpu, sinSW }) => {
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: movil, hasTouch: movil });
    if (sinSW) await page.setBypassServiceWorker(true);   // la red lenta tiene que alcanzar también a las voces
    if (red) await page.emulateNetworkConditions(red);
    if (cpu) await page.emulateCPUThrottling(cpu);
    await page.goto(BASE + `modulos/1G-M01-tesoros-en-el-ibera.html?subs=0&vel=${VEL}`, { waitUntil: 'load', timeout: 180000 });
    await page.waitForSelector('#acciones [data-boton="COMENZAR"]', { timeout: 120000 });
    await page.click('#acciones [data-boton="COMENZAR"]');   // el primer toque de verdad: habilita el audio
    const hechas = await jugar(page, page.mainFrame(), nota);
    return { hechas };
  };
  if (CORRER.includes('normal')) await correr('red normal · 1366×768', (p, n) => juego(p, n, { W: 1366, H: 768, movil: false }));
  if (CORRER.includes('4g')) await correr('4G lenta · CPU ×4 · 390×844', (p, n) => juego(p, n, { W: 390, H: 844, movil: true, red: REDES['4g'], cpu: 4, sinSW: true }));
  if (CORRER.includes('3g')) await correr('3G · CPU ×4 · 844×390', (p, n) => juego(p, n, { W: 844, H: 390, movil: true, red: REDES['3g'], cpu: 4, sinSW: true }));
  if (CORRER.includes('sinred')) await correr('sin red (después de una visita)', async (page, nota) => {
    await page.setViewport({ width: 1024, height: 768, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await page.goto(BASE + 'modulos/1G-M01-tesoros-en-el-ibera.html?subs=0', { waitUntil: 'load' });
    await page.evaluate(() => new Promise(r => { navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.educaplay === 'precarga' && e.data.lista) r(); });
      navigator.serviceWorker.ready.then(reg => reg.active.postMessage({ tipo: 'precargar', lista: 'modulos/recursos-1g-m01/precarga.json' })); setTimeout(r, 120000); }));
    nota('precarga del service worker lista');
    await page.setOfflineMode(true);
    await page.evaluate(() => localStorage.clear());
    await page.goto(BASE + `modulos/1G-M01-tesoros-en-el-ibera.html?subs=0&vel=${VEL}`, { waitUntil: 'load' });
    await page.evaluate(() => { window.__voces = []; });
    await page.waitForSelector('#acciones [data-boton="COMENZAR"]', { timeout: 60000 });
    await page.click('#acciones [data-boton="COMENZAR"]');
    return { hechas: await jugar(page, page.mainFrame(), nota) };
  });
  if (CORRER.includes('sitio')) await correr('dentro del sitio (marco) · 390×844', async (page, nota) => {
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await page.goto(BASE + 'index.html#/descubrir', { waitUntil: 'load' });
    await page.evaluate(() => { localStorage.setItem('educaplay-primaria-v2', JSON.stringify({ done: {}, col: [], me: 'garza' })); });   // ya eligió compañero
    await page.goto(BASE + 'index.html?v=1#/descubrir', { waitUntil: 'load' });   // carga de nuevo (sólo cambiar el # no relee lo guardado)
    await page.mouse.click(10, 10);   // el toque del chico en el sitio (como el de «Comenzar» o el del mapa)
    await page.evaluate(() => { location.hash = '#/descubrir/1/mddi/1g-01'; });
    const fr = await (await page.waitForSelector('.kmod-html iframe', { timeout: 60000 })).contentFrame();
    await fr.waitForFunction(() => typeof S !== 'undefined' && S.id === 'P1-01', { timeout: 60000 });
    const usa = await fr.evaluate(() => !!Repro.sitio() && Repro.el() === window.parent.EducaVoz.el);
    if (!usa) throw new Error('el juego no usa el reproductor del sitio');
    nota('el marco usa el reproductor del sitio');
    // el cuento de P1-01 tiene que sonar entero sin ningún toque dentro del marco
    await fr.waitForFunction(() => S.id === 'P1-01' && document.querySelector('#acciones [data-boton="CONTINUAR"]') && !Voz.hablando && !(Voz.n > 0), { timeout: 120000, polling: 100 });
    nota('cuento de P1-01 completo');
    return {};
  });
  fs.writeFileSync(path.join(OUT, 'resultado.json'), JSON.stringify(resumen, null, 1));
  await browser.close(); srv.kill();
  console.log(fallas ? `${fallas} recorridos con problemas` : 'Todas las voces terminaron antes de la siguiente; ninguna se cortó.');
  process.exit(fallas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
