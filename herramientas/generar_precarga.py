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
# 9/12: una lista por módulo abierto. (juego, carpeta de recursos)
MODULOS = [('1G-M01-tesoros-en-el-ibera.html', 'recursos-1g-m01'), ('1G-M02-una-pista-una-aventura.html', 'recursos-1g-m02'),
           ('2G-M01-cuidado-con-el-tronco-que-respira.html', 'recursos-2g-m01'), ('2G-M02-mision-en-las-alturas.html', 'recursos-2g-m02')]

# base del sitio: lo que index.html carga siempre (con su ?v=, tal cual se pide)
index = (RAIZ / 'index.html').read_text(encoding='utf-8')
sitio = {'index.html'}
for m in re.finditer(r'(?:src|href)="([^"#:]+)"', index):
    sitio.add(m.group(1))
for f in (RAIZ / 'fuentes').glob('*.woff2'):
    sitio.add('fuentes/' + f.name)

mal = False
for nombre, carpeta in MODULOS:
    JUEGO = RAIZ / 'modulos' / nombre
    REC = RAIZ / 'modulos' / carpeta
    html = JUEGO.read_text(encoding='utf-8')
    rutas = {'modulos/' + nombre}
    # todo lo que el juego nombra dentro de una carpeta de recursos (la suya o la compartida recursos-1g-m01)
    for m in re.finditer(r'recursos-[12]g-m0\d/[\w./-]+\.(?:avif|webp|webm|png|svg|woff2|mp3|json|js)\b', html):
        rutas.add('modulos/' + m.group(0))
    # C-02: el motor común y demás scripts compartidos que carga el juego (../js/…), con su ?v= tal cual se piden
    for m in re.finditer(r'src="\.\./(js/[\w.-]+\.js(?:\?v=[\w]+)?)"', html):
        rutas.add(m.group(1))
    for x in list(rutas):
        if x.endswith('/precarga.json'):
            rutas.discard(x)   # evitar una huella circular
    # E-06: la copia de Playpen del juego sólo sirve abierto con doble clic (file://, sin service worker)
    for f in list(rutas):
        if '/fuentes/playpen-' in f:
            rutas.discard(f)
    if carpeta == 'recursos-1g-m01':
        # las crías se arman por nombre (cria, cria-feliz, cria-come…): se incluyen todas las que existen
        for f in (REC / 'img').glob('cria*.webp'):
            rutas.add('modulos/recursos-1g-m01/img/' + f.name)
        # tanda 2 · R10: los escondites también se arman por nombre (esc-tronco, esc-helecho…), en AVIF y WebP
        for f in (REC / 'img').glob('esc-*.*'):
            rutas.add('modulos/recursos-1g-m01/img/' + f.name)
    # las voces del módulo (índice único, C-08; en los juegos nuevos, voces-extra.js)
    for man in [REC / 'voces' / 'voces.js', REC / 'voces' / 'voces-extra.js']:
        if man.exists():
            for m in re.finditer(r'recursos-[12]g-m0\d/voces/[\w.-]+\.mp3', man.read_text(encoding='utf-8')):
                rutas.add('modulos/' + m.group(0))
            rutas.add('modulos/' + carpeta + '/voces/' + man.name)

    faltan = [r for r in rutas | sitio if not (RAIZ / r.split('?')[0]).exists()]
    lista = sorted(r for r in rutas | sitio if r not in faltan)
    peso = sum((RAIZ / r.split('?')[0]).stat().st_size for r in lista)
    huella = hashlib.sha256(''.join(f'{r}:{hashlib.sha256((RAIZ / r.split("?")[0]).read_bytes()).hexdigest()}' for r in lista).encode()).hexdigest()[:12]
    salida = json.dumps({'version': 1, 'huella': huella, 'rutas': lista}, ensure_ascii=False, indent=0)
    destino = REC / 'precarga.json'
    if '--revisar' in sys.argv:
        if not destino.exists() or destino.read_text(encoding='utf-8') != salida:
            print(f'Desfasada: modulos/{carpeta}/precarga.json', file=sys.stderr)
            mal = True
    else:
        destino.write_text(salida, encoding='utf-8')
    print(f'{len(lista)} archivos, {peso/1048576:.2f} MB → modulos/{carpeta}/precarga.json')
    if faltan:
        print('No existen (se omiten):', ', '.join(sorted(faltan)))
if mal:
    sys.exit(1)
