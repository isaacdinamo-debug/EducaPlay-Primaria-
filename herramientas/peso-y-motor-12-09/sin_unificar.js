// Después de armar el motor: qué piezas con el mismo nombre siguen en dos o más juegos con código distinto
// (no se pudieron unificar sin cambiar el comportamiento) y cuánto se parecen. → datos/sin-unificar.json
const acorn = require('acorn'), fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '../..');
const J = { '1G-M01': '1G-M01-tesoros-en-el-ibera', '1G-M02': '1G-M02-una-pista-una-aventura', '2G-M01': '2G-M01-cuidado-con-el-tronco-que-respira', '2G-M02': '2G-M02-mision-en-las-alturas' };
const norm = c => c.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\\/])\/\/.*$/gm, '$1').replace(/\s+/g, '');
const decl = {};
for (const [k, f] of Object.entries(J)) {
  const html = fs.readFileSync(path.join(RAIZ, 'modulos', f + '.html'), 'utf8'), a = html.indexOf('<script>const IMG = ') + 8, src = html.slice(a, html.indexOf('</script>', a));
  for (const n of acorn.parse(src, { ecmaVersion: 2023 }).body) {
    const nom = n.type === 'FunctionDeclaration' ? n.id.name : n.type === 'VariableDeclaration' ? n.declarations.map(d => d.id.name).join(',') : null;
    if (nom) (decl[nom] ||= {})[k] = norm(src.slice(n.start, n.end));
  }
}
// parecido: coeficiente de Dice sobre las palabras y signos del código (1 = mismas piezas, en cualquier orden)
const fichas = s => { const m = new Map(); for (const t of s.match(/[A-Za-z_$][\w$]*|\d+|\S/g) || []) m.set(t, (m.get(t) || 0) + 1); return m; };
const parecido = (a, b) => { const A = fichas(a), B = fichas(b); let c = 0, n = 0; A.forEach((v, k) => { c += Math.min(v, B.get(k) || 0); n += v; }); B.forEach(v => n += v); return 2 * c / n; };
const filas = [];
for (const [nom, por] of Object.entries(decl)) {
  const ks = Object.keys(por); if (ks.length < 2) continue;
  if (new Set(Object.values(por)).size === 1) continue;
  let min = 1; for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) min = Math.min(min, parecido(por[ks[i]], por[ks[j]]));
  filas.push({ nombre: nom, juegos: ks, kb: +(Math.max(...Object.values(por).map(x => x.length)) / 1024).toFixed(1), parecido: +min.toFixed(2) });
}
filas.sort((a, b) => b.kb - a.kb);
fs.writeFileSync(path.join(__dirname, 'datos/sin-unificar.json'), JSON.stringify(filas, null, 1));
console.log(`${filas.length} piezas con el mismo nombre y código distinto en 2 o más juegos (${filas.reduce((s, f) => s + f.kb, 0).toFixed(0)} KB)`);
for (const f of filas.slice(0, 30)) console.log(`  ${f.nombre} [${f.juegos.join(', ')}] ${f.kb} KB, parecido ${f.parecido}`);
