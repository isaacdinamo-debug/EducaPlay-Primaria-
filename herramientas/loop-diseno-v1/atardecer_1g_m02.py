#!/usr/bin/env python3
"""Loop de diseño, vuelta 1 · propuesta P01 (aprobada por Isaac el 21/12/2026 y vuelta atrás el mismo día: manda el texto de
los docentes, «Una mañana…», y la apertura de 1.º M2 quedó con luz de mañana). EN USO: «--manana», que exporta las capas
con su luz original, sólo más livianas. Sin «--manana» hace lo que se probó: la apertura con la luz de
atardecer de Sol del palmar. Vuelve a exportar las capas pintadas de la apertura desde los mismos originales del item 256
(mismos recortes y tamaños: no cambia ningún lugar del mundo) con la luz cambiada: el verde recibe luz cálida, lo lejano
se va al coral del horizonte y lo que era celeste (charco, río y cielo de la vista desde el aire) toma los colores del
cielo y del agua de js/escenario-camalotal.js (paleta C).
  python3 herramientas/loop-diseno-v1/atardecer_1g_m02.py [carpeta de originales] [--manana] [--ver carpeta]
Con --ver no toca el juego: deja las capas en esa carpeta para mirarlas.
Peso: para no sumar kilos al juego (P02 y P03 traen láminas nuevas), las capas salen con calidad 48-52 y la de lejos y la
vista desde el aire un poco más chicas (1300 y 1440 px; el juego las ubica por tamaño en el mundo, no por píxeles)."""
import sys, pathlib, importlib.util
import numpy as np
from PIL import Image
from scipy import ndimage

AQUI = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('exportar', AQUI.parent / 'aperturas-256' / 'exportar.py'); X = importlib.util.module_from_spec(spec)
_argv = sys.argv; sys.argv = [_argv[0]] + [a for a in _argv[1:2] if not a.startswith('--')]; spec.loader.exec_module(X); sys.argv = _argv
VER = pathlib.Path(sys.argv[sys.argv.index('--ver') + 1]) if '--ver' in sys.argv else None
if VER: X.RAIZ = VER

hexa = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
CIELO = [(0, hexa('#a178ae')), (.62, hexa('#fc8d70')), (1, hexa('#ffcf68'))]            # paleta C: cielo
AGUA = [(0, hexa('#ffd27a')), (.3, hexa('#eca57a')), (.62, hexa('#7fa79a')), (1, hexa('#3f8f97'))]  # paleta C: agua, del horizonte a la orilla
CORAL = hexa('#e58a66')        # lo lejano (paleta C: lejos #da7960, aclarado)
LUZ = np.array([1.07, .985, .80])   # la luz baja y cálida sobre el verde

def rampa(paradas, t):
    t = np.clip(t, 0, 1); out = np.zeros(t.shape + (3,))
    for (a, ca), (b, cb) in zip(paradas, paradas[1:]):
        m = (t >= a) & (t <= b); u = ((t - a) / (b - a))[..., None]
        out = np.where(m[..., None], ca * (1 - u) + cb * u, out)
    return out

def hsv(a):
    mx = a.max(-1); mn = a.min(-1); d = mx - mn + 1e-6
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, d / (mx + 1e-6), mx / 255

def atardecer(bruma=0, horizonte=None, cielo_hasta=None, agua=(0, 1)):
    """bruma: cuánto se va al coral (0 a 1; con «horizonte», sólo cerca de esa fila y arriba). cielo_hasta: fila hasta la
    que lo celeste o blanco unido al borde de arriba es cielo. agua=(fila del horizonte, fila de la orilla), en fracción."""
    def f(im):
        a = np.array(im).astype(float); rgb = a[..., :3]; H, W = rgb.shape[:2]
        h, s, v = hsv(rgb); y = (np.arange(H) / (H - 1))[:, None] * np.ones((1, W))
        azul = np.clip((s - .10) / .12, 0, 1) * np.clip((h - 165) / 18, 0, 1) * np.clip((262 - h) / 18, 0, 1)   # celeste: agua o cielo
        # 1) el verde y la tierra reciben luz cálida, con un poco más de color
        cal = rgb * LUZ; gris = cal.mean(-1, keepdims=True); cal = np.clip(gris + (cal - gris) * 1.12, 0, 255)
        # 2) lo lejano se va al coral del horizonte
        if bruma:
            k = bruma * (np.ones_like(y) if horizonte is None else np.clip(1 - np.abs(y - horizonte) / .22, 0, 1) ** 1.2 * (y < horizonte + .22))
            claro = np.clip(v * 1.15, 0, 1)[..., None]
            cal = cal * (1 - k[..., None]) + (CORAL * (.55 + .5 * claro)) * k[..., None]
        out = cal
        # 3) el agua refleja el cielo: del dorado del horizonte al verde azulado de la orilla, con sus rayas y bordes
        ta = (y - agua[0]) / max(1e-6, agua[1] - agua[0]); ref = np.median(v[azul > .6]) if (azul > .6).any() else .7
        ag = np.clip(rampa(AGUA, ta) * (v / ref)[..., None] ** .9, 0, 255)
        m = azul.copy()
        # 4) el cielo de la vista desde el aire
        if cielo_hasta:
            claro = ((azul > .3) | ((s < .16) & (v > .78))) & (y < cielo_hasta)
            et, n = ndimage.label(claro); arriba = np.unique(et[0]); es = np.isin(et, arriba[arriba > 0])
            es = ndimage.gaussian_filter(es.astype(float), 1.2)
            nube = np.clip((v - .86) / .1, 0, 1) * np.clip((.2 - s) / .12, 0, 1)
            ci = rampa(CIELO, y / cielo_hasta); ci = ci * (1 - nube[..., None] * .75) + hexa('#fff0b2') * nube[..., None] * .75
            ci = ci * np.clip(.45 + .55 * v / .93, 0, 1.05)[..., None]
            out = out * (1 - es[..., None]) + ci * es[..., None]; m = m * (1 - es)
        m = ndimage.gaussian_filter(m, .8)[..., None]
        out = out * (1 - m) + ag * m
        a[..., :3] = np.clip(out, 0, 255); return Image.fromarray(a.astype('uint8'))
    return f

def junto(*fs):
    def f(im):
        for g in fs: im = g(im)
        return im
    return f

SUELO2 = tuple(int(round(c)) for c in np.array(atardecer()(Image.new('RGBA', (2, 2), X.SUELO + (255,))))[0, 0, :3])

if __name__ == '__main__':
    if '--manana' in sys.argv: atardecer = lambda **k: (lambda im: im)   # la luz original de las capas
    M2 = 'modulos/recursos-1g-m02/img/'
    print('suelo:', '#%02x%02x%02x' % (X.SUELO if '--manana' in sys.argv else SUELO2))
    X.capa('m2-lejos', M2 + 'ap-lejos.webp', 1300, 50, retoque=atardecer(bruma=.42))
    X.capa('m2-orilla', M2 + 'ap-orilla.webp', 2000, 52, retoque=junto(X.fundir_abajo(X.SUELO), atardecer(agua=(-.6, 1.15))))
    X.capa('timbo-tronco', M2 + 'ap-timbo.webp', 900, 50, retoque=atardecer())
    X.capa('timbo-copa', M2 + 'ap-timbo-copa.webp', 1000, 50, retoque=atardecer())
    X.capa('aerea', M2 + 'ap-aerea.webp', 1440, 48, retoque=atardecer(bruma=.5, horizonte=.14, cielo_hasta=.16, agua=(.13, .8)))
    limpiar0 = X.limpiar; X.limpiar = lambda im: atardecer()(limpiar0(im))   # los recortes sueltos (camalote, junco, paja), con la misma luz
    X.piezas('camalotes', [(M2 + 'ap-camalote.webp', 150), (None, 0), (None, 0), (None, 0), (M2 + 'ap-junco.webp', 190), (M2 + 'ap-paja.webp', 150)], 0)
