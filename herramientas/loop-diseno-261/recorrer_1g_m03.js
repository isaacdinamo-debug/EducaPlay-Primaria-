// Loop de diseño (item 261), vuelta 2 · 1G-M03: juega el viaje entero con el guion de la partida y saca un cuadro cada
// PASO ms, para mirar cada pantalla a 1366×768, 390×844 y 844×390. Chromium headless con --mute-audio.
//   NODE_PATH=<puppeteer-core> PUERTO=<libre> node herramientas/loop-diseno-261/recorrer_1g_m03.js <salida> <ancho>x<alto> [paso ms] [?consulta]
const puppeteer = require('puppeteer-core');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const RAIZ = process.env.RAIZ_SITIO || path.join(__dirname, '..', '..');   // RAIZ_SITIO: otro árbol del sitio (el de antes)
const { instrumentar, ayudas, guion } = require('../probar_partida_1g_m03.js');
const [SALIDA, TAM, PASO = '2000', CONSULTA = ''] = process.argv.slice(2);
const [W, H] = TAM.split('x').map(Number);
const PUERTO = +(process.env.PUERTO || 8931), BASE = `http://127.0.0.1:${PUERTO}/`;
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dormir = ms => new Promise(r => setTimeout(r, ms));
// MEDIR=1: en vez de cuadros, en cada paso mide el texto visible menor a 16 px y los toques menores a 46 px (la función
// medir de herramientas/estetica-244/medir_lenguaje.js) y junta todo en <salida>/medidas.json
const MEDIR = !!process.env.MEDIR;
const medir = MEDIR ? eval('(' + fs.readFileSync(path.join(RAIZ, 'herramientas', 'estetica-244', 'medir_lenguaje.js'), 'utf8').match(/function medir\(\) \{[\s\S]*?\n\}/)[0] + ')') : null;
const medidas = {};
(async () => {
  fs.mkdirSync(SALIDA, { recursive: true });
  // si el puerto ya tiene un servidor (otro worker u otra corrida), no se sigue: se mediría la copia del otro
  if (await new Promise(r => { const c = require('net').connect(PUERTO, '127.0.0.1'); c.on('connect', () => { c.destroy(); r(true); }); c.on('error', () => r(false)); })) { console.error('el puerto ' + PUERTO + ' está ocupado: usar otro PUERTO'); process.exit(2); }
  const srv = spawn(process.execPath, [path.join(RAIZ, 'herramientas', 'auditoria-m1', 'fase-c', 'servidor.js'), String(PUERTO)], { env: { ...process.env, RAIZ }, stdio: 'ignore' });
  await dormir(700);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--disable-audio-output'] });
  const page = await browser.newPage(); const errs = [];
  page.on('pageerror', e => errs.push('página: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('consola: ' + m.text()); });
  await page.setViewport({ width: W, height: H, isMobile: W < 1000, hasTouch: W < 1000, deviceScaleFactor: 1 });
  await page.evaluateOnNewDocument(instrumentar, +(process.env.RATE || 2.5));
  const url = BASE + 'modulos/1G-M03-en-el-camalotal.html' + CONSULTA;
  await page.goto(url, { waitUntil: 'load' }); await page.evaluate(() => localStorage.clear()); await page.goto(url, { waitUntil: 'load' });
  await dormir(1500); await page.mouse.click(4, 4); await page.evaluate(ayudas);
  // bocas: cuándo se marca y se desmarca al que habla (HABLA.inicio y HABLA.fin), para compararlo con lo que dura cada grabación
  await page.evaluate(() => { window.__bocas = []; let cur = null; const ahora = () => performance.timeOrigin + performance.now();
    const hi = HABLA.inicio.bind(HABLA), hf = HABLA.fin.bind(HABLA);
    HABLA.inicio = q => { hi(q); const e = HABLA.marcados[0]; cur = { q, t0: ahora(), quien: HABLA.ap ? 'apertura' : e ? (e.id || e.className) : null }; };
    HABLA.fin = () => { if (cur) { cur.t1 = ahora(); window.__bocas.push(cur); cur = null; } hf(); }; });
  let fin = false, n = 0; const reg = [];
  const fotos = (async () => { while (!fin) { const t = Date.now();
    try { const est = await page.evaluate(() => ({ etapa: typeof E !== 'undefined' ? E.etapa : '', sub: (document.querySelector('#sub')?.textContent || '').slice(0, 70) }));
      if (MEDIR) { const m = await page.evaluate(medir); n++; for (const c of ['chico', 'toque', 'rojo', 'titulo']) for (const [k, v] of Object.entries(m[c])) { const id = c + ' · ' + k; (medidas[id] = medidas[id] || { texto: v, etapa: est.etapa, sub: est.sub, veces: 0 }).veces++; } }
      else { const f = String(n++).padStart(3, '0') + '.jpg'; await page.screenshot({ path: path.join(SALIDA, f), type: 'jpeg', quality: 72 }); reg.push(`${f}\t${est.etapa}\t${est.sub}`); } } catch (e) { }
    await dormir(Math.max(50, +PASO - (Date.now() - t))); } })();
  // DESDE y HASTA: sólo esos pasos del guion (con ?p=<etapa> en la consulta para empezar ahí)
  const DESDE = +(process.env.DESDE || 0), HASTA = +(process.env.HASTA || 99);
  for (const [nombre, fn] of guion.pasos.slice(DESDE, HASTA + 1)) { reg.push('# ' + nombre);
    try { await page.evaluate(fn); } catch (e) { reg.push('# FALLA ' + e.message.split('\n')[0]); break; } }
  await dormir(6000); fin = true; await fotos;
  try { const d = await page.evaluate(() => ({ bocas: window.__bocas, voces: window.__voces }));
    const R = +(process.env.RATE || 2.5), filas = d.voces.filter(v => v.fin).map(v => { const b = d.bocas.filter(b => Math.abs(b.t0 - v.ini) < 400).sort((x, y) => Math.abs(x.t0 - v.ini) - Math.abs(y.t0 - v.ini))[0];
      return { clave: v.clave, voz_ms: Math.round(v.dur * 1000), sono_ms: Math.round((v.fin - v.ini) * R), boca: b ? b.quien : undefined, boca_ms: b ? Math.round((b.t1 - b.t0) * R) : null, empieza_ms: b ? Math.round(b.t0 - v.ini) : null, termina_ms: b ? Math.round(b.t1 - v.fin) : null }; });
    fs.writeFileSync(path.join(SALIDA, 'bocas.json'), JSON.stringify(filas, null, 1)); } catch (e) { errs.push('bocas: ' + e.message); }
  if (MEDIR) fs.writeFileSync(path.join(SALIDA, 'medidas.json'), JSON.stringify(medidas, null, 1));
  fs.writeFileSync(path.join(SALIDA, 'registro.txt'), reg.concat(errs.map(e => '# ERROR ' + e)).join('\n'));
  await Promise.race([browser.close(), dormir(8000)]); try { browser.process()?.kill('SIGKILL'); } catch (e) { } srv.kill();
  console.log('listo', n, 'cuadros', errs.length, 'errores');
})();
