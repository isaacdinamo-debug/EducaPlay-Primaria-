#!/usr/bin/env python3
"""Nivel de las voces de los juegos (segunda auditoría, item 237): los personajes al nivel del narrador de su juego.

Las grabaciones originales no se tocan. Para cada juego del motor común (1G-M01, 1G-M02, 2G-M01, 2G-M02, 2G-M03):
  1. mide cada voz que el juego nombra (ffmpeg ebur128: sonoridad integrada EBU R128 y pico real);
  2. toma como nivel del juego la mediana del narrador;
  3. calcula una ganancia en dB por archivo (la tabla, herramientas/voces/ganancia-voces.json):
       - si la voz suena más de 2 dB por encima del narrador (lo que el oído llega a notar), baja hasta el nivel del narrador;
       - si el pico real pasa de 0 dBTP (recorta), baja lo necesario para dejarlo en -1;
       - nunca sube (subir el volumen agrega ruido y puede recortar);
  4. con esa ganancia arma una copia nivelada en modulos/recursos-<juego>/voces-niveladas/<mismo nombre>.mp3, con el
     mismo formato que el original (mp3 mono, misma frecuencia y bitrate), y el juego pasa a nombrar la copia en vez
     del original (sólo en sus propios archivos: el HTML del juego y los índices de su carpeta de voces). La precarga
     (herramientas/generar_precarga.py) toma lo que el juego nombra: guarda la copia y no el original.
  Una voz que vive en la carpeta de otro juego se nivela con el narrador de la carpeta dueña, y sólo cambia la
  referencia en los juegos donde con la copia no queda más de 2 dB por debajo de su propio narrador.
Tanda de menores (19/12): las voces que suenan más de 2 dB por DEBAJO del narrador también se suben hasta su nivel
(sin pasar el pico de -1 dBTP), y a todas se les recorta el silencio largo: más de 0,3 s al principio (queda 0,08 s)
o más de 0,6 s al final (quedan 0,25 s), porque la voz siguiente espera a que termine la anterior. 1G-M03 (su propio
reproductor, ya parejo) y las voces del sitio (arte/voces, índice arte/voces/audios.js) entran sólo para el recorte.
En 2G-M03 se corrige además la duración de las frases recortadas en DUR_VOZ (el resaltado palabra por palabra).
Volver a correrlo es seguro: mide siempre el original y rehace las copias.
Tanda 3 de la auditoría profunda (item 242): los juegos nombran copias de 24 kbps (voces-24k/). Este script las entiende
como su original, pero deja nombrados originales o niveladas: después de correrlo, correr herramientas/voces/voces_24k.py.
Uso:  python3 herramientas/voces/nivelar_voces.py [--medir]   (--medir: sólo mide e informa, no escribe nada)
"""
import json, os, re, subprocess, sys, statistics, pathlib

RAIZ = pathlib.Path(__file__).resolve().parent.parent.parent
MOD = RAIZ / 'modulos'
JUEGOS = {
    '1g-m01': ('1G-M01-tesoros-en-el-ibera.html', ['voces/voces.js', 'voces/catalogo.json']),
    '1g-m02': ('1G-M02-una-pista-una-aventura.html', []),
    '2g-m01': ('2G-M01-cuidado-con-el-tronco-que-respira.html', ['voces/audios.js', 'voces/catalogo.json']),
    '2g-m02': ('2G-M02-mision-en-las-alturas.html', ['voces/audios.js', 'voces/catalogo.json']),
    '2g-m03': ('2G-M03-adivina-adivinador.html', ['voces/catalogo.json']),
    '1g-m03': ('1G-M03-en-el-camalotal.html', ['voces/catalogo.json']),
    'sitio': (None, ['audios.js', 'catalogo.json']),
}
SOLO_RECORTE = {'1g-m03', 'sitio'}
LEJOS_INI, DEJA_INI = 0.3, 0.08    # s de silencio al principio: más de LEJOS_INI se recorta y quedan DEJA_INI
LEJOS_FIN, DEJA_FIN = 0.6, 0.25
SOBRE = 2.0          # tolerancia por encima del narrador, en dB
TOPE_PICO = -1.0     # dBTP
SOLO_MEDIR = '--medir' in sys.argv
TABLA = RAIZ / 'herramientas/voces/ganancia-voces.json'
RUTA = r'(?:recursos-\dg-m\d\d|arte)/voces(?:-niveladas|-24k)?/[\w.-]+\.mp3'
PAR = re.compile(r'"([a-z]+)\|(?:[^"\\]|\\.)*":\s*(?:\{"src":\s*)?"(' + RUTA + ')"')


def medir(f):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(f), '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    resumen = r[r.rfind('Summary:'):]
    lufs = float(re.search(r'I:\s+(-?[\d.]+) LUFS', resumen).group(1))
    pico = float(re.search(r'Peak:\s+(-?[\d.]+|-inf) dBFS', resumen).group(1).replace('-inf', '-99'))
    return lufs, pico


def silencios(f):
    """(silencio al principio, silencio al final, duración) en segundos; silencio = por debajo de -45 dBFS más de 0,15 s."""
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(f), '-af', 'silencedetect=noise=-45dB:d=0.15', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)], capture_output=True, text=True).stdout)
    ini = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', r)]
    fin = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', r)]
    lead = fin[0] if ini and ini[0] <= 0.01 and fin else 0.0
    tail = dur - ini[-1] if ini and (len(fin) < len(ini) or fin[-1] >= dur - 0.03) else 0.0
    return round(lead, 2), round(tail, 2), dur


def A(ruta):
    return (RAIZ / ruta) if ruta.startswith('arte/') else (MOD / ruta)


def formato(f):
    s = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=sample_rate,channels,bit_rate',
                        '-of', 'json', str(f)], capture_output=True, text=True).stdout
    st = json.loads(s)['streams'][0]
    return int(st['sample_rate']), int(st['channels']), int(st['bit_rate'])


def original(ruta):
    return ruta.replace('/voces-niveladas/', '/voces/').replace('/voces-24k/', '/voces/')


# 1. qué voz nombra cada juego y de quién es
usos = {}      # juego → {ruta original: personaje}
def archivos(j):
    html, man = JUEGOS[j]
    if j == 'sitio':
        return [RAIZ / 'arte/voces' / m for m in man]
    return [MOD / html] + [MOD / f'recursos-{j}' / m for m in man]

for j in JUEGOS:
    textos = [f.read_text(encoding='utf-8') for f in archivos(j) if f.exists()]
    d = {}
    for t in textos:
        for quien, ruta in PAR.findall(t):
            d.setdefault(original(ruta), quien)
        for ruta in re.findall(RUTA, t):
            d.setdefault(original(ruta), '?')
    usos[j] = d

# 2. medir los originales
med = {}
for j, d in usos.items():
    for ruta in d:
        if ruta not in med and A(ruta).exists():
            med[ruta] = medir(A(ruta))

def nivel(j):
    n = [med[r][0] for r, q in usos[j].items() if q == 'narrador' and r in med]
    return round(statistics.median(n), 1) if n else None

NIVEL = {j: nivel(j) for j in JUEGOS}
dueño = lambda ruta: 'sitio' if ruta.startswith('arte/') else re.match(r'recursos-(\dg-m\d\d)/', ruta).group(1)

# 3. la tabla
tabla = {'nota': 'Ganancia por archivo (dB) para igualar las voces con el narrador de su juego. La aplica una copia nivelada '
                 '(voces-niveladas/); los originales no se tocan. herramientas/voces/nivelar_voces.py',
         'niveles': NIVEL, 'archivos': {}}
for ruta, (lufs, pico) in sorted(med.items()):
    j = dueño(ruta)
    if j not in NIVEL:
        continue
    objetivo = NIVEL[j]
    g = 0.0
    if j not in SOLO_RECORTE and objetivo is not None:
        if lufs > objetivo + SOBRE:
            g = objetivo - lufs
        elif lufs < objetivo - SOBRE:   # muy baja: sube hasta el narrador, sin pasar el pico de -1 dBTP
            g = max(0.0, min(objetivo - lufs, TOPE_PICO - pico))
        if pico + g > 0:   # recorta: se baja hasta dejar el pico en -1 dBTP
            g = TOPE_PICO - pico
    g = round(g, 1)
    lead, tail, dur = silencios(A(ruta))
    quien = next((usos[k][ruta] for k in usos if ruta in usos[k] and usos[k][ruta] != '?'), '?')
    tabla['archivos'][ruta] = {'juego': j, 'personaje': quien, 'lufs': lufs, 'pico': pico, 'ganancia_db': g,
                               'silencio_inicio': lead, 'silencio_final': tail, 'duracion': round(dur, 2)}

if SOLO_MEDIR:
    for j in JUEGOS:
        fil = {r: v for r, v in tabla['archivos'].items() if v['juego'] == j}
        cambia = [v for v in fil.values() if abs(v['ganancia_db']) >= 0.5 or v['silencio_inicio'] > LEJOS_INI or v['silencio_final'] > LEJOS_FIN]
        print(f'{j}: narrador {NIVEL[j]} LUFS · {len(fil)} voces · {len(cambia)} a nivelar o recortar')
        for q in sorted({v['personaje'] for v in fil.values()}):
            l = [v['lufs'] for v in fil.values() if v['personaje'] == q]
            n = sum(1 for v in cambia if v['personaje'] == q)
            print(f'    {q}: mediana {statistics.median(l):.1f} LUFS ({min(l)} a {max(l)}; {len(l)} voces, {n} a nivelar)')
    sys.exit()

# 4. copias niveladas y referencias
hechas = {}
for ruta, v in tabla['archivos'].items():
    destino = A(ruta.replace('/voces/', '/voces-niveladas/'))
    corta_ini = v['silencio_inicio'] > LEJOS_INI
    corta_fin = v['silencio_final'] > LEJOS_FIN
    if abs(v['ganancia_db']) < 0.5 and not corta_ini and not corta_fin:
        if destino.exists():
            destino.unlink()
        continue
    destino.parent.mkdir(exist_ok=True)
    sr, ch, br = formato(A(ruta))
    t0 = v['silencio_inicio'] - DEJA_INI if corta_ini else 0.0
    t1 = v['duracion'] - v['silencio_final'] + DEJA_FIN if corta_fin else v['duracion']
    filtro = f'atrim={t0:.3f}:{t1:.3f},asetpts=PTS-STARTPTS,volume={v["ganancia_db"]}dB'
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', str(A(ruta)), '-af', filtro,
                    '-ar', str(sr), '-ac', str(ch), '-c:a', 'libmp3lame', '-b:a', str(br), '-map_metadata', '-1', '-id3v2_version', '0', '-write_id3v1', '0', str(destino)], check=True)
    v['lufs_despues'], v['pico_despues'] = medir(destino)
    v['duracion_despues'] = round(silencios(destino)[2], 2)
    v['copia'] = ruta.replace('/voces/', '/voces-niveladas/')
    hechas[ruta] = v['copia']
# copias que ya no hacen falta
for d in list(MOD.glob('recursos-*/voces-niveladas')) + [RAIZ / 'arte/voces-niveladas']:
    for f in d.glob('*.mp3'):
        base = RAIZ if d.parent.name == 'arte' else MOD
        if str(f.relative_to(base)).replace('/voces-niveladas/', '/voces/') not in hechas:
            f.unlink()

cambios = {}
for j in JUEGOS:
    for f in archivos(j):
        if not f.exists():
            continue
        t0 = f.read_text(encoding='utf-8')
        def cambiar(m):
            r = original(m.group(0))
            if r not in hechas:
                return r
            v = tabla['archivos'][r]
            # en otro juego, sólo si con la copia queda cerca de su propio narrador
            if v['juego'] != j and NIVEL.get(j) is not None and abs(v['lufs_despues'] - NIVEL[j]) > SOBRE and v['lufs_despues'] < NIVEL[j]:
                return r
            return hechas[r]
        t = re.sub(RUTA, cambiar, t0)
        if t != t0:
            f.write_text(t, encoding='utf-8')
            cambios[str(f.relative_to(RAIZ))] = sum(1 for a, b in zip(re.findall(RUTA, t0), re.findall(RUTA, t)) if a != b)

# 2G-M03: la duración real de cada frase (DUR_VOZ) guía el resaltado palabra por palabra; las recortadas duran menos
h3 = MOD / '2G-M03-adivina-adivinador.html'
t = h3.read_text(encoding='utf-8')
m = re.search(r'window\.DUR_VOZ=(\{.*?\});', t)
if m:
    dur = json.loads(m.group(1))
    auds = dict(re.findall(r'"([a-z]+\|(?:[^"\\]|\\.)*)":\s*"(' + RUTA + ')"', t))
    n = 0
    for k, ruta in auds.items():
        v = tabla['archivos'].get(original(ruta))
        if k in dur and v and v.get('duracion_despues') and abs(dur[k] - v['duracion_despues']) > 0.05 and original(ruta) in hechas:
            dur[k] = round(v['duracion_despues'], 2); n += 1
    if n:
        t = t[:m.start(1)] + json.dumps(dur, ensure_ascii=False, separators=(', ', ': ')) + t[m.end(1):]
        h3.write_text(t, encoding='utf-8')
        print(f'  2G-M03: {n} duraciones de DUR_VOZ al día')

TABLA.write_text(json.dumps(tabla, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'{len(hechas)} copias niveladas · tabla: {TABLA.relative_to(RAIZ)}')
for f, n in cambios.items():
    print(f'  {f}: {n} referencias a la copia')
