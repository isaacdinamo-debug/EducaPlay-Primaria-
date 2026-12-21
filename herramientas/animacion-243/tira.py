# Item 243: arma la tira de boca de un personaje. De cada pose generada toma sólo la zona de la boca (alineada con el dibujo
# del kit y pegada con borde suave); el resto del cuadro es el dibujo del kit píxel a píxel.
#   python3 tira.py <base> <salida.png> <pose1.png> [pose2.png…] [--zona cx,cy,rx,ry] [--ver]
# Sin --zona busca sola la mancha de mayor diferencia entre la última pose (la más abierta) y la base.
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, __import__('os').path.dirname(__file__))
from alinear import alinear
from scipy import ndimage
def zona_auto(B, P):
    D = np.abs(P.astype(int) - B.astype(int)).sum(2).astype(float)
    D = ndimage.gaussian_filter(D, 1.5)
    m = D > 190
    m = ndimage.binary_dilation(m, iterations=2)
    lab, n = ndimage.label(m)
    if not n: return None
    pesos = ndimage.sum(D, lab, range(1, n + 1))
    k = int(np.argmax(pesos)) + 1
    ys, xs = np.where(lab == k)
    return tuple(int(v) for v in ((xs.min() + xs.max()) // 2, (ys.min() + ys.max()) // 2, (xs.max() - xs.min()) // 2 + 6, (ys.max() - ys.min()) // 2 + 6))
def parche(base, pose, z, blur=4):
    cx, cy, rx, ry = z
    m = Image.new('L', base.size, 0); ImageDraw.Draw(m).ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(blur))
    B = np.array(base).astype(float); P = np.array(pose).astype(float); M = np.array(m)[:, :, None] / 255.
    Bp = B.copy(); Bp[:, :, :3] *= B[:, :, 3:] / 255; Pp = P.copy(); Pp[:, :, :3] *= P[:, :, 3:] / 255
    O = Bp * (1 - M) + Pp * M
    a = O[:, :, 3:]; rgb = np.where(a > 0, O[:, :, :3] * 255 / np.maximum(a, 1e-6), 0)
    return Image.fromarray(np.dstack([rgb, a]).clip(0, 255).astype(np.uint8), 'RGBA')
if __name__ == '__main__':
    args = sys.argv[1:]; zona = None
    if '--zona' in args: i = args.index('--zona'); zona = tuple(map(int, args[i + 1].split(','))); del args[i:i + 2]
    base = Image.open(args[0]).convert('RGBA'); out = args[1]; poses = args[2:]
    al = []
    for p in poses:
        c, b = alinear(base, Image.open(p).convert('RGBA')); al.append(c); print(p, 'dif %.2f esc %.4f off %d,%d' % b)
    if not zona: zona = zona_auto(np.array(base), np.array(al[-1]))
    print('zona', zona)
    cuadros = [base] + [parche(base, a, zona) for a in al]
    t = Image.new('RGBA', (base.width * len(cuadros), base.height), (0, 0, 0, 0))
    for i, c in enumerate(cuadros): t.paste(c, (i * base.width, 0))
    t.save(out)
