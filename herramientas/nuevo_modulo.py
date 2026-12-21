#!/usr/bin/env python3
"""Suma un módulo al sitio (16/12/2026, item 203). Guía completa: herramientas/NUEVO_MODULO.md.

Dos pasos, los dos se pueden repetir sin duplicar nada (cada cambio se salta si ya está hecho):

1) Esqueleto «En proceso» (el módulo todavía no llegó o no está listo):
     python3 herramientas/nuevo_modulo.py --grado 1 --numero 4 --titulo "A mover el nido" --slug a-mover-el-nido
   Crea o registra:
     modulos/<1G-M04>-<slug>.html          juego provisorio «En proceso» (se reemplaza por el de los docentes)
     modulos/recursos-1g-m04/{img,voces}/  carpeta de recursos y su precarga.json (generar_precarga.py)
     js/modulo-1g-m04.js                   ficha del módulo para el sitio (MODS), con la plantilla de lo que hay que cargar
     herramientas/modulos-nivel-1/partidas/guion-1g-m04.js   guion de partida vacío
   y lo anota en: herramientas/generar_precarga.py (MODULOS), herramientas/versionar.py (ARCHIVOS), sw.js (LISTAS),
   js/app.js (PRECARGA_DE), index.html (recorrido diferido), js/datos.js (lugar del mapa: mod y mddi) y
   herramientas/publicacion.txt ([modulos-archivos]: no se publica mientras esté cerrado).
   En el mapa el lugar se sigue viendo «En proceso»: lo decide la lista única js/modulos-abiertos.js.

2) Abrirlo en la copia local, cuando ya están el juego y la ficha cargados:
     python3 herramientas/nuevo_modulo.py --grado 1 --numero 4 --abrir
   Lo suma a js/modulos-abiertos.js, a MODULO_DOCENTES (js/vistas.js), a la ficha de MDDI diferida (js/app.js),
   a los recorridos del equipo (TOURS en js/vistas.js) y a la partida con voces (herramientas/probar_voces_juegos.js).
   Se niega si el juego o la ficha siguen siendo el esqueleto. Publicarlo es otro paso: ver NUEVO_MODULO.md.

Opciones: --clave <clave de MODS> (por omisión, el slug), --simular (muestra qué haría sin escribir),
--sin-sellos (no corre versionar.py al final).
"""
import argparse
import json
import pathlib
import re
import subprocess
import sys
from datetime import date

RAIZ = pathlib.Path(__file__).resolve().parent.parent
MARCA = 'educaplay-esqueleto'   # meta del juego provisorio y comentario de la ficha provisoria
AREAS = {'Matemática': 'mat', 'Lengua': 'len', 'Ciencias Naturales': 'cn', 'Ciencias Sociales': 'cs', 'Educación Digital': 'ed'}

ap = argparse.ArgumentParser(description='Esqueleto «En proceso» de un módulo nuevo, o abrirlo cuando llega (ver herramientas/NUEVO_MODULO.md).')
ap.add_argument('--grado', type=int, required=True)
ap.add_argument('--numero', type=int, required=True)
ap.add_argument('--titulo')
ap.add_argument('--slug')
ap.add_argument('--clave')
ap.add_argument('--abrir', action='store_true')
ap.add_argument('--simular', action='store_true')
ap.add_argument('--sin-sellos', action='store_true')
A = ap.parse_args()
if not (1 <= A.grado <= 7 and 1 <= A.numero <= 99):
    sys.exit('grado entre 1 y 7, número entre 1 y 99')

G, N = A.grado, A.numero
CODIGO = f'{G}G-M{N:02d}'           # 1G-M04
MID = f'{G}g-{N:02d}'               # 1g-04 (id de MDDI y de la lista única)
SUF = f'{G}g-m{N:02d}'              # 1g-m04 (carpetas, js y guion)
REC = f'recursos-{SUF}'
JS = f'js/modulo-{SUF}.js'
GUION = f'herramientas/modulos-nivel-1/partidas/guion-{SUF}.js'
cambios, avisos = [], []


def leer(r):
    return (RAIZ / r).read_text(encoding='utf-8')


def escribir(r, t, que):
    cambios.append(f'{r}: {que}')
    if not A.simular:
        (RAIZ / r).parent.mkdir(parents=True, exist_ok=True)
        (RAIZ / r).write_text(t, encoding='utf-8')


def crear(r, t, que='nuevo'):
    if (RAIZ / r).exists():
        return False
    escribir(r, t, que)
    return True


def mddi():
    """La ficha de MDDI del módulo (js/mddi.js), si existe: título, área y eje oficiales."""
    m = re.search(r'const MDDI_MODULES = (\[.*?\]);\s*$', leer('js/mddi.js'), re.S | re.M)
    try:
        return next((x for x in json.loads(m.group(1)) if x['id'] == MID), None)
    except Exception:
        return None


def html_existente():
    hay = sorted((RAIZ / 'modulos').glob(f'{CODIGO}-*.html'))
    return hay[0].name if hay else None


def clave_existente():
    if (RAIZ / JS).exists():
        m = re.search(r"MODS(?:\.(\w+)|\['([\w-]+)'\])\s*=", leer(JS))
        if m:
            return m.group(1) or m.group(2)
    return None


def anotar_lista(r, patron, elemento, que, antes_de=None):
    """Suma «elemento» (texto ya entre comillas) a una lista o diccionario de JS/Python, si no está.
    De una línea: se reordena. De varias: va al final (o antes de «antes_de») sin tocar el formato."""
    t = leer(r)
    m = re.search(patron, t, re.S)
    if not m:
        avisos.append(f'{r}: no encontré {que}; sumalo a mano: {elemento}')
        return
    cuerpo = m.group('lista')
    if elemento in cuerpo:
        return
    if antes_de and antes_de in cuerpo:
        nuevo = cuerpo.replace(antes_de, elemento + ', ' + antes_de, 1)
    elif '\n' in cuerpo:
        sangria = re.search(r'\n(\s*)\S[^\n]*$', cuerpo).group(1)
        fin = cuerpo.rstrip()
        nuevo = fin + ',\n' + sangria + elemento + cuerpo[len(fin):]
    else:
        items = [x.strip() for x in cuerpo.split(',') if x.strip()]
        sep = ', ' if ', ' in cuerpo or len(items) < 2 else ','   # se respeta cómo estaba escrita
        nuevo = (cuerpo[:len(cuerpo) - len(cuerpo.lstrip())] + sep.join(sorted(items + [elemento]))
                 + cuerpo[len(cuerpo.rstrip()):])
    escribir(r, t[:m.start('lista')] + nuevo + t[m.end('lista'):], que)


# ---------------------------------------------------------------- 1) esqueleto
def esqueleto():
    if not A.titulo or not A.slug:
        sys.exit('Para el esqueleto hacen falta --titulo y --slug (p. ej. --titulo "A mover el nido" --slug a-mover-el-nido)')
    if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', A.slug):
        sys.exit('El slug va en minúsculas, sin acentos, con guiones: a-mover-el-nido')
    ficha = mddi()
    if not ficha:
        avisos.append(f'js/mddi.js no tiene la ficha {MID}: importala con herramientas/importar_mddi.py (sin ella el mapa y las '
                      'guías no reconocen el módulo).')
    elif ficha['title'] != A.titulo:
        avisos.append(f'MDDI llama a {MID} «{ficha["title"]}» y el esqueleto usa «{A.titulo}» (manda el de los docentes).')
    previo = html_existente()
    html = previo or f'{CODIGO}-{A.slug}.html'
    if previo and previo != f'{CODIGO}-{A.slug}.html':
        avisos.append(f'Ya existe modulos/{previo}: se usa ese nombre (el slug {A.slug} no se aplica).')
    clave = clave_existente() or A.clave or A.slug
    area = AREAS.get((ficha or {}).get('area'), '')

    # el juego provisorio: sólo dice «En proceso» y vuelve al mapa; usa los estilos del sitio, sin diseño propio
    crear(f'modulos/{html}', f'''<!DOCTYPE html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="{MARCA}" content="en-proceso">
<title>Módulo {N} · En proceso · Educaplay Primaria</title>
<link rel="icon" href="../arte/marca/icono.png">
<link rel="stylesheet" href="../tokens.css?v=0">
<link rel="stylesheet" href="../estilos.css?v=0">
<!-- Esqueleto de {CODIGO} (herramientas/nuevo_modulo.py, {date.today():%d/%m/%Y}). Se reemplaza entero por el juego de los
     docentes: ver herramientas/NUEVO_MODULO.md. Mientras tanto el sitio no lo abre (no está en js/modulos-abiertos.js). -->
</head>
<body>
<main class="pick" id="main" tabindex="-1">
 <div class="vacio grande">
  <h1>En proceso</h1>
  <p>Esta aventura se está preparando.</p>
  <a class="btn btn-accion btn-big" href="../index.html#/descubrir/{G}">Volver al mapa</a>
 </div>
</main>
</body>
</html>
''', 'juego provisorio «En proceso»')
    for sub in ('img', 'voces'):
        crear(f'modulos/{REC}/{sub}/.gitkeep', '', 'carpeta de recursos')

    # la ficha del módulo para el sitio: lo mínimo para que las rutas digan «En proceso» y la plantilla de lo que falta
    crear(JS, f"""'use strict';
/* ======================================================================
   Módulo {N} de {G}.º grado · {CODIGO} · {A.titulo}
   ======================================================================
   {MARCA}: ficha provisoria creada por herramientas/nuevo_modulo.py ({date.today():%d/%m/%Y}). El módulo está
   «En proceso»: no figura en js/modulos-abiertos.js y el sitio no lo abre. Cuando lleguen la guía, el juego y
   Estar cerca de los docentes, se completa con la misma forma que js/modulo-1g-m03.js (ver NUEVO_MODULO.md):
     eje, cont[], blurb (frase para chicos al tocar el lugar), duration, reward, activity, kw,
     imprimibles (si hay), claveEstado:'educaplay_{CODIGO}_modulo', autoria,
     stations[] (n, p, momento, title, pantalla, aim, historia, consigna, enPantalla, queHace, termina, relacion),
     apr[] (verbo, otro, hace, comprende, curricular[]), card{{…}} (Estar cerca) y guia{{…}} (guía docente).
   Al completarla se borra esta marca y «enProceso», y se corre: python3 herramientas/nuevo_modulo.py --grado {G} --numero {N} --abrir */

MODS['{clave}'] = {{
  id:'{clave}', codigo:'{CODIGO}', numero:{N}, grade:{G}, area:'{area}',
  title:{json.dumps(A.titulo, ensure_ascii=False)}, icon:'brote',
  enProceso:true,
  html:'modulos/{html}',
  stations:[]
}};
""", 'ficha provisoria del módulo')

    crear(GUION, f"""// {CODIGO} «{A.titulo}»: partida completa con aciertos y errores (ver herramientas/probar_voces_juegos.js).
// Guion vacío creado por herramientas/nuevo_modulo.py ({date.today():%d/%m/%Y}): se escribe cuando llega el juego de los docentes.
// Cada paso es [nombre, async () => {{ … }}] y usa los ayudantes T.* de herramientas/modulos-nivel-1/partidas/jugar.js
// (T.boton, T.hasta, T.quieto, T.dijo…); ver guion-1g-m03.js y guion-2g-m03.js. Ejemplo del primer paso:
//   ['portada → JUGAR', async () => {{ await T.hasta(() => T.boton('JUGAR'), 60000, 'JUGAR'); await T.quieto(300); T.boton('JUGAR').click(); }}],
module.exports.pasos = [
];
""", 'guion de partida vacío')

    # registros
    anotar_lista('herramientas/generar_precarga.py', r"MODULOS = \[(?P<lista>.*?\))\]\n", f"('{html}', '{REC}')", 'lista de precargas (MODULOS)')
    # index.html va siempre último en ARCHIVOS: sus ?v= dependen de los demás
    anotar_lista('herramientas/versionar.py', r"ARCHIVOS = \[(?P<lista>.*?)\]", f"'modulos/{html}'", 'ARCHIVOS', antes_de="'index.html'")
    anotar_lista('sw.js', r"const LISTAS = \[(?P<lista>[^\]]*)\]", f"'modulos/{REC}/precarga.json'", 'LISTAS')
    anotar_lista('js/app.js', r"const PRECARGA_DE = \{(?P<lista>[^}]*)\}", f"'{MID}':'{SUF}'", 'PRECARGA_DE')

    t = leer('index.html')
    if f'data-src="{JS}' not in t:
        ultimos = list(re.finditer(r'<script type="application/x-recorrido" data-src="js/modulo-[^"]+"></script>\n', t))
        if ultimos:
            p = ultimos[-1].end()
            escribir('index.html', t[:p] + f'<script type="application/x-recorrido" data-src="{JS}?v=0"></script>\n' + t[p:],
                     'recorrido diferido del módulo')
        else:
            avisos.append(f'index.html: no encontré los recorridos de módulos; sumá {JS} a mano')

    mapa(clave)

    t = leer('herramientas/publicacion.txt')
    propios = [f'modulos/{html}', f'modulos/{REC}', JS, GUION]
    faltan = [r for r in propios if f'\n{MID} {r}\n' not in t + '\n']
    publicado = re.search(r'\[modulos-publicados\](.*?)\n\[', t, re.S)
    if publicado and re.search(rf'^{MID}\s*$', publicado.group(1), re.M):
        avisos.append(f'{MID} figura en [modulos-publicados] de publicacion.txt: el esqueleto se publicaría. Sacalo de ahí.')
    elif faltan:
        bloque = f'# {date.today():%d/%m/%Y}: {CODIGO} ({A.titulo}), esqueleto «En proceso» (herramientas/nuevo_modulo.py): cerrado, no se publica.\n'
        bloque += ''.join(f'{MID} {r}\n' for r in faltan)
        escribir('herramientas/publicacion.txt', t.rstrip('\n') + '\n' + bloque, 'archivos propios del módulo (no se publican)')


def mapa(clave):
    """El lugar N del mapa del grado pasa a nombrar su módulo (mod y mddi). Sigue «En proceso» mientras no esté abierto:
    lo hace js/vistas.js con la lista única."""
    r = 'js/datos.js'
    t = leer(r)
    mundo = re.search(rf'\n  {G}:\{{(.*?)(?=\n  \d:\{{|\n\}};)', t, re.S)
    if not mundo or 'nodes:[' not in mundo.group(1):
        avisos.append(f'js/datos.js: el mundo de {G}.º grado no tiene mapa todavía (ready:false). Cuando lo tenga, el lugar del '
                      f"módulo va con mod:'{clave}', mddi:'{MID}' (sin soon).")
        return
    if f"mddi:'{MID}'" in mundo.group(1):
        return
    nodos = list(re.finditer(r"\{id:'[^']+'[^\n]*?\}(?=,?\s*(?://[^\n]*)?\n)", mundo.group(1)))
    if len(nodos) < N:
        avisos.append(f'js/datos.js: el mapa de {G}.º tiene {len(nodos)} lugares y no hay lugar {N}. Agregalo a mano: '
                      f"{{id:'…',mod:'{clave}',mddi:'{MID}',x:…,y:…,zone:'…',icon:'…',requires:[]}} y su camino en edges.")
        return
    n = nodos[N - 1]
    viejo = n.group(0)
    if 'mddi:' in viejo:
        avisos.append(f'js/datos.js: el lugar {N} de {G}.º ya es de otro módulo ({viejo[:60]}…); no se toca.')
        return
    nuevo = re.sub(r"soon:true,", f"mod:'{clave}',mddi:'{MID}',", viejo, count=1)
    if nuevo == viejo:   # lugar sin «soon»: se le suman mod y mddi después del id
        nuevo = re.sub(r"^(\{id:'[^']+',)", lambda x: x.group(1) + f"mod:'{clave}',mddi:'{MID}',", viejo)
    # el título y la frase «en proceso» los pone js/vistas.js mientras esté cerrado; abierto, salen de la ficha
    nuevo = re.sub(r"title:'Módulo \d+',", '', nuevo)
    nuevo = re.sub(r"blurb:'Esta aventura está en proceso\.',", '', nuevo)
    ini = mundo.start(1) + n.start()
    escribir(r, t[:ini] + nuevo + t[ini + len(viejo):], f'lugar {N} del mapa de {G}.º → {MID}')


# ---------------------------------------------------------------- 2) abrir
def abrir():
    html = html_existente()
    clave = clave_existente()
    if not html or not clave:
        sys.exit(f'{CODIGO} no tiene esqueleto: corré primero el paso 1 (--titulo y --slug).')
    errores = []
    if MARCA in leer(f'modulos/{html}'):
        errores.append(f'modulos/{html} sigue siendo el juego provisorio: reemplazalo por el de los docentes.')
    js = leer(JS)
    if MARCA in js or re.search(r'enProceso\s*:\s*true', js) or re.search(r'stations\s*:\s*\[\s*\]', js):
        errores.append(f'{JS} sigue siendo la ficha provisoria: completala (stations, card, apr, guia…) y borrá la marca y enProceso.')
    if errores:
        sys.exit('No se abre todavía:\n  - ' + '\n  - '.join(errores))
    ficha = mddi() or {}
    titulo = re.search(r"title:\s*(['\"])(.*?)\1", js)
    titulo = titulo.group(2) if titulo else ficha.get('title', CODIGO)
    area = AREAS.get(ficha.get('area'), '') or (re.search(r"area:'(\w+)'", js) or [None, 'mat'])[1]

    anotar_lista('js/modulos-abiertos.js', r"const MODULOS_ABIERTOS = \[(?P<lista>[^\]]*)\]", f"'{MID}'", 'MODULOS_ABIERTOS')
    anotar_lista('js/vistas.js', r"const MODULO_DOCENTES = \{(?P<lista>[^}]*)\}", f"'{MID}':'{clave}'", 'MODULO_DOCENTES')
    if (RAIZ / f'js/mddi-fichas/{MID}.js').exists():
        t = leer('js/app.js')
        if f"'mddi:{MID}'" not in t:
            m = re.search(r"\n(\s*)'mddi:[^\n]*\],?\n(?!\s*'mddi:)", t)
            if m:
                linea = f"\n{m.group(1)}'mddi:{MID}': ['js/mddi-fichas/{MID}.js?v=0'],"
                escribir('js/app.js', t[:m.end() - 1] + linea + t[m.end() - 1:], 'ficha de MDDI diferida')
            else:
                avisos.append(f"js/app.js: sumá a DIFERIDOS 'mddi:{MID}': ['js/mddi-fichas/{MID}.js?v=0']")
    else:
        avisos.append(f'No existe js/mddi-fichas/{MID}.js: importala con herramientas/importar_mddi.py.')

    # recorridos del equipo (#/equipo): uno por público, con lo que siempre existe; los pasos por actividad se suman a mano
    t = leer('js/vistas.js')
    if f'/mddi/{MID}' not in t.split('const TOURS', 1)[-1].split('];', 1)[0]:
        g, mundo = f'{G}.º grado', f'#/descubrir/{G}'
        nuevos = {
            'niño': f"  {{t:'Recorrido niño · {g}, módulo {N}',steps:[['Bienvenida','#/'],['Selección de entrada','#/inicio'],['Elegí tu grado','#/descubrir'],['{g}: el mapa','{mundo}'],['Módulo {N}: {titulo}','#/descubrir/{G}/mddi/{MID}'],['Actividad 1 directa','#/descubrir/{G}/mddi/{MID}?act=1']]}},",
            'docente': f"  {{t:'Recorrido docente · {g}, módulo {N}',steps:[['Proyectar','#/proyectar'],['Guías docentes','#/proyectar/guias'],['Guía docente: {titulo}','#/proyectar/guias/{MID}?g={G}&a={area}'],['Guía: las actividades','#/proyectar/guias/{MID}?g={G}&a={area}&tab=actividades'],['Probar el módulo','#/proyectar/actividad/{MID}?g={G}&a={area}']]}},",
            'adulto': f"  {{t:'Recorrido adulto · {g}, módulo {N}',steps:[['Acompañar','#/acompanar'],['Estar cerca','#/acompanar/estar-cerca'],['Estar cerca: {titulo}','#/acompanar/mddi/{MID}'],['Aprendizajes en acción','#/acompanar/aprendizajes']]}},",
        }
        for quien, linea in nuevos.items():
            lineas = t.split('\n')
            idx = [i for i, l in enumerate(lineas) if l.startswith(f"  {{t:'Recorrido {quien} ·")]
            if not idx:
                avisos.append(f'js/vistas.js: no encontré los recorridos «{quien}»; sumá a mano: {linea.strip()}')
                continue
            i = idx[-1]
            if not lineas[i].rstrip().endswith(','):   # el último de TOURS no lleva coma
                lineas[i] = lineas[i].rstrip() + ','
                linea = linea.rstrip(',')
            lineas.insert(i + 1, linea)
            t = '\n'.join(lineas)
        escribir('js/vistas.js', t, 'recorridos del equipo')

    # la partida completa con voces (verificar --completo la corre para los juegos de JUEGOS que se nombren)
    r = 'herramientas/probar_voces_juegos.js'
    t = leer(r)
    if f"'{SUF}'" not in t:
        anotar_lista(r, r"const JUEGOS = \{(?P<lista>[^}]*)\}", f"'{SUF}': '{html[:-5]}'", 'JUEGOS')
    avisos.append(f'Para que verificar --completo juegue la partida: en herramientas/verificar.js sumá '
                  f"correr('Partida y voces de {CODIGO} (normal, 3G, sin red)', process.execPath, ['herramientas/probar_voces_juegos.js', '{SUF}']); "
                  f'y escribí {GUION}.')


if A.abrir:
    abrir()
else:
    esqueleto()

print(('Simulación: ' if A.simular else '') + (f'{CODIGO}: {len(cambios)} cambio(s)' if cambios else f'{CODIGO}: ya estaba todo hecho'))
for c in cambios:
    print('  ·', c)
for a in avisos:
    print('  AVISO:', a)
if cambios and not A.simular and not A.sin_sellos:
    # sellos: ?v=, precargas (también la del módulo nuevo) y VERSION del service worker
    sys.exit(subprocess.run([sys.executable, str(RAIZ / 'herramientas/versionar.py')], cwd=RAIZ).returncode)
