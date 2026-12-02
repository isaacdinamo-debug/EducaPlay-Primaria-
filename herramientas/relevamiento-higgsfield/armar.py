#!/usr/bin/env python3
"""Arma relevamiento.json y RELEVAMIENTO.html (relevamiento de fondos y elementos para rehacer con Higgsfield).
No genera nada ni gasta créditos. Los precios salen de `higgsfield generate cost` (consultados el 01/12/2026).
Uso: python3 herramientas/relevamiento-higgsfield/armar.py"""
import json, os, html

AQUI = os.path.dirname(os.path.abspath(__file__))
HAB = "../habitar/capturas-despues/"

# Precio por imagen, consultado con `higgsfield generate cost` (sin generar)
PRECIO = {
  "gpt_image_2_5 · 1k · high · transparente": 1.25,
  "gpt_image_2_5 · 2k · high": 2.25,
  "gpt_image_2_5 · 2k · high · transparente": 2.25,
  "nano_banana_flash · 1k": 1.5,
  "recraft_v4_1 · vector · 1k": 2.5,
  "seedance_2_5 · omni_reference · 4 s · 480p": 12,
  "reuso (sin generar)": 0,
}

# Referencias que mantienen personaje y estilo (archivos que ya están en el repo)
R_KAPI = "arte/kapi/reposo.webp + arte/kapi/anima.webp"
R_LINEA = "modulos/recursos-1g-m01/img/nido.webp + cria.webp + fruto.webp (la línea castaña aprobada)"
R_FONDO = "el fondo plano actual (captura juego-P1-03) + arte/bienvenida/estero-horizontal-v2.webp solo para la paleta"
ESTILO = ("Plano 2D infantil, misma línea castaña #4a2c1a y rellenos lisos que la referencia, paleta Iberá "
          "(papel #F5EEDC, arena #D9C4A0, camalote #4F7F3A, laguna #7FA9B5), sin texto ni números")

P = []
def pieza(**k):
    k.setdefault("variantes", 2)
    k["credito_unitario"] = PRECIO[k["modelo"]]
    k["creditos"] = round(k["credito_unitario"] * k["variantes"], 2)
    k["id"] = f"R{len(P)+1:02d}"
    P.append(k)

# ---------------- JUEGO DEL MÓDULO 1 ----------------
pieza(nombre="Fondo del estero · horizontal (día)", area="Juego M1",
  donde="Portada del juego y las 15 pantallas (P1-01 a P5-01); va detrás de todo lo jugable",
  capturas=["capturas/juego-P1-03-h.webp", "capturas/juego-P4-04-h.webp"],
  hoy="fondo() en modulos/1G-M01-tesoros-en-el-ibera.html · SVG a mano de 4 planos (0,8 KB)",
  tecnica="SVG",
  problema="Quedó despejado (fase A) pero es genérico: bandas lisas y unas «palmitas» de 3 trazos que se leen como una T o un poste. No dice «Iberá» ni tiene la línea de los personajes.",
  tipo="fondo", prioridad="alta", criterios="C1 · C3 · C7",
  reuso="Uno solo para las 16 pantallas del juego; también para la portada, la medalla y el banner de la guía (R19).",
  pedido="Orilla del Iberá vacía y calma: cielo celeste claro, una línea baja de monte con 2 o 3 pindós chicos y lejanos, una franja de laguna y arena llana en la mitad de abajo; sin flores, frutos, animales ni objetos; el centro y la arena, vacíos; colores apagados. " + "+ [estilo común]",
  modelo="gpt_image_2_5 · 2k · high", referencia=R_FONDO + " + " + R_LINEA,
  destino="AVIF 1920×840 (≤ 60 KB) + WebP de respaldo (≤ 90 KB). Horizonte a la misma altura que hoy (y ≈ 230 de 560) para no mover nada jugable.",
  tanda=1)
pieza(nombre="Fondo del estero · vertical (día)", area="Juego M1",
  donde="Las mismas 16 pantallas con el celular o la tablet parados (fondoV, horizonte al 46 %)",
  capturas=["capturas/juego-P1-03-v.webp", "capturas/juego-P5-01-v.webp"],
  hoy="fondoV() · SVG a mano 640×1200, se estira a lo ancho",
  tecnica="SVG", problema="Igual que el horizontal. Además se estira (preserveAspectRatio none) en las tablets paradas.",
  tipo="fondo", prioridad="alta", criterios="C1 · C7",
  reuso="El mismo paisaje que R01, recompuesto en alto. Diseñado para recortar de 640 a 960 de ancho sin perder nada (bordes laterales lisos).",
  pedido="La MISMA orilla de la referencia recompuesta en vertical: cielo arriba, monte bajo con 2 pindós, laguna en la mitad (al 46 %) y una arena llana alta abajo para lo jugable; bordes laterales lisos para recortar. " + "+ [estilo común]",
  modelo="gpt_image_2_5 · 2k · high", referencia="R01 elegido (para que sea el mismo lugar) + " + R_LINEA,
  destino="AVIF 960×1800 (≤ 70 KB) + WebP de respaldo", tanda=1)
pieza(nombre="Fondo del estero · ocaso (horizontal y vertical)", area="Juego M1",
  donde="P5-02 (Tatarendy trae el pedacito de mapa) y el fin con la medalla",
  capturas=["capturas/juego-P5-02-h.webp", "capturas/juego-fin-v.webp"],
  hoy="fondo('ocaso') · el mismo SVG con otra paleta", tecnica="SVG",
  problema="Mismo dibujo básico; el rosado plano se lee lavado.",
  tipo="fondo", prioridad="media", criterios="C1 · C7",
  reuso="Es R01 y R02 con luz de atardecer (edición con referencia, no un paisaje nuevo). La variante «calma» del código no se usa en ninguna pantalla: no hace falta.",
  pedido="Exactamente el mismo paisaje de la referencia, con luz de atardecer suave (cielo durazno, laguna rosada clara), sin sol fuerte ni cambios de forma. " + "+ [estilo común]",
  modelo="gpt_image_2_5 · 2k · high", variantes=2, referencia="R01 y R02 elegidos (1 edición de cada uno)",
  destino="AVIF 1920×840 y 960×1800 (≤ 60/70 KB)", tanda=1)
pieza(nombre="Rama del nido", area="Juego M1",
  donde="P1-03: la rama donde están el nido de las 7 crías y Tatarendy (también en vertical)",
  capturas=["capturas/juego-P1-03-h.webp", "capturas/juego-P1-03-v.webp"],
  hoy="const rama en P1-03 · trazo castaño plano en SVG (460×44)", tecnica="SVG",
  problema="Anotado en la fase B: es un palo liso, de otra línea que el nido (pintado) y que Tatarendy.",
  tipo="decorado", prioridad="alta", criterios="C7 · C8",
  reuso="La misma rama sirve para el repaso de P4 o cualquier nido que se apoye sobre algo.",
  pedido="Una rama horizontal de árbol nativo, larga y finita, con 2 o 3 hojitas en una punta, para apoyar un nido encima; recortada, fondo transparente. " + "+ [estilo común]",
  modelo="gpt_image_2_5 · 1k · high · transparente", referencia=R_LINEA + " + tata-kquieta.webp",
  destino="WebP 920×120 con transparencia (≤ 15 KB)", tanda=1, fuente="FASE_B_ANTES_DESPUES · pendiente fase D")
pieza(nombre="Cría con el pico abierto (pide)", area="Juego M1",
  donde="P1-03 al tocar LISTO: los pichones que quedan sin fruto «abren el pico y laten»; P5-01",
  capturas=["capturas/juego-P1-03-h.webp"],
  hoy="Se usa cria.webp (la cría normal) que salta; no existe la pose", tecnica="IA anterior (pose faltante)",
  problema="Anotado en la fase B: la devolución uno a uno pide ver a quién le falta, y la cría no cambia de cara.",
  tipo="personaje/pose", prioridad="alta", criterios="C8 · C9",
  reuso="Reemplaza también a cria-llora y cria-triste (que hoy contradicen el tono): una sola pose «pide» para todo el módulo.",
  pedido="La MISMA cría de guacamayo de la referencia, igual en todo, con el pico bien abierto hacia arriba pidiendo comida y las alitas levantadas, contenta y con ganas (no triste ni llorando); fondo liso para recortar.",
  modelo="nano_banana_flash · 1k", referencia="modulos/recursos-1g-m01/img/cria.webp + cria-come.webp",
  destino="WebP 268×400 recortado (≤ 12 KB), mismo encuadre que cria.webp", tanda=1, fuente="FASE_B_ANTES_DESPUES · pendiente fase D")
pieza(nombre="Kapi «¡Uy! ¿Y ahora?»", area="Juego M1",
  donde="P1-01 (perdió el mapa); también el arranque de «Mi truco para calmarme» en Habitar",
  capturas=["capturas/juego-P1-03-h.webp", HAB + "celular_vertical_11_truco_triste.jpg"],
  hoy="Se usa kapi_piensa (la mano en la cabeza)", tecnica="IA anterior (pose faltante)",
  problema="Anotado en la fase A: el cuento dice «¡Ay, perdí mi mapa!» con la cara de siempre. Hace falta sorpresa sin tristeza.",
  tipo="personaje/pose", prioridad="alta", criterios="C8 · C9 · C10",
  reuso="La misma pose en el juego, en Habitar (escalera y truco) y en las tiras del sitio (arte/kapi/).",
  pedido="El MISMO Kapi de la referencia, con el bolsito, sorprendido y simpático: ojos grandes, boca en «o», una pata en la cabeza y la otra abierta, mirando el piso; nunca triste; fondo liso para recortar.",
  modelo="nano_banana_flash · 1k", referencia=R_KAPI,
  destino="WebP 340×420 recortado (≤ 30 KB) en el juego + copia en arte/kapi/uy.webp", tanda=1, fuente="FASE_A_ANTES_DESPUES · pendiente fase D")
pieza(nombre="Kapi «¡Dale, otra vez!»", area="Juego M1",
  donde="Los errores de las 5 actividades (faltan, sobran, tarjeta trampa) y la escalera de Habitar",
  capturas=["capturas/juego-P3-02-h.webp", HAB + "celular_vertical_08_escalera_medio.jpg"],
  hoy="Se usa kapi_anima con un asentir y un saltito (CSS)", tecnica="IA anterior (pose faltante)",
  problema="Anotado en la fase A: falta un gesto propio de «probá de nuevo» que aliente.",
  tipo="personaje/pose", prioridad="alta", criterios="C8 · C9",
  reuso="Una sola pose para todos los reintentos del juego y de Habitar.",
  pedido="El MISMO Kapi de la referencia, con el bolsito, alentando: puño arriba, sonrisa grande, inclinado hacia adelante como diciendo «¡vamos!»; fondo liso para recortar.",
  modelo="nano_banana_flash · 1k", referencia=R_KAPI,
  destino="WebP 340×420 recortado (≤ 30 KB) + copia en arte/kapi/dale.webp", tanda=1, fuente="FASE_A_ANTES_DESPUES · pendiente fase D")
pieza(nombre="Árbol de los nidos en la misma línea", area="Juego M1",
  donde="P2-01, P2-03, P2-04 y P3-01 (el árbol con los 4 nidos; en vertical baja con sus nidos)",
  capturas=["capturas/juego-P2-01-h.webp", "capturas/juego-P2-01-v.webp"],
  hoy="ceibo (eea505aa745362b9.webp, 700×506, 124 KB) · IA pintada con textura", tecnica="IA anterior",
  problema="Auditoría G-10: es de otra línea (textura, sombras) que Kapi y los nidos, y es pesado. Las flores rojas ya se sacaron, pero la copa sigue cargada detrás de lo que se cuenta.",
  tipo="objeto jugable", prioridad="alta", criterios="C1 · C4 · C7",
  reuso="El mismo árbol para las 4 pantallas de los nidos y como árbol de la escalera de Habitar (R22).",
  pedido="Un árbol nativo (timbó o lapacho sin flor) plano, copa de dos verdes lisos con 4 huecos claros para apoyar nidos, tronco castaño corto; recortado, fondo transparente. " + "+ [estilo común]",
  modelo="gpt_image_2_5 · 2k · high · transparente", referencia=R_LINEA + " + el árbol actual (para la ubicación de los nidos)",
  destino="WebP 900×650 con transparencia (≤ 50 KB)", tanda=1, fuente="AUDITORIA_GENERAL_M1 G-10 · FASE_A (fase D)")
pieza(nombre="Palmera pindó en la misma línea", area="Juego M1",
  donde="P2-02 (de ahí se eligen los frutos) y P1 como decorado",
  capturas=["capturas/juego-P2-02-h.webp", "capturas/juego-P2-02-v.webp"],
  hoy="palmera-sin.webp (609×900, 160 KB) · IA con trazo de boceto", tecnica="IA anterior",
  problema="Auditoría G-10: trazo de boceto, distinto del resto; es la imagen más pesada del juego.",
  tipo="objeto jugable", prioridad="alta", criterios="C7",
  reuso="La misma palmera sirve chica en los fondos (los pindós lejanos de R01) y grande en P2-02.",
  pedido="La MISMA palmera pindó de la referencia, plana: tronco gris anillado y fino, copa de hojas arqueadas en dos verdes lisos, sin racimo ni frutos; alta y angosta; recortada, fondo transparente. " + "+ [estilo común]",
  modelo="gpt_image_2_5 · 1k · high · transparente", referencia="palmera-sin.webp (forma) + " + R_LINEA + " (línea)",
  destino="WebP 600×900 con transparencia (≤ 45 KB)", tanda=1, fuente="AUDITORIA_GENERAL_M1 G-10 · FASE_A (fase D)")
pieza(nombre="Los 4 escondites en una lámina", area="Juego M1",
  donde="P1-03: tronco, helecho (2), pajonal y arbustos (2) donde se buscan los frutos",
  capturas=["capturas/juego-P1-03-h.webp", "capturas/juego-P1-03-v.webp"],
  hoy="timbo 107 KB, helecho 40 KB, pajonal 47 KB, arbusto 20 KB · IA de tandas distintas", tecnica="IA anterior",
  problema="Son de 3 tandas y tamaños distintos; el tronco pesa 107 KB. La auditoría pide algo común a los escondites (misma base, mismo tamaño) que diga «acá se busca».",
  tipo="objeto jugable", prioridad="media", criterios="C2 · C3 · C7",
  reuso="Una lámina con los 4, cortada con herramientas/cortar_lamina.py; sirven para cualquier búsqueda en otros módulos.",
  pedido="Lámina de 4 escondites del estero separados y del mismo alto, cada uno con la misma sombrita ovalada al pie: tronco caído hueco, helecho, mata de paja colorada y arbusto redondo; fondo transparente. " + "+ [estilo común]",
  modelo="gpt_image_2_5 · 2k · high · transparente", referencia=R_LINEA + " + los 4 escondites actuales (forma)",
  destino="4 WebP de ~300 px con transparencia (≤ 15 KB cada uno, hoy 214 KB entre los 4)", tanda=2, fuente="DISENO_IMAGENES_1ER_GRADO P1-03")
pieza(nombre="Pedacito de mapa", area="Juego M1",
  donde="P5-02: Tatarendy le da a Kapi el pedacito de mapa (premio de la aventura)",
  capturas=["capturas/juego-P5-02-h.webp", "capturas/juego-P5-02-v.webp"],
  hoy="mapaFragSVG() · SVG a mano (papel, camino punteado, laguna)", tecnica="SVG",
  problema="Es el premio y el hilo de la historia, y es el dibujo más pobre de la pantalla; no coincide con el mapa del sitio ni con el que trae Tatarendy en tata-mapa.webp.",
  tipo="objeto jugable", prioridad="media", criterios="C7 · C10",
  reuso="El mismo pedacito en el juego, en el mapa de 1.º (R17) cuando se completa una aventura y en «Para casa».",
  pedido="Un pedazo de mapa de papel crudo con borde roto, igual al que lleva Tatarendy en la referencia: un caminito punteado, una laguna y una casita, sin letras; fondo transparente. " + "+ [estilo común]",
  modelo="gpt_image_2_5 · 1k · high · transparente", referencia="modulos/recursos-1g-m01/img/tata-mapa.webp + " + R_LINEA,
  destino="WebP 300×240 con transparencia (≤ 12 KB)", tanda=2)
pieza(nombre="Medalla de los pichones felices", area="Juego M1",
  donde="Fin del módulo (medalla con cinta y confeti)",
  capturas=["capturas/juego-fin-h.webp", "capturas/juego-fin-v.webp"],
  hoy="SVG a mano (círculos y cintas) con cria-feliz.webp adentro; confeti en CSS", tecnica="SVG + IA",
  problema="La medalla es geométrica y la cría flota adentro; se ve armada en código. El confeti en CSS está bien y se queda.",
  tipo="decorado", prioridad="media", criterios="C7 · C10",
  reuso="Una medalla por módulo cambiando la cría por el animal de cada aventura (misma base).",
  pedido="Una medalla dorada redonda con cinta roja, con la MISMA cría de la referencia feliz en el centro, plana; fondo transparente. " + "+ [estilo común]",
  modelo="gpt_image_2_5 · 1k · high · transparente", referencia="cria-feliz.webp + " + R_LINEA,
  destino="WebP 460×580 con transparencia (≤ 25 KB)", tanda=2)
pieza(nombre="Hoja de papel grande para los repasos", area="Juego M1",
  donde="P4-01, P4-02 y P4-03 (cría → 6 → frutos, el dado) y las hojas que se guardan en P4-04",
  capturas=["capturas/juego-P4-01-h.webp", "capturas/juego-P4-02-v.webp"],
  hoy="Paneles blancos con borde en CSS; hojaSaberSVG() para las hojas de P4-04", tecnica="CSS + SVG",
  problema="En P4 lo más grande de la pantalla es un recuadro de interfaz; la auditoría dejó «los paneles de P4» para la fase B o D. Los números y los puntos se quedan en código (son el contenido).",
  tipo="decorado", prioridad="media", criterios="C1 · C7",
  reuso="Es el mismo papel de los mensajes de P3 (mensaje.webp) en apaisado; sirve también de hoja en P4-04. Se puede probar primero estirando mensaje.webp (0 créditos).",
  pedido="Una hoja de papel crudo apaisada, apenas torcida y con una cinta arriba, igual al papel de la referencia, completamente vacía; fondo transparente. " + "+ [estilo común]",
  modelo="gpt_image_2_5 · 1k · high · transparente", referencia="modulos/recursos-1g-m01/img/mensaje.webp",
  destino="WebP 760×420 con transparencia (≤ 20 KB), con zona vacía para el contenido en código", tanda=2, fuente="FASE_A_ANTES_DESPUES · paneles de P4")
pieza(nombre="Botones semilla (pausa, oír, LISTO, flecha, volver, otra vez, casa, música, subtítulos)", area="Barra del juego",
  donde="La barra del juego en todas las pantallas y la hoja de pausa; en vertical, abajo al alcance del pulgar",
  capturas=["capturas/juego-pausa-h.webp", "capturas/juego-P2-02-v.webp"],
  hoy="IC{} en el HTML del juego · íconos SVG a mano dentro de círculos CSS (los 8 webp viejos de botones ya no se usan)", tecnica="SVG + CSS",
  problema="Funcionan y miden bien (64/92 px), pero son íconos genéricos de interfaz en círculos lisos: no tienen la forma de «semilla» ni la línea del universo de Kapi.",
  tipo="ícono/botón", prioridad="media", criterios="C5 · C6 · C7",
  reuso="Un solo juego de íconos vectoriales para el juego, Habitar y el sitio; se arma un sprite SVG de pocos KB.",
  pedido="Juego de 9 íconos planos para chicos con forma de semilla redondeada de pindó, trazo grueso castaño y relleno liso: pausa, parlante, tilde, flecha adelante, flecha atrás, ruedita de volver a empezar, casita, nota musical y globito de texto; mismos grosores; sin letras.",
  modelo="recraft_v4_1 · vector · 1k", referencia="la captura de la barra actual (tamaños) + paleta del sitio",
  destino="Sprite SVG optimizado con svgo (≤ 6 KB los 9); el color de fondo de cada botón sigue en CSS", tanda=2)
pieza(nombre="Botón de Kapi (ayuda) y huellas de progreso", area="Barra del juego",
  donde="Esquina del botón de ayuda (cara de Kapi con el «?») y las 5 huellas de arriba",
  capturas=["capturas/juego-P1-03-h.webp", "capturas/juego-P3-02-v.webp"],
  hoy="kapi-cara.webp (recorte de 9 KB) + «?» en CSS; huellas en SVG a mano", tecnica="IA anterior + SVG",
  problema="Están bien; solo la huella es un dibujo genérico. Se resuelve dentro del juego de íconos de R14.",
  tipo="ícono/botón", prioridad="baja", criterios="C6 · C7",
  reuso="Se suma la huella de carpincho al pedido de R14 (0 créditos extra). La cara de Kapi se queda.",
  pedido="(Va dentro del pedido de R14: huella de carpincho de 4 dedos, plana.)",
  modelo="reuso (sin generar)", variantes=1, referencia="—", destino="Dentro del sprite SVG de R14", tanda=None)
pieza(nombre="Kapi «¡Uy!» animado (tira de cuadros)", area="Juego M1",
  donde="P1-01, el cuento corto: Kapi busca el mapa en el piso",
  capturas=["capturas/juego-P1-03-h.webp"],
  hoy="No existe; hay tiras de Kapi quieto, habla y camina (tata-kquieta/khabla/kcamina)", tecnica="animación faltante",
  problema="El cuento arranca con Kapi quieto; con la pose fija de R06 alcanza para la primera tanda.",
  tipo="animación", prioridad="baja", criterios="C9 · C10",
  reuso="Se convierte a tira WebP con el mismo método que las tiras actuales (herramientas/generar_clips.py, clips_sin_fondo.py).",
  pedido="Clip corto sobre fondo liso: el MISMO Kapi mira el piso a un lado y al otro, se lleva la pata a la cabeza y queda sorprendido, sin tristeza; cámara fija.",
  modelo="seedance_2_5 · omni_reference · 4 s · 480p", variantes=1, referencia="R06 elegido como primer cuadro",
  destino="Tira WebP de 12 cuadros a 250 px de alto (≤ 120 KB)", tanda=2)

# ---------------- DESCUBRIR ----------------
pieza(nombre="Mapa de 1.º grado sin letras", area="Descubrir",
  donde="#/descubrir/1 · el mapa de las aventuras (en horizontal; en vertical es una lista)",
  capturas=["capturas/mapa-1-h.webp", "capturas/mapa-1-v.webp"],
  hoy="arte/mapa-1.webp (IA, 1400 px) con los rótulos de los lugares dibujados", tecnica="IA anterior",
  problema="Tiene letras dentro del dibujo (C6) y en el celular acostado queda chico y cargado. No es del mismo estilo plano que el juego.",
  tipo="fondo", prioridad="media", criterios="C1 · C6 · C7",
  reuso="Un mapa plano que también da el «pedacito» (R11) y el fondo de la tarjeta de 1.º en «Elegí tu grado».",
  pedido="Mapa ilustrado plano visto de arriba, muy simple: un camino punteado que une 5 lugares (orilla, laguna, comunidad, sendero, casa de Kapi) sobre fondo verde claro, sin letras ni números, mucho aire. " + "+ [estilo común]",
  modelo="gpt_image_2_5 · 2k · high", referencia="arte/mapa-1.webp (ubicación de los lugares) + " + R_LINEA,
  destino="AVIF 1400×800 (≤ 70 KB) + WebP; los rótulos siguen en HTML", tanda=2)
pieza(nombre="Bienvenida, «¿Cómo querés entrar hoy?», «Elegí tu grado» y «¿Quién sos hoy?»", area="Descubrir",
  donde="#/ · #/inicio · #/descubrir · elegir compañero",
  capturas=["capturas/bienvenida-v.webp", "capturas/quien-sos-v.webp", "capturas/elegir-grado-v.webp"],
  hoy="Fondos IA en AVIF/WebP (estero-*), compañeros IA con video WebM, tarjetas IA", tecnica="IA anterior",
  problema="Ya están hechos con IA, en la línea de los personajes y livianos (fase C). No son básicos.",
  tipo="fondo", prioridad="baja", criterios="—",
  reuso="Se quedan como están. Sirven de referencia de paleta para R01.",
  pedido="(No se pide nada.)", modelo="reuso (sin generar)", variantes=1, referencia="—", destino="—", tanda=None)

# ---------------- PROYECTAR ----------------
pieza(nombre="Banner del módulo para la guía docente y el visor", area="Proyectar",
  donde="#/proyectar/guias/1g-01 y #/proyectar/actividad/1g-01/3 (encabezado con un guacamayo chico)",
  capturas=["capturas/guia-1g01-v.webp", "capturas/visor-1g01-h.webp"],
  hoy="Ícono arte/cuerpo/guacamayo.webp en un círculo; el visor abre el juego en un marco", tecnica="IA anterior (ícono)",
  problema="La guía no muestra cómo se ve el módulo: el docente no reconoce la aventura de un vistazo.",
  tipo="decorado", prioridad="baja", criterios="C7",
  reuso="Se arma con R01 + kapi saluda + Tatarendy posado (0 créditos); la misma imagen va de miniatura en Estar cerca y en el visor.",
  pedido="(Composición con piezas ya generadas; no hace falta un pedido nuevo.)",
  modelo="reuso (sin generar)", variantes=1, referencia="R01 + arte/kapi/saluda.webp + tata posada",
  destino="WebP 1200×400 (≤ 40 KB)", tanda=None)
pieza(nombre="Ilustraciones de cabecera (Proyectar, Aprendizajes, Acompañar, Estar cerca)", area="Proyectar",
  donde="#/proyectar · #/proyectar/aprendizajes · #/acompanar · #/acompanar/estar-cerca",
  capturas=["capturas/aprendizajes-v.webp", "capturas/estar-cerca-v.webp"],
  hoy="aula.webp, galeria.webp, arte/secciones/*.webp · IA", tecnica="IA anterior",
  problema="Son para adultos, ya están en la línea del sitio y livianas. No hace falta rehacerlas.",
  tipo="decorado", prioridad="baja", criterios="—",
  reuso="Se quedan.", pedido="(No se pide nada.)", modelo="reuso (sin generar)", variantes=1, referencia="—", destino="—", tanda=None)

# ---------------- ACOMPAÑAR · HABITAR ----------------
pieza(nombre="Yvy (tortuga) y Ñasaindy (yabirú) como guías de Habitar", area="Acompañar · Habitar",
  donde="#/acompanar/habitar: guías de «Disfrutar y cuidarse» y «Compartir experiencias»",
  capturas=["capturas/habitar-h.webp", HAB + "celular_vertical_01_inicio.jpg"],
  hoy="arte/habitar/tortuga.webp y yabiru.webp · dibujos de los docentes (adultos, vestidos)", tecnica="IA anterior (otro estilo)",
  problema="INFORME_HABITAR: son otros personajes, distintos de la tortuga y el yabirú del sitio (y usan sus voces). Igual que pasaba con el carpincho, que ya se cambió por Kapi.",
  tipo="personaje/pose", prioridad="media", criterios="C7 · C8",
  reuso="Primero probar con arte/cuerpo/tortuga.webp y yabiru.webp, que ya existen (0 créditos). Si hace falta una pose de «explicar», 1 pose por personaje.",
  pedido="El MISMO animal de la referencia (tortuga Yvy / yabirú Ñasaindy del sitio), sin ropa, con una pata o un ala levantada como explicando algo, amable; fondo liso para recortar.",
  modelo="nano_banana_flash · 1k", variantes=4, referencia="arte/cuerpo/tortuga.webp y arte/cuerpo/yabiru.webp (2 variantes por personaje)",
  destino="WebP 400×480 recortado (≤ 30 KB cada uno), reemplazan los de arte/habitar/", tanda=1, fuente="INFORME_HABITAR punto 6")
pieza(nombre="Árbol y fruto de «La escalera de Kapi»", area="Acompañar · Habitar",
  donde="Juego «La escalera de Kapi»: Kapi sube los escalones de ayuda hasta el fruto",
  capturas=[HAB + "celular_vertical_08_escalera_medio.jpg", HAB + "celular_horizontal_08_escalera_medio.jpg"],
  hoy=".hj-arbol::before (círculo verde en CSS) y .hj-fruto (gradiente naranja en CSS)", tecnica="CSS",
  problema="La copa es un círculo y el fruto una pelota naranja: el dibujo más básico de Habitar, y no es el fruto de pindó del juego.",
  tipo="objeto jugable", prioridad="media", criterios="C7",
  reuso="Se usa el árbol de R08 y fruto.webp del juego (0 créditos). Los escalones se quedan en CSS (son botones).",
  pedido="(Reusa R08 y fruto.webp; no hace falta un pedido nuevo.)",
  modelo="reuso (sin generar)", variantes=1, referencia="R08 + modulos/recursos-1g-m01/img/fruto.webp",
  destino="El mismo WebP de R08 a 400 px (≤ 20 KB)", tanda=None)
pieza(nombre="Estero para cruzar de «La señal secreta»", area="Acompañar · Habitar",
  donde="Juego «La señal secreta»: Kapi cruza el estero pisando camalotes y sigue las flores amarillas",
  capturas=[HAB + "celular_vertical_09_senal_campanita.jpg", HAB + "celular_horizontal_09_senal_campanita.jpg"],
  hoy=".hj-estero (gradiente y rayas en CSS); camalotes = óvalos verdes; piedras = rectángulos; flores = puntos amarillos en CSS", tecnica="CSS",
  problema="Todo es geometría de CSS: no se lee como un estero ni como camalotes, y Tatarendy dice «mirá las flores amarillas» (C10) sobre tres puntitos.",
  tipo="fondo", prioridad="media", criterios="C3 · C7 · C10",
  reuso="Una franja de agua apaisada que recorta bien de 390 a 1366 de ancho (agua lisa a los lados) + una lámina de 3 piezas (camalote, piedra plana, flor amarilla) que se repiten.",
  pedido="Franja de laguna del Iberá vista de costado, agua calma y lisa, con orillas de arena en los dos extremos; sin plantas ni animales (se ponen aparte). " + "+ [estilo común]",
  modelo="gpt_image_2_5 · 2k · high", referencia="R01 elegido (misma agua) + " + R_LINEA,
  destino="AVIF 1600×400 (≤ 30 KB)", tanda=2)
pieza(nombre="Camalote, piedra y flor amarilla (lámina)", area="Acompañar · Habitar",
  donde="«La señal secreta»: los pasos del cruce y las flores que marcan el camino",
  capturas=[HAB + "celular_vertical_09_senal_campanita.jpg"],
  hoy="CSS (óvalos, rectángulos y box-shadow)", tecnica="CSS",
  problema="Ver R23. Las piezas que el chico sigue tienen que verse distintas del decorado (C2).",
  tipo="objeto jugable", prioridad="media", criterios="C2 · C7",
  reuso="El camalote y la flor sirven de decorado mínimo en otros módulos del estero.",
  pedido="Lámina con 3 piezas separadas, vistas de costado: un camalote flotante redondo, una piedra plana para pisar y una flor amarilla de irupé chiquita; fondo transparente. " + "+ [estilo común]",
  modelo="gpt_image_2_5 · 1k · high · transparente", referencia=R_LINEA,
  destino="3 WebP de ~160 px con transparencia (≤ 6 KB cada uno)", tanda=2)
pieza(nombre="Los tres trucos de «Mi truco para calmarme»", area="Acompañar · Habitar",
  donde="Juego «Mi truco para calmarme»: respirar como el carpincho, estirarse como el yabirú, quedarse quieto como el yacaré",
  capturas=[HAB + "celular_vertical_11_truco_triste.jpg", HAB + "celular_horizontal_10_truco_caritas.jpg"],
  hoy="Íconos de línea genéricos (flechas, rayas) en SVG", tecnica="SVG",
  problema="El truco nombra un animal y el botón muestra una flecha: el chico no puede elegir sin leer (C9).",
  tipo="ícono/botón", prioridad="media", criterios="C6 · C9",
  reuso="Kapi respirando sale de las mismas referencias; el yabirú y el yacaré, del elenco del sitio (arte/cuerpo, arte/animales).",
  pedido="Lámina con 3 viñetas separadas: el MISMO Kapi inflando la barriga con los ojos cerrados, el yabirú del sitio estirado bien alto y el yacaré quieto con los ojos cerrados; fondo transparente. " + "+ [estilo común]",
  modelo="gpt_image_2_5 · 2k · high · transparente", referencia=R_KAPI + " + arte/cuerpo/yabiru.webp + arte/animales/yacare.webp",
  destino="3 WebP de 160×160 con transparencia (≤ 8 KB cada uno)", tanda=2)
pieza(nombre="Caritas de «Mi truco para calmarme»", area="Acompañar · Habitar",
  donde="Elegir tu carita (contento, triste, enojado, nervioso…) y «Tu carita: triste»",
  capturas=[HAB + "celular_horizontal_10_truco_caritas.jpg"],
  hoy="HJ_CARAS · SVG a mano", tecnica="SVG",
  problema="Son claras y livianas; las caritas son del chico, no de Kapi. Se quedan.",
  tipo="ícono/botón", prioridad="baja", criterios="—",
  reuso="Se quedan en SVG.", pedido="(No se pide nada.)", modelo="reuso (sin generar)", variantes=1, referencia="—", destino="—", tanda=None)

# ---------------- salida ----------------
for p in P:
    p.setdefault("fuente", "relevamiento 01/12/2026")
tanda1 = [p for p in P if p["tanda"] == 1]
tanda2 = [p for p in P if p["tanda"] == 2]
tot1 = round(sum(p["creditos"] for p in tanda1), 2)
tot2 = round(sum(p["creditos"] for p in tanda2), 2)
datos = {
  "titulo": "Relevamiento de fondos y elementos para rehacer con Higgsfield",
  "fecha": "2026-12-01",
  "estilo_comun": ESTILO,
  "nota": "[estilo común] en un pedido = se agrega estilo_comun al final. No se generó nada ni se gastaron créditos. Precios consultados con `higgsfield generate cost`. «variantes» = imágenes que se piden por pieza para elegir.",
  "precios_por_imagen": PRECIO,
  "piezas": P,
  "primera_tanda": {"ids": [p["id"] for p in tanda1], "creditos": tot1,
                    "con_reintentos_25": round(tot1 * 1.25, 2)},
  "segunda_tanda": {"ids": [p["id"] for p in tanda2], "creditos": tot2},
}
json.dump(datos, open(os.path.join(AQUI, "relevamiento.json"), "w"), ensure_ascii=False, indent=1)

def num(x): return (f"{x:.2f}".rstrip("0").rstrip(".")).replace(".", ",")
E = html.escape
TIPOS = ["fondo", "objeto jugable", "personaje/pose", "decorado", "ícono/botón", "animación"]
conteo = {t: sum(1 for p in P if p["tipo"] == t) for t in TIPOS}
filas = []
for p in P:
    caps = "".join(f'<a href="{E(c)}" target="_blank"><img loading="lazy" src="{E(c)}" alt="captura de {E(p["nombre"])}"></a>' for c in p["capturas"])
    tanda = {1: '<span class="t t1">1.ª tanda</span>', 2: '<span class="t t2">después</span>', None: '<span class="t t0">sin generar</span>'}[p["tanda"]]
    filas.append(f'''<tr data-tipo="{E(p["tipo"])}" data-prio="{p["prioridad"]}" data-tanda="{p["tanda"] or 0}">
<td class="id">{p["id"]}{tanda}</td>
<td class="caps">{caps}</td>
<td><b>{E(p["nombre"])}</b><div class="mini">{E(p["area"])} · {E(p["donde"])}</div>
<div class="chips"><span class="chip tipo">{E(p["tipo"])}</span><span class="chip p-{p["prioridad"]}">{p["prioridad"]}</span><span class="chip">{E(p["criterios"])}</span></div></td>
<td><div><b>Hoy:</b> {E(p["hoy"])} <span class="chip">{E(p["tecnica"])}</span></div><div class="mini"><b>Por qué:</b> {E(p["problema"])}</div><div class="mini"><b>Reuso:</b> {E(p["reuso"])}</div></td>
<td><div class="pedido">{E(p["pedido"])}</div><div class="mini"><b>Modelo:</b> {E(p["modelo"])}<br><b>Referencia:</b> {E(p["referencia"])}<br><b>Destino:</b> {E(p["destino"])}</div></td>
<td class="cr">{num(p["creditos"])}<div class="mini">{p["variantes"]} × {num(p["credito_unitario"])}</div></td></tr>''')
t1 = "".join(f'<li><b>{p["id"]}</b> {E(p["nombre"])} <span class="mini">· {E(p["modelo"])} · {p["variantes"]} var.</span> <b class="d">{num(p["creditos"])}</b></li>' for p in tanda1)
pagina = f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Relevamiento Higgsfield</title>
<style>
:root{{--bg:#FBF7EE;--card:#fff;--tx:#2B2A26;--mu:#6b655a;--li:#e6dcc8;--ac:#2F5D50;--alta:#C8473E;--media:#C9922E;--baja:#7a8f6a}}
@media (prefers-color-scheme:dark){{:root:not([data-theme="light"]){{--bg:#1d1c19;--card:#27251f;--tx:#efe9dc;--mu:#b3ab9b;--li:#3c382f;--ac:#7fb8a5}}}}
:root[data-theme="dark"]{{--bg:#1d1c19;--card:#27251f;--tx:#efe9dc;--mu:#b3ab9b;--li:#3c382f;--ac:#7fb8a5}}
*{{box-sizing:border-box}} body{{margin:0;background:var(--bg);color:var(--tx);font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}}
main{{max-width:1500px;margin:0 auto;padding:24px 16px 60px}} h1{{margin:.2em 0;font-size:1.7rem}} h2{{margin-top:1.8em}}
.mini{{color:var(--mu);font-size:.86em;margin-top:4px}} .lead{{max-width:900px}}
.kpis{{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0}} .kpi{{background:var(--card);border:1px solid var(--li);border-radius:12px;padding:10px 14px;min-width:120px}} .kpi b{{font-size:1.5rem;display:block}}
.filtros{{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:14px 0;position:sticky;top:0;background:var(--bg);padding:8px 0;z-index:2}}
.filtros button{{border:1px solid var(--li);background:var(--card);color:var(--tx);border-radius:999px;padding:6px 12px;cursor:pointer;font:inherit;font-size:.9em}}
.filtros button.on{{background:var(--ac);color:#fff;border-color:var(--ac)}}
.tabla{{overflow-x:auto}} table{{border-collapse:collapse;width:100%;min-width:1000px;background:var(--card);border-radius:12px;overflow:hidden}}
th,td{{text-align:left;vertical-align:top;padding:10px;border-bottom:1px solid var(--li)}} th{{font-size:.85em;color:var(--mu);font-weight:600}}
td.id{{font-weight:700;white-space:nowrap}} td.cr{{font-weight:700;text-align:right;white-space:nowrap}}
.caps{{width:230px}} .caps img{{height:96px;max-width:200px;object-fit:cover;object-position:top;border-radius:6px;border:1px solid var(--li);margin:0 4px 4px 0}}
.chips{{margin-top:6px}} .chip{{display:inline-block;font-size:.78em;border:1px solid var(--li);border-radius:999px;padding:1px 8px;margin:2px 4px 0 0;color:var(--mu)}}
.chip.tipo{{color:var(--ac);border-color:var(--ac)}} .p-alta{{color:#fff!important;background:var(--alta);border-color:var(--alta)!important}} .p-media{{color:#fff!important;background:var(--media);border-color:var(--media)!important}} .p-baja{{color:#fff!important;background:var(--baja);border-color:var(--baja)!important}}
.t{{display:block;font-size:.72em;font-weight:600;margin-top:4px}} .t1{{color:var(--alta)}} .t2{{color:var(--mu)}} .t0{{color:var(--baja)}}
.pedido{{font-style:italic}} .caja{{background:var(--card);border:1px solid var(--li);border-radius:12px;padding:14px 18px}}
.caja li{{margin:6px 0}} .d{{float:right}} .total{{font-size:1.25rem;border-top:2px solid var(--li);padding-top:8px;margin-top:10px}}
ul.crit li{{margin:3px 0}}
</style></head><body><main>
<p class="mini">Módulo 1 · 1.er grado · Tesoros en el Iberá · relevamiento 01/12/2026 · sin generar ni gastar créditos</p>
<h1>Fondos y elementos para rehacer con Higgsfield</h1>
<p class="lead">Todo lo que hoy es básico (SVG o CSS a mano, poses reusadas, IA de otra línea) en el juego del módulo 1, Descubrir, Proyectar del módulo 1, Acompañar (Estar cerca y Habitar lo digital) y la barra de botones semilla. Incluye lo que ya estaba anotado para la fase D. Las capturas son de hoy, en celular parado (390×844) y acostado (844×390); se rehacen con <code>capturar.js</code>. Los precios son de <code>higgsfield generate cost</code>; cada pieza pide 2 variantes para elegir.</p>
<div class="kpis">{"".join(f'<div class="kpi"><b>{conteo[t]}</b>{E(t)}</div>' for t in TIPOS)}<div class="kpi"><b>{len(P)}</b>piezas en total</div><div class="kpi"><b>{num(tot1)}</b>créditos, 1.ª tanda</div></div>
<details class="caja"><summary><b>Criterios que respeta cada pedido</b></summary><ul class="crit">
<li>Simple, sintético y amigable, en el universo de Kapi y los animalitos del Iberá. Kapi nunca triste.</li>
<li>Fondos poco cargados que no compiten con lo jugable: un solo foco (C1), cantidades fáciles de distinguir (C4); los 10 criterios de <a href="../etapa3/DISENO_IMAGENES_1ER_GRADO.html">DISENO_IMAGENES_1ER_GRADO</a>.</li>
<li>Misma línea castaña y misma paleta en todo; cada pedido lleva referencias que ya están en el repo.</li>
<li>Terreno plano y todo autóctono de Corrientes.</li>
<li>Liviano: destino en AVIF o WebP chico con el peso máximo anotado (la meta de la fase C es ≤ 2 MB hasta jugar; la primera tanda suma ≈ 0,3 MB a lo que hoy son 0,8 KB de SVG, y ahorra ≈ 0,2 MB al reemplazar el árbol y la palmera).</li>
<li>Vertical y horizontal: los fondos se piden en las dos orientaciones o con bordes lisos para recortar.</li>
<li>Sin texto ni números dentro de los dibujos (C6): los números y rótulos siguen en código.</li></ul><p><b>[estilo común]</b>, que se agrega al final de los pedidos que lo nombran: <i>{E(ESTILO)}</i>.</p></details>
<div class="filtros" id="f"><b>Tipo:</b>
<button class="on" data-f="tipo" data-v="">todos</button>{"".join(f'<button data-f="tipo" data-v="{E(t)}">{E(t)}</button>' for t in TIPOS)}
<b>Prioridad:</b><button class="on" data-f="prio" data-v="">todas</button><button data-f="prio" data-v="alta">alta</button><button data-f="prio" data-v="media">media</button><button data-f="prio" data-v="baja">baja</button>
<b>Tanda:</b><button class="on" data-f="tanda" data-v="">todas</button><button data-f="tanda" data-v="1">1.ª</button><button data-f="tanda" data-v="2">después</button><button data-f="tanda" data-v="0">sin generar</button>
<span class="mini" id="cuenta"></span></div>
<div class="tabla"><table><thead><tr><th>#</th><th>Dónde (capturas)</th><th>Pieza</th><th>Qué es hoy y por qué</th><th>Pedido para Higgsfield</th><th>Créditos</th></tr></thead>
<tbody>{"".join(filas)}</tbody></table></div>
<h2>Primera tanda propuesta</h2>
<p class="lead">Lo que más ve el chico y lo que ya estaba anotado para la fase D: el fondo único del juego en las dos orientaciones (y su ocaso), las piezas de una sola línea (rama, árbol, palmera), las dos poses de Kapi, la cría que pide y los dos guías de Habitar del mismo elenco. Orden: primero R01 (de él salen R02, R03 y la línea de los demás), después el resto en paralelo.</p>
<div class="caja"><ul>{t1}</ul>
<div class="total">Total primera tanda <b class="d">{num(tot1)} créditos</b></div>
<div class="mini">Con un 25 % de margen para repetir alguna: ≈ {num(tot1*1.25)} créditos. Lo de «después» suma {num(tot2)} créditos más. Las piezas «sin generar» se resuelven reusando arte que ya existe (0 créditos).</div></div>
<h2>Cómo se hizo</h2>
<p class="lead mini">Se recorrieron las pantallas con <code>capturar.js</code> (Chrome sin ventana, <code>?prueba</code> en el juego), se revisó en el código cómo está hecha cada pieza (<code>fondo()</code>, <code>IC</code>, <code>mapaFragSVG</code>, la medalla, <code>habitar.css</code>, <code>habjuegos.js</code>) y se sumaron los pendientes de FASE_A, FASE_B y FASE_C, AUDITORIA_GENERAL_M1 e INFORME_HABITAR. Las capturas de Habitar son las de <code>herramientas/habitar/capturas-despues/</code>. El listado está también en <code>relevamiento.json</code>; los dos se rehacen con <code>python3 armar.py</code>. Los modelos siguen la skill higgsfield-generate: GPT Image 2.5 para fondos y objetos con transparencia, Nano Banana 2 para poses de personajes (se recorta el fondo después), Recraft V4.1 vector para íconos y Seedance 2.5 para animaciones.</p>
</main>
<script>
const sel={{tipo:"",prio:"",tanda:""}};
const filas=[...document.querySelectorAll("tbody tr")], cuenta=document.getElementById("cuenta");
function aplicar(){{let n=0,c=0;filas.forEach(tr=>{{const ok=(!sel.tipo||tr.dataset.tipo===sel.tipo)&&(!sel.prio||tr.dataset.prio===sel.prio)&&(!sel.tanda||tr.dataset.tanda===sel.tanda);tr.hidden=!ok;if(ok){{n++;c+=parseFloat(tr.querySelector(".cr").firstChild.textContent.replace(",","."))||0}}}});cuenta.textContent=n+" piezas · "+String(Math.round(c*100)/100).replace(".",",")+" créditos";}}
document.getElementById("f").addEventListener("click",e=>{{const b=e.target.closest("button");if(!b)return;sel[b.dataset.f]=b.dataset.v;document.querySelectorAll(`[data-f="${{b.dataset.f}}"]`).forEach(x=>x.classList.toggle("on",x===b));aplicar();}});
aplicar();
</script></body></html>'''
open(os.path.join(AQUI, "RELEVAMIENTO.html"), "w").write(pagina)
print(len(P), "piezas ·", conteo, "· 1.ª tanda", tot1, "créditos ·", [p["id"] for p in tanda1], "· después", tot2)
