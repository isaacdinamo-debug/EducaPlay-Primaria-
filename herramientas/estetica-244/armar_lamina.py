#!/usr/bin/env python3
"""Item 244 (pasada de estética): arma la lámina de aprobación, un HTML autocontenido que se abre con doble clic.
    python3 herramientas/estetica-244/armar_lamina.py <trabajo> <destino>
<trabajo> trae lo que dejan capturar.js (antes/, despues/), animar.js (anim-antes/, anim-despues/), medir_lenguaje.js
(lenguaje-antes2.json, lenguaje-despues.json), peso.py (peso.json), las decisiones (dec/) y los originales de Higgsfield (hf/).
<destino> es la carpeta de la lámina (index.html). Las imágenes van dentro del HTML, en WebP."""
import base64, glob, html, io, json, os, sys
from PIL import Image, ImageChops, ImageStat
T, DEST = sys.argv[1:3]
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def b64(datos, tipo): return f'data:{tipo};base64,' + base64.b64encode(datos).decode()
def webp(im, ancho, q=72):
    im = im.convert('RGB'); 
    if im.width > ancho: im = im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=5); return b64(b.getvalue(), 'image/webp')
def captura(carpeta, nombre, w):
    f = os.path.join(T, carpeta, f'{nombre}-{w}.jpg')
    return Image.open(f) if os.path.exists(f) else None
def cambio(a, b):
    """Mayor diferencia media en una grilla de 12×8: distingue un dibujo cambiado del vaivén de las nubes."""
    if a is None or b is None: return 0
    a = a.convert('L').resize((240, 160)); b = b.convert('L').resize((240, 160)); d = ImageChops.difference(a, b); m = 0
    for i in range(12):
        for j in range(8): m = max(m, ImageStat.Stat(d.crop((i * 20, j * 20, i * 20 + 20, j * 20 + 20))).mean[0])
    return m
def anim(carpeta, nombre, w, ancho, tope=70):
    d = os.path.join(T, carpeta, f'{nombre}-{w}')
    if not os.path.exists(os.path.join(d, 'tiempos.json')): return None
    ts = json.load(open(os.path.join(d, 'tiempos.json')))
    if len(ts) > tope: paso = len(ts) / tope; ts = [ts[int(i * paso)] for i in range(tope)]
    cu = [Image.open(os.path.join(d, f)).convert('RGB') for f, _ in ts]
    cu = [c.resize((ancho, round(c.height * ancho / c.width)), Image.LANCZOS) for c in cu]
    dur = [max(40, ts[i + 1][1] - ts[i][1]) for i in range(len(ts) - 1)] + [900]
    b = io.BytesIO(); cu[0].save(b, 'WEBP', save_all=True, append_images=cu[1:], duration=dur, loop=0, quality=58, method=4)
    return b64(b.getvalue(), 'image/webp')
def fuente(ruta): return b64(open(os.path.join(RAIZ, ruta), 'rb').read(), 'font/woff2')
E = html.escape

SITIO = [('bienvenida', 'Bienvenida'), ('inicio', '«¿Cómo querés entrar hoy?»'), ('descubrir', '«¿Quién sos hoy?»'), ('grados', '«Elegí tu grado»'), ('mapa1', 'Mapa de 1.º'), ('mapa1-cartel', 'Mapa de 1.º · cartel de un lugar'),
         ('mapa2', 'Mapa de 2.º'), ('proyectar', 'Proyectar (docentes)'), ('guias', 'Guías docentes'), ('acompanar', 'Acompañar (familias)'), ('estarcerca', 'Estar cerca'), ('habitar', 'Habitar lo digital')]
JUEGOS = [('1g-m01', '1.º M1 · Tesoros en el Iberá'), ('1g-m02', '1.º M2 · Una pista, una aventura'), ('1g-m03', '1.º M3 · En el camalotal'),
          ('2g-m01', '2.º M1 · ¡Cuidado con el tronco que respira!'), ('2g-m02', '2.º M2 · Misión en las alturas'), ('2g-m03', '2.º M3 · Adivina adivinador')]
estado = json.load(open(os.path.join(T, 'estado.json'))) if os.path.exists(os.path.join(T, 'estado.json')) else {}

def par(nombre, titulo, nota=''):
    filas = ''
    for w, ancho in ((1366, 760), (390, 300)):
        a, d = captura('antes', nombre, w), captura('despues', nombre, w)
        if a is None or d is None: continue
        filas += (f'<div class="fila f{w}"><figure><img loading="lazy" src="{webp(a, ancho)}" alt="Antes, {w} px"><figcaption>Antes · {w} px</figcaption></figure>'
                  f'<figure><img loading="lazy" src="{webp(d, ancho)}" alt="Después, {w} px"><figcaption>Después · {w} px</figcaption></figure></div>')
    return f'<article class="par"><h3>{E(titulo)}</h3>{"<p>" + nota + "</p>" if nota else ""}{filas}</article>'

NOTAS = {
 'bienvenida': 'El paisaje de día (agua turquesa, lapacho rosa) pasa a ser el mismo estero del atardecer de los juegos, pintado por el mismo código. Los ocho amigos son ahora los mismos dibujos que aparecen dentro de los juegos, con sombra de contacto.',
 'inicio': 'El dibujo de la puerta Descubrir es el estero de los juegos; las fotos de Proyectar y Acompañar reciben la luz del atardecer.',
 'descubrir': 'Mismo fondo que los juegos. Los seis compañeros con el acabado de la Yrupe H1. El renglón de ayuda lleva papel detrás para leerse sobre el cielo.',
 'grados': 'Mismo fondo. Las tarjetas no cambian.',
 'mapa1': 'El mapa queda sobre el estero de los juegos: al entrar a un juego la luz ya no cambia. Los nombres de los lugares no se tocaron (decisión 3).',
 'mapa2': 'Igual que el mapa de 1.º.',
 'proyectar': 'Sólo medidas: botones y pestañas de 46 px de alto y ningún texto menor a 16 px.', 'guias': 'Etiquetas y filtros a 16 px; pestañas de 46 px.',
 'acompanar': 'Sólo medidas.', 'estarcerca': 'Etiquetas a 16 px.', 'habitar': 'Subtítulos de las pestañas y rótulos de grupo a 16 px.',
}
# ---- por pantalla
sec_sitio = ''.join(par('sitio-' + k, t, NOTAS.get(k, '')) for k, t in SITIO)
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'capturar.js'), encoding='utf-8').read()
import re
PANT = {j: re.findall(r'"([^"]+)"', re.search(r"'%s': \['[^']+', \[(.*?)\]\]" % j, src).group(1)) for j, _ in JUEGOS}
# Pantallas donde el cambio se ve mejor (los personajes cambian en todas las que aparecen; la detección automática no sirve: las escenas se mueven)
CAMBIAN = {'1g-m01': ['P1-01', 'P1-02'], '1g-m02': ['P5-02', 'P5-03', 'P5-04'], '1g-m03': [], '2g-m01': ['P3-01', 'P5-01'], '2g-m02': ['P1-01'], '2g-m03': ['portada', 'P5-01', 'P5-02']}
QUE = {'1g-m01': 'Cambian los vecinos del estero (Yrupe, Yvy, Arandu, Ñasaindy y Mbyja).', '1g-m02': 'Cambian Yvytu (era una mona negra), Mbyja (era una víbora verde) e Yrupe, y el cielo de la palmera alta.',
       '1g-m03': 'No cambia nada a la vista: ya estaba en Sol del palmar y con los personajes del kit.', '2g-m01': 'Cambian Mbyja e Yvy en las tarjetas de quién cuenta y de quién elegir.',
       '2g-m02': 'Sólo cambia el botón de escuchar la consigna con el celular parado (de 40 a 46 px).', '2g-m03': 'Cambian Yvy (de frente y de espaldas) y Mbyja en su hueco del árbol.'}
sec_juegos = ''; resumen = []
for j, tj in JUEGOS:
    cambiadas = CAMBIAN[j]
    resumen.append((tj, len(PANT[j]), cambiadas))
    # hoja de contacto del juego entero, antes y después
    def hoja(carpeta, w, cols, tw):
        ims = [captura(carpeta, f'{j}-{p}', w) for p in PANT[j]]; ims = [i for i in ims if i is not None]
        if not ims: return ''
        th = round(ims[0].height * tw / ims[0].width); filas = (len(ims) + cols - 1) // cols
        H = Image.new('RGB', (cols * tw + (cols - 1) * 4, filas * th + (filas - 1) * 4), '#fffbef')
        for i, im in enumerate(ims): H.paste(im.resize((tw, th), Image.LANCZOS), ((i % cols) * (tw + 4), (i // cols) * (th + 4)))
        return webp(H, H.width, 62)
    sec_juegos += f'<section class="juego"><h3>{E(tj)}</h3><p>{len(PANT[j])} pantallas. {QUE[j]}</p>'
    sec_juegos += ''.join(par(f'{j}-{p}', f'{tj.split(" · ")[0]} · {p}') for p in cambiadas[:6])
    sec_juegos += f'<details><summary>Ver las {len(PANT[j])} pantallas del juego, antes y después</summary><p class="mini">Antes · 1366 px</p><img loading="lazy" class="hoja" src="{hoja("antes", 1366, 4, 330)}" alt=""><p class="mini">Después · 1366 px</p><img loading="lazy" class="hoja" src="{hoja("despues", 1366, 4, 330)}" alt=""><p class="mini">Antes · 390 px</p><img loading="lazy" class="hoja" src="{hoja("antes", 390, 9, 150)}" alt=""><p class="mini">Después · 390 px</p><img loading="lazy" class="hoja" src="{hoja("despues", 390, 9, 150)}" alt=""></details></section>'

# ---- personajes
def figura(im, alto=230):
    im = im.convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((alto * 2, alto), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=80, method=5); return b64(b.getvalue(), 'image/webp')
def viejo(ruta): return Image.open(os.path.join(T, 'sitio-antes', ruta))
PERS = [('Yrupe, la garza', 'arte/ibera/garza.webp', 'Ya existía: es la Yrupe H1 de 2.º M1, la referencia. Ahora es también la del sitio y la de 1.º M1 y M2.'),
        ('Mbyja, la yarará', 'arte/ibera/yarara.webp', 'Nueva (Nano Banana 3). Reemplaza tres dibujos distintos: el del sitio, el de 1.º M1 y 2.º y la víbora verde de 1.º M2.'),
        ('Yvytu, la mona carayá', 'arte/ibera/caraya.webp', 'Nueva, de pie, a partir de la Yvytu del kit (dorada, como la carayá hembra). Reemplaza la mona negra del sitio y de 1.º M2.'),
        ('Tatarendy, la guacamaya', 'arte/ibera/guacamayo.webp', 'Ya existía: es la del kit, aprobada el 18/12. Ahora es también la del sitio.'),
        ('Yvy, la tortuga', 'arte/ibera/tortuga.webp', 'Nueva, de frente y de espaldas (la de espaldas se usa en 2.º M3).'),
        ('Ñasaindy, la jabirú', 'arte/ibera/yabiru.webp', 'Nueva. Pico grueso y collar rojo, como el jabirú del Iberá.'),
        ('Arandu, el yaguareté', 'arte/ibera/arandu.webp', 'Nuevo. Mismas manchas y la misma cara amable.')]
sec_pers = ''.join(f'<article class="pj"><div class="duo"><figure><img src="{figura(viejo(r))}" alt=""><figcaption>Antes</figcaption></figure><figure><img src="{figura(Image.open(os.path.join(RAIZ, r)))}" alt=""><figcaption>Después</figcaption></figure></div><h4>{E(n)}</h4><p>{E(t)}</p></article>' for n, r, t in PERS)

# ---- movimiento
def mov(nombre, titulo, texto):
    out = f'<article class="par"><h3>{E(titulo)}</h3><p>{texto}</p>'
    for w, ancho in ((1366, 600), (390, 260)):
        out += f'<div class="fila f{w}">'
        for carpeta, rot in (('anim-antes', 'Antes'), ('anim-despues', 'Después')):
            a = anim(carpeta, nombre, w, ancho)
            if a: out += f'<figure><img loading="lazy" src="{a}" alt="{rot}, {w} px, animado"><figcaption>{rot} · {w} px · animado</figcaption></figure>'
        out += '</div>'
    return out + '</article>'
sec_mov = mov('bienvenida', 'El ambiente de la bienvenida', 'Antes el paisaje era un dibujo quieto. Ahora se mueve lo mismo que en los juegos y nada más: las nubes pasan despacio, el agua brilla y los pastos se hamacan apenas. Con «reducir movimiento» queda quieto.') + \
          mov('recorrido', 'De la bienvenida al mapa', 'El paso entre pantallas ya era suave (deslizamiento del navegador, que se apaga con «reducir movimiento»). Lo que cambia es que el fondo ya no salta: el estero queda quieto detrás y sólo cambian las tarjetas.')

# ---- mediciones
def totales(f):
    p = os.path.join(T, f)
    if not os.path.exists(p): return None
    d = json.load(open(p)); t = {'chico': 0, 'toque': 0, 'titulo': 0}
    for v in d.values():
        for c in t: t[c] += len(v.get(c) or {})
    return t
ta, td = totales('lenguaje-antes2.json'), totales('lenguaje-despues.json')
peso = json.load(open(os.path.join(T, 'peso.json'))) if os.path.exists(os.path.join(T, 'peso.json')) else {}
fila_peso = ''.join(f'<tr><td>{E(dict(JUEGOS)[j])}</td><td>{a/1e6:.3f} MB</td><td>{b/1e6:.3f} MB</td><td>{(b-a)/1000:+.1f} KB</td></tr>' for j, (a, b) in peso.items())
med = ''
if ta and td:
    med = f'''<table><tr><th>Qué se midió en las {len(json.load(open(os.path.join(T, "lenguaje-despues.json"))))//2} pantallas, a 390 y 1366 px</th><th>Antes</th><th>Después</th></tr>
<tr><td>Textos visibles menores a 16 px</td><td>{ta["chico"]}</td><td>{td["chico"]}</td></tr>
<tr><td>Botones y enlaces con área de toque menor a 46 px</td><td>{ta["toque"]}</td><td>{td["toque"]}</td></tr></table>'''

# ---- decisiones
def dimg(f, ancho=520):
    p = os.path.join(T, 'dec', f)
    return webp(Image.open(p), ancho, 76) if os.path.exists(p) else ''
def recorte(carpeta, nombre, w, caja, ancho):
    im = captura(carpeta, nombre, w); 
    if im is None: return ''
    k = im.width / w; return webp(im.crop(tuple(round(v * k) for v in caja)), ancho, 76)
kg = Image.open(os.path.join(T, 'dec', 'kapi-grande.png')).convert('RGBA'); kg = kg.crop(kg.getbbox())
kh = Image.open(os.path.join(RAIZ, 'herramientas/imagenes/sin-uso/arte/kit/personajes/ita-kapi.webp')).convert('RGBA')
def sobre_agua(im):
    f = Image.new('RGBA', (520, 300), '#f3b08a'); a = Image.new('RGBA', (520, 70), '#e99a86'); f.alpha_composite(a, (0, 230))
    im = im.copy(); im.thumbnail((470, 250), Image.LANCZOS); f.alpha_composite(im, ((520 - im.width) // 2, 250 - im.height)); return webp(f, 520, 80)
DEC = f'''
<article class="dec"><h3>1. AYUDA en 2.º M3</h3>
<p>En 2.º M3 el narrador dice «Arriba tenés PAUSAR, SONIDO, VOZ y AYUDA». Con el celular parado es cierto; en horizontal AYUDA está abajo. En 2.º M1 y M2 AYUDA está siempre abajo.</p>
<div class="ops"><figure><img src="{recorte('despues','2g-m03-P1-01',390,(0,0,390,130),390)}" alt=""><figcaption><b>Opción A · Subir AYUDA arriba también en M1 y M2 (y en M3 en horizontal).</b> Los tres juegos de 2.º quedan iguales y la frase grabada vale siempre. No hay que grabar nada. Así se ve hoy M3 parado.</figcaption></figure>
<figure><img src="{recorte('despues','2g-m01-P1-01',390,(0,0,390,130),390)}" alt=""><img src="{recorte('despues','2g-m01-P1-01',390,(0,620,390,740),390)}" alt=""><figcaption><b>Opción B · Dejar AYUDA abajo y volver a grabar la frase</b> sin AYUDA («Arriba tenés PAUSAR, SONIDO y VOZ»), y bajar AYUDA en M3. Así se ve hoy M1 parado: PAUSAR y VOZ arriba, y AYUDA abajo con la cara de Kapi.</figcaption></figure></div>
<p class="rec"><b>Recomiendo la A.</b> No depende de una grabación nueva, la frase queda verdadera en todas las orientaciones y arriba hay lugar para los cuatro botones de 46 px. A favor de la B: AYUDA abajo queda al alcance del pulgar y es donde está en 1.º.</p></article>

<article class="dec"><h3>2. Kapi más grande que Itá</h3>
<p>Hoy Kapi e Itá son una sola imagen del kit: no se puede agrandar a uno sin el otro. Para que Kapi mande hace falta un dibujo nuevo.</p>
<div class="ops"><figure><img src="{sobre_agua(kh)}" alt=""><figcaption><b>Opción A · Dejarlo como está.</b> El dibujo del kit que aprobaste: Itá es grande y lleva a Kapi.</figcaption></figure>
<figure><img src="{sobre_agua(kg)}" alt=""><figcaption><b>Opción B · Dibujo nuevo, Kapi un 30 % más grande.</b> Boceto hecho con Nano Banana 3 a partir del dibujo del kit (0,5 créditos). Si lo elegís, hay que redibujar también las otras dos poses de Itá (nada y asoma) para que no salte.</figcaption></figure></div>
<p class="rec"><b>Recomiendo la B.</b> Kapi es el protagonista y en el resto de la plataforma es el personaje más grande de la escena; un yacaré más chico además se lee como cría, que es lo que es Itá. Cuesta unos 2 créditos y una ronda de aprobación tuya.</p></article>

<article class="dec"><h3>3. El nombre del lugar: «La laguna» o «En el camalotal»</h3>
<p>Hoy el mapa dice «La laguna» y al tocarlo el cartel dice «En el camalotal», que es el nombre del módulo de los docentes.</p>
<div class="ops"><figure><img src="{dimg('d3-mapa-laguna-1366.jpg')}" alt=""><img src="{dimg('d3-cartel-laguna-390.jpg', 250)}" alt=""><figcaption><b>Opción A · «La laguna» en el mapa y en el cartel.</b> Nombre de lugar, corto, como «El tronco» o «El monte» del mapa de 2.º.</figcaption></figure>
<figure><img src="{dimg('d3-mapa-camalotal-1366.jpg')}" alt=""><img src="{dimg('d3-cartel-camalotal-390.jpg', 250)}" alt=""><figcaption><b>Opción B · «En el camalotal» en el mapa y en el cartel.</b> El nombre del módulo docente, igual que «Tesoros en el Iberá» y «Una pista, una aventura» en el mismo mapa.</figcaption></figure></div>
<p class="rec"><b>Recomiendo la B.</b> En el mapa de 1.º los otros dos lugares ya llevan el nombre del módulo, es el que usan las guías docentes y las familias, y nombra el camalotal, que es la vegetación propia del Iberá. El cartel ya dice «En el camalotal»: con la B sólo cambia el rótulo del mapa. Con la A habría que revisar si el cartel necesita una grabación nueva.</p></article>

<article class="dec"><h3>4. P5-02 de 2.º M3 con el celular acostado</h3>
<p>Con el celular acostado (844 × 390) la pantalla de las dos listas se achica entera y la letra queda en 12 px. Parado y en computadora está bien.</p>
<div class="ops una"><figure><img src="{dimg('d4-hoy-844.jpg', 844)}" alt=""><figcaption><b>Opción A · Dejar la escena y pedir que giren el celular</b> en esta pantalla, con un cartel de Kapi («Girá el teléfono»). Así se ve hoy: 12 px.</figcaption></figure>
<figure><div class="maq"><div class="maq-l"><b>PISTAS</b><i>verde y voladora</i><i>gruesa y parda</i><i>peluda y saltarina</i><i>manchada y atenta</i><i>silenciosa y paciente</i></div><div class="maq-l"><b>CIERRE QUE RIMA</b><i>me arrastro entre las hojas</i><i>vuelo bajito como un pajarito</i><i>me enrosco al sol como un caracol</i><i>me escondo en un hueco hondo</i><i>me deslizo como un rizo</i></div><div class="maq-p">Primero tocá y escuchá una opción de cada lista.</div></div><figcaption><b>Opción B · Distribución propia para el celular acostado.</b> Esquema a tamaño real (letra de 16 px, renglones de 46 px): las dos listas ocupan todo el alto, el árbol queda detrás y la consigna baja a la franja de papel, al lado de AYUDA.</figcaption></figure></div>
<p class="rec"><b>Recomiendo la B.</b> Un chico no debería tener que girar el aparato en una sola pantalla; con las listas a todo el alto entran los diez renglones a 16 px y con 46 px de toque. No necesita arte nuevo.</p></article>'''

css = f'''@font-face{{font-family:Grandstander;font-weight:700;src:url({fuente('modulos/recursos-1g-m01/fuentes/grandstander-700.woff2')}) format("woff2")}}
@font-face{{font-family:Andika;font-weight:100 900;src:url({fuente('fuentes/andika-700.woff2')}) format("woff2")}}
:root{{--papel:#fffbef;--tinta:#153f40;--suave:#365653;--marco:#a4cdbb;--lapacho:#ffce54;--estero:#106760}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--papel);color:var(--tinta);font:600 17px/1.5 Andika,system-ui,sans-serif}}
main{{max-width:1500px;margin:auto;padding:24px clamp(14px,3vw,40px) 80px}}
h1,h2,h3,h4{{font-family:Grandstander,system-ui,sans-serif;line-height:1.12;margin:0 0 .4em}}h1{{font-size:clamp(30px,4.4vw,52px)}}h2{{font-size:clamp(25px,3vw,36px);margin-top:1.8em;padding-top:.7em;border-top:4px solid var(--marco)}}h3{{font-size:22px}}h4{{font-size:19px}}
p{{margin:.3em 0 .8em;max-width:78ch}}.mini{{font-size:16px;color:var(--suave);margin:.8em 0 .2em}}
nav{{position:sticky;top:0;z-index:5;background:var(--papel);border-bottom:3px solid var(--marco);padding:8px clamp(14px,3vw,40px);display:flex;gap:8px;flex-wrap:wrap}}
nav a{{display:inline-flex;align-items:center;min-height:46px;padding:0 14px;border:3px solid var(--tinta);border-radius:99px;background:#fff;color:var(--tinta);text-decoration:none;font:700 16px Grandstander,sans-serif;box-shadow:0 3px 0 var(--tinta)}}
.caja{{background:#fff;border:3px solid var(--marco);border-radius:18px;padding:16px 20px;margin:14px 0}}
.par,.juego,.dec{{background:#fff;border:3px solid var(--marco);border-radius:18px;padding:16px;margin:16px 0}}.juego .par{{border-width:2px}}
.fila{{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start}}figure{{margin:0}}figure img{{display:block;max-width:100%;height:auto;border-radius:10px;border:2px solid var(--tinta)}}figcaption{{font-size:16px;color:var(--suave);margin-top:4px;max-width:60ch}}
.f1366,.f390{{display:grid;gap:12px;margin-bottom:12px}}.f1366{{grid-template-columns:1fr 1fr}}.f390{{grid-template-columns:repeat(2,minmax(0,300px))}}.v1366{{flex:1 1 420px;max-width:600px}}.v390{{flex:0 1 230px}}.hoja{{display:block;max-width:100%;height:auto;border-radius:8px;border:2px solid var(--marco)}}
details summary{{cursor:pointer;min-height:46px;display:flex;align-items:center;font:700 17px Grandstander,sans-serif;color:var(--estero)}}
table{{border-collapse:collapse;margin:10px 0;background:#fff}}td,th{{border:2px solid var(--marco);padding:8px 12px;text-align:left;font-size:16px}}th{{font-family:Grandstander,sans-serif;background:#e8f4df}}
.pjs{{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}}.pj{{background:#fff;border:3px solid var(--marco);border-radius:18px;padding:14px}}.duo{{display:flex;gap:10px;align-items:flex-end;justify-content:space-around;background:linear-gradient(#ffd9a8,#f6efcc 60%,#b9dc7a 61%);border-radius:12px;padding:12px 8px 8px;min-height:200px}}.duo figure img{{border:0;border-radius:0;max-height:170px;width:auto}}.duo figcaption{{text-align:center;color:var(--tinta);font-weight:700}}.pj p{{font-size:16px;margin:0}}
.sw{{display:flex;gap:8px;flex-wrap:wrap}}.sw span{{display:grid;place-items:end start;width:118px;height:74px;border-radius:12px;border:2px solid var(--tinta);padding:5px 7px;font-size:16px;font-weight:700}}
.ops{{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;align-items:start}}.ops figure img{{margin-bottom:6px}}.rec{{background:#fff1bc;border:3px solid var(--tinta);border-radius:14px;padding:10px 14px;max-width:none}}
.btn{{display:inline-flex;align-items:center;gap:.4em;min-height:54px;padding:0 22px;border:3px solid var(--tinta);border-radius:99px;background:var(--lapacho);color:var(--tinta);font:700 20px Grandstander,sans-serif;text-decoration:none;box-shadow:0 5px 0 #d89622,0 5px 0 3px var(--tinta)}}
.maq{{width:844px;height:390px;border:2px solid var(--tinta);border-radius:10px;background:linear-gradient(#2a2440,#243a33);display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 54px;gap:6px 30px;padding:8px 40px 0;overflow:hidden;margin-bottom:6px}}
.maq-l{{display:flex;flex-direction:column;gap:4px;justify-content:center}}.maq-l b{{font:700 16px Grandstander,sans-serif;color:#fff;background:#106760;border-radius:99px;padding:2px 14px;align-self:center}}.maq-l i{{font:700 16px/46px Andika,sans-serif;font-style:normal;height:46px;background:#fffbef;border:2px solid #153f40;border-radius:23px;padding:0 14px;white-space:nowrap;overflow:hidden}}
.maq-p{{grid-column:1/3;background:#fffbef;margin:0 -40px;padding:0 20px 0 150px;display:flex;align-items:center;font:700 16px Andika,sans-serif}}
.ops.una{{grid-template-columns:1fr}}.ops.una figure{{overflow-x:auto}}
ul{{margin:.3em 0 .8em;padding-left:1.2em;max-width:80ch}}li{{margin:.25em 0}}'''

pruebas = estado.get('pruebas', 'Las pruebas largas (verificar, gestos, fase B, voces y quién habla) se corren después de tu aprobación, antes de pasar a main.')
doc = f'''<!DOCTYPE html><html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Estética coherente · lámina para Isaac · 19/12/2026</title><style>{css}</style></head><body>
<nav><a href="#resumen">Resumen</a><a href="#lenguaje">Lenguaje visual</a><a href="#personajes">Personajes</a><a href="#pantallas">Antes y después</a><a href="#movimiento">Movimiento</a><a href="#decisiones">4 decisiones</a><a href="#falta">Lo que falta</a></nav>
<main>
<h1>Estética coherente en toda la plataforma</h1>
<p>Lámina para que Isaac apruebe · item 244 · 19/12/2026 · hecha con Fable 5.2. Nada de esto pasó a main: espera tu visto bueno.</p>
<section id="resumen"><div class="caja"><h3>Qué propone esta pasada</h3><ul>
<li><b>Un solo lugar.</b> La bienvenida, «¿Quién sos hoy?», «Elegí tu grado» y los dos mapas usan ahora el mismo estero «Sol del palmar» de los seis juegos, pintado por el mismo código. Al entrar a un juego ya no cambia la luz (era la decisión 5).</li>
<li><b>Un solo dibujo por personaje.</b> Mbyja, Yvy, Ñasaindy, Arandu e Yvytu se redibujaron con el acabado de la Yrupe H1 y son los mismos en el sitio y en los juegos. Yrupe y Tatarendy del sitio pasan a ser las de los juegos.</li>
<li><b>Medidas.</b> Ningún texto menor a 16 px y áreas de toque de 46 px o más, también en las zonas de docentes y familias.</li>
<li><b>Peso.</b> La pasada prácticamente no suma (entre −2 y +3 KB por juego): los dibujos nuevos se compensaron sacando las dos orillas de respaldo, y la bienvenida ya no baja su pintura de día (45 a 116 KB menos al abrir el sitio).</li>
<li><b>Lo que no se tocó:</b> las voces, los textos, las consignas y la mecánica de los juegos; la animación del habla (la prueba de Kapi y Tatarendy sigue esperando tu aprobación y no se extendió); y las cuatro decisiones chicas, que están al final con sus dos opciones.</li></ul>
<p style="display:flex;gap:14px;flex-wrap:wrap"><a class="btn" href="juego/sitio/index.html">▶ Recorrer la propuesta desde la bienvenida</a><a class="btn" style="background:#fff;box-shadow:0 5px 0 var(--marco),0 5px 0 3px var(--tinta)" href="juego/index.html">▶ Ir directo a los seis juegos</a></p><p class="mini">Las dos se abren con doble clic, sin servidor ni internet. Suenan las voces: bajá el volumen si hace falta.</p>
<p class="mini">Higgsfield: {estado.get('creditos', '3,5')} créditos de un tope de 60 (Nano Banana 3, 0,5 cada imagen: Mbyja, Yvy de frente y de espaldas, Ñasaindy, Arandu, Yvytu de pie y el boceto de la decisión 2). Saldo: de 8988 a {estado.get('saldo', '8984,5')}. Los originales están en <code>higgsfield-originales/</code>.</p></div>
<h3>Inventario</h3>
<p>Se revisaron {len(SITIO)+1} pantallas del sitio y {sum(len(v) for v in PANT.values())} de los seis juegos, cada una a 390 y a 1366 px.</p>
<table><tr><th>Juego</th><th>Pantallas</th><th>Dónde se ve mejor el cambio</th></tr>{''.join(f'<tr><td>{E(t)}</td><td>{n}</td><td>{", ".join(c) if c else "no cambia a la vista"}</td></tr>' for t, n, c in resumen)}</table>
{med}
<p class="mini">El medidor cuenta el área real de toque (incluye el margen invisible que ya tenían algunos botones). {estado.get('nota_medida', '')}</p>
<h3>Peso de cada juego (todo lo que baja para jugarlo sin internet)</h3>
<table><tr><th>Juego</th><th>Antes</th><th>Después</th><th>Diferencia</th></tr>{fila_peso}</table>
<p class="mini">{estado.get('nota_peso', 'Cuatro juegos ya pasaban los 4 MB antes de esta pasada; bajarlos es el trabajo del item 242. Esta pasada los deja como estaban (entre −2 y +3 KB).')}</p>
<p class="mini">{pruebas}</p></section>

<h2 id="lenguaje">El lenguaje visual, en una página</h2>
<div class="caja"><h3>Paleta y luz: Sol del palmar</h3><div class="sw"><span style="background:#a178ae;color:#fff">cielo alto</span><span style="background:#fc8d70">cielo</span><span style="background:#ffcf68">sol</span><span style="background:#da7960">monte lejano</span><span style="background:#854455;color:#fff">orilla</span><span style="background:#b9dc7a">pasto de estero</span><span style="background:#fffbef">papel</span><span style="background:#153f40;color:#fff">tinta</span><span style="background:#ffce54">lapacho (acción)</span><span style="background:#106760;color:#fff">estero</span></div>
<h3 style="margin-top:1em">Trazo</h3><p>Contorno marrón oscuro parejo, color plano con un tono de sombra, ojos grandes con brillo, uniones limpias y sombra de contacto debajo de cada personaje. La referencia es la Yrupe H1.</p>
<h3>Tipografía y botones</h3><p>Grandstander en títulos y botones, Andika en textos, nunca menos de 16 px. Botones redondeados con canto (se hunden al tocarlos), amarillo lapacho para la acción principal, papel para el resto; ninguno rojo; 46 px o más de toque. Los íconos de los juegos son las semillas del kit.</p>
<h3>Escenario</h3><p>El estero pintado por código: palmar de yatay y caranday, monte de orilla con timbó, sauce y ceibo, embalsados, camalotes con flor lila (nunca irupé), juncos, pirí y pajonal, en capas, con el sol bajo y su reflejo. Animación ambiental liviana: nubes, brillo del agua y pastos; se apaga con «reducir movimiento».</p></div>

<h2 id="personajes">Personajes: un solo dibujo, con el acabado de la Yrupe H1</h2>
<div class="pjs">{sec_pers}</div>
<p class="mini">Kapi no cambia (es el tuyo, sin binoculares y nunca triste). Los videos viejos de los compañeros que ya no usaba ninguna pantalla no se tocaron.</p>

<h2 id="pantallas">Antes y después, pantalla por pantalla</h2>
<h3>El sitio</h3>{sec_sitio}
<h3 style="margin-top:1.4em">Los seis juegos</h3>
<p>Los juegos ya estaban en Sol del palmar. Lo que cambia en ellos son los personajes (los mismos del sitio), el botón de escuchar la consigna (de 40 a 46 px con el celular parado) y, en 1.º M2, el cielo de la palmera alta (antes se veía una franja violeta cortada arriba).</p>
{sec_juegos}

<h2 id="movimiento">Movimiento</h2>{sec_mov}

<h2 id="decisiones">Las cuatro decisiones chicas</h2>
<p>No están aplicadas. Cada una tiene sus dos opciones y mi recomendación; decime A o B en cada una.</p>{DEC}

<h2 id="falta">Lo que falta y lo que conviene saber</h2>
<div class="caja"><ul>{''.join('<li>' + x + '</li>' for x in estado.get('falta', []))}</ul></div>
</main></body></html>'''
os.makedirs(DEST, exist_ok=True)
open(os.path.join(DEST, 'index.html'), 'w', encoding='utf-8').write(doc)
print(f'{os.path.join(DEST, "index.html")}: {len(doc)/1e6:.1f} MB')
for t, n, c in resumen: print(t, n, c)
