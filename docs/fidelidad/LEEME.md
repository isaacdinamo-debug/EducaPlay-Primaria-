# Registro de fidelidad con los módulos de los docentes

Línea de base para saber, sin repetir la comparación entera, cuánto se parece cada juego nuestro al que entregaron los docentes. Sale de la comparación del 19/12/2026 (lámina en `comparacion-docentes-2026-12-19/index.html`, fuera del repo, en la carpeta del proyecto).

## Qué hay acá

| Módulo | Juego | Archivo de los docentes | Estructura fiel | Narrativa fiel | Vueltos | Pendientes | Aceptadas |
|---|---|---|---|---|---|---|---|
| [1G-M01](1G-M01.md) | Tesoros en el Iberá | 2026-12-14 18:40 | 100 % (17 de 17) | 100 % (17 de 17) | 1 | 0 | 11 |
| [1G-M02](1G-M02.md) | Una pista, una aventura | 2026-12-14 17:58 | 100 % (19 de 19) | 100 % (19 de 19) | 5 | 0 | 15 |
| [1G-M03](1G-M03.md) | En el camalotal | 2026-12-11 21:38 (dentro de la entrega del 14/12) | 100 % (10 de 10) | 80 % (8 de 10) | 2 | 0 | 14 |
| [2G-M01](2G-M01.md) | ¡Cuidado con el tronco que respira! | 2026-12-14 18:11 | 100 % (16 de 16) | 88 % (14 de 16) | 2 | 2 | 13 |
| [2G-M02](2G-M02.md) | Misión en las alturas | 2026-12-14 18:18 | 93 % (14 de 15) | 100 % (15 de 15) | 4 | 1 | 14 |
| [2G-M03](2G-M03.md) | Adiviná, adivinador | 2026-12-14 18:35 | 100 % (25 de 25) | 96 % (24 de 25) | 2 | 0 | 23 |

- Versión de los docentes: entrega del 14/12/2026, en `02_DOCENTES_Y_MINISTERIO/prototipos_de_los_docentes/2026-12-14_version_vigente/` (la ruta completa de cada archivo está en su registro).
- Nuestra versión registrada: commit `f08701b` de main local. La comparación completa se ejecutó sobre `66a9441`; después, el 19/12/2026, Isaac decidió volver a lo de los docentes (item 253) y cada cambio se revisó contra este registro, ejecutando la pantalla.
- Entre los seis juegos: 99 % fiel en estructura (101 de 102 pantallas) y 95 % en narrativa (97 de 102), contando la frase de SONIDO que volvió el 20/12 (item 244). Antes de la vuelta: 95 % (97 de 102) y 88 % (90 de 102).
- El conteo es uno solo para los seis módulos: toda pantalla nombrada por un cambio de tipo c deja de ser fiel, y las diferencias de tipo b no bajan el porcentaje. Los cambios de tipo c que cruzaban todas las pantallas (la barra de botones de 1G-M02) no estaban en la cuenta por pantalla; ya se revirtieron.

Por cada módulo hay dos archivos: `<MODULO>.json`, el registro que se compara, y `<MODULO>.md`, lo mismo para leer.

## Qué lleva cada registro

- `docente`: versión, ruta y fecha del archivo de los docentes del que sale.
- `nuestro`: commit registrado y lista de archivos nuestros que arman ese juego (el módulo, los motores comunes que carga y su carpeta de recursos).
- `orden_pantallas`, `reglas_generales` y `pantallas`: por pantalla, la mecánica, las rondas y los ítems, qué pasa al acertar y al errar, las pistas, la salida y los textos clave **de los docentes**. `fiel_estructura` y `fiel_narrativa` dicen si lo nuestro coincide.
- `final`: cómo cierra el juego.
- `vueltos_a_docentes`: los cambios que ya se revirtieron, con lo que se hizo y el commit.
- `pendientes_de_decision`: los cambios de estructura o narrativa (tipo c) y las cosas perdidas que siguen sin decidir, con lo que dice el docente, lo que dice lo nuestro, el motivo, cómo volver (archivos, textos y si hay que regrabar voces) y la nota para Isaac.
- `diferencias_aceptadas`: agregados técnicos o de usabilidad (tipo b), estética (tipo a) y los cambios de tipo c que Isaac decidió dejar, con su motivo.
- `fidelidad`: la cuenta. La unidad es la pantalla del juego de los docentes: es fiel en estructura si conserva lugar en el orden, mecánica, rondas e ítems, acierto, error, pistas y salida; es fiel en narrativa si dice y muestra los mismos textos, palabra por palabra. Los agregados de tipo b y la estética no bajan el porcentaje.

## Vuelta a lo de los docentes (19/12/2026, item 253)

Isaac decidió volver a lo de los docentes en los cambios de estructura o narrativa y en lo perdido, salvo lo que sale de sus reglas. Quedan como diferencias aceptadas sólo:

- **Camalote en lugar de irupé** (1G-M03-c1). «Su hoja» se resolvió ajustando el dibujo, no el texto: las ranitas están sobre una hoja de camalote.
- **Kapi nunca triste** (2G-M03-c2): el susto de P2-03 queda como sorpresa.
- **Voces siempre enteras** (2G-M01-b1, 2G-M02-b1, 2G-M03-b3): un toque no corta la frase que suena. Las voces son siempre las de Isaac (2G-M03-b8).
- **La estética**, que es de Isaac y sale del kit (las de tipo a).
- Los agregados técnicos o de usabilidad (tipo b) que ya estaban aceptados. El ADELANTAR común sigue en cinco juegos; 1.º M2 volvió al de los docentes.

Lo que sigue pendiente está listado para Isaac en cada módulo, con el motivo por el que no se tocó: las tarjetas de Tatarendy de 2.º M1 (piden cuatro voces nuevas), «el mono carayá» como dato interno (2.º M1) y la ventanita de Kapi (2.º M2).

El 20/12/2026 (item 244) Isaac decidió sumar el botón SONIDO a la barra vertical de 2.º M1 y M2: la frase «Con SONIDO, apagás o prendés la música.» se dice otra vez siempre (2G-M01-c2 y 2G-M02-c4, ya en «vueltos»). En el mapa del sitio, la tarjeta de 1.º M3 muestra el nombre del lugar («La laguna», el que trae la entrega de los docentes) arriba del título del módulo («En el camalotal»); el título y su frase grabada no cambian.

Aparte, de estética: en 1.º M1 Isaac eligió lo de los docentes para el árbol del nido (un ceibo de flores rojas) y el registro ya lo dice así; en el juego el nido sigue sobre un árbol del kit sin flores rojas, que es dibujo y no se tocó en esta tanda.

## Loop de diseño de Isaac, vuelta 1 (21/12/2026)

Pulido dentro de la estética aprobada, por grupos de hallazgos (`loop-diseno-2026-12-20/vuelta-1/hallazgos.json`, fuera del repo). No cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual. Cada grupo está anotado como diferencia de estética (tipo a) en su módulo.

- **Motor común** (los seis módulos): la franja de subtítulos de 2.º se envuelve al ancho real y se pagina, el lugar de ADELANTAR, el «?» de AYUDA, el resalte de los botones, el marco (16:9 y celular acostado), el fundido entre pantallas y la portada (un solo tratamiento de título y un solo tamaño de COMENZAR).
- **1.º M1** (1G-M01-a11): la misma barra de botones que los otros cinco juegos, REINICIAR y VOLVER AL MAPA en su lugar al final, subtítulo envuelto con el celular parado, pichones que no se enciman y 46 px de toque en frutos, pichones y parlante.
- **1.º M2** (1G-M02-a18): REINICIAR encima de AYUDA con la pantalla acostada, tarjetas debajo de la consigna, la vista desde arriba con el suelo de estero del kit, la silueta de la palmera con contorno punteado, la palmera del mapa fuera de CONTINUAR, carteles con letras crema y la boca de Kapi en el cierre.
- **1.º M3** (1G-M03-a14): con el celular parado el encuadre se acerca (la laguna se agranda y baja a una fila debajo de Itá), con el celular acostado el paisaje llega a los bordes, lo que se toca responde en 46 px, la hoja de pausa se lee a 16 px, Tatarendy se ve mientras habla en los cuadros y los títulos y el resalte dejan el rojo.
- **2.º M1** (2G-M01-a12): tamaños y lugares de tarjetas, casilleros, carteles y botones en P2-02, P4-01, P4-02, los parlantes de P3-01 y el final. Lo único que toca un texto dibujado: en la miniatura de la tarjeta del aviso, las letras de «¡ALERTA EN EL ESTERO!» (de 5 a 7 px) se cambiaron por un signo y renglones dibujados; el papel grande de P1-03 lo sigue diciendo.
- **2.º M2** (2G-M02-a12): casilleros y ranuras de 46 px, COMENZAR al pie en P5-01 con el celular parado, el cierre sin botones encima de los personajes y las tarjetas de P3-02 con más alto.
- **2.º M3** (2G-M03-a21): palabras del tronco en dos filas con el celular acostado, luciérnagas y carteles que no se tapan, la consigna de P3-02 abajo desde el principio y 46 px de toque en versos y formas.
- **Peso y pendientes comunes** (una diferencia por módulo, titulada «Peso y pendientes comunes del loop de diseño»): 1.º M1 baja de 4,21 a 3,96 MB sin red; la botonera mide 46 px con el celular acostado en 1.º M2 y en los tres de 2.º; la barra de avance de 1.º M3 usa miniaturas; en 2.º M2 las tiras de habla se piden después de la portada; y en los tableros de 1.º M1 la palmera lejana entra entera en el cielo.

**La invitación de la portada volvió a lo de los docentes.** El grupo motor común había sumado un texto a la franja de la portada de 2.º M1, M2 y M3 (la frase que dice AYUDA ahí, «Tocá COMENZAR para empezar la aventura.», y con avance guardado la de CONTINUAR). Por regla de Isaac (todo texto narrativo que agregamos nosotros vuelve a lo de los docentes) se quitó el mismo 21/12: la franja queda vacía hasta que suena AYUDA o VOZ, como en la entrega. Está en «vueltos» de los tres módulos (2G-M01-b11, 2G-M02-b11 y 2G-M03-b20).

El 21/12/2026 Isaac aprobó propuestas de la vuelta 1 para 1.º M2: el suelo de la vista desde arriba (P1-03), las tres piezas del lugar de P3-02 y la isla de la palmera se pintaron con el trazo del kit (Higgsfield; P02 y P03). Es estética (diferencia 1G-M02-a19, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual. La propuesta P01 (apertura con luz de atardecer) se probó y se volvió atrás el mismo día: Isaac decidió que manda el texto de los docentes, el narrador dice «Una mañana, Kapi sale a pasear…» y la apertura sigue con luz de mañana.

El 21/12/2026 (item 261) Isaac aprobó las propuestas P01 y P06 de la vuelta 1, con una regla para P01: la luz no puede contradecir el texto ni la voz de los docentes. En 1.º M1 el relato dice «Es una mañana en los Esteros del Iberá», así que su apertura queda con la luz de mañana (no se tocó). En 1.º M3 el relato de la orilla no nombra la hora del día (más adelante mamá pata habla de «la hora de su merienda»), así que la apertura pasa a la luz de atardecer de «Sol del palmar», con los mismos dibujos, planos, tiempos, textos y voces. En los cuadros de 1.º M3 Tatarendy se ve hablar también con la tablet parada. Es estética (diferencia 1G-M03-a15) y los porcentajes quedan igual.

El 21/12/2026 Isaac aprobó propuestas de la vuelta 1 del loop de diseño y se aplicaron en 2.º M2 y 2.º M3 (item 261): la apertura de 2.º M2 pasó a la luz de atardecer de «Sol del palmar» (2G-M02-a13; por la regla de Isaac para P01 se revisaron su relato y sus voces: ninguna frase nombra la hora del día, así que queda en atardecer); en 2.º M3 el árbol de la mona carayá es un timbó, como en el registro de los docentes: el timbó pintado del kit, el de la apertura de 1.º M2 (2G-M03-a22; un primer paso usó el ibapoy de 2.º M2 y Isaac decidió que manda el registro), el ombú de Mbyja se redibujó con el trazo del kit y su noche tiene más luz de luna (2G-M03-a23), y con el celular acostado VOZ y AYUDA van en la misma fila, con el cartel de la adivinanza más angosto y su letra a 16 px o más (2G-M03-a24). Es estética (tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 21/12/2026 (loop de diseño, vuelta 2, 2.º M2) se pulió 2.º M2: en computadora la franja de cielo de arriba ya no queda crema al terminar los desafíos 1 y 2 ni marca una costura en la pista de la manito; con el celular parado la apertura muestra sólo al que habla en los planos de Kapi y de Yvytu; los higos de la viñeta 3 no quedan debajo de la tilde; el higo de energía de P2-02 cuelga de la rama, y en el cierre acostado Yvytu no toca los nombres de los botones y la lluvia de higos cae detrás de los personajes. Es estética (diferencia 2G-M02-a15, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

## Método

### Si cambia algo nuestro

1. Ver qué cambió desde el commit registrado, sólo en los archivos del módulo:

   ```
   git diff <commit registrado> -- <archivos de nuestro.archivos>
   ```

2. Si el diff no toca nada, el registro sigue valiendo: sólo se actualiza `nuestro.commit`.
3. Si toca algo, comparar **sólo eso** contra la pantalla que corresponde del registro (no contra el juego entero de los docentes): mecánica, rondas e ítems, acierto, error, pistas, salida y textos clave.
4. Anotar el resultado: si acerca lo nuestro a los docentes, sacar el pendiente y poner la pantalla en `fiel`; si lo aleja en estructura o narrativa, sumar un pendiente de tipo c con motivo y cómo volver; si es técnico o estético, sumarlo a las aceptadas con su motivo.
5. Lo que salga de mirar comportamiento (qué se dice, qué botones hay, qué pasa al tocar) se verifica ejecutando la pantalla, no sólo leyendo el código.
6. Actualizar `nuestro.commit`, la cuenta de `fidelidad`, el `.md` y la tabla de este LEEME.

Un cambio en un motor común (`js/motor-juego*.js`, `js/voz-comun.js`, `js/adelantar.js`) toca a todos los módulos que lo cargan: revisar la lista `nuestro.archivos` de cada uno.

### Si llega una versión nueva de los docentes

1. No se compara contra nuestro juego: se compara **contra el registro**. Pantalla por pantalla, ver si la versión nueva cambia el orden, la mecánica, las rondas e ítems, el acierto, el error, las pistas, la salida o los textos clave que el registro tiene anotados.
2. Lo que no cambió no se toca. Lo que cambió se actualiza en el registro (con la versión, ruta y fecha nuevas en `docente`) y esa pantalla pasa a revisarse contra lo nuestro.
3. Revisar los pendientes: un cambio de los docentes puede cerrar un pendiente (si ellos adoptaron lo nuestro) o abrir uno nuevo.
4. Actualizar la cuenta, el `.md` y este LEEME.

### Reglas

- Los textos se anotan literales, entre comillas angulares.
- Todo cambio de tipo c entra como pendiente de decisión. Pasa a aceptada sólo cuando Isaac lo decide, y se anota quién y cuándo en el motivo. Si se revierte, pasa a `vueltos_a_docentes` con lo que se hizo y el commit.
- Cuando no hay motivo en el historial ni en los documentos, se escribe «sin motivo registrado».
- La estética es nuestra: se anota resumida y no entra en la cuenta.

## La ficha v1 del armador para docentes

Desde el item 250 (19/12/2026) hay un formato de ficha para que los docentes manden la estructura sin estética: [`armador/FICHA_V1.md`](../../armador/FICHA_V1.md), con su esquema y un ejemplo por mecánica. Usa los mismos campos que este registro (pantallas y su orden, mecánica, rondas e ítems, acierto, error, pistas, salida, textos y final), y cada frase va con `quien` y `texto`, igual que `textos_clave`. Si acá cambia el nombre de un campo, hay que cambiarlo también en `armador/ficha-v1.schema.json` y en la tabla de `armador/FICHA_V1.md`.
