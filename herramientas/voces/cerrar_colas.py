#!/usr/bin/env python3
"""Voces que terminan de golpe: les agrega un fundido corto y un poco de silencio al final.

Pedido de Isaac (02/12/2026): «en la web las voces quedaban como medio inconclusas». Al revisar las 453 voces
(duración, nivel de los últimos milisegundos y transcripción con whisper) ninguna tiene palabras de menos, pero
unas cien —casi todas las de ElevenLabs de octubre en arte/voces— terminan con la voz todavía sonando en el
último cuadro: no tienen cola de silencio. Así suenan cortadas, y además algunos navegadores descartan el último
cuadro de un MP3, que en esas voces es la última sílaba.

Qué hace, sólo con las que terminan de golpe (último tramo de 10 ms por encima de −45 dB):
  fundido de salida de 25 ms + 300 ms de silencio, re-codificado igual que el resto (MP3 mono, 24 kHz, 48 kb/s).
  No cambia el volumen ni el comienzo. Es idempotente: una voz ya cerrada termina en silencio y no se toca.

También arma, cuando sólo existen los pedacitos del subtítulo, la frase entera uniendo los pedazos (ver UNIR).

  python3 herramientas/voces/cerrar_colas.py            # revisa y corrige
  python3 herramientas/voces/cerrar_colas.py --revisar  # sólo lista
"""
import array, hashlib, json, math, pathlib, re, subprocess, sys

RAIZ = pathlib.Path(__file__).resolve().parents[2]
CARPETAS = [RAIZ / 'arte' / 'voces', RAIZ / 'modulos' / 'recursos-1g-m01' / 'voces']
UMBRAL_DB = -45.0
REVISAR = '--revisar' in sys.argv

# Frases del juego del módulo 1 que sólo estaban grabadas en dos pedazos cortados a mitad de oración
# («…los mensajes que dicen la» + «misma cantidad.»). Se unen en una sola grabación con la frase entera.
UNIR = [
    ('kapi', 'Contá los puntos y los frutos para encontrar los mensajes que dicen la misma cantidad.',
     ['kapi|Contá los puntos y los frutos para encontrar los mensajes que dicen la', 'kapi|misma cantidad.']),
    ('narrador', 'Contá los puntos y los frutos de las tarjetas para encontrar los mensajes que dicen la misma cantidad.',
     ['narrador|Contá los puntos y los frutos de las tarjetas para encontrar los mensajes que', 'narrador|dicen la misma cantidad.']),
]


def pcm(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    a = array.array('h'); a.frombytes(raw[:len(raw) // 2 * 2]); return a


def nivel_final(p):
    a = pcm(p); w = 160; n = len(a) // w
    if n == 0: return -120.0
    tramo = a[(n - 1) * w:n * w]
    return 20 * math.log10(math.sqrt(sum((x / 32768) ** 2 for x in tramo) / w) + 1e-9)


def duracion(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)], capture_output=True, text=True, check=True).stdout)


def cerrar(p):
    d = duracion(p); tmp = p.with_suffix('.tmp.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(p), '-af', f'afade=t=out:st={max(0, d - 0.025):.3f}:d=0.025,apad=pad_dur=0.3',
                    '-ar', '24000', '-ac', '1', '-b:a', '48k', str(tmp)], check=True)
    tmp.replace(p)


def manifiesto_modulo():
    html = (RAIZ / 'modulos' / '1G-M01-tesoros-en-el-ibera.html').read_text(encoding='utf-8')
    d = {}
    d.update(json.loads(re.search(r'const AUDIOS_VOZ=(\{.*?\});', html).group(1)))
    for m in re.finditer(r'Object.assign\(AUDIOS_VOZ,(\{.*?\})\);', html): d.update(json.loads(m.group(1)))
    extra = (RAIZ / 'modulos' / 'recursos-1g-m01' / 'voces' / 'audios.js').read_text(encoding='utf-8')
    d.update(json.loads(extra[extra.index('{'):extra.rindex('}') + 1]))
    return d


def unir():
    man = manifiesto_modulo(); hechos = []
    extra_p = RAIZ / 'modulos' / 'recursos-1g-m01' / 'voces' / 'audios.js'
    cat_p = RAIZ / 'modulos' / 'recursos-1g-m01' / 'voces' / 'catalogo.json'
    extra = extra_p.read_text(encoding='utf-8'); cat = json.loads(cat_p.read_text(encoding='utf-8'))
    for quien, texto, partes in UNIR:
        clave = f'{quien}|{texto}'
        if clave in man: continue
        id_ = hashlib.sha256(clave.encode()).hexdigest()[:16]
        dest = RAIZ / 'modulos' / 'recursos-1g-m01' / 'voces' / f'{id_}.mp3'
        print('unir:', clave, '→', dest.name)
        if REVISAR: continue
        fuentes = [RAIZ / 'modulos' / man[k] for k in partes]
        # cada pedazo sin su silencio de los bordes; entre los dos, 60 ms (una respiración corta, sin pausa de oración)
        filtro = ''.join(f'[{i}:a]silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse[p{i}];' for i in range(len(fuentes)))
        filtro += 'aevalsrc=0:d=0.06:s=24000[g];[p0][g][p1]concat=n=3:v=0:a=1,afade=t=in:d=0.01,apad=pad_dur=0.3[o]'
        cmd = ['ffmpeg', '-v', 'error', '-y'] + sum([['-i', str(f)] for f in fuentes], []) + ['-filter_complex', filtro, '-map', '[o]', '-ar', '24000', '-ac', '1', '-b:a', '48k', str(dest)]
        subprocess.run(cmd, check=True)
        src = f'recursos-1g-m01/voces/{id_}.mp3'
        extra = extra.rstrip().rstrip('};').rstrip() + f',\n  {json.dumps(clave, ensure_ascii=False)}: "{src}"\n}};\n'
        cat.append({'id': id_, 'personaje': quien, 'texto': texto, 'frase': texto, 'origen': 'unida de dos tramos (cerrar_colas.py, 02/12/2026)',
                    'partes': [man[k] for k in partes], 'src': src, 'duration': round(duracion(dest), 3), 'status': 'unida',
                    'qa': 'Unida de los dos pedazos del subtítulo; conviene regrabarla entera'})
        hechos.append(clave)
    if hechos and not REVISAR:
        extra_p.write_text(extra, encoding='utf-8'); cat_p.write_text(json.dumps(cat, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    return hechos


if __name__ == '__main__':
    unidas = unir()
    abruptas = []
    for c in CARPETAS:
        for p in sorted(c.glob('*.mp3')):
            n = nivel_final(p)
            if n > UMBRAL_DB:
                abruptas.append((p, n))
                if not REVISAR: cerrar(p)
    print(f'{len(abruptas)} voces terminaban de golpe' + ('' if REVISAR else ' (cerradas)') + f'; {len(unidas)} frases unidas')
    for p, n in abruptas: print(f'  {n:6.1f} dB  {p.relative_to(RAIZ)}')
