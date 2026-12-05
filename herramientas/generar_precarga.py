#!/usr/bin/env python3
"""Fase C (auditoría M1): lista de lo que hay que tener guardado para jugar el módulo 1 sin internet.

Genera modulos/recursos-1g-m01/precarga.json con las rutas (desde la raíz del sitio) de:
  - el juego (HTML), sus imágenes, sus fuentes y sus voces (las que nombra el juego y su manifiesto);
  - la base del sitio para abrirlo sin red: index.html, estilos y scripts que carga index.html.
El service worker (sw.js) la usa cuando la actividad 1 ya se puede jugar, para bajar el resto en segundo plano.
Volver a correrlo cuando cambien archivos del módulo:  python3 herramientas/generar_precarga.py
"""
import json, re, pathlib, hashlib, sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
JUEGO = RAIZ / 'modulos' / '1G-M01-tesoros-en-el-ibera.html'
REC = RAIZ / 'modulos' / 'recursos-1g-m01'

html = JUEGO.read_text(encoding='utf-8')
rutas = {'modulos/1G-M01-tesoros-en-el-ibera.html'}

# todo lo que el juego nombra dentro de recursos-1g-m01 (imágenes, fuentes, voces, manifiesto)
for m in re.finditer(r'recursos-1g-m01/[\w./-]+\.(?:avif|webp|webm|png|svg|woff2|mp3|json|js)\b', html):
    rutas.add('modulos/' + m.group(0))
rutas.discard('modulos/recursos-1g-m01/precarga.json')  # evitar una huella circular
# E-06: la copia de Playpen del juego sólo sirve abierto con doble clic (file://, sin service worker);
# por http el juego usa la del sitio (fuentes/), que ya está en la precarga.
for f in list(rutas):
    if f.startswith('modulos/recursos-1g-m01/fuentes/playpen-'):
        rutas.discard(f)
# las crías se arman por nombre (cria, cria-feliz, cria-come…): se incluyen todas las que existen
for f in (REC / 'img').glob('cria*.webp'):
    rutas.add('modulos/recursos-1g-m01/img/' + f.name)
# tanda 2 · R10: los escondites también se arman por nombre (esc-tronco, esc-helecho…), en AVIF y WebP
for f in (REC / 'img').glob('esc-*.*'):
    rutas.add('modulos/recursos-1g-m01/img/' + f.name)
# las voces del módulo (índice único, C-08)
man = REC / 'voces' / 'voces.js'   # C-08: índice único de voces
if man.exists():
    for m in re.finditer(r'recursos-1g-m01/voces/[\w.-]+\.mp3', man.read_text(encoding='utf-8')):
        rutas.add('modulos/' + m.group(0))

# base del sitio: lo que index.html carga siempre (con su ?v=, tal cual se pide)
index = (RAIZ / 'index.html').read_text(encoding='utf-8')
sitio = {'index.html'}
for m in re.finditer(r'(?:src|href)="([^"#:]+)"', index):
    sitio.add(m.group(1))
for f in (RAIZ / 'fuentes').glob('*.woff2'):
    sitio.add('fuentes/' + f.name)

faltan = [r for r in rutas | sitio if not (RAIZ / r.split('?')[0]).exists()]
lista = sorted(r for r in rutas | sitio if r not in faltan)
peso = sum((RAIZ / r.split('?')[0]).stat().st_size for r in lista)
huella = hashlib.sha256(''.join(f'{r}:{hashlib.sha256((RAIZ / r.split("?")[0]).read_bytes()).hexdigest()}' for r in lista).encode()).hexdigest()[:12]
salida = json.dumps({'version': 1, 'huella': huella, 'rutas': lista}, ensure_ascii=False, indent=0)
destino = REC / 'precarga.json'
if '--revisar' in sys.argv:
    if not destino.exists() or destino.read_text(encoding='utf-8') != salida:
        print('Desfasada: modulos/recursos-1g-m01/precarga.json', file=sys.stderr)
        sys.exit(1)
else:
    destino.write_text(salida, encoding='utf-8')
print(f'{len(lista)} archivos, {peso/1048576:.2f} MB → modulos/recursos-1g-m01/precarga.json')
if faltan:
    print('No existen (se omiten):', ', '.join(sorted(faltan)))
