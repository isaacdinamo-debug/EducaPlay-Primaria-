"""Etapa 3 · paso 2: pasa los originales elegidos (arte/originales/etapa3/*.png) a WebP recortados para el juego.
    /usr/bin/python3 herramientas/webp_etapa3.py
Recorta el margen transparente, escala al alto (o ancho) pedido y guarda en modulos/recursos-1g-m01/img/."""
import os
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIG = os.path.join(RAIZ, 'arte/originales/etapa3')
DEST = os.path.join(RAIZ, 'modulos/recursos-1g-m01/img')
# id del original -> (nombre en el juego, medida, 'h' alto o 'w' ancho)
PIEZAS = {
  'A1-1-c': ('palmera-sin', 900, 'h'),
  'T-9-a': ('cria', 200, 'h'), 'T-9-feliz': ('cria-feliz', 200, 'h'), 'T-9-triste': ('cria-triste', 200, 'h'),
  'T-9-duda': ('cria-duda', 200, 'h'), 'T-9-llora': ('cria-llora', 200, 'h'), 'T-9-come': ('cria-come', 200, 'h'),
  'nido': ('nido', 900, 'w'),
  'A1-13-a': ('kapi-senala-mata', 420, 'h'), 'kapi-triste': ('kapi-triste', 420, 'h'),
  'A3-5-a': ('mensaje', 400, 'h'),
  'A4-4-a-cerrado': ('bolsito-cerrado', 320, 'h'), 'A4-4-a-abierto2': ('bolsito-abierto', 320, 'h'),
  'A5-4-a2': ('tata-vuela-mapa', 420, 'w'), 'A5-4-b2': ('tata-mapa', 420, 'h'),
}
for src, (nom, med, eje) in PIEZAS.items():
    im = Image.open(os.path.join(ORIG, src + '.png')).convert('RGBA')
    a = im.split()[3].point(lambda v: 255 if v > 12 else 0)
    im = im.crop(a.getbbox())
    w, h = im.size
    k = med / (h if eje == 'h' else w)
    im = im.resize((round(w * k), round(h * k)), Image.LANCZOS)
    out = os.path.join(DEST, nom + '.webp')
    im.save(out, 'WEBP', quality=82, method=6)
    print(nom, im.size, os.path.getsize(out))
