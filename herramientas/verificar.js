#!/usr/bin/env node
// Una entrada para las comprobaciones del sitio y del juego.
const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');
const RAIZ = path.resolve(__dirname, '..');
const completo = process.argv.includes('--completo');
const rapido = process.argv.includes('--rapido');
if (!completo && !rapido) { console.error('Uso: node herramientas/verificar.js --rapido|--completo'); process.exit(2); }
let fallos = 0;

function correr(nombre, programa, args, entorno = {}) {
  console.log('\n' + nombre);
  const r = spawnSync(programa, args, { cwd: RAIZ, env: { ...process.env, ...entorno }, stdio: 'inherit' });
  if (r.status !== 0) { console.error('FALLÓ: ' + nombre + ' (código ' + r.status + ')'); fallos++; }
}
/* C-08: prueba estática de las voces del juego. Cada frase literal que el juego dice (decir('quien','…') y los
   diálogos ['quien','…']) tiene su mp3 en el índice único recursos-1g-m01/voces/voces.js, cada entrada del índice
   apunta a un archivo que existe y cada mp3 de la carpeta tiene su frase. */
function vocesEstaticas() {
  const vm = require('vm');
  const juego = fs.readFileSync(path.join(RAIZ, 'modulos/1G-M01-tesoros-en-el-ibera.html'), 'utf8');
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(RAIZ, 'modulos/recursos-1g-m01/voces/voces.js'), 'utf8').replace('const AUDIOS_VOZ', 'AUDIOS_VOZ'), ctx);
  const A = ctx.AUDIOS_VOZ, clave = { narrador: 'narrador', kapi: 'kapi', tata: 'guacamayo' };
  const norm = t => t.normalize('NFC').replace(/\s+/g, ' ').trim();
  const frases = new Set([...juego.matchAll(/(?:decir\(|\[)'(kapi|tata|narrador)',\s*'((?:[^'\\]|\\.)*)'/g)].map(m => clave[m[1]] + '|' + norm(m[2].replace(/\\'/g, "'"))));
  const sinMp3 = [...frases].filter(k => !A[k]);
  const rotas = Object.entries(A).filter(([, v]) => !fs.existsSync(path.join(RAIZ, 'modulos', v))).map(([k]) => k);
  const usados = new Set(Object.values(A).map(v => path.basename(v)));
  const dir = path.join(RAIZ, 'modulos/recursos-1g-m01/voces');
  const sinFrase = fs.readdirSync(dir).filter(f => f.endsWith('.mp3') && !usados.has(f));
  console.log(`Voces del juego: ${frases.size} frases en el código, ${Object.keys(A).length} en el índice; frases sin mp3: ${sinMp3.length}; entradas sin archivo: ${rotas.length}; mp3 sin frase: ${sinFrase.length}`);
  if (sinMp3.length || rotas.length || sinFrase.length) { console.error([...sinMp3, ...rotas, ...sinFrase].join('\n')); fallos++; }
}
async function esperarPuerto(puerto) {
  for (let i = 0; i < 40; i++) {
    if (await new Promise(ok => http.get(`http://127.0.0.1:${puerto}/`, r => { r.resume(); ok(true); }).on('error', () => ok(false)))) return;
    await new Promise(ok => setTimeout(ok, 100));
  }
  throw new Error('No arrancó el servidor de pruebas');
}

(async () => {
  correr('Versiones', 'python3', ['herramientas/versionar.py', '--revisar']);
  vocesEstaticas();
  // Presupuesto de peso (9/12/2026, LEEME.md): sólo avisa cuando un módulo o un grado se pasa; no suma fallos.
  console.log('');
  try { require('./peso-7-grados/presupuesto.js').informar(); } catch (e) { console.log('Presupuesto de peso: no se pudo revisar (' + e.message + ')'); }
  correr('Vistas', process.execPath, ['herramientas/probar_vistas.js']);
  correr('Sonido', process.execPath, ['herramientas/probar_sonido.js']);
  if (completo) {
    const server = spawn(process.execPath, ['herramientas/auditoria-proyecto-2026-12/medir/servidor_pages.js', '8791'], { cwd: RAIZ, stdio: 'ignore' });
    try {
      await esperarPuerto(8791);
      correr('Juego en siete tamaños', process.execPath, ['herramientas/auditoria-m1/fase-b/probar_fase_b.js']);
    } finally { server.kill(); }
    correr('Voces en el sitio', process.execPath, ['herramientas/probar_voces.js', 'normal', 'sitio']);
    correr('Recorrido de rutas', process.execPath, ['herramientas/auditoria-proyecto-2026-12/medir/recorrer_sitio.js']);
    correr('Inventario', process.execPath, ['herramientas/auditoria-proyecto-2026-12/medir/inventario.js']);
    const inv = require('./auditoria-proyecto-2026-12/despues/datos/inventario.json').publicado;
    const medicion = require('./auditoria-proyecto-2026-12/despues/datos/rutas.json');
    const rutas = medicion.rutas;
    const errores = rutas.reduce((n, r) => n + (r.errores?.length || 0) + (r.fallidos?.length || 0), 0);
    const axe = rutas.reduce((n, r) => n + (r.axe || []).reduce((s, a) => s + a.n, 0), 0);
    console.log('\nMétrica                         Valor    Base');
    console.log(`Archivos publicados             ${inv.archivos}      859`);
    console.log(`Peso publicado (MB)             ${(inv.bytes / 1048576).toFixed(2)}    64.98`);
    console.log(`Errores y pedidos fallidos      ${errores}        0`);
    console.log(`Hallazgos axe                   ${axe}        7`);
    console.log(`Enlaces rotos                   ${medicion.enlacesRotos.length}        0`);
    if (errores || axe > 7 || medicion.enlacesRotos.length) fallos++;
  }
  process.exitCode = fallos ? 1 : 0;
})().catch(e => { console.error(e); process.exitCode = 1; });
