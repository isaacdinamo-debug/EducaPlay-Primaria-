// F-01 y F-02 (auditoría 12/2026): el avance del chico no lo pisa el visor docente, lo guardado lleva versión
// y «Reiniciar» borra todo lo que guardó el sitio.
//   node herramientas/probar_avance.js
// Sirve el sitio como Pages (servidor_pages.js) en el puerto 8799. Sale con 1 si algo falla.
const puppeteer = require('puppeteer-core');
const path = require('path');
const levantar = require('./auditoria-proyecto-2026-12/medir/servidor_pages.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = 8799, BASE = `http://localhost:${PUERTO}/EducaPlay-Primaria-/`;
const CLAVE = 'educaplay_1G-M01_modulo', SITIO = 'educaplay-primaria-v2';
const dormir = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const ok = (cond, txt) => { console.log((cond ? 'ok   ' : 'FALLA') + ' ' + txt); if (!cond) fallas++; };

(async () => {
  const srv = await levantar(PUERTO);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio', '--disable-audio-output'] });
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage(); await page.setViewport({ width: 1366, height: 768 });
  const errores = []; page.on('pageerror', e => errores.push(e.message));
  await page.goto(BASE + 'index.html#/', { waitUntil: 'networkidle2' });
  const chico = { v: 2, pantalla: 'P2-01', hechas: [1], a1: [], a2: { sel: [] }, a3: { mazo: 1 } };
  await page.evaluate((c, k, s) => { localStorage.setItem(k, JSON.stringify(c)); localStorage.setItem(s, JSON.stringify({ me: 'garza', done: {} })); }, chico, CLAVE, SITIO);
  await page.reload({ waitUntil: 'networkidle2' });   // que el sitio lea el estado sembrado

  // F-01: completar las cinco actividades desde el visor de la guía docente
  for (let n = 1; n <= 5; n++) {
    await page.goto(BASE + `index.html#/proyectar/actividad/1g-01/${n}`, { waitUntil: 'networkidle2' });
    const fr = await (await page.waitForSelector('#visor iframe', { timeout: 30000 })).contentFrame();
    await fr.waitForFunction(() => typeof terminar === 'function' && typeof Estado !== 'undefined', { timeout: 30000 });
    await fr.evaluate(n => terminar(n), n);
    await dormir(300);
  }
  await page.goto(BASE + 'index.html#/descubrir/1', { waitUntil: 'networkidle2' }); await dormir(500);
  const r1 = await page.evaluate((k, s) => ({ chico: localStorage.getItem(k), visor: JSON.parse(localStorage.getItem(k + '_visor') || 'null'), sitio: JSON.parse(localStorage.getItem(s) || '{}') }), CLAVE, SITIO);
  ok(r1.chico === JSON.stringify(chico), 'el avance del chico sigue intacto después de usar el visor');
  ok(!(r1.sitio.done || {})['mddi-1g-01'], 'la aventura no quedó marcada como jugada en el mapa');
  ok(r1.visor && r1.visor.hechas.length === 5, 'el visor guardó su propio avance (clave _visor)');

  // F-02: un estado viejo, sin versión, se descarta sin error
  await page.evaluate(s => localStorage.setItem(s, JSON.stringify({ me: 'garza', done: {} })), SITIO); await page.reload({ waitUntil: 'networkidle2' });
  const viejo = JSON.stringify({ pantalla: 'P3-02', a3: 'x' });
  await page.evaluate((k, v) => localStorage.setItem(k, v), CLAVE, viejo);
  errores.length = 0;
  await page.goto(BASE + 'index.html#/descubrir/1/mddi/1g-01', { waitUntil: 'networkidle2' });
  const marco = await page.waitForSelector('.kmod-html iframe', { timeout: 30000 }).catch(async e => { console.error(await page.evaluate(() => location.hash + ' ' + document.querySelector('#app').innerHTML.slice(0, 300))); throw e; });
  const fr = await marco.contentFrame();
  await fr.waitForFunction(() => typeof Estado !== 'undefined' && typeof S !== 'undefined', { timeout: 30000 }); await dormir(1500);
  const r2 = await fr.evaluate(() => ({ pantalla: Estado.d.pantalla, a3: Estado.d.a3, s: S.id }));
  ok(!errores.length, 'el juego con un estado viejo arranca sin errores de JS' + (errores.length ? ': ' + errores.join(' | ') : ''));
  ok(r2.pantalla !== 'P3-02' && typeof r2.a3 === 'object', 'el estado viejo se descartó (arranca limpio, pantalla ' + r2.s + ')');

  // C-09: de punta a punta, jugar las 5 actividades dentro de Descubrir marca la aventura en el mapa (mensaje del
  // juego al sitio con el origen correcto)
  await page.evaluate(s => localStorage.setItem(s, JSON.stringify({ me: 'garza', done: {} })), SITIO); await page.reload({ waitUntil: 'networkidle2' });
  await page.goto(BASE + 'index.html#/descubrir/1/mddi/1g-01', { waitUntil: 'networkidle2' });
  const fr3 = await (await page.waitForSelector('.kmod-html iframe', { timeout: 30000 })).contentFrame();
  await fr3.waitForFunction(() => typeof terminar === 'function' && typeof Estado !== 'undefined', { timeout: 30000 });
  for (let n = 1; n <= 5; n++) await fr3.evaluate(n => terminar(n), n);
  await dormir(800);
  const marcada = await page.evaluate(() => !!(state.done || {})['mddi-1g-01']);
  ok(marcada, 'jugar las 5 actividades dentro de Descubrir marca la aventura en el mapa');

  // F-02: «Reiniciar» en #/equipo borra todas las claves educaplay*
  await page.goto(BASE + 'index.html#/equipo', { waitUntil: 'networkidle2' });
  await page.evaluate(() => { localStorage.setItem('educaplay_1G-M01_subs', '1'); }); await dormir(1500);   // que termine la transición de pantalla
  await (await page.waitForSelector('[data-act="reiniciar"]', { visible: true })).click(); await dormir(500);
  const n = await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('educaplay')).length);
  ok(n === 0, `después de «Reiniciar» quedan ${n} claves educaplay*` + (n ? ": " + await page.evaluate(() => Object.keys(localStorage).join(", ")) : ""));

  await browser.close(); srv.close();
  console.log(fallas ? `${fallas} falla(s)` : 'Avance: visor separado del chico, versión y reinicio completo verificados.');
  process.exitCode = fallas ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
