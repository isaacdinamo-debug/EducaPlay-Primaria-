"""Rehace el banner del módulo 1 (guía docente y visor, R19 de la tanda 2) sobre el fondo nuevo del estero:
el mismo armado de reuso_tanda2.py (v1: Kapi saluda y Tatarendy posada al centro, los dos apoyados en el suelo),
con el suelo de pastizal. AVIF + WebP sin pasar el peso del banner anterior.
    python3 herramientas/fondo-ibera/banner.py"""
import io, os
from PIL import Image
RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
IMG = os.path.join(RAIZ, "modulos/recursos-1g-m01/img")
DST = os.path.join(RAIZ, "arte/guias/1g01-banner")
tope = {e: os.path.getsize(f"{DST}.{e}") for e in ("avif", "webp")}
ajustar = lambda im: im.crop(im.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox())
alto = lambda im, h: im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
fondo = Image.open(os.path.join(IMG, "fondo-dia-h.webp")).convert("RGBA").resize((1200, 525), Image.LANCZOS).crop((0, 70, 1200, 470))
kapi = alto(ajustar(Image.open(os.path.join(RAIZ, "arte/kapi/saluda.webp")).convert("RGBA")), 300)
# Tatarendy C (herramientas/tatarendy): primer cuadro de su tira parada, a ≈ 0,7 del alto de Kapi como en el juego
tata = alto(ajustar(Image.open(os.path.join(IMG, "tata-c-parada.webp")).convert("RGBA").crop((0, 0, 271, 240))), 205)
b = fondo.copy(); pie = 385
b.alpha_composite(kapi, (430, pie - kapi.height)); b.alpha_composite(tata, (685, pie - tata.height - 2))
b = b.convert("RGB")
for e in ("avif", "webp"):
    for q in range(86, 20, -3):
        o = io.BytesIO(); b.save(o, "AVIF" if e == "avif" else "WEBP", quality=q, **({"speed": 4} if e == "avif" else {"method": 6}))
        if o.tell() <= tope[e]: break
    open(f"{DST}.{e}", "wb").write(o.getvalue()); print(e, o.tell(), "tope", tope[e], "q", q)
