// Motor común de los juegos (C-02 de la auditoría 12/2026; decisión de Isaac del 9/12/2026).
// Saca de los cuatro HTML de juego las declaraciones de alto nivel (funciones, const, let) que son IGUALES
// (mismo código, sin contar comentarios ni espacios) entre juegos, y las deja en archivos compartidos:
//   js/motor-juego.js            lo que es igual en los cuatro juegos
//   js/motor-juego-vertical.js   lo que es igual en 1G-M02, 2G-M01 y 2G-M02 (diseño vertical propio, escenario, Kapi)
//   js/motor-juego-2g.js         lo que es igual en 2G-M01 y 2G-M02 (voz, subtítulos, pausa, música, íconos…)
// Cada juego carga los que le tocan justo antes de su script principal (después de lo que ese script necesite).
// Sólo mueve declaraciones cuyo valor inicial no use, al evaluarse, algo que el juego define después (si no,
// el juego fallaría al cargar): esas quedan en el juego. Las llamadas sueltas (addEventListener…) no se mueven.
// No cambia el comportamiento: el código movido es el mismo y se evalúa en el mismo orden relativo.
// Después: python3 herramientas/versionar.py (pone el ?v= de cada capa en los juegos, la precarga y el service worker).
//   node herramientas/peso-y-motor-12-09/armar_motor.js [--revisar]
const acorn = require('acorn'), fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '../..');
const REVISAR = process.argv.includes('--revisar');
const J = { m01: '1G-M01-tesoros-en-el-ibera', m02: '1G-M02-una-pista-una-aventura', g01: '2G-M01-cuidado-con-el-tronco-que-respira', g02: '2G-M02-mision-en-las-alturas' };
const CAPAS = [
  { archivo: 'js/motor-juego.js', juegos: ['m01', 'm02', 'g01', 'g02'], titulo: 'lo que es igual en los cuatro juegos (1G-M01, 1G-M02, 2G-M01 y 2G-M02)' },
  { archivo: 'js/motor-juego-vertical.js', juegos: ['m02', 'g01', 'g02'], titulo: 'lo que es igual en 1G-M02, 2G-M01 y 2G-M02: diseño vertical propio (ajustar, retEncuadre, mapV), escenario y poses de Kapi' },
  { archivo: 'js/motor-juego-2g.js', juegos: ['g01', 'g02'], titulo: 'lo que es igual en 2G-M01 y 2G-M02: voz y cola, subtítulos, pausa, música, sonidos, íconos y avance' },
];
// nombres globales del navegador y lo que ya está definido antes del script principal (IMG y demás datos en su <script>)
const GLOBALES = new Set(['window', 'document', 'navigator', 'location', 'Math', 'Date', 'JSON', 'Object', 'Array', 'String', 'Number', 'Boolean', 'Promise', 'Map', 'Set', 'WeakMap', 'Symbol', 'RegExp', 'Error', 'URLSearchParams', 'URL', 'Image', 'Audio', 'Blob', 'console', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'addEventListener', 'removeEventListener', 'getComputedStyle', 'matchMedia', 'innerWidth', 'innerHeight', 'localStorage', 'sessionStorage', 'speechSynthesis', 'SpeechSynthesisUtterance', 'AudioContext', 'webkitAudioContext', 'performance', 'Infinity', 'NaN', 'undefined', 'parseInt', 'parseFloat', 'isNaN', 'encodeURIComponent', 'decodeURIComponent', 'atob', 'btoa', 'fetch', 'MutationObserver', 'ResizeObserver', 'PointerEvent', 'Event', 'CustomEvent', 'HTMLElement', 'Element', 'Node', 'self', 'globalThis', 'devicePixelRatio', 'screen', 'history', 'Reloj', 'EducaVoz', 'VozComun', 'AUDIOS_VOZ', 'Intl', 'Uint8Array', 'Float32Array', 'TextEncoder', 'arguments', 'this']);

const norm = c => c.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\\/])\/\/.*$/gm, '$1').replace(/\s+/g, '');
function nombre(n) {
  if (n.type === 'FunctionDeclaration') return n.id.name;
  if (n.type === 'VariableDeclaration' && n.declarations.every(d => d.id.type === 'Identifier')) return n.kind + ' ' + n.declarations.map(d => d.id.name).join(',');
  return null;
}
const declarados = n => n.type === 'FunctionDeclaration' ? [n.id.name] : n.declarations.map(d => d.id.name);
// identificadores que se leen al evaluar el valor inicial (no dentro de funciones)
function usaAlEvaluar(n) {
  if (n.type === 'FunctionDeclaration') return [];
  const usados = new Set();
  const visitar = (x, padre, clave) => {
    if (!x || typeof x.type !== 'string') return;
    if (/Function/.test(x.type)) return;   // el cuerpo de una función se evalúa al llamarla
    if (x.type === 'Identifier') {
      if (padre && ((padre.type === 'MemberExpression' && clave === 'property' && !padre.computed) || (padre.type === 'Property' && clave === 'key' && !padre.computed) || (padre.type === 'MethodDefinition' && clave === 'key'))) return;
      usados.add(x.name); return;
    }
    for (const k of Object.keys(x)) { const v = x[k]; if (Array.isArray(v)) v.forEach(e => visitar(e, x, k)); else if (v && typeof v === 'object') visitar(v, x, k); }
  };
  for (const d of n.declarations) visitar(d.init, d, 'init');
  return [...usados];
}

// ── leer los juegos ──
const juegos = {};
for (const [k, f] of Object.entries(J)) {
  const ruta = path.join(RAIZ, 'modulos', f + '.html'), html = fs.readFileSync(ruta, 'utf8');
  if (html.includes('js/motor-juego.js') && !REVISAR) throw new Error(k + ': ya carga el motor común (este paso se corre una sola vez; para cambiar el motor, editar js/motor-juego*.js)');
  // el script principal: el que empieza con «const IMG =» (los datos de las imágenes) y trae el motor
  const ini = html.indexOf('<script>const IMG = ');
  if (ini < 0) throw new Error(k + ': no encuentro el script principal');
  const a = ini + '<script>'.length, b = html.indexOf('</script>', a), src = html.slice(a, b);
  const ast = acorn.parse(src, { ecmaVersion: 2023, sourceType: 'script' });
  const items = ast.body.map((n, i) => ({ n, i, nombre: nombre(n), codigo: src.slice(n.start, n.end), h: norm(src.slice(n.start, n.end)) }));
  const porNombre = {}; for (const it of items) if (it.nombre) porNombre[it.nombre] = it;
  // declarado antes en el mismo script (lo que el valor inicial puede usar sin problema si queda en el juego)
  juegos[k] = { ruta, html, a, b, src, items, porNombre, ast };
}

// ── elegir qué va a cada capa ──
const asignado = new Set(), capas = CAPAS.map(c => ({ ...c, items: [] }));
const enMotor = new Set();   // nombres ya en una capa anterior o en ésta (disponibles al evaluar)
for (const capa of capas) {
  const ref = juegos[capa.juegos[capa.juegos.length - 1]];   // el orden de 2G-M02 (o del último juego de la capa)
  for (const it of ref.items) {
    if (!it.nombre || asignado.has(it.nombre)) continue;
    if (!capa.juegos.every(k => juegos[k].porNombre[it.nombre] && juegos[k].porNombre[it.nombre].h === it.h)) continue;
    capa.items.push(it);
  }
  // sacar los que al evaluarse usan algo que no está en el motor ni es global (repetir hasta que no cambie)
  let cambio = true;
  while (cambio) {
    cambio = false;
    const disponibles = new Set([...enMotor, ...capa.items.flatMap(it => declarados(it.n))]);
    for (const it of [...capa.items]) {
      const falta = usaAlEvaluar(it.n).filter(x => !GLOBALES.has(x) && !disponibles.has(x));
      // y que lo usado esté declarado antes en el motor (const/let: si no, queda en la zona muerta)
      const antes = new Set([...enMotor]); for (const o of capa.items) { if (o === it) break; declarados(o.n).forEach(x => antes.add(x)); }
      const tarde = usaAlEvaluar(it.n).filter(x => disponibles.has(x) && !antes.has(x) && !capa.items.some(o => o.n.type === 'FunctionDeclaration' && o.n.id.name === x));
      if (falta.length || tarde.length) { capa.items.splice(capa.items.indexOf(it), 1); capa.fuera = (capa.fuera || []).concat([[it.nombre, [...falta, ...tarde]]]); cambio = true; }
    }
  }
  capa.items.forEach(it => { asignado.add(it.nombre); declarados(it.n).forEach(x => enMotor.add(x)); });
}

// ── informe ──
const kb = n => (n / 1024).toFixed(1) + ' KB';
const resumen = { capas: capas.map(c => ({ archivo: c.archivo, juegos: c.juegos.map(k => J[k].slice(0, 6)), declaraciones: c.items.map(it => it.nombre), bytes: c.items.reduce((s, it) => s + it.codigo.length, 0), quedanEnElJuego: c.fuera || [] })) };
for (const c of resumen.capas) console.log(`${c.archivo}: ${c.declaraciones.length} declaraciones, ${kb(c.bytes)} (${c.juegos.join(', ')})` + (c.quedanEnElJuego.length ? `; quedan en el juego por el orden de carga: ${c.quedanEnElJuego.map(x => x[0]).join(', ')}` : ''));
if (REVISAR) { console.log(JSON.stringify(resumen.capas.map(c => [c.archivo, c.declaraciones]), null, 1)); process.exit(0); }

// ── escribir las capas ──
for (const c of capas) {
  const cuerpo = c.items.map(it => it.codigo).join('\n');
  const cabecera = `/* Motor común de los juegos de Educaplay Primaria (C-02, 9/12/2026): ${c.titulo}.\n` +
    `   Lo arma herramientas/peso-y-motor-12-09/armar_motor.js sacando de cada juego el código que era IGUAL. Para cambiar algo de\n` +
    `   acá, cambiarlo acá (vale para ${c.juegos.map(k => J[k].slice(0, 6)).join(', ')}). Lo que un juego hace distinto sigue en su HTML.\n` +
    `   Se carga como script clásico antes del script principal del juego: comparte con él las mismas variables globales. */\n`;
  fs.writeFileSync(path.join(RAIZ, c.archivo), cabecera + cuerpo + '\n');
}
// ── sacar del juego y cargar las capas ──
for (const [k, g] of Object.entries(juegos)) {
  const mias = capas.filter(c => c.juegos.includes(k));
  const quitar = new Set(mias.flatMap(c => c.items.map(it => it.nombre)));
  // quitar de atrás para adelante, con el salto de línea que sigue
  let src = g.src;
  const sacar = g.items.filter(it => quitar.has(it.nombre)).sort((x, y) => y.n.start - x.n.start);
  for (const it of sacar) { let fin = it.n.end; if (src[fin] === '\n') fin++; src = src.slice(0, it.n.start) + src.slice(fin); }
  // las capas van en un script aparte, antes del principal; IMG y los datos del principio quedan en el principal,
  // así que el motor no puede usarlos al cargar (ya lo comprobó la selección de arriba)
  const etiquetas = mias.map(c => `<script src="../${c.archivo}?v=0"></script>`).join('\n') + '   <!-- C-02: motor común (herramientas/peso-y-motor-12-09/armar_motor.js) -->\n';
  const ini = g.a - '<script>'.length;
  const html = g.html.slice(0, ini) + etiquetas + '<script>' + src + g.html.slice(g.b);
  fs.writeFileSync(g.ruta, html);
  console.log(`${J[k]}: ${sacar.length} declaraciones al motor, ${kb(g.html.length)} → ${kb(html.length)}`);
}
fs.writeFileSync(path.join(__dirname, 'datos/motor.json'), JSON.stringify(resumen, null, 1));
