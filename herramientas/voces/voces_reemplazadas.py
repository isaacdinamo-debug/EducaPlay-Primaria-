#!/usr/bin/env python3
"""Voces que ya no se publican porque tienen copia a 24 kbps (item 252, después de la tanda 3 del item 242).

Isaac aprobó las voces a 24 kbps (herramientas/voces/voces_24k.py): los juegos, la precarga y el service worker piden
sólo recursos-<juego>/voces-24k/<nombre>.mp3. El original (recursos-<juego>/voces/<nombre>.mp3) y la copia nivelada
(recursos-<juego>/voces-niveladas/<nombre>.mp3) de esas voces quedan guardados en el repo, donde están (de ahí los
vuelven a leer voces_24k.py y nivelar_voces.py), pero no van a lo que se publica: Pages, el zip ni la versión de doble
clic. Las voces sin copia a 24k (las que ya estaban a 24 kbps o menos) siguen publicándose.

Tampoco van (20/12/2026, pendientes chicos) los originales de voces/ que tienen copia nivelada en voces-niveladas/ y que
ningún texto de lo publicado nombra: el juego pide la nivelada. Eran 63 en 2.º M1 y 7 en 2.º M3. También quedan en el repo.

Antes de sacar nada se revisa que ningún texto de lo publicado (html, js, json, css) nombre una de esas voces: si alguno
la nombra, no se saca ninguna y termina con error.

Uso como paso de publicación (con GIT_INDEX_FILE apuntando al índice armado; lo llaman publicar_pages.sh y armar_zip.sh):
    python3 herramientas/voces/voces_reemplazadas.py
Uso para medir sobre la copia de trabajo:  python3 herramientas/voces/voces_reemplazadas.py --medir
Desde Python (armar_doble_clic.py):  from voces_reemplazadas import reemplazadas, nombradas
"""
import os, pathlib, re, subprocess, sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent.parent
VOZ = re.compile(r'(modulos/recursos-\dg-m\d\d)/(voces|voces-niveladas)/([^/]+\.mp3)')
TEXTO = re.compile(r'\.(html|js|json|css|webmanifest)$')


def reemplazadas(rutas):
    """De un conjunto de rutas (relativas a la raíz), las de voces/ y voces-niveladas/ que tienen copia en voces-24k/."""
    rutas = set(rutas)
    return sorted(r for r in rutas if (m := VOZ.fullmatch(r)) and f'{m.group(1)}/voces-24k/{m.group(3)}' in rutas)


def nombradas(fuera, textos):
    """Las voces de «fuera» que aparecen nombradas en algún texto: {voz: [archivo, …]}. textos = {ruta: contenido}."""
    claves = {}
    for r in fuera:
        m = VOZ.fullmatch(r)
        claves[r] = f'{m.group(2)}/{m.group(3)}', m.group(1).split('/')[1]
    hallado = {}
    for ruta, t in textos.items():
        for r, (corta, carpeta) in claves.items():
            for i in [x.start() for x in re.finditer(re.escape(corta), t)]:
                antes = t[max(0, i - 40):i]
                # «recursos-xg-mxx/voces/…» de esta carpeta, o «voces/…» suelto dentro de la misma carpeta de recursos;
                # «arte/voces/…» y «voces-24k/…» son otras cosas
                if antes.endswith(carpeta + '/') or (not re.search(r'[\w-]/$', antes) and ruta.startswith(f'modulos/{carpeta}/')):
                    hallado.setdefault(r, []).append(ruta)
    return hallado


def sin_nombrar(rutas, textos):
    """Los originales de voces/ con copia en voces-niveladas/ que ningún texto nombra (el juego pide la nivelada).
    rutas = lo que queda después de sacar las reemplazadas; textos = {ruta: contenido} de lo que se publica."""
    rutas = set(rutas)
    cand = [r for r in rutas if (m := VOZ.fullmatch(r)) and m.group(2) == 'voces' and f'{m.group(1)}/voces-niveladas/{m.group(3)}' in rutas]
    usadas = nombradas(cand, textos)
    return sorted(r for r in cand if r not in usadas)


def git(*a, entrada=None):
    return subprocess.run(['git', *a], cwd=RAIZ, input=entrada, capture_output=True, check=True).stdout


def main():
    if '--medir' in sys.argv:
        rutas = {str(f.relative_to(RAIZ)) for f in (RAIZ / 'modulos').rglob('*.mp3')}
        fuera = reemplazadas(rutas)
        peso = sum((RAIZ / r).stat().st_size for r in fuera)
        print(f'{len(fuera)} voces con copia a 24k fuera de lo publicado: {peso / 1048576:.2f} MB')
        quedan = rutas - set(fuera)
        textos = {str(f.relative_to(RAIZ)): f.read_text(encoding='utf-8', errors='replace') for top in ('index.html', 'sw.js', 'js', 'modulos', 'materiales', 'arte')
                  for f in ([RAIZ / top] if (RAIZ / top).is_file() else (RAIZ / top).rglob('*')) if f.is_file() and TEXTO.search(f.name)}
        sobran = sin_nombrar(quedan, textos)
        print(f'{len(sobran)} originales con copia nivelada que nada nombra, fuera de lo publicado: {sum((RAIZ / r).stat().st_size for r in sobran) / 1048576:.2f} MB')
        return
    assert os.environ.get('GIT_INDEX_FILE'), 'falta GIT_INDEX_FILE (este paso modifica un índice armado aparte)'
    linea = git('ls-files', '-s', '-z').decode().split('\0')
    hay = {l.split('\t', 1)[1]: l.split()[1] for l in linea if '\t' in l}
    fuera = reemplazadas(hay)
    quedan = set(hay) - set(fuera)
    textos = {r: git('cat-file', '-p', hay[r]).decode('utf-8', 'replace') for r in sorted(quedan) if TEXTO.search(r)}
    malas = nombradas(fuera, textos)
    if malas:
        for r, donde in sorted(malas.items())[:20]:
            print(f'  {r} la nombra {", ".join(sorted(set(donde)))}', file=sys.stderr)
        sys.exit(f'FRENADO: {len(malas)} voces con copia a 24k siguen nombradas en lo publicado; no se saca ninguna.')
    for lista, nombre in ((fuera, 'Voces reemplazadas por su copia a 24k'), (sin_nombrar(quedan, textos), 'Originales con copia nivelada que nada nombra')):
        if not lista:
            print(f'{nombre}: ninguna.', file=sys.stderr)
            continue
        peso = sum(int(git('cat-file', '-s', hay[r])) for r in lista)
        git('rm', '-q', '--cached', '--', *lista)
        print(f'{nombre}: fuera {len(lista)} archivos ({peso / 1048576:.2f} MB).', file=sys.stderr)

if __name__ == '__main__':
    main()
