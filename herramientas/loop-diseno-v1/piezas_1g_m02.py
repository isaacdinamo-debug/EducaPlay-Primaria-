#!/usr/bin/env python3
"""Loop de diseño, vuelta 1 · propuestas P02 y P03 de 1.º M2 (aprobadas por Isaac el 21/12/2026): corta y exporta lo que se
pintó con Higgsfield (Nano Banana 3) con el trazo del kit.
  python3 herramientas/loop-diseno-v1/piezas_1g_m02.py [carpeta de originales]
- p03-2.jpg       → estero-arriba.webp (el suelo de la vista desde arriba, P1-03)
- p02-2.jpg       → pieza-isla.webp, pieza-orilla.webp, pieza-camalote.webp (las tres piezas del lugar, P3-02)
- p02-isla-1.png  → isla-pindo.webp (la isla donde se arma la palmera)"""
import sys, pathlib
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
RAIZ = pathlib.Path(__file__).resolve().parent.parent.parent
ORI = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path('/Users/isaac/Documents/EducaPlay/Educaplay Primaria 2/loop-diseno-2026-12-20/vuelta-1/propuestas-aplicadas/1g-m02/higgsfield-originales')
IMG = RAIZ / 'modulos/recursos-1g-m02/img'
def guardar(im, nombre, q, **k):
    d = IMG / nombre; im.save(d, 'WEBP', quality=q, method=6, **k); print(f'{nombre}: {im.size[0]}×{im.size[1]}, {d.stat().st_size/1000:.1f} KB')

guardar(Image.open(ORI / 'p03-2.jpg').convert('RGB').resize((1280, 720), Image.LANCZOS), 'estero-arriba.webp', 50)

# las tres piezas: cada cuadro de la hoja, sin su marco, con las esquinas redondeadas
hoja = Image.open(ORI / 'p02-2.jpg').convert('RGB'); a = np.array(hoja).astype(int)
et, n = ndimage.label(ndimage.binary_closing(a.min(-1) < 235, iterations=3))
cajas = sorted([(s[1].start, s[0].start, s[1].stop, s[0].stop) for s in ndimage.find_objects(et) if (s[1].stop - s[1].start) > 200], key=lambda c: c[0])
assert len(cajas) == 3, cajas
for c, nombre in zip(cajas, ['pieza-isla', 'pieza-orilla', 'pieza-camalote']):
    m = 9; t = hoja.crop((c[0] + m, c[1] + m, c[2] - m, c[3] - m)); t = t.resize((280, round(t.height * 280 / t.width)), Image.LANCZOS).convert('RGBA')
    masc = Image.new('L', (t.width * 4, t.height * 4), 0); ImageDraw.Draw(masc).rounded_rectangle((0, 0, masc.width - 1, masc.height - 1), radius=22 * 4, fill=255)
    t.putalpha(masc.resize(t.size, Image.LANCZOS)); guardar(t, nombre + '.webp', 66, alpha_quality=90)

isla = Image.open(ORI / 'p02-isla-1.png').convert('RGBA'); b = np.array(isla); b[..., 3] = np.where(b[..., 3] < 12, 0, b[..., 3]); isla = Image.fromarray(b)
isla = isla.crop(isla.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox()); print('isla, caja:', isla.size)
isla = isla.resize((640, round(isla.height * 640 / isla.width)), Image.LANCZOS); guardar(isla, 'isla-pindo.webp', 62, alpha_quality=80)
