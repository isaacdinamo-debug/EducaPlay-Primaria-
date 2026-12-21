#!/usr/bin/env python3
"""Sincroniza las versiones de recursos, la precarga y el service worker."""
import hashlib
import pathlib
import re
import subprocess
import sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
REVISAR = '--revisar' in sys.argv
LISTA = (RAIZ / 'herramientas/publicacion.txt').read_text(encoding='utf-8')   # C-07: lista única


def seccion(nombre):
    salida, dentro = [], False
    for linea in LISTA.splitlines():
        if linea.startswith('['):
            dentro = linea.strip() == f'[{nombre}]'
        elif dentro and linea.strip() and not linea.lstrip().startswith('#'):
            salida.append(linea.strip())
    return salida


INCLUIR = seccion('sitio')
EXCLUIR = seccion('sitio-excluir')
ARCHIVOS = ['js/app.js', 'modulos/1G-M01-tesoros-en-el-ibera.html', 'modulos/1G-M02-una-pista-una-aventura.html', 'modulos/1G-M03-en-el-camalotal.html', 'modulos/2G-M03-adivina-adivinador.html',
            'modulos/2G-M01-cuidado-con-el-tronco-que-respira.html', 'modulos/2G-M02-mision-en-las-alturas.html', 'modulos/1G-M04-a-mover-el-nido.html', 'modulos/1G-M05-el-camino-de-las-huellas.html', 'modulos/2G-M04-los-vecinos-del-timbo.html', 'modulos/2G-M05-palabras-del-ibera.html', 'index.html']
fallos = []


def digest(datos):
    return hashlib.sha256(datos).hexdigest()


def corregir(ruta, contenido):
    archivo = RAIZ / ruta
    actual = archivo.read_text(encoding='utf-8')
    if actual != contenido:
        if REVISAR:
            fallos.append(ruta)
        else:
            archivo.write_text(contenido, encoding='utf-8')


for nombre in ARCHIVOS:
    texto = (RAIZ / nombre).read_text(encoding='utf-8')

    def cambiar(match):
        recurso = match.group('ruta')
        destino = RAIZ / recurso.lstrip('/')
        if recurso.startswith('../'):   # C-02: los juegos piden el motor común como ../js/motor-juego*.js
            destino = (RAIZ / nombre).parent / recurso
        if not destino.is_file():
            fallos.append(f'{nombre}: falta {recurso}')
            return match.group(0)
        esperado = recurso + '?v=' + digest(destino.read_bytes())[:8]
        if REVISAR and esperado != match.group(0):
            fallos.append(recurso)
        return esperado

    texto = re.sub(r'(?P<ruta>[\w./-]+\.(?:css|js|woff2|webp|avif|mp3))\?v=[\w.-]+', cambiar, texto)
    corregir(nombre, texto)

generador = subprocess.run([sys.executable, str(RAIZ / 'herramientas/generar_precarga.py'), *(['--revisar'] if REVISAR else [])], cwd=RAIZ)
if generador.returncode:
    fallos.append('modulos/recursos-1g-m01/precarga.json')

# La versión no se incluye a sí misma: así el cálculo tiene un punto fijo.
# también los archivos nuevos todavía sin agregar (si no, la versión queda desfasada después del commit)
seguimiento = subprocess.check_output(['git', 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], cwd=RAIZ).decode().split('\0')
publicados = sorted(r for r in seguimiento if r and any(r == p or r.startswith(p + '/') for p in INCLUIR)
                   and not any(r == p or r.startswith(p + '/') for p in EXCLUIR)
                   and r != 'sw.js' and (RAIZ / r).is_file())
huella = hashlib.sha256()
for ruta in publicados:
    huella.update(ruta.encode() + b'\0' + bytes.fromhex(digest((RAIZ / ruta).read_bytes())))
version = 'educaplay-' + huella.hexdigest()[:12]
sw = (RAIZ / 'sw.js').read_text(encoding='utf-8')
sw_nuevo = re.sub(r"const VERSION = '[^']+';[^\n]*", f"const VERSION = '{version}';", sw, count=1)
corregir('sw.js', sw_nuevo)

if fallos:
    print('Versiones desfasadas: ' + ', '.join(dict.fromkeys(fallos)), file=sys.stderr)
    sys.exit(1)
print('Versiones y precarga al día: ' + version)
