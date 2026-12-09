"""Arte del módulo 1G-M01 «Tesoros en el Iberá» con la CLI de Higgsfield.

    python3 herramientas/generar_arte_1g01.py              # todo lo que falte
    python3 herramientas/generar_arte_1g01.py pichon-feliz # sólo esos

Estilo: el flat aprobado del prototipo (contorno marrón uniforme, rellenos planos,
ojos grandes con brillo) con la paleta y la flora real del moodboard «El Iberá en
el trazo» (19-11). Originales PNG en arte/originales/1g01/, WebP en arte/1g01/.
Si el PNG ya existe no se vuelve a generar (para rehacer uno, borrarlo).
"""
import json, os, subprocess, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIG = os.path.join(RAIZ, "arte/originales/1g01")
WEB = os.path.join(RAIZ, "arte/1g01")
V3 = os.path.join(RAIZ, "arte/originales/v3")
ESCENA = os.path.join(V3, "esteros.png")
MONTE = os.path.join(V3, "fondo-monte.png")
GUACA = os.path.join(V3, "base-guacamayo.png")
GARZA = os.path.join(V3, "base-garza.png")
KAPI = os.path.join(RAIZ, "arte/kapi/reposo.webp")
VUELO = os.path.join(RAIZ, "arte/bienvenida/tataendy-vuelo-v2.png")

ESTILO = (
    "FLAT 2D children's cartoon illustration for a learning game for ages 6-7, matching the reference images' drawing "
    "style exactly: big simple rounded shapes, flat solid color fills, one smooth dark warm-brown outline (#4a2c1a) of "
    "near-constant thickness, at most a very soft flat shadow tone, no gradients, no realism, no tiny noisy detail. "
    "PALETTE (Iberá moodboard): papel crudo #F5EEDC, bruma #E8E4DF, cielo de mañana #BFD7E0, cielo rosado #F2C9C0, "
    "sol naciente #F6D27A, laguna clara #7FA9B5, agua gris azulada #8FA3AE, verde camalote #4F7F3A, embalsado "
    "#6E8B3D, brote claro #A9BE7B, paja colorada #B5884A, junco seco #C8B26A, arena #D9C4A0, adobe #9C7A57, "
    "lapacho rosado #C95A8E, ceibo #C8312D only as a small accent. Everything is native to Corrientes, Argentina; "
    "the land is completely FLAT, horizons are straight. No text, no letters, no numbers, no frame. "
)
FONDO = (ESTILO +
    "ATMOSPHERIC DEPTH: the far background is paler, cooler and less saturated and its outlines are thinner and lighter "
    "(brown-grey) or absent; only the foreground uses the full outline and richer color. Calm composition with generous "
    "empty space; foreground vegetation kept low and sparse. Real Iberá flora only: irupé (Victoria cruziana) drawn as "
    "huge perfectly round floating leaves with an upturned reddish rim (never notched generic lily pads), camalote "
    "rosettes with lilac flower spikes, pindó palms with long arching feathery pinnate fronds, reeds and totoras. "
    "No characters, no animals, no people.\n\nSUBJECT: ")
SPRITE = (ESTILO +
    "ONE isolated sprite on a fully TRANSPARENT background, centered with comfortable margin, whole subject inside the "
    "canvas. No ground oval, no grass tufts, no shadow on the ground, no scenery.\n\nSUBJECT: ")
PICHON = ("a cute baby red macaw chick (pichón de guacamayo rojo), clearly a baby BIRD: round chubby body covered in "
          "soft pale pinkish-grey down, tiny red pin-feathers on the crown and on the small stubby wing tips, an "
          "oversized pale cream beak with a darker lower beak, big round dark brown eyes with a white highlight like "
          "the reference characters, tiny pink feet. Sitting, front three-quarter view. ")

def fondo(p, refs=(ESCENA, MONTE), ar="16:9"):
    return dict(ar=ar, refs=list(refs), extra=["--quality", "high", "--resolution", "2k"], p=FONDO + p, ancho=1920)

def sprite(p, refs=(GUACA, GARZA), ar="1:1", ancho=640):
    return dict(ar=ar, refs=list(refs), extra=["--background", "transparent", "--quality", "high", "--resolution", "1k"],
                p=SPRITE + p, ancho=ancho)

T = {
  # ---------- fondos ----------
  "fondo-camino": fondo("a sunny morning in the Esteros del Iberá. A gentle sandy path crosses the open foreground from "
      "left to right through low sparse grass. Middle distance: a calm lagoon with a few irupé leaves, one camalote in "
      "flower and clumps of reeds. Far left: a small thatched rancho and a ceibo tree with red flowers; far right: two "
      "pindó palms. Top 35% open pale sky with a soft sun. The lower-center of the image stays open, simple ground."),
  "fondo-palmera": fondo("a single tall pindó palm (Syagrus romanzoffiana) standing slightly right of center, slender "
      "ringed grey trunk, a big round crown of long arching feathery fronds filling the upper-right area, with NO fruit "
      "bunches visible. Around its base an open flat sandy-grassy clearing. Behind: a thin lagoon strip with irupé leaves "
      "and distant reeds, pale morning sky. The lower half of the image is mostly open and uncluttered."),
  "fondo-arbol": fondo("a big friendly native tree (a broad timbó with a wide rounded canopy) occupying the center and "
      "right of the image. Its canopy is open enough to show THREE thick horizontal branches at clearly different heights "
      "(high-left, middle-right, low-center) that are flat on top, ready for nests to be placed later (do not draw nests). "
      "Behind: lagoon with reeds, pale sky. Open short grass at the bottom-left for two characters."),
  "fondo-sereno": fondo("a very calm, quiet and simplified view of the Iberá lagoon for a reflection screen: a low "
      "straight horizon at 60% height, a few pale reeds at the far sides, two small camalote clumps (water hyacinth, lilac flowers) on still water, huge empty pale "
      "cream sky. Very low contrast and desaturated, mostly empty space."),
  "fondo-atardecer": fondo("the Iberá lagoon at golden sunset: warm amber sky (#F4B860) fading to lapacho pink and soft "
      "violet (#7E6B9E) clouds, a round sun low over the water (#E8833A) with a long reflection, silhouetted pindó palms "
      "and reeds at the sides, irupé leaves catching the light, open flat sandy clearing in the foreground."),
  # ---------- pichones y nido ----------
  "pichon": sprite(PICHON + "Neutral, curious, slightly hungry expression, beak a little open."),
  "nido": sprite("an empty round bird nest woven from twigs and dry straw, seen slightly from above, wide oval shape, "
      "cozy, warm browns and junco seco tones.", ar="3:2"),
  # ---------- objetos ----------
  "fruto-pindo": sprite("ONE single small round glossy orange pindó palm fruit (like a tiny apricot), with a little "
      "brown cap and short stem and one white highlight. Cute and simple.", ancho=320),
  "racimo-pindo": sprite("one hanging bunch of about twelve small round orange pindó palm fruits on a curved yellow "
      "branched stalk, as it hangs from a palm.", ar="3:4", ancho=480),
  "inga": sprite("ONE ingá fruit: a long, slightly curved, flat green bean-like pod with ridged rounded edges and a "
      "short stem. Cute and simple, horizontal.", ancho=320),
  "canasta": sprite("an empty woven straw basket with a wide open top and a curved handle, front view, warm junco seco "
      "and adobe tones, wide and low so fruits can be shown inside.", ar="3:2"),
  "bolsito": sprite("a small green canvas shoulder bag with a long strap and a flap, the same bag the capybara wears "
      "in the reference, flap OPEN, front view.", refs=(KAPI, GUACA)),
  "hoja-saber": sprite("a blank sheet of handmade cream paper shaped like a big rounded leaf, with a thin green leaf "
      "vein border and a tiny stem at the bottom. Blank in the middle.", ar="3:4", ancho=480),
  "mapa": sprite("a torn piece of an old hand-drawn adventure map on cream parchment, showing a small blue lagoon, a "
      "red dotted path, a tiny palm and a little red X, irregular torn edges, slightly curled corners.", ancho=480),
  # ---------- escondites (Actividad 1) ----------
  "arbusto": sprite("a round leafy green bush with layered big leaves, as wide as it is tall, a few small yellow flowers.", ar="4:3"),
  "tronco": sprite("a fallen hollow log lying horizontally, warm brown bark, a dark round opening at the right end, "
      "two tiny mushrooms and a bit of moss.", ar="16:9"),
  "paja": sprite("a tall tuft of paja colorada grass: many thin reddish-ochre and golden blades bending gently in the "
      "wind.", ar="3:4"),
  "hojarasca": sprite("a low pile of big fallen leaves on the ground, greens, yellows and one red ceibo flower.", ar="16:9"),
  # 9/12: en el Iberá la vegetación flotante es el camalotal; nada de irupé ni Victoria.
  "camalote": sprite("a small floating clump of camalote (water hyacinth, Pontederia crassipes): rounded glossy green "
      "leaves on swollen bulb-like petioles and one upright spike of lilac flowers, seen from a low angle.", ar="16:9"),
  # ---------- poses nuevas ----------
  "kapi-triste": sprite("the SAME capybara character Kapi from the reference (same proportions, colors, face and green "
      "shoulder bag), full body standing, looking sad and worried: ears lowered, eyebrows tilted up, small frown, "
      "one paw near the chin.", refs=(KAPI,), ar="3:4", ancho=560),
  "tatarendy-piensa": sprite("the SAME red macaw character Tatarendy from the reference (same proportions, colors, white "
      "face patch, red/yellow/blue wings), standing, thinking: one wing tip touching the beak, eyes looking up.",
      refs=(GUACA,), ar="3:4", ancho=560),
  "tatarendy-papel": sprite("the SAME red macaw character Tatarendy from the reference, flying with both wings spread, "
      "happy, holding a small folded cream paper note in its beak.", refs=(VUELO, GUACA), ar="4:3", ancho=640),
}
# Estados de los pichones: se generan con el pichón neutro como referencia de identidad.
for nombre, gesto in [("pichon-feliz", "Very happy: eyes closed in a smile, beak open laughing, tiny wings raised."),
                      ("pichon-triste", "Sad: droopy eyes with a small tear, beak closed and pointing down, wings hanging."),
                      ("pichon-duda", "Confused: head tilted, one eyebrow raised, beak slightly open, one tiny wing scratching the head.")]:
    T[nombre] = dict(T["pichon"], refs=["@pichon"], p=SPRITE + "the SAME baby macaw chick as the reference, identical design. " + gesto)


def cli(*args):
    r = subprocess.run(["higgsfield", *args, "--json"], capture_output=True, text=True, timeout=900)
    if r.returncode:
        raise RuntimeError(r.stderr[-500:])
    return json.loads(r.stdout)


def hacer(nombre):
    t = T[nombre]
    png = os.path.join(ORIG, nombre + ".png")
    if not os.path.exists(png):
        refs = [os.path.join(ORIG, x[1:] + ".png") if x.startswith("@") else x for x in t["refs"]]
        args = ["generate", "create", "gpt_image_2_5", "--prompt", t["p"], "--aspect_ratio", t["ar"], *t["extra"], "--wait"]
        for ref in refs:
            args += ["--image-references", ref]
        job = cli(*args)
        job = job[0] if isinstance(job, list) else job
        urllib.request.urlretrieve(job["result_url"], png)
    webp = os.path.join(WEB, nombre + ".webp")
    subprocess.run(["cwebp", "-quiet", "-q", "84", "-alpha_q", "90", "-resize", str(t["ancho"]), "0", png, "-o", webp], check=True)
    return nombre


def manifiesto():
    """arte/1g01/manifiesto.js: lo que el juego puede usar; el resto cae en su reemplazo vectorial."""
    nombres = sorted(f[:-5] for f in os.listdir(WEB) if f.endswith(".webp"))
    audio = os.path.join(WEB, "audio")
    if os.path.isdir(audio):
        nombres += sorted("audio/" + f[:-4] for f in os.listdir(audio) if f.endswith(".mp3"))
    with open(os.path.join(WEB, "manifiesto.js"), "w") as fh:
        fh.write("const ARTE_1G01 = " + json.dumps(nombres, ensure_ascii=False) + ";\n")


def main():
    os.makedirs(ORIG, exist_ok=True); os.makedirs(WEB, exist_ok=True)
    pedidos = sys.argv[1:] or list(T)
    primero = [n for n in pedidos if not T[n]["refs"] or not str(T[n]["refs"][0]).startswith("@")]
    despues = [n for n in pedidos if n not in primero]
    for tanda in (primero, despues):
        with ThreadPoolExecutor(max_workers=6) as pool:
            for fut in [pool.submit(hacer, n) for n in tanda]:
                try: print("ok", fut.result(), flush=True)
                except Exception as e: print("ERROR", e, flush=True)
    manifiesto()


if __name__ == "__main__":
    manifiesto() if sys.argv[1:] == ["--manifiesto"] else main()
