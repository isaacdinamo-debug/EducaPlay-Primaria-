#!/usr/bin/env python3
"""Item 243: arma la lámina autocontenida de la animación del habla del resto de los personajes.

Entrada: las grabaciones de capturar.js (antes = la rama antes de este trabajo, después = la rama ahora) en <cap>,
las tiras del kit y de 1.º M2, los dibujos nuevos del kit y el registro de gasto de Higgsfield.
Salida: <salida>/index.html con todo embebido. La lámina no trae voces ni reproduce nada: es muda.
  python3 herramientas/animacion-243/armar_lamina_resto.py <raíz del repo> <raíz de antes> <cap> <gasto.txt> <salida>
"""
import base64, io, json, os, sys, re
from PIL import Image, ImageDraw, ImageFilter

RAIZ, ANTES, CAP, GASTO, SAL = sys.argv[1:6]
os.makedirs(SAL, exist_ok=True)
b64 = lambda b: base64.b64encode(b).decode()
uri = lambda b: 'data:image/webp;base64,' + b64(b)
kb = lambda n: f'{n / 1024:.1f}'.replace('.', ',')
mb = lambda n: f'{n / 1048576:.2f}'.replace('.', ',')
KIT = os.path.join(RAIZ, 'arte/kit/personajes'); SIN_USO = os.path.join(RAIZ, 'herramientas/imagenes/sin-uso/arte/kit/personajes'); M2 = os.path.join(RAIZ, 'modulos/recursos-1g-m02/img')
CREMA = (255, 251, 242)

def cuadros(ruta, n):
    t = Image.open(ruta).convert('RGBA'); w = t.width // n
    return [t.crop((i * w, 0, (i + 1) * w, t.height)) for i in range(n)]

def sombra(w, h, ancho, cx, y):
    """sombra de contacto: una elipse blanda en el suelo, capa aparte (como .pj::before del kit)."""
    s = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(s)
    d.ellipse((cx - ancho / 2, y - ancho * .07, cx + ancho / 2, y + ancho * .07), fill=(24, 48, 40, 95))
    return s.filter(ImageFilter.GaussianBlur(max(2, ancho * .018)))

def lienzo(f, alto, fondo=CREMA, suelo=False, apoyo=.93, sombra_ancho=.8):
    f = f.resize((max(1, round(f.width * alto / f.height)), alto), Image.LANCZOS)
    W, H = f.width + 28, alto + (30 if suelo else 12)
    c = Image.new('RGBA', (W, H), fondo + (255,))
    if suelo:
        d = ImageDraw.Draw(c); d.rectangle((0, round(H * .62), W, H), fill=(203, 214, 160, 255))
        c.alpha_composite(sombra(W, H, f.width * sombra_ancho, W / 2, 6 + alto * apoyo))
    c.alpha_composite(f, (14, 6))
    return c.convert('RGB')

def anim(fs, orden, ms, alto, **k):
    ims = [lienzo(fs[i], alto, **k) for i in orden]
    b = io.BytesIO(); ims[0].save(b, 'WEBP', save_all=True, append_images=ims[1:], duration=ms, loop=0, quality=80, method=4)
    return uri(b.getvalue()), ims[0].size

def fijo(f, alto, **k):
    b = io.BytesIO(); im = lienzo(f, alto, **k); im.save(b, 'WEBP', quality=88); return uri(b.getvalue()), im.size

BOCA = [1, 2, 1, 0, 2, 1]          # el mismo orden que boca3o (0,6 s)
BOCA_A = [1, 0, 1, 2, 0, 1]        # poses que ya venían con la boca abierta: la base es el tercer cuadro
# (archivo, carpeta, cuadros, orden, ms, alto, nombre, dónde)
TIRAS = [
 ('pez-habla-tira', KIT, 3, BOCA, 100, 150, 'Pez', '1.º M3'),
 ('rana-habla-tira', KIT, 3, BOCA, 100, 190, 'Ranita', '1.º M3'),
 ('pata-habla-tira', KIT, 3, BOCA, 100, 170, 'Mamá pata', '1.º M3'),
 ('ita-nada-habla-tira', KIT, 3, BOCA, 100, 120, 'Itá nadando', '1.º M3 (orilla) y 2.º M3 (tarjeta del yacaré)'),
 ('ita-kapi-habla-tira', SIN_USO, 5, [1, 2, 1, 0, 2, 1], 100, 200, 'Kapi sobre Itá: habla Kapi', '1.º M3'),
 ('ita-kapi-habla-tira', SIN_USO, 5, [3, 4, 3, 0, 4, 3], 100, 200, 'Kapi sobre Itá: habla Itá', '1.º M3'),
 ('tatarendy-vuelo-habla-tira', KIT, 6, [0, 4, 2, 3, 1, 5], 140, 210, 'Tatarendy en vuelo', '1.º M2 y 1.º M3 (aletea siempre; el pico sólo cuando habla)'),
 ('tatarendy-parada-tira', KIT, 3, BOCA, 100, 190, 'Tatarendy posada', '1.º M2, 2.º M1 y 2.º M3 (misma tira aprobada, recortada)'),
 ('moroti-habla-tira', KIT, 3, BOCA, 100, 150, 'Morotí', '2.º M3'),
 ('jasy-habla-tira', KIT, 3, BOCA, 100, 210, 'Jasy, el aguará', '2.º M3 (tarjeta)'),
 ('mbyja-habla-tira', KIT, 3, BOCA, 100, 150, 'Mbyja', '2.º M1 y 2.º M3'),
 ('yvy-habla-tira', KIT, 3, BOCA, 100, 180, 'Yvy', '2.º M1'),
 ('yvytu-saluda-habla-tira', KIT, 3, BOCA, 100, 170, 'Yvytu saludando', '2.º M2'),
 ('yvoty-habla-tira', M2, 3, BOCA, 100, 200, 'Yvoty', '1.º M2'),
 ('yvytu-habla-tira', M2, 3, BOCA, 100, 190, 'Yvytu', '1.º M2'),
 ('mbyja-habla-tira', M2, 3, BOCA, 100, 150, 'Mbyja', '1.º M2'),
 ('yrupe-habla-tira', M2, 3, BOCA, 100, 190, 'Yrupé', '1.º M2'),
 ('kapi-reposo-habla-tira', M2, 3, BOCA, 100, 230, 'Kapi en reposo', '1.º M2 (pose de 1.º)'),
 ('kapi-senala-habla-tira', M2, 3, BOCA, 100, 210, 'Kapi señala', '1.º M2'),
 ('kapi-piensa-habla-tira', M2, 3, BOCA, 100, 210, 'Kapi piensa', '1.º M2'),
 ('kapi-piensa-m-habla-tira', M2, 3, BOCA, 100, 210, 'Kapi piensa, con morral', '1.º M2'),
 ('kapi-festeja-habla-tira', M2, 3, BOCA_A, 100, 210, 'Kapi festeja', '1.º M2'),
 ('kapi-festeja-m-habla-tira', M2, 3, BOCA_A, 100, 210, 'Kapi festeja, con morral', '1.º M2'),
 ('kapi-anima-m-habla-tira', M2, 3, BOCA_A, 100, 200, 'Kapi anima, con morral', '1.º M2'),
]

def tarjeta(src, tam, titulo, pie):
    return f'<figure class="pj"><img src="{src}" width="{tam[0]}" height="{tam[1]}" alt="{titulo}" loading="lazy"><figcaption><b>{titulo}</b><br>{pie}</figcaption></figure>'

galeria = []; filas_peso = []; visto = set()
for arch, carp, n, orden, ms, alto, nombre, donde in TIRAS:
    ruta = os.path.join(carp, arch + '.webp'); fs = cuadros(ruta, n)
    s, tam = anim(fs, orden, ms, alto)
    peso = os.path.getsize(ruta)
    galeria.append(tarjeta(s, tam, nombre, f'{donde}<br><small>{arch}.webp · {n} cuadros · {kb(peso)} KB</small>'))
    if ruta not in visto:
        visto.add(ruta); filas_peso.append((os.path.relpath(ruta, RAIZ), f'{n} × {fs[0].width}×{fs[0].height}', peso))

# ---- dibujos nuevos del kit para las aperturas
def img(ruta): return Image.open(ruta).convert('RGBA')
OBJ = os.path.join(RAIZ, 'arte/kit/objetos')
nuevos = []
def nuevo(src_tam, titulo, pie, ruta=None):
    extra = f'<br><small>{os.path.relpath(ruta, RAIZ)} · {img(ruta).width}×{img(ruta).height} · {kb(os.path.getsize(ruta))} KB</small>' if ruta else ''
    nuevos.append(tarjeta(src_tam[0], src_tam[1], titulo, pie + extra))
    if ruta and ruta not in visto:
        visto.add(ruta); i = img(ruta); filas_peso.append((os.path.relpath(ruta, RAIZ), f'{i.width}×{i.height}', os.path.getsize(ruta)))

r = os.path.join(KIT, 'kapi-habla-tira.webp')
if os.path.exists(r): nuevos.append(tarjeta(*fijo(cuadros(r, 3)[0], 300, suelo=True, apoyo=.97, sombra_ancho=.75), 'Kapi del kit (referencia)', 'El dibujo aprobado, con su morral: para comparar la identidad.'))
r = os.path.join(KIT, 'kapi-sin-morral.webp'); nuevo(fijo(img(r), 300, suelo=True, apoyo=.97, sombra_ancho=.75), 'Kapi sin morral', 'Mismo cuerpo y misma cara del kit; sin morral ni correa. Sombra de contacto en capa aparte.', r)
r = os.path.join(KIT, 'kapi-sin-morral-habla-tira.webp'); nuevo(anim(cuadros(r, 3), BOCA, 100, 300, suelo=True, apoyo=.97, sombra_ancho=.7), 'Kapi sin morral, hablando', 'Tira de tres bocas; el cuerpo es idéntico en los tres cuadros.', r)
r = os.path.join(OBJ, 'morral.webp'); nuevo(fijo(img(r), 300), 'Morral suelto', 'Verde oliva, el del kit, con su correa: para colgar del timbó en la apertura de 1.º M2. Va colgado, así que no lleva sombra de suelo.', r)
r = os.path.join(KIT, 'ita-tierra.webp'); nuevo(fijo(img(r), 190, suelo=True, apoyo=.9, sombra_ancho=.86), 'Itá en tierra, quieto', 'Mismo yacaré del kit, de cuerpo entero y apoyado en el suelo.', r)
r = os.path.join(KIT, 'ita-tierra-habla-tira.webp'); nuevo(anim(cuadros(r, 3), BOCA, 100, 190, suelo=True, apoyo=.9, sombra_ancho=.86), 'Itá en tierra, hablando', 'Tira de tres bocas sobre el dibujo quieto.', r)
r = os.path.join(KIT, 'ita-tierra-saluda.webp'); nuevo(fijo(img(r), 190, suelo=True, apoyo=.9, sombra_ancho=.86), 'Itá en tierra, saludando', 'Levanta una pata; el resto del cuerpo no cambia.', r)
r = os.path.join(KIT, 'ita-tierra-vuelta.webp'); nuevo(fijo(img(r), 230, suelo=True, apoyo=.9, sombra_ancho=.8), 'Itá en tierra, dándose vuelta', 'Gira la cabeza hacia atrás.', r)

# ---- antes y después en escena
def animado(carpeta, ancho):
    d = json.load(open(os.path.join(carpeta, 'cuadros.json'))); cs0 = d['cuadros']; cs = []; ims = []; durs = []
    for c in cs0:                         # unos 11 cuadros por segundo alcanzan para ver la boca (cada boca dura 100 ms)
        if not cs or c[1] - cs[-1][1] >= 88: cs.append(c)
    for i, (f, t) in enumerate(cs):
        im = Image.open(os.path.join(carpeta, f)).convert('RGB')
        if im.width != ancho: im = im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS)
        ims.append(im); durs.append(max(20, (cs[i + 1][1] - t) if i + 1 < len(cs) else 900))
    b = io.BytesIO(); ims[0].save(b, 'WEBP', save_all=True, append_images=ims[1:], duration=durs, loop=0, quality=48, method=4)
    return b.getvalue(), ims[0].size

CASOS = [
 ('m2tata', '1.º M2 · Tatarendy', 'Pasa del dibujo del piloto al Tatarendy del kit, y el pico se abre y se cierra.'),
 ('m2kapi', '1.º M2 · Kapi (pose de 1.º)', 'La boca de las poses viejas de 1.º ahora se ve: tira propia de cada pose.'),
 ('m2yvoty', '1.º M2 · Yvoty', ''),
 ('m2yvyty', '1.º M2 · Yvytu', ''),
 ('m3kapi', '1.º M3 · Kapi en la orilla', 'Ya estaba animado en la prueba; se muestra porque comparte escena con Itá y Tatarendy.'),
 ('m3ita', '1.º M3 · Itá en la orilla', ''),
 ('m3tata', '1.º M3 · Tatarendy en vuelo', 'Vuelo del kit: aletea siempre y abre el pico sólo cuando habla.'),
 ('m3bote', '1.º M3 · Kapi sobre Itá', 'Una sola tira de cinco cuadros: habla uno u otro, nunca los dos.'),
 ('m3pez', '1.º M3 · Pez', ''),
 ('m3rana', '1.º M3 · Ranita', ''),
 ('m3pata', '1.º M3 · Mamá pata', ''),
 ('g1mbyja', '2.º M1 · Mbyja', ''),
 ('g2yvytu', '2.º M2 · Yvytu', ''),
 ('g3tata', '2.º M3 · Tatarendy', 'Del dibujo del piloto al del kit.'),
 ('g3moroti', '2.º M3 · Morotí', ''),
 ('g3mbyja', '2.º M3 · Mbyja', ''),
]
escenas = []; faltan = []; peso_esc = 0
for clave, titulo, nota in CASOS:
    bloques = []
    for v, ancho in (('1366', 560), ('390', 290)):
        par = []
        for cuando, rot in (('antes', 'Antes'), ('despues', 'Después')):
            c = os.path.join(CAP, f'{cuando}-{clave}-{v}')
            if not os.path.exists(os.path.join(c, 'cuadros.json')): faltan.append(f'{cuando}-{clave}-{v}'); continue
            b, tam = animado(c, ancho); peso_esc += len(b)
            par.append(f'<figure><img src="{uri(b)}" width="{tam[0]}" height="{tam[1]}" alt="{rot}: {titulo} a {v} px" loading="lazy"><figcaption><b>{rot}</b> · {v} px</figcaption></figure>')
        if par: bloques.append(f'<div class="par">{"".join(par)}</div>')
    if bloques: escenas.append(f'<section class="caso"><h3>{titulo}</h3>{f"<p>{nota}</p>" if nota else ""}{"".join(bloques)}</section>')

# ---- peso por juego (lo que precarga cada uno) antes y después
import subprocess
def presupuesto(raiz):
    """el informe oficial de peso (herramientas/peso-7-grados/presupuesto.js): total sin red, imágenes y código propio por juego."""
    o = subprocess.run(['node', '-e', "require('./presupuesto.js').informar()"], cwd=os.path.join(raiz, 'herramientas/peso-7-grados'), capture_output=True, text=True).stdout
    return {m[0]: tuple(float(x) for x in m[1:]) for m in re.findall(r'(\dg-\d\d): ([\d.]+) MB sin red \(voces [\d.]+ · imágenes ([\d.]+) · video [\d.]+ · código propio ([\d.]+)', o)}
PA, PD = presupuesto(ANTES), presupuesto(RAIZ)
c = lambda x: f'{x:.2f}'.replace('.', ',')
JUEGOS = [('1g-01', '1.º M1'), ('1g-02', '1.º M2'), ('1g-03', '1.º M3'), ('2g-01', '2.º M1'), ('2g-02', '2.º M2'), ('2g-03', '2.º M3')]
filas_juego = ''
for j, n in JUEGOS:
    a, d = PA[j], PD[j]
    filas_juego += f'<tr><td>{n}</td><td class="n">{c(a[0])} MB</td><td class="n">{c(d[0])} MB</td><td class="n">+{round((d[0] - a[0]) * 1024)} KB</td><td class="n">{c(a[1])} → {c(d[1])} MB</td><td class="n">{c(a[2])} → {c(d[2])} MB</td></tr>'
total_nuevo = sum(p for _, _, p in filas_peso)
filas_arch = ''.join(f'<tr><td>{r}</td><td>{m}</td><td class="n">{kb(p)} KB</td></tr>' for r, m, p in filas_peso)

# ---- gasto
lineas = [l.split()[-1] for l in open(GASTO) if l.strip()]
grupos = {}
for l in lineas:
    g = re.sub(r'-(media|abierta|cerrada)\d*$', '', l); g = re.sub(r'\d+$', '', g)
    grupos[g] = grupos.get(g, 0) + 1
N = len(lineas); CRED = N * .5
filas_gasto = ''.join(f'<tr><td>{g}</td><td class="n">{c}</td><td class="n">{str(c * .5).replace(".", ",")}</td></tr>' for g, c in sorted(grupos.items()))
cred = str(CRED).replace('.', ',')

doc = f'''<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Animación del habla · el resto de los personajes (item 243)</title>
<style>
:root{{--tinta:#1f3a33;--crema:#fffbf2;--verde:#155646;--arena:#e9dcc3}}
*{{box-sizing:border-box}}
body{{margin:0;background:#f4efe3;color:var(--tinta);font:18px/1.5 "Andika Edu",Andika,system-ui,sans-serif}}
main{{max-width:1440px;margin:0 auto;padding:28px 18px 60px}}
h1,h2,h3{{font-family:Grandstander,"Andika Edu",system-ui,sans-serif;line-height:1.15;color:var(--verde)}}
h1{{font-size:38px;margin:0 0 6px}} h2{{font-size:28px;margin:44px 0 10px}} h3{{font-size:22px;margin:26px 0 8px}}
p,li{{max-width:980px}} small,figcaption{{font-size:16px}}
.cifras{{display:flex;flex-wrap:wrap;gap:14px;margin:14px 0}}
.cifra{{background:var(--crema);border:3px solid var(--arena);border-radius:18px;padding:10px 16px;min-width:190px;flex:0 1 auto}}
.cifra b{{display:block;font-family:Grandstander,system-ui,sans-serif;font-size:30px;color:var(--verde)}}
.grilla,.par{{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start}}
.par{{margin:0 0 14px}}
figure{{margin:0;background:var(--crema);border:3px solid var(--arena);border-radius:18px;padding:10px;max-width:100%}}
figure img{{display:block;max-width:100%;height:auto;border-radius:10px}}
figure.pj{{flex:0 1 auto;max-width:360px}} figure.pj img{{margin:0 auto}}
figcaption{{margin-top:8px;line-height:1.35}}
.tabla{{overflow-x:auto}}
table{{border-collapse:collapse;background:var(--crema);font-size:17px;margin:8px 0}}
th,td{{border:2px solid var(--arena);padding:6px 10px;text-align:left;vertical-align:top}}
th{{background:#efe5cf}} td.n{{text-align:right;white-space:nowrap}}
.nota{{background:#fff6d8;border:3px solid #ecd58a;border-radius:18px;padding:12px 16px;max-width:980px}}
@media (max-width:700px){{h1{{font-size:30px}} h2{{font-size:24px}} main{{padding:18px 10px 40px}}}}
</style></head><body><main>
<h1>Animación del habla: el resto de los personajes</h1>
<p>Item 243 · 19/12/2026 · rama <code>isaacdinamo-debug/animate-characters-nano-banana3</code>, sin merge a main hasta que Isaac la apruebe. Esta lámina es muda: no trae voces ni reproduce nada.</p>
<div class="cifras">
 <div class="cifra"><b>{cred} de 35</b>créditos de Higgsfield</div>
 <div class="cifra"><b>{N}</b>imágenes con Nano Banana 3 (1k, 0,5 c/u)</div>
 <div class="cifra"><b>{len(filas_peso)}</b>archivos nuevos</div>
 <div class="cifra"><b>{kb(total_nuevo)} KB</b>entre todos</div>
</div>
<p>Cada personaje que habla en los seis juegos tiene ahora una tira de bocas (cerrada, media, abierta) armada sobre su dibujo: el primer cuadro es el dibujo de siempre y de los otros dos sólo se usa un parche chico alrededor de la boca, así el cuerpo queda idéntico píxel a píxel. La boca se mueve sólo mientras suena la voz de ese personaje, y sólo la del que habla; con «reducir movimiento» queda un cuadro quieto con la boca entreabierta.</p>

<h2>1. Cada personaje hablando</h2>
<p>Así se ve la tira de cada uno con el mismo ritmo que en el juego (0,6 s por vuelta).</p>
<div class="grilla">{''.join(galeria)}</div>

<h2>2. Dibujos nuevos del kit para las aperturas</h2>
<p>Recortes limpios sobre transparente, con la identidad del kit. La sombra de contacto va en una capa aparte (como en los juegos), así el mismo dibujo sirve sobre cualquier suelo; acá se muestra sobre un suelo claro.</p>
<div class="grilla">{''.join(nuevos)}</div>

<h2>3. Antes y después, en escena</h2>
<p>Grabado cuadro a cuadro en Chromium sin sonido, mientras suena la voz de cada personaje, a 1366 px y a 390 px. «Antes» es la misma rama antes de este trabajo (con la prueba aprobada de Kapi y Tatarendy).</p>
{''.join(escenas)}
{f'<p class="nota">Sin grabación: {", ".join(faltan)}.</p>' if faltan else ''}

<h2>4. Peso</h2>
<h3>Cada juego sin red (informe de peso del sitio)</h3>
<div class="tabla"><table><tr><th>Juego</th><th>Antes</th><th>Después</th><th>Diferencia</th><th>Imágenes</th><th>Código propio</th></tr>{filas_juego}</table></div>
<p>El presupuesto es de 4 MB por juego. 1.º M1 ya estaba en 4,17 MB antes de este trabajo y no se tocó; los demás siguen por debajo. El informe ya avisaba que el código propio de 1.º M1, 1.º M2 y 2.º M3 pasa por poco su límite de 0,44 MB; en 2.º M3 este trabajo lo lleva de 0,44 a 0,45 MB.</p>
<p>Hasta el primer botón (lo que baja al abrir el juego en 390 px, sin caché, medido en el servidor de prueba sin compresión): 1.º M1 487 → 487 KB, 1.º M2 353 → 287 KB, 1.º M3 600 → 552 KB, 2.º M1 372 → 372 KB, 2.º M2 406 → 431 KB y 2.º M3 335 → 336 KB. Bajan 1.º M2 y 1.º M3 porque el Tatarendy del kit pesa menos que el del piloto; 2.º M2 sube 25 KB porque la tira de Yvytu se precarga al abrir, igual que las de Kapi y Tatarendy de la prueba (Yvytu habla en la primera pantalla).</p>
<h3>Archivos nuevos</h3>
<div class="tabla"><table><tr><th>Archivo</th><th>Medida</th><th>Peso</th></tr>{filas_arch}<tr><th colspan="2">Total</th><th class="n">{kb(total_nuevo)} KB</th></tr></table></div>
<p>Todas las tiras son WebP sin pérdida con paleta de 128 colores.</p>

<h2>5. Créditos</h2>
<p>{N} imágenes de Nano Banana 3 a 1k, 0,5 créditos cada una: <b>{cred} créditos</b> de un tope de 35. Dos subidas fallaron (HTTP 520) antes de crear el trabajo y no se cobraron.</p>
<div class="tabla"><table><tr><th>Para qué</th><th>Imágenes</th><th>Créditos</th></tr>{filas_gasto}<tr><th>Total</th><th class="n">{N}</th><th class="n">{cred}</th></tr></table></div>

<h2>6. Qué queda pendiente</h2>
<ul>
PENDIENTES
</ul>
</main></body></html>'''
pend = open(os.path.join(os.path.dirname(__file__), 'pendientes-resto.html')).read() if os.path.exists(os.path.join(os.path.dirname(__file__), 'pendientes-resto.html')) else ''
doc = doc.replace('PENDIENTES', pend)
open(os.path.join(SAL, 'index.html'), 'w').write(doc)
print('lámina', os.path.join(SAL, 'index.html'), mb(len(doc)), 'MB; escenas', mb(peso_esc), 'MB; faltan', faltan)
