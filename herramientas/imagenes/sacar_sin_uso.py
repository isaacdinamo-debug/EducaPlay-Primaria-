#!/usr/bin/env python3
"""Imágenes sin uso fuera de lo que se sirve (auditoría profunda, item 242, tanda 3).

Mira las imágenes y videos de cada modulos/recursos-<juego>/ y aparta las que nadie usa:
  - no están en ninguna lista sin internet (modulos/recursos-*/precarga.json),
  - su nombre no aparece en ningún archivo de texto de lo que se sirve (juegos, js, estilos, datos, svg),
  - y tampoco las nombra ningún script de herramientas/ (ésas se dejan donde están: algún script las lee).
No borra nada: las mueve, con la misma ruta, a herramientas/imagenes/sin-uso/ (que no se sirve ni se publica).
Para devolver una al juego, moverla de vuelta a su carpeta. El arte fuente del kit (arte/) no se toca.
Uso:  python3 herramientas/imagenes/sacar_sin_uso.py            mueve (con git mv si el archivo está versionado)
      python3 herramientas/imagenes/sacar_sin_uso.py --revisar  sólo informa; termina con error si hay alguna sin uso
"""
import json, pathlib, subprocess, sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent.parent
DESTINO = RAIZ / 'herramientas/imagenes/sin-uso'
SERVIDO = ['index.html', 'sw.js', 'tokens.css', 'bienvenida.css', 'botones.css', 'estilos.css', 'habitar.css', 'js', 'modulos', 'materiales', 'arte']
TEXTO = {'.html', '.js', '.css', '.json', '.svg', '.md', '.txt', '.webmanifest'}
IMAGEN = {'.webp', '.avif', '.png', '.jpg', '.jpeg', '.svg', '.gif', '.webm', '.mp4'}
REVISAR = '--revisar' in sys.argv

precarga = set()
for f in RAIZ.glob('modulos/recursos-*/precarga.json'):
    precarga |= {x.split('?')[0] for x in json.loads(f.read_text(encoding='utf-8'))['rutas']}
servido = ''
for top in SERVIDO:
    p = RAIZ / top
    for f in ([p] if p.is_file() else p.rglob('*')):
        if f.is_file() and f.suffix in TEXTO and f.name != 'precarga.json' and 'arte/originales' not in f.as_posix():
            servido += f.read_text(encoding='utf-8', errors='ignore')
scripts = ''
for f in (RAIZ / 'herramientas').rglob('*'):
    if f.is_file() and f.suffix in {'.py', '.js', '.sh'} and DESTINO not in f.parents and f != pathlib.Path(__file__).resolve():
        scripts += f.read_text(encoding='utf-8', errors='ignore')

total = 0
for carpeta in sorted(RAIZ.glob('modulos/recursos-*')):
    sin = []
    for f in sorted(carpeta.rglob('*')):
        if not f.is_file() or f.suffix.lower() not in IMAGEN:
            continue
        ruta = f.relative_to(RAIZ).as_posix()
        if ruta in precarga or f.name in servido or (len(f.stem) >= 8 and f.stem in servido) or f.name in scripts:
            continue
        sin.append(f)
    if not sin:
        continue
    peso = sum(f.stat().st_size for f in sin); total += len(sin)
    print(f'{carpeta.name}: {len(sin)} sin uso, {peso / 1e6:.2f} MB')
    if REVISAR:
        for f in sin: print('   ', f.relative_to(RAIZ).as_posix())
        continue
    for f in sin:
        d = DESTINO / f.relative_to(RAIZ / 'modulos'); d.parent.mkdir(parents=True, exist_ok=True)
        versionado = subprocess.run(['git', 'ls-files', '--error-unmatch', str(f)], cwd=RAIZ, capture_output=True).returncode == 0
        if versionado: subprocess.run(['git', 'mv', str(f), str(d)], cwd=RAIZ, check=True)
        else: f.rename(d)
print('ninguna imagen sin uso en las carpetas de los juegos' if not total else f'{total} imágenes sin uso' + (' (no se movió nada)' if REVISAR else ' → herramientas/imagenes/sin-uso/'))
if REVISAR and total:
    sys.exit(1)
