#!/usr/bin/env python3
"""Item 244: lleva al sitio y a los juegos los personajes con el acabado de la Yrupe H1.
Los originales de Nano Banana 3 (PNG con transparencia) están en <lámina>/higgsfield-originales/.
En el sitio (arte/ibera/) van recortados a 236 px de alto. En los juegos conservan la caja del dibujo anterior
(mismo lienzo en proporción, mismo alto de personaje y mismos pies), al mismo tamaño, para no mover nada.
Uso: python3 herramientas/estetica-244/exportar_personajes.py "<lámina>/higgsfield-originales" [--antes <rev>]"""
import sys, io, subprocess, os
from PIL import Image
ORIG = sys.argv[1]
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def abrir(n): return Image.open(os.path.join(ORIG, n)).convert('RGBA')
def limpio(im):
    # el borde transparente no debe traer color; recorte al dibujo
    a = im.getchannel('A').point(lambda v: 0 if v < 10 else v); im.putalpha(a); return im.crop(im.getbbox())
def viejo(ruta):
    # la caja se toma del dibujo anterior tal como está en main (la rama puede haberlo reemplazado ya)
    try: return Image.open(io.BytesIO(subprocess.check_output(['git', '-C', RAIZ, 'show', 'main:' + ruta]))).convert('RGBA')
    except Exception: return Image.open(os.path.join(RAIZ, ruta)).convert('RGBA')
def guardar(im, ruta, q=66):
    im.save(os.path.join(RAIZ, ruta), 'WEBP', quality=q, method=6, alpha_quality=80, exact=False)
    print(f'{ruta}: {im.size[0]}×{im.size[1]}, {os.path.getsize(os.path.join(RAIZ, ruta))/1000:.1f} KB')
yrupe = Image.open(os.path.join(RAIZ, 'modulos/recursos-2g-m01/img/yrupe-tira.webp')).convert('RGBA'); yrupe = limpio(yrupe.crop((0, 0, yrupe.width // 7, yrupe.height)))
tata = Image.open(os.path.join(RAIZ, 'arte/kit/personajes/tatarendy-posada.webp')).convert('RGBA'); tata = limpio(tata.crop((0, 0, 560, 420)))
FUENTE = {'garza': yrupe, 'guacamayo': tata.transpose(Image.FLIP_LEFT_RIGHT), 'caraya': limpio(abrir('yvytu-a.png')), 'yarara': limpio(abrir('mbyja-a.png')),
          'tortuga': limpio(abrir('yvy-a.png')), 'yabiru': limpio(abrir('nasaindy-a.png')), 'arandu': limpio(abrir('arandu-a.png')), 'tortuga-espaldas': limpio(abrir('yvy-espaldas.png'))}
# --- sitio: recortados, 236 px de alto
for n in ['garza', 'guacamayo', 'caraya', 'yarara', 'tortuga', 'yabiru', 'arandu']:
    im = FUENTE[n]; h = 236 if n not in ('yarara',) else 200; w = round(im.width * h / im.height)
    guardar(im.resize((w, h), Image.LANCZOS), f'arte/ibera/{n}.webp')
# --- juegos: misma caja que el dibujo anterior
for n, ruta in [('arandu', 'modulos/recursos-1g-m01/img/vecino-arandu.webp'), ('garza', 'modulos/recursos-1g-m01/img/vecino-garza.webp'), ('tortuga', 'modulos/recursos-1g-m01/img/vecino-tortuga.webp'),
                ('yabiru', 'modulos/recursos-1g-m01/img/vecino-yabiru.webp'), ('yarara', 'modulos/recursos-1g-m01/img/vecino-yarara.webp'),
                ('tortuga', 'modulos/recursos-2g-m03/img/yvy.webp'), ('tortuga-espaldas', 'modulos/recursos-2g-m03/img/yvy-espaldas.webp')]:
    v = viejo(ruta); K = 1.0; x0, y0, x1, y1 = v.getbbox(); W, H = round(v.width * K), round(v.height * K)
    im = FUENTE[n]; e = min((y1 - y0) * K / im.height, W / im.width); w, h = round(im.width * e), round(im.height * e)
    lienzo = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    x = round((x0 + x1) / 2 * K - w / 2); x = max(0, min(W - w, x))
    lienzo.alpha_composite(im.resize((w, h), Image.LANCZOS), (x, round(y1 * K) - h))
    guardar(lienzo, ruta, 52 if '2g-m03' in ruta else 66)
# --- 1.º M2: Yvytu y Mbyja eran dibujos propios (mona negra y víbora verde); pasan a ser los mismos del sitio, en la caja del dibujo anterior
for n, ruta, (cw, ch), (x0, y0, x1, y1) in [('caraya', 'modulos/recursos-1g-m02/img/yvytu.webp', (174, 210), (0, 0, 174, 210)),
                                           ('yarara', 'modulos/recursos-1g-m02/img/mbyja.webp', (170, 150), (12, 14, 148, 146))]:
    K = 1.0; W, H = round(cw * K), round(ch * K); im = FUENTE[n]
    e = min((y1 - y0) * K / im.height, W / im.width); w, h = round(im.width * e), round(im.height * e)
    lienzo = Image.new('RGBA', (W, H), (0, 0, 0, 0)); x = max(0, min(W - w, round((x0 + x1) / 2 * K - w / 2)))
    lienzo.alpha_composite(im.resize((w, h), Image.LANCZOS), (x, round(y1 * K) - h)); guardar(lienzo, ruta, 56)
