"""Saca la sombra color arena (la elipse de suelo pegada al dibujo) de las poses de Kapi y pone en su lugar
una sombra suave y neutra (castaño al 16 %, difuminada), que sirve igual sobre arena y sobre el estero verde.
Pedido del 2/12 para el fondo nuevo. Sólo toca la franja de abajo de cada cuadro (los pies); el resto del dibujo
queda igual. Las tiras se procesan cuadro por cuadro. Pisa los archivos (los originales quedan en git).

    /usr/local/bin/python3 herramientas/sacar_sombra_arena.py
"""
import colorsys, os
from PIL import Image, ImageDraw, ImageFilter

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
IMG = "modulos/recursos-1g-m01/img/"
# archivo: cantidad de cuadros (1 = pose suelta)
PIEZAS = {IMG + "kapi-busca.webp": 12, IMG + "tata-khabla.webp": 24, IMG + "tata-kcamina.webp": 14, IMG + "tata-kquieta.webp": 3,
          IMG + "kapi-dale.webp": 1, IMG + "kapi-uy.webp": 1, IMG + "9038b62b73eb9f04.webp": 1,
          "arte/kapi/dale.webp": 1, "arte/kapi/uy.webp": 1, "arte/kapi/reposo.webp": 1}
AVIF = {IMG + "kapi-busca.webp", IMG + "kapi-dale.webp", IMG + "kapi-uy.webp"}   # tienen su AVIF al lado

def es_contorno(r, g, b, a):
    return a > 90 and colorsys.rgb_to_hls(r / 255, g / 255, b / 255)[1] < .3

def cuadro(im):
    """Kapi está cerrado por su contorno oscuro; la elipse de arena queda afuera. En la franja de los pies
    (desde el 70 % del alto) se rellena desde lo transparente por todo lo que no sea contorno: lo que se
    alcanza (la elipse y su borde) se vuelve transparente. La piel, adentro del contorno, no se toca."""
    W, H = im.size; px = im.load(); y0 = int(H * .70)
    vis = set(); pila = [(x, y) for y in range(y0, H) for x in (0, W - 1)] + [(x, H - 1) for x in range(W)]
    pila = [q for q in pila if not es_contorno(*px[q])]
    vis.update(pila)
    while pila:
        x, y = pila.pop()
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < W and y0 <= ny < H and (nx, ny) not in vis and not es_contorno(*px[nx, ny]): vis.add((nx, ny)); pila.append((nx, ny))
    for x, y in vis:
        r, g, b, a = px[x, y]
        if a: px[x, y] = (r, g, b, 0)
    # el contorno de la elipse que quedó suelto (no pegado al cuerpo): se saca lo que no toca la fila y0
    keep = set(); pila = [(x, y0) for x in range(W) if px[x, y0][3] > 40]; keep.update(pila)
    while pila:
        x, y = pila.pop()
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1), (x + 1, y + 1), (x - 1, y + 1)):
            if 0 <= nx < W and y0 <= ny < H and (nx, ny) not in keep and px[nx, ny][3] > 40: keep.add((nx, ny)); pila.append((nx, ny))
    for y in range(y0 + 1, H):
        for x in range(W):
            if px[x, y][3] and (x, y) not in keep: r, g, b, a = px[x, y]; px[x, y] = (r, g, b, 0)
    # pedacitos sueltos que no tocan el cuerpo (la punta de una totora, motas): se queda sólo la pieza más grande
    comp = {}; partes = []
    for y in range(H):
        for x in range(W):
            if px[x, y][3] > 40 and (x, y) not in comp:
                k = len(partes); pila = [(x, y)]; comp[(x, y)] = k; n = 0
                while pila:
                    a, b = pila.pop(); n += 1
                    for na in (a - 1, a, a + 1):
                        for nb in (b - 1, b, b + 1):
                            if 0 <= na < W and 0 <= nb < H and (na, nb) not in comp and px[na, nb][3] > 40: comp[(na, nb)] = k; pila.append((na, nb))
                partes.append(n)
    if partes:
        mayor = max(range(len(partes)), key=partes.__getitem__)
        for (x, y), k in comp.items():
            if k != mayor and partes[k] < partes[mayor] * .02: r, g, b, a = px[x, y]; px[x, y] = (r, g, b, 0)
    # los pies: lo que queda en la franja de abajo
    a = im.getchannel("A").crop((0, int(H * .84), W, H)).point(lambda v: 255 if v > 110 else 0)
    bb = a.getbbox()
    if not bb: return im
    pie = int(H * .84) + bb[3]; ancho = (bb[2] - bb[0]) * 1.15; cx = (bb[0] + bb[2]) / 2; alto = max(8, ancho * .16)
    sombra = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(sombra)
    d.ellipse((cx - ancho / 2, pie - alto * .7, cx + ancho / 2, min(H - 1, pie + alto * .3)), fill=(43, 29, 20, 44))
    sombra = sombra.filter(ImageFilter.GaussianBlur(max(2, alto * .25)))
    sombra.alpha_composite(im); return sombra

for rel, n in PIEZAS.items():
    p = os.path.join(RAIZ, rel); im = Image.open(p).convert("RGBA"); W, H = im.size; fw = W // n
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    for k in range(n): out.paste(cuadro(im.crop((k * fw, 0, (k + 1) * fw, H))), (k * fw, 0))
    antes = os.path.getsize(p); out.save(p, "WEBP", quality=80, method=6)
    if rel in AVIF: out.save(p[:-5] + ".avif", "AVIF", quality=62, speed=4)
    print(rel, n, "cuadros", antes, "→", os.path.getsize(p), "B")
