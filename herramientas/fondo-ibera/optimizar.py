"""Fondo del módulo 1 con suelo de estero (variante B, integrada el 02/12/2026: se copian img/B-* a
modulos/recursos-1g-m01/img/fondo-*; los topes de peso son los del fondo de arena anterior).
Toma los originales de Higgsfield (arte/originales/fondo-ibera/, no se suben),
recorta al tamaño de uso alineando el borde de arriba del agua con el fondo
actual (así no se mueve nada jugable) y guarda AVIF + WebP sin pasar el peso
del archivo actual equivalente. Uso: python optimizar.py ORIGINALES"""
import io, os, sys, json
import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
ACT = os.path.join(AQUI, "..", "..", "modulos", "recursos-1g-m01", "img")
ORI = sys.argv[1]
SAL = os.path.join(AQUI, "img"); os.makedirs(SAL, exist_ok=True)

def agua(im):
    """fila (0..1) donde empieza la franja de agua (azul o lila: más azul que rojo y verde). El ocaso actual tiene
    el agua rosada, así que la altura de referencia se toma siempre del fondo de día."""
    a = np.asarray(im.convert("RGB")).astype(int)
    c = a[:, a.shape[1] // 4: 3 * a.shape[1] // 4]
    azul = ((c[..., 2] - np.maximum(c[..., 0], c[..., 1])) > 8).mean(1) > .6
    filas = np.nonzero(azul)[0]
    return filas[0] / a.shape[0]

def recortar(im, w, h, y_obj):
    """cubre w×h y deja el borde del agua en y_obj; si hace falta agranda un poco para poder alinearlo"""
    f = agua(im)
    s = max(w / im.width, h / im.height)
    s = max(s, h * (1 - y_obj) / (im.height * (1 - f)) if f > y_obj else y_obj * h / (im.height * f))
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    top = int(round(f * im.height - y_obj * h)); top = max(0, min(top, im.height - h))
    izq = (im.width - w) // 2
    return im.crop((izq, top, izq + w, top + h))

def guardar(im, nombre, fmt, tope):
    for q in range(90, 10, -3):
        b = io.BytesIO()
        if fmt == "webp": im.save(b, "WEBP", quality=q, method=6)
        else: im.save(b, "AVIF", quality=q, speed=4)
        if b.tell() <= tope: break
    open(os.path.join(SAL, nombre), "wb").write(b.getvalue())
    return {"archivo": nombre, "bytes": b.tell(), "tope": tope, "calidad": q}

# variante -> (original, encuadre actual)
PIEZAS = [("B-dia-h", "h-B", "fondo-dia-h"), ("B-dia-v", "v-B", "fondo-dia-v"),
          ("B-ocaso-h", "oh-B", "fondo-ocaso-h"), ("B-ocaso-v", "ov-B", "fondo-ocaso-v")]   # B, la elegida (A y C se borraron)
fichas = []
for nombre, ori, actual in PIEZAS:
    ref = Image.open(os.path.join(ACT, actual + ".webp"))
    im = recortar(Image.open(os.path.join(ORI, ori + ".png")).convert("RGB"), ref.width, ref.height, agua(Image.open(os.path.join(ACT, actual.replace("ocaso", "dia") + ".webp"))))
    for fmt in ("avif", "webp"):
        tope = os.path.getsize(os.path.join(ACT, f"{actual}.{fmt}"))
        f = guardar(im, f"{nombre}.{fmt}", fmt, tope); f["actual"] = f"{actual}.{fmt}"; fichas.append(f)
json.dump(fichas, open(os.path.join(AQUI, "pesos.json"), "w"), ensure_ascii=False, indent=1)
for f in fichas: print(f)
