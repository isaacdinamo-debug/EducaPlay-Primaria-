"""Pasa los originales de arte/originales/tanda2/ al tamaño de uso
(arte/tanda2/), listos para integrar: fondos en AVIF + WebP, piezas en WebP
con transparencia (las láminas se cortan en una imagen por pieza), los íconos
de R14 en un sprite SVG y el clip de R16 en una tira WebP de 12 cuadros.
Busca la calidad que entra en el tope de peso del relevamiento.

    python3 herramientas/relevamiento-higgsfield/optimizar_tanda2.py [R10 R14 ...]
"""
import glob, io, json, os, re, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, "..", ".."))
ORI = os.path.join(RAIZ, "arte/originales/tanda2")
SAL = os.path.join(RAIZ, "arte/tanda2")

def cubrir(im, w, h, ay=0.5):  # escala y recorta (ay: dónde se corta en alto)
    k = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    x, y = (im.width - w) // 2, round((im.height - h) * ay)
    return im.crop((x, y, x + w, y + h))

def contener(im, w, h, abajo=True):
    k = min(w / im.width, h / im.height)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    lienzo = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    lienzo.paste(im, ((w - im.width) // 2, h - im.height if abajo else (h - im.height) // 2), im)
    return lienzo

def ajustar(im):
    return im.crop(im.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox())

def limpiar(im):  # el borde semitransparente de GPT trae color basura: se lo lleva a la tinta
    a = np.asarray(im).copy()
    a[..., 3] = np.where(a[..., 3] < 24, 0, a[..., 3])
    return Image.fromarray(a)

def piezas(im, n, filas):
    """Corta una lámina con fondo transparente en sus n piezas más grandes, en orden de lectura."""
    alfa = np.asarray(im)[..., 3] > 24
    et, _ = ndimage.label(ndimage.binary_dilation(alfa, iterations=14))
    cajas = ndimage.find_objects(et)
    areas = ndimage.sum(alfa, et, range(1, len(cajas) + 1))
    orden = np.argsort(areas)[::-1][:n]
    sel = [(cajas[i], i + 1) for i in orden]
    alto = im.height / filas
    sel.sort(key=lambda c: (int(((c[0][0].start + c[0][0].stop) / 2) // alto), c[0][1].start))
    out = []
    for (ys, xs), k in sel:
        rec = np.asarray(im)[ys, xs].copy()
        rec[..., 3] = np.where(et[ys, xs] == k, rec[..., 3], 0)
        out.append(ajustar(Image.fromarray(rec)))
    return out

FICHAS = []
PIEZAS_PNG = os.path.join(ORI, "piezas")   # cada pieza sin pérdida, de donde integrar_tanda2.py saca el AVIF
def guardar(im, nombre, fmt, tope_kb):
    os.makedirs(PIEZAS_PNG, exist_ok=True); im.save(os.path.join(PIEZAS_PNG, nombre.rsplit(".", 1)[0] + ".png"))
    for q in range(86, 16, -4):
        b = io.BytesIO()
        if fmt == "webp": im.save(b, "WEBP", quality=q, method=6)
        else: im.save(b, "AVIF", quality=q, speed=4)
        if b.tell() <= tope_kb * 1024: break
    open(os.path.join(SAL, nombre), "wb").write(b.getvalue())
    f = {"archivo": nombre, "kb": round(b.tell() / 1024, 1), "calidad": q, "tope_kb": tope_kb, "tam": f"{im.width}×{im.height}"}
    FICHAS.append(f); print(f)

def abrir(n): return Image.open(os.path.join(ORI, n + ".png"))
SOLO = sys.argv[1:]   # p. ej. R10 R14: sólo esas piezas
def hay(n): return (not SOLO or n[:3] in SOLO) and os.path.exists(os.path.join(ORI, n))

os.makedirs(SAL, exist_ok=True)
for v in (1, 2):
    # ---- fondos ----
    if hay(f"R17-v{v}.png"):
        im = cubrir(abrir(f"R17-v{v}").convert("RGB"), 1400, 934)   # misma grilla 3:2 que mapa-kapi.webp (1000×667 en el SVG)
        guardar(im, f"R17-v{v}.avif", "avif", 70); guardar(im, f"R17-v{v}.webp", "webp", 110)
    if hay(f"R23-v{v}.png"):
        im = cubrir(abrir(f"R23-v{v}").convert("RGB"), 1600, 400, ay=0.62)  # cielo fino arriba, agua abajo
        guardar(im, f"R23-v{v}.avif", "avif", 30); guardar(im, f"R23-v{v}.webp", "webp", 45)
    # ---- piezas sueltas ----
    if hay(f"R11-v{v}.png"):
        guardar(contener(ajustar(limpiar(abrir(f"R11-v{v}").convert("RGBA"))), 300, 240, abajo=False), f"R11-v{v}.webp", "webp", 12)
    if hay(f"R12-v{v}.png"):
        guardar(contener(ajustar(limpiar(abrir(f"R12-v{v}").convert("RGBA"))), 460, 580, abajo=False), f"R12-v{v}.webp", "webp", 25)
    if hay(f"R13-v{v}.png"):
        # GPT dejó el centro de la hoja transparente: se rellena con el mismo papel todo lo que encierra el borde.
        im = limpiar(abrir(f"R13-v{v}").convert("RGBA")); a = np.asarray(im).astype(np.float32)
        dentro = ndimage.binary_fill_holes(ndimage.binary_closing(a[..., 3] > 200, iterations=6))
        opaco = (a[..., 3] > 250) & (a[..., :3].sum(-1) > 600)
        papel = np.median(a[opaco & dentro][:, :3], axis=0)
        # adentro, todo lo que no es trazo opaco pasa a ser papel liso (el borde difuso del hueco traía gris)
        trazo = (a[..., 3] > 250) & (a[..., :3].sum(-1) < 420)
        liso = (a[..., 3] < 254) & ~ndimage.binary_dilation(trazo, iterations=2) & ndimage.binary_erosion(dentro, iterations=40)   # lejos del borde: la cinta queda
        rgb = np.where(liso[..., None], papel, a[..., :3])
        res = np.dstack([np.where(dentro[..., None], rgb, a[..., :3]), np.where(dentro, 255, a[..., 3])]).astype(np.uint8)
        guardar(contener(ajustar(Image.fromarray(res)), 760, 420, abajo=False), f"R13-v{v}.webp", "webp", 20)
    # ---- láminas ----
    if hay(f"R10-v{v}.png"):
        for nom, p in zip(("tronco", "helecho", "paja", "arbusto"), piezas(limpiar(abrir(f"R10-v{v}").convert("RGBA")), 4, 2)):
            # mismo alto para los 4 (C7), ancho el de cada uno: sin lienzo vacío que pese
            guardar(p.resize((round(p.width * 200 / p.height), 200), Image.LANCZOS), f"R10-v{v}-{nom}.webp", "webp", 15)
    if hay(f"R24-v{v}.png"):
        for nom, p in zip(("camalote", "piedra", "flor"), piezas(limpiar(abrir(f"R24-v{v}").convert("RGBA")), 3, 1)):
            w, h = (200, 120) if nom != "flor" else (100, 160)
            guardar(contener(p, w, h), f"R24-v{v}-{nom}.webp", "webp", 6)
    if hay(f"R25-v{v}.png"):
        for nom, p in zip(("kapi", "yabiru", "yacare"), piezas(limpiar(abrir(f"R25-v{v}").convert("RGBA")), 3, 1)):
            guardar(contener(p, 160, 160), f"R25-v{v}-{nom}.webp", "webp", 8)

# ---- R14: sprite SVG (los íconos se separan con el navegador: getBBox de cada trazo) ----
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
ICONOS = {1: None, 2: ["pausa", "oir", "listo", "adelante", "atras", None, "otra-vez", "casa", None, "musica", "subtitulos", "huella"]}
for v, nombres in ICONOS.items():
    src = os.path.join(ORI, f"R14-v{v}.svg")
    if not nombres or not hay(f"R14-v{v}.svg"): continue
    svg = re.sub(r"<metadata>.*?</metadata>", "", open(src).read(), flags=re.S)
    vb = [float(x) for x in re.search(r'viewBox="([^"]+)"', svg).group(1).split()]
    with tempfile.TemporaryDirectory() as t:
        html = os.path.join(t, "a.html")
        open(html, "w").write("<body>" + svg + """<script>
const r=[...document.querySelectorAll('svg path')].map(p=>{const b=p.getBBox();return [b.x,b.y,b.width,b.height]});
document.body.setAttribute('data-r',JSON.stringify(r));</script></body>""")
        dom = subprocess.run([CHROME, "--headless=new", "--mute-audio", "--disable-gpu", "--dump-dom", "file://" + html], capture_output=True, text=True).stdout
    cajas = json.loads(re.search(r"data-r=\"([^\"]+)\"", dom).group(1).replace("&quot;", '"'))
    trazos = re.findall(r"<path[^>]*/>|<path[^>]*>.*?</path>", svg, flags=re.S)
    # las semillas son los trazos grandes del color de relleno; cada glifo va a la semilla que lo contiene
    semillas = [(i, c) for i, c in enumerate(cajas) if 120 < c[2] < vb[2] / 2 and 120 < c[3] < vb[3] / 2 and "255,255,255" not in trazos[i]]
    semillas = [s for s in semillas if not any(o[0] != s[0] and o[1][0] <= s[1][0] and o[1][1] <= s[1][1] and o[1][0]+o[1][2] >= s[1][0]+s[1][2] and o[1][1]+o[1][3] >= s[1][1]+s[1][3] and o[1][2] < vb[2]/2 for o in semillas)]
    semillas.sort(key=lambda s: (round(s[1][1] / (vb[3] / 4)), s[1][0]))
    simbolos = []
    for (i, (x, y, w, h)), nom in zip(semillas, nombres):
        if not nom: continue
        dentro = [trazos[j] for j, (a, b, c, d) in enumerate(cajas)
                  if a >= x - 4 and b >= y - 4 and a + c <= x + w + 4 and b + d <= y + h + 4 and "255,255,255" not in trazos[j]]
        g = "".join(re.sub(r"\s+", " ", d) for d in dentro)
        g = re.sub(r"-?\d+\.\d+", lambda m: str(round(float(m.group()))), g)   # enteros: la grilla es de 2048, se ve a 64 px
        g = g.replace(' transform="translate(0,0)"', "").replace("rgb(73,39,25)", "#4a2c1a").replace("rgb(75,41,25)", "#4a2c1a")
        g = re.sub(r'fill="rgb\((233,215,150|252,207,143)\)"', 'fill="var(--semilla,#e9d796)"', g)
        simbolos.append(f'<symbol id="i-{nom}" viewBox="{x-6:.0f} {y-6:.0f} {w+12:.0f} {h+12:.0f}">{g}</symbol>')
    sprite = '<svg xmlns="http://www.w3.org/2000/svg" style="display:none">' + "".join(simbolos) + "</svg>"
    dst = os.path.join(SAL, f"R14-v{v}-sprite.svg")
    open(dst, "w").write(sprite.replace(' style="display:none"', ""))
    # svgo (comandos relativos, trazos unidos): 10,7 → 6,5 KB; el sprite se esconde con CSS al integrarlo
    subprocess.run(["npx", "-y", "svgo@3.3.2", "--config", os.path.join(AQUI, "svgo.config.mjs"), dst, "-o", dst], check=True, capture_output=True)
    sprite = open(dst).read()
    f = {"archivo": f"R14-v{v}-sprite.svg", "kb": round(len(sprite.encode()) / 1024, 1), "calidad": "enteros", "tope_kb": 6, "tam": f"{len(simbolos)} íconos"}
    FICHAS.append(f); print(f)

# ---- R16: tira de 12 cuadros a 250 px de alto, sin el papel ----
def sin_papel(im):
    a = np.asarray(im).astype(np.int16)
    esq = np.concatenate([a[:12, :12].reshape(-1, 3), a[:12, -12:].reshape(-1, 3), a[-12:, :12].reshape(-1, 3), a[-12:, -12:].reshape(-1, 3)])
    dist = np.abs(a - np.median(esq, axis=0)).max(axis=2)
    et, _ = ndimage.label(dist < 15)
    borde = np.unique(np.concatenate([et[0], et[-1], et[:, 0], et[:, -1]]))
    fondo = ndimage.binary_opening(np.isin(et, borde[borde != 0]), iterations=1)
    res = im.convert("RGBA"); res.putalpha(Image.fromarray(((~fondo) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.9)))
    return res
for v in (1, 2):
    src = os.path.join(ORI, f"R16-v{v}.mp4")
    if not hay(f"R16-v{v}.mp4"): continue
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-vf", "fps=3", os.path.join(t, "f%03d.png")], check=True)
        cuadros = [sin_papel(Image.open(f).convert("RGB")) for f in sorted(glob.glob(os.path.join(t, "f*.png")))[:12]]
    caja = cuadros[0].getchannel("A").getbbox()
    for c in cuadros[1:]:
        b = c.getchannel("A").getbbox(); caja = (min(caja[0], b[0]), min(caja[1], b[1]), max(caja[2], b[2]), max(caja[3], b[3]))
    cuadros = [c.crop(caja) for c in cuadros]
    h = 250; w = round(cuadros[0].width * h / cuadros[0].height)
    tira = Image.new("RGBA", (w * len(cuadros), h), (0, 0, 0, 0))
    for i, c in enumerate(cuadros): tira.paste(c.resize((w, h), Image.LANCZOS), (i * w, 0))
    guardar(tira, f"R16-v{v}-tira.webp", "webp", 120)

P = os.path.join(SAL, "pesos.json")
viejas = {f["archivo"]: f for f in json.load(open(P))} if os.path.exists(P) else {}
viejas.update({f["archivo"]: f for f in FICHAS})
json.dump(sorted(viejas.values(), key=lambda f: f["archivo"]), open(P, "w"), ensure_ascii=False, indent=1)
