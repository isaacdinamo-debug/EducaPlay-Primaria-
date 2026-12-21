// Partida completa de un juego nuevo (como la prueba del 1G-M01): juega las 5 actividades de punta a punta con
// respuestas correctas e incorrectas, toca REPETIR / VER OTRO / AYUDA / VOZ donde los hay y anota cada frase dicha.
// Al final controla que se hayan dicho todas las devoluciones de error y de acierto que se esperaban.
//   python3 -m http.server 8791   (desde la raíz del sitio)
//   NODE_PATH=node_modules node herramientas/modulos-nivel-1/partidas/jugar.js <1g-m02|2g-m01|2g-m02> [WxH]
const puppeteer = require('puppeteer-core'), fs = require('fs'), path = require('path');
const BASE = process.env.MEDIR_BASE || 'http://localhost:8791/';
const JUEGOS = { '1g-m02': '1G-M02-una-pista-una-aventura', '2g-m01': '2G-M01-cuidado-con-el-tronco-que-respira', '2g-m02': '2G-M02-mision-en-las-alturas', '2g-m03': '2G-M03-adivina-adivinador' };
const j = process.argv[2], [W, H] = (process.argv[3] || '1366x768').split('x').map(Number);
const guion = require('./guion-' + j + '.js');
const OUT = path.join(__dirname, 'resultados'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); const errores = [];
  p.on('pageerror', e => errores.push(e.message));
  await p.setViewport({ width: W, height: H, isMobile: W < 1100, hasTouch: W < 1100 });
  // MEDIR_IMG=1 (9/12, peso): anota el tamaño mayor en que se ve cada imagen (en px del escenario, sin la escala de la pantalla)
  if (process.env.MEDIR_IMG) await p.evaluateOnNewDocument(() => {
    window.__imgs = {};
    const ver = () => { const s = (window.VISTA && VISTA.s) || 1;
      for (const el of document.querySelectorAll('#stage *, #stage')) {
        const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        const urls = []; if (el.tagName === 'IMG' && el.currentSrc) urls.push(el.currentSrc); else if (el.tagName === 'image') urls.push(el.href.baseVal);
        for (const m of (cs.backgroundImage || '').matchAll(/url\("?([^")]+)"?\)/g)) urls.push(m[1]);
        if (!urls.length) continue; const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
        for (let u of urls) { u = u.replace(/^.*?\/modulos\//, 'modulos/').replace(/^.*?\/(arte|materiales)\//, '$1/').split('?')[0];
          const a = window.__imgs[u] ||= { w: 0, h: 0, bs: cs.backgroundSize };
          a.w = Math.max(a.w, Math.round(r.width / s)); a.h = Math.max(a.h, Math.round(r.height / s)); } } };
    addEventListener('DOMContentLoaded', () => setInterval(ver, 200));
  });
  await p.goto(BASE + `modulos/${JUEGOS[j]}.html?prueba`, { waitUntil: 'load' });
  await p.evaluate(() => { localStorage.clear(); });
  await p.goto(BASE + `modulos/${JUEGOS[j]}.html?prueba`, { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 1200));
  // ayudas dentro de la página
  await p.evaluate(() => {
    window.__dichos = []; const d0 = window.decir;
    window.decir = function (q, t, o) { window.__dichos.push([typeof S !== 'undefined' ? S.id : '', q, String(t)]); return d0.apply(this, arguments); };
    window.T = {
      z: ms => new Promise(r => setTimeout(r, ms)),
      async hasta(fn, ms = 25000, que = '') { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const v = fn(); if (v) return v; } catch (e) { } await T.z(80); } throw new Error('no llegó: ' + (que || fn.toString().slice(0, 90)) + ' (en ' + S.id + ')'); },
      boton(txt) { return [...document.querySelectorAll('#escena button, #escena .accion, footer button.accion')].find(b => (b.dataset.boton === txt || b.getAttribute('aria-label') === txt) && !b.disabled && b.isConnected && getComputedStyle(b).visibility !== 'hidden'); },
      async tocar(txt, ms = 30000) { const b = await T.hasta(() => T.boton(txt), ms, 'botón ' + txt); await T.z(150); b.click(); await T.z(250); },
      async quieto(extra = 250) { await T.z(120); await T.hasta(() => !Voz.hablando && !(Voz.n > 0), 40000, 'que termine la voz'); await T.z(extra); },
      async pantalla(id, ms = 30000) { await T.hasta(() => S.id === id, ms, 'pantalla ' + id); await T.z(300); },
      ev(el, tipo) { el.dispatchEvent(new PointerEvent(tipo, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true })); },
      dijo(txt) { return window.__dichos.some(d => d[2].includes(txt)); },
      async seguir(id) { await T.pantalla(id); const b = await T.hasta(() => S.id !== id ? 'sigue' : T.boton('CONTINUAR'), 60000, 'CONTINUAR o pantalla siguiente'); if (b !== 'sigue') { await T.z(150); b.click(); await T.z(250); } }
    };
  });
  const pasos = [], t0 = Date.now();
  for (const [nombre, fn] of guion.pasos) {
    try { await p.evaluate(fn); pasos.push([nombre, 'ok']); }
    catch (e) { pasos.push([nombre, 'FALLA: ' + e.message]); await p.screenshot({ path: path.join(OUT, `${j}-${W}x${H}-falla.png`) }); break; }
  }
  const dichos = await p.evaluate(() => window.__dichos);
  if (process.env.MEDIR_IMG) fs.writeFileSync(path.join(OUT, `${j}-${W}x${H}-imagenes.json`), JSON.stringify(await p.evaluate(() => window.__imgs), null, 1));
  const faltan = guion.esperadas.filter(t => !dichos.some(d => d[2].includes(t)));
  const sinVoz = await p.evaluate(() => [...(window.__sinId || [])]);
  await p.screenshot({ path: path.join(OUT, `${j}-${W}x${H}-final.png`) });
  const res = { juego: j, tamaño: `${W}x${H}`, segundos: Math.round((Date.now() - t0) / 1000), pasos, frases: dichos.length, devolucionesEsperadas: guion.esperadas.length, faltan, sinGrabacion: sinVoz, errores: [...new Set(errores)] };
  fs.writeFileSync(path.join(OUT, `${j}-${W}x${H}.json`), JSON.stringify(res, null, 1));
  fs.writeFileSync(path.join(OUT, `${j}-${W}x${H}-frases.txt`), dichos.map(d => d.join(' · ')).join('\n'));
  const mal = pasos.filter(x => x[1] !== 'ok');
  console.log(`${j} ${W}x${H}: ${pasos.length - mal.length}/${guion.pasos.length} pasos, ${dichos.length} frases, devoluciones ${guion.esperadas.length - faltan.length}/${guion.esperadas.length}` + (mal.length ? ' · ' + mal.map(x => x.join(': ')).join(' | ') : '') + (faltan.length ? ' · faltan: ' + faltan.join(' / ') : '') + (res.errores.length ? ' · errores: ' + res.errores.join(' / ') : ''));
  if (mal.length || faltan.length || res.errores.length) process.exitCode = 1;
  // 10/12: con varias partidas a la vez la conexión con Chrome a veces queda abierta después de cerrar y node no termina
  // (pasaba con 2g-m02): se cierra con tope de 10 s y se termina explícitamente.
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 10000))]);
  try { b.process()?.kill('SIGKILL'); } catch (e) { }
  process.exit(process.exitCode || 0);
})();
