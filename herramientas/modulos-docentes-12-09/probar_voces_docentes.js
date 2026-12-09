// Voces enteras en los juegos de los docentes del 9/12 (1G-M02, 2G-M01, 2G-M02), como probar_voces.js para 1G-M01:
// recorre cada pantalla del juego con la voz prendida (en silencio, a velocidad ×2.5) y, en cada una, registra cada
// voz que suena (playing/ended). Falla si una voz empieza antes de que termine la anterior, si una queda cortada o
// si una frase cae a la voz del dispositivo (speechSynthesis) porque no tiene grabación o no llegó.
// Redes: normal, 3G con el CPU 4 veces más lento, y sin red (después de una visita y de la precarga del módulo).
//   NODE_PATH=node_modules node herramientas/modulos-docentes-12-09/probar_voces_docentes.js [1g-m02|2g-m01|2g-m02…] [normal] [3g] [sinred]
// Levanta solo el servidor de prueba (herramientas/auditoria-m1/fase-c/servidor.js), igual que probar_voces.js.
const puppeteer = require('puppeteer-core');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '..', '..');
const PUERTO = 8798, BASE = `http://127.0.0.1:${PUERTO}/`;
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const JUEGOS = { '1g-m02': 'G1-M02-una-pista-una-aventura', '2g-m01': '2G-M01-cuidado-con-el-tronco-que-respira', '2g-m02': '2G-M02-mision-en-las-alturas' };
const args = process.argv.slice(2);
const juegos = args.filter(a => JUEGOS[a]); const JS = juegos.length ? juegos : Object.keys(JUEGOS);
const modos = args.filter(a => /^(normal|3g|sinred)$/.test(a)); const MODOS = modos.length ? modos : ['normal', '3g', 'sinred'];
const RATE = 2.5, MBIT = 1024 * 1024 / 8;
const dormir = ms => new Promise(r => setTimeout(r, ms));

function instrumentar(RATE) {
  window.__voces = []; window.__sinte = [];
  const nota = (el, ev) => { const src = el.currentSrc || el.src || ''; if (!src || /musica|sfx/i.test(src)) return; window.__voces.push({ t: performance.now(), ev, src: src.replace(/^.*\//, '') }); };
  const P = HTMLMediaElement.prototype, play = P.play;
  P.play = function () { if (!(this instanceof HTMLVideoElement) && !this.__inst) { this.__inst = true; ['playing', 'pause', 'ended', 'error'].forEach(ev => this.addEventListener(ev, () => nota(this, ev))); this.addEventListener('play', () => { this.playbackRate = RATE; }); } return play.apply(this, arguments); };
  if (window.speechSynthesis) { const sp = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = u => { window.__sinte.push(u.text); u.rate = 10; return sp(u); }; }
}
function analizar(ev) {
  const prob = []; let act = null;
  for (const e of ev.sort((a, b) => a.t - b.t)) {
    if (e.ev === 'playing') { if (act && act.src === e.src && !act.fin) continue; if (act && !act.fin && !act.pausa) prob.push(`se pisan: ${e.src} empezó antes de que terminara ${act.src}`); act = { src: e.src }; }
    else if (act && e.src === act.src) { if (e.ev === 'ended') act.fin = true; else if (e.ev === 'error') prob.push('error de audio ' + e.src); }
  }
  return prob;
}

(async () => {
  const srv = spawn(process.execPath, [path.join(RAIZ, 'herramientas', 'auditoria-m1', 'fase-c', 'servidor.js'), String(PUERTO)], { env: { ...process.env, RAIZ }, stdio: 'ignore' });
  await dormir(800);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  let fallas = 0;
  for (const k of JS) for (const modo of MODOS) {
    const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
    await page.setViewport({ width: 1366, height: 768 });
    await page.evaluateOnNewDocument(instrumentar, RATE);
    const url = id => BASE + `modulos/${JUEGOS[k]}.html${id ? '?p=' + id : ''}`;
    if (modo === 'sinred') {   // una visita con red: el juego registra el service worker y pide guardar el módulo
      await page.goto(url(), { waitUntil: 'networkidle2' });
      await page.evaluate(() => typeof precargarModulo === 'function' && precargarModulo());
      await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, { timeout: 30000 }).catch(() => {});
      await page.goto(url(), { waitUntil: 'networkidle2' }); await page.evaluate(() => typeof precargarModulo === 'function' && precargarModulo());
      await dormir(45000);   // la precarga de un módulo (8-10 MB) por la red local
      await page.setOfflineMode(true);
    }
    if (modo === '3g') { const c = await page.createCDPSession(); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await page.emulateNetworkConditions({ offline: false, download: 0.75 * MBIT, upload: 0.25 * MBIT, latency: 300 }); }
    await page.goto(url(), { waitUntil: 'domcontentloaded', timeout: 180000 }).catch(() => {});
    const ids = await page.evaluate(() => Object.keys(PANTALLAS)).catch(() => []);
    const res = { pantallas: 0, problemas: [], sintetizadas: [], voces: 0 };
    for (const id of ids) {
      await page.goto(url(id), { waitUntil: 'domcontentloaded', timeout: 180000 }).catch(e => res.problemas.push(id + ': no abrió (' + e.message.slice(0, 60) + ')'));
      await page.waitForFunction(() => typeof S !== 'undefined' && S.id, { timeout: 120000 }).catch(() => {});
      await page.evaluate(() => { try { audio(); } catch (e) {} });
      for (let paso = 0; paso < 3; paso++) {
        await page.waitForFunction(() => !Voz.hablando, { timeout: modo === '3g' ? 240000 : 120000, polling: 200 }).catch(() => res.problemas.push(id + ': la voz no terminó'));
        await dormir(1200);
        const siguio = await page.evaluate(() => { const b = [...document.querySelectorAll('#escena button')].find(b => /^(COMENZAR|CONTINUAR|ESCUCHAR)$/.test((b.dataset.boton || b.getAttribute('aria-label') || '').trim()) && !b.disabled); if (!b) return false; b.click(); return true; });
        if (!siguio) break;
        await dormir(800);
      }
      const r = await page.evaluate(() => ({ v: window.__voces, s: window.__sinte })).catch(() => ({ v: [], s: [] }));
      res.voces += r.v.filter(e => e.ev === 'ended').length;
      analizar(r.v).forEach(p => res.problemas.push(id + ': ' + p));
      r.s.forEach(t => res.sintetizadas.push(id + ': ' + t));
      res.pantallas++;
    }
    if (res.voces === 0) res.problemas.push('no sonó ninguna grabación');
    const mal = res.problemas.length + res.sintetizadas.length; fallas += mal;
    console.log(`${k} · ${modo}: ${res.pantallas} pantallas, ${res.voces} voces enteras, ${mal ? mal + ' problemas' : 'ninguna cortada ni con la voz del dispositivo'}`);
    [...res.problemas, ...res.sintetizadas.map(x => 'voz del dispositivo · ' + x)].slice(0, 30).forEach(x => console.log('   ' + x));
    await ctx.close();
  }
  await browser.close(); srv.kill();
  process.exitCode = fallas ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
