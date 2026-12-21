#!/usr/bin/env python3
"""Item 243: arma la lámina autocontenida de la prueba de animación del habla (Kapi y Tatarendy con Nano Banana 3).

Entrada: las grabaciones de capturar.js (antes = main d4d2535, después = esta rama) en <cap>, los webp animados de cada
personaje en <anim> y las tiras del kit. Salida: <salida>/index.html con todo embebido (imágenes y voces en base64).
Las voces son las grabaciones de Isaac copiadas tal cual del repositorio: la lámina no las modifica ni reproduce nada
sola; suenan sólo si se toca su botón ESCUCHAR.
  python3 herramientas/animacion-243/armar_lamina.py <raíz del repo> <cap> <anim> <salida>
"""
import base64, io, json, os, sys, html
from PIL import Image

RAIZ, CAP, ANIM, SAL = sys.argv[1:5]
os.makedirs(SAL, exist_ok=True)
b64 = lambda b: base64.b64encode(b).decode()
def dato(ruta, mime): return f'data:{mime};base64,' + b64(open(ruta, 'rb').read())

def animado(carpeta, ancho):
    """webp animado con los tiempos reales de la grabación."""
    d = json.load(open(os.path.join(carpeta, 'cuadros.json')))
    cs = d['cuadros']; ims = []; durs = []
    for i, (f, t) in enumerate(cs):
        im = Image.open(os.path.join(carpeta, f)).convert('RGB')
        if im.width != ancho: im = im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS)
        ims.append(im); durs.append(max(20, (cs[i + 1][1] - t) if i + 1 < len(cs) else 1200))
    b = io.BytesIO(); ims[0].save(b, 'WEBP', save_all=True, append_images=ims[1:], duration=durs, loop=0, quality=62, method=4)
    return b.getvalue(), d

def cuadros_sync(carpeta, ancho):
    d = json.load(open(os.path.join(carpeta, 'cuadros.json')))
    out = []
    for f, t in d['cuadros']:
        im = Image.open(os.path.join(carpeta, f)).convert('RGB')
        if im.width != ancho: im = im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS)
        b = io.BytesIO(); im.save(b, 'WEBP', quality=58, method=4); out.append([t, 'data:image/webp;base64,' + b64(b.getvalue())])
    voces = []
    juego = d['html'][:6].lower()
    for tr in d['tramos']:
        ruta = os.path.join(RAIZ, 'modulos', tr['src']) if not tr['src'].startswith('voz') else os.path.join(carpeta, tr['src'])
        voces.append({'q': tr['q'], 't': tr['t'], 'src': dato(ruta, 'audio/mpeg'), 'archivo': tr['src']})
    return {'cuadros': out, 'voces': voces, 'fin': d['cuadros'][-1][1]}

pesos = {}
casos = {}
for quien in ('kapi', 'tata'):
    for v, ancho in (('1366', 640), ('390', 390)):
        for cuando in ('antes', 'despues'):
            c = os.path.join(CAP, f'{cuando}-{quien}-{v}')
            b, d = animado(c, ancho)
            casos[(quien, v, cuando)] = ('data:image/webp;base64,' + b64(b), d)
            pesos[f'{cuando}-{quien}-{v}'] = len(b)
sync = {f'{q}-{v}': cuadros_sync(os.path.join(CAP, f'despues-{q}-{v}'), 520 if v == '1366' else 340) for q in ('kapi', 'tata') for v in ('1366', '390')}

KIT = os.path.join(RAIZ, 'arte/kit/personajes')
def tira_png(ruta, n, alto, fondo=(255, 251, 242)):
    t = Image.open(ruta).convert('RGBA'); w = t.width // n; ims = []
    for i in range(n):
        f = t.crop((i * w, 0, (i + 1) * w, t.height)); f = f.resize((round(f.width * alto / f.height), alto), Image.LANCZOS)
        c = Image.new('RGBA', (f.width + 16, alto + 8), fondo + (255,)); c.alpha_composite(f, (8, 4)); ims.append(c)
    o = Image.new('RGB', (sum(i.width for i in ims), ims[0].height), fondo); x = 0
    for i in ims: o.paste(i, (x, 0)); x += i.width
    b = io.BytesIO(); o.save(b, 'WEBP', quality=86); return 'data:image/webp;base64,' + b64(b.getvalue())

TIRA_K = tira_png(os.path.join(KIT, 'kapi-habla-tira.webp'), 3, 230)
TIRA_T = tira_png(os.path.join(KIT, 'tatarendy-habla-tira.webp'), 3, 170)
A_K = dato(os.path.join(ANIM, 'kapi-habla.webp'), 'image/webp')
A_T = dato(os.path.join(ANIM, 'tata-habla.webp'), 'image/webp')
A_Y = dato(os.path.join(ANIM, 'yrupe-habla.webp'), 'image/webp')
kb = lambda n: f'{n / 1024:.1f}'.replace('.', ',')
PK = os.path.getsize(os.path.join(KIT, 'kapi-habla-tira.webp')); PT = os.path.getsize(os.path.join(KIT, 'tatarendy-habla-tira.webp'))

def par(quien, v):
    a, da = casos[(quien, v, 'antes')]; d, dd = casos[(quien, v, 'despues')]
    w = 640 if v == '1366' else 390
    return f'''<div class="par v{v}">
  <figure><img src="{a}" width="{w}" alt="antes"><figcaption><b>Antes</b> (main): {'se hamaca con la boca quieta' if quien == 'kapi' else 'se hamaca; el «pico» alternaba dos cuadros iguales'}</figcaption></figure>
  <figure><img src="{d}" width="{w}" alt="después"><figcaption><b>Después</b> (esta rama): {'boca que se abre y se cierra' if quien == 'kapi' else 'pico que se abre y se cierra'} sólo mientras suena su voz</figcaption></figure>
</div>'''

D = {k: v for k, v in sync.items()}
doc = f'''<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Animación del habla con Nano Banana 3 · prueba (item 243)</title>
<style>
@font-face{{font-family:Grandstander;src:local('Grandstander')}}
:root{{--tinta:#1f3a33;--crema:#fffbf2;--verde:#155646;--arena:#e9dcc3}}
*{{box-sizing:border-box}}
body{{margin:0;background:#f4efe3;color:var(--tinta);font:18px/1.5 "Andika Edu",Andika,system-ui,sans-serif}}
main{{max-width:1440px;margin:0 auto;padding:28px 18px 60px}}
h1,h2,h3{{font-family:Grandstander,"Andika Edu",system-ui,sans-serif;line-height:1.15;color:var(--verde)}}
h1{{font-size:38px;margin:0 0 6px}} h2{{font-size:28px;margin:44px 0 10px}} h3{{font-size:22px;margin:22px 0 8px}}
p,li{{max-width:980px}} small,figcaption{{font-size:16px}}
.tarjetas{{display:flex;flex-wrap:wrap;gap:18px}}
.tarjeta{{background:var(--crema);border:3px solid var(--arena);border-radius:22px;padding:16px 18px;flex:1 1 300px}}
.tarjeta img{{display:block;margin:0 auto;max-width:100%;height:auto}}
.cifras{{display:flex;flex-wrap:wrap;gap:14px;margin:14px 0}}
.cifra{{background:var(--crema);border:3px solid var(--arena);border-radius:18px;padding:10px 16px;min-width:190px}}
.cifra b{{display:block;font-family:Grandstander,system-ui,sans-serif;font-size:30px;color:var(--verde)}}
.par{{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start}}
figure{{margin:0;background:var(--crema);border:3px solid var(--arena);border-radius:18px;padding:10px;max-width:100%}}
figure img{{display:block;max-width:100%;height:auto;border-radius:10px}}
table{{border-collapse:collapse;background:var(--crema);font-size:17px;margin:8px 0}}
th,td{{border:2px solid var(--arena);padding:6px 10px;text-align:left;vertical-align:top}}
th{{background:#efe5cf}}
td.n{{text-align:right;white-space:nowrap}}
.escena{{display:flex;flex-wrap:wrap;gap:22px;align-items:flex-start}}
.repro{{background:var(--crema);border:3px solid var(--arena);border-radius:18px;padding:12px}}
.repro canvas,.repro img{{display:block;border-radius:10px;max-width:100%;height:auto}}
button{{font:700 18px/1 "Andika Edu",system-ui,sans-serif;color:#fff;background:var(--verde);border:0;border-radius:999px;padding:12px 22px;margin-top:10px;cursor:pointer;min-height:48px;box-shadow:0 4px 0 #0d3a2f}}
button:focus-visible{{outline:4px solid #f6d27a;outline-offset:3px}}
.quien{{font-size:16px;margin-left:10px}}
.nota{{background:#fff6dc;border-left:6px solid #e0b850;padding:10px 14px;border-radius:8px;max-width:980px}}
@media (prefers-reduced-motion:reduce){{.anim-mov{{display:none}} .anim-quieto{{display:block!important}}}}
.anim-quieto{{display:none}}
</style></head><body><main>
<h1>Animación del habla con Nano Banana 3 · prueba con Kapi y Tatarendy</h1>
<p>Item 243 · 19/12/2026 · rama <code>isaacdinamo-debug/sargassum</code> (no está en main). Elegí a los dos personajes que más hablan en los seis juegos,
medido por la duración del audio en una partida completa de cada juego: <b>Kapi, unos 540 s</b> (habla en los seis) y <b>Tatarendy, unos 477 s</b> (en los seis).
La siguiente es Yrupe con 110 s, que ya tenía su tira con el pico que se abre desde el item 235; la muestro abajo como referencia, sin gastar créditos.</p>

<div class="cifras">
 <div class="cifra"><b>4 créditos</b>gastados (saldo 8.992 → 8.988), de un tope de 30</div>
 <div class="cifra"><b>8 de 8</b>poses salieron bien a la primera (2 intentos por pose para poder elegir)</div>
 <div class="cifra"><b>+{kb(PK + PT)} KB</b>nuevos en todo el sitio: Kapi {kb(PK)} y Tatarendy {kb(PT)}</div>
 <div class="cifra"><b>0 KB</b>más hasta el primer botón: la tira se pide recién cuando el personaje habla y va en la precarga sin red</div>
</div>

<h2>1. Cada personaje hablando</h2>
<p>El ciclo es el mismo que corre en el juego: la boca o el pico van a medio abrir, abierta, a medio abrir, cerrada… mientras dura la voz, y al terminar vuelve el dibujo quieto
(Kapi vuelve a su pose «mira» del kit). El cuerpo es el mismo dibujo del kit píxel a píxel: de la pose generada se toma sólo la zona de la boca, alineada y con borde suave.</p>
<div class="tarjetas">
 <div class="tarjeta"><h3>Kapi</h3><img class="anim-mov" src="{A_K}" alt="Kapi hablando, animado"><img class="anim-quieto" src="{TIRA_K}" alt="Kapi, los tres cuadros"><small>Tira: cerrada, a medio abrir (nuevas) y abierta (el dibujo del kit). 3 × 338 × 456, WebP sin pérdida con paleta de 128 colores, {kb(PK)} KB.</small></div>
 <div class="tarjeta"><h3>Tatarendy</h3><img class="anim-mov" src="{A_T}" alt="Tatarendy hablando, animada"><img class="anim-quieto" src="{TIRA_T}" alt="Tatarendy, los tres cuadros"><small>Tira: quieta (el kit), pico a medio abrir y abierto (nuevos). 3 × 560 × 420, {kb(PT)} KB.</small></div>
 <div class="tarjeta"><h3>Yrupe (ya estaba)</h3><img class="anim-mov" src="{A_Y}" alt="Yrupe hablando, animada"><small>Tira del item 235 (Nano Banana 2, H1 de Isaac). No se tocó.</small></div>
</div>
<h3>Los cuadros, quietos, para mirar el dibujo</h3>
<div class="tarjetas"><div class="tarjeta"><img src="{TIRA_K}" alt="tira de Kapi"></div><div class="tarjeta"><img src="{TIRA_T}" alt="tira de Tatarendy"></div></div>

<h2>2. En la escena: antes y después</h2>
<p>Grabado del juego de verdad, cuadro a cuadro, en Chromium sin sonido (<code>--mute-audio</code>), con la voz de Isaac sonando a velocidad normal para que los tiempos sean los reales.
Kapi en 2.º M1, pantalla P1-01 («¡Yrupe, no sabés lo que me…»; después contesta Yrupe y Kapi vuelve al quieto). Tatarendy en 2.º M2, P3-01 (llega aleteando y después habla; después le contesta Kapi desde AYUDA).</p>
<h3>Kapi · 1366 px</h3>{par('kapi', '1366')}
<h3>Kapi · 390 px</h3>{par('kapi', '390')}
<h3>Tatarendy · 1366 px</h3>{par('tata', '1366')}
<h3>Tatarendy · 390 px</h3>{par('tata', '390')}

<h2>3. La escena con la voz sincronizada</h2>
<p>Los mismos cuadros grabados, pero con la voz: tocá ESCUCHAR y la imagen sigue al audio (el reloj es el del audio, no un temporizador).
Nada suena solo; suena sólo si tocás el botón. Son las grabaciones de Isaac copiadas tal cual del juego.</p>
<div class="escena">
 <div class="repro" data-k="kapi-1366"><img alt="Kapi en 2.º M1, 1366 px"><button type="button">ESCUCHAR · Kapi 1366</button><span class="quien"></span></div>
 <div class="repro" data-k="tata-1366"><img alt="Tatarendy en 2.º M2, 1366 px"><button type="button">ESCUCHAR · Tatarendy 1366</button><span class="quien"></span></div>
 <div class="repro" data-k="kapi-390"><img alt="Kapi en 2.º M1, 390 px"><button type="button">ESCUCHAR · Kapi 390</button><span class="quien"></span></div>
 <div class="repro" data-k="tata-390"><img alt="Tatarendy en 2.º M2, 390 px"><button type="button">ESCUCHAR · Tatarendy 390</button><span class="quien"></span></div>
</div>

<h2>4. Dónde quedó integrado</h2>
<table>
<tr><th>Juego</th><th>Kapi</th><th>Tatarendy</th><th>Peso agregado al juego</th></tr>
<tr><td>1.º M1</td><td>sí, cuando habla en su pose quieta (la tira reemplaza al dibujo «habla» en su capa): 45 de 102 muestras con Kapi hablando en P1 a P3</td><td>no: usa el dibujo piloto, que ya tiene su tira de pico</td><td class="n">+5,6 KB</td></tr>
<tr><td>1.º M2</td><td>cargada, pero casi no se ve: en 1.º M2 Kapi habla con poses del dibujo de 1.º (pensativo, señala, sin morral), no con la del kit: 0 de 86 muestras en P1 a P5. Hace falta decidir si esas poses pasan al kit</td><td>no: dibujo piloto con tira de pico</td><td class="n">+5,6 KB</td></tr>
<tr><td>1.º M3</td><td>no: Kapi va montado en Itá (otro dibujo) y ya mueve la boca con su recorte</td><td>no: habla en vuelo; hace falta una pose de vuelo con pico</td><td class="n">0</td></tr>
<tr><td>2.º M1</td><td>sí</td><td>no: dibujo piloto (habla 17 s)</td><td class="n">+25,5 KB</td></tr>
<tr><td>2.º M2</td><td>sí</td><td>sí (es el dibujo del kit)</td><td class="n">+37,4 KB</td></tr>
<tr><td>2.º M3</td><td>no: Kapi no tiene voz en 2.º M3 (lo saqué para no sumar 25 KB sin efecto)</td><td>no: dibujo piloto con su propio pico (habla 100 s; es el próximo candidato)</td><td class="n">0</td></tr>
</table>
<p>El peso es el de la precarga sin red de cada juego (main contra esta rama). La tira de Kapi es un solo archivo para los cuatro juegos: en el sitio entero se suman {kb(PK + PT)} KB,
el 9 % de los 400 KB reservados para animaciones. Pensando en de 1.º a 7.º: si cada personaje que habla suma una tira de 10 a 25 KB, los ~12 personajes con voz rondan 200 KB en todo el sitio, compartidos entre grados.</p>
<p><b>Cómo funciona:</b> la clase <code>.habla</code> la pone el juego sólo mientras suena la voz de ese personaje (la misma que ya usaba <code>probar_quien_habla</code>); la tira va encima del dibujo de siempre,
así que si tarda en llegar se ve el dibujo y no un hueco. Con <code>prefers-reduced-motion</code> no hay ciclo: mientras habla queda el cuadro a medio abrir y al terminar vuelve el quieto (un cambio de cuadro simple).</p>

<h2>5. Costo y estimación para el resto</h2>
<table>
<tr><th>Concepto</th><th>Créditos</th></tr>
<tr><td>8 poses de Nano Banana 3 a 1k con fondo transparente (Kapi cerrada y media × 2; Tatarendy media y abierta × 2)</td><td class="n">4</td></tr>
<tr><td>Separación de capas, video, AutoSprite</td><td class="n">0 (no hicieron falta)</td></tr>
<tr><th>Total de la prueba</th><th class="n">4 de 30</th></tr>
</table>
<p>Con lo medido acá (todas las poses salieron a la primera; 2 intentos por pose para elegir):</p>
<table>
<tr><th>Qué</th><th>Personajes</th><th>Poses</th><th>Créditos (2 intentos)</th><th>Peso</th></tr>
<tr><td>Hablar, el resto de los que tienen voz: Itá, Mbyja, Yvytu, Yvoty, Morotí, Jasy/aguará, ranita, pez, mamá pata</td><td>9</td><td class="n">18</td><td class="n">18</td><td class="n">≈ 140 KB</td></tr>
<tr><td>Hablar, poses que faltan de Kapi y Tatarendy: Tatarendy en vuelo (1.º M3), Kapi sobre Itá (1.º M3)</td><td>2</td><td class="n">4</td><td class="n">4</td><td class="n">≈ 40 KB</td></tr>
<tr><td>Hablar con el dibujo del kit donde hoy está el piloto de Tatarendy (1.º M1, 1.º M2, 2.º M1, 2.º M3)</td><td>—</td><td class="n">0</td><td class="n">0</td><td class="n">usa la tira de hoy; depende de la decisión de un solo dibujo</td></tr>
<tr><th>Todo el habla</th><th>11</th><th class="n">22</th><th class="n">≈ 22</th><th class="n">≈ 180 KB</th></tr>
<tr><td>El plan completo de la auditoría (todos los movimientos, 123 cuadros)</td><td>19</td><td class="n">123</td><td class="n">≈ 123 con 2 intentos (el plan estimaba 163 con margen de 2,5)</td><td class="n">≈ 0,77 MB</td></tr>
</table>
<p class="nota">Lo que queda para decidir: (1) si el ciclo de boca alcanza o se prefiere que siga el volumen de la voz (se puede, analizando el audio en el navegador, pero suma código en los seis motores);
(2) llevar la Tatarendy del kit a los juegos que todavía usan la piloto; (3) seguir con el resto de los personajes. Nada se publicó ni se pasó a main.</p>

<h2>Pruebas</h2>
<div id="pruebas">PRUEBAS_AQUI</div>
<p><small>Archivos: tiras en <code>arte/kit/personajes/kapi-habla-tira.webp</code> y <code>tatarendy-habla-tira.webp</code>; herramientas en <code>herramientas/animacion-243/</code>
(pedido a Higgsfield, alineado y recorte de la boca, grabación de escena y este armado). Pesos de los animados de esta lámina: {', '.join(f"{k} {kb(v)} KB" for k, v in pesos.items())}.</small></p>
</main>
<script>
const SYNC = {json.dumps(D)};
const NOMBRE = {{kapi:'Kapi', tata:'Tatarendy', yrupe:'Yrupe', narrador:'narrador'}};
let activo = null;
document.querySelectorAll('.repro').forEach(r => {{
  const d = SYNC[r.dataset.k], img = r.querySelector('img'), btn = r.querySelector('button'), quien = r.querySelector('.quien');
  img.src = d.cuadros[0][1];
  const pre = d.cuadros.map(c => {{ const i = new Image(); i.src = c[1]; return i; }});
  const mostrar = t => {{ let k = 0; while (k + 1 < d.cuadros.length && d.cuadros[k + 1][0] <= t) k++; if (img.src !== d.cuadros[k][1]) img.src = d.cuadros[k][1]; }};
  btn.onclick = () => {{
    if (activo) activo();
    const audios = d.voces.map(v => {{ const a = new Audio(v.src); a.preload = 'auto'; return a; }});
    let vivo = true, i = 0, t0 = performance.now(), raf;
    activo = () => {{ vivo = false; audios.forEach(a => a.pause()); cancelAnimationFrame(raf); quien.textContent = ''; activo = null; }};
    const reloj = () => {{
      if (!vivo) return;
      const a = audios[i], v = d.voces[i];
      let t = performance.now() - t0;
      if (a && !a.paused && a.currentTime > 0) {{ t = v.t + a.currentTime * 1000; t0 = performance.now() - t; }}   // el reloj es el del audio
      if (a && a.paused && t >= v.t && !a.ended && !a.__pedido) {{ a.__pedido = true; a.play().catch(() => {{}}); quien.textContent = 'suena: ' + (NOMBRE[v.q] || v.q); }}
      if (a && a.ended) {{ i++; }}
      mostrar(t);
      if (t > d.fin + 200 && i >= audios.length) {{ activo && activo(); return; }}
      raf = requestAnimationFrame(reloj);
    }};
    raf = requestAnimationFrame(reloj);
  }};
}});
</script>
</body></html>'''
pr = os.path.join(CAP, 'pruebas.html')
doc = doc.replace('PRUEBAS_AQUI', open(pr).read() if os.path.exists(pr) else '<p>Pendientes.</p>')
open(os.path.join(SAL, 'index.html'), 'w').write(doc)
print(os.path.join(SAL, 'index.html'), f'{os.path.getsize(os.path.join(SAL, "index.html")) / 1e6:.2f} MB', pesos)
