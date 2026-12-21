#!/usr/bin/env python3
"""Arma la lámina del pulido 2 de 2.º M02 en un solo HTML (item 207).

    python3 armar_lamina.py <antes> <despues> [salida.html]

<antes> y <despues> son carpetas con las capturas de capturar.js (<pantalla>-<ancho>.png): el pulido 1
(commit 17903a8) y este pulido. Las imágenes y las fuentes quedan dentro del archivo.
"""
import base64, json, pathlib, subprocess, sys, tempfile

AQUI = pathlib.Path(__file__).resolve().parent
RAIZ = AQUI.parents[2]
ANTES, DESPUES = (pathlib.Path(p) for p in sys.argv[1:3])
SALIDA = pathlib.Path(sys.argv[3]) if len(sys.argv) > 3 else AQUI / 'index.html'
BASE = '17903a8'
ANCHOS = [390, 768, 1024, 1366]
KIT = 'arte/kit/personajes/'
TATA = 'Tatarendy es la pieza nueva del kit: provisoria.'

# sección, título, clave de la captura y nota de la pantalla
PANTALLAS = [
    ('Inicio', 'Misión en las alturas', 'portada', 'Dos palmeras en lugar de cuatro. En tablet parada el sol vuelve a ser redondo.'),
    ('Desafío 1', 'Yvytu baja de la copa', 'P1-01i', ''),
    ('Desafío 1', 'Sumas que dan 10', 'P1-01', 'En vertical, el panel de dieces pasa a dos filas con letra de 16 px.'),
    ('Desafío 2', 'Los alguaciles y las dos ramas', 'P2-01', 'En vertical, los carteles de los alguaciles crecen.'),
    ('Desafío 2', 'Cada alguacil con su cuenta', 'P2-02', ''),
    ('Desafío 3', 'Tatarendy llega a la rama', 'P3-01', TATA),
    ('Desafío 3', 'Tres caminos para 8 + 5', 'P3-02', 'En vertical, las tarjetas ocupan todo el ancho y se leen. ' + TATA),
    ('Desafío 3', 'Los tres caminos, resueltos', 'P3-04', 'En vertical, cada tarjeta queda al lado de su dibujo, con letra de 16 px. ' + TATA),
    ('Desafío 4', 'Sumas que ayudan a sumar', 'P4-01', TATA),
    ('Desafío 4', '6 + 5 con una suma conocida', 'P4-02', '«Suma conocida» sube a 16 px en vertical. ' + TATA),
    ('Desafío 4', '6 + 7 con una suma conocida', 'P4-04', 'La lista de resueltas sube a 16 px en vertical. ' + TATA),
    ('Desafío 5', 'Los saltos que pasan por el 10', 'P5-01', TATA),
    ('Desafío 5', '16 + 8 pasando por el 20', 'P5-02', 'En vertical el horizonte sube: más estero, menos cielo. ' + TATA),
    ('Desafío 5', '9 + 8 pasando por el 10', 'P5-03', TATA),
    ('Desafío 5', '17 + 6 en dos saltos', 'P5-04', TATA),
    ('Cierre', 'Misión cumplida', 'P5-05', 'Tatarendy al lado de Kapi, a 75 unidades. El cartel final se lee en vertical. ' + TATA),
]


def dato(ruta, tipo='image/webp'):
    return f'data:{tipo};base64,' + base64.b64encode(pathlib.Path(ruta).read_bytes()).decode()


def webp(png, calidad=72):
    with tempfile.NamedTemporaryFile(suffix='.webp') as t:
        subprocess.run(['cwebp', '-quiet', '-q', str(calidad), '-m', '6', str(png), '-o', t.name], check=True)
        return dato(t.name)


def git(*a):
    return subprocess.run(['git', '-C', str(RAIZ), *a], capture_output=True, text=True).stdout


def precarga(rev=None):
    ruta = 'modulos/recursos-2g-m02/precarga.json'
    rutas = json.loads(git('show', f'{rev}:{ruta}') if rev else (RAIZ / ruta).read_text())['rutas']
    if rev:
        return sum(int(git('cat-file', '-s', f'{rev}:{r.split("?")[0]}') or 0) for r in rutas)
    return sum((RAIZ / r.split('?')[0]).stat().st_size for r in rutas)


def peso(ruta, rev=None):
    return int(git('cat-file', '-s', f'{rev}:{ruta}') or 0) if rev else (RAIZ / ruta).stat().st_size


mb = lambda b: f'{b / 1e6:.3f}'.replace('.', ',') + ' MB'
kb = lambda b: f'{b / 1e3:.1f}'.replace('.', ',') + ' KB'
antes, hoy = precarga(BASE), precarga()
posada, vuelo = peso(KIT + 'tatarendy-posada.webp'), peso(KIT + 'tatarendy-vuelo.webp')
sale = sum(peso(r) for r in ['modulos/recursos-1g-m01/img/tata-c-parada.webp', 'modulos/recursos-1g-m01/img/tata-c-cara.webp', 'modulos/recursos-2g-m02/img/d936d708d6231e4a.webp'])
filas = [f'<li>Precarga del módulo: de {antes:,} a {hoy:,} bytes ({hoy - antes:+,} bytes). Límite, 5 MB.</li>'.replace(',', '.'),
         f'<li>Entran: Tatarendy posada, {kb(posada)}; Tatarendy en vuelo, {kb(vuelo)}; la pose de trepar de Yvytu, que ya era del kit, {kb(peso(KIT + "yvytu-trepa.webp"))}.</li>',
         f'<li>Salen de la precarga la tira piloto, su cara y el vuelo anterior: {kb(sale)}.</li>']
for nombre, ruta in [('El juego (HTML)', 'modulos/2G-M02-mision-en-las-alturas.html'), ('El ibapoy', 'js/ibapoy.js'), ('El estero', 'js/escenario-camalotal.js')]:
    filas.append(f'<li>{nombre}: de {kb(peso(ruta, BASE))} a {kb(peso(ruta))}.</li>')
filas.append('<li>Se quitaron 5 KB de estilos y animaciones del prototipo sin uso, para compensar.</li>')
filas.append('<li>La pose de sorpresa de Kapi (21,5 KB) no entró: subía la precarga. Kapi alterna las dos poses que ya cargaba.</li>')
archivos = [f'<li><code>{KIT}tatarendy-posada.webp</code> · 2800 × 420 · {kb(posada)} · WebP sin pérdida</li>',
            f'<li><code>{KIT}tatarendy-vuelo.webp</code> · 1860 × 600 · {kb(vuelo)} · WebP sin pérdida</li>',
            f'<li>Las dos juntas, {kb(posada + vuelo)}. La tira piloto con su cara y el vuelo anterior pesaban {kb(sale)}.</li>']


def cuadro(clase, n, total, pie, extra=''):
    x = 0 if total == 1 else 100 * n / (total - 1)
    return f'<figure><div class="cq {clase}" style="background-position-x:{x:.4g}%{extra}"></div><span>{pie}</span></figure>'


def img(ruta, alto, pie, estilo=''):
    return f'<figure><img alt="" src="{dato(RAIZ / ruta)}" style="height:{alto}px;{estilo}"><span>{pie}</span></figure>'


def recorte(ruta, caja, alto, pie):
    """Un cuadro de una tira vieja, recortado para la comparación."""
    from PIL import Image
    with tempfile.NamedTemporaryFile(suffix='.png') as t:
        Image.open(RAIZ / ruta).crop(caja).save(t.name)
        return f'<figure><img alt="" src="{webp(t.name, 90)}" style="height:{alto}px"><span>{pie}</span></figure>'


U = 2.32  # px de la lámina por unidad del kit en la comparación (Kapi 100 u = 232 px)
poses = ''.join(cuadro('pos kit', i, 5, f'<b>{n}</b>posada · cuadro {i + 1}') for i, n in enumerate(['Quieta', 'Habla', 'Parpadea', 'Alas arriba', 'Alas abiertas'])) \
    + ''.join(cuadro('vue kit', i, 3, f'<b>{n}</b>vuelo · cuadro {i + 1}') for i, n in enumerate(['Alas arriba', 'Alas al medio', 'Alas abajo']))
k = 75 * U / 348
elenco = img(KIT + 'kapi-mira.webp', round(100 * U), '<b>Kapi</b>100 u') \
    + f'<figure><div class="cq pos" style="--k:{k:.4f}"></div><span><b>Tatarendy</b>75 u · provisoria</span></figure>' \
    + f'<figure><div class="cq vue" style="--k:{k:.4f};margin-bottom:{round(40 * U)}px"></div><span><b>En vuelo</b>mismo cuerpo · provisoria</span></figure>' \
    + recorte(KIT + 'yvytu-saluda.webp', (0, 0, 380, 333), round(92 * U), '<b>Yvytu</b>92 u') \
    + img(KIT + 'carpincho-b.webp', round(92 * U), '<b>Carpincho B</b>92 u') \
    + img(KIT + 'tero.webp', round(57 * U), '<b>Tero</b>57 u')
piloto = recorte('modulos/recursos-1g-m01/img/tata-c-parada.webp', (0, 0, 271, 240), round(75 * U), '<b>Tira piloto</b>la que se reemplaza') \
    + f'<figure><div class="cq pos" style="--k:{k:.4f}"></div><span><b>Pieza del kit</b>provisoria</span></figure>' \
    + img('modulos/recursos-2g-m02/img/d936d708d6231e4a.webp', round(72 * U), '<b>Vuelo anterior</b>se reemplaza') \
    + f'<figure><div class="cq vue" style="--k:{k:.4f}"></div><span><b>Vuelo del kit</b>provisorio</span></figure>'
vivo = '<figure><div class="rama"><div class="cq pos chico a-par"></div></div><span><b>Parpadea</b></span></figure>' \
    + '<figure><div class="rama"><div class="cq pos chico a-pico"></div></div><span><b>Habla</b></span></figure>' \
    + '<figure><div class="rama"><div class="cq pos chico a-ale" style="background-position-x:75%"></div></div><span><b>Aletea posada</b></span></figure>' \
    + '<figure><div class="cq vue chico a-vue"></div><span><b>Vuela</b></span></figure>'

pantallas = []
for seccion, titulo, clave, _ in PANTALLAS:
    pantallas.append([seccion, titulo, [webp(ANTES / f'{clave}-{a}.png') for a in ANCHOS], [webp(DESPUES / f'{clave}-{a}.png') for a in ANCHOS]])
html = ((AQUI / 'plantilla.html').read_text(encoding='utf-8')
        .replace('/*GRANDSTANDER*/', dato(RAIZ / 'modulos/recursos-1g-m01/fuentes/grandstander-700.woff2', 'font/woff2'))
        .replace('/*NUNITO*/', dato(RAIZ / 'fuentes/nunito-latin-600-normal.woff2', 'font/woff2'))
        .replace('/*YVYTU*/', dato(RAIZ / KIT / 'yvytu-colgada.webp'))
        .replace('/*POSADA*/', dato(RAIZ / KIT / 'tatarendy-posada.webp')).replace('/*VUELO*/', dato(RAIZ / KIT / 'tatarendy-vuelo.webp'))
        .replace('/*POSES*/', poses).replace('/*ELENCO*/', elenco).replace('/*PILOTO*/', piloto).replace('/*VIVO*/', vivo)
        .replace('/*ARCHIVOS*/', '\n'.join(archivos))
        .replace('/*PESO*/', f'{mb(hoy)} de 5 MB').replace('/*PESO_ANTES*/', mb(antes))
        .replace('/*PESOS*/', '\n'.join(filas))
        .replace('/*PANTALLAS*/', json.dumps(pantallas, ensure_ascii=False))
        .replace('/*NOTAS*/', json.dumps([n for *_, n in PANTALLAS], ensure_ascii=False)))
assert '/*' not in html.split('<script>')[0].split('</style>')[1], 'queda una marca sin reemplazar'
SALIDA.write_text(html, encoding='utf-8')
print(f'{SALIDA} · {SALIDA.stat().st_size / 1e6:.2f} MB · {len(pantallas)} pantallas × {len(ANCHOS)} anchos')
print(f'precarga: {antes} → {hoy} bytes')
