#!/usr/bin/env python3
"""D-08 (auditoría 12/2026): el suelo de arena de la bienvenida pasa a pastizal, sin IA.

Toma los fondos del estero (arte/bienvenida/estero-*.webp), y en la parte de abajo cambia los píxeles de tono
arena (naranja-amarillo, saturados y claros) por el verde del pastizal del juego (#a3b17f, el de
fondo-dia-v), conservando las luces y sombras de cada píxel (huellas, matas y bordes siguen igual).
El agua, el cielo, las plantas y el sol no se tocan. Guarda WebP y AVIF (SVT-AV1 crf 38) con el mismo nombre.
Requiere Pillow y numpy (en esta Mac: /Library/Frameworks/Python.framework/Versions/3.14/bin/python3).
Los originales quedan en archivo/arte-antes-de-recodificar/arte/bienvenida/.
  python3 herramientas/pastizal_bienvenida.py
"""
import pathlib, subprocess, sys, tempfile
import numpy as np
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ORIG = RAIZ / 'archivo/arte-antes-de-recodificar/arte/bienvenida'
DEST = RAIZ / 'arte/bienvenida'
VERDE = np.array([0xa3, 0xb1, 0x7f], dtype=np.float32)   # pastizal del juego
ARENA = np.array([0xf6, 0xc9, 0x6b], dtype=np.float32)   # arena media de la bienvenida


def pastizal(img, desde=0.42):
    a = np.asarray(img.convert('RGB')).astype(np.float32)
    h, w, _ = a.shape
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx, mn = a.max(-1), a.min(-1)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    # tono en grados
    d = np.maximum(mx - mn, 1e-3)
    hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    arena = (hue >= 18) & (hue <= 52) & (sat > 0.22) & (mx > 120)
    filas = np.arange(h)[:, None] >= int(h * desde)
    m = arena & filas
    # suavizar el borde de la máscara para no dejar escalones
    mk = Image.fromarray((m * 255).astype(np.uint8)).filter(__import__('PIL.ImageFilter', fromlist=['x']).GaussianBlur(1.2))
    k = np.asarray(mk).astype(np.float32)[..., None] / 255
    luz = (a.mean(-1, keepdims=True) / ARENA.mean())          # cuánto más clara u oscura que la arena media
    nuevo = np.clip(VERDE * luz, 0, 255)
    out = a * (1 - k) + nuevo * k
    return Image.fromarray(out.round().astype(np.uint8))


for n in ['estero-vertical-v3', 'estero-horizontal-v2', 'estero-panoramico-v2']:
    src = ORIG / f'{n}.webp'
    if not src.exists():
        sys.exit(f'Falta el original {src}')
    im = pastizal(Image.open(src))
    with tempfile.TemporaryDirectory() as t:
        png = pathlib.Path(t) / 'x.png'; im.save(png)
        im.save(DEST / f'{n}.webp', 'WEBP', quality=82, method=6)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(png), '-c:v', 'libsvtav1', '-crf', '38', '-preset', '4',
                        '-frames:v', '1', str(DEST / f'{n}.avif')], check=True, stderr=subprocess.DEVNULL)
    print(n, (DEST / f'{n}.webp').stat().st_size // 1024, 'KB webp,', (DEST / f'{n}.avif').stat().st_size // 1024, 'KB avif')
