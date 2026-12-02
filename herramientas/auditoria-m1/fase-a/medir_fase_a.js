// Fase A · «después»: recorre el sitio como un chico (primera visita) hasta poder jugar la actividad 1,
// cuenta toques y segundos, mide los botones en píxeles reales y recorre las 18 pantallas del juego
// en escritorio (1280×720) y en un celular apaisado (844×390), buscando errores de JavaScript.
//   python3 -m http.server 8791   (desde la raíz del sitio)
//   NODE_PATH=<carpeta con puppeteer-core> node herramientas/auditoria-m1/fase-a/medir_fase_a.js
// Variables: MEDIR_BASE (http://localhost:8791/), MEDIR_OUT (carpeta de salida; por defecto fase-a/despues).
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const BASE = process.env.MEDIR_BASE || 'http://localhost:8791/';
const OUT = process.env.MEDIR_OUT || path.join(__dirname, 'despues');
fs.mkdirSync(OUT, { recursive: true });
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dormir = ms => new Promise(r => setTimeout(r, ms));
const log = []; let t0 = 0;
const nota = s => { const l = `[${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`; console.log(l); log.push(l); };

// mide todos los botones visibles del juego (y del sitio) en px reales
const medirBotones = () => {
  const fr = document.querySelector('iframe'); const docs = [document];
  if (fr && fr.contentDocument) docs.push(fr.contentDocument);
  const out = [];
  docs.forEach(d => d.querySelectorAll('#controles .b, #acciones .b, .velo-pausa .b').forEach(b => {
    const r = b.getBoundingClientRect(); if (!r.width || b.offsetParent === null && getComputedStyle(b).position !== 'fixed') return;
    const cs = getComputedStyle(b); if (cs.visibility === 'hidden' || cs.display === 'none') return;
    out.push({ que: b.getAttribute('aria-label'), w: Math.round(b.offsetWidth), h: Math.round(b.offsetHeight), dormido: b.classList.contains('dormido') });
  }));
  return out;
};

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new',
    args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const res = { errores: [] };

  /* ---------- 1. Del sitio a jugar, primera visita (tablet apaisada 1024×768, como la medición «antes») ---------- */
  {
    const page = await browser.newPage();
    page.on('pageerror', e => res.errores.push('recorrido: ' + e.message));
    await page.setViewport({ width: 1024, height: 768, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    let bytes = 0, pedidos = 0;
    const cdp = await page.target().createCDPSession(); await cdp.send('Network.enable');
    cdp.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; pedidos++; });
    const toques = [];
    const toque = async (frame, sel, que) => { await frame.waitForSelector(sel, { visible: true, timeout: 90000 }); await frame.click(sel); toques.push(que); nota(`TOQUE ${toques.length}: ${que}`); };
    const foto = n => page.screenshot({ path: path.join(OUT, n + '.png') });
    t0 = Date.now();
    await page.goto(BASE + 'index.html#/', { waitUntil: 'networkidle2' });
    nota('bienvenida cargada'); await dormir(800); await foto('01-bienvenida');
    await toque(page, '.intro-go', 'Comenzar (bienvenida)'); await dormir(900);
    await toque(page, '.door.descubrir', 'Descubrir'); await dormir(900); await foto('02-quien-sos');
    await toque(page, '.comp', 'Elegir compañero');
    await page.waitForSelector('.gcard', { timeout: 15000 }); nota('llega «Elegí tu grado»'); await dormir(600);
    await toque(page, '.gcard.g1', '1.er grado'); await dormir(1200); await foto('03-mapa');
    await toque(page, 'g.node.actual', 'Lugar del mapa (abre el juego)');
    await page.waitForSelector('iframe'); const fr = await (await page.$('iframe')).contentFrame();
    await fr.waitForFunction(() => typeof S !== 'undefined' && S.id === 'P1-01', { timeout: 30000 });
    const tCuento = Date.now(); nota('empieza el cuento (sin portada)');
    await dormir(4000); await foto('04-cuento-kapi');
    await dormir(5000); await foto('05-cuento-tatarendy');
    await fr.waitForFunction(() => S.id === 'P1-03', { timeout: 60000, polling: 200 });
    res.cuento = (Date.now() - tCuento) / 1000; nota('P1-03: entra la actividad');
    await fr.waitForFunction(() => Inact.lista != null, { timeout: 60000, polling: 200 });
    res.total = (Date.now() - t0) / 1000; res.toques = toques; res.bytesHastaJugar = bytes; res.pedidosHastaJugar = pedidos;
    nota('P1-03: se puede jugar'); await foto('06-p1-03-jugando');
    res.botonesTablet = await page.evaluate(medirBotones);

    // A1 completa: faltan, sobran, justo (la devolución nueva no cambia en la fase A)
    const zona = id => fr.evaluate(id => document.querySelector(`.zona[data-id="${id}"]`).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })), id);
    const listo = () => fr.evaluate(() => document.querySelector('#acciones [data-boton="LISTO"]').click());
    const listoDespierto = () => fr.waitForFunction(() => { const b = document.querySelector('#acciones [data-boton="LISTO"]'); return b && !b.disabled && b.style.display !== 'none'; }, { timeout: 30000 });
    for (const z of ['tr', 'tr', 'h1']) { await zona(z); await dormir(300); }
    await dormir(1500); await foto('07-a1-tres-frutos');
    await listoDespierto(); await listo(); await dormir(900); await foto('08-a1-faltan-kapi-alienta');
    await listoDespierto();
    for (const z of ['a1', 'a1', 'pj', 'a2', 'a2', 'h2', 'h2']) { await zona(z); await dormir(250); }
    await dormir(600); await listo(); await dormir(1200); await foto('09-a1-sobran');
    await listoDespierto();
    for (let i = 0; i < 3; i++) { await fr.evaluate(() => { const f = [...document.querySelectorAll('.fruto.enCanasta')].find(f => f.style.opacity !== '0'); f.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }); await dormir(900); }
    await listo(); await dormir(1500); await foto('10-a1-justo');
    await fr.waitForFunction(() => S.id === 'P2-01', { timeout: 60000, polling: 200 }); nota('entra la actividad 2');
    await fr.click('#btnPausa'); await dormir(700); await foto('11-pausa');
    res.botonesPausaTablet = await page.evaluate(medirBotones);
    await page.close();
  }

  /* ---------- 2. Las 18 pantallas, en escritorio y en celular apaisado ---------- */
  const PANT = ['portada', 'P1-01', 'P1-03', 'P2-01', 'P2-02', 'P2-03', 'P2-04', 'P3-01', 'P3-02', 'P4-01', 'P4-02', 'P4-03', 'P4-04', 'P5-01', 'P5-02', 'fin'];
  res.pantallas = {};
  for (const [W, H, eti] of [[1280, 720, 'escritorio'], [844, 390, 'celular']]) {
    for (const id of PANT) {
      const page = await browser.newPage(); const errs = [];
      page.on('pageerror', e => errs.push(e.message));
      await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      await page.goto(BASE + `modulos/1G-M01-tesoros-en-el-ibera.html?p=${id}&prueba&subs=0`, { waitUntil: 'networkidle2' });
      await dormir(2600);
      // tocar lo que haya para tocar (zonas, frutos, pichones, tarjetas, números) para ver que nada se rompa
      await page.evaluate(() => {
        const tocar = el => { el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); el.dispatchEvent(new MouseEvent('click', { bubbles: true })); };
        [...document.querySelectorAll('#escena .zona, #escena .fruto, #escena .pichon.toca, #escena .tarjeta, #escena .num, #escena [role=button]')].slice(0, 3).forEach(tocar);
      });
      await dormir(1500);
      const botones = await page.evaluate(medirBotones);
      const escena = await page.evaluate(() => { const r = document.querySelector('#stage').getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), escala: +(r.width / 1280).toFixed(3) }; });
      await page.screenshot({ path: path.join(OUT, `p-${eti}-${id}.png`) });
      // la acción de la pantalla (si hay) lleva a la siguiente
      let siguiente = null;
      const hay = await page.evaluate(() => { const b = document.querySelector('#acciones .b:not(.dormido)'); if (b && b.dataset.boton !== 'REINICIAR' && b.dataset.boton !== 'CASA') { b.click(); return b.dataset.boton; } return null; });
      if (hay) { await dormir(2500); siguiente = await page.evaluate(() => S.id); }
      res.pantallas[`${eti} ${id}`] = { errores: errs, botones, escena, accion: hay, despues: siguiente };
      errs.forEach(e => res.errores.push(`${eti} ${id}: ${e}`));
      await page.close();
    }
  }
  // botones más chicos que se ven en el celular apaisado
  const todos = Object.entries(res.pantallas).filter(([k]) => k.startsWith('celular')).flatMap(([, v]) => v.botones);
  res.botonMinimoCelular = todos.reduce((m, b) => Math.min(m, b.w, b.h), 999);
  res.log = log;
  fs.writeFileSync(path.join(OUT, 'medidas.json'), JSON.stringify(res, null, 1));
  console.log('toques', res.toques.length, 'total', res.total, 's · cuento', res.cuento, 's · botón mínimo en celular', res.botonMinimoCelular, 'px · errores', res.errores.length);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
