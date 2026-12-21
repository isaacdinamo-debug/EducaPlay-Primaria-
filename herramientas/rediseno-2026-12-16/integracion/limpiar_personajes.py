# Limpieza técnica de los personajes del kit (item 207, integración). No redibuja: saca bases horneadas,
# limpia el alfa y deja el pie del personaje en el borde inferior del archivo.
#   python3 herramientas/rediseno-2026-12-16/integracion/limpiar_personajes.py [nombre ...]
# Lee los originales desde git (commit ae32c89) para poder repetirse sin acumular cambios.
import io, subprocess, sys, json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

RAIZ = Path(__file__).resolve().parents[3]
ORIGEN = 'ae32c89'
AGUA_LUZ = (128, 224, 246)     # brillo del agua del fondo (franjas *-agua con el velo del paisaje)

# modo: suelo = base de pasto o charco que se saca; agua = ondas recoloreadas al agua del fondo; nada = solo alfa
# banda: desde qué fracción del alto empieza la base; keep_x: franja horizontal que se respeta (rana)
CONF = {
  'alguacil':      dict(modo='nada'),            # la libélula se apoya en su junco: es su percha
  'carpincho':     dict(modo='suelo', banda=.62),
  'carpincho-a':   dict(modo='suelo', banda=.62),
  'carpincho-b':   dict(modo='suelo', banda=.60),
  'carpincho-c':   dict(modo='suelo', banda=.60),
  'ita-asoma':     dict(modo='agua'),
  'ita-kapi':      dict(modo='agua'),
  'ita-nada':      dict(modo='agua'),
  'jasy-perfil':   dict(modo='suelo', banda=.66),
  'kapi-corre':    dict(modo='suelo', banda=.80),
  'kapi-espaldas': dict(modo='suelo', banda=.82),
  'kapi-habla':    dict(modo='suelo', banda=.82),
  'kapi-mira':     dict(modo='suelo', banda=.82),
  'kapi-sentado':  dict(modo='suelo', banda=.80),
  'kapi-sorpresa': dict(modo='suelo', banda=.82),
  'mariposa':      dict(modo='nada'),            # la hoja es su percha
  'moroti':        dict(modo='suelo', banda=.60),
  'pata':          dict(modo='agua'),
  'patito':        dict(modo='agua'),
  'patitos':       dict(modo='agua'),
  'pez':           dict(modo='agua'),
  'rana':          dict(modo='suelo', banda=.80, verde_propio=True),
  'tero':          dict(modo='suelo', banda=.80),
  'yvytu-colgada': dict(modo='nada'),
  'yvytu-saluda':  dict(modo='nada'),
  'yvytu-trepa':   dict(modo='nada'),
  # apoyos: el embalsado y el tronco quedan sin ondas; la escena dibuja el borde de agua en su color
  'apoyos/embalsado': dict(modo='cuerpo'),
  'apoyos/tronco':    dict(modo='cuerpo'),
  'apoyos/orilla':    dict(modo='nada'),
  'apoyos/rama':      dict(modo='nada'),
}

def hsv(px):
    a = px[..., :3] / 255.0
    mx, mn = a.max(2), a.min(2); d = mx - mn + 1e-9
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = np.where(mx > 0, (mx - mn) / (mx + 1e-9), 0)
    return h, s, mx

def original(rel):
    datos = subprocess.run(['git', 'show', f'{ORIGEN}:{rel}'], cwd=RAIZ, capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(datos)).convert('RGBA')

def sacar_base(px, banda, verde_propio=False):
    H, W = px.shape[:2]
    h, s, v = hsv(px.astype(float)); a = px[..., 3]
    pasto = (h > 38) & (h < 110) & (s > .28)
    agua = (h > 150) & (h < 205) & (s > .22)
    lila = (h > 240) & (h < 345) & (s > .05) & (v > .55)       # línea de agua lila de algunos charcos
    oscuro = (v < .42) & (h > 38) & (h < 110) & (s > .3)       # contorno del pasto
    base = (a > 0) & (pasto | agua | lila | oscuro)
    base[:int(H * banda)] = False
    if verde_propio:
        # la rana es verde como el pasto: solo se saca lo que queda fuera del ancho de su cuerpo
        fila = int(H * banda) - 4
        xs = np.where(a[fila] > 128)[0]
        if len(xs): base[:, xs.min() + 6: xs.max() - 6] = False
    lab, n = nd.label(base)
    if n:
        toca = set(np.unique(lab[int(H * (banda + (1 - banda) * .55)):])) - {0}
        base = np.isin(lab, list(toca))
    px = px.copy(); px[base, 3] = 0
    # restos que quedan sueltos (matas laterales, contornos del charco): solo sigue lo unido al cuerpo
    lab, n = nd.label(px[..., 3] > 40)
    if n > 1:
        tam = nd.sum(np.ones(lab.shape), lab, range(1, n + 1)); grande = tam.max()
        fuera = [i + 1 for i, t in enumerate(tam) if t < grande * .03]
        px[np.isin(lab, fuera), 3] = 0
        px[(px[..., 3] <= 40) & ~nd.binary_dilation(px[..., 3] > 40, iterations=2), 3] = 0
    return px

def recolorear_agua(px, hmin=150):
    h, s, v = hsv(px.astype(float)); a = px[..., 3]
    agua = (a > 0) & (((h > hmin) & (h < 205) & (s > .22)) | ((h > 255) & (h < 330) & (s > .08) & (v > .6) & (s < .45)))
    px = px.copy()
    # conserva la forma de la onda de Isaac, en el color del brillo del agua del fondo y algo translúcida
    px[agua, 0], px[agua, 1], px[agua, 2] = AGUA_LUZ
    px[agua, 3] = (px[agua, 3].astype(float) * .85).astype(np.uint8)
    return px

def solo_cuerpo(px):
    # embalsado y tronco: queda el cuerpo (pasto o madera con su contorno); las ondas las dibuja la escena
    h, s, v = hsv(px.astype(float)); a = px[..., 3]
    claro = (a > 128) & (v > .45) & (((h > 45) & (h < 105) & (s > .35)) | ((h < 40) & (s > .3)))
    cuerpo = nd.binary_fill_holes(nd.binary_closing(nd.binary_dilation(claro, iterations=4), iterations=3))
    lab, n = nd.label(cuerpo)
    if n > 1:
        tam = nd.sum(np.ones(lab.shape), lab, range(1, n + 1)); cuerpo = lab == (int(np.argmax(tam)) + 1)
    px = px.copy(); px[~cuerpo, 3] = 0
    return px

def disco_a_suelo(px, banda):
    # el disco de arena de los vecinos no se puede sacar sin abrir agujeros en las patas (el dibujo es chico):
    # pasa al verde del pastizal del fondo, con la misma luz, y deja de leerse como arena
    H = px.shape[0]; a = px[..., 3]
    ys = np.where(a.max(1) > 200)[0]; abajo = ys.max()
    muestra = px[abajo - 4:abajo + 1][a[abajo - 4:abajo + 1] > 200][:, :3].astype(float)
    ref = np.median(muestra, 0)
    rgb = px[..., :3].astype(float)
    d = np.sqrt(((rgb - ref) ** 2).sum(2))
    h, s, v = hsv(rgb)
    arena = (a > 0) & ((d < 40) | ((h > 18) & (h < 55) & (s < .55) & (v < .62) & (d < 110)))
    arena[:int(H * banda)] = False
    m = nd.gaussian_filter(arena.astype(float), .8)[..., None]
    verde = np.array([150, 178, 102], float)
    lum = rgb.mean(2, keepdims=True); tinte = verde / verde.mean() * lum
    px = px.copy(); px[..., :3] = (rgb * (1 - m) + tinte * m).clip(0, 255).astype(np.uint8)
    return px

def limpiar_alfa(px):
    px = px.copy(); a = px[..., 3].astype(float)
    a[a < 28] = 0
    # islas sueltas (restos de fondo, manchas)
    lab, n = nd.label(a > 0)
    if n > 1:
        tam = nd.sum(np.ones_like(a), lab, range(1, n + 1)); grande = tam.max()
        chicas = [i + 1 for i, t in enumerate(tam) if t < max(30, grande * .004)]
        a[np.isin(lab, chicas)] = 0
    # defringe: el color de cada borde semitransparente pasa a ser el del píxel opaco más cercano
    op = a >= 250
    if op.any():
        _, (iy, ix) = nd.distance_transform_edt(~op, return_indices=True)
        semi = (a > 0) & ~op
        for c in range(3):
            canal = px[..., c]; canal[semi] = canal[iy[semi], ix[semi]]
    # erosión suave del borde: medio píxel hacia adentro
    mn = nd.minimum_filter(a, size=3)
    a = np.where(a < 250, (a + mn) / 2, a)
    a[a < 20] = 0; a[a >= 240] = 255
    px[..., 3] = a.astype(np.uint8)
    px[a == 0, :3] = 0
    return px

def recortar(px, pad=2):
    ys, xs = np.where(px[..., 3] > 0)
    y0, y1, x0, x1 = max(0, ys.min() - pad), ys.max() + 1, max(0, xs.min() - pad), min(px.shape[1], xs.max() + 1 + pad)
    return px[y0:y1, x0:x1]   # sin margen abajo: el borde inferior es el apoyo

VECINOS = {'garza': .86, 'tortuga': .86, 'arandu': .86, 'yabiru': .88, 'yarara': .86}

def procesar_vecino(nombre):
    # copia limpia para 1G-M01: arte/ibera la usan otros módulos y el sitio, que conservan su base
    px = recortar(limpiar_alfa(disco_a_suelo(np.array(original(f'arte/ibera/{nombre}.webp')), VECINOS[nombre])))
    destino = RAIZ / f'modulos/recursos-1g-m01/img/vecino-{nombre}.webp'
    Image.fromarray(px, 'RGBA').save(destino, 'WEBP', quality=90, method=6, alpha_quality=100)
    return dict(nombre='vecino-' + nombre, tam=px.shape[1::-1], kb=round(destino.stat().st_size / 1000, 1))

def procesar(nombre):
    rel = f'arte/kit/{nombre}.webp' if '/' in nombre else f'arte/kit/personajes/{nombre}.webp'
    c = CONF[nombre]; px = np.array(original(rel))
    if c['modo'] == 'suelo': px = sacar_base(px, c['banda'], c.get('verde_propio', False))
    if c['modo'] == 'cuerpo': px = solo_cuerpo(px)
    if c['modo'] == 'agua': px = recolorear_agua(px, c.get('hmin', 150))
    px = recortar(limpiar_alfa(px))
    im = Image.fromarray(px, 'RGBA')
    destino = RAIZ / rel
    for q in (90, 86, 82, 78):
        im.save(destino, 'WEBP', quality=q, method=6, alpha_quality=100)
        if destino.stat().st_size <= 60000: break
    return dict(nombre=nombre, modo=c['modo'], tam=im.size, kb=round(destino.stat().st_size / 1000, 1))

if __name__ == '__main__':
    nombres = sys.argv[1:] or list(CONF) + ['vecino-' + v for v in VECINOS]
    print(json.dumps([procesar_vecino(n[7:]) if n.startswith('vecino-') else procesar(n) for n in nombres], ensure_ascii=False, indent=0))
