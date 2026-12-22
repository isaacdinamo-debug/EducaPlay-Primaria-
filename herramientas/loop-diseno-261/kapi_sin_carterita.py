"""Item 275 · 1.º M1: recorte de Kapi sin la carterita puesta, para mientras la bolsa grande está abierta (P4-04 y P5-02).
Edición local del mismo dibujo (kapi-anima.webp y kapi-celebra.webp): se rellena la correa y el bolso con el naranja de alrededor
y se continúa el contorno del cuerpo con el mismo trazo. Cara, color y pose no cambian. Sale sólo el rectángulo que cambia, en un lienzo
del mismo tamaño que el original, así las dos capas coinciden al píxel.
Uso: python3 herramientas/loop-diseno-261/kapi_sin_carterita.py   (coordenadas: zoom ×6 desde «o»)"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = os.path.join(os.path.dirname(__file__), '..', '..', 'modulos', 'recursos-1g-m01', 'img')
S = 8
P = {
 'anima': dict(o=(35, 205), r=(30, 194, 282, 420),
  correa=[(540, 715), (800, 550), (1000, 385), (1150, 235), (1290, 85)], ancho=158,
  bolso=[(258, 560), (300, 512), (338, 488), (345, 575), (560, 640), (640, 740), (625, 900), (590, 1120), (520, 1200), (360, 1200), (180, 1165), (40, 1080), (50, 850), (190, 570)],
  cuerpo=[(338, 470), (324, 560), (313, 680), (311, 800), (328, 920), (372, 1030), (430, 1110)], pierna=[(430, 1108), (439, 1155), (449, 1212)],
  cabeza=[(1392, 14), (1358, 42), (1322, 66), (1262, 92), (1200, 112), (1140, 128)], hombro=[(1326, 66), (1352, 92), (1380, 128)]),
 'celebra': dict(o=(15, 195), r=(16, 183, 290, 402),
  correa=[(600, 690), (820, 585), (1050, 455), (1250, 290), (1420, 95)], ancho=158,
  bolso=[(330, 495), (440, 505), (640, 600), (670, 720), (640, 880), (580, 1070), (470, 1115), (350, 1108), (60, 960), (80, 800), (130, 690)],
  cuerpo=[(425, 452), (402, 535), (370, 670), (352, 800), (356, 920), (392, 1072)], pierna=[(388, 1062), (360, 1106), (337, 1158)],
  cabeza=[(1562, 8), (1526, 36), (1488, 62), (1440, 88), (1360, 122), (1275, 155)], hombro=None),
}

def curva(p, n=24):
    p = [np.array(q, float) for q in p]; p = [2*p[0]-p[1]] + p + [2*p[-1]-p[-2]]; out = []
    for i in range(1, len(p)-2):
        for t in np.linspace(0, 1, n, endpoint=False):
            a, b, c, d = p[i-1:i+3]
            out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return out + [p[-2]]

for nombre, c in P.items():
    im = Image.open(os.path.join(R, f'kapi-{nombre}.webp')).convert('RGBA'); W, H = im.size
    a = np.asarray(im).astype(float); rgb, alfa = a[..., :3], a[..., 3]/255
    x = lambda q: ((q[0]/6+c['o'][0])*S, (q[1]/6+c['o'][1])*S)
    def capa(f):
        m = Image.new('L', (W*S, H*S)); f(ImageDraw.Draw(m)); return np.asarray(m.resize((W, H), Image.BOX)).astype(float)/255
    def trazo(d, pts, w0, w1=None, p=1):
        q = curva(pts); w1 = w0 if w1 is None else w1
        for i, k in enumerate(q):
            r = (w0+(w1-w0)*(i/(len(q)-1))**p)/6*S/2; X, Y = x(k); d.ellipse((X-r, Y-r, X+r, Y+r), fill=255)
    borrar = capa(lambda d: (trazo(d, c['correa'], c['ancho']), d.polygon([x(q) for q in c['bolso']], fill=255)))
    borrar = np.asarray(Image.fromarray((borrar*255).astype('uint8')).filter(ImageFilter.MaxFilter(3))).astype(float)/255 > .02
    # relleno: promedio del naranja limpio que hay alrededor, de cerca a lejos
    limpio = (np.abs(rgb-np.array([227, 140, 74])).max(-1) < 12) & (alfa > .99) & ~borrar
    relleno = np.zeros_like(rgb); peso = np.zeros((H, W, 1))
    for s in (6, 14, 32, 70):
        t = np.arange(-3*s, 3*s+1); q = np.exp(-t*t/2/s/s); q /= q.sum(); b = 3*s
        c1 = lambda v: np.convolve(np.pad(v, b), q, 'valid')
        g = lambda z: np.apply_along_axis(c1, 1, np.apply_along_axis(c1, 0, z))
        w = g(limpio.astype(float))[..., None]; col = np.stack([g(rgb[..., i]*limpio) for i in range(3)], -1)/np.maximum(w, 1e-6)
        k = np.clip(w*8, 0, 1)*(1-peso); relleno += col*k; peso += k
    relleno /= np.maximum(peso, 1e-6)
    # contorno nuevo; a la izquierda del cuerpo, transparente
    cu = curva(c['cuerpo'])+curva(c['pierna'])
    adentro = capa(lambda d: d.polygon([x(q) for q in cu]+[x((1500, cu[-1][1])), x((1500, cu[0][1]-60)), x((cu[0][0]+20, cu[0][1]-60))], fill=255))
    linea = capa(lambda d: (trazo(d, c['cuerpo'], 20), trazo(d, c['pierna'], 20), trazo(d, c['cabeza'], 21, 4, 2.2), c['hombro'] and trazo(d, c['hombro'], 19)))
    y = np.arange(H)[:, None]; y0, y1 = [int(q[1]/6+c['o'][1]) for q in (cu[0], cu[-1])]
    lado = (y >= y0) & (y <= y1) & (np.arange(W)[None] < 200)
    tinta = np.array([58, 18, 6.])
    n = np.where(borrar[..., None], relleno, rgb); al = alfa.copy()
    zona = borrar & lado; al = np.where(zona, np.maximum(adentro, linea), al)
    fuera = borrar & ~lado & (np.arange(W)[None] < 200) & ((y < y0) | (y > y1)); al = np.where(fuera & (adentro < .5) & (np.arange(W)[None] < cu[0][0]/6+c['o'][0]-2) & (y < y0), 0, al)
    l = linea[..., None]; n = n*(1-l)+tinta*l; al = np.maximum(al, linea)
    out = np.dstack([n, al*255]).round().clip(0, 255).astype('uint8')
    caja = c['r']; sin = Image.fromarray(out)
    sin.save(f'/tmp/i275/sin-{nombre}.png')
    f = os.path.join(R, f'kapi-{nombre}-sin.webp'); lienzo = Image.new('RGBA', (W, H)); lienzo.paste(sin.crop(caja), caja[:2]); lienzo.save(f, quality=86, alpha_quality=95, method=6)
    dif = (np.abs(out.astype(int)-np.asarray(im).astype(int)).max(-1) > 2) & ((al > 0) | (alfa > 0)); ys, xs = np.nonzero(dif)
    print(nombre, (W, H), 'recorte', caja, 'cambia', (xs.min(), ys.min(), xs.max(), ys.max()), os.path.getsize(f), 'bytes')
