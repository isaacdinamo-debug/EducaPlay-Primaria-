#!/usr/bin/env python3
"""Arma la lámina del pulido de 2.º M02 en un solo HTML (item 207).

    python3 armar_lamina.py <antes> <despues> <antes-en-C> [salida.html]

<antes> y <despues> son carpetas con las capturas de capturar.js (<pantalla>-<ancho>.png): el rearmado
(commit 6158c7f, fondo neutro) y el pulido (Sol del palmar). <antes-en-C> es el rearmado pintado con
PAISAJE=C, sólo de las pantallas de MISMO_PAISAJE. Las imágenes y las fuentes quedan dentro del archivo.
"""
import base64, json, pathlib, subprocess, sys, tempfile

AQUI = pathlib.Path(__file__).resolve().parent
RAIZ = AQUI.parents[2]
ANTES, DESPUES, ANTES_C = (pathlib.Path(p) for p in sys.argv[1:4])
SALIDA = pathlib.Path(sys.argv[4]) if len(sys.argv) > 4 else AQUI / 'index.html'
REARMADO = '6158c7f'
TATA = 'Provisorio: Tatarendy es la tira piloto, a 75 unidades. Falta su pieza del kit.'

# sección, título, clave de la captura y nota de la pantalla ya pulida
PANTALLAS = [
    ('Inicio', 'Misión en las alturas', 'portada', 'El suelo del palmar es pastizal húmedo, con el arreglo de 2.º M1. El ibapoy toma la luz del atardecer.'),
    ('Desafío 1', 'Yvytu baja de la copa', 'P1-01i', 'Yvytu cae con impulso y suelta hojitas al aterrizar.'),
    ('Desafío 1', 'Sumas que dan 10', 'P1-01', ''),
    ('Desafío 2', 'Los alguaciles y las dos ramas', 'P2-01', 'Ya no está la ventana de Kapi: queda el botón AYUDA.'),
    ('Desafío 2', 'Cada alguacil con su cuenta', 'P2-02', ''),
    ('Desafío 3', 'Tatarendy llega a la rama', 'P3-01', TATA),
    ('Desafío 3', 'Tres caminos para 8 + 5', 'P3-02', TATA + ' La ayuda de Kapi se escucha desde AYUDA.'),
    ('Desafío 3', 'Los tres caminos, resueltos', 'P3-04', TATA),
    ('Desafío 4', 'Sumas que ayudan a sumar', 'P4-01', TATA),
    ('Desafío 4', '6 + 5 con una suma conocida', 'P4-02', 'En vertical la rama sube a media pantalla y los personajes crecen. ' + TATA),
    ('Desafío 4', '6 + 7 con una suma conocida', 'P4-04', 'En vertical la lista de resueltas baja al pie. ' + TATA),
    ('Desafío 5', 'Los saltos que pasan por el 10', 'P5-01', TATA),
    ('Desafío 5', '16 + 8 pasando por el 20', 'P5-02', TATA),
    ('Desafío 5', '9 + 8 pasando por el 10', 'P5-03', TATA),
    ('Desafío 5', '17 + 6 en dos saltos', 'P5-04', TATA),
    ('Cierre', 'Misión cumplida', 'P5-05', TATA),
]
MISMO_PAISAJE = [
    ('portada', 'Al pie del ibapoy', 'El suelo se veía dorado, como arena. La copa seguía verde con un velo naranja.'),
    ('P2-01', 'A media copa', 'Kapi estaba dos veces: en AYUDA y en la ventana.'),
    ('P4-02', 'Desafío 4', 'En vertical sobraba cielo entre las cuentas y la rama.'),
    ('P5-02', 'En la copa', 'El tronco y las copas vecinas no tomaban la luz del paisaje.'),
]


def dato(ruta, tipo):
    return f'data:{tipo};base64,' + base64.b64encode(pathlib.Path(ruta).read_bytes()).decode()


def webp(png, calidad=74):
    with tempfile.NamedTemporaryFile(suffix='.webp') as t:
        subprocess.run(['cwebp', '-quiet', '-q', str(calidad), '-m', '6', str(png), '-o', t.name], check=True)
        return dato(t.name, 'image/webp')


def par(carpeta, pantalla):
    return [webp(carpeta / f'{pantalla}-1366.png'), webp(carpeta / f'{pantalla}-390.png')]


def git(*a):
    return subprocess.run(['git', '-C', str(RAIZ), *a], capture_output=True, text=True).stdout


def precarga(rev=None):
    """Bytes de lo que lista precarga.json de 2G-M02, hoy o en una revisión."""
    ruta = 'modulos/recursos-2g-m02/precarga.json'
    rutas = json.loads(git('show', f'{rev}:{ruta}') if rev else (RAIZ / ruta).read_text())['rutas']
    if rev:
        return sum(int(git('cat-file', '-s', f'{rev}:{r.split("?")[0]}') or 0) for r in rutas)
    return sum((RAIZ / r.split('?')[0]).stat().st_size for r in rutas)


def peso(ruta, rev=None):
    return int(git('cat-file', '-s', f'{rev}:{ruta}') or 0) if rev else (RAIZ / ruta).stat().st_size


mb = lambda b: f'{b / 1e6:.3f}'.replace('.', ',') + ' MB'
kb = lambda b: f'{b / 1e3:.1f}'.replace('.', ',') + ' KB'
antes, hoy = precarga(REARMADO), precarga()
filas = [f'<li>Precarga del módulo: de {mb(antes)} a {mb(hoy)} ({(hoy - antes) / 1e3:+.1f} KB). Límite, 5 MB.</li>'.replace('.', ',', 1)]
for nombre, ruta in [('El juego (HTML)', 'modulos/2G-M02-mision-en-las-alturas.html'), ('El ibapoy (js/ibapoy.js)', 'js/ibapoy.js'),
                     ('El estero (js/escenario-camalotal.js)', 'js/escenario-camalotal.js')]:
    filas.append(f'<li>{nombre}: de {kb(peso(ruta, REARMADO))} a {kb(peso(ruta))}.</li>')
filas.append('<li>Ninguna imagen nueva. Los cuadros de pico y párpado de Tatarendy ya venían en su tira.</li>')
filas.append('<li>Se quitaron 12,8 KB de estilos del prototipo que ya nadie usaba.</li>')

pantallas = [[seccion, titulo, par(ANTES, clave), par(DESPUES, clave)] for seccion, titulo, clave, _ in PANTALLAS]
fondos = [[nombre, texto, par(ANTES_C, clave), par(DESPUES, clave)] for clave, nombre, texto in MISMO_PAISAJE]
plantilla = (AQUI / 'plantilla.html').read_text(encoding='utf-8')
html = (plantilla
        .replace('/*GRANDSTANDER*/', dato(RAIZ / 'modulos/recursos-1g-m01/fuentes/grandstander-700.woff2', 'font/woff2'))
        .replace('/*NUNITO*/', dato(RAIZ / 'fuentes/nunito-latin-600-normal.woff2', 'font/woff2'))
        .replace('/*YVYTU*/', dato(RAIZ / 'arte/kit/personajes/yvytu-colgada.webp', 'image/webp'))
        .replace('/*PESO*/', f'{mb(hoy)} de 5 MB').replace('/*PESO_ANTES*/', mb(antes))
        .replace('/*PESOS*/', '\n'.join(filas))
        .replace('/*PANTALLAS*/', json.dumps(pantallas, ensure_ascii=False))
        .replace('/*NOTAS*/', json.dumps([n for *_, n in PANTALLAS], ensure_ascii=False))
        .replace('/*FONDOS*/', json.dumps(fondos, ensure_ascii=False)))
SALIDA.write_text(html, encoding='utf-8')
print(f'{SALIDA} · {SALIDA.stat().st_size / 1e6:.2f} MB · {len(pantallas)} pantallas y {len(fondos)} comparaciones en el mismo paisaje')
print(f'precarga: {antes} → {hoy} bytes')
