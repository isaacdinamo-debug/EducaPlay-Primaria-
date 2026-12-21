#!/usr/bin/env python3
"""Arma la lámina de antes y después de 2.º M02 en un solo HTML (item 207).

    python3 armar_lamina.py <antes> <despues> <fondos> [salida.html]

<antes> y <despues> son carpetas con las capturas de capturar.js (<pantalla>-<ancho>.png).
<fondos> tiene una subcarpeta por paisaje (neutro, A, B, C) con las mismas capturas.
Las imágenes y las fuentes quedan dentro del archivo, que abre sin servidor.
"""
import base64, json, pathlib, subprocess, sys, tempfile

AQUI = pathlib.Path(__file__).resolve().parent
RAIZ = AQUI.parents[2]
ANTES, DESPUES, FONDOS = (pathlib.Path(p) for p in sys.argv[1:4])
SALIDA = pathlib.Path(sys.argv[4]) if len(sys.argv) > 4 else AQUI / 'index.html'

PANTALLAS = [
    ('Inicio', 'Misión en las alturas', 'portada'),
    ('Desafío 1', 'Yvytu baja de la copa', 'P1-01i'),
    ('Desafío 1', 'Sumas que dan 10', 'P1-01'),
    ('Desafío 2', 'Los alguaciles y las dos ramas', 'P2-01'),
    ('Desafío 2', 'Cada alguacil con su cuenta', 'P2-02'),
    ('Desafío 3', 'Tatarendy llega a la rama', 'P3-01'),
    ('Desafío 3', 'Tres caminos para 8 + 5', 'P3-02'),
    ('Desafío 3', 'Los tres caminos, resueltos', 'P3-04'),
    ('Desafío 4', 'Sumas que ayudan a sumar', 'P4-01'),
    ('Desafío 4', '6 + 5 con una suma conocida', 'P4-02'),
    ('Desafío 4', '6 + 7 con una suma conocida', 'P4-04'),
    ('Desafío 5', 'Los saltos que pasan por el 10', 'P5-01'),
    ('Desafío 5', '16 + 8 pasando por el 20', 'P5-02'),
    ('Desafío 5', '9 + 8 pasando por el 10', 'P5-03'),
    ('Desafío 5', '17 + 6 en dos saltos', 'P5-04'),
    ('Cierre', 'Misión cumplida', 'P5-05'),
]
PAISAJES = [
    ('neutro', 'Neutro', 'El fondo que queda puesto, con luz pareja y la orilla despejada.'),
    ('A', 'Laguna abierta', 'Cielo luminoso y camalotes junto al borde del agua.'),
    ('B', 'Bajo el ceibo', 'Flores rojas y luz filtrada por las ramas.'),
    ('C', 'Sol del palmar', 'Palmeras a contraluz y reflejos del atardecer.'),
]
VISTAS_FONDO = [('portada', 'Al pie del ibapoy'), ('P5-02', 'En la copa')]


def dato(ruta, tipo):
    return f'data:{tipo};base64,' + base64.b64encode(pathlib.Path(ruta).read_bytes()).decode()


def webp(png, calidad=74):
    with tempfile.NamedTemporaryFile(suffix='.webp') as t:
        subprocess.run(['cwebp', '-quiet', '-q', str(calidad), '-m', '6', str(png), '-o', t.name], check=True)
        return dato(t.name, 'image/webp')


def par(carpeta, pantalla):
    return [webp(carpeta / f'{pantalla}-1366.png'), webp(carpeta / f'{pantalla}-390.png')]


pantallas = [[seccion, titulo, par(ANTES, clave), par(DESPUES, clave)] for seccion, titulo, clave in PANTALLAS]
fondos = [[clave, nombre, texto, [par(FONDOS / clave, p) for p, _ in VISTAS_FONDO]] for clave, nombre, texto in PAISAJES]
plantilla = (AQUI / 'plantilla.html').read_text(encoding='utf-8')
html = (plantilla
        .replace('/*GRANDSTANDER*/', dato(RAIZ / 'modulos/recursos-1g-m01/fuentes/grandstander-700.woff2', 'font/woff2'))
        .replace('/*NUNITO*/', dato(RAIZ / 'fuentes/nunito-latin-600-normal.woff2', 'font/woff2'))
        .replace('/*YVYTU*/', dato(RAIZ / 'arte/kit/personajes/yvytu-colgada.webp', 'image/webp'))
        .replace('/*PANTALLAS*/', json.dumps(pantallas, ensure_ascii=False))
        .replace('/*FONDOS*/', json.dumps(fondos, ensure_ascii=False))
        .replace('/*VISTAS_FONDO*/', json.dumps([t for _, t in VISTAS_FONDO], ensure_ascii=False)))
SALIDA.write_text(html, encoding='utf-8')
print(f'{SALIDA} · {SALIDA.stat().st_size / 1e6:.2f} MB · {len(pantallas)} pantallas y {len(fondos)} paisajes')
