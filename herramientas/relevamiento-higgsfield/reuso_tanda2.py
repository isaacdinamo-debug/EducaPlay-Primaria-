"""Las piezas de la segunda tanda que el relevamiento resuelve reusando arte
(0 créditos), armadas con lo ya integrado:

  R19 · banner del módulo (guía docente y visor): fondo del estero R01 +
        Kapi saluda + Tatarendy posada, los dos en la arena. WebP 1200×400.
  R22 · árbol de «La escalera de Kapi»: el árbol R08 (v1 con los claros de los
        nidos tapados de verde, v2 tal cual). El fruto sigue siendo fruto.webp
        del juego, aparte, porque baja cuando Kapi llega. WebP 400 px.

    python3 herramientas/relevamiento-higgsfield/reuso_tanda2.py
"""
import io, os
import numpy as np
from PIL import Image
from scipy import ndimage

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
IMG = os.path.join(RAIZ, "modulos/recursos-1g-m01/img")
SAL = os.path.join(RAIZ, "arte/tanda2")

def guardar(im, nombre, tope_kb):
    d = os.path.join(RAIZ, "arte/originales/tanda2/piezas"); os.makedirs(d, exist_ok=True)   # sin pérdida, para el AVIF de integrar_tanda2.py
    im.save(os.path.join(d, nombre.rsplit(".", 1)[0] + ".png"))
    for q in range(86, 20, -4):
        b = io.BytesIO(); im.save(b, "WEBP", quality=q, method=6)
        if b.tell() <= tope_kb * 1024: break
    open(os.path.join(SAL, nombre), "wb").write(b.getvalue())
    print(nombre, im.size, f"{b.tell()/1024:.1f} KB", "q", q)

def alto(im, h):
    return im.resize((round(im.width * h / im.height), h), Image.LANCZOS)

def ajustar(im):
    return im.crop(im.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox())

os.makedirs(SAL, exist_ok=True)

# ---- R19 ----
fondo = Image.open(os.path.join(IMG, "fondo-dia-h.webp")).convert("RGBA")      # 1920×840, horizonte ≈ 41 %
fondo = fondo.resize((1200, 525), Image.LANCZOS).crop((0, 70, 1200, 470))      # 3:1, deja más arena que cielo
kapi = ajustar(Image.open(os.path.join(RAIZ, "arte/kapi/saluda.webp")).convert("RGBA"))
tata = ajustar(Image.open(os.path.join(IMG, "tata-tparada.webp")).convert("RGBA").crop((0, 0, 315, 220)))
for v, (xk, xt) in ((1, (430, 690)), (2, (680, 930))):  # v1 al centro · v2 a la derecha (aire a la izquierda)
    b = fondo.copy()
    k = alto(kapi, 300); t = alto(tata, 150)
    pie = 385                                                 # los dos apoyados en la misma línea de arena
    b.alpha_composite(k, (xk, pie - k.height)); b.alpha_composite(t, (xt, pie - t.height - 4))
    guardar(b.convert("RGB"), f"R19-v{v}.webp", 40)

# ---- R22 ----
arbol = Image.open(os.path.join(IMG, "arbol-nidos.webp")).convert("RGBA")
a = np.asarray(arbol).astype(np.int16)
crema = (a[..., 0] > 215) & (a[..., 1] > 200) & (a[..., 2] > 170) & (a[..., 3] > 200)
et, n = ndimage.label(crema)
for v in (1, 2):
    im = arbol.copy()
    if v == 1:  # los claros de los nidos se tapan con el verde claro de la copa: un árbol común
        arr = np.asarray(im).copy()
        tap = ndimage.binary_dilation(crema, iterations=7) & (a[..., 3] > 200)
        arr[tap] = (125, 160, 80, 255)
        im = Image.fromarray(arr)
    guardar(alto(im, 290), f"R22-v{v}.webp", 20)   # 400×290
