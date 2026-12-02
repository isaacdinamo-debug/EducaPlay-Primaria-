"""Recorta las poses de una lámina de Higgsfield sobre fondo crema liso.

    python3 recortar.py lamina.png carpeta nombre1 nombre2 ...

Borra el crema conectado al borde (y los huecos grandes del mismo crema,
p. ej. entre el ala y el cuerpo), separa cada figura y la guarda como WebP
con transparencia. Los nombres van en orden de lectura (fila por fila).
"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage

src, carpeta, nombres = sys.argv[1], sys.argv[2], sys.argv[3:]
im = Image.open(src).convert("RGB")
a = np.asarray(im).astype(int)
h, w, _ = a.shape
borde = np.concatenate([a[:8].reshape(-1, 3), a[-8:].reshape(-1, 3), a[:, :8].reshape(-1, 3), a[:, -8:].reshape(-1, 3)])
fondo = np.median(borde, axis=0)
d = np.sqrt(((a - fondo) ** 2).sum(axis=2))
crema = d < 26
lab, n = ndimage.label(crema)
toca = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(toca))
# (no se borran huecos interiores: el pico marfil se parece al papel)
estricto = d < 9  # desactivado: el pico marfil se confunde con el papel
lab2, n2 = ndimage.label(estricto & ~bg)
if n2:
    tam = ndimage.sum(np.ones_like(lab2), lab2, range(1, n2 + 1))
    grandes = []
    bg |= np.isin(lab2, grandes)
fig = ~bg
fig = ndimage.binary_opening(fig, iterations=1)
alfa = np.where(fig, 255, 0).astype(np.uint8)
# borde suave: los píxeles del contorno exterior que se parecen al fondo se atenúan
cerca = ndimage.binary_dilation(bg, iterations=2) & fig
alfa[cerca] = np.clip((d[cerca] - 6) / 30 * 255, 0, 255).astype(np.uint8)
grupos, ng = ndimage.label(ndimage.binary_dilation(fig, iterations=18))
cajas = ndimage.find_objects(grupos)
areas = ndimage.sum(fig, grupos, range(1, ng + 1))
orden = [i for i in np.argsort(areas)[::-1] if areas[i] > 0.01 * h * w][:len(nombres)]
cajas = [cajas[i] for i in orden]
alto = np.median([c[0].stop - c[0].start for c in cajas])
cajas.sort(key=lambda c: (round(((c[0].start + c[0].stop) / 2) / (h / 2.2)), c[1].start))
os.makedirs(carpeta, exist_ok=True)
rgba = np.dstack([np.asarray(im), alfa])
for nombre, (ys, xs), gi in zip(nombres, cajas, [orden[k] for k in range(len(cajas))]):
    sub = rgba[ys, xs].copy()
    sub[..., 3][grupos[ys, xs] != 0] = sub[..., 3][grupos[ys, xs] != 0]
    out = Image.fromarray(sub, "RGBA")
    bb = out.getbbox(); out = out.crop(bb)
    out.thumbnail((900, 900), Image.LANCZOS)
    out.save(os.path.join(carpeta, nombre + ".webp"), quality=88, method=6)
    print(nombre, out.size)
