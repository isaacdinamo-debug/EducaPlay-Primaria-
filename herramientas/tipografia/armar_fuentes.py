#!/usr/bin/env python3
"""Arma los woff2 de las candidatas tipográficas (sólo para PROPUESTAS.html; el juego no los carga).

Baja cada familia del repositorio google/fonts (todas SIL OFL), fija el peso de las
variables, recorta al juego de caracteres del español que ya usa Andika Edu
(ASCII + Latin-1 + comillas, rayas, «…», €, flechas) y guarda woff2 sin hinting.

  python3 herramientas/tipografia/armar_fuentes.py [carpeta-de-descargas]

Requiere fontTools y brotli (pip install fonttools brotli).
"""
import os, sys, tempfile, urllib.request, json
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

RAIZ = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.join(RAIZ, 'fuentes')
BASE = 'https://raw.githubusercontent.com/google/fonts/main/ofl/'
ANDIKA_EDU = os.path.join(RAIZ, '..', '..', 'modulos', 'recursos-1g-m01', 'fuentes', 'andika-edu-400.woff2')

# nombre de salida: (archivo en google/fonts, ejes fijos)
CANDIDATAS = {
    'fredoka-600':  ('fredoka/Fredoka[wdth,wght].ttf', {'wght': 600, 'wdth': 100}),
    'fredoka-700':  ('fredoka/Fredoka[wdth,wght].ttf', {'wght': 700, 'wdth': 100}),
    'lexend-500':   ('lexend/Lexend[wght].ttf', {'wght': 500}),
    'lexend-700':   ('lexend/Lexend[wght].ttf', {'wght': 700}),
    'playpen-500':  ('playpensans/PlaypenSans[wght].ttf', {'wght': 500}),
    'playpen-700':  ('playpensans/PlaypenSans[wght].ttf', {'wght': 700}),
    # evaluadas y descartadas o de referencia (para la tabla de la página)
    'baloo2-800':   ('baloo2/Baloo2[wght].ttf', {'wght': 800}),
    'mali-700':     ('mali/Mali-Bold.ttf', None),
    'sniglet-800':  ('sniglet/Sniglet-ExtraBold.ttf', None),
    'atkinson-700': ('atkinsonhyperlegible/AtkinsonHyperlegible-Bold.ttf', None),
    'nunito-700':   ('nunito/Nunito[wght].ttf', {'wght': 700}),
    'grandstander-700': ('grandstander/Grandstander[wght].ttf', {'wght': 700}),
    'quicksand-700': ('quicksand/Quicksand[wght].ttf', {'wght': 700}),
}
# ss01 da «a» y «g» de un piso en Lexend, Nunito, Quicksand y Grandstander; se conserva.
RASGOS = ['kern', 'liga', 'calt', 'ccmp', 'locl', 'mark', 'mkmk', 'ss01']

def main():
    descargas = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp()
    os.makedirs(SALIDA, exist_ok=True)
    unis = sorted(TTFont(ANDIKA_EDU).getBestCmap())
    pesos = {}
    for nombre, (ruta, ejes) in CANDIDATAS.items():
        local = os.path.join(descargas, os.path.basename(ruta))
        if not os.path.exists(local):
            urllib.request.urlretrieve(BASE + ruta.replace('[', '%5B').replace(']', '%5D'), local)
        f = TTFont(local)
        if ejes:
            f = instancer.instantiateVariableFont(f, ejes)
        op = subset.Options(); op.flavor = 'woff2'; op.hinting = False
        # Playpen alterna formas con calt para imitar la mano: sin calt pasa de 84 a 23 KB.
        op.layout_features = [r for r in RASGOS if not (nombre.startswith('playpen') and r == 'calt')]; op.name_IDs = [0, 1, 2, 13, 14]; op.notdef_outline = True
        s = subset.Subsetter(op); s.populate(unicodes=unis); s.subset(f)
        destino = os.path.join(SALIDA, nombre + '.woff2')
        subset.save_font(f, destino, op)
        pesos[nombre] = os.path.getsize(destino)
        print(f'{nombre:18} {pesos[nombre]/1024:5.1f} KB')
    with open(os.path.join(SALIDA, 'pesos.json'), 'w') as fh:
        json.dump(pesos, fh, indent=1)

if __name__ == '__main__':
    main()
