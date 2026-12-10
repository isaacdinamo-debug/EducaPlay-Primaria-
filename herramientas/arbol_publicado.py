#!/usr/bin/env python3
"""Deja en el índice de git (GIT_INDEX_FILE) el sitio tal como se publica (9/12/2026).

Lo usan herramientas/publicar_pages.sh, herramientas/armar_zip.sh y herramientas/publicar_main.sh, después de armar su
índice. En la copia local se abren los módulos de js/modulos-abiertos.js; en lo publicado, sólo los de la sección
[modulos-publicados] de herramientas/publicacion.txt. Este paso:
  - saca del índice los archivos de los módulos que no se publican ([modulos-archivos]): juego, recursos, datos,
    materiales y arte propios; así no se puede llegar a ellos por dirección;
  - reescribe js/modulos-abiertos.js con la lista publicada;
  - saca de index.html los <script>/<link> que apuntan a archivos que ya no están y pone al día su ?v=;
  - deja en sw.js sólo las listas de precarga que existen y le da una VERSION propia;
  - limpia de cada precarga.json lo que ya no está y pone al día sus ?v= y su huella.
Si la lista publicada es la misma que la local, no cambia nada.
Uso (con GIT_INDEX_FILE apuntando al índice a modificar):  python3 herramientas/arbol_publicado.py
"""
import hashlib, json, os, pathlib, re, subprocess, sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
assert os.environ.get('GIT_INDEX_FILE'), 'falta GIT_INDEX_FILE (este paso modifica un índice armado aparte)'


def git(*a, entrada=None):
    return subprocess.run(['git', *a], cwd=RAIZ, input=entrada, capture_output=True, check=True).stdout


def seccion(nombre):
    out, dentro = [], False
    for l in (RAIZ / 'herramientas/publicacion.txt').read_text(encoding='utf-8').splitlines():
        if l.startswith('['):
            dentro = l.strip() == f'[{nombre}]'
        elif dentro and l.strip() and not l.lstrip().startswith('#'):
            out.append(l.strip())
    return out


publicados = seccion('modulos-publicados')
assert publicados, 'sección [modulos-publicados] vacía'
archivos = [l.split(' ', 1) for l in seccion('modulos-archivos')]


def en_indice():
    return set(git('ls-files', '-z').decode().split('\0')) - {''}


def leer(ruta):
    return git('cat-file', '-p', ':' + ruta).decode('utf-8')


def escribir(ruta, texto):
    h = git('hash-object', '-w', '--stdin', entrada=texto.encode('utf-8')).decode().strip()
    git('update-index', '--add', '--cacheinfo', f'100644,{h},{ruta}')
    return h


# 1) los archivos de los módulos que no se publican
# (un archivo de varios módulos, como js/motor-juego-2g.js, queda si alguno de ellos se publica)
quitar = sorted({ruta for mod, ruta in archivos if mod not in publicados} - {ruta for mod, ruta in archivos if mod in publicados})
for ruta in quitar:
    git('rm', '-r', '-q', '--cached', '--ignore-unmatch', '--', ruta)
hay = en_indice()

# 2) la lista de módulos abiertos
LISTA = 'js/modulos-abiertos.js'
if LISTA in hay:
    t = leer(LISTA)
    nuevo = re.sub(r"const MODULOS_ABIERTOS = \[[^\]]*\];", 'const MODULOS_ABIERTOS = [' + ','.join(f"'{m}'" for m in publicados) + '];', t, count=1)
    escribir(LISTA, nuevo)


def digest(ruta):
    return hashlib.sha256(git('cat-file', '-p', ':' + ruta)).hexdigest()[:8]


# 3) index.html: sin lo que falta y con los ?v= al día
if 'index.html' in hay:
    t = leer('index.html')
    lineas = [l for l in t.split('\n') if not (m := re.search(r'(?:src|href)="([\w./-]+\.(?:js|css))(?:\?v=[\w.-]+)?"', l)) or m.group(1) in hay]
    t = '\n'.join(lineas)
    t = re.sub(r'(?P<r>[\w./-]+\.(?:css|js))\?v=[\w.-]+', lambda m: m.group('r') + '?v=' + digest(m.group('r')) if m.group('r') in hay else m.group(0), t)
    escribir('index.html', t)

# 4) precarga de cada módulo publicado: sin lo que falta, con los ?v= al día
for ruta in sorted(r for r in hay if re.fullmatch(r'modulos/recursos-[\w-]+/precarga\.json', r)):
    d = json.loads(leer(ruta))
    rutas = []
    for r in d['rutas']:
        base = r.split('?')[0]
        if base not in hay:
            continue
        rutas.append(base + '?v=' + digest(base) if '?v=' in r else r)
    huella = hashlib.sha256(''.join(f'{r}:{hashlib.sha256(git("cat-file", "-p", ":" + r.split("?")[0])).hexdigest()}' for r in rutas).encode()).hexdigest()[:12]
    escribir(ruta, json.dumps({'version': d.get('version', 1), 'huella': huella, 'rutas': rutas}, ensure_ascii=False, indent=0))

# 5) sw.js: sólo las precargas que existen y una versión propia de lo publicado
if 'sw.js' in hay:
    t = leer('sw.js')
    t = re.sub(r"const LISTAS = \[([^\]]*)\];", lambda m: 'const LISTAS = [' + ', '.join(x for x in re.findall(r"'[^']+'", m.group(1)) if x.strip("'") in hay) + '];', t, count=1)
    hay = en_indice()
    huella = hashlib.sha256(b''.join(l for l in git('ls-files', '-s').splitlines() if not l.endswith(b'\tsw.js'))).hexdigest()[:12]
    t = re.sub(r"const VERSION = '[^']+';", f"const VERSION = 'educaplay-pub-{huella}';", t, count=1)
    escribir('sw.js', t)

print(f'Publicado: módulos {", ".join(publicados)}; fuera {len(quitar)} rutas de los demás módulos.', file=sys.stderr)
