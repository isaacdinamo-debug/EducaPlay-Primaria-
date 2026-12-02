"""Etapa 3 · paso 1: propuestas de arte del módulo 1 (1G-M01) con la CLI de Higgsfield.

    python3 herramientas/generar_arte_etapa3.py              # todo lo que falte
    python3 herramientas/generar_arte_etapa3.py A1-1-a       # sólo esos

Son PROPUESTAS para que Isaac elija: nada de esto se integra al juego.
Originales PNG en arte/originales/etapa3/<id>.png. Las referencias son los dibujos
actuales del juego (arte/originales/etapa3/referencias/, sacados de
modulos/recursos-1g-m01/img/) para que los personajes no cambien.
Si el PNG ya existe no se vuelve a generar (para rehacer uno, borrarlo).

A4-4-a-abierto: el primer intento (A4-4-a-abierto-intento1.png) cambió el color del
bolso; el que quedó se pidió como edición de A4-4-a-cerrado.png («keep EXACTLY the same
bag ... only change: the flap is now OPEN»).

Clips (seedance_2_5, omni_reference, 5 s, 720p, sin audio): el mismo cuadro como
--start-image y --end-image para que cierre el bucle, sobre fondo crema plano #F5EEDC.
  A1-13-clip  Kapi del juego (tata-kquieta, cuadro 1) gira, señala a la derecha y vuelve.
  A4-4-clip   A4-4-b-cerrado: la tapa se abre y se cierra.
  A5-4-clip   A5-4-a: aletea en el lugar con el papel en el pico.
  T-9-clip    T-9-a: el pichón se mueve y pía.
"""
import json, os, subprocess, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIG = os.path.join(RAIZ, "arte/originales/etapa3")
R = lambda n: os.path.join(ORIG, "referencias", n + ".png")

ESTILO = (
    "FLAT 2D children's cartoon illustration for a learning game for ages 6-7, matching the reference images' drawing "
    "style EXACTLY (same line weight, same flat fills, same soft flat shadow tone): big simple rounded shapes, one smooth "
    "dark warm chestnut-brown outline (#4a2c1a) of near-constant thickness, no gradients, no realism, no tiny noisy detail. "
    "Iberá palette: papel crudo #F5EEDC, arena #D9C4A0, junco seco #C8B26A, paja colorada #B5884A, adobe #9C7A57, "
    "verde camalote #4F7F3A, embalsado #6E8B3D, brote claro #A9BE7B, laguna #7FA9B5, sol #F6D27A, ceibo red #C8312D only "
    "as a small accent. Everything is native to Corrientes, Argentina. ABSOLUTELY NO text, no letters, no words, no names, "
    "no numbers, no signature, no frame. "
)
SPRITE = ESTILO + ("ONE isolated sprite on a fully TRANSPARENT background, centered with comfortable margin, whole "
                   "subject inside the canvas. No ground, no grass, no shadow on the ground, no scenery.\n\nSUBJECT: ")
FIJO = ("Keep the character IDENTICAL to the reference drawing: same proportions, same colors, same face, same eyes, "
        "same outline. Only the pose changes. ")
CRIA = ("a baby scarlet macaw chick (pichón de guacamayo), clearly a NESTLING, not a small adult: round chubby egg-shaped "
        "body, big head, covered in soft fluffy pale grey-pink down, only a few short red pin-feathers on the crown and tiny "
        "stubby wing buds with a hint of red, yellow and blue, NO long tail, an oversized pale cream beak, big round dark "
        "eyes with a white highlight like the reference characters, tiny pink feet. ")


def s(p, refs, ar="1:1"):
    return dict(p=SPRITE + p, refs=refs, ar=ar)


T = {
  # A1-1 / A2-1 · palmera de pindó sin racimo (la misma sirve chica en la act. 1 y grande en la act. 2)
  "A1-1-a": s("the SAME pindó palm tree as the reference (same slender ringed grey trunk, same crown of arching feathery "
              "fronds, same colors and outline), but WITHOUT any fruit bunch: no fruits, no stalk, only the fronds. Tall "
              "and narrow, whole palm from the base of the trunk to the top of the crown.", [R("palmera")], "2:3"),
  "A1-1-b": s("the SAME pindó palm tree as the reference, but its fruit bunch is only a small cluster hidden HIGH up "
              "among the fronds at the very top of the crown, clearly out of reach; the long trunk is completely bare. "
              "Whole palm visible.", [R("palmera")], "2:3"),
  "A1-1-c": s("the SAME pindó palm tree as the reference, without any fruit bunch, a bit fuller crown with one extra "
              "drooping frond on each side, so it reads well when drawn big. No fruits at all. Whole palm visible.",
              [R("palmera")], "2:3"),
  # A1-9 / T-9 · pichones como crías
  "T-9-a": s(CRIA + "Sitting, front three-quarter view, curious happy expression, beak a little open (hungry).",
            [R("tata-frente"), R("pichon")]),
  "T-9-b": s(CRIA.replace("soft fluffy pale grey-pink down", "soft fluffy down that is mostly pale red-pink with a "
            "cream belly") + "Standing on tiny feet, front view, smiling, little wing buds raised.",
            [R("tata-frente"), R("pichon")]),
  "T-9-c": s("THREE baby scarlet macaw chicks (nestlings, fluffy pale grey-pink down, big heads, oversized pale cream "
            "beaks, big round eyes, no long tails) sitting together inside one round nest of twigs and dry straw, beaks "
            "open waiting for food. Front view, slightly from above.", [R("tata-frente"), R("pichon")], "3:2"),
  "T-9-d": s("a sheet of THREE poses of the SAME baby macaw chick as the first reference, side by side, evenly spaced, "
            "not touching: 1) very happy, eyes closed smiling, wing buds up; 2) sad, droopy eyes, beak down; "
            "3) confused, head tilted. Identical design in all three.", ["@T-9-a", R("tata-frente")], "21:9"),
  # A1-13 · Kapi girando hacia la mata
  "A1-13-a": s(FIJO + "the capybara from the reference turned three-quarters to the RIGHT, body and head facing right, "
           "one arm stretched pointing to the right, curious smile, bag on its side. Full body standing.",
           [R("kapi-quieta"), R("kapi-senala")], "3:4"),
  "A1-13-b": s(FIJO + "the capybara from the reference seen in full SIDE PROFILE facing RIGHT, standing, one arm pointing "
           "forward to the right, looking at what it points. Full body.", [R("kapi-quieta"), R("kapi-senala")], "3:4"),
  "A1-13-c": s(FIJO + "a turnaround sheet of the capybara from the reference: three poses side by side, evenly spaced, not "
           "touching, same size: 1) front view standing; 2) turned three-quarters to the right; 3) side view facing right "
           "pointing right. For a turning animation.", [R("kapi-quieta"), R("kapi-senala")], "21:9"),
  # A3-5 · tarjetas-mensaje (en blanco: los números, puntos y frutos los dibuja el juego encima)
  "A3-5-a": s("one blank message card: a vertical rectangle of handmade cream paper (#FBF4E2) with slightly torn soft "
           "edges, a little folded corner at the bottom right, held at the top by a short strip of junco-colored tape. "
           "The paper is completely EMPTY in the middle.", [R("mapa"), R("fruto")], "3:4"),
  "A3-5-b": s("one blank message card: a vertical rectangle of cream paper tied with a thin red ceibo-colored string "
           "around the top, with one small red ceibo flower tucked in the knot. The paper is completely EMPTY in the "
           "middle.", [R("mapa"), R("fruto")], "3:4"),
  "A3-5-c": s("one blank message card: a short vertical scroll of cream parchment, rolled a little at the top and bottom "
           "edges with brown wooden rods, like a tiny letter. The paper is completely EMPTY in the middle.",
           [R("mapa"), R("fruto")], "3:4"),
  # A4-4 · bolsito de Kapi (cerrado y abierto, para animar entre los dos)
  "A4-4-a-cerrado": s("the brown leather shoulder bag the capybara wears in the reference, alone, front view, flap CLOSED "
                   "with a round yellow button, strap curving above. Same color and shape as on the character.",
                   [R("kapi-quieta"), R("kapi-senala")]),
  "A4-4-a-abierto": s("the SAME bag as the first reference, identical, but with the flap OPEN, lifted up and back, "
                   "showing the dark empty inside of the bag. Front view.", ["@A4-4-a-cerrado", R("kapi-quieta")]),
  "A4-4-b-cerrado": s("a small woven straw and leather bag (bolsito) in Corrientes style, warm adobe brown with a junco "
                   "straw weave band and a red ceibo flower stitched on the flap, flap CLOSED, long strap. Front view.",
                   [R("kapi-quieta")]),
  "A4-4-b-abierto": s("the SAME bag as the first reference, identical, but with the flap OPEN, lifted up and back, "
                   "showing the dark empty inside. Front view.", ["@A4-4-b-cerrado", R("kapi-quieta")]),
  # A5-4 · Tatarendy con el papel en el pico
  "A5-4-a": s(FIJO + "the macaw from the first reference flying to the RIGHT in side view, wings up, holding a small torn "
            "piece of cream map paper in its beak (the map piece from the last reference).",
            [R("tata-vuelo-f"), R("tata-parada"), R("mapa")], "4:3"),
  "A5-4-b": s(FIJO + "the macaw from the first reference standing in side view facing LEFT, proud, holding a small torn "
            "piece of cream map paper in its beak (the map piece from the last reference).",
            [R("tata-parada"), R("tata-vuelo-f"), R("mapa")], "3:4"),
  "A5-4-c": s(FIJO + "the macaw from the first reference flying to the LEFT in side view, wings down mid-flap, carrying a "
            "small rolled cream paper tied with a red string in its beak.",
            [R("tata-vuelo-f"), R("tata-parada"), R("mapa")], "4:3"),
}


def cli(*args):
    r = subprocess.run(["higgsfield", *args, "--json"], capture_output=True, text=True, timeout=900)
    if r.returncode:
        raise RuntimeError(r.stderr[-500:])
    return json.loads(r.stdout)


def hacer(n):
    t = T[n]
    png = os.path.join(ORIG, n + ".png")
    if os.path.exists(png):
        return n + " (ya estaba)"
    refs = [os.path.join(ORIG, x[1:] + ".png") if x.startswith("@") else x for x in t["refs"]]
    args = ["generate", "create", "gpt_image_2_5", "--prompt", t["p"], "--aspect_ratio", t["ar"],
            "--background", "transparent", "--quality", "high", "--resolution", "1k", "--wait"]
    for ref in refs:
        args += ["--image-references", ref]
    job = cli(*args)
    job = job[0] if isinstance(job, list) else job
    urllib.request.urlretrieve(job["result_url"], png)
    return n


def main():
    pedidos = sys.argv[1:] or list(T)
    primero = [n for n in pedidos if not any(str(r).startswith("@") for r in T[n]["refs"])]
    for tanda in (primero, [n for n in pedidos if n not in primero]):
        with ThreadPoolExecutor(max_workers=8) as pool:
            for n, fut in [(n, pool.submit(hacer, n)) for n in tanda]:
                try: print("ok", fut.result(), flush=True)
                except Exception as e: print("ERROR", n, e, flush=True)


if __name__ == "__main__":
    main()
