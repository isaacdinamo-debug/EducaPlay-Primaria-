// E-07 y R-03 (auditoría 12/2026), con el service worker de verdad:
//   1. La docente abre la guía y toca «Dejar listo para usar sin internet» (sin entrar al juego): se ve el avance
//      («Guardando: N de M») y al final «Listo».
//   2. Se recorren muchas pantallas: la caché «extra» queda en 40 entradas o menos; los videos fuera de la precarga
//      no se guardan; un pedido Range a una voz guardada devuelve 206.
//   3. Se apaga el servidor (sin red de verdad, también para el service worker) y abren el juego, P1-03, P3-02 y
//      P5-01, con sus imágenes, y las voces de esas pantallas se pueden reproducir desde lo guardado.
//   node herramientas/probar_sin_internet.js
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const levantar = require('./auditoria-proyecto-2026-12/medir/servidor_pages.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = 8786, BASE = `http://localhost:${PUERTO}/EducaPlay-Primaria-/`;
const dormir = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FALLA') + ' ' + t); if (!c) fallas++; };

(async () => {
  const srv = await levantar(PUERTO);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--disable-audio-output', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.createBrowserContext(); const page = await ctx.newPage(); await page.setViewport({ width: 1366, height: 768 });
  const err = []; page.on('pageerror', e => err.push(e.message));
  await page.evaluateOnNewDocument(() => { try { if (!localStorage.getItem('educaplay-primaria-v2')) localStorage.setItem('educaplay-primaria-v2', JSON.stringify({ me: 'garza' })); } catch (e) {} });

  // 1. R-03: preparar desde la guía
  await page.goto(BASE + 'index.html#/proyectar/guias/1g-01', { waitUntil: 'networkidle2' });
  await page.evaluate(() => navigator.serviceWorker.ready);
  const estados = new Set(); const t0 = Date.now();
  await (await page.waitForSelector('[data-act="sinInternet"]')).click();
  let listo = false;
  while (Date.now() - t0 < 240000) { const t = await page.evaluate(() => (document.querySelector('#sin-internet-estado') || {}).textContent || ''); if (t) estados.add(t.replace(/\d+ de/, 'N de')); if (/^Listo/.test(t)) { listo = true; break; } await dormir(500); }
  ok(listo, `«Dejar listo para usar sin internet»: ${[...estados].join(' → ')} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);

  // 2. E-07: muchas pantallas con el service worker activo
  const rutas = ['#/', '#/inicio', '#/descubrir', '#/descubrir/1', '#/descubrir/2', '#/proyectar', '#/proyectar/guias', '#/proyectar/aprendizajes', '#/proyectar/recursos', '#/proyectar/cuaderno', '#/proyectar/que-pasa-si', '#/proyectar/sin-pantallas',
    '#/acompanar', '#/acompanar/conocer', '#/acompanar/estar-cerca', '#/acompanar/aprendizajes', '#/acompanar/habitar', '#/equipo',
    ...['1g-02', '1g-03', '1g-04', '1g-05', '2g-01', '2g-02', '2g-03', '2g-04', '2g-05'].flatMap(id => [`#/proyectar/guias/${id}`, `#/acompanar/mddi/${id}`, `#/descubrir/${id[0]}/mddi/${id}`])];
  const temas = await page.evaluate(async () => { await new Promise(r => setTimeout(r, 0)); return typeof HABITAR !== 'undefined' ? Object.keys(HABITAR) : []; });
  for (const r of [...rutas, ...temas.map(k => `#/acompanar/habitar/${k}`)]) { await page.goto(BASE + 'index.html' + r, { waitUntil: 'networkidle2' }).catch(() => {}); await dormir(600); }
  await dormir(2000);
  const cache = await page.evaluate(async () => { const ks = await caches.keys(); const o = {}; for (const k of ks) { const ls = await (await caches.open(k)).keys(); o[k] = { n: ls.length, videosExtra: k.endsWith('-extra') ? ls.filter(q => /\.(webm|mp4)$/.test(q.url)).length : undefined }; } return o; });
  const extra = Object.entries(cache).find(([k]) => k.endsWith('-extra')), nucleo = Object.entries(cache).find(([k]) => k.endsWith('-nucleo'));
  ok(extra && extra[1].n <= 40 && !extra[1].videosExtra, `caché «extra» con ${extra ? extra[1].n : '?'} entradas (tope 40), sin videos; «núcleo» con ${nucleo ? nucleo[1].n : '?'}`);
  const voz = JSON.parse(fs.readFileSync(path.join(__dirname, '../modulos/recursos-1g-m01/precarga.json'))).rutas.find(r => /voces[^/]*\/.*\.mp3$/.test(r));
  const rango = await page.evaluate(async u => { const r = await fetch(u, { headers: { Range: 'bytes=0-1' } }); return { s: r.status, n: (await r.arrayBuffer()).byteLength, cr: r.headers.get('content-range') }; }, BASE + voz);
  ok(rango.s === 206 && rango.n === 2, `Range bytes=0-1 a una voz guardada → ${rango.s} (${rango.n} bytes, ${rango.cr})`);

  // 3. sin red de verdad: se apaga el servidor
  srv.close(); srv.closeAllConnections && srv.closeAllConnections(); await dormir(500);
  const caida = await page.evaluate(async u => { try { await fetch(u + '?sin-cache=' + Date.now(), { cache: 'no-store' }); return 'respondió'; } catch (e) { return 'sin red'; } }, BASE + 'nada.txt');
  ok(caida === 'sin red', 'el servidor está apagado (' + caida + ')');
  await page.goto(BASE + 'index.html#/descubrir/1/mddi/1g-01', { waitUntil: 'networkidle2' }).catch(e => err.push(e.message));
  const marco = await page.waitForSelector('.kmod-html iframe', { timeout: 20000 }).catch(() => null);
  const fr = marco && await marco.contentFrame();
  const enMarco = fr && await fr.waitForFunction(() => typeof S !== 'undefined' && S.id, { timeout: 20000 }).then(() => true).catch(() => false);
  ok(enMarco, 'sin red: el juego abre dentro del sitio');
  for (const p of ['P1-03', 'P3-02', 'P5-01']) {
    await page.goto(BASE + `modulos/1G-M01-tesoros-en-el-ibera.html?prueba&p=${p}`, { waitUntil: 'networkidle2' }).catch(e => err.push(e.message));
    const r = await page.waitForFunction(p => typeof S !== 'undefined' && S.id === p, { timeout: 20000 }, p).then(() => true).catch(() => false);
    await dormir(1500);
    const m = await page.evaluate(async () => {
      const rotas = [...document.querySelectorAll('#escena img')].filter(i => i.complete && i.naturalWidth === 0).length;
      // todas las voces del índice del módulo (recursos-1g-m01/voces/voces.js) se pueden bajar de lo guardado
      const urls = [...new Set(Object.values(typeof AUDIOS_VOZ !== 'undefined' ? AUDIOS_VOZ : {}))];
      const voces = await Promise.all(urls.map(u => fetch(u).then(r => r.ok).catch(() => false)));
      return { rotas, voces: voces.filter(Boolean).length + ' de ' + voces.length };
    }).catch(e => ({ error: e.message }));
    ok(r && m.rotas === 0 && /^(\d+) de \1$/.test(m.voces) && !/^0 /.test(m.voces), `sin red: ${p} abre, imágenes rotas ${m.rotas}, voces disponibles ${m.voces}`);
  }
  ok(!err.length, 'sin errores de JS' + (err.length ? ': ' + err.slice(0, 3).join(' | ') : ''));
  await browser.close();
  console.log(fallas ? `${fallas} falla(s)` : 'Sin internet: preparado desde la guía, caché acotada y juego disponible sin red.');
  process.exitCode = fallas ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
