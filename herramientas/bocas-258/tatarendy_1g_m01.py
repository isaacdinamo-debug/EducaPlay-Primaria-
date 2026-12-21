#!/usr/bin/env python3
"""Item 258: Tatarendy de 1.º M1 con el dibujo del kit (antes, el dibujo piloto con videos).

Entran las cuatro poses generadas con Higgsfield (Nano Banana 3) a partir de los dibujos del kit:
  tata-posada-mapa.png   posada con el pedazo de mapa en el pico
  tata-vuelo-mapa.png    en vuelo con el mapa en el pico
  tata-aterriza.png      aterrizando (alas arriba, patas adelante)
  tata-aterriza-mapa.png aterrizando con el mapa
De las que parten de un dibujo del kit (posada, vuelo) sólo se toma lo que cambió (el mapa y el pico): el cuerpo
queda píxel a píxel el del kit. Las de aterrizaje se llevan a la escala del kit.

Salen:
  arte/kit/personajes/tatarendy-posada-mapa.webp, tatarendy-vuelo-mapa.webp (3 cuadros), tatarendy-aterriza.webp
  y tatarendy-aterriza-mapa.webp (poses nuevas del kit)
  modulos/recursos-1g-m01/img/tata-k-*.webp (las tiras del juego) y las medidas que usa el juego (medidas.json)

Uso: python3 herramientas/bocas-258/tatarendy_1g_m01.py <carpeta con los PNG generados> [--ver <carpeta>]
"""
import json, pathlib, sys
import numpy as np
from PIL import Image
from scipy import ndimage

RAIZ = pathlib.Path(__file__).resolve().parent.parent.parent
K = RAIZ / 'arte/kit/personajes'
R = RAIZ / 'modulos/recursos-1g-m01/img'
GEN = pathlib.Path(sys.argv[1])
VER = pathlib.Path(sys.argv[sys.argv.index('--ver') + 1]) if '--ver' in sys.argv else None


def cuadros(f, n):
    im = Image.open(f).convert('RGBA'); w = im.width // n
    return [im.crop((i * w, 0, (i + 1) * w, im.height)) for i in range(n)]


def pre(a):   # premultiplicado, float
    a = np.asarray(a).astype(np.float32); a[:, :, :3] *= a[:, :, 3:] / 255; return a


def colocar(gen, sc, ox, oy, size):
    g = gen.resize((max(1, round(gen.width * sc)), max(1, round(gen.height * sc))), Image.LANCZOS)
    c = Image.new('RGBA', size, (0, 0, 0, 0)); c.paste(g, (ox, oy)); return c


def alinear(base, gen, mascara, sc0):
    """Escala y corrimiento que mejor calzan gen sobre base, mirando sólo donde mascara es True (lo que no cambió)."""
    Q = 4
    Bq = pre(base.reduce(Q)); mq = mascara[::Q, ::Q][:Bq.shape[0], :Bq.shape[1]]
    best = None
    for sc in np.linspace(sc0 * .93, sc0 * 1.05, 25):
        Gq = pre(gen.resize((max(1, round(gen.width * sc / Q)), max(1, round(gen.height * sc / Q))), Image.LANCZOS))
        h, w = Bq.shape[:2]
        for oy in range(-30, 31):
            for ox in range(-30, 31):
                C = np.zeros_like(Bq)
                ys0, xs0 = max(0, oy), max(0, ox); ys1, xs1 = min(h, oy + Gq.shape[0]), min(w, ox + Gq.shape[1])
                if ys1 <= ys0 or xs1 <= xs0: continue
                C[ys0:ys1, xs0:xs1] = Gq[ys0 - oy:ys1 - oy, xs0 - ox:xs1 - ox]
                d = float(np.abs(C - Bq).sum(2)[mq].mean())
                if best is None or d < best[0]: best = (d, sc, ox * Q, oy * Q)
    B = pre(base)
    def costo(sc, ox, oy):
        return float(np.abs(pre(colocar(gen, sc, ox, oy, base.size)) - B).sum(2)[mascara].mean())
    _, sc, ox, oy = best; best = (costo(sc, ox, oy), sc, ox, oy)
    for paso_sc, paso in ((0.003, 2), (0.001, 1)):
        for s2 in (sc - paso_sc * 2, sc - paso_sc, sc, sc + paso_sc, sc + paso_sc * 2):
            for x2 in range(ox - 3 * paso, ox + 3 * paso + 1, paso):
                for y2 in range(oy - 3 * paso, oy + 3 * paso + 1, paso):
                    dd = costo(s2, x2, y2)
                    if dd < best[0]: best = (dd, s2, x2, y2)
        d, sc, ox, oy = best
    return colocar(gen, sc, ox, oy, base.size), best


def capa_cambio(base, al, umbral=120, crecer=3):
    """Lo que el generado agrega o cambia respecto del dibujo del kit, como capa para poner encima."""
    D = np.abs(pre(al) - pre(base)).sum(2)
    D = ndimage.gaussian_filter(D, 1.2)
    m = D > umbral
    m = ndimage.binary_opening(m, iterations=2)
    lab, n = ndimage.label(ndimage.binary_dilation(m, iterations=6))
    if not n: raise SystemExit('no hay cambio')
    pesos = ndimage.sum(D * m, lab, range(1, n + 1)); k = int(np.argmax(pesos)) + 1
    zona = ndimage.binary_dilation((lab == k) & ndimage.binary_dilation(m, iterations=crecer), iterations=1)
    zona = ndimage.binary_fill_holes(zona)
    suave = ndimage.gaussian_filter(zona.astype(np.float32), 1.0)
    suave = np.clip(suave * 1.6 - .3, 0, 1)
    A = np.asarray(al).copy(); A[:, :, 3] = (A[:, :, 3] * suave).astype(np.uint8)
    ys, xs = np.where(zona)
    return Image.fromarray(A, 'RGBA'), (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)


def con_capa(base, capa, zona_base=None):
    """base con la capa encima. Donde la capa tapa, primero se borra lo de abajo (así el pico que cambió no deja restos)."""
    return Image.alpha_composite(base, capa)


def bbox(im):
    a = np.asarray(im)[:, :, 3]; ys, xs = np.where(a > 40); return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def centro(im):
    a = np.asarray(im)[:, :, 3] > 40; ys, xs = np.where(a); return float(xs.mean()), float(ys.mean())


def pies(im, filas=14):
    a = np.asarray(im)[:, :, 3] > 40; ys, xs = np.where(a); y1 = ys.max()
    xs2 = xs[ys > y1 - filas]; return (float(xs2.min()) + float(xs2.max())) / 2, int(y1) + 1


def exportar(im, salida, colores=128, escala=1):
    if escala != 1: im = im.resize((round(im.width * escala), round(im.height * escala)), Image.LANCZOS)
    q = im.quantize(colores, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).convert('RGBA')
    q.save(salida, 'WEBP', lossless=True, quality=100, method=6)
    print(f'  {salida.relative_to(RAIZ)}  {im.size}  {salida.stat().st_size} bytes')


def tira(cs):
    t = Image.new('RGBA', (cs[0].width * len(cs), cs[0].height), (0, 0, 0, 0))
    for i, c in enumerate(cs): t.paste(c, (i * c.width, 0))
    return t


# ---------- dibujos del kit ----------
posada = cuadros(K / 'tatarendy-posada.webp', 5)      # 560 × 420: quieta, quieta, parpadeo, ala arriba, alas abiertas
habla = cuadros(K / 'tatarendy-habla-tira.webp', 3)   # 560 × 420: pico cerrado, a medio abrir, abierto
vuelo = cuadros(K / 'tatarendy-vuelo.webp', 3)        # 620 × 600: tres cuadros de aleteo
CW, CH = posada[0].size

# ---------- posada con el mapa: el cuerpo del kit + lo que cambió ----------
g = Image.open(GEN / 'tata-posada-mapa.png').convert('RGBA')
yy, xx = np.mgrid[0:CH, 0:CW]
al, b = alinear(posada[0], g, (xx > 300) | (yy > 260), CW / g.width)
print('posada con mapa: dif %.2f esc %.4f en %d,%d' % b)
capa_pm, zona_pm = capa_cambio(posada[0], al)
posada_mapa = con_capa(posada[0], capa_pm)
print('  zona del mapa', zona_pm)

# ---------- vuelo con el mapa ----------
g = Image.open(GEN / 'tata-vuelo-mapa.png').convert('RGBA')
VW, VH = vuelo[0].size
yy, xx = np.mgrid[0:VH, 0:VW]
al, b = alinear(vuelo[0], g, xx > 210, VW / g.width)
print('vuelo con mapa: dif %.2f esc %.4f en %d,%d' % b)
capa_vm, zona_vm = capa_cambio(vuelo[0], al)
print('  zona del mapa', zona_vm)
# la cabeza se corre un poco entre los tres cuadros del aleteo: la capa del mapa sigue al pico
def corrimiento(a, b, caja, r=44):
    x0, y0, x1, y1 = caja; A = pre(a)[y0:y1, x0:x1]; B = pre(b); mejor = None
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if y0 + dy < 0 or x0 + dx < 0 or y1 + dy > B.shape[0] or x1 + dx > B.shape[1]: continue
            d = float(np.abs(B[y0 + dy:y1 + dy, x0 + dx:x1 + dx] - A).mean())
            if mejor is None or d < mejor[0]: mejor = (d, dx, dy)
    return mejor
CARA = (30, 225, 190, 330)   # pico y ojo en el primer cuadro
vuelo_mapa = [con_capa(vuelo[0], capa_vm)]
for i in (1, 2):
    d, dx, dy = corrimiento(vuelo[0], vuelo[i], CARA)
    print('  cabeza del cuadro %d: corrida %d,%d (dif %.2f)' % (i, dx, dy, d))
    c = Image.new('RGBA', vuelo[i].size, (0, 0, 0, 0)); c.paste(capa_vm, (dx, dy))
    vuelo_mapa.append(con_capa(vuelo[i], c))

# ---------- aterrizaje: a la escala del kit, con los pies donde pisa la posada ----------
ESC_AT = float(next((a.split('=')[1] for a in sys.argv if a.startswith('--esc-aterriza=')), CW / 1152))
at = Image.open(GEN / 'tata-aterriza.png').convert('RGBA')
atm = Image.open(GEN / 'tata-aterriza-mapa.png').convert('RGBA')
# el mapa del aterrizaje, como capa sobre la misma pose (así las dos son el mismo dibujo salvo el mapa)
# (las dos salen de la misma pose y ya coinciden píxel a píxel fuera del mapa)
capa_am, zona_am = capa_cambio(at, atm)
print('aterriza con mapa: zona', zona_am)
atm = con_capa(at, capa_am)
def a_kit(im):
    x0, y0, x1, y1 = bbox(at)
    c = im.crop((x0 - 8, y0 - 8, x1 + 8, y1 + 8))
    return c.resize((round(c.width * ESC_AT), round(c.height * ESC_AT)), Image.LANCZOS)
aterriza, aterriza_mapa = a_kit(at), a_kit(atm)
print('aterriza en px del kit:', aterriza.size, 'posada mide', bbox(posada[0]))

# ---------- poses nuevas del kit ----------
print('kit:')
exportar(posada_mapa, K / 'tatarendy-posada-mapa.webp')
exportar(tira(vuelo_mapa), K / 'tatarendy-vuelo-mapa.webp')
exportar(aterriza, K / 'tatarendy-aterriza.webp')
exportar(aterriza_mapa, K / 'tatarendy-aterriza-mapa.webp')

# ---------- tiras del juego ----------
# Celda posada: recorte común de la celda del kit (560 × 420) donde entran la posada, el mapa y el ala que saluda.
alas_mapa = [con_capa(posada[i], capa_pm) for i in (3, 4)]
todo = [posada[0], posada[3], posada[4], posada_mapa]
x0 = min(bbox(c)[0] for c in todo) - 4; x1 = max(bbox(c)[2] for c in todo) + 4; y0 = min(bbox(c)[1] for c in todo) - 4
x0, x1 = max(0, x0), min(CW, x1)
px, py = pies(posada[0])
# los pies quedan en el centro de la celda (el personaje se ancla abajo y al centro)
medio = max(px - x0, x1 - px); x0, x1 = round(px - medio), round(px + medio)
PW, PH = x1 - x0, CH - y0
def celda_p(c):
    o = Image.new('RGBA', (PW, PH), (0, 0, 0, 0)); o.paste(c, (-x0, -y0)); return o
print('juego: celda posada %d × %d (recorte desde %d,%d); el ave mide %d de alto' % (PW, PH, x0, y0, bbox(posada[0])[3] - bbox(posada[0])[1]))
exportar(tira([celda_p(posada[0]), celda_p(posada[2])]), R / 'tata-k-parada.webp')          # quieta y parpadeo
exportar(tira([celda_p(h) for h in habla]), R / 'tata-k-habla.webp')                        # pico: cerrado, medio, abierto
exportar(tira([celda_p(posada[3]), celda_p(posada[4])]), R / 'tata-k-saluda.webp')          # ala arriba y alas abiertas
exportar(celda_p(posada_mapa), R / 'tata-k-mapa.webp')
# cara para el cartel de quien habla
cx, cy = 150, 60
exportar(posada[0].crop((cx, cy, cx + 210, cy + 210)).resize((160, 160), Image.LANCZOS), R / 'tata-k-cara.webp', 64)

# Celda de vuelo: recorte común de los tres cuadros (con y sin mapa)
bs = [bbox(v) for v in vuelo + vuelo_mapa]
fx0 = max(0, min(b[0] for b in bs) - 4); fy0 = max(0, min(b[1] for b in bs) - 4); fx1 = min(VW, max(b[2] for b in bs) + 4); fy1 = min(VH, max(b[3] for b in bs) + 4)
def celda_v(c): return c.crop((fx0, fy0, fx1, fy1))
# en vuelo también habla: la tira del kit trae los mismos tres cuadros con el pico abierto (celda 558 × 487, recorte de la de 620 × 600)
vh = cuadros(K / 'tatarendy-vuelo-habla-tira.webp', 6)
A = pre(vh[0]); B = pre(vuelo[0]); mejor = None
for oy in range(0, VH - vh[0].height + 1):
    for ox in range(0, VW - vh[0].width + 1):
        d = float(np.abs(B[oy:oy + vh[0].height:4, ox:ox + vh[0].width:4] - A[::4, ::4]).mean())
        if mejor is None or d < mejor[0]: mejor = (d, ox, oy)
print('  la tira de vuelo que habla está en %d,%d de la celda de vuelo (dif %.2f)' % (mejor[1], mejor[2], mejor[0]))
def en_celda(c):
    o = Image.new('RGBA', (VW, VH), (0, 0, 0, 0)); o.paste(c, (mejor[1], mejor[2])); return o
exportar(tira([celda_v(v) for v in vuelo] + [celda_v(en_celda(c)) for c in vh[3:]]), R / 'tata-k-vuela.webp')   # 3 con el pico cerrado + 3 con el pico abierto
exportar(tira([celda_v(v) for v in vuelo_mapa]), R / 'tata-k-vmapa.webp')
# centro del ave en el vuelo: el del cuerpo (sin el ala, que sube y baja): el cuadro del medio, de alas plegadas
b0 = centro(celda_v(vuelo[1]))

# Celda de llegada: el aterrizaje baja en 7 cuadros y se apoya; después abre las alas y queda posada (10 cuadros en 1,4 s).
BAJA = [150, 118, 88, 61, 38, 18, 0]; GIRA = [-9, -8, -6, -5, -3, -1, 0]; CORRE = [34, 27, 20, 14, 8, 3, 0]
ax, ay = pies(aterriza)
acx, acy = centro(aterriza)
MX = 70; LW = CW + MX * 2; LH = CH + max(BAJA) + 40; OY = LH - CH   # la celda del kit queda abajo, con margen a los lados
def llegada(pose, alas, final):
    cs = []
    for dy, g, dx in zip(BAJA, GIRA, CORRE):
        p = pose.rotate(g, resample=Image.BICUBIC, center=(acx, acy)) if g else pose
        o = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
        o.alpha_composite(p, (round(MX + px - ax + dx), round(OY + py - ay - dy)))
        cs.append(o)
    for c in (alas, alas, final):
        o = Image.new('RGBA', (LW, LH), (0, 0, 0, 0)); o.paste(c, (MX, OY)); cs.append(o)
    # recorte común
    bs = [bbox(c) for c in cs]
    return cs, (max(0, min(b[0] for b in bs) - 4), max(0, min(b[1] for b in bs) - 4), min(LW, max(b[2] for b in bs) + 4), LH)
ESC_LL = .7   # la llegada dura 1,4 s y se ve a menos de 200 px de alto: va al 70 %
cs1, r1 = llegada(aterriza, posada[4], posada[0])
cs2, r2 = llegada(aterriza_mapa, alas_mapa[1], posada_mapa)
r = (min(r1[0], r2[0]), min(r1[1], r2[1]), max(r1[2], r2[2]), LH)
exportar(tira([c.crop(r) for c in cs1]), R / 'tata-k-posa.webp', 64, ESC_LL)
exportar(tira([c.crop(r) for c in cs2]), R / 'tata-k-posa-mapa.webp', 64, ESC_LL)
p0 = centro(cs1[0].crop(r))
medidas = {
    'parada': [PW, PH],
    'vuelo': {'c': [fx1 - fx0, fy1 - fy0], 'b0': [round(b0[0], 1), round(b0[1], 1)]},
    'posa': {'c': [r[2] - r[0], r[3] - r[1]], 'p0': [round(p0[0], 1), round(p0[1], 1)],
             'patas': round(MX + px - r[0], 1), 'pies': r[3] - r[1], 'alto': PH, 'n': len(cs1)},
    'ave': bbox(posada[0])[3] - bbox(posada[0])[1],
}
(pathlib.Path(__file__).parent / 'medidas.json').write_text(json.dumps(medidas, indent=1) + '\n')
print(json.dumps(medidas))

if VER:
    VER.mkdir(parents=True, exist_ok=True)
    def hoja(cs, nombre, fondo=(200, 215, 200)):
        t = tira(cs); o = Image.new('RGB', t.size, fondo); o.paste(t, (0, 0), t); o.save(VER / nombre)
    hoja([posada[0], posada_mapa] + alas_mapa, 'posada.png')
    hoja(vuelo + vuelo_mapa, 'vuelo.png')
    hoja([c.crop(r) for c in cs1], 'posa.png'); hoja([c.crop(r) for c in cs2], 'posa-mapa.png')
