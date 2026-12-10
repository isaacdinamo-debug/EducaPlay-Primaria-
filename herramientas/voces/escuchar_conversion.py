#!/usr/bin/env python3
"""Escucha con whisper una muestra de voces convertidas (convertir_voces.py) y la compara con su original.

  python3 herramientas/voces/escuchar_conversion.py [carpeta ...] [--n 12] [--salida archivo.json]

Por cada voz: duración del original y de la convertida, nivel de los últimos 100 ms (la cola de silencio
tiene que seguir), transcripción de las dos y palabras que se pierden en la convertida respecto del original.
Una conversión está bien si la convertida no pierde palabras que el original sí tenía y dura lo mismo.
Usa whisper-cli (whisper.cpp) con ~/.cache/whisper/ggml-large-v3-turbo-q5_0.bin.
"""
import json
import pathlib
import random
import re
import subprocess
import sys
import tempfile
import unicodedata

RAIZ = pathlib.Path(__file__).resolve().parent.parent.parent
ORIG = RAIZ / 'herramientas/voces/originales'
MODELO = pathlib.Path.home() / '.cache/whisper/ggml-large-v3-turbo-q5_0.bin'
argv = sys.argv[1:]
N = int(argv[argv.index('--n') + 1]) if '--n' in argv else 12
SALIDA = argv[argv.index('--salida') + 1] if '--salida' in argv else None
saltar = {i + 1 for i, a in enumerate(argv) if a in ('--n', '--salida')}
carpetas = [RAIZ / a for i, a in enumerate(argv) if not a.startswith('--') and i not in saltar] \
    or [RAIZ / 'arte/voces', *sorted((RAIZ / 'modulos').glob('recursos-*/voces'))]


def dur(f):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)]).decode())


def cola_db(f):
    d = dur(f)
    r = subprocess.run(['ffmpeg', '-v', 'info', '-ss', str(max(0, d - 0.1)), '-i', str(f), '-af', 'volumedetect', '-f', 'null', '-'],
                       capture_output=True, text=True)
    m = re.search(r'max_volume: (-?[\d.]+|-inf) dB', r.stderr)
    return float(m.group(1)) if m and m.group(1) != '-inf' else -99.0


def transcribir(f):
    with tempfile.TemporaryDirectory() as t:
        w = pathlib.Path(t) / 'a.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ar', '16000', '-ac', '1', str(w)], check=True)
        r = subprocess.run(['whisper-cli', '-m', str(MODELO), '-l', 'es', '-nt', '-np', '-f', str(w)], capture_output=True, text=True)
        return ' '.join(r.stdout.split())


def palabras(t):
    t = unicodedata.normalize('NFD', t.lower())
    t = ''.join(c for c in t if unicodedata.category(c) != 'Mn')
    return re.findall(r'[a-zñ0-9]+', t)


random.seed(9122026)
resultados = []
for carpeta in carpetas:
    voces = sorted(carpeta.glob('*.mp3'))
    # las más largas (donde más se nota) y otras al azar
    voces_largas = sorted(voces, key=lambda f: -f.stat().st_size)[:N // 3]
    resto = [f for f in voces if f not in voces_largas]
    for f in voces_largas + random.sample(resto, min(len(resto), N - len(voces_largas))):
        o = ORIG / f.relative_to(RAIZ)
        if not o.exists():
            continue
        to, tn = transcribir(o), transcribir(f)
        po, pn = palabras(to), palabras(tn)
        perdidas = [p for p in po if po.count(p) > pn.count(p)]
        r = {'voz': str(f.relative_to(RAIZ)), 'kb_antes': round(o.stat().st_size / 1024), 'kb_despues': round(f.stat().st_size / 1024),
             'dur_antes': round(dur(o), 3), 'dur_despues': round(dur(f), 3), 'cola_db': round(cola_db(f), 1),
             'original': to, 'convertida': tn, 'perdidas': sorted(set(perdidas))}
        resultados.append(r)
        marca = 'OK ' if not perdidas and abs(r['dur_antes'] - r['dur_despues']) <= 0.06 else '?? '
        print(f"{marca}{r['voz']}  {r['kb_antes']}→{r['kb_despues']} KB  {r['dur_antes']}→{r['dur_despues']} s  cola {r['cola_db']} dB\n    {tn}"
              + (f"\n    pierde: {r['perdidas']}  (original: {to})" if perdidas else ''))
if SALIDA:
    pathlib.Path(SALIDA).write_text(json.dumps(resultados, ensure_ascii=False, indent=1), encoding='utf-8')
mal = [r for r in resultados if r['perdidas'] or abs(r['dur_antes'] - r['dur_despues']) > 0.06]
print(f'{len(resultados)} voces escuchadas; {len(mal)} con diferencias.')
