#!/usr/bin/env python3
"""Voces livianas (9/12/2026, presupuesto de peso C11 de LEEME.md).

Convierte las voces del sitio y de los cuatro juegos a MP3 mono, 24 kHz, 32 kbps (≈ 4 KB por segundo).
Los originales (tal como estaban antes de convertir) se guardan en herramientas/voces/originales/<misma ruta>,
fuera de lo publicado (herramientas/ no está en [sitio] de herramientas/publicacion.txt y el repo público sólo
lleva scripts de herramientas/), para poder volver a convertir siempre desde ellos y no de un MP3 ya convertido.

  python3 herramientas/voces/convertir_voces.py                 # todas: arte/voces y modulos/recursos-*/voces
  python3 herramientas/voces/convertir_voces.py modulos/recursos-1g-m02/voces   # una carpeta
  python3 herramientas/voces/convertir_voces.py --revisar        # sólo informa qué falta convertir

Reglas:
- Nunca recorta: la duración convertida tiene que ser la del original (± 60 ms; el MP3 nuevo lleva la cabecera
  Info/LAME con el retardo del codificador, así los navegadores no agregan silencio). La cola de silencio que puso
  cerrar_colas.py se conserva. Si no, falla y deja el original.
- Si el original ya es mono, ≤ 24 kHz y ≤ 34 kbps, se copia tal cual (convertirlo otra vez sólo lo empeora).
- Si el convertido pesara más que el original, queda el original.
- Perfil por carpeta (PERFILES): 2G-M03 va a 16 kHz y 16 kbps (MPEG-2 capa III, la reproduce cualquier iOS) para
  entrar en 5 MB sin red; medido con whisper-cli (large-v3-turbo) contra el texto del guion: 5,0 % de palabras
  distintas con el original y 5,1 % con el convertido, las diferencias son tildes y nombres en guaraní.
Después: herramientas/versionar.py (versiones, precarga y service worker) y herramientas/probar_voces.js.
"""
import json
import pathlib
import shutil
import subprocess
import sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent.parent
ORIG = RAIZ / 'herramientas/voces/originales'
REVISAR = '--revisar' in sys.argv
args = [a for a in sys.argv[1:] if not a.startswith('--')]
carpetas = [RAIZ / a for a in args] or [RAIZ / 'arte/voces', *sorted((RAIZ / 'modulos').glob('recursos-*/voces'))]


def sonda(f):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries',
                        'stream=sample_rate,channels:format=duration,bit_rate', '-of', 'json', str(f)],
                       capture_output=True, text=True, check=True)
    d = json.loads(r.stdout)
    s = d['streams'][0]
    return {'sr': int(s['sample_rate']), 'ch': int(s['channels']),
            'dur': float(d['format']['duration']), 'kbps': int(d['format'].get('bit_rate', 0)) / 1000}


PERFILES = {'modulos/recursos-2g-m03/voces': (16000, 16)}  # carpeta → (Hz, kbps); el resto, 24 kHz y 32 kbps


def perfil(carpeta):
    return PERFILES.get(str(carpeta.relative_to(RAIZ)), (24000, 32))


def liviana(p, hz=24000, kbps=32):
    return p['ch'] == 1 and p['sr'] <= hz and p['kbps'] <= kbps + 2


resumen = {'convertidas': 0, 'copiadas': 0, 'ya': 0, 'fallas': [], 'antes': 0, 'despues': 0, 'largas': []}
for carpeta in carpetas:
    hz, kbps = perfil(carpeta)
    for f in sorted(carpeta.glob('*.mp3')):
        rel = f.relative_to(RAIZ)
        o = ORIG / rel
        if not o.exists():
            if REVISAR:
                print('sin original:', rel)
                continue
            o.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(f, o)
        po = sonda(o)
        resumen['antes'] += o.stat().st_size
        if po['dur'] > 15:
            resumen['largas'].append(f'{rel} ({po["dur"]:.1f} s)')
        if REVISAR:
            pf = sonda(f)
            if not liviana(pf, hz, kbps):
                print('falta convertir:', rel, pf)
            resumen['despues'] += f.stat().st_size
            continue
        if liviana(po, hz, kbps):
            if f.read_bytes() != o.read_bytes():
                shutil.copy2(o, f)
            resumen['copiadas'] += 1
            resumen['despues'] += f.stat().st_size
            continue
        tmp = f.with_suffix('.parcial')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(o), '-map_metadata', '-1', '-vn',
                        '-af', 'aresample=filter_size=64:cutoff=0.97', '-ac', '1', '-ar', str(hz),
                        '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-write_xing', '1', '-id3v2_version', '0',
                        '-f', 'mp3', str(tmp)], check=True)
        pn = sonda(tmp)
        if abs(pn['dur'] - po['dur']) > 0.06:
            resumen['fallas'].append(f'{rel}: {po["dur"]:.3f} s → {pn["dur"]:.3f} s')
            tmp.unlink()
            shutil.copy2(o, f)
        elif tmp.stat().st_size >= o.stat().st_size:
            tmp.unlink()
            shutil.copy2(o, f)
            resumen['ya'] += 1
        else:
            tmp.replace(f)
            resumen['convertidas'] += 1
        resumen['despues'] += f.stat().st_size

MB = 1024 * 1024
print(f"Voces: {resumen['convertidas']} convertidas, {resumen['copiadas']} ya livianas (copiadas del original), "
      f"{resumen['ya']} quedan como el original (convertidas pesaban más). "
      f"{resumen['antes'] / MB:.2f} MB → {resumen['despues'] / MB:.2f} MB.")
if resumen['largas']:
    print('Frases de más de 15 s (no se recortan; conviene partirlas en el guion):\n  ' + '\n  '.join(resumen['largas']))
if resumen['fallas']:
    print('FALLAS (quedó el original):\n  ' + '\n  '.join(resumen['fallas']), file=sys.stderr)
    sys.exit(1)
