# Loop de diseño, vuelta 5 (1.º M1). Dos recortes propios del juego, sin tocar el kit:
#   ap-tronco.webp    copia del tronco del kit para la apertura: sin los restos blancos del recorte, con el borde suave y el contorno cerrado
#   arbol-ceibo.webp  los cuatro claros de la copa, que eran color crema y se veían blancos detrás de los nidos, pasan al verde de la sombra
# Uso (una sola vez, sobre el arbol-ceibo.webp de 43104df): python3 herramientas/loop-diseno-261/recortes_1g_m01.py
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, os
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
IMG = os.path.join(RAIZ, 'modulos/recursos-1g-m01/img/')
TINTA = (66, 34, 16)

a = np.array(Image.open(os.path.join(RAIZ, 'arte/kit/apoyos/tronco.webp')).convert('RGBA')).astype(float)
H, W = a.shape[:2]
blancos = (a[..., :3].min(-1) > 150) & (np.arange(H)[:, None] > 150)
a[blancos] = 0
a[..., :3] *= a[..., 3:] / 255
g = np.stack([np.array(Image.fromarray(a[..., i].astype('float32')).resize((W * 3, H * 3), Image.BICUBIC)) for i in range(4)], -1)
alfa = np.array(Image.fromarray(np.clip(g[..., 3], 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(2.6))).astype(float)
rgb = np.where(g[..., 3:] > 20, g[..., :3] * 255 / np.maximum(g[..., 3:], 1), 0)
rgb[g[..., 3] <= 120] = TINTA
t = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip((alfa - 118) * 5.5, 0, 255)]).astype('uint8')).resize((760, 400), Image.LANCZOS)
S = 4; L = Image.new('RGBA', (760 * S, 400 * S), TINTA + (0,)); d = ImageDraw.Draw(L)
arco = [(36, 380), (48, 386), (68, 389), (90, 389), (108, 386), (119, 380)]
d.line([(x * S, y * S) for x, y in arco], fill=TINTA + (255,), width=8 * S, joint='curve')
for x, y in (arco[0], arco[-1]): d.ellipse([(x - 4) * S, (y - 4) * S, (x + 4) * S, (y + 4) * S], fill=TINTA + (255,))
t.alpha_composite(L.resize((760, 400), Image.LANCZOS))
t.save(IMG + 'ap-tronco.webp', quality=82, method=6)

n = np.array(Image.open(IMG + 'arbol-ceibo.webp').convert('RGBA')).astype(float)
crema = np.abs(n[..., :3] - np.array([245, 226, 200])).max(-1) < 22
if crema.sum() > 5000:
    cerca = np.array(Image.fromarray((crema * 255).astype('uint8')).filter(ImageFilter.MaxFilter(7))) > 0
    k = (np.clip((n[..., 0] - 70) / 175, 0, 1) * (cerca & (n[..., 2] > 50)))[..., None]
    n[..., :3] = n[..., :3] * (1 - k) + np.array([62, 92, 42]) * k
    Image.fromarray(n.astype('uint8')).save(IMG + 'arbol-ceibo.webp', quality=84, method=6)
