"""Etapa 3 · paso 2: arte que falta para integrar las piezas elegidas por Isaac (DISENO_IMAGENES_1ER_GRADO).

    python3 herramientas/generar_arte_etapa3_paso2.py            # todo lo que falte
    python3 herramientas/generar_arte_etapa3_paso2.py nido       # sólo esos

Mismo estilo y misma CLI que generar_arte_etapa3.py (gpt_image_2_5, fondo transparente).
Originales en arte/originales/etapa3/<id>.png (no van a git). Si el PNG existe, no se rehace.
  T-9-*        gestos de la cría elegida (T-9-a), sin signos: feliz, triste, duda, llora, come
  nido         el nido de T-9-c, vacío: un solo nido para todo el módulo
  A4-4-a-abierto2  A4-4-a-abierto sin el segundo botón en la tapa
  A5-4-a2/b2   A5-4-a y b con el pedacito de mapa del juego (referencias/mapa-juego.png), sin X
  kapi-triste  Kapi triste mirando el suelo (P1-01, «¡Ay, perdí mi mapa!»)
"""
import os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from generar_arte_etapa3 import ORIG, R, SPRITE, FIJO, cli

O = lambda n: os.path.join(ORIG, n + ".png")
MISMA = ("Keep the chick IDENTICAL to the first reference: same fluffy pale grey-pink down, same red crown, same "
         "stubby red-yellow-blue wing buds, same cream beak, same eyes, same outline, same size in the canvas. "
         "Only the expression and pose change. No symbols, no question marks, no tears drops as separate signs "
         "floating in the air, no text. ")


def s(p, refs, ar="1:1"):
    return dict(p=SPRITE + p, refs=refs, ar=ar)


T = {
  "T-9-feliz": s(MISMA + "VERY HAPPY: eyes closed in a big smile, beak open laughing, both little wing buds raised up.",
                 [O("T-9-a"), O("T-9-d")]),
  "T-9-triste": s(MISMA + "SAD: droopy sad eyes looking down, beak closed and pointing down, wing buds hanging down, "
                  "body a bit slumped.", [O("T-9-a"), O("T-9-d")]),
  "T-9-duda": s(MISMA + "UNSURE / CONFUSED: head tilted to one side, one eye a little squinted, beak closed in a "
                "small wavy mouth, one wing bud touching its chin. Absolutely no question mark.",
                [O("T-9-a"), O("T-9-d")]),
  "T-9-llora": s(MISMA + "CRYING softly: eyes shut tight, beak wide open crying upward, one small light-blue tear "
                 "running down each cheek (attached to the face).", [O("T-9-a")]),
  "T-9-come": s(MISMA + "HAPPY AND EATING: holding ONE orange pindó fruit (exactly like the second reference) in its "
                "beak, the fruit clearly visible, eyes smiling.", [O("T-9-a"), R("fruto")]),
  "nido": s("the SAME nest of twigs and dry straw as in the first reference, but EMPTY (no chicks), seen from the front "
            "and slightly from above so the wide flat inside of the nest is visible. Wide and shallow, about twice as "
            "wide as tall. Same drawing style as the reference.", [O("T-9-c")], "16:9"),
  "A4-4-a-abierto2": s("the SAME open bag as the first reference, identical in shape, color and outline, with ONE "
                       "change: the lifted flap has NO button on it (plain leather flap). Keep EXACTLY the same dark chocolate-brown leather color as the references (#7A5233 with dark outline), not lighter, not tan. Keep only the single round "
                       "yellow button on the front of the bag body.", [O("A4-4-a-abierto"), O("A4-4-a-cerrado")]),
  "A5-4-a2": s(FIJO + "the SAME flying macaw as the first reference, identical pose, but the paper in its beak is "
               "exactly the map piece of the second reference (cream paper with a green mountain, a red dotted path "
               "and a blue lake), small, held by one corner so the beak stays visible. No X mark.",
               [O("A5-4-a"), R("mapa-juego")], "4:3"),
  "A5-4-b2": s(FIJO + "the SAME standing macaw as the first reference, identical pose, but the paper in its beak is "
               "exactly the map piece of the second reference (cream paper with a green mountain, a red dotted path "
               "and a blue lake), small, held by one corner so the beak stays visible. No X mark.",
               [O("A5-4-b"), R("mapa-juego")], "3:4"),
  "kapi-triste": s(FIJO + "the capybara from the reference, SAD and worried: head lowered looking down at the ground, "
                   "droopy eyes, small frown, shoulders slumped, arms hanging, as if searching for something it lost. "
                   "Full body standing, front three-quarter view, bag on its side.",
                   [R("kapi-quieta"), R("kapi-senala")], "3:4"),
}


def hacer(n):
    t = T[n]
    png = O(n)
    if os.path.exists(png):
        return n + " (ya estaba)"
    args = ["generate", "create", "gpt_image_2_5", "--prompt", t["p"], "--aspect_ratio", t["ar"],
            "--background", "transparent", "--quality", "high", "--resolution", "1k", "--wait"]
    for ref in t["refs"]:
        args += ["--image-references", ref]
    job = cli(*args)
    job = job[0] if isinstance(job, list) else job
    urllib.request.urlretrieve(job["result_url"], png)
    return n


if __name__ == "__main__":
    pedidos = sys.argv[1:] or list(T)
    with ThreadPoolExecutor(max_workers=6) as pool:
        for n, fut in [(n, pool.submit(hacer, n)) for n in pedidos]:
            try: print("ok", fut.result(), flush=True)
            except Exception as e: print("ERROR", n, e, flush=True)
