// Recorrido completo de cada módulo de los docentes en los tres universos, con captura de cada pantalla clave
// (para INFORME.html). Revisa también que no haya errores en la consola ni archivos que falten.
//   python3 -m http.server 8791   (desde la raíz del sitio)
//   NODE_PATH=node_modules node herramientas/modulos-docentes-12-09/capturar_recorridos.js
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const BASE = process.env.MEDIR_BASE || 'http://localhost:8791/';
const OUT = path.join(__dirname, 'capturas', 'recorridos'); fs.mkdirSync(OUT, { recursive: true });
const dormir = ms => new Promise(r => setTimeout(r, ms));
const MODS = [
  { id: '1g-01', g: 1, a: 'mat', verbo: 'contar' },
  { id: '1g-02', g: 1, a: 'len', verbo: 'describir' },
  { id: '2g-01', g: 2, a: 'len', verbo: 'producir' },
  { id: '2g-02', g: 2, a: 'mat', verbo: 'construir' }
];
const PASOS = [];
PASOS.push(['inicio-grados', '#/descubrir'], ['mapa-1', '#/descubrir/1'], ['mapa-2', '#/descubrir/2']);
for (const m of MODS) {
  const q = `?g=${m.g}&a=${m.a}`;
  PASOS.push([`${m.id}-descubrir-lugar`, `#/descubrir/${m.g}`, { lugar: m.id }],
    [`${m.id}-descubrir-juego`, `#/descubrir/${m.g}/mddi/${m.id}`, { juego: true }],
    [`${m.id}-guia`, `#/proyectar/guias/${m.id}${q}`],
    [`${m.id}-guia-actividades`, `#/proyectar/guias/${m.id}${q}&tab=actividades`],
    [`${m.id}-guia-materiales`, `#/proyectar/guias/${m.id}${q}&tab=materiales`],
    [`${m.id}-visor`, `#/proyectar/actividad/${m.id}/2${q}`, { juego: true }],
    [`${m.id}-verbo`, `#/proyectar/aprendizajes/${m.verbo}`],
    [`${m.id}-estar-cerca`, `#/acompanar/mddi/${m.id}`]);
}
PASOS.push(['guias-lista', '#/proyectar/guias'], ['estar-cerca', '#/acompanar/estar-cerca'], ['aprendizajes-modulo', '#/proyectar/aprendizajes?ver=modulo']);

(async () => {
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const p = await b.newPage(); const errores = [];
  p.on('pageerror', e => errores.push(e.message));
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errores.push(r.status() + ' ' + r.url()); });
  await p.setViewport({ width: 1366, height: 768 });
  await p.evaluateOnNewDocument(() => { try { if (!localStorage.getItem('educaplay-primaria-v2')) localStorage.setItem('educaplay-primaria-v2', JSON.stringify({ me: 'garza' })); } catch (e) {} });
  await p.goto(BASE + 'index.html', { waitUntil: 'networkidle2' });
  const filas = [];
  for (const [nombre, hash, o = {}] of PASOS) {
    await p.evaluate(h => { location.hash = h; }, hash); await dormir(1800);
    if (o.lugar) { const nodo = { '1g-01': 'n1', '1g-02': 'n2', '2g-01': 'm1', '2g-02': 'm2' }[o.lugar];
      await p.evaluate(id => { const n = document.querySelector(`#map .node[data-node="${id}"]`); if (n) { n.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); n.dispatchEvent(new MouseEvent('click', { bubbles: true })); } }, nodo); await dormir(1800); }
    if (o.juego) await dormir(5000);
    const h1 = await p.evaluate(() => (document.querySelector('h1, .kb-title span') || {}).textContent || '');
    await p.screenshot({ path: path.join(OUT, nombre + '.jpg'), type: 'jpeg', quality: 72 });
    filas.push({ nombre, hash, titulo: h1.trim().slice(0, 80) });
    console.log(nombre.padEnd(28), hash.padEnd(52), h1.trim().slice(0, 60));
  }
  fs.writeFileSync(path.join(OUT, 'recorridos.json'), JSON.stringify({ filas, errores: [...new Set(errores)] }, null, 1));
  console.log(errores.length ? 'errores: ' + [...new Set(errores)].join(' | ') : 'sin errores ni archivos faltantes');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
