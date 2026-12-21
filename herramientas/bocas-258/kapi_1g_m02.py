#!/usr/bin/env python3
"""Item 258: las tres poses de Kapi de 1.º M2 que no tenían tira de boca (señala con morral y dos de reposo).

La cabeza de cada una es la misma que la de una pose que ya tiene tira (señala sin morral, reposo sin morral mirando):
se toma de esa tira sólo la zona de la boca (medio abrir y abierta) y se pega, con borde suave, sobre el dibujo de la pose.
El resto del cuadro es el dibujo de siempre, píxel a píxel. No gasta créditos.
Uso: python3 herramientas/bocas-258/kapi_1g_m02.py [--ver <carpeta>]
"""
import pathlib, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
RAIZ = pathlib.Path(__file__).resolve().parent.parent.parent
R = RAIZ / 'modulos/recursos-1g-m02/img'
VER = pathlib.Path(sys.argv[sys.argv.index('--ver') + 1]) if '--ver' in sys.argv else None
def pre(a):
    a = np.asarray(a).astype(np.float32); a[:, :, :3] *= a[:, :, 3:] / 255; return a
def cuadros(f, n):
    im = Image.open(f).convert('RGBA'); w = im.width // n
    return [im.crop((i * w, 0, (i + 1) * w, im.height)) for i in range(n)]
def hacer(pose, tira_de, salida):
    base = Image.open(R / pose).convert('RGBA'); t = cuadros(R / tira_de, 3)
    D = np.abs(pre(t[2]) - pre(t[0])).sum(2) + np.abs(pre(t[1]) - pre(t[0])).sum(2)
    ys, xs = np.where(ndimage.binary_opening(D > 60, iterations=1))
    cx, cy, rx, ry = (xs.min() + xs.max()) // 2, (ys.min() + ys.max()) // 2, (xs.max() - xs.min()) // 2 + 6, (ys.max() - ys.min()) // 2 + 6
    # dónde está esa misma cara en la pose: se busca el corrimiento con el entorno de la boca (hocico y ojos)
    x0, y0, x1, y1 = cx - rx - 34, cy - ry - 60, cx + rx + 34, cy + ry + 10
    A = pre(t[0])[y0:y1, x0:x1]; B = pre(base); mejor = None
    for dy in range(-12, 13):
        for dx in range(-12, 13):
            if y0 + dy < 0 or x0 + dx < 0: continue
            d = float(np.abs(B[y0 + dy:y1 + dy, x0 + dx:x1 + dx] - A).mean())
            if mejor is None or d < mejor[0]: mejor = (d, dx, dy)
    d, dx, dy = mejor
    cs = [base]
    for c in t[1:]:
        # sólo lo que ese cuadro cambia respecto del de boca cerrada (así no pisa el morral ni su correa)
        z = ndimage.binary_dilation(ndimage.binary_opening(np.abs(pre(c) - pre(t[0])).sum(2) > 40, iterations=1), iterations=4)
        z = ndimage.binary_fill_holes(z); z = np.roll(np.roll(z, dy, 0), dx, 1)
        p = Image.new('RGBA', base.size, (0, 0, 0, 0)); p.paste(c, (dx, dy))
        p0 = Image.new('RGBA', base.size, (0, 0, 0, 0)); p0.paste(t[0], (dx, dy))
        propio = ndimage.binary_dilation(ndimage.binary_opening(np.abs(pre(base) - pre(p0)).sum(2) > 90, iterations=1), iterations=1)   # la correa
        z &= ~propio
        M = np.clip(ndimage.gaussian_filter(z.astype(np.float32), 1.2) * 1.5 - .25, 0, 1)[:, :, None]
        O = pre(base) * (1 - M) + pre(p) * M
        a = O[:, :, 3:]; rgb = np.where(a > 0, O[:, :, :3] * 255 / np.maximum(a, 1e-6), 0)
        cs.append(Image.fromarray(np.dstack([rgb, a]).clip(0, 255).astype(np.uint8), 'RGBA'))
    o = Image.new('RGBA', (base.width * 3, base.height), (0, 0, 0, 0))
    for i, c in enumerate(cs): o.paste(c, (i * base.width, 0))
    q = o.quantize(128, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).convert('RGBA')
    q.save(R / salida, 'WEBP', lossless=True, quality=100, method=6)
    print(f'{salida}: boca en {cx},{cy} ±{rx},{ry}; la cara de {pose} está corrida {dx},{dy} (dif {d:.2f}); {base.size} × 3; {(R / salida).stat().st_size} bytes')
    if VER:
        VER.mkdir(parents=True, exist_ok=True); v = Image.new('RGB', o.size, (200, 215, 200)); v.paste(o, (0, 0), o); v.save(VER / (salida[:-5] + '.png'))
hacer('ad0af06ffc9ddedf.webp', 'kapi-senala-habla-tira.webp', 'kapi-senala-m-habla-tira.webp')      # señala, con morral
hacer('9edc9a8070def71c.webp', 'kapi-reposo-habla-tira.webp', 'kapi-reposo-sin-habla-tira.webp')    # reposo sin morral
hacer('77d0fa80d12c2a20.webp', 'kapi-reposo-habla-tira.webp', 'kapi-reposo-m-habla-tira.webp')      # reposo con morral, mirando
