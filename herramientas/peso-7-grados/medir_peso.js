// Peso del sitio (9/12/2026, pedido «el juego tiene que ser liviano»).
// Arma dos árboles desde HEAD con la misma lista de publicación que publicar_pages.sh:
//   local     = [sitio] − [sitio-excluir]                     (los cuatro módulos de la copia local)
//   publicado = lo anterior pasado por arbol_publicado.py      (sólo [modulos-publicados], hoy 1g-01)
// y los desglosa por tipo (imágenes, voces, video, fuentes, código, documentos) y por módulo (o común),
// con detalle de voces (duración, kbps), imágenes (dimensiones), precargas y duplicados.
//   node herramientas/peso-7-grados/medir_peso.js        → herramientas/peso-7-grados/datos/estatico.json
// No modifica el sitio ni el índice de git (usa un índice aparte). Necesita ffprobe en el PATH.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os'), { execSync } = require('child_process');
const RAIZ = path.resolve(__dirname, '../..');
const SALIDA = process.env.MEDIR_OUT || path.join(__dirname, 'datos/estatico.json');
const sh = (c, env) => execSync(c, { cwd: RAIZ, maxBuffer: 1 << 28, env: { ...process.env, ...env }, shell: '/bin/bash' }).toString();

// ── la lista de publicación ──
const LISTA = fs.readFileSync(path.join(RAIZ, 'herramientas/publicacion.txt'), 'utf8');
const seccion = n => { const r = []; let en = false; for (const l of LISTA.split(/\r?\n/)) { if (/^\[/.test(l)) { en = l.trim() === '[' + n + ']'; continue; } if (en && l.trim() && !/^\s*#/.test(l)) r.push(l.trim()); } return r; };
const q = s => "'" + s.replace(/'/g, "'\\''") + "'";

// ── los dos árboles (índice temporal) ──
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'peso-'));
const IDX = path.join(TMP, 'indice'), env = { GIT_INDEX_FILE: IDX };
sh(`git read-tree --empty && git ls-tree -r -z HEAD -- ${seccion('sitio').map(q).join(' ')} | git update-index -z --index-info`, env);
for (const x of seccion('sitio-excluir')) sh(`git rm -r -q --cached --ignore-unmatch -- ${q(x)}`, env);
const ARBOL_LOCAL = sh('git write-tree', env).trim();
sh('python3 herramientas/arbol_publicado.py', env);
const ARBOL_PUB = sh('git write-tree', env).trim();
const DIR_PUB = path.join(TMP, 'pub'); fs.mkdirSync(DIR_PUB);
sh(`git archive ${ARBOL_PUB} | tar -x -C ${q(DIR_PUB)}`);
const listar = arbol => sh(`git ls-tree -r -l ${arbol}`).trim().split('\n').map(l => { const m = l.match(/^\S+ \S+ (\S+)\s+(\d+)\t(.*)$/); return { hash: m[1], bytes: +m[2], ruta: m[3] }; });
const local = listar(ARBOL_LOCAL), pub = listar(ARBOL_PUB);

// ── clasificación ──
const ext = r => path.extname(r).slice(1).toLowerCase();
function tipo(r) {
  const e = ext(r);
  if (['webp', 'avif', 'png', 'jpg', 'jpeg', 'svg', 'gif'].includes(e)) return 'imagenes';
  if (e === 'mp3' || e === 'ogg' || e === 'opus' || e === 'm4a') return /\/voces\//.test(r) ? 'voces' : 'sonidos';
  if (e === 'webm' || e === 'mp4') return 'video';
  if (e === 'woff2' || e === 'woff' || e === 'ttf') return 'fuentes';
  if (e === 'pdf') return 'documentos';
  if (['html', 'js', 'css'].includes(e)) return 'codigo';
  return 'datos';   // json, csv (precargas, catálogos)
}
// lo propio de cada módulo: [modulos-archivos] más lo del 1g-01 (que no figura ahí porque siempre se publica)
const PROPIO = seccion('modulos-archivos').map(l => l.split(' ')).map(([m, p]) => [m, p.replace(/^:\(glob\)/, '')]).concat([
  ['1g-01', 'modulos/1G-M01-tesoros-en-el-ibera.html'], ['1g-01', 'modulos/recursos-1g-m01'], ['1g-01', 'js/modulo-1g-m01.js'],
  ['1g-01', 'js/guia_docentes_1g01.js'], ['1g-01', 'materiales/tarjetas-tesoros-en-el-ibera.*'], ['1g-01', 'arte/voces/guion-1g01.csv']]);
const glob = p => new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*') + '(/|$)');
const REGLAS = PROPIO.map(([m, p]) => [m, glob(p)]);
const modulo = r => (REGLAS.find(([, re]) => re.test(r)) || ['comun'])[0];
// dentro de lo común, de qué parte del sitio es
function parte(r) {
  if (/^arte\/voces\//.test(r)) return 'banco de voces (arte/voces)';
  if (/^arte\/(bienvenida|companeros-video)\//.test(r)) return 'bienvenida y compañeros (video)';
  if (/^arte\//.test(r)) return 'arte del sitio (mapas, personajes, secciones)';
  if (/^materiales\//.test(r)) return 'materiales imprimibles';
  if (/^fuentes\//.test(r)) return 'fuentes del sitio';
  return 'código del sitio';
}

function resumen(lista) {
  const porTipo = {}, porModulo = {}, matriz = {}, porParte = {};
  for (const f of lista) {
    const t = tipo(f.ruta), m = modulo(f.ruta);
    (porTipo[t] ||= { n: 0, bytes: 0 }); porTipo[t].n++; porTipo[t].bytes += f.bytes;
    (porModulo[m] ||= { n: 0, bytes: 0 }); porModulo[m].n++; porModulo[m].bytes += f.bytes;
    ((matriz[m] ||= {})[t] ||= 0); matriz[m][t] += f.bytes;
    if (m === 'comun') { const p = parte(f.ruta); ((porParte[p] ||= {})[t] ||= 0); porParte[p][t] += f.bytes; }
  }
  return { archivos: lista.length, bytes: lista.reduce((a, f) => a + f.bytes, 0), porTipo, porModulo, matriz, porParteComun: porParte };
}

// ── voces y video (ffprobe) ──
function sonda(ruta) {
  try {
    const o = JSON.parse(execSync(`ffprobe -v error -show_entries format=duration,bit_rate:stream=codec_name,sample_rate,channels,width,height -of json ${q(path.join(RAIZ, ruta))}`).toString());
    const s = (o.streams || [])[0] || {}; return { seg: +(+o.format.duration || 0).toFixed(2), kbps: Math.round((+o.format.bit_rate || 0) / 1000), hz: +s.sample_rate || null, canales: s.channels || null, ancho: s.width || null, alto: s.height || null, codec: s.codec_name };
  } catch (e) { return {}; }
}
const voces = local.filter(f => tipo(f.ruta) === 'voces').map(f => ({ ...f, modulo: modulo(f.ruta), ...sonda(f.ruta) }));
const grupoVoces = {};
for (const v of voces) {
  const k = path.dirname(v.ruta); const g = (grupoVoces[k] ||= { n: 0, bytes: 0, seg: 0, hz: {}, kbps: [] });
  g.n++; g.bytes += v.bytes; g.seg += v.seg || 0; g.hz[v.hz] = (g.hz[v.hz] || 0) + 1; g.kbps.push(v.kbps);
}
for (const g of Object.values(grupoVoces)) { g.seg = +g.seg.toFixed(1); g.kbpsMedio = Math.round(g.bytes * 8 / 1000 / g.seg); g.KBporVoz = Math.round(g.bytes / g.n / 1024); g.segPorVoz = +(g.seg / g.n).toFixed(1); g.kbpsMax = Math.max(...g.kbps); delete g.kbps; }
const videos = local.filter(f => tipo(f.ruta) === 'video').map(f => ({ ruta: f.ruta, bytes: f.bytes, modulo: modulo(f.ruta), ...sonda(f.ruta) }));

// ── imágenes (dimensiones con ffprobe; svg sin medir) ──
const imagenes = local.filter(f => tipo(f.ruta) === 'imagenes').map(f => { const s = ext(f.ruta) === 'svg' ? {} : sonda(f.ruta); return { ruta: f.ruta, bytes: f.bytes, modulo: modulo(f.ruta), ancho: s.ancho, alto: s.alto }; });
// pares webp+avif de la misma imagen: se baja uno solo (el navegador elige con <picture> o image-set)
const stem = r => r.replace(/\.(webp|avif|png|jpg)$/, '');
const conAvif = new Set(imagenes.filter(i => /\.avif$/.test(i.ruta)).map(i => stem(i.ruta)));
const pares = imagenes.filter(i => /\.webp$/.test(i.ruta) && conAvif.has(stem(i.ruta)));
const umbrales = [50, 100, 150, 200, 300].map(kb => ({ kb, n: imagenes.filter(i => i.bytes > kb * 1024).length }));

// ── precarga de cada módulo (lo que guarda el service worker para jugar sin red) ──
const porRuta = new Map(local.map(f => [f.ruta, f]));
const precargas = {};
for (const f of local.filter(f => /precarga\.json$/.test(f.ruta))) {
  const { rutas } = JSON.parse(fs.readFileSync(path.join(RAIZ, f.ruta), 'utf8'));
  const l = rutas.map(r => r.split('?')[0]).map(r => porRuta.get(r)).filter(Boolean);
  const pt = {}; for (const x of l) pt[tipo(x.ruta)] = (pt[tipo(x.ruta)] || 0) + x.bytes;
  const propio = l.filter(x => modulo(x.ruta) !== 'comun').reduce((a, x) => a + x.bytes, 0);
  precargas[modulo(f.ruta)] = { rutas: rutas.length, encontradas: l.length, bytes: l.reduce((a, x) => a + x.bytes, 0), propio, comun: l.reduce((a, x) => a + x.bytes, 0) - propio, porTipo: pt };
}

// ── duplicados por contenido (mismo blob de git en varias rutas) ──
const porHash = {}; for (const f of local) (porHash[f.hash] ||= []).push(f);
const duplicados = Object.values(porHash).filter(g => g.length > 1).map(g => ({ bytes: g[0].bytes, extra: g[0].bytes * (g.length - 1), rutas: g.map(x => x.ruta) })).sort((a, b) => b.extra - a.extra);

// ── git: lo que pesa la historia ──
const objetos = sh('git count-objects -v').split('\n').reduce((o, l) => { const [k, v] = l.split(': '); if (k) o[k] = +v; return o; }, {});

const out = {
  fecha: new Date().toISOString(), commit: sh('git rev-parse --short HEAD').trim(),
  publicados: seccion('modulos-publicados'),
  local: resumen(local), publicado: resumen(pub),
  voces: { total: voces.length, segundos: +voces.reduce((a, v) => a + (v.seg || 0), 0).toFixed(1), porCarpeta: grupoVoces,
    mayores: voces.sort((a, b) => b.bytes - a.bytes).slice(0, 15).map(v => [v.ruta, Math.round(v.bytes / 1024), v.seg, v.kbps, v.hz]) },
  videos: videos.sort((a, b) => b.bytes - a.bytes),
  imagenes: { total: imagenes.length, bytes: imagenes.reduce((a, i) => a + i.bytes, 0), umbrales,
    paresWebpAvif: { n: pares.length, bytesWebpDeMas: pares.reduce((a, i) => a + i.bytes, 0) },
    mayores: imagenes.sort((a, b) => b.bytes - a.bytes).slice(0, 25).map(i => [i.ruta, Math.round(i.bytes / 1024), i.ancho, i.alto]),
    anchoMax: imagenes.filter(i => i.ancho).sort((a, b) => b.ancho - a.ancho).slice(0, 10).map(i => [i.ruta, i.ancho, i.alto, Math.round(i.bytes / 1024)]) },
  precargas,
  duplicados: { n: duplicados.length, bytesDeMas: duplicados.reduce((a, d) => a + d.extra, 0), mayores: duplicados.slice(0, 15) },
  git: { packMB: +(objetos['size-pack'] / 1024).toFixed(1), sueltosMB: +(objetos.size / 1024).toFixed(1), objetos: objetos['in-pack'] + objetos.count }
};
fs.mkdirSync(path.dirname(SALIDA), { recursive: true });
fs.writeFileSync(SALIDA, JSON.stringify(out, null, 1));
fs.rmSync(TMP, { recursive: true, force: true });
const MB = b => (b / 1048576).toFixed(2) + ' MB';
console.log('local', MB(out.local.bytes), out.local.archivos, 'archivos · publicado', MB(out.publicado.bytes), out.publicado.archivos, 'archivos');
for (const [k, v] of Object.entries(out.local.porModulo)) console.log('  ', k, MB(v.bytes));
for (const [k, v] of Object.entries(out.local.porTipo)) console.log('  ', k, MB(v.bytes));
for (const [k, v] of Object.entries(precargas)) console.log('  precarga', k, MB(v.bytes), 'propio', MB(v.propio));
