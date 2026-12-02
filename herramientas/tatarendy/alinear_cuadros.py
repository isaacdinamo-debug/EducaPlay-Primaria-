"""Recorta y alinea los cuadros de Tatarendy C (ediciones de Nano Banana 2 sobre la lámina).

    python3 alinear_cuadros.py <carpeta con in/ y out/>

Cada edición se lleva al tamaño de su cuadro base, se le saca el papel crema y se busca el
corrimiento y la escala que mejor la apoyan sobre la base, mirando sólo la parte que no tenía
que cambiar (patas y cuerpo si está parada, cabeza y cuerpo si vuela). Así la tira no salta.
Deja PNG con transparencia en cuadros/<grupo>-<cuadro>.png, todos del mismo lienzo por grupo.
"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage

D = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cuadros")
# grupo: (base, [ediciones], zona quieta en fracciones del lienzo x0,y0,x1,y1)
GRUPOS = {
    "parada": ("in/parada", ["out/parpadea", "out/habla", "out/saluda"], (0.25, 0.62, 0.85, 0.82)),
    "vuelo": ("in/vuelo", ["out/vuelo-medio", "out/vuelo-abajo"], (0.05, 0.30, 0.45, 0.68)),
    "vpapel": ("in/vpapel", ["out/vpapel-abajo"], (0.22, 0.30, 0.62, 0.62)),
    "festeja": ("in/festeja", ["out/festeja-medio"], (0.25, 0.30, 0.75, 0.80)),
    "papel": ("in/papel", [], None),
}

def recorte(im):
    a = np.asarray(im.convert("RGB")).astype(int)
    borde = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    d = np.sqrt(((a - np.median(borde, axis=0)) ** 2).sum(2))
    lab, _ = ndimage.label(d < 26)
    toca = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(toca))
    fig = ndimage.binary_opening(~bg, iterations=1)
    # sólo la figura más grande (y lo pegado a ella): fuera manchas sueltas
    g, n = ndimage.label(ndimage.binary_dilation(fig, iterations=6))
    if n > 1:
        tam = ndimage.sum(fig, g, range(1, n + 1)); fig &= g == (np.argmax(tam) + 1)
    al = np.where(fig, 255, 0).astype(np.uint8)
    cerca = ndimage.binary_dilation(~fig, iterations=2) & fig
    al[cerca] = np.clip((d[cerca] - 6) / 30 * 255, 0, 255).astype(np.uint8)
    return np.dstack([np.asarray(im.convert("RGB")), al])

def transformar(rgba, s, dx, dy, W, H):
    im = Image.fromarray(rgba, "RGBA")
    w, h = im.size
    im2 = im.resize((round(w * s), round(h * s)), Image.LANCZOS)
    c = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    c.paste(im2, (round((W - im2.width) / 2 + dx), round((H - im2.height) / 2 + dy)), im2)
    return np.asarray(c)

def costo(base, prueba, zona):
    x0, y0, x1, y1 = zona
    a = base[y0:y1, x0:x1].astype(float); b = prueba[y0:y1, x0:x1].astype(float)
    m = (a[..., 3] > 128) | (b[..., 3] > 128)
    if not m.any(): return 1e9
    dif = np.abs(a[..., :3] - b[..., :3]).sum(2) * (a[..., 3] > 128) * (b[..., 3] > 128)
    dif += 255 * 3 * ((a[..., 3] > 128) ^ (b[..., 3] > 128))
    return dif[m].mean()

os.makedirs(OUT, exist_ok=True)
for grupo, (base, eds, zona) in GRUPOS.items():
    bim = Image.open(os.path.join(D, base + ".png")); W, H = bim.size
    b = recorte(bim)
    Image.fromarray(b, "RGBA").save(os.path.join(OUT, f"{grupo}-base.png"))
    for e in eds:
        eim = Image.open(os.path.join(D, e + ".png")).convert("RGB").resize((W, H), Image.LANCZOS)
        r = recorte(eim)
        z = tuple(int(v) for v in (zona[0] * W, zona[1] * H, zona[2] * W, zona[3] * H))
        # búsqueda gruesa a media resolución y fina a resolución completa
        mejor = (1e9, 1, 0, 0)
        bh = b[::2, ::2]; zh = tuple(v // 2 for v in z)
        rh = np.asarray(Image.fromarray(r, "RGBA").resize((W // 2, H // 2), Image.LANCZOS))
        for s in np.arange(0.95, 1.051, 0.01):
            for dx in range(-20, 21, 2):
                for dy in range(-20, 21, 2):
                    c = costo(bh, transformar(rh, s, dx, dy, W // 2, H // 2), zh)
                    if c < mejor[0]: mejor = (c, s, dx * 2, dy * 2)
        _, s0, dx0, dy0 = mejor
        for s in (s0 - .005, s0, s0 + .005):
            for dx in range(dx0 - 3, dx0 + 4):
                for dy in range(dy0 - 3, dy0 + 4):
                    c = costo(b, transformar(r, s, dx, dy, W, H), z)
                    if c < mejor[0]: mejor = (c, s, dx, dy)
        c, s, dx, dy = mejor
        Image.fromarray(transformar(r, s, dx, dy, W, H), "RGBA").save(os.path.join(OUT, f"{grupo}-{os.path.basename(e)}.png"))
        print(f"{grupo}-{os.path.basename(e)}: escala {s:.3f} corrimiento {dx},{dy} diferencia {c:.1f}")
