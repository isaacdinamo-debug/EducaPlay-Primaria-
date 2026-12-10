#!/usr/bin/env python3
"""Compara dos carpetas de capturas de capturar.js, pantalla por pantalla.

  python3 herramientas/peso-y-motor-12-09/comparar.py <antes>[,<antes2>…] <despues> [--diff carpeta] [--json salida.json]

Con varias carpetas «antes» (dos corridas del mismo código) vale la que más se parece: así no cuenta como cambio lo que
varía entre dos corridas iguales (un temporizador que cae un cuadro antes o después).

Por cada captura: porcentaje de píxeles que cambian (más de 24 niveles en algún canal), diferencia media y
PSNR. «igual» = ningún píxel cambia más de 24 niveles; «leve» = menos de 0,5 % de píxeles y PSNR ≥ 35 dB
(lo que deja una imagen recomprimida sin pérdida visible); «distinta» = lo demás (hay que mirarla).
Con --diff guarda, para las distintas, la imagen antes | después | diferencia.
"""
import json
import math
import pathlib
import sys

import numpy as np
from PIL import Image

a_dirs = [pathlib.Path(x) for x in sys.argv[1].split(',')]
d_dir = pathlib.Path(sys.argv[2])
a_dir = a_dirs[0]
DIFF = pathlib.Path(sys.argv[sys.argv.index('--diff') + 1]) if '--diff' in sys.argv else None
JSON = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
res, cuenta = [], {'igual': 0, 'leve': 0, 'distinta': 0, 'falta': 0}
for fa in sorted(a_dir.glob('*.png')):
    fd = d_dir / fa.name
    if not fd.exists():
        cuenta['falta'] += 1
        res.append({'captura': fa.stem, 'estado': 'falta'})
        continue
    D = np.asarray(Image.open(fd).convert('RGB'), dtype=np.int16)
    candidatas = [x / fa.name for x in a_dirs if (x / fa.name).exists()]
    def dif_de(c):
        A0 = np.asarray(Image.open(c).convert('RGB'), dtype=np.int16)
        return (A0.shape != D.shape, float((np.abs(A0 - D).max(axis=2) > 24).mean()) if A0.shape == D.shape else 1.0)
    fa = min(candidatas, key=dif_de)
    A = np.asarray(Image.open(fa).convert('RGB'), dtype=np.int16)
    if A.shape != D.shape:
        estado, pct, psnr, media = 'distinta', 100.0, 0.0, 255.0
    else:
        dif = np.abs(A - D)
        mx = dif.max(axis=2)
        pct = float((mx > 24).mean() * 100)
        mse = float((dif.astype(np.float64) ** 2).mean())
        psnr = 99.0 if mse == 0 else 10 * math.log10(255 ** 2 / mse)
        media = float(dif.mean())
        estado = 'igual' if pct == 0 else ('leve' if pct < 0.5 and psnr >= 35 else 'distinta')
    cuenta[estado] += 1
    res.append({'captura': fa.stem, 'estado': estado, 'pct': round(pct, 3), 'psnr': round(psnr, 1), 'media': round(media, 2)})
    if estado == 'distinta' and DIFF:
        DIFF.mkdir(parents=True, exist_ok=True)
        ia, idd = Image.open(fa).convert('RGB'), Image.open(fd).convert('RGB')
        w, h = ia.size
        lienzo = Image.new('RGB', (w * 3, h), 'white')
        lienzo.paste(ia, (0, 0)); lienzo.paste(idd.resize(ia.size), (w, 0))
        if A.shape == D.shape:
            m = (np.abs(A - D).max(axis=2) > 24)
            rojo = np.asarray(ia).copy() // 3 + 120
            rojo[m] = [230, 30, 30]
            lienzo.paste(Image.fromarray(rojo.astype(np.uint8)), (w * 2, 0))
        lienzo.thumbnail((2400, 1200))
        lienzo.save(DIFF / (fa.stem + '.webp'), quality=70)
print(f"{len(res)} capturas: {cuenta['igual']} iguales, {cuenta['leve']} con diferencias leves, {cuenta['distinta']} distintas, {cuenta['falta']} faltan")
for r in res:
    if r['estado'] in ('distinta', 'falta'):
        print('  ', r)
if JSON:
    pathlib.Path(JSON).write_text(json.dumps({'cuenta': cuenta, 'capturas': res}, ensure_ascii=False, indent=1), encoding='utf-8')
