#!/usr/bin/env python3
"""Pendientes chicos (20/12/2026) · lámina «barras y textos»: antes y después, autocontenida (las fotos van adentro).

  python3 herramientas/pendientes-chicos/armar_lamina.py <antes> <antes-adel> <después> <después-adel> <salida.html>

<antes> y <después>: capturas de medir.js con VISTAS=844x390,390x844,1366x768 (o al menos 390x844 y 1366x768).
<antes-adel> y <después-adel>: capturas de medir.js con VISTAS=844x390 TRAS_ADELANTAR=1 (traen medidas.json).
Los datos de la lámina quedan en herramientas/pendientes-chicos/datos.json.
"""
import base64, collections, io, json, os, sys
from PIL import Image

ANTES, ANTES_A, DESP, DESP_A, SALIDA = sys.argv[1:6]
AQUI = os.path.dirname(os.path.abspath(__file__))
NOMBRES = {'1g-m01': '1.º M1 · Tesoros en el Iberá', '1g-m02': '1.º M2 · Una pista, una aventura', '1g-m03': '1.º M3 · En el camalotal',
           '2g-m01': '2.º M1 · ¡Cuidado con el tronco que respira!', '2g-m02': '2.º M2 · Misión en las alturas', '2g-m03': '2.º M3 · Adiviná, adivinador'}
ANCHO = {'844x390': 760, '1366x768': 760, '390x844': 300}


def foto(carpeta, nombre):
    ruta = os.path.join(carpeta, nombre + '.jpg')
    if not os.path.exists(ruta):
        return None
    im = Image.open(ruta).convert('RGB')
    vista = nombre.split('-')[-1].replace('+adel', '')
    a = ANCHO[vista]
    im = im.resize((a, round(im.height * a / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=74, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


def par(nombre, antes, desp, pie=''):
    a, d = foto(antes, nombre), foto(desp, nombre)
    vista = nombre.split('-')[-1].replace('+adel', '')
    cl = 'par parado' if vista == '390x844' else 'par'
    def fig(src, rot):
        return f'<figure><figcaption>{rot}</figcaption>' + (f'<img src="{src}" alt="">' if src else '<p class="falta">sin captura</p>') + '</figure>'
    return f'<div class="{cl}">{fig(a, "Antes")}{fig(d, "Después")}' + (f'<p class="pie">{pie}</p>' if pie else '') + '</div>'


def cuenta(arch):
    d = json.load(open(arch)); por = collections.OrderedDict((j, [0, 0, 0]) for j in NOMBRES)
    for k, v in d.items():
        j = k[:6]
        if j not in por or '844x390' not in k: continue
        n = len(v.get('chico', {})); por[j][0] += 1; por[j][1] += 1 if n else 0; por[j][2] += n
    return por


antes, desp = cuenta(os.path.join(ANTES_A, 'medidas.json')), cuenta(os.path.join(DESP_A, 'medidas.json'))
filas = ''.join(f'<tr><td>{NOMBRES[j]}</td><td>{antes[j][0]}</td><td>{antes[j][2]} en {antes[j][1]}</td><td><b>{desp[j][2]}</b> en {desp[j][1]}</td></tr>' for j in NOMBRES)
tot_a, tot_d = sum(v[2] for v in antes.values()), sum(v[2] for v in desp.values())
est = sum(v[0] for v in antes.values())

ACOSTADO = [
    ('1g-m01', [('portada-844x390', 'La portada: el texto de abajo sube a 16 px.'), ('P3-02-844x390+adel', 'La etiqueta de LISTO apagado pasa de 15 a 19 px.')]),
    ('1g-m02', [('P3-02-844x390+adel', ''), ('P4-03-844x390+adel', ''), ('P5-04-844x390+adel', '')]),
    ('1g-m03', [('patitos-844x390+adel', ''), ('mariposas-844x390+adel', ''), ('niebla-844x390+adel', ''), ('cuadros-844x390', 'La libreta: los rótulos de los cuadros van en dos líneas y ya no se pisan.')]),
    ('2g-m01', [('P4-02-844x390+adel', ''), ('P4-01-844x390+adel', ''), ('P5-02jugando-844x390', 'P5-02 a mitad de la partida: las cajas van en columna y las doce frases en tres columnas.')]),
    ('2g-m02', [('P1-01jugando-844x390', 'El tablero durante la partida: el panel «Dieces» se ensancha y cada cuenta entra en una línea a 16 px.'), ('P3-02-844x390+adel', ''), ('P5-05-844x390+adel', '')]),
    ('2g-m03', [('P3-02-844x390+adel', ''), ('P4-05-844x390+adel', ''), ('P4-06-844x390+adel', '')]),
]
OTRAS = [('1g-m01', 'P3-02'), ('1g-m02', 'P3-02'), ('1g-m03', 'patitos'), ('2g-m01', 'P4-02'), ('2g-m02', 'P3-02'), ('2g-m03', 'P4-05')]


def dir_de(nombre, es_antes):
    return (ANTES_A if es_antes else DESP_A) if '844x390' in nombre else (ANTES if es_antes else DESP)


def P(nombre, pie=''):
    return par(nombre, dir_de(nombre, True), dir_de(nombre, False), pie)


html = ['''<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pendientes chicos · barras y textos</title>
<style>
body{margin:0;background:#f4efe4;color:#1d3b3a;font:17px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:1600px;margin:0 auto;padding:28px 22px 80px}
h1{font-size:32px;margin:0 0 6px}h2{font-size:25px;margin:46px 0 8px;border-top:3px solid #1d3b3a;padding-top:16px}h3{font-size:20px;margin:30px 0 8px}
p{max-width:920px;margin:8px 0}
.par{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:12px 0 22px;max-width:1560px}
.par.parado{max-width:660px;display:inline-grid;margin-right:22px;vertical-align:top}
figure{margin:0}figcaption{font-weight:700;font-size:16px;margin-bottom:4px}
figure img{display:block;width:100%;height:auto;border:2px solid #1d3b3a;border-radius:8px;background:#fff}
.pie{grid-column:1/-1;margin:0;font-size:16px}
.falta{border:2px dashed #1d3b3a;border-radius:8px;padding:30px;text-align:center}
table{border-collapse:collapse;margin:12px 0}td,th{border:1px solid #1d3b3a;padding:6px 12px;text-align:left;font-size:16px}th{background:#e6dcc6}
.dato{background:#fffaf0;border:2px solid #1d3b3a;border-radius:10px;padding:10px 16px;max-width:920px;margin:12px 0}
@media(max-width:760px){.par{grid-template-columns:1fr}.par.parado{grid-template-columns:1fr 1fr}}
</style><main>
<h1>Pendientes chicos · barras y textos</h1>
<p>20/12/2026. Puntos 2, 3 y 4 de los pendientes chicos: el botón AYUDA, los textos con el celular acostado y la limpieza. Todo es estética: no cambian textos, voces, mecánica ni orden.</p>
''']
html.append(f'''<div class="dato"><b>En números.</b> Con el celular acostado (844 × 390) había {tot_a} textos por debajo de 16 px en {sum(v[1] for v in antes.values())} de {est} estados medidos; ahora hay {tot_d}. A 390 y a 1366 px las pantallas quedan como estaban, salvo AYUDA en 1.º M3 (1366), la etiqueta de LISTO apagado en 1.º M1 (de 15 a 19 px) y el rótulo del papel del cierre de 2.º M2 en escritorio (de 15 a 17 px).</div>''')

html.append('<h2>2 · AYUDA</h2><h3>1.º M3: sube a la barra de arriba, junto a VOZ</h3><p>En escritorio (1366 px) y con el celular acostado. Con el celular parado (390 px) ya estaba arriba y no cambia.</p>')
html.append(P('1g-m03-ranitas-1366x768', '1366 × 768.'))
html.append(P('1g-m03-ranitas-844x390+adel', '844 × 390 (celular acostado).'))
html.append(P('1g-m03-ranitas-390x844', '390 × 844: sin cambios.'))
html.append('<h3>2.º M3 apaisado: queda debajo de VOZ</h3><p>Se midió: al lado no cabe sin tapar el cartel de la adivinanza. El cartel llega a 1172 px del escenario (de 1280) y VOZ empieza en 1200: quedan 28 px y AYUDA necesita unos 80. Achicar el cartel lo haría más alto y pisaría la fila de respuestas. Por eso AYUDA sigue debajo de VOZ.</p>')
html.append(P('2g-m03-P1-02-1366x768', '1366 × 768: igual que antes.'))
html.append(P('2g-m03-P1-02-844x390+adel', '844 × 390: misma ubicación; el signo «?» y los textos, a 16 px.'))

html.append(f'<h2>3 · Textos a 16 px o más con el celular acostado</h2><p>Medido en cada pantalla de los seis juegos, al entrar y después de tocar ADELANTAR, a 844 × 390. Además se jugó cada juego entero en esa vista (menos 1.º M1, que ya cumplía) midiendo durante la partida.</p><table><tr><th>Juego</th><th>Estados medidos</th><th>Antes: textos chicos (y en cuántos estados)</th><th>Después</th></tr>{filas}<tr><th>Total</th><th>{est}</th><th>{tot_a}</th><th>{tot_d}</th></tr></table>')
for j, lista in ACOSTADO:
    html.append(f'<h3>{NOMBRES[j]}</h3>')
    for nombre, pie in lista:
        html.append(P(f'{j}-{nombre}', pie))

html.append('<h2>A 390 y 1366 px: como estaban</h2><p>Una pantalla por juego en cada vista, antes y después.</p>')
for j, p in OTRAS:
    html.append(f'<h3>{NOMBRES[j]}</h3>')
    html.append(P(f'{j}-{p}-390x844'))
    html.append(P(f'{j}-{p}-1366x768'))

DATOS = json.load(open(os.path.join(AQUI, 'datos-limpieza.json'))) if os.path.exists(os.path.join(AQUI, 'datos-limpieza.json')) else {}
html.append(f'''<h2>4 · Limpieza</h2>
<p><b>Dibujos viejos de Kapi sobre Itá.</b> Pasaron a <code>herramientas/imagenes/sin-uso/arte/kit/personajes/</code>: <code>ita-kapi.webp</code> e <code>ita-kapi-habla-tira.webp</code>. Ningún juego los usaba; siguen en el repositorio.</p>
<p><b>Voces que nada nombra.</b> {DATOS.get('voces_fuera', '70')} mp3 salen de la publicación y de la versión de doble clic ({DATOS.get('mb_fuera', '0,69')} MB): los 63 de 2.º M1 y 7 de 2.º M3 que estaban en el mismo caso (originales con copia nivelada que ningún texto publicado nombra). No se borró ninguno: siguen en el repositorio.</p>
<p><b>Sin tocar:</b> las cuatro frases nuevas de Tatarendy de 2.º M1, que esperan la grabación de Isaac.</p>
</main></html>''')
os.makedirs(os.path.dirname(SALIDA), exist_ok=True)
open(SALIDA, 'w').write('\n'.join(html))
json.dump({'vista': '844x390', 'antes': antes, 'despues': desp, 'total_antes': tot_a, 'total_despues': tot_d, 'estados': est}, open(os.path.join(AQUI, 'datos.json'), 'w'), ensure_ascii=False, indent=1)
print(f'{SALIDA}: {os.path.getsize(SALIDA) / 1048576:.2f} MB · antes {tot_a} · después {tot_d}')
