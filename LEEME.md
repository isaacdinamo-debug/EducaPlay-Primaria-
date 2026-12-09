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

Las herramientas de corte necesitan Python con Pillow, NumPy y SciPy.
`node herramientas/probar_vistas.js` renderiza las 72 pantallas y avisa si falta una imagen o queda un emoji.

### Tanda 1 de Higgsfield (integrada el 01/12/2026)

El juego del módulo 1 usa el estero dibujado en la línea de los personajes (`modulos/recursos-1g-m01/img/fondo-dia-*`, `fondo-ocaso-*`, en AVIF con WebP de respaldo, como fondo CSS: sólo se baja el encuadre que se ve; desde el 02/12/2026 el suelo es pastizal de estero y no arena, variante B de `herramientas/fondo-ibera/PROPUESTAS.html`, también en el banner de la guía 1g-01), la rama, el árbol de los nidos, la palmera, la cría «pide» y las poses de Kapi «¡uy!» y «¡dale, otra vez!» (también en `arte/kapi/` para Habitar). Yvy y Ñasaindy de Habitar son los del sitio. Los animales siempre están apoyados (rama, nido o suelo), también al girar el aparato. Antes y después, peso y pruebas: `herramientas/relevamiento-higgsfield/TANDA1_INTEGRADA.html`.

### Tanda 2 de Higgsfield (integrada el 01/12/2026)

En el juego del módulo 1: los 4 escondites de una misma lámina (`esc-*`), los botones semilla dibujados (sprite en línea al principio del `<body>`, 4,4 KB, con la huella de carpincho de las huellas de avance), Kapi «¡uy!» que busca el mapa en el piso en P1-01 (tira `kapi-busca`), la hoja de papel de los repasos de P4 (`hoja-repaso`, como `border-image` para que no se deforme parado), el pedacito de mapa y la medalla con la cría en su nido. En el sitio: el mapa plano de 1.º (`arte/mapa-kapi.avif` + `.webp`, nodos en el centro de cada claro), el banner del módulo en la guía docente y el visor (`arte/guias/1g01-banner`) y, en Habitar, el árbol de la escalera, la laguna, camalotes, piedras y flores de «La señal secreta» y los tres trucos dibujados. Todo en AVIF con WebP de respaldo. Antes y después, peso y pruebas: `herramientas/relevamiento-higgsfield/TANDA2_INTEGRADA.html`.

## Tipografía · 02/12/2026

Isaac eligió la dirección **D · «Cuaderno de Tatarendy»** de `herramientas/tipografia/PROPUESTAS.html`.

- **Letra**: Playpen Sans (letra de mano escolar, SIL OFL), en `fuentes/playpen-sans-500.woff2` y `-700.woff2` (subconjunto del español, 25 KB cada una; `herramientas/tipografia/armar_fuentes.py`). El sitio y el juego usan los mismos archivos, así se bajan una sola vez y entran en la precarga para jugar sin internet.
- **Sitio**: títulos, botones, nombres del mapa y la barra en Playpen Sans (`--fuente-titulo` en `estilos.css`); el texto corrido sigue en Nunito.
- **Juego del módulo 1**: la consigna es una hoja de cuaderno con margen rojo y cinta, en Playpen; la palabra clave (cada, tantos, iguales, grupo, número) va encerrada en un círculo rojo, como lo haría la maestra; el parlante va pegado a la consigna y la vuelve a decir; títulos en rojo ceibo con subrayado ondulado; nombres de los botones en etiquetas de papel. Los números siguen en Andika Edu (la grafía escolar acordada). Va en el bloque «Tipografía elegida por Isaac» del HTML del juego (`<html data-tipo="D">`).
- **Materiales docentes**: las tarjetas para imprimir (`materiales/tarjetas-tesoros-en-el-ibera.html` y su PDF, regenerado) tienen los títulos en Playpen y los números grandes en Andika Edu; la guía docente toma la letra del sitio.
- **Lugar en pantalla**: con Playpen (más ancha) se reacomodaron los nombres de los botones, la consigna (en vertical empieza debajo de la botonera; acostado y bajo, un poco más chica y nunca debajo de PAUSAR y SONIDO), la mesa de tarjetas de la actividad 3 y la rama con el nido de la actividad 1 en vertical. `herramientas/auditoria-m1/fase-b/probar_fase_b.js` da 0 superposiciones en 390×844, 844×390, 768×1024, 1024×768, 1366×768, 375×667 y 360×640.

## Animación

- `arte/esteros.mp4`: la bienvenida en bucle (Seedance 2.5).
- `arte/companeros-video/`: los seis compañeros de 2.° (Yrupe, Mbyja, Yvytu, Tatarendy, Yvy, Ñasaindy) y los personajes de 1.° del universo (Itá, Arandu, Yvoty, Jasy), en tres gestos cada uno: 30 clips. Los de 1.° viven en su lugar del mapa y saludan cuando se lo toca; Itá acompaña «Entre los esteros». Se generan con `herramientas/generar_clips.py` se empaquetan con `herramientas/empaquetar_clips.sh` (que ancla el principio y el final de cada clip al dibujo base (`arte/originales/v3/base-*.png`) para que el bucle y el cambio de gesto no salten) y se les quita el fondo con `herramientas/clips_sin_fondo.py`. La página usa sólo los `.webm` sin fondo; los `.mp4` intermedios no se guardan.
- `arte/botones/` y `arte/secciones/`: botonera ilustrada e ilustración de cada sección de Proyectar y Acompañar.
- El resto del movimiento está en `estilos.css`, en la sección «Vida». Con "reducir movimiento" activado en el dispositivo, todo queda quieto.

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
- **Juegos:** `modulos/G1-M02-una-pista-una-aventura.html`, `2G-M01-cuidado-con-el-tronco-que-respira.html` y `2G-M02-mision-en-las-alturas.html`,
  con sus imágenes y voces en `modulos/recursos-1g-m02/`, `recursos-2g-m01/` y `recursos-2g-m02/` (venían embebidas: 10-14 MB → ~280 KB cada HTML).
  Los cuatro juegos llevan el subtítulo en la franja de abajo (corrección de los docentes al 1G-M01: reemplaza los subtítulos apagados en modo chico).
- **Datos del sitio:** `js/modulo-1g-m02.js`, `modulo-2g-m01.js`, `modulo-2g-m02.js` (guía docente, Mapa de Verbos, Estar cerca); materiales en `materiales/`.
- **Nombres (decisión de Isaac, 9/12):** en todo el sitio Tatarendy es «la guacamaya roja» y Ñasaindy «la jabirú» (los identificadores internos siguen `guacamayo` y `yabiru`).
- **Sin internet:** una lista de precarga por módulo (`modulos/recursos-*/precarga.json`, `herramientas/generar_precarga.py`).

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
