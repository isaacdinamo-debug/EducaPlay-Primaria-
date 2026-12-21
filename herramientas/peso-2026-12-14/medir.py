#!/usr/bin/env python3
"""Peso del sitio publicable y proyección a 1.º–7.º grado (14/12/2026, ítem 177 «bajar el peso del sitio»).

Mide un commit (por defecto HEAD) con la misma lista de publicación que publicar_pages.sh ([sitio] − [sitio-excluir] de
herramientas/publicacion.txt), sin tocar el árbol de trabajo, y reparte cada archivo en «común» o en el módulo dueño:
  modulos/<1G-M01…>.html, modulos/recursos-1g-m01/**, js/modulo-1g-m01.js, js/guia_docentes_1g01.js,
  materiales/<pdf y html del módulo>  → 1g-01 (y así con cada módulo). Las imágenes de materiales/img van a común.
Las precargas (lo que guarda un chico para jugar sin red) salen de modulos/recursos-*/precarga.json de ese commit.

  python3 herramientas/peso-2026-12-14/medir.py [commit] [salida.json]

Proyección (mismo modelo que la auditoría B): 7 grados × 10 módulos = 70 módulos;
  sitio = común + 70 × propio medio;  grado sin red = 10 × precarga media (suma, como presupuesto.js) y, aparte,
  lo que de verdad ocupa en la caché (lo común de la precarga una sola vez + 10 × lo propio).
MB en base 1024, como el verificador.
"""
import json, re, subprocess, sys, collections, pathlib

RAIZ = pathlib.Path(__file__).resolve().parents[2]
REF = sys.argv[1] if len(sys.argv) > 1 else 'HEAD'
SAL = sys.argv[2] if len(sys.argv) > 2 else None
MB = 1024 * 1024
git = lambda *a: subprocess.run(['git', *a], cwd=RAIZ, capture_output=True, check=True).stdout

lista = git('show', f'{REF}:herramientas/publicacion.txt').decode()
def seccion(n):
    r, en = [], False
    for l in lista.splitlines():
        if l.startswith('['): en = l.strip() == f'[{n}]'; continue
        if en and l.strip() and not l.lstrip().startswith('#'): r.append(l.strip())
    return r
INC, EXC = seccion('sitio'), seccion('sitio-excluir')
dentro = lambda r, ps: any(r == p or r.startswith(p + '/') for p in ps)

archivos = {}
for l in git('ls-tree', '-r', '-l', '-z', REF).decode().split('\0'):
    if not l: continue
    meta, ruta = l.split('\t', 1)
    if dentro(ruta, INC) and not dentro(ruta, EXC):
        archivos[ruta] = int(meta.split()[3])

MOD = {'1g-01': ('1G-M01', 'tesoros-en-el-ibera'), '1g-02': ('1G-M02', 'una-pista-una-aventura'),
       '2g-01': ('2G-M01', 'cuidado-con-el-tronco-que-respira'), '2g-02': ('2G-M02', 'mision-en-las-alturas')}
def dueno(r):
    for m, (cod, slug) in MOD.items():
        g, n = m.split('-')
        if r.startswith(f'modulos/{cod}') or r.startswith(f'modulos/recursos-{g}-m{n}/') or r in (
                f'js/modulo-{g}-m{n}.js', f'js/guia_docentes_{g}{n}.js') or (r.startswith('materiales/') and slug in r):
            return m
    return 'comun'
def tipo(r):
    e = r.rsplit('.', 1)[-1].lower()
    if e in ('webp', 'avif', 'png', 'jpg', 'svg'): return 'imagenes'
    if e == 'mp3' or e == 'opus' or e == 'm4a': return 'voces'
    if e in ('webm', 'mp4'): return 'video'
    if e == 'woff2': return 'fuentes'
    if e == 'pdf': return 'pdf'
    return 'codigo'

porDueno = collections.defaultdict(lambda: collections.Counter())
for r, b in archivos.items():
    d = dueno(r); porDueno[d][tipo(r)] += b; porDueno[d]['total'] += b

precargas = {}
for m, (cod, _) in MOD.items():
    g, n = m.split('-')
    try: pj = json.loads(git('show', f'{REF}:modulos/recursos-{g}-m{n}/precarga.json'))
    except subprocess.CalledProcessError: continue
    tot, comun, porTipo = 0, 0, collections.Counter()
    for x in pj['rutas']:
        b = archivos.get(x.split('?')[0], 0); tot += b; porTipo[tipo(x.split('?')[0])] += b
        if dueno(x.split('?')[0]) == 'comun': comun += b
    precargas[m] = {'total': tot, 'comun': comun, 'propio': tot - comun, 'porTipo': dict(porTipo)}

total = sum(archivos.values())
comun = porDueno['comun']['total']
propios = [porDueno[m]['total'] for m in MOD]
propioMedio = sum(propios) / len(propios)
pre = list(precargas.values())
preMedia = sum(p['total'] for p in pre) / len(pre)
preComunMax = max(p['comun'] for p in pre)
prePropioMedio = sum(p['propio'] for p in pre) / len(pre)
res = {
    'ref': git('rev-parse', '--short', REF).decode().strip(), 'archivos': len(archivos), 'totalMB': total / MB,
    'comunMB': comun / MB, 'propioMB': {m: porDueno[m]['total'] / MB for m in MOD},
    'porDueno': {d: {k: v / MB for k, v in c.items()} for d, c in porDueno.items()},
    'precargaMB': {m: {k: (v / MB if not isinstance(v, dict) else {kk: vv / MB for kk, vv in v.items()}) for k, v in p.items()} for m, p in precargas.items()},
    'proyeccion': {'sitio70MB': (comun + 70 * propioMedio) / MB, 'propioMedioMB': propioMedio / MB,
                   'gradoSumaMB': 10 * preMedia / MB, 'gradoCacheMB': (preComunMax + 10 * prePropioMedio) / MB},
}
print(f"{res['ref']}: {res['totalMB']:.2f} MB publicables en {res['archivos']} archivos · común {res['comunMB']:.2f} MB")
for m in MOD:
    p = precargas.get(m, {})
    print(f"  {m}: propio {res['propioMB'][m]:.2f} MB · precarga {p.get('total', 0) / MB:.2f} MB (voces {p.get('porTipo', {}).get('voces', 0) / MB:.2f})")
pr = res['proyeccion']
print(f"  proyección 70 módulos: sitio {pr['sitio70MB']:.0f} MB (≤450) · grado sin red {pr['gradoSumaMB']:.1f} MB suma / {pr['gradoCacheMB']:.1f} MB en caché (≤50)")
if SAL: pathlib.Path(SAL).write_text(json.dumps(res, ensure_ascii=False, indent=1))
