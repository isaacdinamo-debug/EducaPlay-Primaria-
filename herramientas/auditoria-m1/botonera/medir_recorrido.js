// Auditoría M1 · botonera: recorre el sitio como un chico (primera visita),
// cuenta toques, cronometra esperas, mide botones y guarda capturas.
//   python3 -m http.server 8765   (desde la raíz del sitio)
//   NODE_PATH=<puppeteer-core> node herramientas/auditoria-m1/botonera/medir_recorrido.js
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const BASE = process.env.MEDIR_BASE || 'http://localhost:8765/';
const OUT = process.env.MEDIR_OUT || path.join(__dirname, 'capturas');   // MEDIR_OUT: otra carpeta, para no pisar las capturas de la auditoría
fs.mkdirSync(OUT, { recursive: true });
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const log = []; const t0 = { v: 0 };
const ahora = () => ((Date.now() - t0.v) / 1000).toFixed(1);
const nota = (s) => { const l = `[${ahora()} s] ${s}`; console.log(l); log.push(l); };
const dormir = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new',
    args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const res = {};

  /* ---------- 1. Recorrido completo en tablet apaisada (1024×768) ---------- */
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 1024, height: 768, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    let bytes = 0, pedidos = 0;
    const cdp = await page.target().createCDPSession(); await cdp.send('Network.enable');
    cdp.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; pedidos++; });
    const toques = [];
    const toque = async (frame, sel, que) => { await frame.waitForSelector(sel, { visible: true, timeout: 90000 }); await frame.click(sel); toques.push(que); nota(`TOQUE ${toques.length}: ${que}`); };
    const foto = async (n) => page.screenshot({ path: path.join(OUT, n + '.png') });
    t0.v = Date.now();
    await page.goto(BASE + 'index.html#/', { waitUntil: 'networkidle2' });
    nota('bienvenida cargada'); await dormir(800); await foto('01-bienvenida');
    await toque(page, '.intro-go', 'Comenzar (bienvenida)'); await dormir(900); await foto('02-inicio');
    await toque(page, '.door.descubrir', 'Descubrir'); await dormir(900); await foto('03-quien-sos');
    await toque(page, '.comp', 'Elegir compañero');
    await page.waitForSelector('.gcard', { timeout: 15000 }); nota('llega «Elegí tu grado»'); await dormir(600); await foto('04-grado');
    await toque(page, '.gcard.g1', '1.er grado'); await dormir(1200); await foto('05-mapa');
    await toque(page, 'g.node.actual', 'Lugar del mapa'); await dormir(900); await foto('06-pop');
    await toque(page, '#pop a.btn', 'Entrar');
    await page.waitForSelector('iframe'); const fh = await page.$('iframe'); const fr = await fh.contentFrame();
    await fr.waitForSelector('.accion', { visible: true }); nota('portada del juego lista'); await dormir(800); await foto('07-portada-juego');
    res.bytesHastaPortada = bytes; res.pedidosHastaPortada = pedidos;
    await toque(fr, '.accion', 'COMENZAR');
    const tComenzar = Date.now();
    await dormir(4000); await foto('08-p1-01-titulo');
    await fr.waitForFunction(() => [...document.querySelectorAll('.accion')].some(b => b.textContent.includes('CONTINUAR')), { timeout: 120000 });
    nota('P1-01: aparece CONTINUAR'); res.p101 = (Date.now() - tComenzar) / 1000;
    await foto('09-p1-01-continuar');
    await dormir(4000); // presentar CONTINUAR (primera vez)
    await toque(fr, '.accion', 'CONTINUAR (P1-01)'); const t2 = Date.now();
    await dormir(5000); await foto('10-p1-02');
    await fr.waitForFunction(() => [...document.querySelectorAll('.accion')].some(b => b.textContent.includes('CONTINUAR')), { timeout: 120000 });
    nota('P1-02: aparece CONTINUAR'); res.p102 = (Date.now() - t2) / 1000;
    await toque(fr, '.accion', 'CONTINUAR (P1-02)'); const t3 = Date.now();
    await fr.waitForSelector('.consigna'); await dormir(600); await foto('11-p1-03-consigna-atenua');
    await fr.waitForFunction(() => !document.querySelector('#escena').classList.contains('atenua'), { timeout: 60000 });
    nota('P1-03: termina la consigna (se puede tocar)'); res.p103consigna = (Date.now() - t3) / 1000;
    await dormir(1500); await foto('12-p1-03-presenta-barra');
    await fr.waitForFunction(() => Inact.lista != null, { timeout: 90000, polling: 200 });
    nota('P1-03: terminó la presentación de LISTO y de la barra'); res.p103todo = (Date.now() - t3) / 1000;
    res.desdeComenzar = (Date.now() - tComenzar) / 1000; res.total = (Date.now() - t0.v) / 1000; res.toques = toques;
    res.bytesHastaJugar = bytes; res.pedidosHastaJugar = pedidos;
    await foto('13-p1-03-jugando');

    // Retroalimentación: faltan / sobran / justo
    const zonas = ['tr', 'h1', 'a1', 'pj', 'a2', 'h2'];
    const tocaZona = async id => { await fr.evaluate(id => { const d = document.querySelector(`.zona[data-id="${id}"]`); d.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }, id); await dormir(250); };
    await tocaZona('tr'); await tocaZona('tr'); await tocaZona('h1'); await dormir(700); await foto('14-a1-tres-frutos');
    const listo = async () => fr.evaluate(() => [...document.querySelectorAll('.accion')].find(b => b.textContent.includes('LISTO')).click());
    let t = Date.now(); await listo(); await dormir(900); await foto('15-a1-faltan');
    await fr.waitForFunction(() => { const b = [...document.querySelectorAll('.accion')].find(b => b.textContent.includes('LISTO')); return b && !b.disabled; }, { timeout: 30000 });
    res.devolucionFaltan = (Date.now() - t) / 1000; nota('devolución «faltan» terminada');
    for (const z of ['a1', 'a1', 'pj', 'a2', 'a2', 'h2', 'h2']) await tocaZona(z);
    await dormir(700); t = Date.now(); await listo(); await dormir(1200); await foto('16-a1-sobran');
    await fr.waitForFunction(() => { const b = [...document.querySelectorAll('.accion')].find(b => b.textContent.includes('LISTO')); return b && !b.disabled; }, { timeout: 30000 });
    res.devolucionSobran = (Date.now() - t) / 1000; nota('devolución «sobran» terminada');
    // sacar 3
    for (let i = 0; i < 3; i++) { await fr.evaluate(() => { const f = document.querySelector('.fruto.enCanasta:not([style*="opacity: 0"])'); f.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }); await dormir(900); }
    await dormir(800); t = Date.now(); await listo(); await dormir(1500); await foto('17-a1-justo');
    await fr.waitForFunction(() => document.querySelector('.titulo-act') || (typeof S !== 'undefined' && S.id === 'P2-01'), { timeout: 60000, polling: 200 });
    res.festejoHastaA2 = (Date.now() - t) / 1000; nota('festejo terminado: entra la actividad 2');
    await dormir(1500); await foto('18-a2-entrada');
    // Pausa
    await fr.click('#btnPausa'); await dormir(600); await foto('19-pausa');
    await page.close();
  }

  /* ---------- 2. Tamaños de toque y capturas en celular ---------- */
  const medir = async (w, h, nombre, url, prep) => {
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await page.goto(BASE + url, { waitUntil: 'networkidle2' }); await dormir(1200);
    if (prep) await prep(page);
    await page.screenshot({ path: path.join(OUT, nombre + '.png') });
    const m = await page.evaluate(() => {
      const fr = document.querySelector('iframe'); const docs = [[document, 0, 0]];
      if (fr && fr.contentDocument) { const r = fr.getBoundingClientRect(); docs.push([fr.contentDocument, r.left, r.top]); }
      const out = [];
      docs.forEach(([d]) => d.querySelectorAll('button,a.btn,a.kb-btn,.zona,.parlante,[role=button]').forEach(b => {
        const r = b.getBoundingClientRect(); if (!r.width || getComputedStyle(b).visibility === 'hidden' || b.closest('[hidden]')) return;
        out.push({ id: b.id || b.className.toString().split(' ').slice(0, 2).join('.'), txt: (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 28), w: Math.round(r.width), h: Math.round(r.height) });
      }));
      return out;
    });
    await page.close(); return m;
  };
  res.celApaisadoJuego = await medir(844, 390, '20-celular-apaisado-juego', 'modulos/1G-M01-tesoros-en-el-ibera.html?p=P1-03', async p => { await dormir(9000); });
  res.celVerticalJuego = await medir(390, 844, '21-celular-vertical-juego', 'modulos/1G-M01-tesoros-en-el-ibera.html?p=P1-03');
  res.celApaisadoSitio = await medir(844, 390, '22-celular-apaisado-sitio-marco', 'index.html#/descubrir/1/mddi/1g-01', async p => { await p.evaluate(() => { localStorage.setItem('x', 1); }); await dormir(2500); });
  res.celVerticalSitio = await medir(390, 844, '23-celular-vertical-sitio-marco', 'index.html#/descubrir/1/mddi/1g-01', async p => { await dormir(2500); });
  res.celVerticalMapa = await medir(390, 844, '24-celular-vertical-mapa', 'index.html#/descubrir/1');
  res.celApaisadoPortada = await medir(844, 390, '25-celular-apaisado-portada', 'modulos/1G-M01-tesoros-en-el-ibera.html');
  res.log = log;
  fs.writeFileSync(path.join(process.env.MEDIR_OUT || __dirname, 'medidas.json'), JSON.stringify(res, null, 1));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
