#!/usr/bin/env python3
"""Voces de los juegos a 24 kbps (auditoría profunda, item 242, tanda 3): una sola calidad, la de 2.º M1.

Las grabaciones originales no se tocan, y las copias niveladas tampoco. Para cada voz que nombra un juego:
  1. la fuente es la copia nivelada (recursos-<juego>/voces-niveladas/<nombre>.mp3) si existe; si no, el original
     (recursos-<juego>/voces/<nombre>.mp3);
  2. si la fuente pasa de 24 kbps, se arma una copia en recursos-<juego>/voces-24k/<mismo nombre>.mp3: mp3 mono, la
     misma frecuencia de muestreo, 24 kbps constantes, sin etiquetas. Lo que ya está a 24 kbps o menos (casi todo
     2.º M1, todo 2.º M3) queda como está: volver a comprimirlo sólo le quitaría calidad;
  3. el juego pasa a nombrar la copia (en su HTML y en los índices de su carpeta de voces). La lista sin internet
     (herramientas/generar_precarga.py) toma lo que el juego nombra: guarda la copia de 24 kbps y no la fuente;
  4. cada copia se verifica contra su fuente sin reproducir nada: misma duración (±0,06 s), misma sonoridad (±1 dB),
     la voz termina en el mismo momento (±0,08 s) y la forma del volumen a lo largo de la frase coincide (correlación
     de 0,97 o más). Si una sola falla, no se cambia ninguna referencia y el script termina con error.
Deja el detalle en herramientas/voces/voces-24k.json. Volver a correrlo es seguro: rehace las copias desde la fuente.
Orden con el nivelado: primero herramientas/voces/nivelar_voces.py (que vuelve a nombrar originales o niveladas) y
después éste. Al final, python3 herramientas/versionar.py.
Uso:  python3 herramientas/voces/voces_24k.py [--medir]   (--medir: informa qué cambiaría y no escribe nada)
"""
import array, concurrent.futures as cf, json, math, pathlib, re, subprocess, sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent.parent
MOD = RAIZ / 'modulos'
JUEGOS = {
    '1g-m01': ('1G-M01-tesoros-en-el-ibera.html', ['voces/voces.js', 'voces/catalogo.json']),
    '1g-m02': ('1G-M02-una-pista-una-aventura.html', ['voces/catalogo.json']),   # 19/12 (item 252)
    '1g-m03': ('1G-M03-en-el-camalotal.html', ['voces/catalogo.json']),
    '2g-m01': ('2G-M01-cuidado-con-el-tronco-que-respira.html', ['voces/audios.js', 'voces/catalogo.json']),
    '2g-m02': ('2G-M02-mision-en-las-alturas.html', ['voces/audios.js', 'voces/catalogo.json']),
    '2g-m03': ('2G-M03-adivina-adivinador.html', ['voces/catalogo.json']),
}
TOPE = 24000   # bits por segundo
RUTA = re.compile(r'(recursos-\dg-m\d\d)/voces(?:-niveladas|-24k)?/([\w.-]+\.mp3)')
SOLO_MEDIR = '--medir' in sys.argv
TABLA = RAIZ / 'herramientas/voces/voces-24k.json'


def archivos(j):
    html, man = JUEGOS[j]
    return [f for f in [MOD / html] + [MOD / f'recursos-{j}' / m for m in man] if f.exists()]


def fuente(carpeta, nombre):
    n = MOD / carpeta / 'voces-niveladas' / nombre
    return n if n.exists() else MOD / carpeta / 'voces' / nombre


def formato(f):
    o = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries',
                                   'stream=sample_rate,channels,bit_rate:format=duration', '-of', 'json', str(f)],
                                  capture_output=True, text=True).stdout)
    s = o['streams'][0]
    return int(s['sample_rate']), int(s['channels']), int(s['bit_rate']), float(o['format']['duration'])


def sonoridad(f):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(f), '-af', 'ebur128', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    return float(re.search(r'I:\s+(-?[\d.]+) LUFS', r[r.rfind('Summary:'):]).group(1))


VENTANA = 160   # muestras a 8 kHz = 20 ms
def envolvente(f):
    """volumen (RMS) cada 20 ms, de la señal decodificada a 8 kHz mono"""
    crudo = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', str(f), '-ac', '1', '-ar', '8000', '-f', 's16le', '-'],
                           capture_output=True).stdout
    m = array.array('h'); m.frombytes(crudo[:len(crudo) // 2 * 2])
    return [math.sqrt(sum(x * x for x in m[i:i + VENTANA]) / VENTANA) for i in range(0, len(m) - VENTANA + 1, VENTANA)]


def correlacion(a, b):
    n = min(len(a), len(b))
    if n < 3: return 0.0
    a, b = a[:n], b[:n]; ma, mb = sum(a) / n, sum(b) / n
    va = sum((x - ma) ** 2 for x in a); vb = sum((x - mb) ** 2 for x in b)
    return sum((x - ma) * (y - mb) for x, y in zip(a, b)) / math.sqrt(va * vb) if va and vb else 0.0


def fin_de_voz(env):
    """segundo en que termina la voz: la última ventana por encima de -45 dBFS"""
    piso = 32768 * 10 ** (-45 / 20)
    return next((i + 1 for i in range(len(env) - 1, -1, -1) if env[i] > piso), 0) * VENTANA / 8000


def comparar(orig, copia):
    a, b = envolvente(orig), envolvente(copia)
    # la copia puede quedar corrida uno o dos cuadros: se prueba con hasta 60 ms de desfase y se toma el mejor
    mejor = max(correlacion(a[max(0, d):], b[max(0, -d):]) for d in range(-3, 4))
    return round(mejor, 4), round(fin_de_voz(a), 2), round(fin_de_voz(b), 2)


# 1. qué voces nombra cada juego
refs = {}    # (carpeta, nombre) → juegos que la nombran
for j in JUEGOS:
    for f in archivos(j):
        for carpeta, nombre in RUTA.findall(f.read_text(encoding='utf-8')):
            if fuente(carpeta, nombre).exists():
                refs.setdefault((carpeta, nombre), set()).add(j)

# 2. cuáles pasan de 24 kbps
with cf.ThreadPoolExecutor(8) as ex:
    fmt = dict(zip(refs, ex.map(lambda k: formato(fuente(*k)), refs)))
convertir = sorted(k for k, v in fmt.items() if v[2] > TOPE)
print(f'{len(refs)} voces nombradas por los seis juegos; {len(convertir)} pasan de {TOPE // 1000} kbps')
for j in JUEGOS:
    mias = [k for k in convertir if k[0] == f'recursos-{j}']
    antes = sum(fuente(*k).stat().st_size for k in mias)
    print(f'  {j}: {len(mias)} a convertir ({antes / 1e6:.2f} MB hoy → unos {antes * TOPE / 32000 / 1e6:.2f} MB)')
if SOLO_MEDIR:
    sys.exit()


# 3. las copias
def copiar(k):
    carpeta, nombre = k
    src = fuente(carpeta, nombre); dst = MOD / carpeta / 'voces-24k' / nombre
    dst.parent.mkdir(exist_ok=True)
    sr, ch, br, dur = fmt[k]
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', str(src), '-ar', str(sr), '-ac', '1',
                    '-c:a', 'libmp3lame', '-b:a', str(TOPE), '-compression_level', '0', '-map_metadata', '-1',
                    '-id3v2_version', '0', '-write_id3v1', '0', str(dst)], check=True)
    sr2, ch2, br2, dur2 = formato(dst)
    corr, fin_a, fin_b = comparar(src, dst)
    la, lb = sonoridad(src), sonoridad(dst)
    d = {'fuente': str(src.relative_to(MOD)), 'copia': str(dst.relative_to(MOD)), 'hz': sr2, 'canales': ch2, 'kbps': br2 // 1000,
         'kbps_fuente': br // 1000, 'bytes_fuente': src.stat().st_size, 'bytes': dst.stat().st_size,
         'duracion_fuente': round(dur, 3), 'duracion': round(dur2, 3), 'fin_de_voz_fuente': fin_a, 'fin_de_voz': fin_b,
         'lufs_fuente': la, 'lufs': lb, 'correlacion': corr}
    mal = []
    if sr2 != sr or ch2 != 1 or br2 > TOPE: mal.append('formato')
    if abs(dur2 - dur) > 0.06: mal.append(f'duración {dur:.2f} → {dur2:.2f}')
    if abs(fin_b - fin_a) > 0.08: mal.append(f'la voz termina a los {fin_b} s y no a los {fin_a}')
    if abs(lb - la) > 1.0: mal.append(f'sonoridad {la} → {lb} LUFS')
    if corr < 0.97: mal.append(f'correlación {corr}')
    if mal: d['falla'] = mal
    return k, d


with cf.ThreadPoolExecutor(6) as ex:
    hechas = dict(ex.map(copiar, convertir))
fallas = {k: v for k, v in hechas.items() if v.get('falla')}
for k, v in fallas.items():
    print('FALLA', v['copia'], '; '.join(v['falla']))
# copias que ya no hacen falta
for d in MOD.glob('recursos-*/voces-24k'):
    for f in d.glob('*.mp3'):
        if (d.parent.name, f.name) not in hechas:
            f.unlink()
if fallas:
    sys.exit(f'{len(fallas)} copias no coinciden con su fuente: no se cambió ninguna referencia')

# 4. las referencias
def nueva(m):
    k = (m.group(1), m.group(2))
    if k in hechas:
        return f'{k[0]}/voces-24k/{k[1]}'
    if k in refs:   # no se convierte: vuelve a su fuente (nivelada u original)
        return str(fuente(*k).relative_to(MOD))
    return m.group(0)

cambios = {}
for j in JUEGOS:
    for f in archivos(j):
        t0 = f.read_text(encoding='utf-8')
        t = RUTA.sub(nueva, t0)
        if t != t0:
            f.write_text(t, encoding='utf-8')
            cambios[str(f.relative_to(RAIZ))] = sum(1 for a, b in zip(RUTA.finditer(t0), RUTA.finditer(t)) if a.group(0) != b.group(0))

resumen = {}
for j in JUEGOS:
    mias = [v for k, v in hechas.items() if k[0] == f'recursos-{j}']
    resumen[j] = {'copias': len(mias), 'bytes_fuente': sum(v['bytes_fuente'] for v in mias), 'bytes': sum(v['bytes'] for v in mias),
                  'segundos': round(sum(v['duracion'] for v in mias), 1),
                  'mayor_diferencia_de_duracion': round(max((abs(v['duracion'] - v['duracion_fuente']) for v in mias), default=0), 3),
                  'mayor_diferencia_de_fin_de_voz': round(max((abs(v['fin_de_voz'] - v['fin_de_voz_fuente']) for v in mias), default=0), 2),
                  'mayor_diferencia_de_sonoridad': round(max((abs(v['lufs'] - v['lufs_fuente']) for v in mias), default=0), 1),
                  'menor_correlacion': min((v['correlacion'] for v in mias), default=None)}
    r = resumen[j]
    print(f'  {j}: {r["copias"]} copias, {r["bytes_fuente"] / 1e6:.2f} → {r["bytes"] / 1e6:.2f} MB; duración ±{r["mayor_diferencia_de_duracion"]} s, '
          f'fin de voz ±{r["mayor_diferencia_de_fin_de_voz"]} s, sonoridad ±{r["mayor_diferencia_de_sonoridad"]} dB, correlación mínima {r["menor_correlacion"]}')
TABLA.write_text(json.dumps({'nota': 'Copias de las voces a 24 kbps (voces-24k/); las fuentes no se tocan. herramientas/voces/voces_24k.py',
                             'resumen': resumen, 'archivos': {v['copia']: v for v in hechas.values()}}, ensure_ascii=False, indent=1), encoding='utf-8')
print('referencias cambiadas:', cambios or 'ninguna')
