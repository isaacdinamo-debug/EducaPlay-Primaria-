# Item 243: pasa las tiras y los dibujos nuevos (PNG) al kit como WebP sin pérdida con paleta de 128 colores.
#   python3 exportar.py <entrada.png> <salida.webp> [colores]
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA'); n = int(sys.argv[3]) if len(sys.argv) > 3 else 128
q = im.quantize(n, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).convert('RGBA')
q.save(sys.argv[2], 'WEBP', lossless=True, quality=100, method=6)
import os; print(sys.argv[2], im.size, os.path.getsize(sys.argv[2]))
