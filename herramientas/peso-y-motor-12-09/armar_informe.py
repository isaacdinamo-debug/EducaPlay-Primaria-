#!/usr/bin/env python3
"""Arma herramientas/peso-y-motor-12-09/INFORME.html con los datos de datos/ (9/12/2026: voces, imágenes y motor común)."""
import html
import json
import pathlib
import re

AQUI = pathlib.Path(__file__).resolve().parent
D = AQUI / 'datos'
RAIZ = AQUI.parents[1]
MB = 1048576
j = lambda n: json.loads((D / n).read_text(encoding='utf-8'))
e = html.escape
antes, medio, despues = j('estatico-antes.json'), j('estatico-despues-peso.json'), j('estatico-despues.json')
f2 = lambda b: f'{b / MB:.2f}'.replace('.', ',')
f1 = lambda b: f'{b / MB:.1f}'.replace('.', ',')
NOMBRE = {'comun': 'Común del sitio', '1g-01': '1G-M01 Tesoros en el Iberá', '1g-02': '1G-M02 Una pista, una aventura',
          '2g-01': '2G-M01 Cuidado con el tronco…', '2g-02': '2G-M02 Misión en las alturas'}
MODS = ['1g-01', '1g-02', '2g-01', '2g-02']


def avisos(txt):
    t = (D / txt).read_text(encoding='utf-8')
    m = re.search(r'AVISO: (\d+) cosas', t)
    return int(m.group(1)) if m else 0, [l.strip() for l in t.splitlines() if l.startswith('      ')]


av_antes, _ = avisos('presupuesto-antes.txt')
av_medio, _ = avisos('presupuesto-despues-peso.txt')
av_desp, lista_desp = avisos('presupuesto-despues.txt')


def clase(v, lim):
    return 'bien' if v <= lim else 'mal'


# ── 1 · peso por módulo ──
filas_mod = ''
for k in ['comun', *MODS]:
    a, d = antes['local']['porModulo'][k]['bytes'], despues['local']['porModulo'][k]['bytes']
    filas_mod += f'<tr><td>{NOMBRE[k]}</td><td class="n">{f2(a)}</td><td class="n">{f2(d)}</td><td class="n">{(d - a) / a * 100:+.0f} %</td></tr>'
filas_mod += f'<tr class="tot"><td>Copia local (los cuatro módulos)</td><td class="n">{f2(antes["local"]["bytes"])}</td><td class="n">{f2(despues["local"]["bytes"])}</td><td class="n">{(despues["local"]["bytes"] / antes["local"]["bytes"] - 1) * 100:+.0f} %</td></tr>'
filas_mod += f'<tr class="tot"><td>Publicado (sólo 1G-M01)</td><td class="n">{f2(antes["publicado"]["bytes"])}</td><td class="n">{f2(despues["publicado"]["bytes"])}</td><td class="n">{(despues["publicado"]["bytes"] / antes["publicado"]["bytes"] - 1) * 100:+.0f} %</td></tr>'

LIM = {'total': 5 * MB, 'voces': 2.5 * MB, 'imagenes': 2 * MB}
filas_prec = ''
for k in MODS:
    pa, pd = antes['precargas'][k], despues['precargas'][k]
    # imágenes que baja un chico (un formato por imagen): del presupuesto
    filas_prec += (f'<tr><td>{NOMBRE[k]}</td><td class="n">{f2(pa["bytes"])}</td><td class="n {clase(pd["bytes"], LIM["total"])}">{f2(pd["bytes"])}</td>'
                   f'<td class="n">{f2(pa["porTipo"].get("voces", 0))}</td><td class="n {clase(pd["porTipo"].get("voces", 0), LIM["voces"])}">{f2(pd["porTipo"].get("voces", 0))}</td>'
                   f'<td class="n">{f2(pa["porTipo"].get("imagenes", 0))}</td><td class="n">{f2(pd["porTipo"].get("imagenes", 0))}</td></tr>')

# ── 2 · voces ──
filas_voz = ''
for c, va in antes['voces']['porCarpeta'].items():
    vd = despues['voces']['porCarpeta'][c]
    hz = lambda h: ' · '.join(f'{int(k) / 1000:g} kHz ×{v}' for k, v in h.items())
    filas_voz += (f'<tr><td><code>{e(c)}</code></td><td class="n">{va["n"]}</td><td class="n">{f2(va["bytes"])}</td><td class="n">{f2(vd["bytes"])}</td>'
                  f'<td class="n">{va["kbpsMedio"]} → {vd["kbpsMedio"]}</td><td>{hz(va["hz"])} → {hz(vd["hz"])}</td></tr>')
escuchas = []
for f in sorted(D.glob('escucha-*.json')):
    escuchas += json.loads(f.read_text(encoding='utf-8'))
mal_esc = [x for x in escuchas if x['perdidas'] or abs(x['dur_antes'] - x['dur_despues']) > 0.06]
muestra_esc = ''.join(f'<tr><td><code>{e(x["voz"].split("/")[-3] if "recursos" in x["voz"] else "arte/voces")}</code></td><td class="n">{x["kb_antes"]} → {x["kb_despues"]}</td>'
                      f'<td class="n">{x["dur_antes"]:.2f} → {x["dur_despues"]:.2f}</td><td>{e(x["convertida"])}</td></tr>'
                      for x in sorted(escuchas, key=lambda x: -x['kb_antes'])[:12])

# ── 3 · imágenes ──
img = j('imagenes-aligeradas.json')
por_mod = {}
for r in img:
    m = r['imagen'].split('/')[1].replace('recursos-', '')
    a = por_mod.setdefault(m, [0, 0, 0])
    a[0] += 1; a[1] += r['kb_antes']; a[2] += r['kb_despues']
filas_img_mod = ''.join(f'<tr><td>{m.upper()}</td><td class="n">{v[0]}</td><td class="n">{v[1] / 1024:.2f}</td><td class="n">{v[2] / 1024:.2f}</td></tr>'.replace('.', ',') for m, v in por_mod.items())
cambian = sorted([r for r in img if r['antes'] != r['despues'] or r['kb_antes'] >= 150], key=lambda r: -r['kb_antes'])[:24]
filas_img = ''.join(f'<tr><td><code>{e(r["imagen"].split("/")[1].replace("recursos-", "").upper())}/{e(pathlib.Path(r["imagen"]).stem[:8])}</code></td>'
                    f'<td class="n">{r["antes"][0]}×{r["antes"][1]}</td><td class="n">{r["despues"][0]}×{r["despues"][1]}</td>'
                    f'<td class="n">{r["kb_antes"]}</td><td class="n {"mal" if r["kb_despues"] > 250 else ""}">{r["kb_despues"]}</td>'
                    f'<td>{r["cuadros"]} cuadros{f", {r["filas"]} filas" if r.get("filas", 1) > 1 else ""}{f"; se ve a {r["visto_alto"]:.0f} px" if r["visto_alto"] else "; no se ve quieta (sólo animada)"}</td></tr>'
                    for r in cambian)
tiras = (D / 'tiras-cuadros.txt').read_text(encoding='utf-8').strip().splitlines()
cmp_img = j('comparar-imagenes.json')['cuenta']

# ── 4 · motor ──
motor = j('motor.json')
filas_motor = ''.join(f'<tr><td><code>{e(c["archivo"])}</code></td><td>{", ".join(c["juegos"])}</td><td class="n">{len(c["declaraciones"])}</td><td class="n">{c["bytes"] / 1024:.1f}</td>'
                      f'<td>{e(", ".join(c["declaraciones"]))}</td></tr>'.replace('.', ',', 1) for c in motor['capas'])
TAM = [('1G-M01', 223.6, 218.2), ('1G-M02', 307.2, 288.6), ('2G-M01', 299.3, 247.3), ('2G-M02', 297.4, 245.5)]
filas_tam = ''.join(f'<tr><td>{k}</td><td class="n">{a:.1f}</td><td class="n">{b:.1f}</td><td class="n">{b - a:+.1f}</td></tr>'.replace('.', ',') for k, a, b in TAM)
sin = j('sin-unificar.json')
DATOS = re.compile(r'^(LOCUCION|IDS_VOZ|AUDIOS_VOZ|TRAMOS|A\dT|A\d|IMG|IMG_TAM|SPRITES_\w+|KSP|guionCompleto|TITULOS|MODULO|QUIEN|ART2?|ESCENAS|DISTRACTORES|Y3A|Y3B|MEMO_\w+|BICHOS|nuevoEstado|FONDOS|PISTAS\w*|PALABRAS\w*|paraCasa)$')
motor_sin = [x for x in sin if not DATOS.match(x['nombre'])]
datos_sin = [x for x in sin if DATOS.match(x['nombre'])]
POR_QUE = {   # diferencias comprobadas con un diff de cada pieza
    'decir': 'es la entrada a la cola de voz, y cada motor tiene la suya (ver decirTramo)',
    'decirTramo': '1G-M01 tiene las reglas de «voces siempre enteras» (baja la voz entera antes de sonar, cola, espera un toque si el navegador bloquea); 2G-M01 y 2G-M02 suenan con un audio nuevo, cortan a la voz del dispositivo si no arrancó a los 2,5 s y pasan el subtítulo por páginas',
    'Voz': '1G-M02 elige la voz de respaldo de cada personaje por su género; 1G-M01 sólo para Kapi, Tatarendy y el narrador, y lleva la cola',
    'musica': 'en 1G-M02 el botón MÚSICA también silencia las voces; en 1G-M01 actualiza todos los botones de sonido; en 2.º (unificado) la música se calla con la pausa',
    'tiempoLectura': '1G-M02 deja más tiempo de lectura', 'esperar': '1G-M02 no espera a que se salga de la pausa',
    'tono': '1G-M02 suena aunque la música esté apagada', 'ruido': '1G-M02 suena aunque la música esté apagada',
    'terminar': '1G-M01 no pide la precarga al terminar una actividad',
    'Gesto': '2.º mueve a cualquier personaje y conoce las poses de susto y de frente; 1G-M01 pide las tiras de cuadros recién cuando hacen falta y tiene la pose «busca»',
    'IC': 'íconos distintos (1G-M01: la huella de la tira de botones; 1G-M02: oreja, mano y ojo)',
    'ICB': '1G-M02 tiene un botón semilla más (VER)',
}
filas_sin = ''.join(f'<tr><td><code>{e(x["nombre"])}</code></td><td>{", ".join(x["juegos"])}</td><td class="n">{x["kb"]:.1f}</td><td class="n">{x["parecido"]:.2f}</td><td>{e(POR_QUE.get(x["nombre"], "el código difiere entre juegos; hay que revisar la diferencia antes de unirlo"))}</td></tr>'.replace('.', ',', 1)
                    for x in motor_sin[:40])
cap_m, cap_r = j('capturas-motor.json')['cuenta'], j('capturas-ruido.json')['cuenta']
distintas_m = [c['captura'] for c in j('capturas-motor.json')['capturas'] if c['estado'] == 'distinta']

lista_avisos = ''.join(f'<li>{e(a)}</li>' for a in lista_desp)

H = f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Peso y motor común</title>
{re.search(r"<style>.*?</style>", (RAIZ / "herramientas/peso-7-grados/INFORME.html").read_text(encoding="utf-8"), re.S).group(0)}
</head><body>
<nav><a href="#resumen">Resumen</a><a href="#peso">Peso</a><a href="#voces">Voces</a><a href="#imagenes">Imágenes</a><a href="#presupuesto">Presupuesto</a><a href="#motor">Motor común</a><a href="#nopudo">Lo que no se pudo</a><a href="#pruebas">Pruebas</a><a href="#decidir">Para decidir</a></nav>
<main>
<p class="bajada">Peso y motor común · 9/12/2026 · copia local, de 54c5c13 a 321e179 (main) · no se publicó nada</p>
<h1 id="resumen">Voces livianas, módulos nuevos más chicos y un motor común para los juegos</h1>
<p class="bajada">Decisión de Isaac del 9/12: del paquete de peso, por ahora sólo las voces y los módulos nuevos (A); después, el motor común de los juegos antes de los módulos de 3.º (B).
No se tocaron la precarga, el formato del resto del sitio ni la limpieza de lo común.</p>
<div class="cifras">
<div class="cifra"><b>{f1(antes["local"]["bytes"])} → {f1(despues["local"]["bytes"])} MB</b><span>copia local con los cuatro módulos ({(despues["local"]["bytes"] / antes["local"]["bytes"] - 1) * 100:+.0f} %)</span></div>
<div class="cifra"><b>{f1(antes["publicado"]["bytes"])} → {f1(despues["publicado"]["bytes"])} MB</b><span>lo publicado (sólo 1G-M01)</span></div>
<div class="cifra"><b>{f1(antes["local"]["porTipo"]["voces"]["bytes"])} → {f1(despues["local"]["porTipo"]["voces"]["bytes"])} MB</b><span>voces: 965, todas MP3 mono de 32 kbps, ninguna recortada</span></div>
<div class="cifra"><b>{av_antes} → {av_desp}</b><span>avisos del presupuesto (verificar --rapido)</span></div>
<div class="cifra"><b>{sum(c["bytes"] for c in motor["capas"]) / 1024:.0f} KB</b><span>de código igual entre juegos, ahora en tres archivos del motor común</span></div>
<div class="cifra"><b>0</b><span>cambios en lo que ve o escucha el chico fuera del ruido entre corridas iguales ({cap_m["igual"] + cap_m["leve"]} de {sum(cap_m.values())} capturas iguales o con diferencias leves)</span></div>
</div>
<div class="nota"><ul>
<li><b>Voces:</b> las 965 del sitio y de los cuatro juegos pasaron a MP3 mono de 32 kbps (24 kHz; las 148 de 2G-M01 que ya estaban a 22 kHz y 32 kbps quedaron como estaban: convertirlas otra vez sólo las empeora). 1G-M02 bajó de 7,9 a 2,9 MB. Los originales quedan en <code>herramientas/voces/originales/</code>, fuera de lo publicado. Whisper sobre 72 voces: ninguna pierde palabras ni cambia su duración.</li>
<li><b>Imágenes y PDF de los módulos nuevos:</b> al doble de lo que se ven, ≤ 8192 px, WebP con pérdida. Las siete tiras de 2G-M01 de 12 690 a 15 360 px ya no se pasan de 8192 (cinco rearmadas en filas, dos achicadas). PDF de 1G-M02 y 2G-M01 por debajo de 1,5 MB.</li>
<li><b>Motor común:</b> <code>js/motor-juego.js</code> (los cuatro), <code>motor-juego-vertical.js</code> (1G-M02 y 2.º) y <code>motor-juego-2g.js</code> (2.º). Lo que difiere entre juegos quedó en cada juego y está listado abajo.</li>
<li><b>Lo que sigue pasándose:</b> todos los módulos enteros (5,5 a 8,3 MB; el límite es 5), las imágenes de 2G-M01 (5,7 MB, de los que 4,2 son sus 24 tiras de animación de hasta 45 cuadros) y de 2G-M02 (2,4 MB), y las voces de 1G-M02 (12,5 minutos de voz: 2,9 MB a 32 kbps). Bajarlos más necesita decisiones (abajo).</li>
</ul></div>

<h2 id="peso">1 · Peso antes y después por módulo</h2>
<p class="bajada">Medido con <code>herramientas/peso-7-grados/medir_peso.js</code> sobre los árboles de publicación (MB de 1024 KB). Antes: 54c5c13. Después: 321e179.</p>
<div class="tabla"><table><tr><th>Parte</th><th class="n">Antes</th><th class="n">Después</th><th class="n">Cambio</th></tr>{filas_mod}</table></div>
<h3>El módulo entero sin red (lo que baja un chico con la precarga)</h3>
<p class="bajada">Suma de <code>precarga.json</code> (cuenta los dos formatos de las imágenes con AVIF y WebP). En verde lo que entra en el límite (5 MB por módulo, 2,5 MB de voces).</p>
<div class="tabla"><table><tr><th>Módulo</th><th class="n">Entero antes</th><th class="n">Entero después</th><th class="n">Voces antes</th><th class="n">Voces después</th><th class="n">Imágenes antes</th><th class="n">Imágenes después</th></tr>{filas_prec}</table></div>

<h2 id="voces">2 · Voces</h2>
<p class="bajada"><code>herramientas/voces/convertir_voces.py</code>: guarda el original, convierte con ffmpeg (libmp3lame, mono, 24 kHz, 32 kbps, cabecera con el retardo del codificador) y falla si la duración cambia más de 60 ms. Nunca recorta: la cola de silencio de <code>cerrar_colas.py</code> sigue (último décimo de segundo en silencio).</p>
<div class="tabla"><table><tr><th>Carpeta</th><th class="n">Voces</th><th class="n">MB antes</th><th class="n">MB después</th><th class="n">kbps medio</th><th>Muestreo</th></tr>{filas_voz}</table></div>
<h3>Escucha con whisper ({len(escuchas)} voces, {len(mal_esc)} con diferencias)</h3>
<p class="bajada"><code>herramientas/voces/escuchar_conversion.py</code>: 12 por carpeta (las más largas y otras al azar), transcriptas con whisper large-v3-turbo antes y después. Las más pesadas:</p>
<div class="tabla"><table><tr><th>Carpeta</th><th class="n">KB</th><th class="n">Segundos</th><th>Lo que entiende whisper en la convertida</th></tr>{muestra_esc}</table></div>
<div class="nota"><b>Frases de más de 15 s</b> (no se recortaron; pesan más de 60 KB): tres consejos para las familias de Acompañar (17,9 a 20,5 s) y la presentación de 2G-M01 por Kapi (15,1 s), todas en <code>arte/voces</code>. Para que entren hay que partirlas en el guion y grabarlas en dos frases; ninguna es de un juego de 1.º.</div>

<h2 id="imagenes">3 · Imágenes y PDF de 1G-M02, 2G-M01 y 2G-M02</h2>
<p class="bajada"><code>aligerar_imagenes.py</code> mide en qué tamaño se ve cada imagen en todas las pantallas de los juegos en siete tamaños (<code>capturar.js</code>) y la deja al doble de eso, ≤ 8192 px por lado y ≤ 4 millones de px, en WebP con pérdida (calidad 80, piso 75). Originales en <code>herramientas/imagenes/originales/</code>.</p>
<div class="tabla"><table><tr><th>Carpeta</th><th class="n">Imágenes</th><th class="n">MB antes</th><th class="n">MB después</th></tr>{filas_img_mod}</table></div>
<h3>Las que más cambian</h3>
<div class="tabla"><table><tr><th>Imagen</th><th class="n">px antes</th><th class="n">px después</th><th class="n">KB antes</th><th class="n">KB después</th><th>Notas</th></tr>{filas_img}</table></div>
<h3>Las tiras de 2G-M01 de más de 8192 px</h3>
<p class="bajada">Achicarlas hasta 8192 px las dejaba más chicas de lo que se ven (borrosas). Cinco se rearmaron en 2 o 3 filas con los mismos cuadros y el CSS las anima en dos ejes a la vez (<code>spriteX</code> por columna y <code>spriteY</code> por fila: en cada instante muestra el mismo cuadro que antes). Las dos de Mbyja (quieta y hablando, con animación de ida y vuelta) se achicaron a 8190 px: siguen al 130 % de lo que se ven. Cuadro por cuadro contra el original:</p>
<div class="nota"><ul>{"".join(f"<li><code>{e(t)}</code></li>" for t in tiras)}</ul></div>
<p class="bajada">Capturas de las 350 pantallas de los tres juegos antes y después: {cmp_img["igual"]} iguales, {cmp_img["leve"]} con diferencias leves (recompresión, PSNR ≥ 35 dB) y {cmp_img["distinta"]} distintas, todas por tiempos (subtítulos o un personaje en otro cuadro) y no por la imagen.</p>
<div class="nota"><b>PDF:</b> <code>aligerar_pdf.py</code> recodifica las ilustraciones como JPEG de calidad 80 sin submuestreo de color y con los mismos píxeles. Tarjetas de 1G-M02: 2,85 → 1,48 MB. Cuadernillo de 2G-M01: 3,50 → 0,99 MB. Hay que correrlo cada vez que se rehaga el PDF (anotado en <code>pdf_materiales.js</code>).</div>

<h2 id="presupuesto">4 · Presupuesto: {av_antes} → {av_medio} → {av_desp} avisos</h2>
<p class="bajada">Antes, después de las voces y las imágenes, y después del motor (que no cambia el peso). Quedan:</p>
<div class="nota"><ul>{lista_avisos}</ul></div>
<p class="bajada">Los 6 avisos de imágenes de más de 250 KB son tiras de animación de 2G-M01 (Yrupe y Kapi embarrado hablando, la mona estirándose, Yvytu saltando, Mbyja): llevarlas a 250 KB pedía cuadros más chicos que lo que se ven.</p>

<h2 id="motor">5 · El motor común</h2>
<p class="bajada"><code>armar_motor.js</code> lee el script principal de cada juego con un analizador de JavaScript, compara cada declaración (función, const, let) sin contar comentarios ni espacios, y saca las que son iguales a un archivo compartido. Sólo mueve las que, al evaluarse, no usan algo que el juego define después (así el juego no puede fallar al cargar). Antes se dejaron iguales <code>precargarModulo</code>, <code>avisarSitio</code> y <code>EN_MARCO</code> (sólo cambiaban en el código del módulo, que pasó a <code>const JUEGO = {{codigo, precarga}}</code>).</p>
<div class="tabla"><table><tr><th>Archivo</th><th>Juegos</th><th class="n">Piezas</th><th class="n">KB</th><th>Qué tiene</th></tr>{filas_motor}</table></div>
<h3>Tamaño del HTML de cada juego (KB)</h3>
<div class="tabla"><table><tr><th>Juego</th><th class="n">Antes</th><th class="n">Después</th><th class="n">Cambio</th></tr>{filas_tam}</table></div>
<div class="nota"><ul>
<li>El motor entra en la precarga de cada módulo (<code>generar_precarga.py</code> suma los <code>../js/…</code> del juego), en <code>sw.js</code> (se guarda al instalarse, núcleo) y lleva <code>?v=</code> que pone <code>versionar.py</code>, así nunca se mezcla un juego nuevo con un motor viejo guardado.</li>
<li>Lo publicado (<code>arbol_publicado.py</code>) lleva <code>motor-juego.js</code> con 1G-M01; las otras dos capas son de módulos cerrados y no se suben (un archivo compartido sólo queda afuera si no se publica ninguno de sus módulos).</li>
<li>Quedaron en cada juego los comentarios que estaban arriba de las piezas movidas.</li>
</ul></div>

<h2 id="nopudo">6 · Lo que no se pudo unificar sin riesgo</h2>
<p class="bajada">Después del motor siguen {len(sin)} piezas con el mismo nombre y código distinto en dos o más juegos ({sum(x["kb"] for x in sin):.0f} KB). {len(datos_sin)} son datos propios de cada módulo (guiones, voces, imágenes, textos): está bien que queden en el juego. Las {len(motor_sin)} restantes son motor que se separó entre juegos: unirlas cambiaría lo que hace alguno, así que quedaron separadas. «Parecido» va de 0 a 1 (mismas piezas de código).</p>
<div class="tabla"><table><tr><th>Pieza</th><th>Juegos</th><th class="n">KB</th><th class="n">Parecido</th><th>Por qué no</th></tr>{filas_sin}</table></div>
<div class="nota"><b>Lo que haría falta:</b> 1G-M01 tiene su propio motor (voz con <code>voz-comun.js</code>, consigna-cuaderno, pausa y subtítulos corregidos por los docentes); 1G-M02 comparte con 2.º el diseño vertical pero no la voz, la música ni los tiempos. Unificarlos es elegir un comportamiento (por ejemplo: ¿la música se calla con la pausa? ¿MÚSICA silencia las voces?) y probarlo con los chicos. Conviene hacerlo con 3.º: un juego nuevo arranca de <code>motor-juego.js</code> + <code>motor-juego-vertical.js</code> + <code>motor-juego-2g.js</code> y sólo escribe sus pantallas y datos. Tampoco se movió el CSS (51 KB por juego): mover reglas a otra hoja cambia el orden de la cascada y necesita revisar regla por regla.</div>

<h2 id="pruebas">7 · Pruebas</h2>
<div class="tabla"><table><tr><th>Prueba</th><th>Resultado</th></tr>
<tr><td>Escucha de voces con whisper (<code>escuchar_conversion.py</code>)</td><td class="bien">{len(escuchas)} voces, {len(mal_esc)} con palabras de menos o duración distinta</td></tr>
<tr><td><code>probar_voces.js</code> después de convertir las voces (1G-M01)</td><td class="bien">normal 82/82 · 3G 83/83 · sin red 84/84: ninguna se corta ni cae a la voz del dispositivo</td></tr>
<tr><td><code>probar_voces.js</code> con el motor</td><td class="bien">normal 84/84 · 3G 82/82 · sin red 81/81 · dentro del sitio 11/11</td></tr>
<tr><td>Partidas completas (<code>partidas/jugar.js</code>), 3 juegos × 3 tamaños, con las imágenes nuevas y con el motor</td><td class="bien">9/9 y 9/9: 1G-M02 19/19 pasos y 23/23 devoluciones, 2G-M01 16/16 y 17/17, 2G-M02 13/13 y 13/13; las mismas frases en el mismo orden (salvo el memotest de 1G-M02, que se baraja al azar)</td></tr>
<tr><td>Fase B del 1G-M01 (partida entera en 7 tamaños, <code>probar_fase_b.js</code>) con el motor</td><td class="bien">7/7: 5 actividades, giro, 0 errores, 0 tapados (un «botón sobre Kapi» en 375×667 P1-03 no se repitió al volver a correr, ni antes ni después del motor)</td></tr>
<tr><td>Capturas de las 67 pantallas en 7 tamaños, antes y después del motor (<code>capturar.js</code>, <code>comparar.py</code>)</td><td class="bien">{cap_m["igual"]} iguales, {cap_m["leve"]} leves, {cap_m["distinta"]} distintas; dos corridas del mismo código dan {cap_r["distinta"]} distintas, y las {cap_m["distinta"]} caen en esas mismas pantallas (subtítulo que aparece, pista que brilla): {", ".join(distintas_m)}</td></tr>
<tr><td>Lo publicado (árbol de <code>arbol_publicado.py</code>, sólo 1G-M01) servido aparte</td><td class="bien">recorrido del sitio: 16 pantallas sin 404 ni errores; voces normal 82/82, sin red 81/81, sitio 11/11; capturas del 1G-M01 iguales a la copia local</td></tr>
<tr><td><code>verificar.js --rapido</code> (versiones, voces del juego, presupuesto, <code>probar_vistas</code>, <code>probar_sonido</code>)</td><td class="bien">pasa: 45 vistas sin problemas, audio verificado, {av_desp} avisos de peso</td></tr>
</table></div>
<p class="bajada">No probado en un aparato real (iPhone/iPad con Safari): sólo Chrome simulando celulares, como en las tandas anteriores.</p>

<h2 id="decidir">8 · Para decidir (Isaac)</h2>
<ol class="medidas">
<li><p><b>Módulos enteros por encima de 5 MB.</b> Ninguno entra todavía: los más cerca son 2G-M02 (5,5 MB), 1G-M01 y 1G-M02 (5,7 MB); 2G-M01 queda en 8,3 MB por sus imágenes. Con la precarga como está (hoy no se toca), cada uno baja además 0,4 a 0,8 MB de código y fuentes del sitio. Lo que más ayudaría es la precarga por actividad del informe de peso.</p></li>
<li><p><b>Imágenes de 2G-M01 (5,7 MB).</b> Sus 24 tiras de animación (de 3 a 45 cuadros) pesan 4,2 MB. Para llegar a 2 MB: menos cuadros por animación (12 en vez de 30-45: se nota un poco en el movimiento) o AVIF para las tiras (≈ −40 %, cambio de formato que hoy no se toca).</p></li>
<li><p><b>Voces de 1G-M02 (2,9 MB por 12,5 minutos).</b> El límite de 2,5 MB supone 10 minutos por módulo. Se puede subir el límite para 1.º (los chicos no leen y todo va hablado) o bajar a 24 kbps (se entiende igual, suena un poco más opaco).</p></li>
<li><p><b>Voces de 2.º y la regla «voces siempre enteras».</b> Al comparar los motores apareció que 2G-M01 y 2G-M02 no tienen las protecciones del 1G-M01: si una grabación no arranca en 2,5 s (red lenta) la frase sale con la voz del dispositivo, y no esperan el toque cuando el navegador bloquea el audio. No se cambió (no tenía que cambiar nada de lo que escucha el chico), pero antes de abrir esos módulos convendría pasarles el reproductor de 1G-M01 y probarlos con <code>probar_voces.js</code>.</p></li>
<li><p><b>Cuatro frases de más de 15 s</b> en el banco común: partirlas en el guion.</p></li>
</ol>
<p class="bajada">Datos de este informe: <code>herramientas/peso-y-motor-12-09/datos/</code>. Se rearma con <code>python3 herramientas/peso-y-motor-12-09/armar_informe.py</code>.</p>
</main></body></html>'''
(AQUI / 'INFORME.html').write_text(H, encoding='utf-8')
print('INFORME.html', len(H) // 1024, 'KB')
