// Item 243 (prueba de animación del habla): graba, cuadro a cuadro, la escena mientras habla un personaje, para la lámina.
// Chromium headless con --mute-audio: nada suena por los parlantes. Las voces se reproducen a velocidad normal (×1) sólo para
// que el juego avance y la animación corra igual que en un chico; los cuadros quedan con su tiempo desde que empezó la voz.
//   NODE_PATH=<puppeteer-core> node herramientas/animacion-243/capturar.js <raíz del sitio> <salida> <juego.html> <pantalla> <quien> <ancho>x<alto>
// Guarda en <salida>: c000.jpg… (recorte alrededor del personaje), cuadros.json (tiempos, recorte, ruta de la voz) y voz.mp3
// si la grabación viene embebida (data:). Levanta su propio servidor (herramientas/auditoria-m1/fase-c/servidor.js).
const puppeteer = require('puppeteer-core');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const [RAIZ, SALIDA, HTML, PANT, QUIEN, VISTA] = process.argv.slice(2);
const [W, H] = VISTA.split('x').map(Number);
const PUERTO = 8800 + Math.floor(Math.random() * 150), BASE = `http://127.0.0.1:${PUERTO}/`;
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
/* SEL=<selector css>: para 1G-M03 (Web Audio), habla mientras exista ese selector (la marca data-habla). MAXMS: tope de la grabación. */
const SEL = process.env.SEL || '', MAXMS = +(process.env.MAXMS || 15000);
const dormir = ms => new Promise(r => setTimeout(r, ms));
const SERVIDOR = path.join(__dirname, '..', 'auditoria-m1', 'fase-c', 'servidor.js');

function instrumentar() {
  window.__cap = { suena: null, desde: 0, src: null, porUrl: {}, pend: null, log: [] };
  const C = window.__cap;
  const P = HTMLMediaElement.prototype, play = P.play;
  P.play = function () {
    if (!(this instanceof HTMLVideoElement) && !this.__cap) {
      this.__cap = true;
      this.addEventListener('playing', () => { const s = this.currentSrc || this.src || ''; if (s.startsWith('data:audio/wav')) return; C.suena = C.pend || '?'; C.desde = performance.now(); C.src = C.urlPend || s; C.log.push({ q: C.suena, src: C.src, t: C.desde, dur: this.duration }); });
      ['pause', 'ended', 'emptied', 'error'].forEach(ev => this.addEventListener(ev, () => { if (C.suena) { const u = C.log[C.log.length - 1]; if (u && !u.fin) u.fin = performance.now(); } C.suena = null; }));
    }
    return play.apply(this, arguments);
  };
  addEventListener('DOMContentLoaded', () => {
    const rg = window.rutaGrabada;
    if (typeof rg === 'function') window.rutaGrabada = function (quien) { const g = rg.apply(this, arguments); if (g && g.src) C.porUrl[g.src] = quien; return g; };
    const sg = window.sonarGrabada;
    if (typeof sg === 'function') window.sonarGrabada = function (url) { C.pend = C.porUrl[url] || '?'; C.urlPend = url; return sg.apply(this, arguments); };
  });
}

(async () => {
  fs.mkdirSync(SALIDA, { recursive: true });
  const srv = spawn(process.execPath, [SERVIDOR, String(PUERTO)], { env: { ...process.env, RAIZ }, stdio: 'ignore' });
  await dormir(800);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, hasTouch: W < 700, isMobile: W < 700 });
  await page.evaluateOnNewDocument(instrumentar);
  await page.goto(BASE + 'modulos/' + HTML + '?p=' + PANT, { waitUntil: 'load', timeout: 60000 });
  const t0 = Date.now();
  let info = null, clic = false; const CLIC = process.env.CLIC || '';
  while (Date.now() - t0 < 60000) {
    info = SEL ? await page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0); if (!e) return null;
      window.__cap.desde = performance.now(); const r = e.getBoundingClientRect(); return { src: null, x: r.left, y: r.top, w: r.width, h: r.height }; }, SEL).catch(() => null)
    : await page.evaluate(q => { const C = window.__cap; if (C.suena !== q) return null;
      const e = [...document.querySelectorAll(`.pj[data-tipo="${q}"]`)].find(x => x.getBoundingClientRect().width > 0); if (!e) return null;
      const r = e.getBoundingClientRect(); return { src: C.src, x: r.left, y: r.top, w: r.width, h: r.height }; }, QUIEN).catch(() => null);
    if (info) break;
    if (CLIC && !clic && Date.now() - t0 > 9000) clic = await page.evaluate(s => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, CLIC).catch(() => false);   /* CLIC=<selector>: a los 9 s toca ese botón (p. ej. ESCUCHAR a un personaje) */
    await dormir(40);
  }
  if (!info) { console.log('no habló', QUIEN, 'en', PANT); await browser.close(); srv.kill(); process.exit(1); }
  // recorte: el personaje con aire alrededor, dentro de la vista
  const pad = W < 700 ? 0 : 1;
  const cw = W < 700 ? W : Math.min(W, Math.round(Math.max(info.w * 2.6, 820)));
  const ch = Math.min(H, Math.round(Math.max(info.h * 1.9, 380)));
  const cx = W < 700 ? 0 : Math.max(0, Math.min(W - cw, Math.round(info.x + info.w / 2 - cw / 2)));
  const cy = Math.max(0, Math.min(H - ch, Math.round(info.y + info.h / 2 - ch * .55)));
  const clip = { x: cx, y: cy, width: cw, height: ch };
  const cuadros = []; let fin = null, n = 0;
  const T0 = await page.evaluate(() => window.__cap.desde);   // el reloj arranca con el primer tramo de su voz
  while (true) {
    const [t, sigue] = await page.evaluate((q, T0, sel) => [performance.now() - T0, sel ? !!document.querySelector(sel) : window.__cap.suena === q], QUIEN, T0, SEL);
    if (sigue) fin = null; else if (fin === null) fin = t;
    if (fin !== null && t - fin > (SEL ? 700 : 1300)) break;
    if (t > MAXMS) break;
    const f = `c${String(n++).padStart(3, '0')}.jpg`;
    await page.screenshot({ path: path.join(SALIDA, f), clip, type: 'jpeg', quality: 78 });
    cuadros.push([f, Math.round(t)]);
  }
  // los tramos de voz de ese personaje en ese lapso, con su comienzo y fin en el mismo reloj
  const tramos = (await page.evaluate(T0 => window.__cap.log.map(l => ({ ...l, t: l.t - T0, fin: l.fin ? l.fin - T0 : null })), T0))
    .filter(l => l.t >= -5 && l.t < (cuadros.length ? cuadros[cuadros.length - 1][1] : 0));
  tramos.forEach((l, i) => { if (l.src && l.src.startsWith('data:audio')) { const f = `voz${i}.mp3`; fs.writeFileSync(path.join(SALIDA, f), Buffer.from(l.src.split(',')[1], 'base64')); l.src = f; }
    l.t = Math.round(l.t); l.fin = l.fin && Math.round(l.fin); });
  fs.writeFileSync(path.join(SALIDA, 'cuadros.json'), JSON.stringify({ html: HTML, pantalla: PANT, quien: QUIEN, vista: VISTA, clip, tramos, cuadros }, null, 1));
  const voz = tramos.map(l => l.q + ' ' + l.t + '–' + l.fin).join(', ');
  const fin_ = cuadros.length;
  console.log(SALIDA, fin_, 'cuadros; tramos:', voz);
  await browser.close(); srv.kill();
})();
