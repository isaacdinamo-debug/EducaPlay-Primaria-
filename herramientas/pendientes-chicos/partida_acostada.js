// Pendientes chicos (20/12/2026): juega la partida entera de un juego con el celular acostado (844×390) y, mientras
// juega, anota todo texto visible por debajo de 16 px de pantalla y saca un cuadro cada vez que cambia la pantalla o la
// consigna (para mirar que nada quedó pisado). Usa los guiones de herramientas/modulos-nivel-1/partidas/.
// Chromium headless con --mute-audio: nada suena por los parlantes.
//   NODE_PATH=<puppeteer-core> [PUERTO=…] [VISTA=844x390] node herramientas/pendientes-chicos/partida_acostada.js <juego> <raíz> <salida>
const puppeteer = require('puppeteer-core');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const [J, RAIZ, SALIDA] = process.argv.slice(2);
const PUERTO = +process.env.PUERTO || 8930 + Math.floor(Math.random() * 25), BASE = `http://127.0.0.1:${PUERTO}/`;
const [W, H] = (process.env.VISTA || '844x390').split('x').map(Number);
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const JUEGOS = { '1g-m02': '1G-M02-una-pista-una-aventura', '1g-m03': '1G-M03-en-el-camalotal', '2g-m01': '2G-M01-cuidado-con-el-tronco-que-respira', '2g-m02': '2G-M02-mision-en-las-alturas', '2g-m03': '2G-M03-adivina-adivinador' };
const dormir = ms => new Promise(r => setTimeout(r, ms));
const MEDIR = fs.readFileSync(path.join(__dirname, 'medir.js'), 'utf8').match(/function medir\(\) \{[\s\S]*?\n\}/)[0];
const m3 = J === '1g-m03' ? require('../probar_partida_1g_m03.js') : null;
const guion = m3 ? m3.guion : require('../modulos-nivel-1/partidas/guion-' + J + '.js');
function ayudasComunes() {   /* las mismas de partidas/jugar.js */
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
}
(async () => {
  fs.mkdirSync(SALIDA, { recursive: true });
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'auditoria-m1', 'fase-c', 'servidor.js'), String(PUERTO)], { env: { ...process.env, RAIZ }, stdio: 'ignore' });
  await dormir(800);
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--disable-audio-output', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); const errores = []; p.on('pageerror', e => errores.push(e.message));
  await p.setViewport({ width: W, height: H, isMobile: true, hasTouch: true, deviceScaleFactor: 1.5 });
  if (m3) await p.evaluateOnNewDocument(m3.instrumentar, 2.5);
  const url = BASE + `modulos/${JUEGOS[J]}.html` + (m3 ? '' : '?prueba');
  await p.goto(url, { waitUntil: 'load' }); await p.evaluate(() => localStorage.clear()); await p.goto(url, { waitUntil: 'load' }); await dormir(1300);
  await p.evaluate(m3 ? m3.ayudas : ayudasComunes);
  /* el medidor queda corriendo dentro de la página */
  await p.evaluate(src => { const medir = new Function(src + '; return medir;')(); window.__chico = {}; window.__visto = {}; window.__firma = '';
    setInterval(() => { try { const m = medir(), pant = (typeof S !== 'undefined' && S && S.id) || (typeof E !== 'undefined' && E && ('etapa' + E.etapa)) || '';
      /* cuenta sólo lo que se ve igual en dos medidas seguidas: un cartel que entra creciendo no es letra chica */
      for (const [k, t] of Object.entries(m.chico)) { const v = (window.__visto[k] ||= { pant, t, n: 0 }); if (++v.n === 2) window.__chico[k] = { pant, t, nuevo: true }; }
      window.__firma = pant + '|' + [...document.querySelectorAll('.consigna,.cartel,.titulo-act,.tituloAct')].map(e => e.textContent.trim().slice(0, 50)).join('|') + '|' + document.querySelectorAll('#escena>*').length; } catch (e) { } }, 700); }, MEDIR);
  let fin = false, n = 0, firma = '', ultima = 0;
  const mirar = (async () => { while (!fin) { await dormir(900);
    try { const r = await p.evaluate(() => { const nuevos = Object.entries(window.__chico).filter(([, v]) => v.nuevo).map(([k, v]) => { v.nuevo = false; return k; }); return { nuevos, firma: window.__firma }; });
      if ((r.nuevos.length || r.firma !== firma) && Date.now() - ultima > 1800) { firma = r.firma; ultima = Date.now(); n++;
        const nombre = `${J}-${String(n).padStart(3, '0')}${r.nuevos.length ? '-CHICO' : ''}.jpg`; await p.screenshot({ path: path.join(SALIDA, nombre), type: 'jpeg', quality: 72 });
        for (const k of r.nuevos) console.log('  <16 px', nombre, k); } } catch (e) { } } })();
  const pasos = [];
  for (const [nombre, fn] of guion.pasos) {
    try { await p.evaluate(fn); pasos.push([nombre, 'ok']); } catch (e) { pasos.push([nombre, 'FALLA: ' + e.message.slice(0, 200)]); break; }
  }
  await dormir(2500); fin = true; await mirar;
  const chico = await p.evaluate(() => window.__chico);
  fs.writeFileSync(path.join(SALIDA, J + '.json'), JSON.stringify({ juego: J, vista: `${W}x${H}`, pasos, errores: [...new Set(errores)], chico }, null, 1));
  const mal = pasos.filter(x => x[1] !== 'ok');
  console.log(`${J} ${W}x${H}: ${pasos.length - mal.length}/${guion.pasos.length} pasos · textos menores a 16 px: ${Object.keys(chico).length} · cuadros: ${n}` + (mal.length ? ' · ' + mal.map(x => x.join(': ')).join(' | ') : '') + (errores.length ? ' · errores: ' + [...new Set(errores)].join(' | ') : ''));
  await Promise.race([b.close(), dormir(10000)]); try { b.process()?.kill('SIGKILL'); } catch (e) { } srv.kill(); process.exit(mal.length ? 1 : 0);
})();
