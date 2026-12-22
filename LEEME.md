# Educaplay Primaria · prototipo con diseño (v2)

Rediseño de las tres zonas del prototipo navegable (Descubrir, Proyectar, Acompañar)
con el sistema visual de Kapi. Parte de `Necesidades_diseno_prototipo_Educaplay_Primaria.md`.

## Cómo verlo

Abrir `index.html` en el navegador. No necesita servidor ni conexión: las fuentes,
los videos de Kapi y los íconos están en esta carpeta.

`#/equipo` es una página interna con los tres recorridos y el botón para reiniciar
el avance. No figura en la navegación.

## Qué hay en la carpeta

| Archivo | Qué es |
|---|---|
| `index.html` | La página. Carga los estilos, el índice de audios y los scripts de la plataforma. |
| `estilos.css` | El sistema visual: tokens, componentes y las tres zonas. |
| `actividades.css` | Maquetación de las actividades, heredada del prototipo y repintada. |
| `js/arte.js` | Marca, íconos, glifos, banda de los Esteros y mapas. |
| `js/datos.js` | Datos de demostración del prototipo original. |
| `js/actividades.js` | Actividades y utilidades de los módulos. |
| `js/sonido.js` | Reproductor de voces, cola, controles y orientación del recorrido. |
| `js/vistas.js` | Las pantallas de las tres zonas. |
| `js/app.js` | Rutas, eventos, ventanas y avance guardado. |
| `kapi/`, `fuentes/` | Recursos aprobados de Kapi y tipografías, copiados de `kapi-app`. |

## El arte

Flat design minimalista con el contorno castaño de Kapi, todo autóctono de Corrientes
y siempre sobre terreno plano (en Corrientes no hay lomas). Se generó con la CLI de
Higgsfield; los pedidos están en `herramientas/generar_arte.py`.

**Vegetación del agua (9/12/2026, criterio de Isaac):** en el Iberá, vegetación flotante = camalotal;
nada de irupé o Victoria (hojas redondas gigantes con el borde levantado) ni nenúfares con flor blanca.
El agua lleva matas de camalote (hojas redondeadas y brillantes, pecíolo inflado, flores lilas), pocas y
sin competir con lo que se toca; el paisaje es de estero (pastizal, embalsado, agua, camalotes) y los
animales siempre apoyados en algo. Qué se cambió: `herramientas/camalotal-12-09/INFORME.html`.

| Carpeta | Qué hay |
|---|---|
| `arte/originales/v3/` | Las imágenes tal como salieron (PNG, 2K). No las carga la página. |
| `arte/*.webp` | Bienvenida (Esteros), los dos mapas, los dos fondos de actividad, aula y galería. |
| `arte/lugares/`, `hallazgos/`, `companeros/`, `animales/`, `tarjetas/`, `verbos/` | Insignias redondas de 512 px, cortadas con `herramientas/cortar_lamina.py`. |
| `arte/objetos/` | Pitanga, pichón de hornero en su nido, ficha de pasajero y lancha, con transparencia (`herramientas/cortar_sueltos.py`). |
| `arte/kapi/` | Kapi de cuerpo entero en seis poses. El reposo sale del original de 1080×1440; las otras cinco, de una lámina generada con ese original como referencia. |
| `arte/marca/` | El wordmark oficial de Educaplay (el mismo archivo que usa Secundaria) y el ícono de pestaña, que es su "E". |

**Kapi del inicio (16/12/2026, item 207):** `arte/ibera/kapi.webp` es ahora `arte/kapi/saluda.webp` (el Kapi de Isaac) reducido a 365 × 490 px, el tamaño en que se ve (30 KB). Antes era el dibujo docente con el morral repintado. Se usa la copia reducida y no el original de 560 px para que el inicio quede en 485 KB (con el original llegaba a 502). Rediseño: `herramientas/rediseno-2026-12-16/` (auditoría, plan y lámina de la etapa 0).

Las herramientas de corte necesitan Python con Pillow, NumPy y SciPy.
`node herramientas/probar_vistas.js` renderiza las 72 pantallas y avisa si falta una imagen o queda un emoji.

### Tanda 1 de Higgsfield (integrada el 01/12/2026)

El juego del módulo 1 usa el estero dibujado en la línea de los personajes (`modulos/recursos-1g-m01/img/fondo-dia-*`, `fondo-ocaso-*`, en AVIF con WebP de respaldo, como fondo CSS: sólo se baja el encuadre que se ve; desde el 02/12/2026 el suelo es pastizal de estero y no arena, variante B de `herramientas/fondo-ibera/PROPUESTAS.html`, también en el banner de la guía 1g-01), la rama, el árbol de los nidos, la palmera, la cría «pide» y las poses de Kapi «¡uy!» y «¡dale, otra vez!» (también en `arte/kapi/` para Habitar). Yvy y Ñasaindy de Habitar son los del sitio. Los animales siempre están apoyados (rama, nido o suelo), también al girar el aparato. Antes y después, peso y pruebas: `herramientas/relevamiento-higgsfield/TANDA1_INTEGRADA.html`.

### Tanda 2 de Higgsfield (integrada el 01/12/2026)

En el juego del módulo 1: los 4 escondites de una misma lámina (`esc-*`), los botones semilla dibujados (sprite en línea al principio del `<body>`, 4,4 KB, con la huella de carpincho de las huellas de avance), Kapi «¡uy!» que busca el mapa en el piso en P1-01 (tira `kapi-busca`), la hoja de papel de los repasos de P4 (`hoja-repaso`, como `border-image` para que no se deforme parado), el pedacito de mapa y la medalla con la cría en su nido. En el sitio: el mapa plano de 1.º (`arte/mapa-kapi.avif` + `.webp`, nodos en el centro de cada claro), el banner del módulo en la guía docente y el visor (`arte/guias/1g01-banner`) y, en Habitar, el árbol de la escalera, la laguna, camalotes, piedras y flores de «La señal secreta» y los tres trucos dibujados. Todo en AVIF con WebP de respaldo. Antes y después, peso y pruebas: `herramientas/relevamiento-higgsfield/TANDA2_INTEGRADA.html`.

## Nombres según los prototipos de los docentes · 09/12/2026

Decisión de Isaac: para nombres de personajes, lugares y módulos manda lo último de los docentes (los cuatro prototipos
del 9/12), por encima del MDDI y de lo que tenía el sitio. Si los prototipos no coinciden, la forma más usada en ellos
(empate: la del módulo más reciente), marcada como dudosa. Sólo nombres: consignas y textos de los docentes, igual.

- **Yvytu** (no «Yvyty») en 1G-M02; se regrabaron las 3 frases del narrador que la nombran con `narrador-juego`
  (catálogo en `modulos/recursos-1g-m02/voces/catalogo.json`; las tomas viejas, en `herramientas/voces/descartadas/1g-m02-yvyty/`).
- **la mona carayá** (no «el mono») en 2G-M01: juego, guía y cuadernillo (PDF rehecho).
- **Arandu** e **Yrupe** sin tilde en 1G-M02.
- Código **1G-M02** (no «G1-M02»): el juego pasa a `modulos/1G-M02-una-pista-una-aventura.html`; tarjetas y su PDF.
  La clave de avance guardado (`educaplay_G1-M02_completo_v1`) no cambia, para no perder partidas.
- **2G-M03** en vez de «2G-L03» (ficha MDDI del módulo 3 de 2.º, en proceso).
- Listado para el equipo docente, por tema y con las preguntas: `herramientas/incongruencias-12-09/LISTADO.html` y `.pdf`.
- **Voz de Yvytu** (9/12): en 1G-M02 sus 8 frases de P5 se grabaron con `yvytu-juego`, un clon (Seed Audio 1.5) de la voz
  de Yvytu que grabaron los docentes en 2G-M02 (`herramientas/voces/referencias/yvytu.wav`), femenina como en 2G-M01 y 2G-M02.
  Las 4 frases de Yvytu del sitio («Soy Yvytu. ¡Vamos a explorar juntos!» y tres felicitaciones) también pasaron a
  `yvytu-juego` (antes «caraya», Archie, masculina; las tomas viejas en `herramientas/voces/descartadas/yvytu-caraya-archie/`).
  «caraya» queda en el reparto marcada como sin uso.

## Tipografía · 02/12/2026

Isaac eligió la dirección **D · «Cuaderno de Tatarendy»** de `herramientas/tipografia/PROPUESTAS.html`.

- **Letra**: Playpen Sans (letra de mano escolar, SIL OFL), en `fuentes/playpen-sans-700.woff2` (subconjunto del español, 25 KB; `herramientas/tipografia/armar_fuentes.py`), la usan los materiales para imprimir. El peso 500, las copias de `modulos/recursos-1g-m01/fuentes/playpen-*` y Nunito 400/800 se borraron el 14/12/2026 por no usarse (`herramientas/peso-2026-12-14/PLAN.html`); `armar_fuentes.py` puede volver a armarlas.
- **Sitio**: títulos, botones, nombres del mapa y la barra en Playpen Sans (`--fuente-titulo` en `estilos.css`); el texto corrido sigue en Nunito.
- **Juego del módulo 1**: la consigna es una hoja de cuaderno con margen rojo y cinta, en Playpen; la palabra clave (cada, tantos, iguales, grupo, número) va encerrada en un círculo rojo, como lo haría la maestra; el parlante va pegado a la consigna y la vuelve a decir; títulos en rojo ceibo con subrayado ondulado; nombres de los botones en etiquetas de papel. Los números siguen en Andika Edu (la grafía escolar acordada). Va en el bloque «Tipografía elegida por Isaac» del HTML del juego (`<html data-tipo="D">`).
- **Materiales docentes**: las tarjetas para imprimir (`materiales/tarjetas-tesoros-en-el-ibera.html` y su PDF, regenerado) tienen los títulos en Playpen y los números grandes en Andika Edu; la guía docente toma la letra del sitio.
- **Lugar en pantalla**: con Playpen (más ancha) se reacomodaron los nombres de los botones, la consigna (en vertical empieza debajo de la botonera; acostado y bajo, un poco más chica y nunca debajo de PAUSAR y SONIDO), la mesa de tarjetas de la actividad 3 y la rama con el nido de la actividad 1 en vertical. `herramientas/auditoria-m1/fase-b/probar_fase_b.js` da 0 superposiciones en 390×844, 844×390, 768×1024, 1024×768, 1366×768, 375×667 y 360×640.

## Animación

- `arte/esteros.mp4`: la bienvenida en bucle (Seedance 2.5).
- `arte/companeros-video/`: los seis compañeros de 2.° (Yrupe, Mbyja, Yvytu, Tatarendy, Yvy, Ñasaindy) y los personajes de 1.° del universo (Itá, Arandu, Yvoty, Jasy), en tres gestos cada uno: 30 clips. Los de 1.° viven en su lugar del mapa y saludan cuando se lo toca; Itá acompaña «Entre los esteros». Se generan con `herramientas/generar_clips.py` se empaquetan con `herramientas/empaquetar_clips.sh` (que ancla el principio y el final de cada clip al dibujo base (`arte/originales/v3/base-*.png`) para que el bucle y el cambio de gesto no salten) y se les quita el fondo con `herramientas/clips_sin_fondo.py`. La página usa sólo los `.webm` sin fondo; los `.mp4` intermedios no se guardan.
- `arte/botones/` y `arte/secciones/`: botonera ilustrada e ilustración de cada sección de Proyectar y Acompañar.
- El resto del movimiento está en `estilos.css`, en la sección «Vida». Con "reducir movimiento" activado en el dispositivo, todo queda quieto.

## Peso: presupuesto por módulo y por grado · 09/12/2026 (regla del proyecto)

Pedido de Isaac: **el juego tiene que ser liviano.** La plataforma va a tener de 1.º a 7.º grado, unos 10 módulos por
grado (70 en total), y muchos chicos van a jugar con datos del celular o con el wifi de la escuela. Cada módulo nuevo
o corregido tiene que entrar en este presupuesto antes de abrirse. `node herramientas/verificar.js --rapido` lo revisa
(`herramientas/peso-7-grados/presupuesto.js`) y **avisa** cuando algo se pasa. No frena la verificación. Mediciones, estimación
con los siete grados y medidas: `herramientas/peso-7-grados/INFORME.html`.

| Qué | Límite | Cómo estaba el 9/12 |
|---|---|---|
| **Módulo entero sin red** (lo que lista `precarga.json`: todo lo que baja un chico para jugarlo completo) | **≤ 5 MB** (meta 4 MB) | 6,3 · 10,4 · 9,3 · 8,2 MB |
| **Pantalla de arranque** (de tocar «Entrar» en el mapa a la portada del juego lista; el sitio ya abierto) | **≤ 500 KB** y ≤ 10 s en 3G | 0,7 a 1,5 MB abriendo en frío, con el sitio |
| **Hasta jugar la actividad 1** (abriendo el sitio por primera vez) | **≤ 1,5 MB** | 2,2 MB (1G-M01) |
| Voces de un módulo | ≤ 2,5 MB (≈ 10 min de voz) | 1,8 a 7,4 MB |
| **Cada voz** | **≤ 60 KB**: MP3 mono, 24 kHz, 32 kbps (≈ 4 KB por segundo); una frase ≤ 15 s | 1G-M02 a 97 kbps y 44,1 kHz |
| Imágenes de un módulo (contando un formato por imagen) | ≤ 2 MB | 1,5 a 6,6 MB |
| **Fondo** (pantalla entera) | **≤ 150 KB**, ≤ 1920 px de ancho (1600 alcanza) | |
| **Personaje u objeto suelto** | **≤ 60 KB**, ≤ 1024 px del lado mayor (el doble de lo que se ve) | |
| Tira de cuadros (sprite) | ≤ 250 KB, ≤ 8192 px por lado y ≤ 4 millones de píxeles | tiras de 15 360 px en 2G-M01 |
| Cualquier imagen | ≤ 250 KB | 12 se pasaban; la mayor, de 851 KB |
| Video dentro de un juego | sólo si el movimiento es el contenido: ≤ 150 KB y ≤ 6 s por clip, ≤ 480 px; ≤ 300 KB por módulo | 220 KB (1G-M01) |
| Código propio del juego (HTML + `js/modulo-*.js` + índices) | ≤ 450 KB sin comprimir; **nada embebido en base64** | 380 a 420 KB |
| Material para imprimir (PDF, no lo baja el chico) | ≤ 1,5 MB | 0,9 a 3,5 MB |
| **Caché sin red de un grado** (sus 10 módulos y lo común) | **≤ 50 MB** | ≈ 85 MB si se sigue como hoy |
| Lo común del sitio (bienvenida, mapas, compañeros, banco de voces, código) | ≤ 15 MB y no crece con cada módulo | 22 MB |
| **Sitio publicado con los siete grados** | **≤ 450 MB** (GitHub Pages admite hasta 1 GB) | ≈ 780 MB si se sigue como hoy |

Cómo se cumple:

- **Un formato por imagen**: WebP con calidad entre 75 y 80. AVIF con WebP de respaldo, sólo en los fondos grandes. Las imágenes
  se exportan al tamaño en que se ven (por 2), nunca el original de 2K.
- **Personajes, botones, fuentes y sonidos se comparten**: se usan desde `arte/` y `fuentes/`. No se copian a `modulos/recursos-*`.
  Hoy hay 1,6 MB de copias iguales entre los cuatro módulos.
- **Voces** (convertidas el 9/12: 26,7 → 15,8 MB): se graban una vez y se convierten a MP3 mono de 24 kHz y 32 kbps con
  `herramientas/voces/convertir_voces.py`, que guarda el original en `herramientas/voces/originales/<misma ruta>` (no se publica)
  y siempre convierte desde ahí; `herramientas/voces/escuchar_conversion.py` compara con whisper original y convertida. Una voz nueva
  se deja en su carpeta y se corre el conversor. Al convertirlas no se recorta ninguna frase
  (*Voces siempre activas y enteras*, más arriba). Después se corre `herramientas/probar_voces.js`.
- **Imágenes de los módulos nuevos** (9/12): `herramientas/peso-y-motor-12-09/aligerar_imagenes.py` las deja al doble de lo que
  se ven (medido con `capturar.js` en todas las pantallas y 7 tamaños), ≤ 8192 px por lado y ≤ 4 millones de px, en WebP con pérdida
  (calidad 80, nunca menos de 75); guarda los originales en `herramientas/imagenes/originales/` y siempre convierte desde ahí.
  Cinco tiras de 2G-M01 de 12 690 a 15 360 px pasaron a 2 o 3 filas (CSS `spriteX`/`spriteY`: mismos cuadros, mismo tiempo); las de
  Mbyja (quieta y hablando), achicadas a 8190 px. Los PDF de 1G-M02 y 2G-M01 pasan por `aligerar_pdf.py` (ilustraciones en JPEG
  con los mismos píxeles): 2,9 → 1,5 MB y 3,5 → 1,0 MB. Lo que todavía se pasa (2G-M01 con 5,7 MB de imágenes, 4,2 de ellos en sus 24 tiras
  de animación) está en `herramientas/peso-y-motor-12-09/INFORME.html`.
- **Nada embebido**: los juegos de los docentes venían con imágenes y voces en base64, con HTML de 10 a 14 MB. Al integrarlos, todo
  va a `recursos-*` y pasa por este presupuesto.
- Si un módulo necesita pasarse, se decide con Isaac y se anota acá.

## Motor común de los juegos · 09/12/2026 (C-02)

Decisión de Isaac: hacer el motor común antes de los módulos de 3.º. Lo que era **igual** en los juegos salió a tres archivos
compartidos, que cada juego carga antes de su script principal (`<script src="../js/motor-juego….js?v=…">`):

| Archivo | Para | Qué tiene |
|---|---|---|
| `js/motor-juego.js` | los cuatro juegos | lectura de `?prueba`/`?p=`, `$`/`escena`, turno, audio y sonidos base, aviso, velo, repetir, estado de pantallas, precarga del módulo (`JUEGO.precarga`), aviso al sitio (`JUEGO.codigo`), dibujos básicos (fronda, arbusto, tronco, nido) |
| `js/motor-juego-vertical.js` | 1G-M02, 2G-M01, 2G-M02 | diseño vertical propio (`ajustar`, `retEncuadre`, `grillaV`, `relativoV`, `retProcesar`), `VISTA`, `VEL`, `mover`, `terminar` (avance y guardado), poses de Kapi, escenario (ceibo, juncos, pasto, nido, canasta, mapa) |
| `js/motor-juego-2g.js` | 2G-M01, 2G-M02 | voz y cola (`Voz`, `dialogo`, `prosodia`), franja de subtítulos (`subtitulo`, `partirFrase`), pausa (`pausar`, `reanudar`, `salir`), ayuda, música y sonidos, íconos, `Estado`, cámara, consigna que suena, retFondo/retPieza |

- Cada juego conserva sus pantallas, sus datos y lo que hace distinto, y define `const JUEGO = {codigo, precarga}`.
- Para cambiar el motor: editar `js/motor-juego*.js` (vale para todos los juegos que lo cargan) y correr `python3 herramientas/versionar.py`
  (pone los `?v=`, la precarga y la versión del service worker). `herramientas/peso-y-motor-12-09/armar_motor.js` se corrió una sola vez.
- El service worker guarda el motor al instalarse; las precargas lo incluyen; `arbol_publicado.py` publica `motor-juego.js` con 1G-M01
  y deja afuera las otras dos capas mientras sus módulos no se publiquen.
- Lo que **no** se unificó (mismo nombre, código distinto: 1G-M01 tiene su propio motor de voz, pausa y subtítulos; 1G-M02 difiere de 2.º en la
  voz, la música y los tiempos de lectura) está listado en `herramientas/peso-y-motor-12-09/INFORME.html`, con lo que haría falta para unirlo.
- Prueba: capturas de las 67 pantallas en 7 tamaños antes y después (`capturar.js` + `comparar.py`) y partidas completas.
- **Lo que la portada no usa se pide después** (loop de diseño, vuelta 2, 21/12): en los seis juegos, `js/apertura.js` y la apertura
  del juego van como `<script type="tarde" src="…">` seguidos de `js/tarde.js`. El navegador no los baja al abrir; `tarde.js` los
  pide cuando la portada terminó de cargar (con COMENZAR ya a la vista). Hasta que llegan, `Apertura` es un suplente mudo y `ir()`
  hace esperar a toda pantalla que no sea la portada; entrando directo con `?p=` se cargan en su lugar, como antes. `versionar.py`
  y `generar_precarga.py` los siguen viendo. Peso hasta COMENZAR: `herramientas/loop-diseno-261/comun-v2/primer_boton.js`
  (perfil nuevo, 3G rápido, bytes que llegan hasta que se ve el botón).
- **Marco con el celular acostado** (vuelta 2, común): a los lados del escenario de 2.º, el borde del lienzo en espejo (el paisaje
  sigue), sobre el degradé de antes; si el lienzo no se puede copiar (doble clic), queda el degradé. **Hoja de PAUSA con el celular**:
  los rótulos en un renglón y con aire, desde `js/motor-juego-2g.js` para los tres juegos de 2.º (antes sólo en 2.º M2).
- **Unión de la franja y la escena** (computadora): el recorte de arriba de la escena sube 1 px sobre la franja del mismo color, así no
  queda la línea oscura de 1 px cuando la escena arranca en una fracción de píxel (1366 × 768).

## Reemplazos de contenido, para que los revise el equipo

Se cambiaron objetos y nombres por otros de Corrientes. La consigna y lo que se enseña no cambian.

| Antes | Ahora | Dónde |
|---|---|---|
| Frutos rojos genéricos | Pitangas | Los frutos del monte |
| Pichones genéricos | Pichones de hornero en su nido de barro | Un fruto para cada pichón |
| Pez | Sábalo | Entre los esteros |
| Pato | Pato sirirí | Entre los esteros; Peces y aves |
| Cisne | Garza | Peces y aves |
| Sandía $20, pan $10, caramelos $5 | Miel $20, chipá $10, naranja $5 | La feria de la costanera |
| "¿Podés comprar dos panes de $10?" | "¿Podés comprar dos chipás de $10?" | La feria de la costanera |
| Globo de la feria (hallazgo) | Acordeón de chamamé | Cuaderno de campo |
| Ancla (ícono del puerto) | Lancha de pasajeros | Mapa de 2.° |
| Compañeros con nombre de animal | Nombre guaraní del universo de Kapi: Yrupe, Mbyja, Yvytu, Tatarendy, Yvy, Ñasaindy | Elegir compañero |

## Voces del módulo 1 y de la portada

Provisorias hasta que se graben locutores. Narrador, Kapi y Tatarendy suenan con las voces del
juego de los docentes (las frases nuevas, clonadas con Higgsfield Seed Audio 1.5); ninguna frase
del juego 1G-M01, de la portada ni del camino de Descubrir a 1.° queda con la voz del dispositivo.
Todo está en `herramientas/voces/`: el guion para locutores (`GUION_LOCUTORES.md`), cómo
reemplazar los archivos por las grabaciones reales (`LEEME.md`) y la página para escuchar las
frases nuevas (`escucha-frases-nuevas.html`).

### Voces siempre activas y enteras · 02/12/2026

Pedido de Isaac: «Las voces siempre tienen que estar activas para poder entender el juego» y «quedaban como medio inconclusas».

**Qué fallaba y por qué** (reproducido con `herramientas/probar_voces.js` sobre el código anterior, local y publicado con 3G):

| Frase | Por qué se cortaba |
|---|---|
| «Tenemos que recordar bien cuántos son. Tocá cada pichón para contarlo.» (P2-01) | El primer toque a un pichón la cortaba a los 0,03 s: contar hacía `Voz.detener()`. |
| «Uno.», «Dos.», … «Ocho.» (conteo de P2-01, P2-03 y P5-01) | Cada número cortaba al anterior; con 3G, el número siguiente cortaba al anterior antes de que terminara de bajar. |
| El cuento de P1-01 y cualquier consigna | Un toque en la escena adelantaba el cuento o cortaba la consigna (Fase A · G-4). |
| «Contá los puntos y los frutos … dicen la misma cantidad.» (ayuda de P3-02, Kapi y narrador) | Sólo estaba grabada en dos pedazos cortados a mitad de oración («…que dicen la» / «misma cantidad.»), para que entrara en el subtítulo. Ahora es una sola grabación con los dos pedazos unidos (conviene regrabarla entera). |
| «¡Hola, Kapi! Yo te ayudo…», «Voy a buscar frutos a la palmera, pero…» y el resto de las frases largas | Aunque la frase entera estaba grabada, sonaban los pedazos del subtítulo, cada uno grabado aparte y terminado de golpe. Ahora suena la grabación entera y el subtítulo cambia de renglón mientras suena. |
| 130 voces (casi todas las de ElevenLabs de octubre en `arte/voces`: 2.º, Descubrir, compañeros, festejos) | Terminaban con la voz todavía sonando en el último cuadro (sin cola de silencio): suenan cortadas y algunos navegadores descartan el último cuadro del MP3. Con whisper, ninguna tenía palabras de menos. `herramientas/voces/cerrar_colas.py` les agregó un fundido de 25 ms y 300 ms de silencio. |
| iPhone/iPad y el juego dentro del sitio | Cada frase creaba su propio audio; iOS sólo deja sonar uno que ya sonó dentro de un toque, y el marco del juego arranca el cuento sin haber recibido ningún toque. |
| Cambiar de pestaña o bloquear el celular | El sitio cortaba y descartaba la voz; el juego la dejaba pausada sin terminar (iOS) y la pantalla quedaba esperando. |
| Voz apagada | Si se silenciaba, quedaba apagada para siempre en ese dispositivo. |

**Qué cambió**
- Voz siempre encendida al abrir (no se guarda apagada entre sesiones; el botón Voz sigue sirviendo dentro de la sesión).
- Un solo reproductor de audio (`REPRO` en `js/sonido.js`, `Repro` en el juego) que se desbloquea con el primer toque del chico (el botón de entrada; también en iOS, sin pantallas extra). Dentro del sitio el juego usa el del sitio (`window.EducaVoz`).
- Cada voz se baja entera antes de sonar; al entrar a una pantalla se precargan sus voces y las de la siguiente. En una red lenta la frase puede empezar un poco más tarde, pero no se corta.
- Cola: las voces esperan a que termine la anterior. Tocar la escena, contar o pedir ayuda ya no cortan; la pantalla espera el final de la voz antes de avanzar. Sólo cortan «Empezar de nuevo» de la pausa y cambiar de pantalla en el sitio (salvo que a la frase le falte menos de 1,2 s: entonces termina).
- Si el navegador bloquea el audio a mitad, la frase espera el próximo toque y suena entera (no cae a la voz del dispositivo).
- Al ocultarse la pestaña la voz se pausa y al volver sigue.
- Service worker `educaplay-voces-enteras-1` y `precarga.json` regenerada.

**Pruebas**: `node herramientas/probar_voces.js` (5 actividades con las voces reales: red normal 73/73, 4G lenta 72/72, 3G 75/75, sin red 75/75 y dentro del sitio: todas terminan antes de la siguiente, ninguna se corta ni cae a la voz del dispositivo; sobre el código anterior fallaban 10 de 41), `probar_sonido.js`, `probar_vistas.js` y fase B 5×5: pasan.
**No probado en un aparato real**: iPhone/iPad con Safari (sólo Chrome simulando celular). Es lo primero a mirar al publicar.

### Cambios de los docentes · 2/12/2026

Origen: «Cambios para desarrollo 1G-M01, devolución del 2/12/2026». Regla: la estética es nuestra; la narrativa, el orden
de los momentos, las consignas y lo que se le pide al chico son los de la referencia de los docentes (el juego de
`borradores de los profes /plataforma`). Informe cambio por cambio, con capturas antes y después: `herramientas/cambios-2-12/INFORME.html`.

- **Sólo el módulo 1.** `MODULOS_ABIERTOS` en `js/vistas.js`: el mapa de 1.º abre sólo Tesoros en el Iberá (los otros cuatro lugares dicen «En proceso»);
  2.º grado, los pilotos 1G-M02/03, las demás guías, verbos y propuestas para casa se ven «En proceso» y no se abren (rutas incluidas).
- **Mapa:** al tocar Tesoros en el Iberá aparece y se escucha (Tatarendy) «Kapi y Tatarendy juntan frutos de pindó para los pichones, sin que sobre ni falte ninguno.»; se entra con «Entrar».
- **Juego:** P1-01 vuelve a ser el cuento con el narrador y la presentación de PAUSAR, SONIDO, VOZ y AYUDA; vuelve P1-02; consignas
  «Elegí tantos frutos como pichones.» y «Elegí las tarjetas iguales.» con las tarjetas de la referencia; «Contemos juntos» marca cada pichón cuando
  empieza a sonar su número (`decir(…, {alSonar})`); los números del conteo van en una capa encima de nidos y hojas; 7 a 10 pichones;
  títulos, repasos («Contar para saber cuántos hay», «Una misma cantidad, distintas formas», «Son seis.»), cierre de A5 y final como la referencia.
  Se sacaron las frases que no estaban en la referencia (entre ellas «¡Misión cumplida!…», que sonaba con otra voz de Kapi).
- **Controles con nombre:** PAUSAR, SONIDO (nuevo), VOZ y AYUDA, y cada botón de acción (CONTINUAR, LISTO, VOLVER, REINICIAR, VOLVER AL MAPA) con su nombre debajo; la pausa también.
  La barra del sitio («Mapa» y «Para casa») queda siempre visible arriba del juego. Subtítulos prendidos por defecto.
- **Arte:** ceibo con flores rojas en las puntas de las ramas, lejos de los claros de los nidos (`arbol-ceibo.webp`, variante C; A y B en `herramientas/cambios-2-12/arte/`)
  y pindó con su racimo (`palmera-pindo.webp`); los frutos de P2-02 están en el suelo, en 3 filas de 4, como la referencia.
- **Voces:** tres voces fijas (narrador, Kapi y Tatarendy), la marca de cada línea decide la voz. Tres frases del narrador nuevas
  con el clon del narrador del juego. `GUION_LOCUTORES.md` regenerado.

### Módulos de los docentes · 9/12/2026

Los docentes mandaron cuatro copias del sitio (armadas sobre el zip del 3/12, `566b1ac`), cada una con un módulo abierto. Se aplicó
lo que cambiaron sobre main (con la auditoría ya ejecutada), sin copiar sus carpetas. Informe con lo que trae cada zip, qué cambió,
capturas y decisiones pendientes: `herramientas/modulos-docentes-12-09/INFORME.html` (herramientas y pruebas en la misma carpeta).

- **Abiertos:** 1G-M01 «Tesoros en el Iberá», 1G-M02 «Una pista, una aventura», 2G-M01 «¡Cuidado con el tronco que respira!» y
  2G-M02 «Misión en las alturas» (`MODULOS_ABIERTOS` en `js/vistas.js`); el resto, «En proceso».
- **Mundo de 2.º:** se llama **«Kapi y el mensaje del viento»** (antes «Kapi y el mensaje oculto»), como lo nombran los docentes;
  misión «El viento se llevó el mensaje de Ñasaindy…», lugares «El tronco» (2G-M01) y «El ibapoy» (2G-M02). Mismo mapa y forma de jugar que 1.º.
- **Juegos:** `modulos/1G-M02-una-pista-una-aventura.html`, `2G-M01-cuidado-con-el-tronco-que-respira.html` y `2G-M02-mision-en-las-alturas.html`,
  con sus imágenes y voces en `modulos/recursos-1g-m02/`, `recursos-2g-m01/` y `recursos-2g-m02/` (venían embebidas: 10-14 MB → ~280 KB cada HTML).
  Los cuatro juegos llevan el subtítulo en la franja de abajo (corrección de los docentes al 1G-M01: reemplaza los subtítulos apagados en modo chico).
- **Datos del sitio:** `js/modulo-1g-m02.js`, `modulo-2g-m01.js`, `modulo-2g-m02.js` (guía docente, Mapa de Verbos, Estar cerca); materiales en `materiales/`.
- **Nombres (decisión de Isaac, 9/12):** en todo el sitio Tatarendy es «la guacamaya roja» y Ñasaindy «la jabirú» (los identificadores internos siguen `guacamayo` y `yabiru`).
- **Sin internet:** una lista de precarga por módulo (`modulos/recursos-*/precarga.json`, `herramientas/generar_precarga.py`).

### Los tres juegos nuevos al nivel del 1G-M01 · 9/12/2026

Informe con el antes y el después (apaisado y parado), el mapa nuevo, los créditos y las propuestas para Isaac:
`herramientas/modulos-nivel-1/INFORME.html`.

- **Parado sin girar el celular:** G1-M02, 2G-M01 y 2G-M02 ya no giran la escena ni se ven chicos. Cada juego tiene un bloque
  «diseño vertical propio» (`ajustar`, `mapV`, `S.vert`): apaisado, escenario 1280 × 640; parado, W × H (W de 720 a 960) con la
  escena abajo y lo que se toca arriba. Cada pieza guarda su lugar apaisado y un observador la redibuja parada; las pantallas con
  tarjetas tienen su acomodo propio (`S.vert`, `grillaV`, `ponV`). G1-M02 usa el paisaje entero abajo y el cielo arriba (la vista
  aérea de P1-03 se gira); 2G-M01, un dibujo vertical del estero (`recursos-2g-m01/img/estero-vertical.webp`); 2G-M02, el ibapoy
  encuadrado en alto alrededor del tronco.
- **Botones semilla:** ELEGIR, REPETIR y VER OTRO del panel de G1-M02, el parlante de cada pedestal de 2G-M01, los ajustes
  «sumar 1 / restar 1 / sumar 3» de 2G-M02 y las flechas de los caminos de G1-M02 (eran rojas).
- **2G-M01:** Kapi e Yrupe se ven en P2-02 y P4-02 en ventanitas redondas a los costados (las columnas de P4 son un poco más angostas).
- **Fondos de estero:** G1-M02 ya no tiene arena (pastizal, `recursos-1g-m02/img/paisaje-pastizal.webp`). **Mapa de 2.º** nuevo, de estero
  (`arte/mapa-aguara.avif` + `.webp`), con El tronco, El ibapoy, El río, La feria y La isla.
- **Letra:** los tres juegos en Playpen Sans con los números en Andika («Cifras»); G1-M02 ya no usa Baloo.
- **Kapi nunca triste:** en G1-M02 la cara triste y la lágrima de Kapi pasan a «pensativo» y a la duda.
- **Pruebas:** `herramientas/modulos-nivel-1/partidas/jugar.js` juega cada módulo entero con errores y aciertos y controla las devoluciones;
  `fotos.js` saca capturas rápidas de cualquier pantalla y tamaño.

### Entrega de los docentes del 14/12/2026

Material: `02_DOCENTES_Y_MINISTERIO/prototipos_de_los_docentes/2026-12-14_version_vigente` (conversación con Chris y seis copias
del sitio, cada una con un módulo). Análisis previo: `herramientas/entrega-2026-12-14/MODIFICACIONES.html` (rama de análisis).
Lo visual (estética, ilustración, tamaños, estilos) no se toca: queda listado abajo, en «Para diseño».

- **Pedidos de Chris:** sin «MDDI» en los textos visibles de las guías (`js/vistas.js`, 14 textos); consignas sin círculos ni trazos
  (1G-M01 sin la marca de las palabras clave ni el margen rojo; 1G-M02, 2G-M01 y 2G-M02 sin la línea roja; parlante sin punteado);
  2G-M01: botón ESCUCHAR LA HISTORIA en la actividad 2 (vuelve a P1-02 sólo a escuchar y regresa a ordenar; respeta la cola de voces);
  «Mona carayá» en las tarjetas imprimibles de 1G-M02 (html y pdf).
- **1G-M03 «En el camalotal»** (abierto sólo en la copia local; sale de lo publicado por `publicacion.txt`): juego
  `modulos/1G-M03-en-el-camalotal.html` con sus recursos en `modulos/recursos-1g-m03/` (8,4 MB → 116 KB el HTML), guía `js/modulo-1g-m03.js`,
  imprimible `materiales/cartas-y-fichas-en-el-camalotal.(html|pdf)` (el mazo y las fichas son las hojas 2-6 y 7-8 del mismo PDF).
  Mapa de 1.º: n3 «La laguna», ícono yacaré. El juego es propio (no usa el motor común: sus nombres chocan); se le cambió el bloque de
  voz por uno con cola sin cortes (descarga entera, `ir()` espera la frase salvo los toques de VOZ y el parlante).
  Sin arena: la orilla usa el pastizal de 1G-M02 y la «hoja de irupé» pasó a ser el embalsado de camalote del sitio.
  Voces: 168 regrabadas con nuestro banco (`recursos-1g-m03/voces/catalogo.json`; voces fijas nuevas para el pez, la rana y mamá pata,
  clonadas de las grabaciones de los docentes: `herramientas/voces/referencias/`). Irupé → camalote (16/12, item 144, decisión de
  Isaac: el irupé no es propio del Iberá): «semillas de camalote», «flor de camalote» y «ranitas del camalote» en el juego, con sus
  3 voces regrabadas con `generar_voces.py` (Seed Audio 1.5, clones de Kapi y de la rana; las de los docentes, a
  `herramientas/voces/descartadas/1g-m03-docentes/`), y «camalote» en la guía (actividades 1 y 2 y el desafío). El colgante de Yrupe
  y las imágenes van por diseño.
- **2G-M03 «Adivina adivinador»** (abierto sólo en la copia local): juego `modulos/2G-M03-adivina-adivinador.html` pasado al motor común
  (`herramientas/peso-y-motor-12-09/portar_al_motor.js`: sale lo igual a `js/motor-juego*.js`; toma del motor la voz con cola, la cámara,
  salir y terminar), recursos en `modulos/recursos-2g-m03/` (12,2 MB → ~300 KB el HTML), guía `js/modulo-2g-m03.js` (código 2G-M03),
  imprimible `materiales/tarjetas-adivina-adivinador.(html|pdf)` (PDF 1,9 MB → 0,7 MB). Mapa de 2.º: m3 «El monte», ícono brote.
  Voces: las 119 de la entrega más 95 frases que el juego dice y la entrega dejó sin grabar, todas con nuestro banco; voces fijas nuevas
  para Morotí, la aguará y el yacaré; Mbyja con la voz de 1G-M02; la mona con la de Yvytu. Kapi en el susto del yacaré: los cuadros
  tristes de la tira pasan a sorprendido. Peso: tiras de 30 cuadros a 15 (mismo tiempo), video de pajas en cuadros pares, imágenes
  compartidas con 2G-M02.
- **Peso (precarga sin red, `generar_precarga.py`):** 1G-M03 4,91 MB (voces 2,45 · imágenes 1,72) dentro del tope de 5 MB.
  **2G-M03 8,55 MB: se pasa** (voces 3,44 MB con 215 frases; imágenes 4,1 MB: el video de las pajas, 25 cuadros de 960 × 540, ya pesa
  1,1 MB, y las tiras de Mbyja, Morotí, Yvy y el yacaré). Para llegar a 5 MB hace falta rehacer esas animaciones (diseño) y, si sigue
  sin alcanzar, acortar textos largos del narrador (contenido, con los docentes).
- **Pruebas (14/12):** `verificar.js --rapido` sin fallas (49 vistas, con 1G-M03 y 2G-M03 en `probar_vistas.js`); partidas completas de
  1G-M02, 2G-M01 y 2G-M02; 2G-M01 ESCUCHAR LA HISTORIA vuelve a P1-02 y regresa a P2-02; 1G-M03 (6 paradas) y 2G-M03 (28 pantallas)
  sin errores y sin voz del dispositivo; las voces nuevas, escuchadas con whisper (sólo difieren nombres propios y números).

- **Para diseño (Codex, después):** 1G-M01: la etiqueta CONTINUAR arriba de la semilla (pedido de los docentes) y el subrayado
  ondulado de los títulos; 2G-M01: los corrimientos de casilleros y columnas de la entrega y el lugar de ESCUCHAR LA HISTORIA
  (quedó en la escena, sobre el cartel); 2G-M02: COMENZAR al pie «para no tapar a los alguaciles» y el ajuste de SUBE5.
  1G-M03: no tiene diseño vertical propio (parado gira el escenario) ni la paleta Mañana; animaciones de Itá pesadas y a saltos
  (se dejó uno de cada dos cuadros: hay que redibujarlas livianas); la rana sostiene una flor tipo nenúfar; el recorte de flor de
  camalote es provisorio; el embalsado de las ranitas; Tatarendy siempre volando (no apoyada); márgenes de cuaderno en la libreta.
  2G-M03: tampoco tiene diseño vertical ni paleta Mañana; el suelo del sendero es tierra seca (confirmar que no se lea como arena);
  el estero de la actividad 2 tiene hojas redondas flotando (confirmar que no sean irupé); tiras de animación y video de pajas
  livianos (hoy en cuadros alternos), y dos animaciones de Itá en 1G-M03 que pasan de 150 KB.

## Gestos, pistas y entrega del 14/12 · 15/12/2026 (item 144)

`node herramientas/probar_gestos.js` (dentro de `verificar.js --completo`) juega los seis módulos con piezas de verdad, parado
(390×844) y acostado (844×390), con los guiones de `herramientas/modulos-nivel-1/partidas/` (el 1G-M01, con el dedo, en
`auditoria-m1/fase-b/probar_fase_b.js`). Cada toque pasa por un «dedo» (`elementFromPoint`: la pieza tiene que estar en la pantalla y
sin otra capa encima); cada vez que se elige una pieza, y cada 6 toques, se gira el celular antes de ponerla; después de cada paso, lo
tocable tiene que seguir en la pantalla y entrar en el orden de Tab. Además desliza el dedo de verdad en el tablero de 2G-M02 (par que
suma 10, par que no, y girando con el dedo apoyado) y, pantalla por pantalla, espera la pista por inactividad y toca AYUDA: tiene que
decirse algo, con grabación y en la franja de subtítulos. `verificar.js` ahora le da a cada prueba un puerto libre (antes, un servidor
viejo de otra copia del sitio en el mismo puerto hacía medir esa otra copia).

- **Arreglado (sin cambiar cómo se ve):** 2G-M01 P3-02: el parlante de cada compañero no respondía al dedo (`pointer-events:none`
  heredado de cuando era decorativo). 1G-M01 P1-03: acostado, la rama del nido tapaba los escondites del pajonal y del tronco (el
  dedo tocaba la rama): la rama ya no atrapa toques. 2G-M02: el acomodo vertical de la actividad 4 (un observador que nunca se apagaba) seguía vivo
  en la actividad 5 y, parado, bajaba la cadena sobre las tarjetas de número: el lugar del número quedaba tapado. 2G-M02 P1-01: la
  AYUDA del tablero era sólo la mano, sin voz; ahora también dice la consigna (grabación existente). 2G-M02: el arrastre del
  tablero termina también si el sistema cancela el gesto o se gira la pantalla. 1G-M03: no se jugaba con teclado (grupitos, opciones,
  cartas, camalotes y lo que se cuenta no entraban en el orden de Tab); ahora sí, con Enter o Espacio, como en los otros juegos.
- **Entrega del 14/12:** cotejados juegos, guías e imprimibles de los seis módulos frase por frase y el orden de pantallas: coinciden,
  salvo los nombres ya decididos (la mona carayá, la guacamaya roja, la jabirú, Yrupe, 1G-M02, 2G-M03). Los cuatro pedidos de Chris ya
  estaban. Dudas de contenido de los dos M3, sumadas a `herramientas/incongruencias-2026-12-14/LISTADO.html` (puntos 12 a 15).
- **Para Isaac (visual, no se tocó):** 1G-M03 parado: los grupitos que flotan miden unos 36×29 px en un celular de 390 px (el escenario
  gira entero): chicos para un dedo de 1.º. 2G-M02: COMENZAR al pie y SUBE5 de P5-03 (puntos 15 y 16 de MODIFICACIONES) siguen como
  estaban. El foco de teclado de 1G-M03 usa el mismo contorno azul que ya tenían sus botones. Irupé en 1G-M03: resuelto el 16/12
  (pasa a «camalote», item 144).

### Módulos 4 y 5: estructura lista · 16/12/2026 (item 203)

Sumar un módulo se hace con `herramientas/nuevo_modulo.py` (paso a paso en `herramientas/NUEVO_MODULO.md`). 1G-M04, 1G-M05,
2G-M04 y 2G-M05 ya tienen su esqueleto «En proceso» (juego provisorio, recursos, precarga, service worker, mapa, índice y guion
de partida vacío), sin contenido: en el mapa se ven igual que antes. Cuando lleguen, se carga lo de los docentes y se corre
`nuevo_modulo.py --grado G --numero N --abrir`.

## Pendiente

### Correcciones de contenido frente a MDDI · 24/11/2026

Origen: `REVISION_CONTENIDO_MDDI_2026-11-24.md` (49 hallazgos del sitio y 30 errores dentro de MDDI).
Capturas de verificación en `herramientas/capturas-correcciones-2026-11-24/`. Los 30 errores de MDDI,
redactados para los equipos docentes, están en `ERRORES_MDDI_PARA_DOCENTES.docx`.

**Estado: 46 corregidos, 3 justificados (G10, V3, E9), 0 pendientes.** Las pruebas
`node herramientas/probar_vistas.js` y `node herramientas/probar_sonido.js` pasan; `probar_vistas.js`
ahora recorre los pilotos nuevos y verifica nombres oficiales, consignas sin códigos, Estar cerca completo,
Descubrir sin la sigla MDDI y que «Volver al árbol» no esté siempre visible.

- **1G-M02** (`js/mddi_ninos_02.js`, reescrito): narrador, diálogos, consignas, pistas y devoluciones de MDDI, con quién habla en cada línea.
  A1: vista aérea con los cuatro elementos camuflados y distractores; cada elemento dice su pista al tocarlo y recién ahí aparece SÍ (L1, L2).
  A2: cinco animales con sus huellas y comparación junto a la huella encontrada; Arandu da la pista (L3). A3: pistas completas de AUD-3-04/05/06 y preguntas de Yvoty según el camino (L4).
  A4: basta con guardar una tarjeta («¡Excelente! Esa es una pista muy clara») (L5). A5: cada personaje con su «pero» (L6); P5-02, P5-03b con EXPLORAR y P5-04 (L7, L8).
  *Decisiones por contradicciones de MDDI (M29):* A4 usa las tarjetas de «Datos y respuestas». A5 toma a Yvytu como respuesta esperada («Datos y respuestas», «Personaje», «Recursos sonoros»); Yrupe y Ñasaindy reciben la devolución de Kapi y por eso P5-03a y P5-03c no se muestran. Revisar con el equipo docente.
- **1G-M01** (`js/juego_1g01.js`): sin «Volver al árbol» en P2-02; tras un error de recolección se pasa solo a «Contemos de nuevo» (J1, J2). A5 sin «Cambiar grupo»; FINALIZAR tras el acierto lleva a P5-02, y su FINALIZAR abre 1G-M02 (J3).
  Títulos de MDDI (P1-01 «Tesoros en el Iberá», P2-01, P2-02, P5-01 «¡La gran misión de Tatarendy!», cierre «¡Finalizamos la misión!»); sin el texto de cierre inventado (J4). P3-02 conserva el título de P3-01 porque el de MDDI («Selección y equiparación de tarjetas») es técnico.
  «Saltar relato» sólo aparece si el relato ya se vio en la sesión (J5). Pista visual y verbal a los 20 s sin hallazgos (J6). «Un guacamayo rojo de hermosos colores» (J7).
  El piloto anterior de 1G-M01 dentro de `js/mddi_ninos.js` ya no tiene ruta (sólo lo recorren las pruebas).
- **1G-M03** (`js/mddi_ninos_03.js`, reescrito): peces, ranitas, patitos, mariposas, burbujas, camalotes y botella dibujados en SVG con el contorno castaño (C1). Contar tocando desde el inicio, con numeral y voz; MDDI lo habilitaba tras dos errores o AYUDA, se adelantó por el hallazgo C2 (a validar). Guion E.3 completo, incluidas las ayudas escalonadas de Itá, Tatarendy y Kapi y los diálogos de cierre (C3). El video de P1-01 se reemplaza por el relato en texto y voz hasta tenerlo.
  A4: tres escenas, en los patitos alcanza una de las dos sumas (C4). Se mantiene tocar escena y luego tarjeta en lugar de arrastrar: funciona igual con teclado y lector de pantalla; el arrastre queda para la versión final. Cierre con el texto de P5-05 (C5).
- **Guías docentes** (`herramientas/importar_mddi.py` y `js/vistas.js`): la consigna se separa de las marcas de producción (AUD-x, «Pantalla N (P5-0N)», «Audio N (…)», pausas, «Consigna:», numeración) y las MAYÚSCULAS sostenidas pasan a mayúscula inicial. Lo que no es consigna (afirmaciones, bandejas, textos pirograbados, tarjetas) se conserva en «Otros textos de la actividad» (G2).
  En 1G-M03 A3 la consigna sale de P3-02, porque el campo de MDDI trae la narración (M11). «Relación curricular» y «Objetivos de aprendizaje» se muestran sólo si difieren de lo ya mostrado (G1).
  También: viñetas en líneas separadas en 1G-M02 A5 (G3), eje sin el rótulo repetido (G6), «¡La gran misión de Tatarendy!» (G7), código «1G-M02» (G8), comillas (G9), viñeta «•» (G11) y «que suenan parecido» (G12).
  *G10 se justifica:* el aviso «Verbo sin cargar en MDDI» se mantiene en la guía docente porque el dato falta en MDDI (M8). *V3 se justifica por lo mismo.* V1 y V2: rótulo completo, «Actividad o experiencia» y «propuesta nueva».
- **Estar cerca**: los 8 campos faltantes de MDDI (retoma, vida cotidiana, qué hace, verbo, escuela, si quieren seguir, para llevar a la escuela y otras formas) y el texto fijo completo de MDDI (E1, E2). La lista de 1G-M02 se muestra con viñetas (E3), las preguntas sin comillas (E4), los títulos limpios (E5), el tiempo sin punto final (E6), la comilla cerrada (E7) y el aviso «Idea preparada por los docentes del módulo» (E8).
  *E9 se justifica:* la mezcla de vos y ustedes es texto de los docentes; no se reescribe y se avisa en el .docx (M15).
- **Descubrir**: tarjetas «Kapi y el camino a casa» (1.º) y «Kapi y el mensaje oculto» (2.º) (D1); sin la sigla MDDI (D2); «Yvytu, la mona carayá» y «Tatarendy, el guacamayo rojo» en el selector (D5).
  **A validar con contenidos:** las frases breves para el niño de cada módulo en el catálogo (`MDDI_FRASE_NINO` en `js/mddi_ninos.js`, D3 y D4) y «Cada grado tiene cinco aventuras en el Iberá.» / «Elegí una aventura y seguí la historia de Kapi.». MDDI no trae esos textos.
- **Nombres oficiales**: tabla de normalización documentada en `herramientas/importar_mddi.py` (`NAMES`): Tataendy, Yrupé/Irupé, Yvyty, Ivoty, Arandú, jabirú, el mono carayá y las formas de «guacamaya». `js/mddi.js` se regeneró y no conserva ninguna forma vieja.

**Voces nuevas a producir** (catalogadas con `herramientas/catalogar_voces.js` y `herramientas/catalogo_1g01.js`, sin generar audio; hasta entonces suena la voz del dispositivo):
- Reemplazos de voces ya grabadas con una forma vieja (los audios viejos quedan en el catálogo como historial): `c5c8871dd97059cf`, `4a04a6b968874a94`, `1f53cb17682ecb42`, `7e691560ae0e388a`, `c2e6ab2a641f3a60`, `97707b9e575994fe`, `87f6b1e9320d6ba8` y `d8231608b67172b7` (Tatarendy), y `6c46d34f02ea26bf` («Soy Yrupe. ¡Vamos a explorar juntos!»).
- 1G-M01, narrador, `a1_4`: «… ¡Es Tatarendy! Un guacamayo rojo de hermosos colores. …» (`04acfd0ab2cc3f05`). La versión con «Una guacamaya» nunca se había grabado.
- 182 líneas nuevas de los guiones de 1G-M02 y 1G-M03 (narrador, Kapi, Tatarendy, Itá, Yvoty, Arandu y Yvytu). El catálogo pasó de 307 a 490 parlamentos.

**Sigue pendiente**: arte final (los dibujos SVG de 1G-M02 y 1G-M03 son provisorios hasta recibir los GRA de MDDI), video de P1-01 de 1G-M03, grabación de las voces nuevas y las decisiones de MDDI listadas en el .docx.

### Exportación MDDI del 24/11/2026

Capturas de verificación en `herramientas/capturas-mddi-2026-11-24/`. Exportación anterior (16/11) conservada en Descargas.

- Cambiaron cuatro módulos; los otros seis son idénticos. `js/mddi.js` se regeneró con `herramientas/importar_mddi.py` (10 módulos, 50 actividades, orientaciones, Estar cerca y Mapa de Verbos completos).
- 1G-M01: la consigna de la actividad 1 queda sólo como «Reuní los frutos necesarios para que cada pichón reciba uno, sin que sobre ni falte ninguno.» (sin el rótulo «Juntando frutos»), P1-03 suma el globo con los pichones, las interacciones y estados cambian de formato y P2-03 pasa a «Contemos de nuevo». Los pilotos (`js/juego_1g01.js`, `js/mddi_ninos.js`) y las voces catalogadas ya usaban esos textos; `1G-M01_documento_desarrollo.md` se reemplazó por la exportación nueva.
- 1G-M05: las orientaciones didácticas, antes vacías, ahora están completas y se ven en su guía.
- 2G-M03: orientaciones reescritas (inicio, presentación, preguntas, consigna y resto), objetivo de la actividad 3 sin duplicar e idea de Estar cerca actualizada.
- 2G-M05: contenido, relación curricular y orientaciones de inicio actualizados. La guía ahora muestra también la «Relación curricular» de la fundamentación de cada módulo.
- No hizo falta catalogar voces nuevas: ningún texto hablado cambió.

### Devolución del prototipo v2 (18/11) · aplicado el 20/11/2026

Capturas de verificación en `herramientas/capturas-devolucion-v2/`.

- Hecho: ingreso con Descubrir al centro, sin texto introductorio y en una sola pantalla (1366×768 y 1920×1080; en celular, Descubrir primero). La orientación oral pasó a «¿Cómo querés entrar hoy? Si venís a jugar, tocá Descubrir.».
- Hecho: los ocho personajes de la portada se presentan al tocarlos («Soy … ¡Vamos a explorar juntos!») y su nombre se resalta. Mbyja, Yvytu, Yvy y Ñasaindy usan audios existentes; **Arandu, Yrupe, Kapi y Tatarendy salen con la voz del dispositivo** hasta producir sus audios (ya catalogados).
- Hecho: sin Cuaderno en Descubrir. Botón principal de «Elegí tu grado» en rojo de ceibo del moodboard.
- Hecho: Guías docentes sólo con MDDI (Matemática y Lengua; 1.º y 2.º). Cada guía trae propuesta, orientaciones didácticas (sección 11), las cinco actividades y el Mapa de Verbos (sección 13). Las actividades de los pilotos 1G-M01 a 1G-M03 se abren directamente (`?act=N`) y vuelven a la guía. `#/proyectar/mddi`, `#/proyectar/modulo/*` y `#/acompanar/tarjeta/*` redirigen.
- Hecho: Mapa de Verbos importado de MDDI. Estar cerca sólo con las diez propuestas MDDI. La búsqueda vuelve a Guías docentes con los filtros de origen.
- Revisar con contenidos: 2G-M04 tiene un aprendizaje sin verbo (sólo «otro verbo considerado: ubicar»), que no se inventó. Los códigos de MDDI son irregulares (`G1- M02-LENG.`, `2G-L03`) y se muestran como vienen.
- Sin cambios a la espera de decisión: nombre de la plataforma (Educaplay Primaria o Educa Primaria), logo y orden de dependencias del pie, reemplazo de voces por grabaciones regionales.
- Los módulos de demostración de Descubrir (`#/descubrir/*/modulo/*`) siguen en el código; ya no se enlazan desde Proyectar ni Acompañar.

### Anteriores

- El guía de 2.° es Tataendy y el mundo pasó a llamarse «El Río de Tataendy». En «Los frutos del monte» (1.°) también acompaña Tataendy, aunque el universo lo ubica en 2.°: a revisar con contenidos.
- El dado sigue dibujado en código (sus puntos cambian en cada tirada).
- Los videos de Kapi siguen en 540×720; los originales sin comprimir no están en la carpeta.
- Los logos institucionales van en texto.
- Los textos de «Qué pasa si…» y «Para el cuaderno» son de demostración.
- No se hizo: estado de espera con el personaje, control de tamaño de texto.
- La versión impresa no se revisó en papel. El ancho de celular no se pudo comprobar en pantalla.
- El sitio se publica en GitHub Pages (https://isaacdinamo-debug.github.io/EducaPlay-Primaria-/) con `herramientas/publicar_pages.sh`.
- 10/12/2026: se publican los cuatro módulos de los docentes (1G-M01, 1G-M02, 2G-M01, 2G-M02) en el repo público, Pages y el zip. Para dejar cerrado un módulo que llegue después (el 3 de 1.º o de 2.º): `[modulos-publicados]` y `[modulos-archivos]` de `herramientas/publicacion.txt`.
- El movimiento no se revisó en pantalla: sólo se vieron capturas fijas.

## Auditoría de sonido · 16 de octubre de 2026

Producción actual: 203 MP3 locales para 11 personajes, generados por Higgsfield
CLI con el motor ElevenLabs. La integridad de los 203 archivos fue comprobada;
la aprobación auditiva de las voces sigue pendiente.

Alcance: recorrido infantil de los dos mundos, sus ocho módulos, selección de
compañero, mapa, pistas, cierre, cuaderno y propuesta para casa. Es una auditoría
funcional del audio, no una certificación de accesibilidad de toda la plataforma.

| Hallazgo | Cambio aplicado | Verificación / límite |
|---|---|---|
| El apagado heredado anulaba el nuevo valor por defecto. | La migración `vozVersion:1` enciende la voz una vez. Las elecciones posteriores se conservan. | Pruebas de carga sin datos, datos antiguos y silencio elegido en la nueva versión; recarga en Chrome. |
| Había orientación oral en las actividades, pero faltaba en los pasos previos. | Guía al comenzar, elegir entrada, compañero, mundo y lugar del mapa. | Los mensajes tienen texto visible y controles de repetición y detención; se comprobó el área táctil de 44 px en la bienvenida a 390 px de ancho. |
| Todos hablaban con la misma síntesis del dispositivo. | Reparto estable por personaje; archivos MP3 generados en Higgsfield, motor ElevenLabs, servidos localmente. | Voces de trabajo: falta validación auditiva del acento regional y los nombres guaraníes. El catálogo conserva voz, texto y trabajo de origen. |
| Los festejos eran principalmente visuales. | El compañero elegido interviene tras el mensaje de logro y al terminar la aventura. | La cola reproduce una intervención por vez. Cambiar de pantalla o silenciar cancela lo pendiente. |
| Repetir la consigna leía la última devolución. | La consigna original se conserva aparte del último mensaje. | El pie repite la consigna; “Repetir voz” repite el último mensaje, y tocar al guía vuelve a ofrecer la pista. |
| El saludo del compañero podía quedar cortado por la navegación. | Se reproduce al entrar a la siguiente pantalla, antes de su orientación. | No depende de que el audio dure lo mismo que la animación. |
| Las voces podían seguir tras salir del contexto. | Detención al navegar, cerrar ventanas, ocultar la pestaña o apagar voz. | Pruebas de cola e invalidación de callbacks antiguos. No se reinicia sonido al volver a la pestaña. |
| Los fallos del sintetizador se ocultaban. | Respaldo en español y aviso visual si el audio no se puede reproducir. | La interfaz mantiene el texto aunque no haya soporte de síntesis. Los audios producidos son la primera opción. |
| El volumen dependía de cada voz. | Exportación mono de 44,1 kHz/128 kbps; normalización en dos pasadas a −18 LUFS, pico objetivo −1,5 dBTP. | Verificación de integridad por FFprobe. Falta escuchar en auriculares, parlantes y dispositivos móviles. |

### Qué queda por validar

1. **Escucha editorial y pedagógica:** aprobar timbres, acento correntino/rioplatense,
   pronunciación de Kapi, Tatarendy, Yrupe, Mbyja, Yvytu, Yvy y Ñasaindy, pausas y
   energía de los festejos. Las voces elegidas son propuestas revisables. La voz Cody falló en la
   producción y se reemplazó por Archie para Yvytu; los trabajos anteriores
   quedan registrados en el catálogo.
2. **Dispositivos y ayudas técnicas:** probar Android/Chrome, iPhone/iPad/Safari y
   lectores de pantalla (NVDA y VoiceOver). La voz del juego se puede silenciar
   para usar el lector sin dos narraciones simultáneas. No se hizo esa prueba aún.
3. **Acceso a los ejercicios sin visión:** escuchar consignas no reemplaza una
   alternativa pedagógica a contar puntos, comparar colecciones, ubicar elementos
   o arrastrarlos. Revisar nombres accesibles, navegación de opciones, destinos y
   descripción de estado junto a contenidos; no dar respuestas por accidente.
4. **Lectura previa a responder en pantallas táctiles:** sumar una forma de
   escuchar cada opción sin seleccionarla; requiere acordar el patrón de
   interacción con el equipo. Actualmente las devoluciones se oyen al responder.
5. **Identidad y contenido:** confirmar la convivencia de Arandu como anfitrión
   del lugar y Tatarendy como guía de “Los frutos del monte”, y preparar guiones
   definitivos antes de cerrar la producción sonora.
6. **Alcance de la producción:** el catálogo cubre los textos estáticos inventariados.
   Un texto nuevo o una combinación no inventariada usa la voz del dispositivo;
   debe pasar por catalogación y producción para tener la misma identidad.

La preferencia puede estar encendida antes de que el navegador permita reproducir
sonido: el inicio real espera una interacción. Si el navegador bloquea un audio,
“Repetir voz” vuelve a intentarlo sin perder la preferencia ni el texto. No se
promete reproducción automática antes del primer gesto del usuario.

Referencias: [W3C · control de audio](https://www.w3.org/WAI/WCAG21/Understanding/audio-control),
[MDN · voces disponibles](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices),
[Higgsfield · texto a voz](https://higgsfield.ai/text-to-speech).

### Mantener las voces

- `node herramientas/catalogar_voces.js`: actualiza el inventario desde los datos
  y conserva los trabajos ya generados.
- `python3 herramientas/generar_voces.py`: produce los pendientes con Higgsfield
  CLI; reanuda por ID sin regenerar los trabajos que ya tienen uno.
- `node herramientas/probar_sonido.js`: verifica cola, silencio, interrupciones,
  respaldo, subtítulos, repetición y migración de preferencias sin consumir créditos.
- `node herramientas/probar_vistas.js`: verifica las vistas y los recursos.
- `arte/voces/reparto.json`: voces propuestas por personaje.
- `arte/voces/catalogo.json`: textos, procedencia y estado de revisión.
- `arte/voces/audios.js`: índice local que usa el reproductor; no contiene credenciales.

La sala de escucha del equipo está en `herramientas/escucha-voces.html`. Se reconstruye
y verifica con `python3 herramientas/revisar_voces.py`; no reproduce audio al abrirla.

## 2.º M03 · pulido del rearmado (17/12/2026, item 207)

Lámina de antes y después: `herramientas/rediseno-2026-12-16/pulido-2g-m03/index.html` (se arma con `armar_lamina.js`).

- **Escenario C, «Sol del palmar»** (decisión de Isaac): `data-paisaje="C"` en el juego. `js/escenario-camalotal.js` es el mismo archivo de 2.º M1 (commit `a39dba5`): sólo cambia el valor de C en tres llamadas a `color()` (paleta: `tinta`, `osc`, `foll`, `verde`, `lima`; `borde()`: `luzP` y `sombra`; `ribera()`: el degradé del agua). A, B y neutro no cambian.
- **Parado**: el estero se pinta con el lienzo vertical, de arriba al pie, y la escena se amplía con `zoom` sobre el foco de cada pantalla (`CAM` y `camara()` en el juego). Las piezas conservan sus coordenadas de 1280 × 560; lo que no se mueve se acerca al foco con `--dx`.
- **Enredadera** en guías que cuelgan de una rama (dos planos, huecos); **decisiones en la escena**: carteles atados a la enredadera y tablitas en escaleras de liana.
- **Aprobado por Isaac (18/12)**: `recursos-2g-m03/img/yvy-espaldas.webp` y `tata-vuelo.webp` (`pulido-2g-m03/elenco.js`).
- La precarga no creció (3,08 MB): salió del juego la tabla `IDS_VOZ`, que se borraba al cargar, y de `LOCUCION` quedaron sólo las frases que se pronuncian distinto de como se escriben.
- **Segunda pasada (18/12)**, sobre las debilidades anotadas en el informe del pulido:
  - *Enredadera*: las guías son lianas finas que ondulan y el cuerpo lo hacen las hojas (`guiaSVG`); ya no hay columnas verdes gruesas.
  - *Parado, quién entra en el cuadro*: `CAM` y los `--dx` por pantalla dejan a la vista a Kapi e Yvy en P1-03, a Tatarendy y Kapi en P3-06, a los tres en el arroyo (P4-01 a P4-05, con las luciérnagas enteras) y a Yvy en el ombú. En las sombras (P2-01 y P2-02) no entran al lado de las seis formas: Kapi e Yvy miran desde la orilla de adelante (`--dy`, nuevo: corre una pieza hacia abajo).
  - *Parado, lectura*: el versito de P3-02 pasa de 39 a 50 px y ESCUCHAR queda dentro del cartel sin tapar palabras; las dos respuestas crecen 22 %; las opciones de A5, de 44 a 50 px.
  - *Tabletas paradas*: `camara()` no baja el aumento de 1,5 mientras queden 650 px para botones y consignas (antes 1,09 en 768 × 1024). El cartel «¡Es la mona carayá!» no sube más allá de las huellas.
  - *Celular bajo (360 × 640)*: el título de la portada no pisa las huellas y LISTO no pisa la última opción de A5.
  - *Peso*: se borraron las 59 imágenes del prototipo docente que ya nadie usaba (`recursos-2g-m03/img/`) y 10 KB de CSS de piezas que ya no existen; el código propio volvió a entrar en el presupuesto (0,43 MB).
- **Pulido 2 (18/12)**, sobre 5e2f904. Lámina: `herramientas/rediseno-2026-12-16/pulido2-2g-m03/index.html` (`armar_lamina.js`; las mediciones salen de `revisar.js`, que avisa textos de menos de 16 px de pantalla y personajes cortados por el borde).
  - *Tabletas paradas*: `camara()` tiene una rama propia para las pantallas de 2/3 o más anchas: los carteles van sobre el cielo de la escena (debajo de los botones) y el aumento llega a lo que deja el alto (1,95 en 768 × 1024 y 2,05 en 820 × 1180 en la portada; antes 1,5 fijo).
  - *A2 parado*: 1,5 → 1,8. Los seis escondites se juntan en dos filas de profundidad con `--dx` (clase `a2s`); P2-03 usa el mismo encuadre y el yacaré sale donde se asomaba. *A5 parado*: 1,2 → 1,7 (el aumento baja solo si el elenco deja de verse entre las dos listas, como en 360 × 640).
  - *Textos*: `--u` es un píxel de pantalla y `--m` el mínimo de 16 px en el lienzo; con ellos suben los rótulos de las listas, las palabras del tronco (de a dos, apiladas debajo de sus luciérnagas), los nombres de «¿Quién soy?» (las tres respuestas a lo ancho), los carteles de las claves y los rótulos de los botones. En el celular bajo (360 × 640) el texto corrido queda en 14 px, las opciones de A5 en 13 y los nombres de «¿Quién soy?» en 9.
  - *Tableta acostada (1024 × 768)*: `--mh` (16 px de pantalla en el lienzo acostado) sube los rótulos de los botones, las palabras de las luciérnagas y los carteles de las frutas, que quedaban en 11–14 px; en 1366 no cambian.
  - *Palmeras*: `pintarCamalotal` acepta un sexto argumento optativo, `opciones.palmeras` (lista de `[posición, alto, escala]`, solo paisaje C). 2.º M3 lo usa acostado con una palmera baja por borde; sin él, el lienzo pinta las cuatro de siempre (1.º M3 no cambia). Los colores de C no se tocaron.
  - *Peso*: se podaron 8 KB de CSS de piezas que ya no existen; el código propio y la precarga quedan por debajo de 5e2f904.

## Rediseño integrado y versión de doble clic (18/12/2026, item 207)

Isaac aprobó el rediseño entero: los seis juegos de 1.º y 2.º en Sol del palmar, los redibujos de 1.º M1, Yvy, la garza y la
Tatarendy del kit. Se unieron las ramas `rearmado-1g-m03-207` (kit, escenarios, uniones y 1.º M1–M3), `rearmado-2g-m01-207`,
`rearmado-2g-m02-207` y `rearmado-2g-m03-207`; ya no quedan marcas de «provisorio» del rediseño en el código.

- **`pintarCamalotal(marco, vertical, orilla, direccion, costa, ajustes)`**: una sola firma; `ajustes` es un único objeto
  optativo con `ancho`, `alto`, `horizonte`, `pie`, `nitidez`, `despejado`, `islas`, `soloAgua` (con la costa alta no dibuja
  camalotes sobre el pasto: lo piden los tres de 1.º) y `palmeras` (lista que reemplaza las palmeras de apoyo de C; `[]` = ninguna).
  Sin una clave, el dibujo de siempre. 2.º M2 (`js/ibapoy.js`) pasa ahora su horizonte como `ajustes.horizonte`.
- **Paridad**: `herramientas/rediseno-2026-12-16/integracion-207/paridad.js` y `comparar.py` capturan las 202 pantallas de los
  seis juegos (390 × 844 y 1366 × 768) en cada rama y en la integración: los 202 lienzos del escenario dan la misma huella
  exacta; las diferencias de píxeles son del avance de diálogos y animaciones, del mismo tamaño que entre dos corridas del mismo
  código (`resultado.txt`).
- **Versión de doble clic**: `python3 herramientas/armar_doble_clic.py <carpeta fuera del repo>` arma `index.html` (una
  tarjeta por juego; el juego se abre debajo de una barra con «Volver a los juegos») y `juegos/` (copia de lo que usan los
  seis). Los juegos ya funcionan con file:// (voces por elemento de audio, sin service worker ni JSON); lo único en línea son
  las poses de Kapi que 2.º M1 usa como máscara del barro (CSS mask pide CORS). `node herramientas/probar_doble_clic.js
  <carpeta>` la prueba con file:// en Chrome: juega el primer momento de cada juego con las voces y vuelve al índice.
