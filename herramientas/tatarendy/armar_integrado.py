"""Arma todas las piezas de Tatarendy C para el juego y el sitio, a partir de los cuadros alineados
(cuadros/*.png, ver alinear_cuadros.py) y de las poses recortadas (img/).

    /usr/local/bin/python3 herramientas/tatarendy/armar_integrado.py

Juego (modulos/recursos-1g-m01/img/):
  tata-c-parada.webp  tira de 6 cuadros, quieta y parpadea (mira a la izquierda, como la tira vieja)
  tata-c-habla.webp   tira de 2 cuadros, pico cerrado / abierto
  tata-c-saluda.webp  un cuadro, saluda con el ala
  tata-c-vuelo.webp   tira de 4 cuadros, aleteo
  tata-c-vmapa.webp   tira de 2 cuadros, vuela con el mapa en el pico
  tata-c-mapa.webp    parada con el mapa en el pico
  tata-c-cara.webp    cara para los subtítulos
Sitio: arte/cuerpo, arte/companeros-video (reposo, saluda, festeja en WebM con alfa y póster),
  arte/companeros, arte/animales, arte/lugares, arte/bienvenida y materiales/img/tata.webp.
  El banner de la guía lo arma herramientas/fondo-ibera/banner.py.
Escribe medidas.json con las proporciones que usa tataIMG() del juego.
"""
import json, os, subprocess, tempfile, shutil
import numpy as np
from PIL import Image, ImageOps, ImageDraw, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
C = lambda n: Image.open(os.path.join(AQUI, "cuadros", n + ".png")).convert("RGBA")
JUEGO = os.path.join(RAIZ, "modulos/recursos-1g-m01/img")
ALTO_CELDA = 240

def sin_piso(im):
    """Saca la elipse de arena de abajo (el juego dibuja su propio piso)."""
    a = np.asarray(im).copy(); bb = im.getbbox(); y0 = int(bb[1] + (bb[3] - bb[1]) * .72)
    rgb = a[y0:, :, :3].astype(int)
    arena = (rgb[..., 0] > 150) & (rgb[..., 1] > 120) & ((rgb[..., 0] - rgb[..., 1]) < 50) & (rgb[..., 2] < rgb[..., 1] - 8)
    a[y0:, :, 3][arena] = 0
    return Image.fromarray(a, "RGBA")

def union(ims):
    bs = [i.getbbox() for i in ims]
    return min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs)

def centro_patas(im):
    a = np.asarray(im)[..., 3] > 128; ys = np.where(a.any(1))[0]; y1 = ys[-1]
    xs = np.where(a[int(y1 - (y1 - ys[0]) * .06):y1 + 1].any(0))[0]
    return (xs[0] + xs[-1]) / 2

def celdas(ims, cx=None, alto=ALTO_CELDA, margen=4):
    """Recorta todos los cuadros al mismo lienzo (simétrico alrededor de cx) y los lleva a `alto`."""
    x0, y0, x1, y1 = union(ims)
    if cx is None: cx = (x0 + x1) / 2
    m = max(cx - x0, x1 - cx) + margen
    caja = (int(cx - m), y0 - margen, int(cx + m), y1 + 2)
    f = alto / (caja[3] - caja[1])
    out = [i.crop(caja).resize((round((caja[2] - caja[0]) * f), alto), Image.LANCZOS) for i in ims]
    return out, caja, f

def tira(ims, ruta, q=82):
    w, h = ims[0].size; t = Image.new("RGBA", (w * len(ims), h), (0, 0, 0, 0))
    for k, i in enumerate(ims): t.paste(i, (k * w, 0))
    t.save(ruta, quality=q, method=6, alpha_quality=90); return os.path.getsize(ruta)

def caja_px(im):  # caja de la figura en px de la celda
    return im.getbbox()

med, pesos = {}, {}
# ---------------- juego ----------------
espejo = ImageOps.mirror
P = {n: espejo(sin_piso(C("parada-" + n))) for n in ("base", "parpadea", "habla", "saluda")}
cx = centro_patas(P["base"])
cel, caja, f = celdas(list(P.values()), cx)
b, pa, ha, sa = cel
pesos["tata-c-parada"] = tira([b, b, b, b, b, pa], os.path.join(JUEGO, "tata-c-parada.webp"))
pesos["tata-c-habla"] = tira([b, ha], os.path.join(JUEGO, "tata-c-habla.webp"))
pesos["tata-c-saluda"] = tira([sa], os.path.join(JUEGO, "tata-c-saluda.webp"))
bb = caja_px(b)
med["parada"] = dict(celda=list(b.size), ave_alto=bb[3] - bb[1], ave_abajo=b.size[1] - bb[3])
# cara: cabeza del cuadro base, cuadrada
x0, y0, x1, y1 = bb; lado = int((y1 - y0) * .5)
col = np.where((np.asarray(b)[y0:y0 + int((y1 - y0) * .3), :, 3] > 128).any(0))[0]; hx = (col[0] + col[-1]) / 2 - lado * .04   # centro de la cabeza (el pico sobresale)
cara = b.crop((int(hx - lado / 2), y0 - 4, int(hx + lado / 2), y0 - 4 + lado)).resize((160, 160), Image.LANCZOS)
fondo = Image.new("RGBA", cara.size, (255, 255, 255, 255)); fondo.alpha_composite(cara)
fondo.convert("RGB").save(os.path.join(JUEGO, "tata-c-cara.webp"), quality=84); pesos["tata-c-cara"] = os.path.getsize(os.path.join(JUEGO, "tata-c-cara.webp"))

V = [C("vuelo-base"), C("vuelo-vuelo-medio"), C("vuelo-vuelo-abajo")]
vc, _, _ = celdas(V)
pesos["tata-c-vuelo"] = tira([vc[0], vc[1], vc[2], vc[1]], os.path.join(JUEGO, "tata-c-vuelo.webp"))
ba = caja_px(vc[0])
med["vuelo"] = dict(celda=list(vc[0].size), arriba_ancho=ba[2] - ba[0])

M = [C("vpapel-base"), C("vpapel-vpapel-abajo")]
mc, _, _ = celdas(M)
pesos["tata-c-vmapa"] = tira(mc, os.path.join(JUEGO, "tata-c-vmapa.webp"))
med["vmapa"] = dict(celda=list(mc[0].size))

pm = espejo(sin_piso(C("papel-base")))
(pc,), _, _ = celdas([pm], centro_patas(pm))
pesos["tata-c-mapa"] = tira([pc], os.path.join(JUEGO, "tata-c-mapa.webp"))
bp = caja_px(pc)
med["mapa"] = dict(celda=list(pc.size), ave_alto=bp[3] - bp[1])
# misma escala entre láminas: alto de ave de cada celda en px de la lámina original
med["escala_lamina"] = dict(parada_ave=(caja_px(P["base"])[3] - caja_px(P["base"])[1]),
                            mapa_ave=(caja_px(pm)[3] - caja_px(pm)[1]),
                            vuelo_arriba=(caja_px(V[0])[2] - caja_px(V[0])[0]),
                            vmapa_celda=union(M)[2] - union(M)[0] + 8)

# ---------------- sitio ----------------
def lienzo(im, W, H, alto_frac=.9, abajo=6, cx=None):
    bb = im.getbbox(); fig = im.crop(bb); f = H * alto_frac / fig.height
    fig = fig.resize((round(fig.width * f), round(fig.height * f)), Image.LANCZOS)
    c = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    x = (W - fig.width) // 2 if cx is None else int(W / 2 - (cx - bb[0]) * f)
    c.paste(fig, (x, H - abajo - fig.height), fig); return c, f

base_sitio = C("parada-base")   # con su elipse de arena, mirando a la derecha (como los demás compañeros)
cuerpo, f_s = lienzo(base_sitio, 360, 482, .86, 8)
cuerpo.save(os.path.join(RAIZ, "arte/cuerpo/guacamayo.webp"), quality=86, method=6)
bv, _ = lienzo(base_sitio, 346, 318, .9, 6); bv.save(os.path.join(RAIZ, "arte/bienvenida/guacamayo.webp"), quality=86, method=6)
mt, _ = lienzo(base_sitio, 285, 380, .92, 6); mt.save(os.path.join(RAIZ, "materiales/img/tata.webp"), quality=86, method=6)

# videos de compañeros: 360×480, 24 cuadros/s, mismo lugar que el póster
F_VIDEO = 480 * .86 / (base_sitio.getbbox()[3] - base_sitio.getbbox()[1])   # una sola escala: todas las poses son de la misma lámina
def cuadro_video(im):
    """Pone `im` en el cuadro de video de 360×480: misma escala que la base, patas centradas, mismo piso."""
    bb = im.getbbox(); fig = im.crop(bb); fig = fig.resize((round(fig.width * F_VIDEO), round(fig.height * F_VIDEO)), Image.LANCZOS)
    c = Image.new("RGBA", (360, 480), (0, 0, 0, 0))
    c.paste(fig, (int(180 - (centro_patas(im) - bb[0]) * F_VIDEO), 480 - 8 - fig.height), fig); return c

fr = {n: cuadro_video(C("parada-" + n)) for n in ("base", "parpadea", "habla", "saluda")}
fr["fmedio"] = cuadro_video(C("festeja-festeja-medio"))
fr["festeja"] = cuadro_video(C("festeja-base"))
# la festeja viene de otra parte de la lámina: misma escala, mismo piso, mismo centro de patas que la base
def salto(im, dy):
    c = Image.new("RGBA", im.size, (0, 0, 0, 0))
    c.paste(im, (0, -dy), im); return c
fr["base"].save(os.path.join(RAIZ, "arte/companeros-video/poster/guacamayo.webp"), quality=86, method=6)
B, PA, HA, SA, FM, FE = fr["base"], fr["parpadea"], fr["habla"], fr["saluda"], fr["fmedio"], fr["festeja"]
seg = lambda im, s: [im] * max(1, round(s * 24))
clips = {
    "reposo": seg(B, 1.9) + seg(PA, .13) + seg(B, 1.6) + seg(PA, .13) + seg(B, .24) + seg(PA, .13) + seg(B, 1.0),
    "saluda": seg(B, .2) + seg(HA, .2) + seg(SA, .35) + seg(HA, .15) + seg(SA, .35) + seg(HA, .15) + seg(SA, .35) + seg(B, .4),
    "festeja": seg(B, .15) + seg(FM, .12) + seg(salto(FE, 18), .25) + seg(FM, .12) + seg(salto(FE, 18), .25) + seg(FM, .12) + seg(FE, .3) + seg(B, .35),
}
tmp = tempfile.mkdtemp()
for n, cs in clips.items():
    d = os.path.join(tmp, n); os.makedirs(d)
    for k, im in enumerate(cs): im.save(os.path.join(d, f"{k:04d}.png"))
    out = os.path.join(RAIZ, f"arte/companeros-video/guacamayo-{n}.webm")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "24", "-i", os.path.join(d, "%04d.png"), "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p",
                    "-b:v", "0", "-crf", "36", "-deadline", "good", "-row-mt", "1", "-an", out], check=True)
    pesos["guacamayo-" + n + ".webm"] = os.path.getsize(out)
shutil.rmtree(tmp)

# bienvenida: en vuelo (planea con CSS), 1536×1024 de referencia y 640×427 para la web
vb = C("vuelo-base"); fig = vb.crop(vb.getbbox())
for W, H, ruta in ((1536, 1024, "arte/bienvenida/tataendy-vuelo-v2.png"), (640, 427, "arte/bienvenida/tataendy-vuelo-v2.webp")):
    f = min(W * .9 / fig.width, H * .9 / fig.height); g = fig.resize((round(fig.width * f), round(fig.height * f)), Image.LANCZOS)
    c = Image.new("RGBA", (W, H), (0, 0, 0, 0)); c.paste(g, ((W - g.width) // 2, (H - g.height) // 2), g)
    c.save(os.path.join(RAIZ, ruta), **({"quality": 86, "method": 6} if ruta.endswith("webp") else {}))

# retratos redondos: se conserva el aro y el fondo de cada lámina, se cambia el dibujo
def retrato(ruta, fig, alto_frac, arriba_frac, plantilla=None, cx_frac=.5, cx_fig=None):
    t = Image.open(plantilla or ruta).convert("RGBA"); W = t.width; a = np.asarray(t)
    R = W / 2; yy, xx = np.mgrid[0:W, 0:W]; r = np.hypot(xx - R + .5, yy - R + .5)
    # el aro: oscuro sobre el borde; el fondo: el color más claro cerca del aro, por dentro
    fila = a[int(R), :int(R)]; i0 = next(i for i in range(int(R)) if fila[i][3] > 200)
    i1 = i0
    while i1 < R and fila[i1][:3].sum() < 300: i1 += 1   # el aro: la primera franja oscura desde el borde
    aro = i1 - i0 + 1; R_in = R - i1
    anillo = (r >= R_in - 1) & (r <= R_in + 3 + aro)
    zona = a[(r > R_in - W * .06) & (r < R_in - W * .02) & (yy < R)]
    col = tuple(int(v) for v in np.median(zona[zona[:, 3] > 200][:, :3], axis=0))
    c = Image.new("RGBA", t.size, (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    d.ellipse((R - R_in, R - R_in, R + R_in, R + R_in), fill=col + (255,))
    f = W * alto_frac / fig.height; g = fig.resize((round(fig.width * f), round(fig.height * f)), Image.LANCZOS)
    capa = Image.new("RGBA", t.size, (0, 0, 0, 0)); capa.paste(g, (int(W * cx_frac - (g.width / 2 if cx_fig is None else cx_fig * f)), int(W * arriba_frac)), g)
    m = Image.new("L", t.size, 0); ImageDraw.Draw(m).ellipse((R - R_in + 1, R - R_in + 1, R + R_in - 1, R + R_in - 1), fill=255)
    capa.putalpha(Image.fromarray(np.minimum(np.asarray(capa)[..., 3], np.asarray(m))))
    c.alpha_composite(capa)
    aro_img = t.copy(); aro_img.putalpha(Image.fromarray(np.where(anillo, a[..., 3], 0).astype(np.uint8)))
    c.alpha_composite(aro_img)
    c.save(ruta, quality=86, method=6)

ave = ImageOps.mirror(C("parada-base"))   # mira a la izquierda, como el retrato de hoy
ave = ave.crop(ave.getbbox()); ave = sin_piso(ave); ave = ave.crop(ave.getbbox())
busto = ave.crop((0, 0, ave.width, int(ave.height * .58)))
cab = np.where((np.asarray(busto)[:int(busto.height * .5), :, 3] > 128).any(0))[0]
for ruta in ("arte/companeros/guacamayo.webp", "arte/animales/guacamayo.webp"):
    retrato(os.path.join(RAIZ, ruta), busto, .98, .12, cx_frac=.5, cx_fig=(cab[0] + cab[-1]) / 2)
rama = Image.open(os.path.join(AQUI, "img/var-C.webp")).convert("RGBA")
retrato(os.path.join(RAIZ, "arte/lugares/guacamayo.webp"), rama, .84, .12, plantilla=os.path.join(RAIZ, "arte/lugares/hoja.webp"))

# banner de la guía docente y del visor: lo arma herramientas/fondo-ibera/banner.py sobre el fondo del estero, con tata-c-parada
json.dump(dict(medidas=med, pesos=pesos), open(os.path.join(AQUI, "medidas-integrado.json"), "w"), indent=1)
print(json.dumps(dict(medidas=med, pesos=pesos), indent=1))
