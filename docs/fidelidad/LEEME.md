# Registro de fidelidad con los módulos de los docentes

Línea de base para saber, sin repetir la comparación entera, cuánto se parece cada juego nuestro al que entregaron los docentes. Sale de la comparación del 19/12/2026 (lámina en `comparacion-docentes-2026-12-19/index.html`, fuera del repo, en la carpeta del proyecto).

## Qué hay acá

| Módulo | Juego | Archivo de los docentes | Estructura fiel | Narrativa fiel | Vueltos | Pendientes | Aceptadas |
|---|---|---|---|---|---|---|---|
| [1G-M01](1G-M01.md) | Tesoros en el Iberá | 2026-12-14 18:40 | 100 % (17 de 17) | 100 % (17 de 17) | 1 | 0 | 19 |
| [1G-M02](1G-M02.md) | Una pista, una aventura | 2026-12-14 17:58 | 100 % (19 de 19) | 100 % (19 de 19) | 5 | 0 | 23 |
| [1G-M03](1G-M03.md) | En el camalotal | 2026-12-11 21:38 (dentro de la entrega del 14/12) | 100 % (10 de 10) | 80 % (8 de 10) | 2 | 0 | 23 |
| [2G-M01](2G-M01.md) | ¡Cuidado con el tronco que respira! | 2026-12-14 18:11 | 100 % (16 de 16) | 88 % (14 de 16) | 2 | 2 | 17 |
| [2G-M02](2G-M02.md) | Misión en las alturas | 2026-12-14 18:18 | 93 % (14 de 15) | 100 % (15 de 15) | 4 | 1 | 22 |
| [2G-M03](2G-M03.md) | Adiviná, adivinador | 2026-12-14 18:35 | 100 % (25 de 25) | 96 % (24 de 25) | 2 | 0 | 35 |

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

El 21/12/2026 (loop de diseño, vuelta 3, 2.º M2) se pulió 2.º M2 en las tres vistas: el papel del contrapicado de la apertura queda en el cielo libre, el panel «Dieces», el papelito, el higo e Yvytu de P1-01 no se pegan a nada, los alguaciles vuelan sobre cielo o agua, las viñetas y Tatarendy de P3-02 quedan libres de los botones con el celular acostado, los parlantes de las tarjetas se ven enteros con el celular parado, Yvytu y Kapi no se enciman en el cierre y la hoja de pausa no encima sus rótulos en el celular. Los números usan un recorte de la misma Andika y hasta el primer botón bajan 243 KB (antes 258). Es estética (diferencia 2G-M02-a16, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 21/12/2026 (loop de diseño, vuelta 2, 2.º M3) se pulió 2.º M3: el sendero entre las pajas es pasto pisado (se leía como arena), Morotí come sin hundirse bajo la franja, ESCUCHAR DE NUEVO ya no tapa el timbó, a Yvy ni a Tatarendy, Tatarendy está posada en su tronco en P5-02 y, con el celular parado, la rama de la enredadera nace de un tronco a la vista. Hasta el primer botón bajan 234 KB (antes 319). Es estética (diferencia 2G-M03-a26, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 21/12/2026 (loop de diseño, vuelta 2, 2.º M1) se pulió 2.º M1: hasta el primer botón se piden 243 KB (antes 396); en la apertura el marco toma los colores de lo que muestra la cámara y los planos de la casa de Yrupe se reencuadran con el celular acostado y parado; los carteles de P4-01, P4-02 y P4-03 y las viñetas de P5-03 se acomodan, y en P5-02 la frase del cartel lleno entra entera con el celular acostado y las frases tienen 46 px de toque con el celular parado. Es estética (diferencia 2G-M01-a14, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 21/12/2026 (loop de diseño, vuelta 2, 1.º M2) se pulió 1.º M2: con el celular parado, el panel de ELEGIR de P1-03 va debajo de la botonera y su CONTINUAR no gira con el mapa; el texto de las tarjetas de la memoria entra en la tarjeta (16,5 px reales con el celular acostado); ELEGIR de P4-02 y P5-02 va en un lugar libre; las copas del palmar de P5-02 y P5-04 llegan al borde; en P5-03 la consigna se va cuando Yvytu llega arriba y las flechas son botones del kit, y en P2-02 y P2-03 Tatarendy levanta vuelo cuando aparece CONTINUAR. Es estética (diferencia 1G-M02-a21, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 21/12/2026 (loop de diseño, vuelta 3, 1.º M2) se pulió 1.º M2: las matas del kit van sin la elipse color arena, con una sombra suave de contacto (copia propia del juego); con el celular parado, en P2-04 Tatarendy vuela por encima de Kapi; en P3-01 se posa sin encimarse con Kapi; con el celular acostado, las tarjetas de P2-03 no tocan la franja, y hasta COMENZAR se piden 244 KB (antes 282). Es estética (diferencia 1G-M02-a22, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 21/12/2026 (loop de diseño, vuelta 3, 2.º M3) se pulió 2.º M3: en la apertura el telón de pajas apoya en el suelo (sombra, base fundida y un borde de pasto) en lugar de terminar en un corte recto; el sendero entre las pajas se funde con el pasto; con el celular parado las orillas del arroyo siguen y se abren hacia abajo, y con el celular acostado VOZ ya no tapa la luna del ombú. Es estética (diferencia 2G-M03-a27, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 21/12/2026 (item 261, vuelta 2 del loop de diseño) se revisó 1.º M3 con ojos nuevos y se arreglaron 23 hallazgos, todos de estética (diferencia 1G-M03-a17, tipo a): una sola letra para los números, textos de 16 px o más y toques de 46 px con el celular parado y acostado, la hoja de las ranitas y los patitos se alejan en vez de desaparecer, y en las tarjetas se mueve el retrato del que habla sólo mientras suena. No cambian textos, voces, mecánica ni el orden de las pantallas; los porcentajes quedan igual.

El 21/12/2026 (loop de diseño, vuelta 3, 2.º M1) se pulió 2.º M1: al final del relato de Kapi (P1-02) la luz de ocaso tiñe el cuadro sin borrarlo, así Kapi se ve mientras termina su frase; el primer plano de Kapi en P1-01 se abre con la pantalla apaisada; en P1-03 el papel grande aparece donde no tapa a Kapi ni a Yrupe; la copa del timbó de Yvytu llega al borde de su tarjeta, y en el fin el papel picado pasa detrás del título y los botones. Es estética (diferencia 2G-M01-a15, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 21/12/2026 (loop de diseño, vuelta 4, 2.º M1) se pulió 2.º M1: en P3-02 los parlantes llaman y rebotan en su lugar, sin salirse de la pantalla con el celular parado; en la tormenta del relato (P1-02), apaisado, la nube entra entera y Kapi queda apoyado sobre el pasto; al final de P1-03, con el celular parado, los rótulos de ESCUCHAR DE NUEVO y CONTINUAR ya no se cruzan. Es estética (diferencia 2G-M01-a16, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 21/12/2026 (loop de diseño, vuelta 2, 1.º M1) se pulió 1.º M1: la apertura sin la rendija de colores ni la franja de arena bajo la otra orilla y con los planos 10 y 11 enteros con el celular parado; las crías de los nidos de P2-01, P2-03 y P5-01 con 46 px de toque cada una sin pisarse, en un nido más hondo en P5-01; la fila de frutos dentro de la boca de la canasta (tocar la pila sigue sacando un fruto; para el teclado, el botón es el de arriba); en P5-01 la primera consigna se quita al llegar la segunda; y en el final, el cartel con las puntas redondas y Tatarendy a escala de Kapi. Es estética (diferencia 1G-M01-a12, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 21/12/2026 (loop de diseño, vuelta 3, 1.º M1) se pulió 1.º M1: el velo entre pantallas cubre toda la ventana y en la apertura es celeste. En P1-02 los pichones están dentro del nido y, con el celular parado, Kapi está más cerca del centro. Los subtítulos y los títulos se cortan en renglones parejos. Mientras se puede ADELANTAR, el LISTO todavía apagado no se muestra (vuelve al terminar el relato). La cámara no corta los pies del que habla. En P2-01 Kapi dice la pregunta sin la pose de pensar. En P3-01 las tarjetas mezcladas no quedan bajo VOZ; en P3-02, P4-04 y P5-02 Tatarendy no toca la tarjeta, el bolsito ni el mapa. En P4-03 las tres formas tienen más aire. En P5-01 los pichones de afuera se acomodan debajo de la serie de números cuando aparece. En la portada y el final, los carteles tienen aire a los costados y el papel picado pasa por detrás. Hasta COMENZAR se bajan menos de 250 KB. Es estética (diferencia 1G-M01-a13, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 21/12/2026 (loop de diseño, vuelta 4, 1.º M1) se pulió 1.º M1: en la apertura, Tatarendy llega volando por el cielo libre (antes entraba tapada por VOZ), Kapi se ve entero en sus primeros planos y de espaldas asoma debajo de los botones, y con el celular parado la orilla se funde con el pasto. En P2-01 y P5-01 Tatarendy espera a que Kapi pase, se posa a su lado y habla recién cuando está posada. En P2-04 CONTINUAR aparece cuando Kapi ya salió. En P3-01 las tarjetas aparecen ordenadas y se desordenan cuando Kapi lo dice. En P3-02, con computadora y celular acostado, Tatarendy está en el pasto con su sombra. La cámara no se mueve mientras hay una consigna, el cartel de la consigna se ajusta a su texto y los botones entran una sola vez. Es estética (diferencia 1G-M01-a14, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 21/12/2026 (loop de diseño, vuelta 4, 2.º M2) se pulió 2.º M2: en la apertura la cabeza de Yvytu ya no queda cortada por la barra de arriba en el plano del higo y, en el salto de la rama alta a la baja, Yvytu baja al ritmo de la cámara sin salir del cuadro; en las viñetas de P3-02 y P3-04 la fila del 8 al 13 entra entera (el borde de abajo la cortaba en los tres tamaños), y en P3-02, con computadora y celular acostado, Tatarendy se apoya en una rama que sale del tronco (antes flotaba delante de la corteza). Es estética (diferencia 2G-M02-a17, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 21/12/2026 (loop de diseño, vuelta 4, 2.º M3) se pulió 2.º M3 con el celular parado: en P5-02 Tatarendy está posada en su tronco (antes flotaba), en P3-06 Yvy ya no se encima con el tronco de Tatarendy, en P5-03 y P5-04 la luna no asoma cortada detrás del cartel y Kapi e Yvy se separan del borde, y en las sombras Yvy no toca el borde. Los comentarios de bloque del HTML quedan reducidos a sus marcas (el texto completo está en git, 5f78d8f) y el código propio baja de 0,46 a 0,44 MB. Es estética (diferencia 2G-M03-a28, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 21/12/2026 (item 261, vuelta 3 del loop de diseño) se revisó 1.º M3 con ojos nuevos en computadora y con el celular parado y acostado, y se arreglaron 7 hallazgos, todos de estética (diferencia 1G-M03-a18, tipo a): Kapi ya no toca el borde en la apertura con el celular parado; al juntar, Tatarendy no se pega a la cabeza de Kapi y los peces no le cruzan el cuerpo a Itá; en las mariposas Tatarendy queda entera y las opciones de los desafíos no tapan el hueco de la respuesta ni las mariposas, y hasta JUGAR se piden 249 KB (antes 300) sin cambio visible. No cambian textos, voces, mecánica ni el orden de las pantallas; los porcentajes quedan igual.

El 21/12/2026 (loop de diseño, vuelta 4, 1.º M2) se pulió 1.º M2: en el plano desde el aire de la apertura Tatarendy vuela más abajo (con el celular acostado se le cortaban las alas contra el borde); con el celular parado, al acertar en P1-03 Kapi aparece en el pasto junto al morral; el agua que tapa el tronco de P1-03 lleva matas de camalote con flores lilas, como las del suelo pintado (antes, discos lisos que se leían como irupé), y en P5-03 lo de los cruces que vienen no asoma recortado debajo de la consigna. Es estética (diferencia 1G-M02-a23, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 21/12/2026 (loop de diseño, vuelta 4, 1.º M3) se pulió 1.º M3 en las tres vistas: en la apertura los botones y la barra no tapan a los personajes y Tatarendy se ve cuando habla; las consignas se ajustan a su texto, los números quedan centrados y Tatarendy no mete el ala detrás de botones, consignas ni tarjetas; con el celular acostado la bolsita de once no tapa a los patitos, y con el celular parado la suma escrita se lee en grande. Es estética (diferencia 1G-M03-a19, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 22/12/2026 (item 274) se aplicaron en 1.º M1 las propuestas 1 y 3 que aprobó Isaac: la canasta de P1-03 y P2-02 va en dos capas, con los frutos adentro, y el bolsito grande de P4-04 y P5-02 es la carterita verde que Kapi lleva puesta. Es estética (diferencia 1G-M01-a15, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 22/12/2026 (loop de diseño, vuelta 5, 1.º M1) se pulió 1.º M1: en P1-03 los frutos salen de la canasta de arriba para abajo, los que sobran quedan apoyados adentro y Kapi señala la canasta cuando dice que sobran; el pico de Tatarendy no se hunde en el nido, y los claros del ceibo son verdes. En P2-02 los frutos festejan sin vaciar la canasta. En P3-01 la tarjeta que Kapi tiene en la mano se lee al derecho. En P4-04 y P5-02 el bolsito abierto se apoya en el pasto con su sombra, del lado de Tatarendy, sin tapar la mano de Kapi. En la apertura, Tatarendy no pasa por detrás de los botones, el tronco tiene borde limpio y sombra, Kapi no queda cortado en el plano 6 y CONTINUAR aparece cuando ya salieron. Con el celular acostado, los personajes entran y salen por el borde de la pantalla, sin cortarse antes. Es estética (diferencia 1G-M01-a16, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 22/12/2026 (item 275) se aplicó en 1.º M1 la propuesta que aprobó Isaac: mientras la bolsa grande está abierta (P4-04 y P5-02), Kapi no lleva puesta la carterita, que vuelve a su lugar al cerrarse. Es estética (diferencia 1G-M01-a17, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 22/12/2026 (item 275) se resolvieron en 1.º M1 los detalles que quedaban en un celular de 320 px: ningún botón ni tarjeta tapa a Kapi o a Tatarendy, la medalla del final no tapa el cartel, y en P1-03, al girarlo, SONIDO no tapa a los pichones. Es estética y peso (diferencias 1G-M01-a18 y a19, tipo a; el código propio baja de 464.691 a unos 452.000 bytes): no cambia textos, voces, mecánica ni orden, y los otros tamaños quedan igual.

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

El 22/12/2026 (cierre del loop de diseño) las hojas de la enredadera de 2.º M3 ya no se cortan en línea recta contra la franja de cielo en computadora (2G-M03-a29) y los comentarios del código de 1.º M2 quedaron reducidos a sus marcas (1G-M02-a24; el código propio baja de 0,49 a 0,46 MB). Es estética y peso (tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 22/12/2026 (item 274) se aplicaron en 2.º M3 las propuestas 18, 19, 20 y 21 aprobadas por Isaac: la rama se va con la enredadera y el tronco del celular parado es el del kit (2G-M03-a30), el par de luciérnagas que riman se posa sobre el tronco (2G-M03-a31) y la mona carayá se ve de cerca, con las tarjetas más grandes en el celular parado (2G-M03-a32). Además, con el celular acostado los costados siguen el paisaje también de tarde y de noche, y se oscurecen en la pausa (2G-M03-a33). Es estética (tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 22/12/2026 (item 275) en P5-02 de 2.º M3, en el celular parado, las listas Pistas y Cierre que rima van una al lado de la otra: las opciones miden 47 px o más, con letra de 16 px o más, y LISTO ya no tapa ninguna (2G-M03-a34). Es estética (tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 22/12/2026 (item 275, propuestas 16, 17 y 23) en 2.º M3, con el celular parado, el encuadre se acerca en todas las escenas: los personajes se ven en plano medio y la acción llena la pantalla (2G-M03-a35). Es estética (tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

## La ficha v1 del armador para docentes

Desde el item 250 (19/12/2026) hay un formato de ficha para que los docentes manden la estructura sin estética: [`armador/FICHA_V1.md`](../../armador/FICHA_V1.md), con su esquema y un ejemplo por mecánica. Usa los mismos campos que este registro (pantallas y su orden, mecánica, rondas e ítems, acierto, error, pistas, salida, textos y final), y cada frase va con `quien` y `texto`, igual que `textos_clave`. Si acá cambia el nombre de un campo, hay que cambiarlo también en `armador/ficha-v1.schema.json` y en la tabla de `armador/FICHA_V1.md`.

El 22/12/2026 (propuestas de diseño, item 274) 2.º M2 suma dos cambios de estética aprobados por Isaac (2G-M02-a18): la laguna del tablero asoma en la apertura y, al terminar los desafíos 1 y 2, se ve a Yvytu llegar a la rama siguiente. No cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 22/12/2026 (item 274, propuestas aprobadas 7 a 11) en 1.º M3 las palabras resaltadas y los «?» van en verde petróleo, el cuadro que se escribe queda solo y grande con el celular acostado, mamá pata asoma al costado de las tarjetas mientras habla, la lista del final lleva un solo pez y una sola ranita, y las ranitas están sobre un embalsado de camalote (1G-M03-a20). No cambian textos, voces ni mecánica.

El 22/12/2026 (item 274, vuelta 5 del loop de diseño) se revisó 1.º M3 después de aplicar las propuestas: el camalote y la flor quedaron con el recorte limpio, en la apertura Itá flota en el agua, los embalsados de las mariposas se alejan en vez de que Itá los atraviese, y los botones, los signos y la libreta del final no tapan a los personajes. Es estética (diferencia 1G-M03-a21, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 22/12/2026 (item 275) se cambió en 1.º M3 el lado del sol de la apertura: ahora está a la derecha, como en el viaje, con su brillo en el agua y las sombras de contacto acompañando. Además, al juntar, Tatarendy cruza por detrás de Kapi, y con el celular acostado la bolsita no tapa los «?» al repartir. Es estética (diferencia 1G-M03-a22, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 22/12/2026 (item 275) en 1.º M2 la consigna de P5-03 ya no tapa los caminos con el celular parado y la cámara acompaña a Yvytu sin que pase por detrás de ella; en P1-04 y P2-01 CONTINUAR ya no queda sobre un arbusto. Es estética (diferencia 1G-M02-a26, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 22/12/2026 (item 275, segunda parte) en 1.º M2 ninguna mata queda debajo de CONTINUAR, ni debajo de AYUDA en P2-01, y el que habla mueve la boca recién cuando suena su grabación. Es estética (diferencia 1G-M02-a27, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 22/12/2026 (item 275, celular chico) en 1.º M2 los textos de las tarjetas se leen enteros en los celulares parados de hasta 760 px de alto, con la consigna en la franja de abajo, y ninguna mata queda debajo de AYUDA. Es estética (diferencia 1G-M02-a28, tipo a): no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 22/12/2026 (item 275, la boca y la voz) en los seis juegos el personaje se anima recién cuando empieza a sonar su grabación, y en la pausa se queda quieto. Es estética: no hay diferencias nuevas con la entrega de los docentes y los porcentajes quedan igual.

El 22/12/2026 (item 275) 2.º M2 lleva a todas sus escenas el encuadre del celular parado aprobado por Isaac (2G-M02-a19), y una revisión independiente corrigió detalles: los botones del pie no tapan el subtítulo, la pista de P1-01 señala el casillero correcto en pantallas chicas, Kapi e Yvytu no desaparecen a 320 px y los botones de P4 no se corren al tocarlos (2G-M02-a20). Es estética, tipo a: no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 22/12/2026 (item 275) una revisión independiente del encuadre del celular parado corrigió detalles de 2.º M3: el versito de la fruta, los subtítulos y las consignas se leen a 16 px, lo que se toca mide 46 px o más, los carteles no tapan a los personajes, el giro del celular acomoda todo enseguida, y AYUDA en P3-01, P3-06 y P5-01 usa la grabación de quien habla (2G-M03-a36). Es estética, tipo a: no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 22/12/2026 (item 275, detalle) Kapi e Yvy se ven más grandes en el arroyo de 2.º M3 con el celular parado: Kapi pasa de 21,8 a 25 por ciento del cuadro, y el tronco, las luciérnagas y las cartas se acomodan para que nada se tape (2G-M03-a37). Es estética, tipo a: no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 22/12/2026 (item 275) una revisión independiente del encuadre del celular parado corrigió detalles de 1.º M3: en la niebla la botella no tapa el 15, la libreta de las mariposas late en su lugar con AYUDA, Tatarendy se ve entera en los desafíos, y en los celulares bajos los textos se leen enteros a 16 px y lo que se toca responde en 46 px (1G-M03-a24). Es estética, tipo a: no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.

El 22/12/2026 (item 275) se resolvieron las pisadas entre botones y rótulos que quedaban en 2.º M1 a 320 × 568 y con la tableta parada (2G-M01-a17), y el roce de PAUSAR con SONIDO en 2.º M2 en pantallas paradas desde 400 px (2G-M02-a23).

El 22/12/2026 (item 275, detalles) en 1.º M3 la libreta de las mariposas queda quieta al tocar AYUDA y, con el celular parado, los números de las ranitas y los patitos ya no rozan a otros animales ni quedan detrás de Itá (1G-M03-a25). Es estética, tipo a: no cambia textos, voces, mecánica ni orden, y los porcentajes quedan igual.
