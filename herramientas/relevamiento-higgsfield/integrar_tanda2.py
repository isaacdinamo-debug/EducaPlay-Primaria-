"""Deja las variantes elegidas de la tanda 2 en su lugar del sitio, en AVIF con
WebP de respaldo (el WebP es el mismo que se eligió en TANDA2.html; el AVIF sale
de la pieza sin pérdida en arte/originales/tanda2/piezas/, que dejan
optimizar_tanda2.py y reuso_tanda2.py). También arma el sprite de los botones
semilla (R14 + la huella de R15) con una sola semilla compartida, para que entre
en 6 KB, y lo mete en el HTML del juego entre los marcadores BOTONES-SEMILLA.

    python3 herramientas/relevamiento-higgsfield/integrar_tanda2.py

Ya integrada, arte/tanda2/ se borró (no se publican las variantes): para volver a
correrlo, primero optimizar_tanda2.py y reuso_tanda2.py, que la rearman.
"""
import io, json, os, re, shutil
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, "..", ".."))
T2 = os.path.join(RAIZ, "arte/tanda2")
PNG = os.path.join(RAIZ, "arte/originales/tanda2/piezas")
ORI = os.path.join(RAIZ, "arte/originales/tanda2")
IMG = "modulos/recursos-1g-m01/img/"

# (variante elegida, destino sin extensión, calidad AVIF)
ELEGIDAS = {
  "R10-v1-tronco": (IMG + "esc-tronco", 64), "R10-v1-helecho": (IMG + "esc-helecho", 64),
  "R10-v1-paja": (IMG + "esc-paja", 64), "R10-v1-arbusto": (IMG + "esc-arbusto", 64),
  "R11-v2": (IMG + "mapa-pedacito", 64), "R12-v1": (IMG + "medalla", 64), "R13-v1": (IMG + "hoja-repaso", 62),
  "R16-v2-tira": (IMG + "kapi-busca", 44),   # q44: 57 KB; se ve igual al tamaño de uso y no sube el peso al primer toque
 
  "R17-v2": ("arte/mapa-kapi", 58),
  "R19-v1": ("arte/guias/1g01-banner", 60), "R22-v1": ("arte/habitar/arbol", 62),
  "R23-v2": ("arte/habitar/estero", 58),
  "R24-v1-camalote": ("arte/habitar/camalote", 64), "R24-v1-piedra": ("arte/habitar/piedra", 64), "R24-v1-flor": ("arte/habitar/flor", 64),
  "R25-v1-kapi": ("arte/habitar/truco-kapi", 64), "R25-v1-yabiru": ("arte/habitar/truco-yabiru", 64), "R25-v1-yacare": ("arte/habitar/truco-yacare", 64),
}

def fuente(n):
    p = os.path.join(PNG, n + ".png")
    if os.path.exists(p): return Image.open(p)
    if n == "R17-v2":   # el mapa no pasó por el volcado: mismo recorte que optimizar_tanda2 (1400×934, la grilla 3:2 del SVG)
        im = Image.open(os.path.join(ORI, "R17-v2.png")).convert("RGB")
        k = max(1400 / im.width, 934 / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        x, y = (im.width - 1400) // 2, (im.height - 934) // 2
        return im.crop((x, y, x + 1400, y + 934))
    raise FileNotFoundError(p)

fichas = []
for n, (dst, q) in ELEGIDAS.items():
    os.makedirs(os.path.dirname(os.path.join(RAIZ, dst)), exist_ok=True)
    if not os.path.exists(os.path.join(T2, n + ".webp")): raise SystemExit("falta arte/tanda2/: correr antes optimizar_tanda2.py y reuso_tanda2.py")
    shutil.copyfile(os.path.join(T2, n + ".webp"), os.path.join(RAIZ, dst + ".webp"))
    im = fuente(n); b = io.BytesIO()
    im.save(b, "AVIF", quality=q, speed=4)
    open(os.path.join(RAIZ, dst + ".avif"), "wb").write(b.getvalue())
    fichas.append({"pieza": n, "destino": dst, "webp": os.path.getsize(os.path.join(RAIZ, dst + ".webp")), "avif": b.tell(), "avif_q": q, "tam": f"{im.width}×{im.height}"})
    print(n, "→", dst, fichas[-1]["webp"], fichas[-1]["avif"])

# ---- R14 + R15: sprite con una sola semilla ----
sp = open(os.path.join(T2, "R14-v2-sprite.svg")).read()
simbolos = re.findall(r'<symbol id="([^"]+)" viewBox="([^"]+)">(.*?)</symbol>', sp, flags=re.S)
def caminos(cuerpo): return re.findall(r"<path[^>]*/>", cuerpo)
# la semilla de «pausa» (contorno + relleno) es la que comparten todos; cada símbolo se corre a su origen
vb0 = [float(v) for v in simbolos[0][1].split()]
c0 = caminos(simbolos[0][2])
semilla = (f'<symbol id="semilla" viewBox="0 0 {vb0[2]:.0f} {vb0[3]:.0f}"><g transform="translate({-vb0[0]:.0f} {-vb0[1]:.0f})">'
           + c0[0].replace('fill="#4a2c1a"', 'fill="var(--contorno,#4a2c1a)"') + c0[1] + "</g></symbol>")
salida = [semilla]
for nombre, vb, cuerpo in simbolos:
    v = [float(x) for x in vb.split()]
    glifos = caminos(cuerpo)[2:]
    glifos = "".join(g.replace('fill="#4a2c1a"', "") for g in glifos)
    nom = nombre[2:]
    if nom == "huella":   # R15: la pata sola, sin semilla (las huellas de avance no parecen botones)
        salida.append(f'<symbol id="i-pata" viewBox="{v[0]:.0f} {v[1] + v[3] * .2:.0f} {v[2]:.0f} {v[3] * .7:.0f}">{glifos}</symbol>')
        continue
    salida.append(f'<symbol id="{nombre}" viewBox="0 0 {vb0[2]:.0f} {vb0[3]:.0f}"><use href="#semilla"/>'
                  f'<g fill="var(--t,#4a2c1a)" transform="translate({-v[0]:.0f} {-v[1]:.0f})">{glifos}</g></symbol>')
sprite = '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden">' + "".join(salida) + "</svg>"
open(os.path.join(RAIZ, IMG, "botones-semilla.svg"), "w").write(sprite)   # la misma fuente, por si otra página la quiere
juego = os.path.join(RAIZ, "modulos/1G-M01-tesoros-en-el-ibera.html")
h = open(juego).read()
h, k = re.subn(r"<!-- BOTONES-SEMILLA -->.*?<!-- /BOTONES-SEMILLA -->", "<!-- BOTONES-SEMILLA -->" + sprite + "<!-- /BOTONES-SEMILLA -->", h, flags=re.S)
if k: open(juego, "w").write(h)
fichas.append({"pieza": "R14-v2 + R15", "destino": IMG + "botones-semilla.svg (y en línea en el juego)", "svg": len(sprite.encode())})
print("sprite", len(sprite.encode()), "B", "(en el juego)" if k else "(falta el marcador en el juego)")
json.dump(fichas, open(os.path.join(AQUI, "tanda2-integrada-pesos.json"), "w"), ensure_ascii=False, indent=1)
