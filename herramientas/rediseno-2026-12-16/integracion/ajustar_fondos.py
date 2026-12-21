# Ajustes técnicos de las franjas del estero (item 207, integración). No redibuja.
#   python3 herramientas/rediseno-2026-12-16/integracion/ajustar_fondos.py
# Lee los originales desde git (ae32c89) y escribe en arte/kit/escenario/.
#  · pastizal: el agua de arriba queda lisa y del mismo tono que la franja de agua (saca el reflejo borroso de un
#    camalote que no está y las manchas grises del empalme).
#  · estero: el plano lejano (orilla de enfrente, casa, palmera, lapacho) baja un poco de contraste y de nitidez,
#    para que los personajes, que están cerca, se lean delante.
import io, subprocess, json
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

RAIZ = Path(__file__).resolve().parents[3]
ORIGEN = 'ae32c89'
ESC = 'arte/kit/escenario'

def original(rel):
    datos = subprocess.run(['git', 'show', f'{ORIGEN}:{rel}'], cwd=RAIZ, capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(datos)).convert('RGB')

def hsv(a):
    a = a / 255.0
    mx, mn = a.max(2), a.min(2); d = mx - mn + 1e-9
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = np.where(mx > 0, (mx - mn) / (mx + 1e-9), 0)
    return h, s, mx

def agua_lisa(im, agua_ref):
    px = np.array(im).astype(float); H, W = px.shape[:2]
    h, s, v = hsv(px)
    agua = (h > 118) & (h < 215) & (s > .12) & (v > .45)
    # el agua del pastizal está arriba: lo que queda debajo de la orilla no se toca
    filas = agua.mean(1); hasta = int(np.argmax(filas < .02)) if (filas < .02).any() else H
    agua[hasta:] = False
    agua = nd.binary_opening(agua, iterations=1)
    # restos chicos encerrados en el agua (el reflejo del camalote): también pasan a agua
    resto, n = nd.label(~agua[:hasta])
    if n:
        tam = nd.sum(np.ones(resto.shape), resto, range(1, n + 1))
        borde = set(np.unique(resto[-1])) | set(np.unique(resto[:, 0])) | set(np.unique(resto[:, -1]))
        chicos = [i + 1 for i, t in enumerate(tam) if t < 400 and (i + 1) not in borde]
        agua[:hasta][np.isin(resto, chicos)] = True
    # color de cada fila: continúa el borde de abajo de la franja de agua y se aclara apenas hacia la orilla
    ref = np.array(agua_ref).astype(float)[-4:].reshape(-1, 3).mean(0)
    puro = agua & (s > .55)
    filacol = np.array([px[y][puro[y]].mean(0) if puro[y].sum() > W * .2 else ref for y in range(H)])
    filacol = nd.uniform_filter1d(filacol, 9, axis=0)
    nuevo = np.broadcast_to(filacol[:, None, :], px.shape).copy()
    # un velo suave en el borde, para que la orilla y las matas no queden recortadas
    m = nd.gaussian_filter(agua.astype(float), 1.2)
    m = np.clip(m * 1.3, 0, 1) * agua.astype(float) + np.clip(m - .5, 0, .5) * (~agua)
    px = px * (1 - m[..., None]) + nuevo * m[..., None]
    return Image.fromarray(px.clip(0, 255).astype(np.uint8))

def suelo_humedo(im):
    # el suelo gris de la orilla se lee como tierra seca: se lleva hacia un verde de pastizal húmedo, sin cambiar luz
    px = np.array(im).astype(float)
    h, s, v = hsv(px)
    suelo = (s < .36) & (v > .5) & (h > 40) & (h < 110)
    m = nd.gaussian_filter(suelo.astype(float), 1.0)[..., None]
    verde = np.array([150, 176, 104], float)                     # pasto húmedo, mismo valor que el gris original
    lum = px.mean(2, keepdims=True); tinte = verde / verde.mean() * lum
    px = px * (1 - m * .55) + tinte * (m * .55)
    return Image.fromarray(px.clip(0, 255).astype(np.uint8))

def plano_lejano(im, hasta=.62, desat=.82, blur=.7):
    # a partir de la fila 'hasta' (fracción) la franja queda intacta; arriba, transición gradual
    px = np.array(im).astype(float); H = px.shape[0]
    suave = np.array(im.filter(ImageFilter.GaussianBlur(blur))).astype(float)
    gris = suave.mean(2, keepdims=True)
    lejos = gris + (suave - gris) * desat
    lejos = lejos * .94 + 255 * .06                                # algo de aire
    t = np.clip((hasta - np.arange(H) / H) / hasta * 1.6, 0, 1)[:, None, None]
    return Image.fromarray((px * (1 - t) + lejos * t).clip(0, 255).astype(np.uint8))

def guardar(im, rel, tope):
    # tope: no pesar más que el original (el módulo completo tiene que quedar por debajo de 5 MB)
    tope = min(tope, int(subprocess.run(['git', 'cat-file', '-s', f'{ORIGEN}:{rel}'], cwd=RAIZ, capture_output=True, text=True).stdout))
    destino = RAIZ / rel
    for q in (88, 84, 80, 76, 72, 68, 64):
        im.save(destino, 'WEBP', quality=q, method=6)
        if destino.stat().st_size <= tope: break
    return round(destino.stat().st_size / 1000, 1)

if __name__ == '__main__':
    r = {}
    for o in 'hpv':
        agua = original(f'{ESC}/{o}-agua.webp')
        r[f'{o}-pastizal'] = guardar(suelo_humedo(agua_lisa(original(f'{ESC}/{o}-pastizal.webp'), agua)), f'{ESC}/{o}-pastizal.webp', 40000)
        r[f'{o}-estero'] = guardar(plano_lejano(original(f'{ESC}/{o}-estero.webp')), f'{ESC}/{o}-estero.webp', 70000)
    print(json.dumps(r))
