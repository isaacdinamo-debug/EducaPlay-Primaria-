# Habitar lo digital · integración de la versión nueva de los docentes

## Segunda etapa (01/12/2026): simplificar, Kapi y voces

Isaac aprobó las decisiones de abajo. Qué se hizo:

- **Un solo foco por pantalla.** Arriba queda un solo selector: el tema con su personaje. Debajo, «Para jugar ahora», que reemplaza al atajo rápido y a las dos listas (en «Aprender con autonomía»: 4 situaciones para pensar entre adultos y 3 juegos para hacer juntos). Cada cosa tiene una sola forma de llegar. Al elegir una, la pantalla queda solo para ella, con «Todas las propuestas» para volver. Los ciclos pasan a un detalle plegado al final («¿Y en segundo ciclo?»), con cómo crece cada tema.
- **Simple y sintético.** Cada juego tiene una línea de consigna; la guía para la persona adulta (la descripción del juego y lo que hace el adulto) queda plegada. Las respuestas de las situaciones muestran una oración y «Leer más» con el resto: es el mismo texto de los docentes partido en dos (se corta en la primera «, pero» o «, aunque», o en el primer punto), así que dice lo mismo.
- **Fondos poco cargados.** Se sacaron los marcos y fondos de color alrededor de las listas, el escenario y el juego. Quedan el globo del personaje y los botones. Los botones de las listas y las respuestas son los de madera del sitio, con un pequeño rebote; las pestañas de tema y las caritas también rebotan.
- **Un único control de voz:** el del sitio (el mismo botón «Voz» de Descubrir), arriba a la derecha. Se sacó el botón «Voz activada / Voz apagada» propio de Habitar.
- **Oculto hasta que esté listo:** las propuestas «En proceso», la «Etapa siguiente», las etiquetas «IA» y el botón de demostración «Compartir por WhatsApp». Disfrutar y Compartir muestran una sola tarjeta con su personaje: «Estas propuestas se están preparando. ¡Volvé pronto!». Sus escenas (2 y 1) siguen en los datos sin mostrarse, como en la versión de los docentes.
- **Kapi nunca triste ni enojado.** En «Mi truco para calmarme», ante cualquier carita Kapi responde «Eso que sentís está bien. ¿Probamos un truco y lo intentamos de nuevo?»; la carita elegida queda del lado del chico o la chica («Tu carita: triste»), no al lado de Kapi. En la escalera, el primer escalón pasa de «Me puse molesto porque no llego…» a «Espero un poquito y respiro hondo. ¿Lo intentamos de nuevo?». La prueba de vistas verifica que Kapi no diga «triste», «enoja» ni «molesto».
- **Un solo carpincho.** El guía de «Aprender con autonomía» es Kapi, con su dibujo (cambia de pose en cada paso) y su voz del módulo 1. Se borró `arte/habitar/carpincho.webp` y la voz «El carpincho». La tortuga y el yabirú siguen como guías de sus temas.
- **Voces.** Ver `FRASES_SIN_VOZ.md` y `ANTES_DESPUES_HABITAR.html`: 66 de 67 frases tienen audio provisorio. En la segunda tanda, las tres escenas largas se generaron en partes (narración y cita) y se unieron en un solo archivo, y «Inflo la panza…» pasó a «Inflo la barriga como un globo…» (también en pantalla). Falta «Se siente protagonista y tiene ganas de contar lo que logró.», que Higgsfield rechazó cuatro veces. Kapi y Tatarendy usan sus voces clonadas del juego (Seed Audio 1.5). La tortuga usa **Willow** y el yabirú **Elena**, del elenco Higgsfield del sitio: son las voces de la tortuga (Yvy) y del yabirú (Ñasaindy) de la portada. Los dibujos de Habitar son otros personajes (adultos, vestidos), así que si se quiere distinguirlos, se cambia la voz en el catálogo y se regenera una frase por personaje.
- **Para tener en cuenta:** en la primera situación, Kapi narra «Martina está jugando una actividad de Kapi en el celular». Es el texto de los docentes; no se cambió.

Archivos: `js/vistas.js` (pantalla), `js/habjuegos.js` (juegos), `js/datos.js` (Kapi como guía y respuestas partidas), `js/app.js` (acciones), `js/sonido.js` (guía hablada con Kapi), `habitar.css` (reescrito), `index.html` (versiones `?v=20261201-hab2`). No se tocó la barra fija del sitio ni el juego del módulo 1.

Pruebas: `probar_vistas` (71 vistas; 111 pantallas y pasos de Habitar; nada «en proceso» a la vista; Kapi como guía; respuestas partidas sin perder texto) y `probar_sonido` pasan. `node herramientas/habitar/capturar.js` rehace las capturas de `capturas-despues/` en 390×844, 844×390 y 1366×768 y avisa si hay scroll horizontal o errores de consola: ninguno.

---

## Primera etapa (integración)

Fuente: `borradores de los profes /plataforma` comparada con `EducaPlay_prototipo_modulo1` (`diff -rq`). Se confirmó que lo único que cambia es Habitar: `habitar.css`, `js/habjuegos.js` y `arte/habitar/` son nuevos, y cambian `index.html`, `js/app.js`, `js/datos.js`, `js/sonido.js` y `js/vistas.js`. El módulo 1 no cambió y no apareció nada más.

## Qué se tomó de los docentes (tal cual)

- **Datos** (`js/datos.js`): el bloque `HABITAR` entero (3 temas con personaje, escenas «Para pensar entre adultos» con 3 respuestas, «Para hacer juntos», `HAB_TEMAS`, `HAB_CICLOS`, la cuarta situación «Pide ayuda todo el tiempo» y las respuestas en una oración). También `HABITAR_INTRO`. Nuestro bloque viejo era idéntico al viejo de los docentes, así que no se perdió nada nuestro. Se sacó `findHabitarItem` porque nadie lo usaba.
- **Vista** (`js/vistas.js`): el `vHabitar` nuevo (una sola pantalla con ciclo, tema, piezas, escenario y recorrido de situación) reemplaza a `vHabitar`/`vHabitarItem` por ejes.
- **Juegos** (`js/habjuegos.js`): la escalera de Kapi, la señal secreta y mi truco para calmarme.
- **Estilos y arte**: `habitar.css` y `arte/habitar/{carpincho,tortuga,yabiru}.webp`.
- **Acciones** (`js/app.js`): `hab*` y `hj*`.
- **Sonido** (`js/sonido.js`): nombres de las voces `hcarpincho`, `htortuga` y `hyabiru`; personajes que se mueven al hablar (`hablaMarcar`, `hablaPor`, `hablaApagar`); guía hablada de la sección con el carpincho.

## Qué se conservó nuestro

- La navegación, el sistema visual, los cambios del Ministerio y todo el módulo 1. Fuera de Habitar solo se tocó lo imprescindible: dos líneas en `index.html`, la ruta y las acciones en `app.js` y lo de voces en `sonido.js`.
- **Rutas viejas** (con `location.replace`, como el resto de las redirecciones del sitio): `#/acompanar/habitar/<tema>/<id>` (las fichas viejas, por ejemplo `autonomia/ha1`) redirigen a `#/acompanar/habitar/<tema>`, y un tema que no existe redirige a `#/acompanar/habitar`. Los enlaces de Preguntas (`/habitar/autonomia`, `/disfrute`, `/compartir`) abren la pantalla nueva con ese tema elegido.
- `index.html`: se agregó la versión `?v=20261201-hab` a los archivos que cambiaron, para que el navegador no mezcle archivos viejos con nuevos.

## Ajuste propio (no está en el borrador)

- En celulares angostos (390 px), **la escalera de Kapi ensanchaba toda la página** unos 70 px y aparecía scroll horizontal. Al prototipo de los docentes le pasa lo mismo. Se agregó un bloque chico al final de `habitar.css`: las columnas pueden achicarse y los rótulos cortan con guion. Con eso no queda ningún desborde en ninguna de las tres pantallas probadas.

## Decisiones para Isaac (choques)

No encontré nada que contradiga al Ministerio o al MDDI. Estos puntos chocan con criterios que ya tenías decididos; quedaron como vienen de los docentes:

1. **Kapi triste o enojado («Mi truco para calmarme»).** La imagen de Kapi nunca se ve triste: usa la pose «piensa» y al final «celebra». Pero el texto sí lo dice: «¡Uy, no me sale!», «A mí también me enoja», «A veces me pongo triste cuando no me sale», «A mí se me apuran las patas». Además, al lado de Kapi aparece la carita elegida (triste, enojada o nerviosa) con el rótulo «Tu carita». Sugerencia: que la carita quede solo del lado del niño o la niña, y que Kapi responda con una invitación, por ejemplo: «Eso que sentís está bien. ¿Probamos un truco y lo intentamos de nuevo?». También en la escalera, Kapi dice «Me puse molesto porque no llego».
2. **Un solo foco por pantalla.** Hoy la pantalla tiene, una debajo de otra: ciclos, tres temas, «Para jugar ahora» (7 botones), dos listas de piezas y el escenario. En el celular, el juego queda muy abajo. Además hay tres formas de llegar a lo mismo: el atajo rápido, la pieza de la lista y la ficha de situación.
3. **Simple y sintético.** Cada juego tiene un recuadro «Qué hacer» y otro «Persona adulta», más la descripción. Las respuestas de las situaciones son párrafos largos.
4. **Fondos poco cargados.** La pantalla junta muchos marcos y colores (amarillo, verde agua, crema), con cajas dentro de cajas. Las caritas y el árbol de la escalera están bien.
5. **Jugable en horizontal.** En el celular apaisado (844×390), nuestra barra de arriba (que queda fija) tapa cerca de la mitad de la altura y el juego se ve de a pedazos. Esto es de nuestra barra, no de Habitar, pero acá se nota más.
6. **Personajes.** El carpincho de Habitar es otro dibujo, distinto de Kapi, y en los juegos aparece Kapi. Puede confundir a los chicos: ¿son dos carpinchos? En la ruta de Habitar, el texto de la voz dice «El carpincho».
7. **Botón de voz propio.** Habitar suma su botón «Voz activada / Voz apagada», además del control de voz general del sitio. Hace lo mismo (`data-act="voz"`).
8. **Contenido en proceso a la vista.** Disfrutar y Compartir muestran la lista de propuestas marcadas «En proceso», y el segundo ciclo dice «Etapa siguiente». Hay etiquetas «IA» y un botón de demostración «Compartir por WhatsApp». Las escenas de Disfrutar (2) y Compartir (1) ya están en los datos, pero hoy no se muestran.
9. **Liviano.** Se suman unos 150 KB de arte (3 webp) y 25 KB de css y js. Está bien.

## Voces

No se generó ninguna voz. Todo suena con la voz del dispositivo, como en el prototipo. La lista completa de frases jugables hoy está en `FRASES_SIN_VOZ.md` (67 frases: carpincho 37, Kapi 26, Tatarendy 4).

## Notas para simplificar (más adelante)

- Dejar arriba un solo selector: el tema con su personaje. Mover los ciclos a un detalle y que «Para jugar ahora» reemplace a las dos listas en primer ciclo.
- En los juegos, un solo renglón de consigna. La guía para la persona adulta puede quedar plegada.
- Respuestas de situación: una oración y «leer más».
- Ocultar las propuestas «en proceso» hasta que estén listas, o mostrarlas como una sola tarjeta.

## Pruebas

- `node herramientas/probar_vistas.js` (después de traer main con la fase A): 71 vistas sin problemas y 151 archivos referenciados, sin faltantes (incluye el css de Habitar). Además dibuja 144 pantallas de Habitar: cada tema en los dos ciclos, cada situación paso a paso y los tres juegos de punta a punta (el truco con las 9 combinaciones de carita y truco). Verifica también la redirección de las rutas viejas.
- `node herramientas/probar_sonido.js`: pasa. Se agregaron pruebas para las voces nuevas con nombre, el personaje que se mueve mientras habla y se detiene al cortar, el movimiento sin voz con tiempo límite y la guía de la sección.
- Recorrido en Chrome (escritorio 1366×850, celular vertical 390×844 y celular horizontal 844×390): inicio, situación completa (escena, elegir, escalera de ayudas, fin), los tres juegos, otros temas, segundo ciclo y ruta vieja. No hubo errores de consola ni scroll horizontal (después del ajuste). Las capturas están en `capturas/`.

## Unión con main (fase A)

Main había avanzado con la fase A del módulo 1, así que se trajo a esta rama. Hubo conflictos solo en las versiones de `index.html`, en la ruta de Habitar en `app.js`, en `NOMBRES_VOZ` en `sonido.js` (se tomó «Tatarendy» y «Yrupe» de main y se sumaron las tres voces de Habitar) y en las dos pruebas, donde se juntaron ambos bloques. Después de unir, se volvieron a correr las pruebas y el recorrido en el navegador, y las capturas son de esa versión unida.
