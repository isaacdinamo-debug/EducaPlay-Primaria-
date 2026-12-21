#!/usr/bin/env python3
"""Item 256: exporta las capas de las aperturas (PNG de 2k con transparencia, pintadas con Nano Banana 3 y repasadas)
a WebP livianos dentro de la carpeta de recursos de cada juego.
  python3 herramientas/aperturas-256/exportar.py [carpeta de originales]
Cada capa se recorta a su dibujo, se lleva al ancho pedido y se guarda con calidad 62-72. Imprime la caja (en px del
original y del archivo final) para ubicarla en el mundo de la apertura."""
import sys, pathlib, json
from PIL import Image
import numpy as np
from scipy import ndimage

RAIZ = pathlib.Path(__file__).resolve().parent.parent.parent
ARG = [a for a in sys.argv[1:] if a != 'tanda2']
ORI = pathlib.Path(ARG[0]) if ARG else pathlib.Path('/Users/isaac/Documents/EducaPlay/Educaplay Primaria 2/aperturas-cortometraje-2026-12-19/produccion-originales')

def caja(im, umbral=10):
    return im.getchannel('A').point(lambda a: 255 if a > umbral else 0).getbbox()

def limpiar(im):
    """quita el velo casi transparente que deja el generador en el fondo"""
    a = np.array(im); a[..., 3] = np.where(a[..., 3] < 10, 0, a[..., 3]); return Image.fromarray(a)

def guardar(im, destino, ancho=None, q=68, alto=None):
    if ancho: im = im.resize((ancho, max(1, round(im.height * ancho / im.width))), Image.LANCZOS)
    if alto: im = im.resize((max(1, round(im.width * alto / im.height)), alto), Image.LANCZOS)
    destino.parent.mkdir(parents=True, exist_ok=True)
    im.save(destino, 'WEBP', quality=q, method=6, alpha_quality=80)
    return im.size, destino.stat().st_size

def fundir_abajo(color, alto=90):
    """unión limpia con el suelo que sigue debajo de la placa: las últimas filas se funden al color liso del pasto"""
    def f(im):
        a = np.array(im).astype(float); h = a.shape[0]
        t = np.clip((np.arange(h) - (h - alto)) / alto, 0, 1)[:, None, None] ** 1.5
        a[..., :3] = a[..., :3] * (1 - t) + np.array(color, float) * t
        a[h - 4:, :, 3] = 255
        return Image.fromarray(a.astype('uint8'))
    return f

SUELO = (184, 206, 109)   # #b8ce6d: el pasto de estero de las placas, el mismo color que sigue debajo (.ap-suelo)

def capa(nombre, destino, ancho, q=68, recorte=None, retoque=None):
    im = limpiar(Image.open(ORI / (nombre + '.png')).convert('RGBA'))
    if retoque: im = retoque(im)
    b = recorte or caja(im); c = im.crop(b)
    tam, peso = guardar(c, RAIZ / destino, ancho, q)
    print(f'{destino}: caja {b} → {tam[0]}×{tam[1]}, {peso/1000:.1f} KB')
    return tam

def piezas(nombre, destinos, alto_px, q=70):
    """corta una hoja de recortes sueltos por componentes conexas, de izquierda a derecha y de arriba abajo"""
    im = limpiar(Image.open(ORI / (nombre + '.png')).convert('RGBA'))
    a = np.array(im)[..., 3] > 40
    a = ndimage.binary_dilation(a, iterations=14)
    et, n = ndimage.label(a)
    cajas = [(s[1].start, s[0].start, s[1].stop, s[0].stop) for s in ndimage.find_objects(et)]
    cajas = [c for c in cajas if (c[2]-c[0]) * (c[3]-c[1]) > 20000]
    cajas.sort(key=lambda c: (round(c[1] / (im.height / 2)), c[0]))
    assert len(cajas) == len(destinos), (len(cajas), cajas)
    for c, (d, alto) in zip(cajas, destinos):
        if not d: continue
        p = im.crop(c); p = p.crop(caja(p))
        tam, peso = guardar(p, RAIZ / d, alto=alto, q=q)
        print(f'{d}: {tam[0]}×{tam[1]}, {peso/1000:.1f} KB')

# ---------------------------------------------------------------- tanda 2: las tres aperturas de 2.º
def cobrizar(im):
    """la paja colorada a contraluz: los ocres del pajonal se corren al cobre y al rojizo; el pasto del sendero no cambia"""
    hsv = np.array(im.convert('RGB').convert('HSV')).astype(float); a = np.array(im)
    h, s = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255
    paja = (h > 14) & (h < 52) & (s > .28)
    peso = np.clip((52 - h) / 14, 0, 1) * paja
    hsv[..., 0] = (h - 11 * peso) * 255 / 360
    hsv[..., 1] = np.clip(hsv[..., 1] * (1 + .22 * peso), 0, 255)
    rgb = np.array(Image.fromarray(hsv.astype('uint8'), 'HSV').convert('RGB'))
    a[..., :3] = rgb; return Image.fromarray(a)

def copiar(origen, destino):
    import shutil; shutil.copyfile(RAIZ / origen, RAIZ / destino); print(f'{destino}: copia de {origen}, {(RAIZ / destino).stat().st_size/1000:.1f} KB')

def tanda2():
    N1, N2, N3 = 'modulos/recursos-2g-m01/img/', 'modulos/recursos-2g-m02/img/', 'modulos/recursos-2g-m03/img/'
    LEJOS = 'modulos/recursos-1g-m01/img/ap-lejos.webp'
    # 2.º M3 · Adivina adivinador: el sendero entre las pajas coloradas
    capa('2m3-campo', N3 + 'ap-campo.webp', 1800, 56, retoque=lambda im: fundir_abajo(SUELO)(cobrizar(im)))
    piezas('2m3-matas', [(N3 + 'ap-paja-1.webp', 520), (N3 + 'ap-paja-2.webp', 240), (None, 0), (None, 0), (N3 + 'ap-paja-3.webp', 150)], 0)
    copiar(LEJOS, N3 + 'ap-lejos.webp')
    # 2.º M2 · Misión en las alturas: el ibapoy entero, de la raíz a la copa
    capa('2m2-ibapoy', N2 + 'ap-ibapoy.webp', 1456, 56)
    # la rama baja donde se sienta Yvytu es la del recorte del kit (yvytu-saluda), sin la mona: así el árbol ya la tiene antes de que ella llegue
    r = Image.open(RAIZ / 'arte/kit/personajes/yvytu-saluda.webp').convert('RGBA').crop((318, 0, 789, 333)); r = r.crop((0, caja(r)[1], r.width, caja(r)[3]))
    print('rama', r.size, guardar(r, RAIZ / (N2 + 'ap-rama.webp'), q=72))
    capa('2m1-pajonal', N2 + 'ap-pajonal.webp', 1600, 58, retoque=fundir_abajo(SUELO))
    copiar(LEJOS, N2 + 'ap-lejos.webp')
    # 2.º M1 · Cuidado con el tronco que respira: el recuerdo de Kapi
    capa('2m1-pajonal', N1 + 'ap-pajonal.webp', 1300, 48, retoque=fundir_abajo(SUELO))
    capa('2m1-pozo', N1 + 'ap-pozo.webp', 1300, 50, retoque=fundir_abajo(SUELO))
    capa('2m1-matorral', N1 + 'ap-matorral.webp', 900, 48)
    # 2.º M1 está al borde de los 4 MB: sus placas van más chicas que las de los otros dos
    im = Image.open(RAIZ / LEJOS); im.resize((1100, round(1100 * im.height / im.width)), Image.LANCZOS).save(RAIZ / (N1 + 'ap-lejos.webp'), quality=50, method=6)
    im = Image.open(RAIZ / 'modulos/recursos-1g-m03/img/ap-lejos.webp'); im.resize((1300, round(1300 * im.height / im.width)), Image.LANCZOS).save(RAIZ / (N1 + 'ap-laguna.webp'), quality=50, method=6)
    copiar('modulos/recursos-1g-m03/img/ap-camalote.webp', N1 + 'ap-camalote.webp')


if __name__ == '__main__':
    if 'tanda2' in sys.argv: sys.argv.remove('tanda2'); tanda2(); sys.exit()
    M1, M2, M3 = 'modulos/recursos-1g-m01/img/', 'modulos/recursos-1g-m02/img/', 'modulos/recursos-1g-m03/img/'
    # 1.º M1 · Tesoros en el Iberá
    capa('m1-lejos', M1 + 'ap-lejos.webp', 1500, 62)
    capa('m1-orilla', M1 + 'ap-orilla.webp', 2000, 64, retoque=fundir_abajo(SUELO))
    capa('ceibo', M1 + 'ap-ceibo.webp', 1000, 66)
    piezas('camalotes', [(M1 + 'ap-camalote.webp', 150), (None, 0), (M1 + 'ap-camalote-2.webp', 110), (None, 0), (M1 + 'ap-junco.webp', 190), (M1 + 'ap-paja.webp', 150)], 0)
    # 1.º M2 · Una pista, una aventura
    capa('m2-lejos', M2 + 'ap-lejos.webp', 1500, 62)
    capa('m2-orilla', M2 + 'ap-orilla.webp', 2000, 64, retoque=fundir_abajo(SUELO))
    capa('timbo-tronco', M2 + 'ap-timbo.webp', 900, 62)
    capa('timbo-copa', M2 + 'ap-timbo-copa.webp', 1000, 62)
    capa('nubes-viento', M2 + 'ap-nubes.webp', 1400, 55)
    capa('aerea', M2 + 'ap-aerea.webp', 1600, 60)
    piezas('camalotes', [(M2 + 'ap-camalote.webp', 150), (None, 0), (None, 0), (None, 0), (M2 + 'ap-junco.webp', 190), (M2 + 'ap-paja.webp', 150)], 0)
    # 1.º M3 · En el camalotal
    capa('m3-lejos', M3 + 'ap-lejos.webp', 1600, 62)
    capa('m3-orilla', M3 + 'ap-orilla.webp', 2000, 64, retoque=fundir_abajo(SUELO))
    piezas('camalotes', [(M3 + 'ap-camalote.webp', 150), (None, 0), (M3 + 'ap-camalote-2.webp', 110), (None, 0), (M3 + 'ap-junco.webp', 190), (M3 + 'ap-paja.webp', 150)], 0)

