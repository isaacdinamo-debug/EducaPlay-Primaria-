// Frases nuevas que dice el sitio por los módulos de los docentes del 9/12 (mapas de 1.º y 2.º): la misión del mapa
// de 2.º («Kapi y el mensaje del viento»), lo que se dice al tocar cada lugar (abierto o «en proceso») y las anota en
// el catálogo del sitio (arte/voces/catalogo.json) si todavía no tienen audio. Después:
//   python3 herramientas/generar_voces.py --ids <los id que imprime>
// Kapi, Tatarendy y el narrador con sus voces fijas (clones); Yvoty, la voz del elenco del sitio (reparto «yvoty»).
const fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
const raiz = path.resolve(__dirname, '..', '..');
const ctx = { window: { addEventListener() {}, matchMedia: () => ({ matches: false }) }, document: { addEventListener() {}, querySelector: () => null }, navigator: {}, console };
vm.createContext(ctx);
vm.runInContext(['arte', 'datos', 'modulo-1g-m01', 'modulo-1g-m02', 'modulo-2g-m01', 'modulo-2g-m02'].map(f => fs.readFileSync(path.join(raiz, 'js', f + '.js'), 'utf8')).join('\n').replace(/'use strict';/g, '') + '\nglobalThis.__x={WORLDS,MODS};', ctx);
const { WORLDS, MODS } = ctx.__x;
const VOZ = { kapi: 'kapi-juego', guacamayo: 'guacamayo-juego', narrador: 'narrador-juego' };
const frases = [];
for (const g of [1, 2]) {
  const w = WORLDS[g];
  frases.push(['kapi', w.mission], ['kapi', w.mission + ' Tocá un lugar del mapa para conocer su aventura.']);
  for (const n of w.nodes) {
    const pj = n.guia || w.avatar;
    if (n.soon) frases.push([pj, n.zone + '. ' + n.blurb + ' Volvé pronto.']);
    else { const m = MODS[n.mod]; frases.push([pj, m.title + '. ' + m.blurb], [pj, m.title + '. ' + m.blurb + ' Tocá Entrar para jugar.']); }
  }
}
const archivo = path.join(raiz, 'arte', 'voces', 'catalogo.json');
const cat = JSON.parse(fs.readFileSync(archivo, 'utf8'));
const ya = new Set(cat.map(x => x.personaje + '|' + x.texto));
const nuevos = [];
for (const [p, t0] of frases) {
  const t = t0.normalize('NFC').replace(/\s+/g, ' ').trim(), k = p + '|' + t;
  if (ya.has(k)) continue; ya.add(k);
  const id = crypto.createHash('sha256').update(k).digest('hex').slice(0, 16);
  cat.push({ id, personaje: p, texto: t, voz: VOZ[p] || p, origen: 'mapas de 1.º y 2.º (9/12, herramientas/modulos-docentes-12-09/frases_sitio.js)' });
  nuevos.push(id); console.log(id, p, '|', t);
}
fs.writeFileSync(archivo, JSON.stringify(cat, null, 2) + '\n');
console.log(nuevos.length + ' frases nuevas. --ids ' + nuevos.join(','));
