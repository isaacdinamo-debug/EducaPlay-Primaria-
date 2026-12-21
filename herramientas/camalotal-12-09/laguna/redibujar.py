"""Reemplaza los nenúfares del mapa de 1.º por camalotes dibujados."""
from pathlib import Path
from io import BytesIO
import subprocess

import numpy as np
from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
SCALE = 3
BROWN = "#56351e"


def draw_cam_alote(d, cx, cy, size, flower=False):
    """Mata chica, con hojas agrupadas, pecíolos y una espiga lila."""
    def ellipse(box, fill, width=2):
        d.ellipse(tuple(round(v * SCALE) for v in box), fill=fill,
                  outline=BROWN, width=round(width * SCALE))

    def line(points, fill, width=2):
        d.line([(round(x * SCALE), round(y * SCALE)) for x, y in points],
               fill=fill, width=round(width * SCALE), joint="curve")

    # Tres tallos se reúnen en la base flotante.
    for dx, dy in [(-.32, -.13), (0, -.30), (.32, -.11)]:
        line([(cx, cy + size * .18), (cx + size * dx, cy + size * dy)],
             "#527d38", 2)
    leaves = [(-.35, -.05, .28, .20, -12), (.30, -.07, .28, .21, 10),
              (0, -.31, .25, .24, 0), (-.08, .08, .28, .19, 0),
              (.12, .19, .22, .16, 0)]
    for dx, dy, rx, ry, _ in leaves:
        x, y = cx + size * dx, cy + size * dy
        ellipse((x - size * rx, y - size * ry, x + size * rx, y + size * ry),
                "#82a85e", 2.2)
        # Destello curvo breve, como en las otras hojas del mapa.
        line([(x - size * .10, y - size * .09),
              (x - size * .03, y - size * .13)], "#b8cb88", 1.7)
    if flower:
        line([(cx + size * .04, cy - size * .24),
              (cx + size * .08, cy - size * .76)], "#58793b", 2.2)
        # Espiga de flores celestes y lilas, sin pétalos blancos.
        for dx, dy, r, color in [(-.06, -.80, .10, "#a88ac5"),
                                  (.09, -.89, .11, "#b797d2"),
                                  (-.02, -.99, .10, "#a889c6"),
                                  (.11, -1.08, .085, "#b7a4d9")]:
            x, y = cx + size * dx, cy + size * dy
            ellipse((x - size * r, y - size * r, x + size * r, y + size * r),
                    color, 1.4)
            d.ellipse((round((x - size * .025) * SCALE),
                       round((y - size * .025) * SCALE),
                       round((x + size * .025) * SCALE),
                       round((y + size * .025) * SCALE)), fill="#efd093")


def edit(source):
    original = subprocess.check_output(
        ["git", "show", f"5f73853:arte/{source}"], cwd=ROOT)
    image = Image.open(BytesIO(original)).convert("RGB")
    pixels = np.asarray(image).copy()
    # Se rellena únicamente la silueta de las tres hojas y la flor original.
    mask = Image.new("L", image.size)
    md = ImageDraw.Draw(mask)
    for box in [(576, 585, 671, 639), (742, 598, 844, 676),
                (647, 679, 732, 728)]:
        md.ellipse(box, fill=255)
    m = np.asarray(mask) > 0
    # Azul representativo de agua libre en el centro de esta misma laguna.
    blue = np.median(pixels[640:685, 690:735], axis=(0, 1)).astype("uint8")
    pixels[m] = blue
    base = Image.fromarray(pixels)
    layer = Image.new("RGBA", (image.width * SCALE, image.height * SCALE))
    d = ImageDraw.Draw(layer)
    draw_cam_alote(d, 617, 625, 36, True)
    draw_cam_alote(d, 652, 634, 29)
    draw_cam_alote(d, 775, 648, 36, True)
    draw_cam_alote(d, 810, 657, 27)
    draw_cam_alote(d, 675, 708, 31)
    draw_cam_alote(d, 705, 713, 24)
    layer = layer.resize(image.size, Image.Resampling.LANCZOS)
    base = Image.alpha_composite(base.convert("RGBA"), layer).convert("RGB")
    return base


if __name__ == "__main__":
    # Cada formato parte de su propia imagen anterior para conservar el fondo.
    for name in ("mapa-kapi.avif", "mapa-kapi.webp"):
        result = edit(name)
        target = ROOT / "arte" / name
        if name.endswith(".avif"):
            result.save(target, format="AVIF", quality=55, speed=6)
        else:
            result.save(target, format="WEBP", quality=76, method=6)
        print(f"{target.relative_to(ROOT)}: {target.stat().st_size} bytes")
        if name.endswith(".avif"):
            result.crop((510, 530, 910, 795)).save(HERE / "despues-laguna-1g.png")
