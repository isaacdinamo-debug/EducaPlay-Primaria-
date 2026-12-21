#!/usr/bin/env python3
"""Armador para docentes, etapa 0 (item 250).

Mete las fichas de ejemplo (ejemplos/*.json) dentro de reproductor-gris.html, para que el reproductor se abra con
doble clic y traiga sus ejemplos sin servidor. Con --drive <carpeta> deja además la copia para el Drive:
el reproductor, la plantilla para IA, la ficha de ejemplo y el LEEME para docentes.

    python3 armador/armar.py
    python3 armador/armar.py --drive "<...>/Educaplay Primaria 2/armador-docentes-etapa0"
"""
import json, re, shutil, sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
REPRO = AQUI / 'reproductor-gris.html'
ORDEN = ['1G-M02_ficha_v01_ejemplo', 'ejemplo-M01', 'ejemplo-M03', 'ejemplo-M04', 'ejemplo-M05']


def meter_ejemplos():
    ej = {}
    for nombre in ORDEN:
        ej[nombre] = json.loads((AQUI / 'ejemplos' / f'{nombre}.json').read_text(encoding='utf-8'))
    datos = json.dumps(ej, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    html = REPRO.read_text(encoding='utf-8')
    nuevo, n = re.subn(r'<!--EJEMPLOS-->.*?<!--/EJEMPLOS-->',
                       lambda m: f'<!--EJEMPLOS--><script type="application/json" id="ejemplos">{datos}</script><!--/EJEMPLOS-->',
                       html, flags=re.S)
    assert n == 1, 'no encontré la marca <!--EJEMPLOS--> en el reproductor'
    if nuevo != html:
        REPRO.write_text(nuevo, encoding='utf-8')
    print(f'reproductor-gris.html: {len(ej)} ejemplos adentro, {REPRO.stat().st_size // 1024} KB')


def copiar_drive(destino: Path):
    destino.mkdir(parents=True, exist_ok=True)
    copias = {
        REPRO: 'reproductor-gris.html',
        AQUI / 'plantilla-para-IA.txt': 'plantilla-para-IA.txt',
        AQUI / 'ejemplos' / '1G-M02_ficha_v01_ejemplo.json': '1G-M02_ficha_v01_ejemplo.json',
        AQUI / 'LEEME_docentes.txt': 'LEEME.txt',
    }
    for origen, nombre in copias.items():
        shutil.copy2(origen, destino / nombre)
        print('  copia:', destino / nombre)


if __name__ == '__main__':
    meter_ejemplos()
    if '--drive' in sys.argv:
        copiar_drive(Path(sys.argv[sys.argv.index('--drive') + 1]))
