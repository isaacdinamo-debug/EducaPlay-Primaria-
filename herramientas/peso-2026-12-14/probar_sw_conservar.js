// Service worker del 14/12/2026 (ítem 177, peso): con el service worker de verdad, sobre una copia del sitio servida como Pages.
//   1. Dos módulos pedidos a la vez («precargar» 1G-M02 y 2G-M01 seguidos) quedan los dos guardados (antes el segundo se perdía).
//   2. Se simula una publicación nueva: cambia VERSION en sw.js y una voz de 1G-M02 (con su firma en precarga.json).
//      El service worker nuevo conserva lo guardado que no cambió y, como los módulos estaban completos, baja al instalarse
//      SÓLO la voz que cambió: los dos siguen completos sin que nadie los vuelva a abrir.
//   3. Al volver a precargar 1G-M02 no se baja nada más.
// 29/12/2026: la prueba se cortaba porque buscaba las voces en «voces/» y ahora están en «voces-24k/». Además,
// antes daba por bueno que después de actualizar faltara la voz cambiada (el módulo quedaba incompleto hasta volver a abrirlo).
// El caso real, con lo publicado de verdad: herramientas/probar_actualizacion.js.
//   NODE_PATH=<carpeta con puppeteer-core> node herramientas/peso-2026-12-14/probar_sw_conservar.js
const fs = require('fs'), path = require('path'), os = require('os'), { execSync } = require('child_process');
const RAIZ = path.resolve(__dirname, '../..');
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'sw-conservar-'));
execSync(`git ls-files -z -- index.html sw.js '*.css' js fuentes modulos materiales arte herramientas/generar_precarga.py herramientas/publicacion.txt | grep -zv '^arte/originales/\\|^arte/estilo-prueba/' | rsync -a --from0 --files-from=- . ${JSON.stringify(T)}/`, { cwd: RAIZ, shell: '/bin/bash' });
process.env.RAIZ = T;
const puppeteer = require('puppeteer-core');
const levantar = require('../auditoria-proyecto-2026-12/medir/servidor_pages.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = +process.env.PUERTO || 8789, BASE = `http://localhost:${PUERTO}/EducaPlay-Primaria-/`;
const dormir = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FALLA') + ' ' + t); if (!c) fallas++; };
const leer = r => JSON.parse(fs.readFileSync(path.join(T, r)));
const L2 = 'modulos/recursos-1g-m02/precarga.json', L3 = 'modulos/recursos-2g-m01/precarga.json';

(async () => {
  const srv = await levantar(PUERTO);
  const pedidos = []; srv.on('request', req => pedidos.push(decodeURIComponent(req.url.replace('/EducaPlay-Primaria-/', ''))));
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio'] });
  const page = await (await browser.createBrowserContext()).newPage();
  const err = []; page.on('pageerror', e => err.push(e.message));
  await page.goto(BASE + 'index.html', { waitUntil: 'networkidle2' });
  await page.evaluate(() => navigator.serviceWorker.ready);
  const marcas = () => page.evaluate(async () => { const o = {}; for (const k of await caches.keys()) o[k] = (await (await caches.open(k)).keys()).map(q => q.url); return o; });
  const lista = h => async () => Object.values(await marcas()).flat().some(u => u.endsWith('precarga-modulo-lista-' + h));
  const esperar = async (f, ms = 240000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await f()) return true; await dormir(500); } return false; };

  // 1. dos pedidos seguidos
  const a = leer(L2), b = leer(L3);
  await page.evaluate((l2, l3) => navigator.serviceWorker.ready.then(r => { r.active.postMessage({ tipo: 'precargar', lista: l2 }); r.active.postMessage({ tipo: 'precargar', lista: l3 }); }), L2, L3);
  const ya2 = await esperar(lista(a.huella)), ya3 = await esperar(lista(b.huella));
  ok(ya2 && ya3, `dos módulos pedidos a la vez: 1G-M02 ${ya2 ? 'guardado' : 'NO guardado'}, 2G-M01 ${ya3 ? 'guardado' : 'NO guardado'}`);

  // 2. publicación nueva: otra VERSION y una voz de 1G-M02 distinta
  const voz = a.rutas.find(r => /voces[^/]*\/.*\.mp3$/.test(r)), otra = a.rutas.filter(r => /voces[^/]*\/.*\.mp3$/.test(r))[1];
  fs.copyFileSync(path.join(T, otra), path.join(T, voz));
  execSync('python3 herramientas/generar_precarga.py', { cwd: T, stdio: 'ignore' });
  const sw = path.join(T, 'sw.js'); fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const VERSION = '[^']+'/, "const VERSION = 'educaplay-prueba-nueva'"));
  const a2 = leer(L2);
  ok(a2.firmas[voz] !== a.firmas[voz] && a2.firmas[otra] === a.firmas[otra], 'la firma cambia sólo en la voz que cambió');
  pedidos.length = 0;
  await page.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update()));
  const activa = await esperar(async () => { const k = Object.keys(await marcas()); return k.includes('educaplay-prueba-nueva-nucleo') && !k.some(n => n.endsWith('-nucleo') && n !== 'educaplay-prueba-nueva-nucleo'); }, 60000);
  ok(activa, 'el service worker nuevo se activó y borró la caché vieja');
  // sólo cuenta lo de las listas de los módulos (la portada abierta puede pedir su propia voz de bienvenida)
  const deListas = new Set([...a2.rutas, ...leer(L3).rutas].map(r => r.split('?')[0]));
  const bajados = pedidos.filter(p => /\.(mp3|webp|avif|svg|woff2|webm)$/.test(p.split('?')[0]) && deListas.has(p.split('?')[0]));
  ok(bajados.length === 1 && bajados[0].split('?')[0] === voz, `al instalarse bajó sólo la voz que cambió (${bajados.length}: ${bajados.slice(0, 5).join(', ')})`);
  const nuevo = (await marcas())['educaplay-prueba-nueva-nucleo'].map(u => u.replace(BASE, ''));
  const faltan2 = a2.rutas.filter(r => !nuevo.includes(r)), faltan3 = leer(L3).rutas.filter(r => !nuevo.includes(r));
  ok(!faltan2.length && !faltan3.length && await lista(a2.huella)(),
    `quedaron completos: ${a2.rutas.length - faltan2.length} de ${a2.rutas.length} de 1G-M02 (faltan: ${faltan2.slice(0, 5).join(', ') || 'ninguno'}) y ${leer(L3).rutas.length - faltan3.length} de ${leer(L3).rutas.length} de 2G-M01`);

  // 3. volver a precargar 1G-M02: ya no hay nada que bajar
  pedidos.length = 0;
  await page.evaluate(l2 => navigator.serviceWorker.ready.then(r => r.active.postMessage({ tipo: 'precargar', lista: l2 })), L2);
  const ya = await esperar(lista(a2.huella));
  const medios = pedidos.filter(p => /\.(mp3|webp|avif|svg|woff2|webm)$/.test(p.split('?')[0]) && deListas.has(p.split('?')[0]));
  ok(ya && !medios.length, `volver a precargar no baja nada (${medios.length}: ${medios.slice(0, 5).join(', ')})`);
  const guardada = await page.evaluate(async u => { const r = await caches.match(u); return r ? (await r.arrayBuffer()).byteLength : 0; }, BASE + voz);
  ok(guardada === fs.statSync(path.join(T, voz)).size, `la voz guardada es la nueva (${guardada} bytes)`);
  ok(!err.length, 'sin errores de JS' + (err.length ? ': ' + err.join(' | ') : ''));
  await browser.close(); srv.close(); fs.rmSync(T, { recursive: true, force: true });
  console.log(fallas ? `${fallas} falla(s)` : 'Service worker: cola por módulo y conservación entre versiones verificadas.');
  process.exit(fallas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
