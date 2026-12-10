#!/usr/bin/env python3
"""Arma INFORME.html (los tres juegos nuevos al nivel del 1G-M01, 9/12) con las capturas de antes/ y despues/,
el mapa nuevo, los fondos, las pruebas (partidas/resultados/*.json) y las propuestas para Isaac.
Uso: python3 herramientas/modulos-nivel-1/armar_informe.py"""
import pathlib, html, json
AQUI = pathlib.Path(__file__).resolve().parent
e = html.escape

def fig(src, cap, clase=''):
    if not (AQUI / src).exists(): return ''
    return f'<figure class="{clase}"><a href="{src}"><img loading="lazy" src="{src}" alt="{e(cap)}"></a><figcaption>{cap}</figcaption></figure>'

JUEGOS = [
 ('1g-m02', 'G1-M02 «Una pista, una aventura»', ['portada', 'P1-03', 'P2-02', 'P2-03', 'P3-02', 'P4-02', 'P5-02', 'P5-03'],
  ['Parado se veía chico (la escena de 1280 × 640 entera en el ancho del celular).', 'Suelo de arena en el paisaje de todas las actividades.',
   'ELEGIR, REPETIR y VER OTRO (actividad 1) eran botones de madera; las flechas de los caminos (P5-03), rojas.',
   'Letra Baloo 2 en tarjetas y paneles; Kapi con cara triste y lágrima en P1-01, P1-04 y P5-01.'],
  ['<b>Vertical propio</b>: el paisaje entero abajo, con los personajes parados en el pasto, y arriba el cielo para la consigna y lo que se toca; las tarjetas se reacomodan en grilla (memoria 2 × 3, huellas, piezas, preguntas 2 × 4, candidatos en columna). La vista desde arriba de P1-03 se <b>gira</b> un cuarto de vuelta y ocupa todo el alto; el panel con los botones va arriba o abajo según dónde esté lo elegido, para no taparlo.',
   'Fondo de <b>pastizal</b> (sin arena): misma ilustración, regenerada en Higgsfield.',
   'ELEGIR, REPETIR y VER OTRO como <b>semillas</b> (verde, crema y crema con un ojo); las flechas de P5-03, semillas verde laguna.',
   'Playpen Sans con números Andika; Kapi nunca triste: «pensativo» con un globito de duda.',
   'Arreglo: el subtítulo borraba «ELEGIR» y «VER OTRO» de la frase «Tocá ELEGIR si creés que es el morral, o VER OTRO…» (los tomaba como texto ya escrito en pantalla).']),
 ('2g-m01', '2G-M01 «¡Cuidado con el tronco que respira!»', ['P1-02', 'P2-02', 'P3-02', 'P4-02', 'P5-02', 'P5-03'],
  ['Parado giraba la escena: había que girar el celular.', 'En P2-02 y P4-02 Kapi e Yrupe quedaban ocultos (las tarjetas ocupan el piso).',
   'En P5-02 las partes de la anécdota quedaban debajo de SONIDO y de las huellas, CONTAR pisaba las frases y el amigo elegido, PAUSAR.',
   'Los parlantes de los pedestales (P3-02) eran botones de madera y no respondían al toque.'],
  ['<b>Vertical propio</b> con un dibujo vertical del estero al atardecer (Higgsfield): el riel de P2-02 en 3 × 3 y la bandeja de 4 en fondo; las tres columnas de P4 una al lado de la otra; los pedestales en fila; las partes y las frases de P5-02 en columna; las viñetas de P5-03 una debajo de la otra. El cuento de P1-02 (la franja que avanza, la jabirú, los papelitos) se achica junto con el suelo.',
   '<b>Kapi e Yrupe en ventanitas</b> redondas, parados sobre el pasto de la orilla, a los costados (las columnas de P4 pasaron de 392 a 344 de ancho para dejarles lugar).',
   'P5-02 apaisado sin superposiciones: partes debajo de las huellas, CONTAR abajo a la derecha como LISTO, el amigo elegido y Kapi en el pasillo de la izquierda.',
   'Parlantes de los pedestales como <b>semillas</b> «oír» que hacen escuchar al animal; Playpen con números Andika.']),
 ('2g-m02', '2G-M02 «Misión en las alturas»', ['P1-01', 'P2-02', 'P3-02', 'P4-02', 'P5-02', 'P5-05'],
  ['Parado giraba la escena: había que girar el celular.', '«sumar 1», «restar 1» y «sumar 3» (actividad 4) eran botones de madera.',
   'El título de la portada casi no se leía sobre el árbol; el higo que se rompe al unir dos casilleros caía 28 px más arriba que los casilleros.'],
  ['<b>Vertical propio</b> con el ibapoy encuadrado en alto alrededor del tronco (el mismo dibujo, sin generar imágenes): tablero al medio y los dieces en fila; la rama del 10 arriba y la del 12 debajo, con los seis alguaciles en dos filas; cada viñeta con su lugar al lado; la cuenta, las sumas conocidas, la cadena y los ajustes en filas. Kapi mira desde su ventanita en el pie.',
   'Ajustes como <b>semillas</b> con «+1», «−1», «+3» y su nombre; título de la portada claro con borde; el higo y el «10» caen sobre los casilleros.']),
]

def creditos():
    return ('<table><tr><th>Imagen</th><th>Modelo</th><th>Créditos</th></tr>'
            '<tr><td>Mapa de 2.º «Kapi y el mensaje del viento» (estero del Iberá)</td><td>GPT Image 2.5, 2K, alta, con el mapa de 1.º de referencia</td><td>2,25</td></tr>'
            '<tr><td>Paisaje de G1-M02 con pastizal en vez de arena</td><td>GPT Image 2.5, 2K, alta, edición del paisaje actual</td><td>2,25</td></tr>'
            '<tr><td>Estero vertical de 2G-M01 (parado)</td><td>GPT Image 2.5, 2K, alta, con el fondo apaisado de referencia</td><td>2,25</td></tr>'
            '<tr><th>Total</th><th>tope 30 (mapa: tope 20)</th><th>6,75</th></tr></table>'
            '<p class="nota">Saldo de la cuenta: 1625,43 → 1618,68. Ningún intento fallido. El ibapoy de 2G-M02 no necesitó imagen nueva (el dibujo ya es alto).</p>')

PROPUESTAS = [
 ('Yvyty o Yvytu', 'La mona carayá se llama <b>Yvyty</b> en G1-M02 (textos, voces y tarjetas) y <b>Yvytu</b> en 2G-M01, 2G-M02 y el sitio. Además 2G-M01 dice «el mono carayá» en un lugar (AMIGOS) y el sitio, «la mona carayá». Son textos de los docentes: no se tocaron. ¿Unificamos? (habría que regrabar las voces que lo nombran).'),
 ('Kapi triste en el guion de G1-M02', 'El guion dice que Kapi está triste cuando pierde el morral (P1-01, P1-04, P5-01). Se cambió sólo la cara (pensativo, con duda, sin lágrima); las frases quedan como las escribieron. Si Isaac prefiere, se puede pedir a los docentes un tono de «¡vamos a buscarlo!» en esas frases.'),
 ('Frases de P5-02 de 2G-M01 en celulares chicos', 'Son 12 frases mezcladas para armar la anécdota. Parado en un celular de 360 × 640 la letra queda en unos 9 px (se leen en voz alta al tocarlas). Si se quiere letra más grande parado, haría falta mostrar menos frases a la vez (por ejemplo, las 4 de cada parte cuando se toca su cartel): es un cambio de contenido.'),
 ('El dije de Yrupe y el nombre «Yrupe»', 'Sigue pendiente del informe del camalotal: Yrupe lleva colgada una flor de irupé (su nombre). No se tocó.'),
 ('Ícono de «La isla» en el mapa de 2.º', 'El ícono redondo del lugar 5 (<code>arte/lugares/isla.webp</code>) muestra una isla con playa de arena. Está «En proceso»; cuando se abra, conviene uno de embalsado con palmeras (≈ 0,5 créditos).'),
 ('Código G1-M02', 'Sigue «G1-M02» como lo escriben los docentes (el MDDI dice «1G-M02»).'),
]

def pruebas():
    filas = []
    R = AQUI / 'partidas' / 'resultados'
    for j, nombre, *_ in JUEGOS:
        for f in sorted(R.glob(f'{j}-*.json')):
            d = json.loads(f.read_text())
            ok = sum(1 for p in d['pasos'] if p[1] == 'ok')
            filas.append((f'Partida completa {nombre.split(" ")[0]} · {d["tamaño"]}', f'{ok}/{len(d["pasos"])} pasos, {d["frases"]} frases dichas, devoluciones {d["devolucionesEsperadas"]-len(d["faltan"])}/{d["devolucionesEsperadas"]}' + (f', errores: {e("; ".join(d["errores"]))}' if d['errores'] else ', sin errores')))
    extra = json.loads((AQUI / 'pruebas.json').read_text()) if (AQUI / 'pruebas.json').exists() else []
    return '<table><tr><th>Prueba</th><th>Resultado</th></tr>' + ''.join(f'<tr><td>{a}</td><td>{b}</td></tr>' for a, b in filas + [tuple(x) for x in extra]) + '</table>'

css = """:root{--t:#2b2b2b;--s:#6b5b4b;--l:#e2d6c2;--p:#fffbf2;--ok:#4f7f3a;--card:#fff}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--t:#eee6da;--s:#c9b8a4;--l:#5a4c3e;--p:#221c16;--card:#2d251e}}
*{box-sizing:border-box}body{margin:0;background:var(--p);color:var(--t);font:16px/1.5 system-ui,sans-serif}main{max-width:1180px;margin:0 auto;padding:24px 16px 60px}
h1{font-size:28px;margin:.2em 0}h2{font-size:22px;margin:1.6em 0 .4em;border-bottom:2px solid var(--l);padding-bottom:4px}h3{font-size:18px;margin:1.2em 0 .3em}
.nota{color:var(--s);font-size:14px}code{font-size:13px}table{border-collapse:collapse;width:100%;margin:.5em 0;background:var(--card)}td,th{border:1px solid var(--l);padding:6px 8px;text-align:left;vertical-align:top;font-size:14px}
.par{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}.par>div>b{display:block;font-size:13px;color:var(--s)}
.fila{display:grid;grid-template-columns:3fr 1fr 1fr;gap:10px;align-items:start;margin:12px 0;padding:10px;background:var(--card);border:1px solid var(--l);border-radius:10px}
figure{margin:0}figure img{width:100%;height:auto;border:1px solid var(--l);border-radius:6px;display:block}figcaption{font-size:12px;color:var(--s)}
.caps{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}
ul{padding-left:20px}li{margin:.25em 0}
@media (max-width:700px){.fila{grid-template-columns:1fr 1fr}.fila>figure:first-child{grid-column:1/-1}.par{grid-template-columns:1fr}}"""

h = [f'<!doctype html><html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Módulos al nivel 1</title><style>{css}</style></head><body><main>',
     '<h1>Los tres juegos nuevos al nivel del 1G-M01</h1>',
     '<p>G1-M02 «Una pista, una aventura», 2G-M01 «¡Cuidado con el tronco que respira!» y 2G-M02 «Misión en las alturas». 9/12/2026. No se cambió la narrativa, el orden de los momentos, las consignas ni los textos de los docentes; sólo lo visual. <b>No se publicó</b>: lo publicado sigue siendo sólo 1G-M01.</p>',
     '<h2>Resumen</h2><ul>'
     '<li><b>Vertical propio en los tres</b>: se juegan parados y acostados sin girar el aparato (antes los de 2.º giraban la escena y G1-M02 se veía chico). El estado es uno solo: girar el celular a mitad de una actividad sólo cambia dónde va cada pieza.</li>'
     '<li><b>Botones de madera → semilla</b>: ELEGIR, REPETIR y VER OTRO de G1-M02; parlantes de los pedestales de 2G-M01; ajustes de la actividad 4 de 2G-M02; y las flechas rojas de P5-03 de G1-M02.</li>'
     '<li><b>2G-M01, P2-02 y P4-02</b>: Kapi e Yrupe a la vista, en ventanitas a los costados, sin tapar tarjetas.</li>'
     '<li><b>Mapa de 2.º nuevo</b>, de estero del Iberá, con El tronco, El ibapoy, El río, La feria y La isla.</li>'
     '<li><b>Revisión C1 a C10</b> cuadro por cuadro: pastizal en vez de arena (G1-M02), Playpen con números Andika en los tres, Kapi nunca triste, títulos legibles, piezas que no se pisan con la botonera (P5-02 de 2G-M01), higo alineado (2G-M02).</li>'
     '<li><b>Créditos Higgsfield</b>: 6,75 de 30 (el mapa, 2,25).</li></ul>']

for j, nombre, ids, antes, despues in JUEGOS:
    h.append(f'<h2>{e(nombre)}</h2><div class="par"><div><b>Antes</b><ul>' + ''.join(f'<li>{x}</li>' for x in antes) + '</ul></div><div><b>Después</b><ul>' + ''.join(f'<li>{x}</li>' for x in despues) + '</ul></div></div>')
    for i in ids:
        h.append('<div class="fila">' + fig(f'despues/{j}/1366x768-{i}.webp', f'{i} · después, apaisado (1366 × 768)') + fig(f'despues/{j}/390x844-{i}.webp', f'{i} · después, parado (390 × 844)') + fig(f'antes/{j}/390x844-{i}.webp', f'{i} · antes, parado') + '</div>')
        h.append('<div class="caps">' + fig(f'antes/{j}/1366x768-{i}.webp', f'{i} · antes, apaisado') + '</div>')

h.append('<h2>Mapa de 2.º «Kapi y el mensaje del viento»</h2><p>Antes era la costa del Paraná con puente y lanchas. Ahora es un estero del Iberá en el estilo del mapa de 1.º (pastizal, lagunas con camalotes, sin arena ni irupé): <b>El tronco</b> junto a un tronco caído a la orilla de una laguna, <b>El ibapoy</b> bajo una higuera grande, <b>El río</b> junto a un arroyo con camalotes, <b>La feria</b> con tres puestos bajo los árboles y <b>La isla</b> en un embalsado con palmeras. Los nodos (<code>js/datos.js</code>) van en el centro de cada claro y el mapa sigue el mismo camino entre lugares (1-2, 1-3, 2-4, 3-4, 4-5). <code>arte/mapa-aguara.avif</code> (55 KB) + <code>.webp</code> (90 KB).</p>'
         '<div class="caps">' + fig('mapa/antes-mapa-aguara.webp', 'Antes: costa del Paraná') + fig('fondos/mapa-v1.webp', 'Después: el dibujo nuevo') + fig('mapa/mapa2-1366x768.webp', 'En el sitio (1366 × 768)') + fig('mapa/mapa2-390x844.webp', 'En el celular (lista de lugares)') + '</div>')
h.append('<h2>Fondos nuevos</h2><div class="caps">' + fig('fondos/antes-1g-m02-paisaje.webp', 'G1-M02 antes: suelo de arena') + fig('fondos/paisaje-v1.webp', 'G1-M02 después: pastizal') + fig('fondos/estero2-v.webp', '2G-M01: estero vertical para el celular parado') + '</div>')
h.append('<h2>Créditos de Higgsfield</h2>' + creditos())
h.append('<h2>Revisión con los criterios C1 a C10</h2><table><tr><th>Criterio</th><th>Qué se corrigió</th></tr>'
 '<tr><td>C1 · Un solo foco</td><td>Parado, lo que se toca va arriba y grande, los personajes abajo; el título de la portada de 2G-M02 se lee (texto claro con borde).</td></tr>'
 '<tr><td>C2 / C3 · Lo que se toca se distingue</td><td>Todos los botones son semillas con su nombre; las flechas de los caminos ya no son círculos rojos.</td></tr>'
 '<tr><td>C4 · Nada tapa lo que se cuenta</td><td>2G-M01 P5-02: partes y frases ya no quedan debajo de SONIDO, las huellas ni CONTAR. 2G-M02: el higo y el «10» caen sobre los casilleros. Parado, el panel de G1-M02 no tapa lo elegido. 0 superposiciones en los 7 tamaños.</td></tr>'
 '<tr><td>C5 · Grande para dedos chicos</td><td>Parado, las semillas miden 54 px reales (las de acción, 80) y las tarjetas se agrandan hasta ×1,3 cuando entran.</td></tr>'
 '<tr><td>C7 · Mismo estilo</td><td>Playpen Sans con números Andika en los tres (G1-M02 usaba Baloo 2); suelo de estero en G1-M02 (sin arena).</td></tr>'
 '<tr><td>C8 · Personajes iguales y Kapi nunca triste</td><td>G1-M02: la cara triste y la lágrima de Kapi pasan a «pensativo» con duda. Kapi e Yrupe a la vista en 2G-M01 (P2-02, P4-02).</td></tr>'
 '<tr><td>C10 · Lo que dice la voz está en pantalla</td><td>G1-M02: el subtítulo ya no borra «ELEGIR» y «VER OTRO» de la frase. En 2G-M01 P3-02 tocar el parlante hace escuchar al animal.</td></tr>'
 '<tr><td>Animales apoyados</td><td>Parado, los personajes quedan parados sobre el suelo del dibujo; en las ventanitas, sobre el pasto de la orilla.</td></tr></table>')
h.append('<h2>Pruebas</h2>' + pruebas())
h.append('<h2>Propuestas para Isaac</h2><p class="nota">Cosas que piden cambiar contenido de los docentes o que no estaban en el pedido: no se tocaron.</p><table>' + ''.join(f'<tr><td><b>{a}</b></td><td>{b}</td></tr>' for a, b in PROPUESTAS) + '</table>')
h.append('<h2>Cómo está hecho</h2><ul>'
 '<li>Cada juego tiene un bloque «diseño vertical propio» (<code>ajustar</code>, <code>mapV</code>, <code>retFondo</code>): apaisado, escenario 1280 × 640; parado, W × H (W de 720 a 960 según el aparato) con la franja de subtítulos abajo. Las pantallas siguen ubicando cada pieza en coordenadas apaisadas; un <code>MutationObserver</code> guarda ese lugar (<code>_lx</code>, <code>_ly</code>) y la dibuja parada con la regla general o con <code>S.vert</code> de la pantalla. <code>LX</code>/<code>LY</code> devuelven el lugar apaisado.</li>'
 '<li>Herramientas en esta carpeta: <code>fotos.js</code> (capturas rápidas por pantalla y tamaño), <code>partidas/jugar.js</code> con <code>guion-*.js</code> (partidas completas), <code>capturar_mapa.js</code>, <code>armar_informe.py</code>.</li></ul>')
h.append('</main></body></html>')
(AQUI / 'INFORME.html').write_text('\n'.join(h), encoding='utf-8')
print('INFORME.html', sum(len(x) for x in h), 'caracteres')
