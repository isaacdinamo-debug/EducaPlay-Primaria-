"""Pasa los originales de arte/originales/tanda1/ al tamaño de uso
(arte/tanda1/): recorta los fondos, saca el papel crema de los personajes
por inundación desde los bordes y busca la calidad que entra en el tope de peso.

    python optimizar_tanda1.py
"""
import io, json, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

RAIZ = os.path.join(os.path.dirname(__file__), "..", "..")
ORI = os.path.join(RAIZ, "arte/originales/tanda1")
SAL = os.path.join(RAIZ, "arte/tanda1")

def cubrir(im, w, h):  # escala y recorta al centro
    k = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))

def contener(im, w, h, abajo=True):  # entra entero, centrado (apoyado abajo)
    k = min(w / im.width, h / im.height)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    lienzo = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    lienzo.paste(im, ((w - im.width) // 2, h - im.height if abajo else (h - im.height) // 2), im)
    return lienzo

def sin_papel(im):
    a = np.asarray(im.convert("RGB")).astype(np.int16)
    esq = np.median(np.concatenate([a[:8, :8].reshape(-1, 3), a[:8, -8:].reshape(-1, 3), a[-8:, :8].reshape(-1, 3), a[-8:, -8:].reshape(-1, 3)]), axis=0)
    dist = np.abs(a - esq).sum(-1)
    # el trazo oscuro, engrosado, hace de muro: así la inundación no se cuela por
    # un trazo fino al cuerpo blanco/crema (yabirú)
    muro = ndimage.binary_dilation(a.sum(-1) < 330, iterations=3)
    papel = (dist < 34) & ~muro
    et, _ = ndimage.label(papel)
    borde = np.unique(np.concatenate([et[0], et[-1], et[:, 0], et[:, -1]]))
    fondo = np.isin(et, borde[borde != 0])
    # huecos cerrados chicos del mismo papel (entre las patas); un cuerpo crema grande se queda
    hueco, nh = ndimage.label((dist < 14) & ~fondo)
    if nh:
        areas = ndimage.sum(np.ones_like(dist), hueco, range(1, nh + 1))
        chicos = [i + 1 for i, ar in enumerate(areas) if 150 < ar < dist.size * 0.02]
        fondo |= np.isin(hueco, chicos)
    # recupera la franja que tapó el muro, sin pasar el trazo
    for _ in range(4):
        fondo |= ndimage.binary_dilation(fondo) & (dist < 34) & (a.sum(-1) >= 330)
    alfa = Image.fromarray(((~fondo) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))
    res = im.convert("RGBA"); res.putalpha(alfa)
    return res

def ajustar(im):
    caja = im.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()
    return im.crop(caja)

def guardar(im, nombre, fmt, tope_kb):
    for q in range(88, 20, -4):
        b = io.BytesIO()
        if fmt == "webp": im.save(b, "WEBP", quality=q, method=6)
        else: im.save(b, "AVIF", quality=q, speed=4)
        if b.tell() <= tope_kb * 1024: break
    open(os.path.join(SAL, nombre), "wb").write(b.getvalue())
    return {"archivo": nombre, "kb": round(b.tell() / 1024, 1), "calidad": q, "tope_kb": tope_kb, "tam": f"{im.width}×{im.height}"}

os.makedirs(SAL, exist_ok=True)
fichas = []
def abrir(n): return Image.open(os.path.join(ORI, n + ".png"))
import sys
SOLO = sys.argv[1:]
for v in (1, 2):
    for base, w, h, ta, tw in (("R01-v%d", 1920, 840, 60, 90), ("R02-v%d", 960, 1800, 70, 100),
                               ("R03-h-v%d", 1920, 840, 60, 90), ("R03-v-v%d", 960, 1800, 70, 100)):
        n = base % v
        if SOLO: continue
        im = cubrir(abrir(n).convert("RGB"), w, h)
        fichas += [guardar(im, n + ".avif", "avif", ta), guardar(im, n + ".webp", "webp", tw)]
    for n, w, h, tope, recortar in ((f"R04-v{v}", 920, 120, 15, False), (f"R08-v{v}", 900, 650, 50, False),
                                     (f"R09-v{v}", 600, 900, 45, False), (f"R05-v{v}", 268, 400, 12, True),
                                     (f"R06-v{v}", 340, 420, 30, True), (f"R07-v{v}", 340, 420, 30, True),
                                     (f"R21-tortuga-v{v}", 400, 480, 30, True), (f"R21-yabiru-v{v}", 400, 480, 30, True)):
        if SOLO and n not in SOLO: continue
        im = abrir(n).convert("RGBA")
        if recortar: im = sin_papel(im)
        im = contener(ajustar(im), w, h, abajo=not n.startswith("R04"))
        fichas.append(guardar(im, n + ".webp", "webp", tope))
P = os.path.join(SAL, "pesos.json")
if SOLO and os.path.exists(P):
    viejas = {f["archivo"]: f for f in json.load(open(P))}
    viejas.update({f["archivo"]: f for f in fichas}); fichas = list(viejas.values())
json.dump(fichas, open(P, "w"), ensure_ascii=False, indent=1)
for f in fichas: print(f)
