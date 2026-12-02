"""Genera la segunda tanda Higgsfield (relevamiento.json · segunda_tanda) con
la CLI, 2 variantes por pieza (el clip de R16, una). Usa de referencia de
estilo las piezas elegidas de la tanda 1 (arte/originales/tanda2/ref/estilo.png:
Kapi «¡uy!», árbol, palmera, nido, cría y fruto) más el dibujo actual de cada
personaje u objeto.

    python3 herramientas/relevamiento-higgsfield/generar_tanda2.py            # todo lo que falte
    python3 herramientas/relevamiento-higgsfield/generar_tanda2.py R10-v1 ... # sólo esas

Deja los originales en arte/originales/tanda2/<pieza>-v<n>.png|svg|mp4 (no se
suben) y anota cada pedido en arte/originales/tanda2/registro.log. Si el
archivo ya existe no se vuelve a pedir.
"""
import json, os, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
ORI = os.path.join(RAIZ, "arte/originales/tanda2")
REF = os.path.join(ORI, "ref")
IMG = os.path.join(RAIZ, "modulos/recursos-1g-m01/img")

ESTILO = ("Style: flat 2D children's picture-book illustration in exactly the same line and palette as the reference "
          "sheet: one even warm dark-brown outline (#4a2c1a), flat solid fills with only a soft simple shade, Iberá palette "
          "(paper #F5EEDC, sand #D9C4A0, camalote green #4F7F3A, lagoon blue #7FA9B5, warm orange, macaw red). Simple, "
          "synthetic and friendly, very few elements, generous empty space. Native to the Esteros del Iberá, Corrientes, "
          "Argentina; flat ground. Absolutely no text, letters, numbers, signs or symbols anywhere.")
TRANSP = " Isolated pieces on a fully transparent background, no ground plane, no frame, no drop shadow outside the pieces."

E = os.path.join(REF, "estilo.png")
def I(n): return os.path.join(IMG, n)

GPT = "gpt_image_2_5"
# pieza: (modelo, params, referencias, pedido, [nota v1, nota v2])
PIEZAS = {
 "R10": (GPT, dict(quality="high", resolution="2k", aspect_ratio="1:1", background="transparent"),
   [E, I("1b126e7867e431e8.webp"), I("nido.webp")],
   "A sprite sheet of exactly 4 separate hiding places of the Iberá wetland, arranged in a 2 by 2 grid with wide empty space "
   "between them, all four exactly the same height and the same width, each sitting on the same small flat oval sand-colored "
   "ground shadow: top-left a fallen hollow log lying on the ground with its dark round opening facing us; top-right a clump of "
   "fern; bottom-left a tuft of reddish 'paja colorada' grass; bottom-right a round green bush. Each one is a clear, chunky "
   "object with a bold outline, clearly a place where something could be hidden. No fruits, no flowers, no animals, nothing "
   "else." + TRANSP,
   ["Rounded, compact shapes.", "Slightly taller shapes with a little more texture in the leaves."]),
 "R11": (GPT, dict(quality="high", resolution="1k", aspect_ratio="5:4", background="transparent"),
   [I("tata-mapa.webp"), E],
   "One small torn piece of a raw cream paper map, exactly like the little map the red macaw holds in its beak in the first "
   "reference: irregular torn edges, very slightly tilted. On it, drawn very simply: a dotted path that winds from a small "
   "blue lagoon to a tiny house with a thatched roof, plus one or two tiny tufts of grass. Nothing else, no letters, no "
   "compass, no X." + TRANSP,
   ["Paper a bit lighter, path in brown dots.", "Paper a bit warmer, path in red dots."]),
 "R12": (GPT, dict(quality="high", resolution="1k", aspect_ratio="4:5", background="transparent"),
   [I("cria-feliz.webp"), E],
   "A round golden medal hanging from a red ribbon that forms a V at the top. In the center of the medal, on a cream disc, "
   "the SAME happy baby macaw chick from the first reference (red head, fluffy grey-white body, eyes closed smiling) sitting "
   "inside a small round twig nest, so the chick rests on something. Flat, simple, friendly, no stars, no text." + TRANSP,
   ["Gold medal with a plain rim.", "Gold medal with a small scalloped rim."]),
 "R13": (GPT, dict(quality="high", resolution="1k", aspect_ratio="16:9", background="transparent"),
   [I("mensaje.webp")],
   "One wide landscape sheet of raw cream paper, the SAME paper as the reference (wavy hand-cut edges, warm dark-brown "
   "outline, a strip of tan masking tape at the top center, one bottom corner slightly curled), but wide: about 1.8 times "
   "wider than tall, barely tilted. Completely empty inside, no lines, no drawings, no stains." + TRANSP,
   ["Barely tilted to the left.", "Straight, curled corner on the right."]),
 "R14": ("recraft_v4_1", dict(model_type="vector", resolution="1k", aspect_ratio="5:4"),
   [],
   "A set of 10 flat children's app icons in a neat grid of 5 columns by 2 rows with even spacing on a plain white "
   "background. Each icon is a dark-brown (#4a2c1a) glyph inside its own rounded seed shape, like a plump oval pindó palm "
   "seed, filled in warm sand color (#E8D3A8) with a thick dark-brown outline. Glyphs: pause (two bars), speaker with sound "
   "waves, check mark, arrow pointing right, arrow pointing left, circular arrow for restart, little house, music note, empty "
   "speech bubble, capybara paw print with four round toes. All the same size and the same thick rounded stroke weight. "
   "Simple, friendly, no letters, no numbers.",
   ["Seeds as round ovals.", "Seeds slightly pointed at the top, like a real pindó seed."]),
 "R16": ("seedance_2_5", dict(mode="omni_reference", duration="4", resolution="480p", aspect_ratio="3:4", generate_audio="false"),
   [],  # va con --start-image y --end-image
   "Traditional 2D hand-drawn character animation of the flat cartoon capybara in the reference frame. Drawing style, line, "
   "colors and proportions stay exactly identical to the reference frame at every moment. The camera is completely locked: "
   "no zoom, no pan. The cream paper background and the sand patch under his feet stay completely still; his feet stay on "
   "the sand the whole time. ACTION: the capybara lowers his paw, looks down at the ground to one side and then to the other "
   "side as if searching for something he lost, then brings his paw back to his head with a surprised, curious face "
   "(mouth in a small 'o', big round eyes). He is never sad, never crying, eyebrows never sad. No text, no added objects, no "
   "morphing. The first and last frame are the exact pose of the reference frame.",
   ["", "Expression lock: during the whole clip his mouth is either a small round 'o' of surprise or a gentle closed smile, "
    "eyebrows raised and relaxed; never a frown, never a flat or downturned mouth, never worried. When he looks down his "
    "face stays curious and cheerful."]),
 "R17": (GPT, dict(quality="high", resolution="2k", aspect_ratio="3:2"),
   [os.path.join(RAIZ, "arte/mapa-kapi.webp"), E],
   "Redraw the first reference, a map of the Esteros del Iberá seen from above, much simpler and in the flat style of the "
   "second reference. Keep EXACTLY the same composition: the same 5 empty round sand clearings at the same places (lower-left, "
   "upper-left, center, upper-right, lower-right) joined by one dotted path in that order. Light green flat ground, the "
   "lagoon in the lower center, a small pond near the top, a few thatched huts near the upper right, a few round trees and "
   "two pindó palms near the edges. Much more empty space than the reference, muted colors, nothing inside the clearings, no "
   "letters, no numbers, no signposts. Fills the whole frame edge to edge.",
   ["Clearings in pale sand, path in brown dots.", "Clearings with a thin darker ring, path in footprints of dots."]),
 "R23": (GPT, dict(quality="high", resolution="2k", aspect_ratio="21:9"),
   [os.path.join(REF, "fondo.png"), E],
   "A wide horizontal strip of an Iberá lagoon seen from the side, for a game where a capybara crosses the water: pale sky "
   "only in the top fifth, a thin low line of distant green monte, and calm smooth lagoon water (the same blue as the first "
   "reference) filling the lower part of the picture. A low flat sand bank enters only at the far left edge and the far "
   "right edge. The middle 80% is just calm water with a few soft horizontal ripple lines. No plants, no water lilies, no "
   "animals, no stones, no flowers. Flat and very calm. Fills the whole frame edge to edge.",
   ["Water a little greener, banks lower.", "Water a little bluer, banks a little higher."]),
 "R24": (GPT, dict(quality="high", resolution="1k", aspect_ratio="3:2", background="transparent"),
   [E],
   "A sheet with exactly 3 separate pieces in one row with wide empty space between them, seen from the side at water level: "
   "left, one round floating camalote (water hyacinth raft: a flat round pad of green leaves with a couple of small leaves "
   "on top) big enough to step on; center, one flat smooth grey-brown stepping stone; right, one small bright yellow water "
   "flower on a short green stem with two little leaves. Bold outline, flat color, each clearly separate." + TRANSP,
   ["Camalote leaves in a single round pad.", "Camalote with a few rounder leaves standing up, stone a bit lighter."]),
 "R25": (GPT, dict(quality="high", resolution="2k", aspect_ratio="3:2", background="transparent"),
   [os.path.join(REF, "kapi-uy-original.png"), os.path.join(RAIZ, "arte/kapi/reposo.webp"), os.path.join(RAIZ, "arte/cuerpo/yabiru.webp"),
    os.path.join(RAIZ, "arte/animales/yacare.webp")],
   "A sheet with exactly 3 separate vignettes in one row with wide empty space between them, each character standing on its "
   "own small flat oval patch of sand: left, the SAME capybara Kapi from the first two references (orange, round, green "
   "shoulder bag) taking a deep calm breath, belly puffed up, eyes gently closed and a small peaceful smile, paws on his "
   "belly; center, the SAME jabiru stork from the third reference (white body, black head and neck, red collar, long black "
   "beak) stretching up as tall as it can on its long legs, neck and beak pointing up, wings slightly open; right, the SAME "
   "yacaré caiman from the fourth reference lying perfectly still on the sand with its eyes closed and a calm little smile. "
   "All calm and happy, nobody sad." + TRANSP,
   ["Kapi with both paws on the belly.", "Kapi with arms slightly open, chest up."]),
}

def correr(pieza, v):
    modelo, params, refs, pedido, notas = PIEZAS[pieza]
    ext = {"recraft_v4_1": "svg", "seedance_2_5": "mp4"}.get(modelo, "png")
    nombre = f"{pieza}-v{v}"; dst = os.path.join(ORI, f"{nombre}.{ext}")
    if os.path.exists(dst): return nombre, "ya estaba"
    prompt = pedido + (" " + notas[v - 1] if notas[v - 1] else "")
    if modelo == GPT: prompt += " " + ESTILO
    cmd = ["higgsfield", "generate", "create", modelo, "--prompt", prompt]
    for r in refs: cmd += ["--image", r]
    if modelo == "seedance_2_5":
        k = os.path.join(REF, "kapi-uy-original.png"); cmd += ["--start-image", k, "--end-image", k]
    for k, val in params.items(): cmd += [f"--{k}", val]
    cmd += ["--wait", "--wait-timeout", "20m", "--json"]
    r = subprocess.run(cmd, capture_output=True, text=True)
    hora = time.strftime("%H:%M:%S")
    try:
        datos = json.loads(r.stdout); job = datos[0] if isinstance(datos, list) else datos
        url = (job.get("result") or {}).get("url") if isinstance(job.get("result"), dict) else None
        url = url or job.get("result_url") or job.get("raw_result_url") or next(
            (u for k, u in job.items() if isinstance(u, str) and u.startswith("http") and "result" in k and "min" not in k), None)
        if not url: raise ValueError(job.get("status"))
        subprocess.run(["curl", "-sSfL", "-o", dst, url], check=True)
        linea = f"{hora} OK {nombre} {modelo} {url}"
    except Exception as e:
        linea = f"{hora} FAIL {nombre} {modelo} {e} {(r.stderr or r.stdout)[-400:]}"
    open(os.path.join(ORI, "registro.log"), "a").write(linea + "\n")
    return nombre, linea

if __name__ == "__main__":
    os.makedirs(ORI, exist_ok=True)
    pedidos = [(p, v) for p in PIEZAS for v in (1, 2)]
    if sys.argv[1:]: pedidos = [(p, v) for p, v in pedidos if f"{p}-v{v}" in sys.argv[1:]]
    with ThreadPoolExecutor(6) as ex:
        for nombre, res in ex.map(lambda a: correr(*a), pedidos): print(nombre, res, flush=True)
