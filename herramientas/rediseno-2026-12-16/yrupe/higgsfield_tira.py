#!/usr/bin/env python3
"""Tira de Yrupe a partir de las imágenes de Higgsfield (item 235, versión H).

    python3 -I higgsfield_tira.py <carpeta> <salida-prefijo>

<carpeta> tiene la base (v1.png) y las poses editadas (p-<pose>.png), todas de 896 × 1200 sobre fondo blanco.
Recorta el fondo por relleno desde los bordes (el blanco del plumaje queda adentro del contorno), alinea los pies
de cada cuadro en la misma línea de suelo, centra el cuadro en los pies de la pose quieta y exporta:
  <salida>.webp            tira de 7 cuadros, paleta de 64 colores, WebP sin pérdida
  <salida>-<pose>.png      cada cuadro con alfa
  <salida>-quieta-recorte.png   la pose quieta recortada al dibujo y centrada en las patas (para el juego)
"""
import sys, json, pathlib, subprocess
import numpy as np
from PIL import Image, ImageFilter
from collections import deque

CARP = pathlib.Path(sys.argv[1]); SAL = sys.argv[2]
JUEGO = sys.argv[3] if len(sys.argv) > 3 else 'nb2'
COLORES = 20
# nb2: Nano Banana 2 sobre fondo blanco. nb3: Nano Banana 3 con fondo transparente; habla B sale de las capas.
POSES = {'nb2': [('quieta', 'v1'), ('habla-a', 'p-habla-a'), ('habla-b', 'p-habla-b'), ('paso-a', 'p-paso-a'), ('paso-b', 'p-paso-b2'), ('picotea', 'p-picotea'), ('festeja', 'p-festeja')],
         'nb3': [('quieta', 'n1'), ('habla-a', 'e-abre'), ('habla-b', 'capas-habla'), ('paso-a', 'e-paso-a'), ('paso-b', 'e-paso-b'), ('picotea', 'e-picotea'), ('festeja', 'e-festeja')]}[JUEGO]
ESCALA = {'e-picotea': 211 / 197}   # la edición de picotear salió más chica: se iguala por el ancho de los pies
ALTO_AVE = int(__import__('os').environ.get('ALTO', 310))   # 310 px; las SVG miden 327 a 3/4; px de la coronilla a los dedos, como las propuestas A, B y C (94 unidades a 3/4)


def sin_fondo(im):
    a = np.asarray(im.convert('RGB')).astype(np.int16)
    h, w, _ = a.shape
    claro = a.min(axis=2) > 222
    fondo = np.zeros((h, w), bool)
    q = deque([(y, x) for y in (0, h - 1) for x in range(w)] + [(y, x) for x in (0, w - 1) for y in range(h)])
    while q:
        y, x = q.popleft()
        if 0 <= y < h and 0 <= x < w and claro[y, x] and not fondo[y, x]:
            fondo[y, x] = True
            q.extend(((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)))
    # huecos cerrados (entre las patas, bajo el ala): si son blanco neutro como el fondo y no crema como el plumaje, también son fondo
    neutro = claro & ((a.max(axis=2) - a.min(axis=2)) < 7)
    visto = fondo.copy()
    for y0, x0 in zip(*np.where(neutro & ~fondo)):
        if visto[y0, x0]: continue
        comp, q2 = [], deque([(y0, x0)]); visto[y0, x0] = True; neutros = 0
        while q2:
            y, x = q2.popleft(); comp.append((y, x)); neutros += neutro[y, x]
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < h and 0 <= xx < w and claro[yy, xx] and not visto[yy, xx]:
                    visto[yy, xx] = True; q2.append((yy, xx))
        if neutros / len(comp) > .9 and len(comp) > 30:
            ys_, xs_ = zip(*comp); fondo[list(ys_), list(xs_)] = True
    # borde suave: en el anillo que rodea al fondo, el alfa sale de cuán oscuro es el píxel (antialias del contorno)
    m = Image.fromarray((fondo * 255).astype(np.uint8))
    anillo = (np.asarray(m.filter(ImageFilter.MaxFilter(5))) > 0) & ~fondo
    lum = a.mean(axis=2)
    alfa = np.where(fondo, 0, 255).astype(np.float32)
    borde = anillo & (lum > 90)
    alfa[borde] = np.clip((255 - lum[borde]) / (255 - 90) * 255, 0, 255)
    rgb = a.astype(np.float32)
    linea = np.array([74, 43, 28], np.float32)   # contorno del kit: el antialias se tiñe del marrón, sin halo blanco
    rgb[borde] = linea
    out = np.dstack([rgb, alfa]).clip(0, 255).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


cuadros = {}
for pose, archivo in POSES:
    im = Image.open(CARP / f'{archivo}.png').convert('RGBA')
    im = im if JUEGO == 'nb3' else sin_fondo(im)
    if archivo in ESCALA:
        k0 = ESCALA[archivo]; al0 = np.asarray(im)[:, :, 3] > 40; ys0, xs0 = np.where(al0)
        cx0, by0 = (xs0.min() + xs0.max()) / 2, ys0.max()
        g = im.resize((round(im.width * k0), round(im.height * k0)), Image.LANCZOS)
        im = Image.new('RGBA', im.size, (0, 0, 0, 0)); im.paste(g, (round(cx0 - cx0 * k0), round(by0 - by0 * k0)))
    al = np.asarray(im)[:, :, 3] > 40
    ys, xs = np.where(al)
    cuadros[pose] = (im, ys.max())
SUELO = max(v[1] for v in cuadros.values())
# pies de la pose quieta: centro de los píxeles opacos en las últimas 40 filas
q = np.asarray(cuadros['quieta'][0])[:, :, 3] > 40
fy, fx = np.where(q[SUELO - 40:SUELO + 1])
CX = int((fx.min() + fx.max()) / 2)
alineados = {}
for pose, (im, fondo_y) in cuadros.items():
    lienzo = Image.new('RGBA', im.size, (0, 0, 0, 0))
    lienzo.paste(im, (0, SUELO - fondo_y))
    alineados[pose] = lienzo
union = None
for im in alineados.values():
    b = im.getbbox(); union = b if union is None else (min(union[0], b[0]), min(union[1], b[1]), max(union[2], b[2]), max(union[3], b[3]))
mitad = max(CX - union[0], union[2] - CX)
caja = (CX - mitad, union[1], CX + mitad, SUELO + 1)
qb = alineados['quieta'].getbbox()
k = ALTO_AVE / (SUELO + 1 - qb[1])
W, H = round((caja[2] - caja[0]) * k), round((caja[3] - caja[1]) * k)
tira = Image.new('RGBA', (W * len(POSES), H), (0, 0, 0, 0))
for i, (pose, _) in enumerate(POSES):
    c = alineados[pose].crop(caja).resize((W, H), Image.LANCZOS)
    c.save(f'{SAL}-{pose}.png'); tira.paste(c, (i * W, 0))
tira.save(f'{SAL}.png')
# paleta corta sin tramado; el borde semitransparente toma el marrón del contorno y el alfa queda en 3 niveles
# (si no, la paleta se llena de colores del borde y aparecen manchas verdosas en el pico)
al = np.asarray(tira.getchannel('A')).astype(int)
rgb = np.asarray(tira.convert('RGB').filter(ImageFilter.MedianFilter(3))).copy()
rgb[al < 200] = (60, 38, 28)
al = np.select([al < 40, al < 200], [0, 140], 255)
Image.fromarray(np.dstack([rgb, al]).astype('uint8'), 'RGBA').quantize(colors=COLORES, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).convert('RGBA').save(f'{SAL}-64.png')
subprocess.run(['cwebp', '-quiet', '-lossless', '-z', '9', f'{SAL}-64.png', '-o', f'{SAL}.webp'], check=True)
# recorte de la quieta para el juego (alto = dibujo), centrado en las patas
r = alineados['quieta']; b = r.getbbox(); m = max(CX - b[0], b[2] - CX)
r.crop((CX - m, b[1], CX + m, SUELO + 1)).save(f'{SAL}-quieta-recorte.png')
med = {'webp': pathlib.Path(f'{SAL}.webp').stat().st_size, 'ancho': W * len(POSES), 'alto': H, 'cuadro': [W, H], 'cuadros': [p for p, _ in POSES]}
pathlib.Path(f'{SAL}-medidas.json').write_text(json.dumps(med))
print(med)
