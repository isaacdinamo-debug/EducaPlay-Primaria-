// Revisión nocturna (16/12/2026, item 204): el sitio entero sin red, con el service worker de verdad.
//   1. Con red: se abre el sitio, se recorren el inicio, los mapas, las guías y Acompañar, y en la guía de cada uno
//      de los 6 módulos se toca «Dejar listo para usar sin internet» hasta que dice «Listo».
//   2. Se apaga el servidor y se vuelve a abrir todo: cada ruta del sitio y cada juego (portada y una pantalla de
//      actividad). Se anotan los pedidos que fallan, las imágenes rotas y los errores.
//   node herramientas/probar_sin_red_sitio.js
const puppeteer = require('puppeteer-core');
const levantar = require('./auditoria-proyecto-2026-12/medir/servidor_pages.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = +process.env.PUERTO || 8836, BASE = `http://localhost:${PUERTO}/EducaPlay-Primaria-/`;
const dormir = ms => new Promise(r => setTimeout(r, ms));
const MODULOS = { '1g-01': '1G-M01-tesoros-en-el-ibera', '1g-02': '1G-M02-una-pista-una-aventura', '1g-03': '1G-M03-en-el-camalotal',
  '2g-01': '2G-M01-cuidado-con-el-tronco-que-respira', '2g-02': '2G-M02-mision-en-las-alturas', '2g-03': '2G-M03-adivina-adivinador' };
const PANTALLA = { '1g-01': 'P3-01', '1g-02': 'P3-01', '1g-03': 'ranitas', '2g-01': 'P3-01', '2g-02': 'P3-01', '2g-03': 'P3-01' };
const RUTAS = ['#/', '#/inicio', '#/descubrir', '#/descubrir/1', '#/descubrir/2', '#/proyectar', '#/proyectar/guias',
  ...Object.keys(MODULOS).map(m => '#/proyectar/guias/' + m), '#/acompanar', '#/acompanar/estar-cerca', ...Object.keys(MODULOS).map(m => '#/acompanar/mddi/' + m), '#/acompanar/habitar'];
let fallas = 0;
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FALLA') + ' ' + t); if (!c) fallas++; };

(async () => {
  const srv = await levantar(PUERTO);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--disable-audio-output', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage(); await page.setViewport({ width: 1366, height: 768 });
  await page.evaluateOnNewDocument(() => { try { if (!localStorage.getItem('educaplay-primaria-v2')) localStorage.setItem('educaplay-primaria-v2', JSON.stringify({ me: 'garza' })); } catch (e) {} });
  // 1. con red
  await page.goto(BASE + 'index.html#/inicio', { waitUntil: 'networkidle2' });
  await page.evaluate(() => navigator.serviceWorker.ready); await page.reload({ waitUntil: 'networkidle2' });
  ok(await page.evaluate(() => !!navigator.serviceWorker.controller), 'el service worker controla la página');
  for (const r of RUTAS) { await page.goto(BASE + 'index.html' + r, { waitUntil: 'networkidle2' }); await dormir(300); }
  for (const m of Object.keys(MODULOS)) {
    await page.goto(BASE + 'index.html#/proyectar/guias/' + m, { waitUntil: 'networkidle2' });
    // la guía se vuelve a dibujar cuando llegan sus datos: se espera el botón y se lo toca recién entonces
    const hay = await page.waitForSelector('[data-act="sinInternet"]', { timeout: 20000 }).then(() => true, () => false);
    if (!hay) { ok(false, `${m}: no está el botón «Dejar listo para usar sin internet»`); continue; }
    await dormir(800); await page.evaluate(() => document.querySelector('[data-act="sinInternet"]').click());
    const listo = await page.waitForFunction(() => /^Listo/.test(document.querySelector('#sin-internet-estado')?.textContent || ''), { timeout: 240000, polling: 300 }).then(() => true, () => false);
    ok(listo, `${m}: la guía deja listo el módulo para usar sin internet (${await page.$eval('#sin-internet-estado', e => e.textContent)})`);
  }
  // los juegos se abren una vez con red, como cuando la docente los prueba
  for (const [m, f] of Object.entries(MODULOS)) { await page.goto(BASE + 'modulos/' + f + '.html', { waitUntil: 'networkidle2' }); await dormir(500); }
  await page.close();

  // 2. sin red: se apaga el servidor
  srv.closeAllConnections && srv.closeAllConnections(); await new Promise(r => srv.close(r));
  const revisar = async (url, nombre) => {
    const p = await browser.newPage(); await p.setViewport({ width: 1366, height: 768 });
    const mal = [], err = [];
    p.on('requestfailed', q => { const u = q.url(); if (!/ERR_ABORTED/.test(q.failure()?.errorText || '') && u.startsWith(BASE)) mal.push(u.replace(BASE, '') + ' ' + q.failure()?.errorText); });
    p.on('response', q => { if (q.status() >= 400 && q.url().startsWith(BASE)) mal.push(q.status() + ' ' + q.url().replace(BASE, '')); });
    p.on('pageerror', e => err.push(String(e.message).slice(0, 120)));
    await p.goto(url, { waitUntil: 'networkidle2', timeout: 30000 }).catch(e => err.push('goto: ' + e.message.slice(0, 80)));
    await dormir(2500);
    const est = await p.evaluate(() => ({ texto: document.body.innerText.trim().length, rotas: [...document.images].filter(i => i.complete && i.currentSrc && !i.naturalWidth).map(i => i.currentSrc.split('/').slice(-2).join('/')) })).catch(() => ({ texto: 0, rotas: [] }));
    ok(est.texto > 20 && !mal.length && !est.rotas.length && !err.length, `sin red · ${nombre}` + (mal.length ? ` · fallan: ${[...new Set(mal)].slice(0, 4).join(' | ')}` : '') + (est.rotas.length ? ` · imágenes rotas: ${est.rotas.slice(0, 4).join(', ')}` : '') + (err.length ? ` · errores: ${err.slice(0, 2).join(' | ')}` : '') + (est.texto <= 20 ? ' · la página quedó vacía' : ''));
    await p.close();
  };
  for (const r of RUTAS) await revisar(BASE + 'index.html' + r, r);
  for (const [m, f] of Object.entries(MODULOS)) {
    await revisar(BASE + 'modulos/' + f + '.html', f + ' (portada)');
    await revisar(BASE + 'modulos/' + f + '.html?prueba&p=' + PANTALLA[m], f + ' ' + PANTALLA[m]);
  }
  console.log(fallas ? `\n${fallas} con problemas` : '\nTodo el sitio anda sin red después de dejarlo listo.');
  await browser.close(); process.exitCode = fallas ? 1 : 0;
})().catch(e => { console.error(e); process.exitCode = 1; });
