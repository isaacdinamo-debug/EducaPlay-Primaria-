#!/usr/bin/env python3
"""Coteja los textos del sitio con la entrega vigente de los docentes (14/12/2026), módulo por módulo.
Saca de cada archivo las frases (literales de texto con al menos 3 palabras, sin base64) y lista
las que están sólo en la entrega y sólo en el sitio, para revisarlas a mano en el listado.
  python3 herramientas/incongruencias-2026-12-16/cotejar.py > /tmp/cotejo.txt
"""
import re, sys, os, html, unicodedata, difflib, glob
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ENT = os.path.abspath(os.path.join(RAIZ, '..', '02_DOCENTES_Y_MINISTERIO', 'prototipos_de_los_docentes', '2026-12-14_version_vigente'))
if not os.path.isdir(ENT):
    ENT = '/Users/isaac/Documents/EducaPlay/Educaplay Primaria 2/02_DOCENTES_Y_MINISTERIO/prototipos_de_los_docentes/2026-12-14_version_vigente'
E = lambda d, *p: os.path.join(ENT, unicodedata.normalize('NFD', d) if not os.path.isdir(os.path.join(ENT, d)) else d, 'EducaPlay-Primaria', *p)
S = lambda *p: os.path.join(RAIZ, *p)
MOD = [
  ('1G-M01', '1er_Grado_Módulo_1', ['modulos/1G-M01-tesoros-en-el-ibera.html'], ['modulos/1G-M01-tesoros-en-el-ibera.html'], 'js/modulo-1g-m01.js', 'materiales/tarjetas-tesoros-en-el-ibera.html'),
  ('1G-M02', '1er_Grado_Módulo_2', ['modulos/G1-M02-una-pista-una-aventura.html'], ['modulos/1G-M02-una-pista-una-aventura.html'], 'js/modulo-1g-m02.js', 'materiales/tarjetas-una-pista-una-aventura.html'),
  ('1G-M03', '1er_Grado_Módulo_3', ['modulos/1G-M03-en-el-camalotal.html'], ['modulos/1G-M03-en-el-camalotal.html'], 'js/modulo-1g-m03.js', 'materiales/cartas-y-fichas-en-el-camalotal.html'),
  ('2G-M01', '2do_Grado_Módulo_1', ['modulos/2G-M01-cuidado-con-el-tronco-que-respira.html'], ['modulos/2G-M01-cuidado-con-el-tronco-que-respira.html'], 'js/modulo-2g-m01.js', 'materiales/cuadernillo-cuidado-con-el-tronco-que-respira.html'),
  ('2G-M02', '2do_Grado_Módulo_2', ['modulos/2G-M02-mision-en-las-alturas.html'], ['modulos/2G-M02-mision-en-las-alturas.html'], 'js/modulo-2g-m02.js', 'materiales/tableros-mision-en-las-alturas.html'),
  ('2G-M03', '2do_Grado_Módulo_3', ['modulos/2G-M03-adivina-adivinador.html'], ['modulos/2G-M03-adivina-adivinador.html'], 'js/modulo-2g-m03.js', 'materiales/tarjetas-adivina-adivinador.html'),
]
def leer(p):
    try: s = open(p, encoding='utf8', errors='replace').read()
    except FileNotFoundError: return ''
    return re.sub(r'data:[a-z]+/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+', '', s)
def norm(t):
    t = html.unescape(re.sub(r'<[^>]+>', ' ', t)).replace("\\'", "'").replace('\\n', ' ')
    t = re.sub(r'\$\{[^}]*\}', '…', t)
    return unicodedata.normalize('NFC', re.sub(r'\s+', ' ', t)).strip()
def codigo(p):
    """cadenas del código de p (sin los índices de voces)"""
    if not os.path.exists(p): return []
    import subprocess, json
    r = subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cadenas.js'), p], capture_output=True, text=True, cwd=RAIZ)
    # fuera las claves de los índices de voces («personaje|frase»): guardan frases viejas sin uso
    return [x for x in json.loads(r.stdout or '[]') if not re.match(r'^(recursos-|data:|\.\./|[A-Za-zñ]+\|)', x)]
def sin_indice(s): return re.sub(r'(?:const|let|var)?\s*(?:IDS_VOZ|AUDIOS_VOZ|VOCES_\w*)\s*=\s*\{.*?\};', '', s, flags=re.S)
def frases(s, es_html=False):
    out = set()
    if es_html and isinstance(s, str):
        cuerpo = re.sub(r'<(script|style)[^>]*>.*?</\1>', ' ', s, flags=re.S)
        for m in re.split(r'<(?:p|li|h\d|td|th|div|span|b|strong|em)[^>]*>', cuerpo):
            t = norm(m)
            if len(t.split()) >= 3: out.add(t)
    # las cadenas del código, con acorn (cadenas.js): no se confunden comentarios ni plantillas
    for t in s if isinstance(s, list) else []:
        t = norm(t)
        if len(t.split()) >= 3: out.add(t)
    return out
CODIGO = re.compile(r'[{};=<>`]|\)\s*[,;.(]|\bfunction\b|\.\w+\(|^[\s:,)\]]|M… |^[\d.,\s\[\]:]+$')
def es_texto(t): return not CODIGO.search(t) or re.match(r"^(narrador|kapi|tata|guacamayo|yvy|yvytu|caraya|mbyja|ita|morotí|aguara|yacare|pez|rana|pata|nasaindy|arandu|yrupe|yvoty)\|", t)
def clave(t):
    t = re.sub(r'^\w+\|', '', t)   # «personaje|frase» y la frase sola cuentan igual
    return re.sub(r'[^a-z0-9ñ ]', '', unicodedata.normalize('NFD', t.lower()).encode('ascii', 'ignore').decode()).strip()
def cotejar(nombre, a, b, solo_entrega=False):
    ka = {clave(x): x for x in a if es_texto(x)}; kb = {clave(x): x for x in b if es_texto(x)}
    solo_e = [ka[k] for k in ka if k not in kb]; solo_s = [kb[k] for k in kb if k not in ka]
    print(f'\n### {nombre}: entrega {len(ka)} frases, sitio {len(kb)}; sólo entrega {len(solo_e)}, sólo sitio {len(solo_s)}')
    usadas = set()
    for x in sorted(solo_e):
        m = difflib.get_close_matches(clave(x), [clave(y) for y in solo_s], n=1, cutoff=0.6)
        if m:
            y = next(y for y in solo_s if clave(y) == m[0]); usadas.add(y)
            print('  ~ E: ' + x[:400] + '\n    S: ' + y[:400])
        else: print('  - E: ' + x[:400])
    for y in ([] if solo_entrega else sorted(solo_s)):
        if y not in usadas: print('  + S: ' + y[:400])
for cod, d, je, js_, guia, mat in MOD:
    print('\n\n======== ' + cod)
    # en el sitio las voces están en un índice aparte (modulos/recursos-xx/voces/*.js: «personaje|frase» → mp3)
    # sólo lo que el juego dice o muestra: fuera los índices de voces («personaje|frase» → mp3), que guardan frases viejas sin uso
    cotejar(cod + ' juego', set().union(*[frases(codigo(E(d, f))) | frases(leer(E(d, f)), True) for f in je]), set().union(*[frases(codigo(S(f))) | frases(leer(S(f)), True) for f in js_]))
    cotejar(cod + ' guía', frases(codigo(E(d, guia))), frases(codigo(S(guia))))
    cotejar(cod + ' imprimible', frases(leer(E(d, mat)), True), frases(leer(S(mat)), True))
# textos comunes del sitio (mapas, Acompañar, Proyectar): datos.js y vistas.js de las entregas más nuevas contra todo js/ del sitio
SITIO_JS = set().union(*[frases(codigo(f)) for f in glob.glob(S('js', '*.js')) + glob.glob(S('js', 'mddi-fichas', '*.js'))])
for f in ['js/datos.js', 'js/vistas.js', 'js/app.js', 'js/mddi.js']:
    ent = set().union(*[frases(codigo(E(d, f))) for d in ['1er_Grado_Módulo_3', '2do_Grado_Módulo_3']])
    cotejar('comunes ' + f, ent, SITIO_JS if f != 'js/mddi.js' else SITIO_JS, solo_entrega=True)
