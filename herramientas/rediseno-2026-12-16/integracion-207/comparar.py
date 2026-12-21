#!/usr/bin/env python3
"""Compara las capturas de paridad (item 207): antes (cada rama) y después (la integración).
   python3 herramientas/rediseno-2026-12-16/integracion-207/comparar.py <antes> <después> [lienzos-antes.json]
Por captura: píxeles distintos (más de 24 de diferencia en algún canal) y si las huellas de los lienzos coinciden.
Las capturas con diferencia dejan una imagen de diferencias en <después>/dif/."""
import json, pathlib, sys
from PIL import Image, ImageChops

antes, despues = map(pathlib.Path, sys.argv[1:3])
lienzos_a = json.loads(pathlib.Path(sys.argv[3] if len(sys.argv) > 3 else antes / 'lienzos.json').read_text())
lienzos_d = json.loads((despues / 'lienzos.json').read_text())
(despues / 'dif').mkdir(exist_ok=True)
filas, malos = [], 0
for a in sorted(antes.glob('*.png')):
    d = despues / a.name
    clave = a.stem
    if not d.exists():
        filas.append((clave, 'falta después', None)); malos += 1; continue
    ia, id_ = Image.open(a).convert('RGB'), Image.open(d).convert('RGB')
    if ia.size != id_.size:
        filas.append((clave, f'tamaño {ia.size} ≠ {id_.size}', None)); malos += 1; continue
    dif = ImageChops.difference(ia, id_)
    masc = dif.convert('L').point(lambda v: 255 if v > 24 else 0)
    n = sum(1 for v in masc.getdata() if v)
    pct = 100 * n / (ia.size[0] * ia.size[1])
    igual_lienzo = lienzos_a.get(clave) == lienzos_d.get(clave)
    if n:
        dif.point(lambda v: min(255, v * 4)).save(despues / 'dif' / a.name)
    filas.append((clave, f'{pct:.3f} % píxeles', igual_lienzo))
for clave, txt, ok in filas:
    print(f'{clave:40s} {txt:22s} lienzos {"iguales" if ok else "DISTINTOS" if ok is False else "-"}')
print(f'\n{len(filas)} capturas; lienzos distintos: {sum(1 for f in filas if f[2] is False)}; con píxeles distintos: {sum(1 for f in filas if not f[1].startswith("0.000"))}')
