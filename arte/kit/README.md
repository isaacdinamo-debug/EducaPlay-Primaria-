# Kit del Iberá · 207 A

La [lámina de revisión](../../herramientas/rediseno-2026-12-16/kit-a/index.html) abre sin servidor y lleva las imágenes y las fuentes incorporadas. Los enlaces de las fichas abren los originales livianos del repositorio. Los juegos pueden compartir estos WebP cuando se aprueben.

## Escala de referencia

Usar el alto completo de Kapi de pie como 100 unidades. Mantener la relación de aspecto y el apoyo de cada dibujo. Para evitar saltos entre poses de Itá, igualar el ancho de los dos dibujos de nado y alinear sus bordes inferiores.

| Personaje | Alto en unidades |
| --- | ---: |
| Kapi de pie, habla, sorpresa, espaldas o mira | 100 |
| Kapi sentado | 78 |
| Kapi corre | 95 |
| Jasy | 117 |
| Yvytu en la rama | 92 |
| Itá con Kapi | 110 |
| Carpincho adulto | 92 |
| Morotí | 78 |
| Tero | 57 |
| Pata | 46 |
| Patito | 24 |
| Rana | 30 |
| Pez | 29 |
| Mariposa y alguacil | 18 |
| Tatarendy posada | 75 |

## Tatarendy

La guacamaya roja se agregó en el pulido 2 de 2.º M02 y la aprobó Isaac el 18/12. Reemplaza a la tira piloto `tata-c-parada` en ese módulo. La [lámina](../../herramientas/rediseno-2026-12-16/pulido2-2g-m02/index.html) la muestra sola, al lado de Kapi y de la tira piloto.

- [`tatarendy-posada.webp`](personajes/tatarendy-posada.webp): tira de 5 cuadros de 560 × 420. En orden: quieta, habla, parpadea, alas arriba y alas abiertas. Las patas apoyan en el borde inferior y quedan centradas. El ave mide 348 px de la coronilla a las patas, que son 75 unidades. El resto del lienzo es aire para las alas, así que la caja debe medir 420/348 del alto del ave.
- [`tatarendy-vuelo.webp`](personajes/tatarendy-vuelo.webp): tira de 3 cuadros de 620 × 600. En orden: alas arriba, al medio y abajo. El cuerpo tiene el tamaño de la posada: a 75 unidades, la caja mide 134 de ancho. Las patas quedan a 415 px del borde superior. Mira a la izquierda y se espeja para volar a la derecha.

El aleteo cambia de cuadro; el dibujo no se deforma. Posada alterna los cuadros 4 y 5. En vuelo sigue el orden 1, 2, 3, 2. Con movimiento reducido queda en el primer cuadro.

## Capas

El piloto usa las franjas h en horizontal y v en vertical. También se exporta el conjunto p para un celular apaisado. Apilar cielo, estero, agua y pastizal sin máscaras. Los empalmes comparten el color `#22bee3`. La escena dibuja el sol redondo y el tinte del atardecer. En P1-03, P2-02 y P5-01 la última franja se sustituye por el tablero de 1366 × 520 o 390 × 560.

La rama de Yvytu sale hacia la derecha. El árbol del nido tiene dos versiones, `arbol-h` y `arbol-v`. Su rama pasa 110 píxeles por debajo del borde superior. Las raíces y las hojas son parte del dibujo. La escena conserva los escondites, el ceibo, la palmera y los nidos.

## Apoyo en la escena

En tierra usar la sombra de contacto de la escena (`--sombra-suelo`). El embalsado lleva la línea y el reflejo del agua aparte (`--isla-agua`). Las poses de Itá y de los patos terminan en la línea de flotación. La rana puede posarse sobre el embalsado. La mariposa y el alguacil requieren una hoja o un tallo bajo sus patas.

La [comparación del piloto](../../herramientas/rediseno-2026-12-16/integracion-2/index.html) incluye los ejemplos de apoyo del kit. Isaac eligió la alternativa B de la primera ronda. El [carpincho adulto](personajes/carpincho.webp) conserva el color original de `4e7e8fa` y solo cambia la máscara alfa. Para que las patas apoyen en la sombra, usar la línea y = 465 del lienzo original de 494 × 505 y centrar el cuerpo en x = 233. La [lámina de uniones](../../herramientas/rediseno-2026-12-16/uniones/index.html) muestra el apoyo junto a Kapi. Las [cuatro propuestas de la segunda ronda](../../herramientas/rediseno-2026-12-16/carpincho-2/index.html) quedan archivadas.

## Reexportación local

Los dibujos están en `herramientas/rediseno-2026-12-16/integracion-2/`. Ejecutar con Node el archivo correspondiente a la pieza. El exportador usa Puppeteer, Chrome y cwebp. Los pesos se miden en KB decimales.

- `estero.js` genera las franjas, los tableros y el embalsado.
- `apoyos.js` genera el tronco y la rama del nido.
- `vecinos.js` y `kapi.js` generan las copias del piloto en `modulos/recursos-1g-m01/img/`.
- `elenco.js` toma los dibujos de Isaac de la revisión `ec8da51` y redibuja las zonas de apoyo.
- `../carpincho-2/familia.js` exporta únicamente las propuestas de revisión.
- `../pulido2-2g-m02/tatarendy.js` dibuja a Tatarendy en SVG y exporta sus dos tiras en WebP sin pérdida.

Después de modificar el piloto, regenerar los sellos con `python3 herramientas/versionar.py` y `python3 herramientas/generar_precarga.py`. Las láminas se abren por archivo local y sus capturas permanecen como registro de la revisión.
