"""Quita la sombra de piso (elipse arena) de las poses paradas, para apoyarlas en la escena del juego.
    python3 sin_piso.py img/parada.webp img/parada-sin-piso.webp"""
import sys
import numpy as np
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGBA"); a = np.asarray(im).copy()
h = a.shape[0]
abajo = a[int(h * .72):]
rgb = abajo[..., :3].astype(int)
# la arena: más clara que el contorno, sin rosa de las patas (r-g chico) y con azul bajo
arena = (rgb[..., 0] > 150) & (rgb[..., 1] > 120) & ((rgb[..., 0] - rgb[..., 1]) < 50) & (rgb[..., 2] < rgb[..., 1] - 8)
abajo[..., 3][arena] = 0
a[int(h * .72):] = abajo
out = Image.fromarray(a, "RGBA"); out = out.crop(out.getbbox()); out.save(sys.argv[2], quality=88, method=6); print(out.size)
