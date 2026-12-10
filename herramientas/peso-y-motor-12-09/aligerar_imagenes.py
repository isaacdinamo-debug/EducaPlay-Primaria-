#!/usr/bin/env python3
"""Imágenes de los módulos nuevos dentro del presupuesto de peso (9/12/2026, LEEME.md, criterio C11).

  python3 herramientas/peso-y-motor-12-09/aligerar_imagenes.py <imagenes.json> [recursos-1g-m02 ...] [--q 80] [--revisar]

<imagenes.json> sale de capturar.js: el tamaño mayor en que se ve cada imagen (px del escenario de 1280 de ancho,
en las pantallas de los juegos en siete tamaños) y cómo se usa (img, fondo y su background-size).

Por cada imagen propia del módulo (modulos/<recursos>/img/*.webp):
  - guarda el original en herramientas/imagenes/originales/<misma ruta> (fuera de lo publicado) y trabaja siempre desde él;
  - la achica al doble de lo que se ve (nunca la agranda), y además a ≤ 8192 px por lado y ≤ 4 millones de px;
    las tiras de cuadros (background-size «N00% 100%») se achican cuadro por cuadro, así no se mezclan cuadros vecinos;
  - un fondo con background-size «auto» no se achica (su tamaño en pantalla depende de sus píxeles): sólo se recomprime;
  - la recomprime en WebP con pérdida (calidad 80, transparencia 85; si sigue pasándose de 250 KB, baja hasta 75);
  - si no hay que achicarla y la nueva pesa más, queda el original.
El nombre del archivo no cambia: el juego sigue igual. Después: herramientas/versionar.py y capturar.js + comparar.py.
"""
import io
import json
import math
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parents[2]
ORIG = RAIZ / 'herramientas/imagenes/originales'
argv = sys.argv[1:]
Q0 = int(argv[argv.index('--q') + 1]) if '--q' in argv else 80
REVISAR = '--revisar' in argv
pos = [a for i, a in enumerate(argv) if not a.startswith('--') and (i == 0 or argv[i - 1] != '--q')]
MEDIDAS = json.loads(pathlib.Path(pos[0]).read_text())
CARPETAS = pos[1:] or ['recursos-1g-m02', 'recursos-2g-m01', 'recursos-2g-m02']
LADO, PX, KB = 8192, 4e6, 1024
# Tiras demasiado anchas que, achicadas a 8192 px, se verían más chicas que en pantalla: se rearman en filas
# (cuadros en orden de lectura). El CSS del juego las anima en dos ejes (spriteX/spriteY, ver 2G-M01).
GRILLA = {'81a26f7734d41695': 3, 'c7897de6383830fb': 3, 'da994ba1d879a0a4': 2, '2fffa90f7b2c03e2': 2, '2e66ab2b51e92554': 2}
FONDO_ANCHO = 1600


# cuadros de cada tira según el CSS de los juegos («--sp-<nombre>» con «--n:<cuadros>») y los mapas SPRITES_* (nombre → archivo):
# sirve para las tiras que no se ven en las capturas fijas (sólo aparecen animadas en el medio de una actividad)
CUADROS = {'2e66ab2b51e92554': 30}   # la jabirú que vuela (.yabiru, background-size 3000%)
for html in (RAIZ / 'modulos').glob('*.html'):
    t = html.read_text(encoding='utf-8')
    n_de = {m.group(1): int(m.group(2)) for m in re.finditer(r'--sp-([a-z0-9]+)\);[^}]*?--n:(\d+)', t)}
    for m in re.finditer(r'"([a-z0-9]+)": "recursos-[\w-]+/img/([0-9a-z-]+)\.webp"', t):
        if m.group(1) in n_de:
            CUADROS.setdefault(m.group(2), n_de[m.group(1)])


def visto(rel):
    """(alto en que se ve la imagen entera en px del escenario, cuadros, se puede achicar, es fondo grande)"""
    m = MEDIDAS.get(rel)
    if not m:
        return None, 1, True, False
    altos, cuadros, achicable, fondo = [m['h']], 1, True, False
    for uso in m['usos']:
        tipo, _, bs = uso.partition(' ')
        if tipo != 'fondo':
            continue
        bs = bs.strip()
        if bs in ('auto', 'auto auto', ''):
            achicable = False
        elif bs in ('cover', 'contain'):
            fondo = True
        else:
            p = re.match(r'([\d.]+)% ([\d.]+)%$', bs)
            if p:
                cuadros = max(cuadros, round(float(p.group(1)) / 100))
            px = re.match(r'([\d.]+)px ([\d.]+)px$', bs)
            if px:
                altos.append(float(px.group(2)))
    return max(altos), cuadros, achicable, fondo


def codificar(img, q, aq):
    with tempfile.TemporaryDirectory() as t:
        src, dst = pathlib.Path(t) / 'a.png', pathlib.Path(t) / 'a.webp'
        img.save(src)
        args = ['cwebp', '-quiet', '-q', str(q), '-m', '6', '-sharp_yuv', '-metadata', 'none']
        if img.mode == 'RGBA':
            args += ['-alpha_q', str(aq)]
        subprocess.run(args + [str(src), '-o', str(dst)], check=True)
        return dst.read_bytes()


informe = []
for carpeta in CARPETAS:
    for f in sorted((RAIZ / 'modulos' / carpeta / 'img').glob('*.webp')):
        rel = f.relative_to(RAIZ).as_posix()
        o = ORIG / rel
        if not o.exists():
            if REVISAR:
                continue
            o.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(f, o)
        im = Image.open(o)
        W, H = im.size
        alto, n, achicable, fondo = visto(rel)
        if n == 1 and f.stem in CUADROS:
            n = CUADROS[f.stem]
        filas = GRILLA.get(f.stem, 1)
        cols = n // filas if filas > 1 else n
        esc = 1.0
        if filas > 1:   # el límite de lado se mide en la grilla, no en la tira
            esc = min(1.0, 2 * alto / H if alto else 1.0, LADO / (W / filas), math.sqrt(PX / (W * H)))
        elif achicable:
            if alto:
                esc = min(esc, 2 * alto / H)
            if fondo:
                esc = min(esc, FONDO_ANCHO / W)
            esc = min(esc, LADO / W, LADO / H, math.sqrt(PX / (W * H)))
        esc = min(1.0, esc)
        if n > 1 and W % n == 0:
            fw = max(1, math.floor(W / n * esc))
            W2, H2 = fw * cols, max(1, round(H * fw / (W / n))) * filas
        else:
            W2, H2 = max(1, math.floor(W * esc)), max(1, math.floor(H * esc))
        if REVISAR:
            informe.append({'imagen': rel, 'antes': [W, H], 'despues': [W2, H2], 'kb': round(f.stat().st_size / KB)})
            continue
        im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') or 'transparency' in im.info else im.convert('RGB')
        if (W2, H2) != (W, H):
            if n > 1 and W % n == 0:
                fw0, fw, fh = W // n, W2 // cols, H2 // filas
                nueva = Image.new(im.mode, (W2, H2))
                for k in range(n):
                    nueva.paste(im.crop((k * fw0, 0, (k + 1) * fw0, H)).resize((fw, fh), Image.LANCZOS), ((k % cols) * fw, (k // cols) * fh))
                im = nueva
            else:
                im = im.resize((W2, H2), Image.LANCZOS)
        limite = 150 * KB if fondo else 250 * KB
        q = Q0
        datos = codificar(im, q, 85)
        while len(datos) > limite and q > 75:
            q -= 5
            datos = codificar(im, q, 80)
        antes = o.stat().st_size
        if (W2, H2) == (W, H) and len(datos) >= antes:
            shutil.copy2(o, f)
            datos, q = o.read_bytes(), None
        else:
            f.write_bytes(datos)
        informe.append({'imagen': rel, 'antes': [W, H], 'despues': [W2, H2], 'kb_antes': round(antes / KB), 'kb_despues': round(len(datos) / KB),
                        'calidad': q, 'cuadros': n, 'filas': filas, 'visto_alto': alto, 'achicable': achicable, 'fondo': fondo})

if not REVISAR:
    for c in CARPETAS:
        fil = [r for r in informe if f'/{c}/' in r['imagen']]
        a, d = sum(r['kb_antes'] for r in fil), sum(r['kb_despues'] for r in fil)
        print(f'{c}: {len(fil)} imágenes, {a / 1024:.2f} MB → {d / 1024:.2f} MB')
    salida = RAIZ / 'herramientas/peso-y-motor-12-09/datos/imagenes-aligeradas.json'
    salida.write_text(json.dumps(informe, ensure_ascii=False, indent=1), encoding='utf-8')
else:
    for r in informe:
        if r['antes'] != r['despues']:
            print(r)
