// Auditoría A (14/12/2026, herramientas/auditoria-2026-12-14/A-uso.html): los arreglos que no son de diseño.
//   · 1G-M02, 2G-M01 y 2G-M02 se juegan con teclado: Tab llega a las piezas y Enter o Espacio las tocan.
//   · 2G-M01: el resaltado de la presentación de los botones (.resalta) se limpia.
//   · 1G-M02: Kapi sin «triste» en los datos y, al final, la AYUDA no pide un CONTINUAR que no está.
//   · Sitio: el compañero se ve en la barra entre 561 y 900 px, la flecha de volver tiene nombre (axe link-name)
//     y «Mapa» no suma una página al historial (atrás no vuelve a meter al chico en el juego).
//   node herramientas/probar_auditoria_a.js
const puppeteer = require('puppeteer-core'), fs = require('fs'), path = require('path');
const levantar = require('./auditoria-proyecto-2026-12/medir/servidor_pages.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = +process.env.PUERTO || 8796, RAIZ = `http://localhost:${PUERTO}/EducaPlay-Primaria-/`;
const JUEGOS = { '1g-m02': '1G-M02-una-pista-una-aventura', '2g-m01': '2G-M01-cuidado-con-el-tronco-que-respira', '2g-m02': '2G-M02-mision-en-las-alturas' };
const dormir = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FALLA') + ' ' + t); if (!c) fallas++; };

(async () => {
  const srv = await levantar(PUERTO);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--disable-audio-output', '--autoplay-policy=no-user-gesture-required'] });
  const abrirJuego = async (j, p, vista = { width: 1366, height: 768 }) => {
    const page = await browser.newPage(); await page.setViewport(vista); const err = []; page.on('pageerror', e => err.push(e.message));
    const url = RAIZ + `modulos/${JUEGOS[j]}.html?prueba&p=${p}`;
    await page.goto(url, { waitUntil: 'load' }); await page.evaluate(() => localStorage.clear());
    await page.goto(url, { waitUntil: 'networkidle2' });
    await page.waitForFunction(p => typeof S !== 'undefined' && S.id === p, { timeout: 30000 }, p);
    return { page, err }; };
  // Tab hasta que el foco cumpla la condición y la tecla pedida (como probar_teclado.js)
  const tabHasta = async (page, cond, arg, tecla = 'Enter') => {
    for (let i = 0; i < 90; i++) { if (await page.evaluate(cond, arg)) { await page.keyboard.press(tecla); return true; } await page.keyboard.press('Tab'); await dormir(25); }
    return false; };

  // ---- Teclado: 2G-M01 P2-02 (tarjetas y lugares del riel) ----
  { const { page, err } = await abrirJuego('2g-m01', 'P2-02');
    await page.waitForFunction(() => document.querySelectorAll('.carta').length >= 9 && !Voz.hablando, { timeout: 60000, polling: 100 });
    const n = await page.evaluate(() => [...document.querySelectorAll('#escena .carta, #escena .casillero')].filter(e => e.tabIndex === 0).length);
    ok(n >= 18, `2G-M01 P2-02: ${n} piezas (tarjetas y lugares) en el orden de Tab`);
    const t1 = await tabHasta(page, () => document.activeElement?.classList.contains('carta'));
    const elegida = await page.evaluate(() => ({ el: !!document.querySelector('.carta.elegida'), pres: document.querySelector('.carta.elegida')?.getAttribute('aria-pressed') }));
    ok(t1 && elegida.el && elegida.pres === 'true', `2G-M01: Enter en una tarjeta la elige (aria-pressed ${elegida.pres})`);
    const t2 = await tabHasta(page, () => document.activeElement?.classList.contains('casillero'), null, ' ');
    await dormir(200);
    const riel = await page.evaluate(() => Estado.d.a2.rail.filter(Boolean).length);
    ok(t2 && riel === 1, `2G-M01: Espacio en un lugar del riel pone la tarjeta (${riel} en el riel), errores ${err.length}`);
    await page.close(); }

  // ---- Teclado: 2G-M02 P1-01 (casilleros que suman 10) y P2-02 (alguaciles y carteles) ----
  { const { page, err } = await abrirJuego('2g-m02', 'P1-01');
    await page.waitForFunction(() => document.querySelectorAll('.celda').length && !Voz.hablando && !S.bloqueo, { timeout: 60000, polling: 100 });
    const n = await page.evaluate(() => [...document.querySelectorAll('#escena .celda')].filter(e => e.tabIndex === 0).length);
    const t = await tabHasta(page, () => document.activeElement?.classList.contains('celda'));
    const sel = await page.evaluate(() => !!document.querySelector('.celda.sel'));
    ok(n > 0 && t && sel, `2G-M02 P1-01: ${n} casilleros con Tab; Enter elige uno (${sel}), errores ${err.length}`);
    await page.close(); }
  { const { page, err } = await abrirJuego('2g-m02', 'P2-02');
    await page.waitForFunction(() => document.querySelectorAll('.cartel.cuelga').length && !Voz.hablando && !S.bloqueo, { timeout: 60000, polling: 100 });
    const nombres = await page.evaluate(() => [...document.querySelectorAll('.cartel.cuelga')].every(c => c.tabIndex === 0 && c.getAttribute('aria-label')));
    const t = await tabHasta(page, () => document.activeElement?.getAttribute('aria-label')?.startsWith('Alguacil'));
    const eleg = await page.evaluate(() => !!document.querySelector('.elegido'));
    const t2 = await tabHasta(page, () => document.activeElement?.classList.contains('cartel'));
    await page.waitForFunction(() => document.querySelector('.posado') || document.querySelector('.gira'), { timeout: 8000 }).catch(() => {});
    const movio = await page.evaluate(() => !!(document.querySelector('.posado') || document.querySelector('.gira') || Object.keys(Estado.d.a2?.col || {}).length));
    ok(nombres && t && eleg && t2 && movio, `2G-M02 P2-02: carteles con nombre y Tab; un alguacil y un cartel se eligen con Enter (${eleg}, ${movio}), errores ${err.length}`);
    await page.close(); }

  // ---- Teclado: 1G-M02 P1-03 (elementos del paisaje, que responden al pointerdown) ----
  { const { page, err } = await abrirJuego('1g-m02', 'P1-03');
    await page.waitForFunction(() => document.querySelectorAll('#escena [aria-label^="Elemento"]').length >= 4, { timeout: 60000, polling: 100 });
    await page.waitForFunction(() => !Voz.hablando, { timeout: 60000, polling: 100 }); await dormir(600);
    const n = await page.evaluate(() => [...document.querySelectorAll('#escena [aria-label^="Elemento"]')].filter(e => e.tabIndex === 0).length);
    const t = await tabHasta(page, () => document.activeElement?.getAttribute('aria-label')?.startsWith('Elemento'));
    await page.waitForFunction(() => document.querySelector('[data-a=elegir]'), { timeout: 8000 }).catch(() => {});
    const panel = await page.evaluate(() => !!document.querySelector('[data-a=elegir]'));
    ok(n >= 4 && t && panel, `1G-M02 P1-03: ${n} elementos con Tab; Enter abre la tarjeta con ELEGIR (${panel}), errores ${err.length}`);
    await page.close(); }

  // ---- 2G-M01: el resaltado de la presentación se limpia (y también al cambiar de pantalla) ----
  { const { page, err } = await abrirJuego('2g-m01', 'P1-03');
    const r = await page.evaluate(async () => {
      const pasos = presentarCabecera();   // perfil vacío: la presentación todavía no se vio
      for (const p of pasos) { if (typeof p === 'function') await p(); else p.slice(2).forEach(f => typeof f === 'function' && f()); }
      const queda = document.querySelectorAll('#controles .resalta').length;
      document.querySelector('#btnPausa').classList.add('resalta');
      await ir('P2-01', { cortar: true, sinVelo: true });
      return { pasos: pasos.length, queda, trasIr: document.querySelectorAll('.resalta').length };
    });
    ok(r.pasos === 5 && r.queda === 0 && r.trasIr === 0, `2G-M01: sin .resalta al terminar la presentación (${r.queda}) ni al cambiar de pantalla (${r.trasIr}), errores ${err.length}`);
    await page.close(); }

  // ---- 1G-M02: sin «triste» en los datos y la AYUDA del final no pide CONTINUAR ----
  { const src = fs.readFileSync(path.join(__dirname, '..', 'modulos', JUEGOS['1g-m02'] + '.html'), 'utf8');
    const tristes = (src.match(/expr:'triste'|emocion\(kapi,'tristeza'/g) || []).length;
    ok(tristes === 0, `1G-M02: ${tristes} expr:'triste' o tristeza de Kapi en los datos`);
    const { page, err } = await abrirJuego('1g-m02', 'fin');
    const dicho = await page.evaluate(async () => {
      const dichos = []; const d0 = window.decir; window.decir = function (q, t) { dichos.push(String(t)); return d0.apply(this, arguments); };
      await S.saludo; await pedirAyuda(); return { dichos, sub: document.querySelector('#sub').textContent };
    });
    ok(!dicho.dichos.some(t => /CONTINUAR/.test(t)) && !/CONTINUAR/.test(dicho.sub), `1G-M02 fin: la AYUDA dice «${dicho.dichos.join(' / ')}», sin CONTINUAR; errores ${err.length}`);
    await page.close(); }

  // ---- Sitio: compañero en la barra, nombre de la flecha de volver y «Mapa» sin apilar historial ----
  const axe = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
  for (const [w, h] of [[844, 390], [820, 1180], [700, 900]]) {
    const page = await browser.newPage(); await page.setViewport({ width: w, height: h, isMobile: true, hasTouch: true }); const err = []; page.on('pageerror', e => err.push(e.message));
    await page.goto(RAIZ + 'index.html', { waitUntil: 'load' });
    await page.evaluate(() => localStorage.setItem('educaplay-primaria-v2', JSON.stringify({ done: {}, col: {}, me: 'garza' })));
    for (const ruta of ['#/descubrir/1', '#/descubrir/2']) {
      await page.goto(RAIZ + 'index.html' + ruta, { waitUntil: 'load' }); await page.reload({ waitUntil: 'networkidle2' }); await dormir(600);   // recarga: el perfil se lee al abrir
      const r = await page.evaluate(() => { const c = document.querySelector('.kbar .kb-yo .comp-vivo')?.getBoundingClientRect(), a = document.querySelector('.kbar a.kb-btn');
        return { w: Math.round(c?.width || 0), h: Math.round(c?.height || 0), nombre: a?.getAttribute('aria-label') || '' }; });
      await page.evaluate(axe);
      const ln = await page.evaluate(async () => (await axe.run(document, { runOnly: ['link-name', 'button-name'] })).violations.reduce((n, v) => n + v.nodes.length, 0));
      ok(r.w > 20 && r.h > 20 && r.nombre && !ln, `${w}×${h} ${ruta}: compañero en la barra ${r.w}×${r.h}, flecha «${r.nombre}», axe link/button-name ${ln}, errores ${err.length}`);
    }
    await page.close();
  }
  { const page = await browser.newPage(); await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await page.goto(RAIZ + 'index.html#/descubrir', { waitUntil: 'load' });
    await page.evaluate(() => localStorage.setItem('educaplay-primaria-v2', JSON.stringify({ done: {}, col: {}, me: 'garza' })));
    await page.goto(RAIZ + 'index.html#/descubrir', { waitUntil: 'networkidle2' });
    await page.evaluate(() => { location.hash = '#/descubrir/1'; }); await dormir(700);
    await page.evaluate(() => { location.hash = '#/descubrir/1/mddi/1g-01'; }); await dormir(1500);
    const largo0 = await page.evaluate(() => history.length);
    await page.click('.kmod-html .kbar a.kb-btn'); await dormir(1000);
    const tras = await page.evaluate(() => ({ hash: location.hash, largo: history.length }));
    await page.goBack({ waitUntil: 'networkidle2' }).catch(() => {}); await dormir(800);
    const atras = await page.evaluate(() => location.hash);
    ok(tras.hash === '#/descubrir/1' && tras.largo === largo0 && !/mddi/.test(atras), `«Mapa» vuelve a ${tras.hash} sin sumar historial (${largo0}→${tras.largo}); atrás lleva a «${atras}», no al juego`);
    // Llegada directa al juego (sin pasar por el mapa): «Mapa» reemplaza la entrada
    await page.goto(RAIZ + 'index.html#/descubrir/2/mddi/2g-01', { waitUntil: 'networkidle2' }); await dormir(800);
    const l0 = await page.evaluate(() => history.length);
    await page.click('.kmod-html .kbar a.kb-btn'); await dormir(800);
    const r2 = await page.evaluate(() => ({ hash: location.hash, largo: history.length }));
    ok(r2.hash === '#/descubrir/2' && r2.largo === l0, `«Mapa» desde un juego abierto directo: ${r2.hash}, historial ${l0}→${r2.largo}`);
    await page.close(); }

  await browser.close(); srv.close();
  console.log(fallas ? `${fallas} falla(s)` : 'Auditoría A: arreglos no visuales verificados.');
  process.exit(fallas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
