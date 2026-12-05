// D-06 (auditoría 12/2026): la actividad 1 y la 3 se completan sólo con Tab, Enter y Espacio (sin mouse ni toques).
// El estado del juego se lee para decidir a qué pieza ir, pero toda acción es una tecla.
//   node herramientas/probar_teclado.js
const puppeteer = require('puppeteer-core');
const levantar = require('./auditoria-proyecto-2026-12/medir/servidor_pages.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = 8794, BASE = `http://localhost:${PUERTO}/EducaPlay-Primaria-/modulos/1G-M01-tesoros-en-el-ibera.html?prueba&p=`;
const dormir = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FALLA') + ' ' + t); if (!c) fallas++; };

(async () => {
  const srv = await levantar(PUERTO);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--disable-audio-output', '--autoplay-policy=no-user-gesture-required'] });
  const abrir = async p => { const page = await browser.newPage(); await page.setViewport({ width: 1366, height: 768 }); const err = []; page.on('pageerror', e => err.push(e.message));
    await page.goto(BASE + p, { waitUntil: 'networkidle2' }); await page.waitForFunction(p => typeof S !== 'undefined' && S.id === p, { timeout: 30000 }, p); return { page, err }; };
  // Tab hasta que el foco cumpla la condición (o Shift+Tab si se pasa), y la tecla pedida
  const ir = async (page, cond, arg, tecla = 'Enter') => {
    for (let i = 0; i < 80; i++) { if (await page.evaluate(cond, arg)) { await page.keyboard.press(tecla); return true; } await page.keyboard.press('Tab'); await dormir(30); }
    return false; };
  const esperaBoton = (page, q) => page.waitForFunction(q => { const b = document.querySelector(`#acciones [data-boton="${q}"]`); return b && !b.disabled && b.style.display !== 'none' && !Voz.hablando; }, { timeout: 60000, polling: 100 }, q);
  const boton = async (page, q) => { await esperaBoton(page, q); return ir(page, q => document.activeElement && document.activeElement.dataset && document.activeElement.dataset.boton === q, q); };

  // ---- Actividad 1: siete frutos a la canasta y LISTO ----
  { const { page, err } = await abrir('P1-03');
    await boton(page, 'LISTO').catch(() => {});   // la primera vez aparece la presentación de la barra
    await page.waitForFunction(() => document.querySelectorAll('.zona').length && !Voz.hablando, { timeout: 60000 });
    for (let n = 0; n < 40; n++) {
      const enCesta = await page.evaluate(() => document.querySelectorAll('.fruto.enCanasta').length); if (enCesta >= 7) break;
      // una zona que todavía tenga frutos: Enter (o Espacio, alternando)
      await ir(page, () => { const z = document.activeElement; return z && z.classList.contains('zona') && !z.classList.contains('revisada') && z.quedan > 0; }, null, n % 2 ? ' ' : 'Enter');
      await dormir(350);
    }
    await boton(page, 'LISTO');
    await page.waitForFunction(() => Estado.d.hechas.includes(1), { timeout: 60000, polling: 200 }).catch(() => {});
    const r = await page.evaluate(() => ({ hechas: Estado.d.hechas.slice(), s: S.id, tab: document.querySelectorAll('#escena [tabindex="0"]').length }));
    ok(r.hechas.includes(1) && !err.length, `actividad 1 con teclado: hechas ${r.hechas.join(',') || '—'}, pantalla ${r.s}, errores ${err.length}`);
    await page.close(); }

  // ---- Actividad 3: las tarjetas con la misma cantidad, en los dos mazos ----
  { const { page, err } = await abrir('P3-02');
    for (const elegir of [[0, 2, 3], [1, 2, 3]]) {
      await page.waitForFunction(() => document.querySelectorAll('.tarjeta:not(.suelta)').length >= 4 && !Voz.hablando && !document.querySelector('.tarjeta.sel'), { timeout: 60000, polling: 100 });
      await dormir(400);
      for (const i of elegir) await ir(page, i => { const t = [...document.querySelectorAll('.tarjeta:not(.suelta)')]; return document.activeElement === t[i]; }, i, i % 2 ? ' ' : 'Enter');
      const pres = await page.evaluate(() => [...document.querySelectorAll('.tarjeta[aria-pressed="true"]')].length);
      ok(pres === elegir.length, `aria-pressed marca las ${elegir.length} tarjetas elegidas (${pres})`);
      await boton(page, 'LISTO'); await dormir(1500);
    }
    await page.waitForFunction(() => Estado.d.hechas.includes(3), { timeout: 90000, polling: 200 }).catch(() => {});
    const r = await page.evaluate(() => ({ hechas: Estado.d.hechas.slice(), s: S.id }));
    ok(r.hechas.includes(3) && !err.length, `actividad 3 con teclado: hechas ${r.hechas.join(',') || '—'}, pantalla ${r.s}, errores ${err.length}`);
    await page.close(); }

  await browser.close(); srv.close();
  console.log(fallas ? `${fallas} falla(s)` : 'Teclado: actividades 1 y 3 completas sólo con Tab, Enter y Espacio.');
  process.exitCode = fallas ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
