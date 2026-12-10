#!/usr/bin/env python3
"""PDF para imprimir dentro del presupuesto (≤ 1,5 MB, LEEME.md C11), sin cambiar su resolución.

Chrome (herramientas/modulos-docentes-12-09/pdf_materiales.js) guarda las ilustraciones del PDF sin pérdida (Flate):
el cuadernillo de 2G-M01 y las tarjetas de 1G-M02 pesaban 3,5 y 2,9 MB. Este paso recodifica cada imagen en color
como JPEG de calidad 80 (sin submuestreo de color) con los mismos píxeles y el mismo perfil de color (la transparencia queda aparte, sin pérdida) y sólo si pesa menos.
El texto y los trazos vectoriales no se tocan. Correrlo después de pdf_materiales.js:

  python3 -m venv /tmp/v && /tmp/v/bin/pip install pikepdf pillow
  /tmp/v/bin/python herramientas/peso-y-motor-12-09/aligerar_pdf.py materiales/<archivo>.pdf [...]
"""
import io
import sys

import pikepdf
from PIL import Image

CALIDAD = 80
for ruta in sys.argv[1:]:
    pdf = pikepdf.open(ruta, allow_overwriting_input=True)
    vistos, antes, despues = set(), 0, 0
    for im in list(pdf.objects):   # todas las imágenes, también las que están dentro de otros objetos (formularios)
        if True:
            if not isinstance(im, pikepdf.Stream) or im.get('/Subtype') != pikepdf.Name('/Image') or im.objgen in vistos:
                continue
            vistos.add(im.objgen)
            crudo = len(im.read_raw_bytes())
            cs = im.get('/ColorSpace')
            rgb = cs == pikepdf.Name('/DeviceRGB') or (isinstance(cs, pikepdf.Array) and cs[0] == pikepdf.Name('/ICCBased') and int(cs[1].get('/N', 0)) == 3)
            if im.get('/Filter') != pikepdf.Name('/FlateDecode') or not rgb or int(im.get('/BitsPerComponent', 8)) != 8:
                continue
            pix = Image.frombytes('RGB', (int(im.Width), int(im.Height)), im.read_bytes())
            buf = io.BytesIO()
            pix.save(buf, 'JPEG', quality=CALIDAD, subsampling=0)
            if buf.tell() >= crudo:
                continue
            antes += crudo
            despues += buf.tell()
            im.write(buf.getvalue(), filter=pikepdf.Name('/DCTDecode'))
            if '/DecodeParms' in im:
                del im['/DecodeParms']
    pdf.save(ruta, compress_streams=True, object_stream_mode=pikepdf.ObjectStreamMode.generate)
    print(f'{ruta}: imágenes {antes / 1024:.0f} KB → {despues / 1024:.0f} KB')
