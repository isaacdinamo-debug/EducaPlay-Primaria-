#!/usr/bin/env python3
"""Arma INFORME.html (módulos de los docentes del 9/12) con las capturas de capturas/. Uso: python3 armar_informe.py"""
import pathlib, html
AQUI = pathlib.Path(__file__).resolve().parent
e = html.escape


def fig(src, cap):
    return f'<figure><a href="{src}"><img loading="lazy" src="{src}" alt="{e(cap)}"></a><figcaption>{e(cap)}</figcaption></figure>'


def caps(lista):
    return '<div class="caps">' + ''.join(fig(s, c) for s, c in lista if (AQUI / s).exists()) + '</div>'


ZIPS = [
 ('1G-M01 corregido', '2026-12-09_1er_Grado_Módulo_1', 'Copia del sitio del 3/12 con 1G-M01 «Tesoros en el Iberá» corregido (LEEME del 03/12, cambios fechados 08/12).',
  ['<b>Actividad 3:</b> sale la tarjeta «6 6 / 6 6 / 6 6» del mazo del 6 (los chicos no la entendían); el mazo queda con 4 tarjetas. El texto de la guía (<code>queHace</code>) dice «cuatro tarjetas… una que no corresponde: cinco frutos».',
   '<b>Subtítulos en una franja abajo</b>, fija y afuera de la escena (<code>--franja</code>); la escena y la botonera quedan arriba de la franja; <code>acomodarSub</code> deja de mover el globo; la consigna que ya está escrita no se repite abajo (<code>yaEnPantalla</code>).',
   'Sólo 3 archivos distintos: el juego, <code>js/modulo-1g-m01.js</code> y la versión en <code>index.html</code>.'],
  ['<b>Aplicado tal cual</b> sobre el juego de main (con la auditoría). La franja <b>reemplaza</b> los subtítulos apagados en modo chico y es el patrón de los cuatro juegos (los otros tres ya la traían).',
   '<b>Ajustes nuestros</b> para que siga en 0 superposiciones: subtítulo de al menos 18 px reales (D-04); acostado, AYUDA y el botón de acción se apoyan sobre los costados de la franja y el texto usa el centro libre; Kapi a la derecha de AYUDA descontando el margen lateral; la serie de números y la consigna (celulares chicos parados) debajo de los nombres de PAUSAR y SONIDO; franja un poco más baja en celulares de menos de 700 px de alto.']),
 ('1G-M02 «Una pista, una aventura»', '2026-12-09_1er_Grado_Módulo_2', 'Copia del sitio del 3/12 con sólo 1G-M02 abierto (LEEME del 04/12).',
  ['<b>Juego nuevo</b> <code>modulos/G1-M02-una-pista-una-aventura.html</code> (13,2 MB, todo embebido: 139 voces, 62 imágenes, letras). Motor anterior: barra de madera arriba (PAUSAR, MAPA, REINICIAR ACTIVIDAD, MÚSICA, AYUDA, PARA CASA) y VOZ / ADELANTAR en el pie.',
   '<b>Datos</b> <code>js/modulo-1g-m02.js</code>: guía docente (inicio, 5 actividades, desconectada, cierre y cuaderno), Mapa de Verbos (suma el verbo «describir» a COMUNICAR) y Estar cerca (con «Opción 1/2» y «Para buscar juntos»).',
   '<b>Materiales:</b> <code>materiales/tarjetas-una-pista-una-aventura.html</code> y <code>.pdf</code> + 20 imágenes <code>m2-*</code>.',
   '<b>Sitio:</b> mapa de 1.º con el lugar 2 «Una pista, una aventura» (guía Yvoty) abierto y el 1 «En proceso»; tarjeta del lugar que se acomoda sola (<code>ubicarPop</code>, <code>.pop.compacta</code>); la guía acepta los campos nuevos (<code>intro</code>, <code>nombre</code>, <code>agrupamiento</code>, <code>animarse</code>, <code>items</code>, <code>opciones</code>, <code>ideas</code>).',
   '<b>En todo el sitio</b>: «Tatarendy, <b>la guacamaya roja</b>» (antes «el guacamayo rojo», también en el MDDI) y «la <b>jabirú</b>» (antes «yabirú»); y todas las comillas «» pasaron a “” (parece la herramienta que usan, no un pedido).'],
  ['Juego integrado con sus textos; imágenes y voces a <code>modulos/recursos-1g-m02/</code> (HTML de 270 KB).',
   '<b>Estética nuestra</b>: botonera semilla con su nombre, botones de acción semilla, Playpen, consigna en hoja de cuaderno, franja de subtítulos; MAPA / REINICIAR / PARA CASA al menú de pausa (como 1G-M01); ADELANTAR al costado de la franja.',
   'Guía, verbos, Estar cerca y mapa conectados en el sitio de main (con la carga a demanda de la ficha MDDI).']),
 ('2G-M01 «¡Cuidado con el tronco que respira!»', '2026-12-09_2do_Grado_Módulo_1', 'Copia del zip de 1G-M02 con 2G-M01 abierto en su lugar (LEEME del 04/12).',
  ['Todo lo del zip de 1G-M02 y además: <b>juego</b> <code>modulos/2G-M01-cuidado-con-el-tronco-que-respira.html</code> (11,4 MB, 161 voces; motor de 2.º, con cámara que acerca la escena), <code>js/modulo-2g-m01.js</code>, <b>cuadernillo</b> <code>materiales/cuadernillo-cuidado-con-el-tronco-que-respira.html/.pdf</code> + 29 imágenes <code>g2-*</code>.',
   '<b>Mundo de 2.º</b>: «Kapi y el <b>mensaje del viento</b>» (antes «mensaje oculto»), en los Esteros del Iberá, avatar Kapi, misión «El viento se llevó el mensaje de Ñasaindy…», el mapa de 1.º como forma de jugar; lugar 1 «El tronco» abierto, los demás «En proceso».'],
  ['Juego integrado (270 KB + <code>recursos-2g-m01/</code>) con la <b>misma piel semilla</b> que los docentes le pusieron a 2G-M02 (mismo motor). Lugar para la botonera: Kapi a la derecha de AYUDA, consigna debajo de las huellas, columnas de la actividad 4 debajo de PAUSAR y SONIDO, Yrupe lejos de CONTINUAR.',
   '63 frases del narrador que no tenían grabación, generadas con la voz fija del narrador.']),
 ('2G-M02 «Misión en las alturas»', '2026-12-09_2do_Grado_Módulo_2', 'Copia del sitio del 3/12 (no del zip de 2G-M01) con 2G-M02 abierto (LEEME del 08/12).',
  ['<b>Juego</b> <code>modulos/2G-M02-mision-en-las-alturas.html</code> (10 MB) ya con la estética del prototipo 1 (botones semilla, higos de avance, consigna en hoja, pausa del prototipo 1, franja abajo) y 111 MP3 sueltos en <code>modulos/arte/voces/</code> (copias de las embebidas) + <code>LEEME_VOCES.txt</code> (Fish Audio).',
   '<code>js/modulo-2g-m02.js</code> (guía en siete solapas, Aprendizajes en acción: relacionar, comparar, construir), <b>tableros</b> <code>materiales/tableros-mision-en-las-alturas.html/.pdf</code>, banner <code>arte/guias/2g02-banner</code> y <code>arte/2g02/</code>.',
   '<b>Mundo de 2.º</b> igual que 2G-M01 pero con el lugar 2 <b>«El ibapoy»</b> abierto (y «El tronco» en proceso). Guía: <code>pone</code>, <code>texto</code>, <code>items</code> en listas y <code>ver</code> («Ver el cuadernillo»). En este zip Tatarendy sigue siendo «el guacamayo rojo».'],
  ['Juego integrado (280 KB + <code>recursos-2g-m02/</code>); los 111 MP3 sueltos no se suman (eran duplicados). Arreglos: los botones de acción se apilaban (<code>.b{position:relative}</code>), consigna debajo de las huellas, subtítulo ≥ 18 px, P4-04 abierta directo daba error.',
   '19 frases del narrador sin grabación, generadas. Los dos lugares de 2.º (El tronco y El ibapoy) quedan juntos en el mismo mapa.']),
]

DECISIONES = [
 ('Tatarendy y Ñasaindy (resuelto el 9/12)', 'Isaac decidió: en todo el sitio Tatarendy es «la guacamaya roja» y Ñasaindy «la jabirú». Ver la sección «Nombres unificados».'),
 ('Comillas “” en lugar de «»', 'Los zips de 1G-M02 y 2G-M01 traen todas las «» cambiadas por “” (también en comentarios y en el MDDI): parece la herramienta de edición. No se aplicó en lo compartido; dentro de los módulos nuevos quedan como las escribieron.'),
 ('Mapa de 2.º', 'Se llama «Kapi y el mensaje del viento» y dice «Esteros del Iberá», pero el dibujo sigue siendo el de la costa del Paraná (puente, lanchas). Los docentes lo dejaron así; si se respeta «fondos de estero», falta un mapa de 2.º nuevo.'),
 ('Código 1G-M02', 'Los docentes lo nombran «G1-M02» (archivo, guía y clave de avance); el MDDI dice «1G-M02». Se dejó «G1-M02» como lo escriben (la guía muestra «Guía docente · Módulo 2 · G1-M02»).'),
 ('Piel semilla en 1G-M02 y 2G-M01', 'Sus juegos venían con la botonera de madera. Se les puso la de 1G-M01/2G-M02. En 2G-M01 (P2-02 y P4-02) el piso está ocupado por las tarjetas y Kapi y Yrupe quedan ocultos (Kapi sigue en AYUDA); en 1G-M02 los personajes del piso a la derecha se corren para dejarle la esquina a CONTINUAR. Los botones de los paneles (ELEGIR, REPETIR, VER OTRO del 1G-M02) siguen siendo de madera, con Playpen.'),
 ('Celulares parados en 2.º', 'Los juegos de 2.º (motor de los docentes) giran la escena en vertical: hay que girar el celular. 1G-M02 se ve chico en vertical (venía sin diseño parado). No se hizo un diseño vertical como el de 1G-M01.'),
 ('Motor común (C-02)', 'No se unificó: los tres juegos nuevos comparten sólo una parte del código con 1G-M01 (≈25 %) y entre sí son dos motores distintos (1G-M02 y el de 2.º). Hacerlo cambiaría comportamiento: quedan copiados.'),
]

PRUEBAS = [
 ('probar_vistas.js', '45 vistas sin problemas; comprobaciones nuevas: los cuatro módulos abiertos en guías, Estar cerca, visor y Descubrir; mapa de 2.º con El tronco y El ibapoy; el resto «En proceso».'),
 ('probar_sonido.js', 'Sin regresiones (reproductor único, cola, voz siempre activa).'),
 ('verificar.js --rapido', 'Versiones y precarga al día, 161 voces del 1G-M01 sin faltantes, vistas y sonido.'),
 ('Fase B 1G-M01 (7 tamaños)', 'RESULTADO_FASEB'),
 ('Fase B juegos nuevos (probar_pantallas.js, 7 tamaños, cada pantalla y sus CONTINUAR)', '1G-M02, 2G-M01 y 2G-M02: 0 superposiciones en 390×844, 844×390, 768×1024, 1024×768, 1366×768, 375×667 y 360×640.'),
 ('Voces 1G-M01 (probar_voces.js: normal, 3G, sin red, sitio)', 'RESULTADO_VOCES'),
 ('Voces juegos nuevos (probar_voces_docentes.js: normal, 3G, sin red)', 'Las 9 corridas: voces enteras, ninguna se pisa ni cae a la voz del dispositivo (1G-M02: todas las frases ya tenían grabación; 2G: 82 frases generadas).'),
 ('Recorrido de los tres universos (capturar_recorridos.js)', '41 pantallas (mapas, tarjeta del lugar, juego en Descubrir, guía, actividades, materiales, visor, verbo y Estar cerca de cada módulo) sin errores ni archivos faltantes.'),
 ('Doble clic (probar_doble_clic.js)', 'Sitio, los cuatro juegos sueltos y los tres materiales nuevos abiertos con file://: sin errores.'),
]

css = """:root{--t:#2b2b2b;--s:#6b5b4b;--l:#e2d6c2;--p:#fffbf2;--ok:#4f7f3a;--warn:#b8861b;--card:#fff}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--t:#eee6da;--s:#c9b8a4;--l:#5a4c3e;--p:#221c16;--card:#2d251e}}
body{margin:0;font:16px/1.5 system-ui,sans-serif;color:var(--t);background:var(--p)}main{max-width:1300px;margin:auto;padding:16px}
h1{margin:.2em 0}h2{margin-top:1.6em;border-bottom:2px solid var(--l)}table{border-collapse:collapse;width:100%}td,th{border:1px solid var(--l);padding:8px;vertical-align:top;text-align:left}
.caps{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0}figure{margin:0}figure img{width:100%;border:1px solid var(--l);border-radius:6px;background:#fff}
figcaption{font-size:12px;color:var(--s)}.zip{background:var(--card);border:1px solid var(--l);border-radius:10px;padding:12px 16px;margin:12px 0}
.dos{display:grid;grid-template-columns:1fr 1fr;gap:16px}code{font-size:.9em}.ok{color:var(--ok);font-weight:700}.warn{color:var(--warn);font-weight:700}
@media(max-width:800px){.caps{grid-template-columns:1fr 1fr}.dos{grid-template-columns:1fr}td{display:block}}"""

h = ['<!doctype html><html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Módulos docentes 9/12</title><style>' + css + '</style></head><body><main>',
     '<h1>Módulos de los docentes del 9/12 · integrados en el sitio</h1>',
     '<p>Cuatro prototipos del equipo de Chris (copias completas del sitio armadas sobre el zip del 3/12, <code>566b1ac</code>). Se comparó cada copia contra esa base y se aplicó lo que cambiaron sobre <b>main</b> (con la auditoría ya ejecutada: archivados, carga a demanda, caché), sin copiar sus carpetas. Quedan <b>abiertos</b> 1G-M01, 1G-M02, 2G-M01 y 2G-M02; el resto, «En proceso». <b>No se publicó</b> en GitHub ni en Pages.</p>',
     '<p>Commits (rama local, fast-forward a main): 1G-M01 · 2G-M02 · 2G-M01 · 1G-M02 · integración en el sitio.</p>',
     '<h2>Qué trae cada zip, qué cambió y cómo quedó</h2>']
for nombre, carpeta, intro, trae, quedo in ZIPS:
    h.append(f'<section class="zip"><h3>{e(nombre)} <small>· <code>{e(carpeta)}</code></small></h3><p>{intro}</p><div class="dos"><div><b>Qué cambiaron respecto de lo nuestro</b><ul>' + ''.join(f'<li>{x}</li>' for x in trae) + '</ul></div><div><b>Cómo quedó</b><ul>' + ''.join(f'<li>{x}</li>' for x in quedo) + '</ul></div></div>')
    k = {'1G-M01 corregido': '1g-01', '1G-M02 «Una pista, una aventura»': '1g-02', '2G-M01 «¡Cuidado con el tronco que respira!»': '2g-01', '2G-M02 «Misión en las alturas»': '2g-02'}[nombre]
    R = 'capturas/recorridos/'
    h.append('<b>Los tres universos</b>' + caps([(R + f'{k}-descubrir-lugar.jpg', 'Descubrir · el lugar en el mapa'), (R + f'{k}-descubrir-juego.jpg', 'Descubrir · el juego'), (R + f'{k}-guia.jpg', 'Proyectar · guía docente'), (R + f'{k}-guia-actividades.jpg', 'Guía · las 5 actividades'),
                                                (R + f'{k}-guia-materiales.jpg', 'Guía · materiales para imprimir'), (R + f'{k}-visor.jpg', 'Proyectar · probar la actividad 2'), (R + f'{k}-verbo.jpg', 'Aprendizajes en acción · verbo'), (R + f'{k}-estar-cerca.jpg', 'Acompañar · Estar cerca')]))
    J = 'capturas/juegos/'
    if k == '1g-01':
        h.append('<b>El juego con la franja</b>' + caps([(J + '1g-01-844x390-P1-03-faltan.jpg', 'P1-03 · 844×390'), (J + '1g-01-390x844-P1-03-faltan.jpg', 'P1-03 · 390×844'), (J + '1g-01-1366x768-P3-02.jpg', 'P3-02 · mazo del 6 con 4 tarjetas'), (J + '1g-01-375x667-P5-01.jpg', 'P5-01 · 375×667')]))
    else:
        js = sorted(p.name for p in (AQUI / 'capturas' / 'juegos').glob(f'{k}-1366x768-*.jpg'))
        h.append('<b>El juego, pantalla por pantalla (1366×768)</b>' + caps([(J + n, n[len(k) + 11:-4]) for n in js]))
        js2 = sorted(p.name for p in (AQUI / 'capturas' / 'juegos').glob(f'{k}-390x844-*.jpg'))[:2] + sorted(p.name for p in (AQUI / 'capturas' / 'juegos').glob(f'{k}-844x390-*.jpg'))[:2]
        h.append(caps([(J + n, n[len(k) + 1:-4].replace('-', ' · ', 1)) for n in js2]))
    h.append('</section>')
R = 'capturas/recorridos/'
h.append('<h2>El sitio con los cuatro módulos</h2>' + caps([(R + 'inicio-grados.jpg', 'Descubrir · elegí tu grado'), (R + 'mapa-1.jpg', 'Mapa de 1.º'), (R + 'mapa-2.jpg', 'Mapa de 2.º · Kapi y el mensaje del viento'), (R + 'guias-lista.jpg', 'Guías docentes'),
                                                               (R + 'estar-cerca.jpg', 'Estar cerca'), (R + 'aprendizajes-modulo.jpg', 'Aprendizajes por módulo')]))
h.append('<h2>Voces</h2><ul><li>Las voces de los tres juegos nuevos son las que grabaron los docentes (Fish Audio); pasaron a archivos en <code>modulos/recursos-*/voces/</code>.</li>'
         '<li>Faltaban 82 frases, todas del <b>narrador</b> (2G-M01: 63, 2G-M02: 19): generadas con el clon fijo del narrador (<code>narrador-juego</code>, Seed Audio 1.5). Catálogos: <code>modulos/recursos-2g-m0*/voces/catalogo.json</code>.</li>'
         '<li>Sitio: 14 frases nuevas de los mapas (misión de 2.º, tarjetas de los lugares abiertos y «en proceso»): Kapi con <code>kapi-juego</code>; <b>Yvoty</b> (tarjeta de «Una pista, una aventura») con la voz del elenco Higgsfield <b>Bella</b> (reparto <code>yvoty</code>).</li>'
         '<li>Créditos usados: <b>≈31 de 40</b> (0,16 por frase). No quedó ninguna frase sin voz en los recorridos medidos.</li></ul>')
h.append('<h2>Nombres unificados · 9/12 (decisión de Isaac)</h2>'
         '<p>En todo el sitio Tatarendy es <b>«la guacamaya roja»</b> y Ñasaindy <b>«la jabirú»</b>, como lo escribieron los módulos nuevos. No se tocaron las comillas ni los identificadores internos (<code>guacamayo</code>, <code>yabiru</code>: nombres de archivos, voces y clases).</p><ul>'
         '<li><b>Lo compartido:</b> selector de compañeros y bienvenida (<code>js/arte.js</code>, <code>js/vistas.js</code>), fichas MDDI de 1G-M01 a 1G-M05, 2G-M02 y 2G-M04 (<code>js/mddi-fichas/</code>: «el guacamayo rojo Tatarendy» → «la guacamaya roja Tatarendy», «un guacamayo rojo» → «una guacamaya roja», «la yabirú» → «la jabirú»), nombres de voz y Habitar (el ave sin nombre de Habitar también es «la jabirú»: nombre de voz y truco «Estirarse alto como la jabirú»; decisión de Isaac del 9/12, sin voces que regrabar).</li>'
         '<li><b>Juegos:</b> 2G-M01, anécdota de Tatarendy: «otros guacamayos» → «otras guacamayas» y «otro guacamayo» → «otra guacamaya» (tarjetas, frases de Kapi y del narrador); 1G-M02: «Ñasaindy, la jabirú» en su guion. 1G-M01 y 2G-M02 ya decían «la guacamaya roja»; la frase «Un guacamayo rojo de hermosos colores» del 1G-M01 ya no la dice el juego (sólo quedaba en material archivado).</li>'
         '<li><b>«El mundo de Kapi»</b> (03_DOCUMENTOS_DE_DISENO, .md y .docx): «Tataendy, la guacamaya roja (hembra)», con su descripción en femenino (vistosa, ruidosa, habladora, la más social…), y «Ñasaindy, la jabirú».</li>'
         '<li><b>Materiales imprimibles:</b> ya decían «Guacamaya roja» y «la jabirú»; no hubo que rehacer PDF.</li>'
         '<li><b>Voces:</b> se regrabaron las 4 frases que decían «guacamayo» (2G-M01: 2 del narrador con <code>narrador-juego</code> y 2 de Kapi con <code>kapi-juego</code>, que antes eran grabaciones de los docentes). Ninguna voz grabada decía «yabirú». <b>Créditos: 1,12</b> (de 15).</li>'
         '<li>Pruebas: probar_vistas, probar_sonido y verificar --rapido; voces del 1G-M01 (red normal y dentro del sitio) y de los tres juegos nuevos (red normal): voces enteras, ninguna con la voz del dispositivo; guion de 2G-M01 y 2G-M02 sin frases sin grabación.</li></ul>')
h.append('<h2>Pruebas</h2><table><tr><th>Prueba</th><th>Resultado</th></tr>' + ''.join(f'<tr><td>{e(a)}</td><td>{b}</td></tr>' for a, b in PRUEBAS) + '</table>')
h.append('<h2>Decisiones para Isaac</h2><table>' + ''.join(f'<tr><th>{e(a)}</th><td>{b}</td></tr>' for a, b in DECISIONES) + '</table>')
h.append('<h2>Lo que no se pudo o quedó parcial</h2><ul>'
         '<li>Las pruebas de los juegos nuevos recorren cada pantalla y sus COMENZAR/CONTINUAR, no una partida completa con respuestas correctas e incorrectas como la del 1G-M01: las devoluciones de error no se midieron una por una.</li>'
         '<li>Diseño vertical propio para 1G-M02 y los juegos de 2.º (hoy: escena chica o girada).</li>'
         '<li>Mapa de 2.º con dibujo de estero; decisión sobre guacamayo/guacamaya y yabirú/jabirú.</li>'
         '<li>Motor común entre los juegos (C-02): quedan copiados.</li>'
         '<li>Las voces nuevas son provisorias (como las del 1G-M01): pendientes de escucha editorial.</li></ul>')
h.append('<h2>Herramientas (esta carpeta)</h2><ul><li><code>extraer_recursos.py</code>: saca imágenes, voces y letras embebidas a <code>recursos-*</code>.</li><li><code>piel_semilla_2g01.py</code>, <code>piel_semilla_1g02.py</code>: botonera semilla.</li>'
         '<li><code>catalogo_voces.js</code>, <code>frases_sitio.js</code>: frases sin voz → catálogo (después <code>generar_voces.py</code>).</li><li><code>probar_pantallas.js</code> (fase B), <code>probar_voces_docentes.js</code>, <code>capturar_recorridos.js</code>, <code>probar_doble_clic.js</code>, <code>pdf_materiales.js</code>.</li></ul>')
h.append('</main></body></html>')
texto = '\n'.join(h)
import sys
for i in range(1, len(sys.argv) - 1, 2):
    texto = texto.replace(sys.argv[i], sys.argv[i + 1])
(AQUI / 'INFORME.html').write_text(texto, encoding='utf-8')
print('INFORME.html listo')
