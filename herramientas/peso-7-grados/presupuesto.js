// Presupuesto de peso (regla del proyecto desde el 9/12/2026; ver LEEME.md, «Peso: presupuesto por módulo y por grado»).
// Revisa cada módulo abierto contra los límites y AVISA cuando se pasa: nunca hace fallar la verificación.
//   node herramientas/peso-7-grados/presupuesto.js          (también lo corre herramientas/verificar.js)
//   const { revisar } = require('./presupuesto.js'); revisar() → { avisos: [...], modulos: {...} }
// Mide lo que se guarda para jugar sin red (modulos/recursos-<módulo>/precarga.json: lo que baja un chico para el
// módulo entero), más los archivos propios de cada carpeta de recursos y los materiales PDF. Sin dependencias.
const fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '../..');
const KB = 1024, MB = 1024 * 1024;

// ── los límites (si se cambian, cambiar también LEEME.md y herramientas/etapa3/DISENO_IMAGENES_1ER_GRADO.html) ──
const LIMITES = {
  moduloTotal: 5 * MB,        // precarga del módulo (juego entero, sin red). Meta: 4 MB
  moduloVoces: 2.5 * MB,      // todas las voces del módulo
  moduloImagenes: 2 * MB,     // todas las imágenes del módulo (las que se bajan: un formato por imagen)
  moduloVideo: 300 * KB,      // videos dentro del juego
  moduloCodigo: 450 * KB,     // código propio: HTML del juego, js/modulo-*.js e índices json/js, sin comprimir (meta con el motor común: 250 KB)
  voz: 60 * KB,               // cada frase (≈ 15 s a 32 kbps)
  imagen: 250 * KB,           // cualquier imagen (fondo ≤ 150 KB, personaje u objeto ≤ 60 KB: ver LEEME)
  imagenLado: 8192,           // px por lado (tiras de cuadros incluidas): más, y algunos celulares no la dibujan
  imagenPx: 4e6,              // píxeles en total (≈ 16 MB de memoria al abrirla); un fondo de 1920 × 1080 son 2,1 millones
  video: 150 * KB,            // cada clip
  pdf: 1.5 * MB,              // cada material para imprimir (no lo baja el chico)
  grado: 50 * MB              // suma de las precargas de los módulos de un grado (caché sin red de un grado)
};

const ext = r => path.extname(r).slice(1).toLowerCase();
const tipo = r => { const e = ext(r);
  if (['webp', 'avif', 'png', 'jpg', 'jpeg', 'svg', 'gif'].includes(e)) return 'imagenes';
  if (['mp3', 'ogg', 'opus', 'm4a'].includes(e)) return 'voces';
  if (['webm', 'mp4'].includes(e)) return 'video';
  if (['woff2', 'woff', 'ttf'].includes(e)) return 'fuentes';
  return 'codigo'; };

// dimensiones sin dependencias: WebP (VP8X, VP8, VP8L), AVIF (caja ispe) y PNG
function lado(archivo) {
  try {
    const b = fs.readFileSync(archivo), e = ext(archivo);
    if (e === 'webp' && b.toString('ascii', 8, 12) === 'WEBP') {
      const c = b.toString('ascii', 12, 16);
      if (c === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
      if (c === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
      if (c === 'VP8L') { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
    }
    if (e === 'avif') { const i = b.indexOf('ispe'); if (i > 0) return [b.readUInt32BE(i + 8), b.readUInt32BE(i + 12)]; }
    if (e === 'png') return [b.readUInt32BE(16), b.readUInt32BE(20)];
  } catch (err) {}
  return null;
}

function revisar() {
  const avisos = [], modulos = {}, grados = {};
  const nombre = r => path.relative(RAIZ, r);
  const carpetas = fs.readdirSync(path.join(RAIZ, 'modulos')).filter(d => /^recursos-\dg-m\d+$/.test(d));
  for (const d of carpetas) {
    const id = d.replace(/^recursos-(\d)g-m0?(\d+)$/, (_, g, n) => `${g}g-${String(n).padStart(2, '0')}`), grado = id[0];
    const lista = path.join(RAIZ, 'modulos', d, 'precarga.json');
    if (!fs.existsSync(lista)) continue;
    const rutas = [...new Set(JSON.parse(fs.readFileSync(lista, 'utf8')).rutas.map(r => r.split('?')[0]))];
    const suma = { total: 0, voces: 0, imagenes: 0, video: 0, codigo: 0, fuentes: 0, codigoPropio: 0, comun: 0 };
    for (const r of rutas) {
      const f = path.join(RAIZ, r); if (!fs.existsSync(f)) continue;
      const b = fs.statSync(f).size, t = tipo(r); suma.total += b; suma[t] += b;
      const propio = r.startsWith(`modulos/${d}/`) || /^modulos\/[^/]+\.html$/.test(r) || /^js\/modulo-/.test(r);
      if (!propio) suma.comun += b; else if (t === 'codigo') suma.codigoPropio += b;
      if (t === 'voces' && b > LIMITES.voz) avisos.push(`${id}: voz de ${Math.round(b / KB)} KB (límite ${LIMITES.voz / KB} KB): ${r}`);
      if (t === 'video' && b > LIMITES.video) avisos.push(`${id}: video de ${Math.round(b / KB)} KB (límite ${LIMITES.video / KB} KB): ${r}`);
      if (t === 'imagenes') {
        if (b > LIMITES.imagen) avisos.push(`${id}: imagen de ${Math.round(b / KB)} KB (límite ${LIMITES.imagen / KB} KB): ${r}`);
        const l = lado(f); if (l && (Math.max(...l) > LIMITES.imagenLado || l[0] * l[1] > LIMITES.imagenPx)) avisos.push(`${id}: imagen de ${l[0]}×${l[1]} px (límite ${LIMITES.imagenLado} px por lado y ${LIMITES.imagenPx / 1e6} millones de px): ${r}`);
      }
    }
    // la precarga lista los dos formatos de una misma imagen (AVIF y WebP de respaldo): el chico baja uno solo
    const stems = {}; for (const r of rutas) if (/\.(avif|webp)$/.test(r)) (stems[r.replace(/\.(avif|webp)$/, '')] ||= []).push(r);
    let doble = 0; for (const g of Object.values(stems)) if (g.length > 1) { const w = g.find(x => x.endsWith('.webp')); if (w && fs.existsSync(path.join(RAIZ, w))) doble += fs.statSync(path.join(RAIZ, w)).size; }
    suma.imagenesBajadas = suma.imagenes - doble;
    // voces de la carpeta que la precarga no lista (no se guardan sin red: se piden con red o sobran)
    const dirV = path.join(RAIZ, 'modulos', d, 'voces');
    if (fs.existsSync(dirV)) { const enLista = new Set(rutas.map(r => path.basename(r))); const fuera = fs.readdirSync(dirV).filter(f => /\.(mp3|ogg|opus|webm)$/.test(f) && !enLista.has(f)); if (fuera.length) suma.vocesFueraDePrecarga = fuera.length; }
    const chequeo = (k, lim, txt) => { if (suma[k] > lim) avisos.push(`${id}: ${txt} ${(suma[k] / MB).toFixed(2)} MB (límite ${(lim / MB).toFixed(2)} MB)`); };
    chequeo('total', LIMITES.moduloTotal, 'el módulo entero (precarga) pesa');
    chequeo('voces', LIMITES.moduloVoces, 'las voces suman');
    chequeo('imagenesBajadas', LIMITES.moduloImagenes, 'las imágenes suman');
    chequeo('video', LIMITES.moduloVideo, 'los videos suman');
    chequeo('codigoPropio', LIMITES.moduloCodigo, 'el código propio (juego + js del módulo) suma');
    modulos[id] = suma; grados[grado] = (grados[grado] || 0) + suma.total;
  }
  for (const [g, b] of Object.entries(grados)) if (b > LIMITES.grado) avisos.push(`${g}.º grado: la caché sin red de sus módulos suma ${(b / MB).toFixed(1)} MB (límite ${LIMITES.grado / MB} MB)`);
  const mat = path.join(RAIZ, 'materiales');
  for (const f of fs.readdirSync(mat).filter(f => f.endsWith('.pdf'))) { const b = fs.statSync(path.join(mat, f)).size; if (b > LIMITES.pdf) avisos.push(`material ${f}: ${(b / MB).toFixed(2)} MB (límite ${LIMITES.pdf / MB} MB)`); }
  return { limites: LIMITES, modulos, grados, avisos };
}

function informar() {
  const r = revisar(), M = b => (b / MB).toFixed(2);
  console.log('Presupuesto de peso (sólo avisa; límites en herramientas/peso-7-grados/presupuesto.js y LEEME.md)');
  for (const [id, s] of Object.entries(r.modulos)) console.log(`  ${id}: ${M(s.total)} MB sin red (voces ${M(s.voces)} · imágenes ${M(s.imagenesBajadas)} · video ${M(s.video)} · código propio ${M(s.codigoPropio)} · lo común del sitio ${M(s.comun)} · fuentes ${M(s.fuentes)})${s.total > LIMITES.moduloTotal ? '  ← se pasa' : ''}`);
  for (const [g, b] of Object.entries(r.grados)) console.log(`  ${g}.º grado: ${M(b)} MB sin red con ${Object.keys(r.modulos).filter(k => k[0] === g).length} módulo(s)`);
  if (r.avisos.length) {
    const resumen = {}; for (const a of r.avisos) { const k = a.replace(/: imagen de \d+×\d+ px.*/, ': imagen demasiado grande en píxeles').replace(/:.*?(voz|imagen|video) de .*/, ': $1 sobre el límite de peso'); resumen[k] = (resumen[k] || 0) + 1; }
    console.log(`  AVISO: ${r.avisos.length} cosas se pasan del presupuesto (no frena la verificación):`);
    for (const [k, n] of Object.entries(resumen)) console.log('    · ' + k + (n > 1 ? ` (${n})` : ''));
    if (process.argv.includes('--detalle')) for (const a of r.avisos) console.log('      ' + a);
    else console.log('    (node herramientas/peso-7-grados/presupuesto.js --detalle para verlos uno por uno)');
  } else console.log('  Todo dentro del presupuesto.');
  return r;
}

module.exports = { revisar, informar, LIMITES };
if (require.main === module) informar();
