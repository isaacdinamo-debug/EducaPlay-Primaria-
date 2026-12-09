#!/usr/bin/env python3
"""Saca a archivos las imágenes, voces y letras que un juego de los docentes trae embebidas (base64).

Igual que se hizo con 1G-M01 (T-3, 30/11): cada imagen o voz pasa a modulos/recursos-<mod>/{img,voces,fuentes}/
con el nombre de su contenido (sha256, 16 caracteres) y el HTML la nombra por su ruta. Así el juego baja de
10-14 MB a unos 300 KB y cada archivo se descarga recién cuando se usa (y queda en caché).

Si el archivo es idéntico a uno que ya está en recursos-1g-m01 (sprites de Kapi, letras), se usa ese:
se descarga una sola vez para todos los módulos.

Reemplaza:
  - cada «data:<tipo>;base64,<datos>» por la ruta (en CSS, en atributos y en cadenas de JavaScript);
  - cada cadena de JavaScript que es base64 «pelado» de una imagen WebP/PNG (sin el prefijo data:) por la ruta.
    El código que decodificaba esas cadenas con atob() se corrige aparte (ver integrar_juegos.py): este
    script avisa dónde aparecen.

Uso: python3 herramientas/modulos-docentes-12-09/extraer_recursos.py <juego.html> <recursos> [--salida otro.html]
     (recursos: nombre de la carpeta, por ejemplo recursos-1g-m02; se crea al lado del juego)
"""
import base64, hashlib, pathlib, re, sys

args = [a for a in sys.argv[1:] if not a.startswith('--')]
juego = pathlib.Path(args[0]).resolve()
carpeta = args[1]
salida = pathlib.Path(sys.argv[sys.argv.index('--salida') + 1]).resolve() if '--salida' in sys.argv else juego
base = juego.parent
REC = base / carpeta
COMUN = base / 'recursos-1g-m01'

EXT = {'image/webp': ('img', 'webp'), 'image/png': ('img', 'png'), 'image/jpeg': ('img', 'jpg'), 'image/svg+xml': ('img', 'svg'),
       'image/gif': ('img', 'gif'), 'audio/mpeg': ('voces', 'mp3'), 'audio/mp3': ('voces', 'mp3'), 'audio/wav': ('voces', 'wav'),
       'font/woff2': ('fuentes', 'woff2'), 'video/webm': ('img', 'webm')}

# lo que ya existe en recursos-1g-m01, por contenido
ya = {}
if COMUN.exists():
    for f in COMUN.rglob('*'):
        if f.is_file():
            ya[hashlib.sha256(f.read_bytes()).hexdigest()] = 'recursos-1g-m01/' + f.relative_to(COMUN).as_posix()

stats = {'nuevos': 0, 'compartidos': 0, 'bytes': 0}
hechos = {}


def guardar(datos, tipo):
    h = hashlib.sha256(datos).hexdigest()
    if h in hechos:
        return hechos[h]
    if h in ya:
        stats['compartidos'] += 1
        hechos[h] = ya[h]
        return ya[h]
    sub, ext = EXT.get(tipo, ('img', 'bin'))
    destino = REC / sub / f'{h[:16]}.{ext}'
    destino.parent.mkdir(parents=True, exist_ok=True)
    if not destino.exists():
        destino.write_bytes(datos)
    stats['nuevos'] += 1
    stats['bytes'] += len(datos)
    hechos[h] = f'{carpeta}/{sub}/{h[:16]}.{ext}'
    return hechos[h]


html = juego.read_text(encoding='utf-8')
antes = len(html.encode())


def uri(m):
    tipo, b64 = m.group(1), m.group(2)
    return guardar(base64.b64decode(b64 + '=' * (-len(b64) % 4)), tipo)


html = re.sub(r'data:([a-z]+/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=]+)', uri, html)

avisos = []


def pelado(m):
    b64 = m.group(2)
    try:
        datos = base64.b64decode(b64 + '=' * (-len(b64) % 4), validate=True)
    except Exception:
        return m.group(0)
    if datos[:4] == b'RIFF' and datos[8:12] == b'WEBP':
        tipo = 'image/webp'
    elif datos[:8] == b'\x89PNG\r\n\x1a\n':
        tipo = 'image/png'
    elif datos[:3] == b'ID3' or datos[:2] in (b'\xff\xfb', b'\xff\xf3', b'\xff\xf2'):
        tipo = 'audio/mpeg'
    else:
        return m.group(0)
    avisos.append(m.start())
    return m.group(1) + guardar(datos, tipo) + m.group(3)


html = re.sub(r'(["\'])([A-Za-z0-9+/]{400,}={0,2})(\1)', pelado, html)
salida.write_text(html, encoding='utf-8')
despues = len(html.encode())
print(f'{juego.name}: {antes/1048576:.2f} MB → {despues/1024:.0f} KB · {stats["nuevos"]} archivos nuevos '
      f'({stats["bytes"]/1048576:.2f} MB) en {carpeta}/, {stats["compartidos"]} compartidos con recursos-1g-m01 · '
      f'{len(avisos)} cadenas base64 sin prefijo (revisar quién las decodifica con atob)')
for linea in sorted({html.count('\n', 0, p) + 1 for p in avisos})[:40]:
    pass
