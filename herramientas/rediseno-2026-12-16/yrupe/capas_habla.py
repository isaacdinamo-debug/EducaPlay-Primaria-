#!/usr/bin/env python3
"""Habla B de la versión Nano Banana 3, armada con las capas de Layer Separation (sin redibujar).

    python3 -I capas_habla.py <carpeta> [grados]

Lee sep.json (la respuesta de nano_banana_3_layer_separation) y las capas bajadas (sep-base.png = cabeza en el lienzo
entero; sep-0/1/2.png = cuello, cuerpo y patas con su caja). Apila patas, cuerpo, cuello y cabeza; la cabeza gira
sobre la unión con el cuello. Deja capas-habla.png (cabeza girada) y capas-quieta.png (control: debe igualar a n1).
"""
import sys, json, pathlib
from PIL import Image
C = pathlib.Path(sys.argv[1]); G = float(sys.argv[2]) if len(sys.argv) > 2 else -5
d = json.loads((C / 'sep.json').read_text())[0]['result_json']
base = Image.open(C / 'sep-base.png').convert('RGBA')
capas = [(Image.open(C / f'sep-{i}.png').convert('RGBA'), l['bounding_box']['absolute'][:2]) for i, l in enumerate(d['layers'])]
bb = base.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
PIV = (bb[0] + (bb[2] - bb[0]) * .62, bb[3] - 10)   # unión de la cabeza con el cuello
def armar(grados):
    out = Image.new('RGBA', base.size, (0, 0, 0, 0))
    for im, (x, y) in sorted(capas, key=lambda c: -c[1][1]):   # de abajo hacia arriba: patas, cuerpo, cuello
        out.alpha_composite(im, (x, y))
    out.alpha_composite(base.rotate(grados, resample=Image.BICUBIC, center=PIV))
    return out
armar(0).save(C / 'capas-quieta.png'); armar(G).save(C / 'capas-habla.png')
print('pivote', PIV, 'giro', G)
