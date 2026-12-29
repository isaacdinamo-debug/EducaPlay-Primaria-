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
           ('1G-M03-en-el-camalotal.html', 'recursos-1g-m03'),
           ('2G-M01-cuidado-con-el-tronco-que-respira.html', 'recursos-2g-m01'), ('2G-M02-mision-en-las-alturas.html', 'recursos-2g-m02'),
           ('2G-M03-adivina-adivinador.html', 'recursos-2g-m03'),
           ('1G-M04-a-mover-el-nido.html', 'recursos-1g-m04'),
           ('1G-M05-el-camino-de-las-huellas.html', 'recursos-1g-m05'),
           ('2G-M04-los-vecinos-del-timbo.html', 'recursos-2g-m04'),
           ('2G-M05-palabras-del-ibera.html', 'recursos-2g-m05')]

# Base y recorrido diferido del sitio, con su ?v= tal cual se pide.
index = (RAIZ / 'index.html').read_text(encoding='utf-8')
sitio = {'index.html'}
for m in re.finditer(r'(?:src|href)="([^"#:]+)"', index):
    sitio.add(m.group(1))
# Las caras activas se declaran una sola vez para portada y juegos.
sitio.update(re.findall(r'url\((fuentes/[\w.-]+\.woff2)\)', (RAIZ / 'tokens.css').read_text()))
sitio.update(['tokens.css', 'modulos/manana.css', 'arte/ibera/rama.svg', 'arte/ibera/lugares.svg'])
# La bienvenida y los dibujos de Descubrir siguen disponibles al volver del juego sin red.
sitio.update(f.relative_to(RAIZ).as_posix() for f in (RAIZ / 'arte/ibera').glob('*.webp'))

mal = False
for nombre, carpeta in MODULOS:
    JUEGO = RAIZ / 'modulos' / nombre
    REC = RAIZ / 'modulos' / carpeta
    html = JUEGO.read_text(encoding='utf-8')
    rutas = {'modulos/' + nombre}
    # todo lo que el juego nombra dentro de una carpeta de recursos (la suya o la compartida recursos-1g-m01)
    for m in re.finditer(r'recursos-\dg-m\d\d/[\w./-]+\.(?:avif|webp|webm|png|svg|woff2|mp3|json|js)\b', html):
        rutas.add('modulos/' + m.group(0))
    # 14/12: dibujos compartidos del sitio que el juego usa directo (../arte/…; p. ej. el embalsado de camalote en 1G-M03)
    for m in re.finditer(r'\.\./(arte/[\w./-]+\.(?:avif|webp|png|svg))\b', html):
        rutas.add(m.group(1))
    # C-02: el motor común y demás scripts compartidos que carga el juego (../js/…), con su ?v= tal cual se piden
    for m in re.finditer(r'src="\.\./(js/[\w.-]+\.js(?:\?v=[\w]+)?)"', html):
        rutas.add(m.group(1))
    # item 256: la apertura de cada juego (js/apertura-<módulo>.js) nombra sus capas y los recortes del kit que usa
    for m in re.finditer(r'src="\.\./(js/apertura-[\w.-]+\.js)', html):
        ap = (RAIZ / m.group(1)).read_text(encoding='utf-8')
        carp = re.search(r"R='(recursos-\dg-m\d\d/img/)'", ap)
        kit = re.search(r"K='\.\./(arte/kit/personajes/)'", ap)
        for x in re.finditer(r"\b([RK])\+'([\w.-]+\.webp)'|\$\{R\}([\w.-]+\.webp)", ap):
            if x.group(3): rutas.add('modulos/' + carp.group(1) + x.group(3))
            elif x.group(1) == 'R': rutas.add('modulos/' + carp.group(1) + x.group(2))
            else: rutas.add(kit.group(1) + x.group(2))
        for x in re.finditer(r"\bmata\('([\w.-]+\.webp)'", ap):
            rutas.add('modulos/' + carp.group(1) + x.group(1))
        # tanda 2: placas que se nombran sueltas ('ap-pajonal.webp') y dibujos de otra carpeta de recursos
        for x in re.finditer(r"'(ap-[\w.-]+\.webp)'", ap):
            rutas.add('modulos/' + carp.group(1) + x.group(1))
        for x in re.finditer(r'recursos-\dg-m\d\d/[\w./-]+\.(?:avif|webp|png|svg)\b', ap):
            rutas.add('modulos/' + x.group(0))
        for x in re.finditer(r'\.\./(arte/[\w./-]+\.(?:avif|webp|png|svg))\b', ap):
            rutas.add(x.group(1))
    rutas.update(re.findall(r'href="\.\./(modulos/(?:caminata|retrato-m3)\.css\?v=\w+)"', html))
    for x in list(rutas):
        if x.endswith('/precarga.json'):
            rutas.discard(x)   # evitar una huella circular
    if carpeta == 'recursos-1g-m01':
        # las crías se arman por nombre (cria, cria-feliz, cria-come…): se incluyen todas las que existen
        for f in (REC / 'img').glob('cria*.webp'):
            rutas.add('modulos/recursos-1g-m01/img/' + f.name)
        # item 253: los vecinos de la orilla (vecino-*.webp) ya no se usan en el juego: no se precargan
        # tanda 2 · R10: los escondites también se arman por nombre (esc-tronco, esc-helecho…). Loop de diseño, vuelta 1 (peso):
        # sólo en WebP, que es lo que pide el juego (antes se guardaban también en AVIF: dos copias de cada dibujo)
        for f in (REC / 'img').glob('esc-*.webp'):
            rutas.add('modulos/recursos-1g-m01/img/' + f.name)
        # 29/12: la caminata de Kapi va en video (kapi-camina.webm, 44 KB) y en tira (kapi-camina.webp, para Safari). El video
        # se había sacado de la lista por peso, pero el juego lo pide igual sin red y ese pedido fallaba.
    if carpeta == 'recursos-1g-m02':
        # 29/12: las piezas del lugar y la isla de P3-02 se arman por nombre (`${R_A3}pieza-${n}.webp`): sin red faltaban
        for f in [*(REC / 'img').glob('pieza-*.webp'), REC / 'img/isla-pindo.webp']:
            rutas.add('modulos/recursos-1g-m02/img/' + f.name)
    # las voces del módulo (índice único, C-08; en los juegos nuevos, voces-extra.js; en 2.º M1 y M2, audios.js:
    # item 242, sin él 63 y 19 frases de esos juegos no sonaban sin internet)
    for man in [REC / 'voces' / 'voces.js', REC / 'voces' / 'voces-extra.js', REC / 'voces' / 'audios.js']:
        if man.exists():
            for m in re.finditer(r'recursos-\dg-m\d\d/voces(?:-niveladas|-24k)?/[\w.-]+\.mp3', man.read_text(encoding='utf-8')):
                rutas.add('modulos/' + m.group(0))
            rutas.add('modulos/' + carpeta + '/voces/' + man.name)

    # 29/12: «Listo: el juego y la guía ya se pueden usar sin internet»: la guía pide su ficha (tal como la nombra js/app.js).
    # Antes quedaba sólo por haberla abierto, y se perdía al actualizarse el sitio.
    ficha = re.search(rf"'(js/mddi-fichas/{carpeta[-6:-3]}{carpeta[-2:]}\.js\?v=\w+)'", (RAIZ / 'js/app.js').read_text(encoding='utf-8'))
    if ficha: rutas.add(ficha.group(1))

    faltan = [r for r in rutas | sitio if not (RAIZ / r.split('?')[0]).exists()]
    lista = sorted(r for r in rutas | sitio if r not in faltan)
    peso = sum((RAIZ / r.split('?')[0]).stat().st_size for r in lista)
    sumas = {r: hashlib.sha256((RAIZ / r.split("?")[0]).read_bytes()).hexdigest() for r in lista}
    huella = hashlib.sha256(''.join(f'{r}:{sumas[r]}' for r in lista).encode()).hexdigest()[:12]
    # 14/12/2026 (peso): «firmas» = 8 caracteres del sha256 de cada archivo. Con ellas el service worker, al
    # cambiar de versión, conserva lo que ya estaba guardado y no cambió, en vez de volver a bajar el módulo entero.
    salida = json.dumps({'version': 2, 'huella': huella, 'rutas': lista, 'firmas': {r: sumas[r][:8] for r in lista}},
                        ensure_ascii=False, indent=0)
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
