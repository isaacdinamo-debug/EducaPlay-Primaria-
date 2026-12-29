// El caso real de una publicación nueva (29/12/2026): un aparato con la versión PUBLICADA (gh-pages), con el avance del chico
// guardado y los seis juegos listos para usar sin internet, recibe la versión nueva (la de HEAD, armada como la arma
// publicar_pages.sh, sin tocar la rama gh-pages ni subir nada).
//   1. Con la versión anterior: se elige compañero, se termina la actividad 1 de los juegos dentro del sitio y en cada guía se
//      toca «Dejar listo para usar sin internet» hasta que dice «Listo».
//   2. Corte: la versión nueva aparece, pero la red se corta a mitad de la descarga. Sin red, todo tiene que seguir andando.
//   3. Actualización: se abre sólo el inicio, con red. Se mide cuánto baja.
//   4. Se apaga el servidor. El avance es el mismo, los archivos de los seis juegos están todos y son los nuevos, y abren el
//      sitio, las guías y los seis juegos (portada con CONTINUAR y una pantalla de actividad).
//   NODE_PATH=<carpeta con puppeteer-core> node herramientas/probar_actualizacion.js
//   ANTERIOR=<commit> (por defecto gh-pages) · NUEVA=<commit> (por defecto HEAD) · PUERTO=<libre>
// Lo que no está en un commit no se prueba. Falla si se pierde algo: con NUEVA=9d9ffd7 (antes del arreglo) tiene que dar fallas.
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto'), { execSync } = require('child_process');
const puppeteer = require('puppeteer-core');
const RAIZ = path.resolve(__dirname, '..'), T = fs.mkdtempSync(path.join(os.tmpdir(), 'actualizacion-'));
const SITIO = path.join(T, 'sitio'); process.env.RAIZ = SITIO;
const levantar = require('./auditoria-proyecto-2026-12/medir/servidor_pages.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = +process.env.PUERTO || 8838, BASE = `http://localhost:${PUERTO}/EducaPlay-Primaria-/`;
const ANTERIOR = process.env.ANTERIOR || 'gh-pages', NUEVA = process.env.NUEVA || 'HEAD';
const JUEGOS = { '1g-01': '1G-M01-tesoros-en-el-ibera', '1g-02': '1G-M02-una-pista-una-aventura', '1g-03': '1G-M03-en-el-camalotal',
  '2g-01': '2G-M01-cuidado-con-el-tronco-que-respira', '2g-02': '2G-M02-mision-en-las-alturas', '2g-03': '2G-M03-adivina-adivinador' };
const REC = m => `modulos/recursos-${m.replace('-', '-m')}/precarga.json`, MARCA = 'precarga-modulo-lista-';
const dormir = ms => new Promise(r => setTimeout(r, ms)), sh = (c, o = {}) => execSync(c, { cwd: RAIZ, shell: '/bin/bash', encoding: 'utf8', ...o }).trim();
let fallas = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FALLA') + ' ' + t); if (!c) fallas++; };

// el árbol de NUEVA tal como se publica: los mismos pasos de publicar_pages.sh, en un índice aparte
function armarNueva(dir) {
  const W = path.join(T, 'fuente'); fs.mkdirSync(W); sh(`git archive ${NUEVA} herramientas/publicacion.txt herramientas/arbol_publicado.py herramientas/voces/voces_reemplazadas.py | tar -x -C ${JSON.stringify(W)}`);
  const lista = s => { let d = false; return fs.readFileSync(path.join(W, 'herramientas/publicacion.txt'), 'utf8').split('\n').filter(l => { if (l[0] === '[') { d = l.trim() === `[${s}]`; return false; } return d && l.trim() && l[0] !== '#'; }).map(l => `'${l.trim()}'`).join(' '); };
  const env = { ...process.env, GIT_INDEX_FILE: path.join(T, 'indice'), GIT_DIR: path.resolve(RAIZ, sh('git rev-parse --absolute-git-dir')), GIT_WORK_TREE: W };
  const g = c => sh(c, { cwd: W, env });
  g('git read-tree --empty'); g(`git ls-tree -r -z ${NUEVA} -- ${lista('sitio')} | git update-index -z --index-info`);
  for (const x of lista('sitio-excluir').split(' ')) g(`git rm -r -q --cached --ignore-unmatch -- ${x}`);
  g('python3 herramientas/voces/voces_reemplazadas.py'); g('python3 herramientas/arbol_publicado.py');
  g(`git archive $(git write-tree) | tar -x -C ${JSON.stringify(dir)}`);
}
const poner = d => { fs.rmSync(SITIO, { force: true }); fs.symlinkSync(d, SITIO); };   // cambiar lo que se sirve, como una publicación
const version = d => /const VERSION = '([^']+)'/.exec(fs.readFileSync(path.join(d, 'sw.js'), 'utf8'))[1];

(async () => {
  const VIEJA = path.join(T, 'vieja'), NVA = path.join(T, 'nueva'); fs.mkdirSync(VIEJA); fs.mkdirSync(NVA);
  sh(`git archive ${ANTERIOR} | tar -x -C ${JSON.stringify(VIEJA)}`); armarNueva(NVA); poner(VIEJA);
  const v0 = version(VIEJA), v1 = version(NVA); console.log(`anterior ${sh('git rev-parse --short ' + ANTERIOR)} (${v0}) → nueva ${sh('git rev-parse --short ' + NUEVA)} (${v1})`);
  const srv = await levantar(PUERTO); let bytes = 0, pedidos = 0, cortar = Infinity;
  srv.prependListener('request', (q, r) => { pedidos++; if (pedidos > cortar) { q.socket.destroy(); return; } const w = r.write, e = r.end; r.write = function (c) { if (c) bytes += c.length; return w.apply(this, arguments); }; r.end = function (c) { if (c && c.length) bytes += c.length; return e.apply(this, arguments); }; });
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const p = await b.newPage(); await p.setViewport({ width: 1366, height: 768 });
    // la caché HTTP del navegador (Pages manda max-age=600) tapa durante 10 minutos lo que falta: se vacía, como al día siguiente
    const cdp = await p.createCDPSession(), otroDia = () => cdp.send('Network.clearBrowserCache');
    const caches_ = () => p.evaluate(async () => { const o = {}; for (const k of await caches.keys()) o[k] = (await (await caches.open(k)).keys()).map(q => q.url); return o; });
    const avance = () => p.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([k]) => !/_visor$/.test(k)).sort()));
    const marco = async m => { await p.goto('about:blank'); await p.goto(BASE + `index.html#/descubrir/${m[0]}/mddi/${m}`, { waitUntil: 'load' }); const h = await p.waitForSelector('.kmod-html iframe', { timeout: 20000 }); await dormir(500); const f = await h.contentFrame();
      await f.waitForFunction(() => document.readyState === 'complete' && (typeof PANTALLAS !== 'undefined' || typeof PANT !== 'undefined'), { timeout: 20000 }); await dormir(600); return f; };

    // 1. el aparato con la versión anterior
    await p.goto(BASE + 'index.html#/descubrir', { waitUntil: 'networkidle2' }); await p.evaluate(() => navigator.serviceWorker.ready);
    await (await p.waitForSelector('[data-me="garza"]')).evaluate(x => x.click()); await dormir(1500);
    for (const m of Object.keys(JUEGOS)) { const f = await marco(m);
      await f.evaluate(() => { if (typeof PANT !== 'undefined' && typeof E !== 'undefined') { E.etapa = 2; guardar(); if (typeof marcarActividad === 'function') marcarActividad(0); } else { terminar(1); Estado.d.pantalla = 'P2-01'; Estado.guardar(); } }); await dormir(300); }
    for (const m of Object.keys(JUEGOS)) { await p.goto(BASE + 'index.html#/proyectar/guias/' + m, { waitUntil: 'load' }); await p.waitForSelector('[data-act="sinInternet"]'); await dormir(800);
      await p.evaluate(() => document.querySelector('[data-act="sinInternet"]').click());
      const l = await p.waitForFunction(() => /^Listo/.test(document.querySelector('#sin-internet-estado')?.textContent || ''), { timeout: 120000 }).then(() => true, () => false); if (!l) ok(false, `${m}: la versión anterior no quedó lista`); }
    await p.goto(BASE + 'index.html#/', { waitUntil: 'networkidle2' });
    const antes = await avance(); ok(Object.keys(antes).length >= 7 && /garza/.test(antes['educaplay-primaria-v2']), `versión anterior con avance guardado (${Object.keys(antes).length} datos) y los seis juegos listos`);

    const sinRed = async (dir, eti) => {   // con el servidor cortado: archivos y pantallas
      const mal = [], lib = await caches_(); const nuc = Object.keys(lib).filter(k => k.endsWith('-nucleo'));
      for (const m of Object.keys(JUEGOS)) { const l = JSON.parse(fs.readFileSync(path.join(dir, REC(m))));
        const est = await p.evaluate(async (rutas, base) => { let falta = 0; const h = {}; for (const r of rutas) { const x = await caches.match(base + r); if (!x) { falta++; continue; } h[r] = [...new Uint8Array(await crypto.subtle.digest('SHA-256', await x.arrayBuffer()))].map(b => b.toString(16).padStart(2, '0')).join(''); } return { falta, h }; }, l.rutas, BASE);
        const viejos = Object.entries(est.h).filter(([r, h]) => h !== crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, r.split('?')[0]))).digest('hex')).length;
        if (est.falta || viejos) mal.push(`${m}: faltan ${est.falta} de ${l.rutas.length}${viejos ? `, ${viejos} de otra versión` : ''}`); }
      ok(!mal.length, `${eti}: los archivos de los seis juegos están todos y son los de esa versión (${nuc.join(', ')})${mal.length ? ' · ' + mal.join(' · ') : ''}`);
      const abre = async (ruta, listo, nombre) => { const q = await b.newPage(); await q.setViewport({ width: 1366, height: 768 }); const f = [], e = [];
        q.on('requestfailed', x => { if (!/ABORTED/.test(x.failure()?.errorText || '')) f.push(x.url().replace(BASE, '')); }); q.on('pageerror', x => e.push(x.message));
        await q.goto(BASE + ruta, { waitUntil: 'load', timeout: 20000 }).catch(x => e.push(x.message)); const si = await q.waitForFunction(listo, { timeout: 8000 }).then(() => true, () => false); await dormir(700);
        await q.close(); if (!si || f.length || e.length) return `${nombre}${si ? '' : ' no abre'}${f.length ? ' · falta ' + [...new Set(f)].slice(0, 3).join(', ') : ''}${e.length ? ' · ' + e[0].slice(0, 80) : ''}`; };
      const R = []; const texto = () => document.querySelector('#app')?.innerText.trim().length > 20;
      for (const r of ['#/', '#/descubrir', '#/descubrir/1', '#/descubrir/2', ...Object.keys(JUEGOS).map(m => '#/proyectar/guias/' + m)]) R.push(await abre('index.html' + r, texto, r));
      for (const [m, f] of Object.entries(JUEGOS)) { R.push(await abre(`modulos/${f}.html`, () => typeof PANTALLAS !== 'undefined' || typeof PANT !== 'undefined', m));
        R.push(await abre(`modulos/${f}.html?prueba&p=${m === '1g-03' ? 'ranitas' : 'P3-02'}`, () => document.querySelectorAll('#escena *').length > 10, m + ' en una actividad')); }
      const rotas = R.filter(Boolean); ok(!rotas.length, `${eti}: sin red abren el inicio, los mapas, las guías y los seis juegos${rotas.length ? ' · ' + rotas.join(' | ') : ''}`); };
    const visita = () => p.goto(BASE + 'index.html#/', { waitUntil: 'load' }).catch(() => {});
    const activa = async (v, ms) => { const t = Date.now(); while (Date.now() - t < ms) { const k = Object.keys(await caches_()); if (k.includes(v + '-nucleo') && !k.some(n => n.endsWith('-nucleo') && n !== v + '-nucleo')) return true; await dormir(250); } return false; };

    // 2. aparece la versión nueva y la red se corta a mitad de la descarga
    poner(NVA); await p.goto('about:blank'); await otroDia(); await dormir(300); pedidos = 0; cortar = 70; await visita(); await dormir(6000); cortar = 0;
    await visita();
    const viva = Object.keys(await caches_()).includes(v0 + '-nucleo');
    ok(viva, `corte a mitad de la actualización: sigue la versión anterior (${Object.keys(await caches_()).filter(n => n.endsWith('-nucleo')).join(', ')})`);
    await otroDia(); if (viva) { const m = []; for (const [k, f] of Object.entries(JUEGOS)) { const q = await b.newPage(); await q.goto(BASE + `modulos/${f}.html`, { waitUntil: 'load' }).catch(() => {}); if (!await q.waitForFunction(() => typeof PANTALLAS !== 'undefined' || typeof PANT !== 'undefined', { timeout: 6000 }).then(() => true, () => false)) m.push(k); await q.close(); }
      ok(!m.length, `corte: los seis juegos siguen abriendo sin red${m.length ? ' · no abren ' + m.join(', ') : ''}`); }

    // 3. vuelve la red: se abre sólo el inicio
    cortar = Infinity; await p.goto('about:blank'); await dormir(300); bytes = pedidos = 0; const t0 = Date.now(); await visita();
    const si = await activa(v1, 90000); ok(si, `la versión nueva quedó activa en ${((Date.now() - t0) / 1000).toFixed(1)} s`); await dormir(1500);
    console.log(`     al actualizar bajó ${pedidos} archivos, ${(bytes / 1e6).toFixed(2)} MB`);

    // 4. sin red
    cortar = 0; await otroDia(); const caida = await p.evaluate(u => fetch(u + '?x=' + Date.now(), { cache: 'no-store' }).then(() => false, () => true), BASE + 'nada.txt'); ok(caida, 'la red está cortada');
    await visita(); const despues = await avance(), dif = Object.keys(antes).filter(k => antes[k] !== despues[k]); ok(!dif.length, `el avance del chico es el mismo${dif.length ? ' · cambió: ' + dif.join(', ') : ''}`);
    await sinRed(NVA, 'después de actualizar');
    const mal = []; for (const m of Object.keys(JUEGOS)) { try { const f = await marco(m); const e = await f.evaluate(() => typeof PANT !== 'undefined' && typeof E !== 'undefined' ? E.etapa === 2 : Estado.cargar().hechas.includes(1)); if (!e) mal.push(m); } catch (e) { mal.push(m + ' no abre'); } }
    ok(!mal.length, `sin red, los seis juegos retoman el avance que tenían${mal.length ? ' · no: ' + mal.join(', ') : ''}`);
  } finally { await b.close(); srv.closeAllConnections(); srv.close(); fs.rmSync(T, { recursive: true, force: true }); }
  console.log(fallas ? `${fallas} falla(s)` : 'Publicación nueva: se conserva el avance y los seis juegos siguen andando sin internet.');
  process.exit(fallas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
