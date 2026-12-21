// Item 243: censo de quién habla en cada pantalla y con qué dibujo. Chromium headless con --mute-audio (nada suena).
//   NODE_PATH=<puppeteer-core> node herramientas/animacion-243/censo.js <salida> <juego> [pantallas…]   (sin pantallas: partida completa con el guion de herramientas/modulos-nivel-1/partidas)
// Por cada (pantalla, quien) guarda un recorte del que habla y anota la marca, las imágenes y las animaciones que corren.
const puppeteer = require('puppeteer-core');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '..', '..');
const [SALIDA, J, ...PS] = process.argv.slice(2);
const PUERTO = 8950 + Math.floor(Math.random() * 40), BASE = `http://127.0.0.1:${PUERTO}/`;
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dormir = ms => new Promise(r => setTimeout(r, ms));
const RATE = +(process.env.RATE || 3), SEG = +(process.env.SEGUNDOS || 25);
const JUEGOS = { '1g-m01': '1G-M01-tesoros-en-el-ibera', '1g-m02': '1G-M02-una-pista-una-aventura', '1g-m03': '1G-M03-en-el-camalotal', '2g-m01': '2G-M01-cuidado-con-el-tronco-que-respira', '2g-m02': '2G-M02-mision-en-las-alturas', '2g-m03': '2G-M03-adivina-adivinador' };
function instrumentar(RATE) {
  window.__qh = { suena: null, desde: 0, porUrl: {}, pend: null };
  const Q = window.__qh, ahora = () => performance.now();
  const empieza = q => { Q.suena = q; Q.desde = ahora(); }, termina = () => { Q.suena = null; };
  const P = HTMLMediaElement.prototype, play = P.play;
  P.play = function () {
    if (!(this instanceof HTMLVideoElement) && !this.__qh) { this.__qh = true;
      this.addEventListener('play', () => { this.playbackRate = RATE; });
      this.addEventListener('playing', () => { const src = this.currentSrc || this.src || ''; if (src.startsWith('data:audio/wav')) return; empieza(Q.pend || '?'); });
      ['pause', 'ended', 'emptied', 'error'].forEach(ev => this.addEventListener(ev, termina)); }
    return play.apply(this, arguments);
  };
  const BA = (window.BaseAudioContext || window.AudioContext).prototype, dec = BA.decodeAudioData;
  BA.decodeAudioData = function (ab, ok, mal) { return dec.call(this, ab, b => { if (b) b.__voz = true; ok && ok(b); }, e => { mal && mal(e); }); };
  const SP = AudioBufferSourceNode.prototype, start = SP.start, stop = SP.stop;
  SP.start = function () { if (this.buffer && this.buffer.__voz) { this.playbackRate.value = RATE; const q = Q.pend || '?'; this.addEventListener('ended', () => { if (Q.suena === q) termina(); }); setTimeout(() => empieza(q), 0); } return start.apply(this, arguments); };
  SP.stop = function () { if (this.buffer && this.buffer.__voz) termina(); return stop.apply(this, arguments); };
  addEventListener('DOMContentLoaded', () => {
    const rg = window.rutaGrabada;
    if (typeof rg === 'function') window.rutaGrabada = function (quien) { const g = rg.apply(this, arguments); if (g && g.src) Q.porUrl[g.src] = quien; return g; };
    const sg = window.sonarGrabada;
    if (typeof sg === 'function') window.sonarGrabada = function (url) { Q.pend = Q.porUrl[url] || '?'; return sg.apply(this, arguments); };
    const h0 = window.hablar;
    if (typeof h0 === 'function' && typeof VOZ === 'object') window.hablar = function (q) { Q.pend = q; return h0.apply(this, arguments); };
  });
  window.__mira = () => {
    const q = Q.suena; if (!q || q === 'narrador' || q === '?' || performance.now() - Q.desde < 200) return null;
    let e = [...document.querySelectorAll(`.pj.habla[data-tipo="${q}"]`)].find(x => x.getBoundingClientRect().width > 0) || document.querySelector(`[data-habla="${q}"]`) || document.querySelector('#ayuda.kapiHabla');
    let marcado = !!e;
    if (!e) e = [...document.querySelectorAll(`.pj[data-tipo="${q}"]`)].find(x => x.getBoundingClientRect().width > 0);
    if (!e) return { q, e: null };
    const r = e.getBoundingClientRect();
    const imgs = new Set();
    [e, ...e.querySelectorAll('*')].forEach(x => { const cs = getComputedStyle(x); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return;
      if (x.tagName === 'IMG' && x.getBoundingClientRect().width > 0) imgs.add('img:' + (x.getAttribute('src') || '').slice(-50) + '.' + x.className);
      for (const ps of ['', '::before', '::after']) { const b = getComputedStyle(x, ps || null).backgroundImage; if (b && b !== 'none' && !b.startsWith('linear') && !b.startsWith('radial')) imgs.add('bg' + ps + ':' + b.replace(/url\("data:[^"]{0,30}.*?"\)/g, 'url(data)').slice(-70) + '.' + (x.className.baseVal ?? x.className)); }
      if (x.tagName === 'svg' && x.parentElement && !x.closest('button')) imgs.add('svg.' + (x.className.baseVal || x.parentElement.className)); });
    let an = []; try { an = [...new Set(e.getAnimations({ subtree: true }).filter(a => a.playState === 'running').map(a => a.animationName || 'trans'))]; } catch (x) {}
    return { q, marcado, cls: (e.className.baseVal ?? e.className) + '#' + e.id, r: { x: r.left, y: r.top, w: r.width, h: r.height }, imgs: [...imgs].slice(0, 8), an };
  };
}
async function muestrear(page, vistos, etiqueta) {
  const m = await page.evaluate(() => window.__mira()).catch(() => null);
  if (!m) return;
  const k = m.q + '|' + (m.cls || 'no-esta') + '|' + (m.imgs || []).join(',');
  if (vistos[k]) { vistos[k].n++; return; }
  vistos[k] = { ...m, n: 1, donde: etiqueta() };
  if (m.r && m.r.w > 0) { const f = `${J}-${Object.keys(vistos).length}-${m.q}.png`;
    const c = { x: Math.max(0, m.r.x - 30), y: Math.max(0, m.r.y - 30), width: m.r.w + 60, height: m.r.h + 60 };
    c.width = Math.min(c.width, 1366 - c.x); c.height = Math.min(c.height, 768 - c.y);
    if (c.width > 5 && c.height > 5) await page.screenshot({ path: path.join(SALIDA, f), clip: c }).catch(() => {}); vistos[k].f = f; }
}
const decir = (v) => console.log(J, v.donde, v.q, v.marcado ? 'MARCA' : 'sin-marca', 'n=' + v.n, v.cls, v.f || '', '\n     ', (v.imgs || []).join('\n      '), '\n      anim:', (v.an || []).join(','));
(async () => {
  fs.mkdirSync(SALIDA, { recursive: true });
  const srv = spawn(process.execPath, [path.join(RAIZ, 'herramientas/auditoria-m1/fase-c/servidor.js'), String(PUERTO)], { env: { ...process.env, RAIZ }, stdio: 'ignore' });
  await dormir(800);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage(); await page.setViewport({ width: 1366, height: 768 });
  const url = BASE + 'modulos/' + JUEGOS[J] + '.html';
  const vistos = {}; let donde = '';
  if (PS.length) {
    await page.evaluateOnNewDocument(instrumentar, RATE);
    for (const p of PS) {
      donde = p;
      try { await page.goto(url + '?p=' + p, { waitUntil: 'load', timeout: 60000 }); } catch (e) { console.log(p, e.message); continue; }
      const t0 = Date.now();
      while (Date.now() - t0 < SEG * 1000) { await dormir(150); await muestrear(page, vistos, () => donde); }
    }
  } else {
    const M3 = J === '1g-m03' ? require(path.join(RAIZ, 'herramientas/probar_partida_1g_m03.js')) : null;
    const guion = require(path.join(RAIZ, 'herramientas/modulos-nivel-1/partidas/guion-' + J + '.js'));
    if (M3) await page.evaluateOnNewDocument(M3.instrumentar, RATE);
    await page.evaluateOnNewDocument(instrumentar, RATE);
    await page.goto(url, { waitUntil: 'load' }); await page.evaluate(() => localStorage.clear()); await page.goto(url, { waitUntil: 'load' });
    await dormir(1500); await page.mouse.click(4, 4);
    if (M3) await page.evaluate(M3.ayudas);
    else await page.evaluate(() => {
      const K = 5; window.__dichos = []; const d0 = window.decir;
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
    let vivo = true;
    const lazo = (async () => { while (vivo) { await dormir(140); await muestrear(page, vistos, () => donde); } })();
    for (const [n, fn] of guion.pasos) { donde = n.slice(0, 40);
      try { await page.evaluate(fn); } catch (e) { console.log('FALLA paso', n, e.message.split('\n')[0]); break; } }
    await dormir(6000); vivo = false; await lazo;
  }
  for (const v of Object.values(vistos)) decir(v);
  fs.writeFileSync(path.join(SALIDA, J + '.json'), JSON.stringify(Object.values(vistos), null, 1));
  await browser.close(); srv.kill();
})();
