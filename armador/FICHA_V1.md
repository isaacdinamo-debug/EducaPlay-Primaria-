# Ficha de contenido v1 · armador para docentes, etapa 0 (item 250)

La ficha es la estructura de un módulo tal como la piensan los docentes: pantallas, mecánica, rondas e ítems, acierto, error, pistas, salida, textos y final. Es el dato que el juego lee: producción le suma, en otro archivo, la estética del kit y las voces de Isaac, y no reescribe textos ni respuestas.

- Esquema: [`ficha-v1.schema.json`](ficha-v1.schema.json) (JSON Schema 2020-12, `"formato": "ficha-educaplay/1"`).
- Ejemplos completos, todos con los textos de los docentes tomados del registro de fidelidad:
  - [`ejemplos/1G-M02_ficha_v01_ejemplo.json`](ejemplos/1G-M02_ficha_v01_ejemplo.json): 1.º M2 de la portada a P4-02. Tiene las cuatro mecánicas y dos pantallas de boceto: P1-03 (M06) y P2-02 (M07).
  - [`ejemplos/ejemplo-M01.json`](ejemplos/ejemplo-M01.json): portada, P1-01 y P1-04 de 1.º M2.
  - [`ejemplos/ejemplo-M03.json`](ejemplos/ejemplo-M03.json): P2-03 y P2-04 de 1.º M2.
  - [`ejemplos/ejemplo-M04.json`](ejemplos/ejemplo-M04.json): P3-01 y P3-02 de 1.º M2 (4 rondas).
  - [`ejemplos/ejemplo-M05.json`](ejemplos/ejemplo-M05.json): P3-01 y P3-02 de 1.º M1 (con LISTO, 2 mazos). El P4-02 de 1.º M2, en el ejemplo completo, muestra la variante `"confirmar": "cada_una"`.
- Reproductor gris: [`reproductor-gris.html`](reproductor-gris.html). Revisa la forma y juega la ficha.
- Plantilla para la IA de los docentes: [`plantilla-para-IA.txt`](plantilla-para-IA.txt).

## Campo por campo contra el registro de fidelidad

Cada campo del registro (`docs/fidelidad/<MODULO>.json`) tiene su lugar en la ficha. Así el cotejo de la etapa 3 compara directo, sin interpretar: cada frase lleva `quien` y `texto`, con los mismos nombres que `textos_clave`.

| Registro de fidelidad | Ficha v1 | Notas |
|---|---|---|
| `modulo`, `titulo`, `grado`, `area` | `modulo.codigo`, `modulo.titulo`, `modulo.grado`, `modulo.area` (+ `modulo.numero`) | |
| `docente` (versión, ruta, fecha) | `version`, `fecha`, `autores`, `cambios`, `estado` | `estado`: borrador, enviada, con observaciones o congelada. |
| `orden_pantallas` | `portada` + el orden de `pantallas[]` + `final` | El orden de juego sale de `salida.sigue`. Si no coincide con el orden de la lista, el reproductor avisa. |
| `pantallas[].id` | `pantallas[].id` | `portada` y `fin` son nombres reservados. |
| `pantallas[].mecanica` | `tipo` (código y nombre del catálogo, el campo «Tipo» de la plantilla) + `variante` + `reglas` + `se_ve` | `reglas`: `mezclar`, `escuchar_antes` (M04), `avisar_cuantas` y `confirmar` (M05). `se_ve` es libre y obligatorio: qué pasa en la escena, no cómo se dibuja. |
| `pantallas[].rondas_items` | `rondas[]` → `items[]` (`id`, `texto`, `dibujo`) y `correctas[]`; en M04, `escuchar[]` | `dibujo` es una descripción en palabras, nunca una imagen. |
| `pantallas[].acierto` | `items[].acierto`, `rondas[].acierto`, `acierto` (al cerrar la pantalla) | Se usa la más específica que exista. |
| `pantallas[].error` | `items[].error`, `rondas[].error`, `rondas[].falta` (M05 con LISTO), `error` | Cada opción que no va tiene que tener alguna. |
| `pantallas[].pistas` | `pistas.ayuda[]` (botón AYUDA), `pistas.inactividad[]` (`segundos`, `frases`, `repite_escuchar`) | Admite varias etapas: 10 s y 30 s, como P4-02 de 1.º M2. |
| `pantallas[].salida` | `salida.sigue`, `salida.boton`, `salida.frases`, `salida.pasa_sola` | |
| `pantallas[].textos_clave` (`quien`, `texto`) | Todas las frases de la ficha: `consigna`, `dialogo` (M01), `escuchar`, devoluciones, pistas, `salida.frases`, `portada.frases`, `final.frases` | Mismo par `quien`/`texto`. `quien` es `narrador`, `pantalla` (texto que sólo se lee) o el id de un personaje de `personajes[]`. De ahí sale sola la lista de voces para grabar. |
| `final` | `final.cartel` (`titulo`, `texto`), `final.frases`, `final.boton` | |
| `fiel_estructura`, `fiel_narrativa`, `fidelidad` | (no van en la ficha) | Los calcula el cotejo ficha contra juego (etapa 3). |
| `pendientes_de_decision`, `diferencias_aceptadas` | `observaciones[]` y `cambios` | Un cambio de producción entra como versión nueva de la ficha, con su motivo. |

Lo que la ficha **no** puede decir, porque es de Isaac: dibujos, colores, tipografías, tamaños, posiciones, animaciones, música, el timbre y la interpretación de las voces. No hay campo para eso: el esquema rechaza los campos que no conoce, y el reproductor los avisa.

## Reglas de forma que revisa el reproductor

El reproductor revisa sólo la forma. El contenido lo valida el profesor coordinador.

**Rojo (no deja jugar):** JSON inválido (dice el renglón y la letra) · falta `formato`, `modulo`, `version`, `fecha`, `personajes`, `pantallas` o `final` · `tipo` sin código del catálogo, o con un código que no existe · falta `se_ve`, `pistas.ayuda` o `salida.sigue` · `sigue` que lleva a una pantalla que no existe · ids repetidos · una frase sin `quien`, o con un `quien` que no está en `personajes` · M01 sin `dialogo` ni `cartel` · M03, M04 o M05 sin `consigna` o sin `rondas` · cantidad de opciones fuera de rango (M03 y M04, de 2 a 4; M05, de 2 a 8) · `correctas` vacía o con ids que no son ítems · M03 o M04 con más de una correcta · M05 con todas correctas · una opción que no va sin devolución · M03 o M04 sin devolución al acertar · M04 sin `escuchar` · M05 con LISTO sin `falta` o sin `acierto` · `dibujo` con un archivo o un enlace.

**Amarillo (avisa y deja jugar):** mecánica del catálogo que todavía no se juega en el gris (queda como pantalla de boceto y se puede seguir) · nombre de la mecánica distinto del catálogo · campos que no son de la ficha v1 (con «¿quisiste poner…?») · frases de más de 140 letras · textos de opción de más de 40 letras · M05 con menos de 4 tarjetas o con una sola correcta · pantallas a las que no se llega · un camino que nunca llega a `fin`.

## Cómo juega el reproductor gris

- Un solo HTML que se abre con doble clic. No usa servidor, ni internet, ni claves. Pesa unos 90 KB con los cinco ejemplos adentro.
- Arte provisorio en gris: cada dibujo es un recuadro rayado que dice qué va ahí, y cada personaje es un círculo gris con su nombre, apoyado sobre una sombra. No usa el kit ni la estética de Isaac.
- Voz provisoria del dispositivo (speechSynthesis), con el aviso fijo «Voz provisoria del dispositivo: la voz final la graba Isaac». Se puede apagar, y entonces cada frase dura lo que tarda en leerse. Ninguna frase se corta: van en cola, y la pantalla espera el final de la voz para avanzar. Las únicas que cortan una frase son ADELANTAR, que saltea sólo relato (el `dialogo` de las M01 y la portada) hasta la próxima consigna y nunca corta una consigna, y los cambios de pantalla que pide el adulto (Ir a pantalla, Empezar de nuevo).
- El personaje que suena es el único que se anima, y sólo mientras dura su frase. Con reducir movimiento no se mueve: queda marcado con un contorno.
- PAUSA congela la voz y los tiempos. VOZ vuelve a decir la consigna, o el relato en una M01. AYUDA dice `pistas.ayuda`. La inactividad dispara `pistas.inactividad` contando desde el último toque.
- Se carga arrastrando el archivo, con «Abrir ficha…» o pegando el JSON. Si la IA dejó texto alrededor o un bloque ```json, se limpia solo.

## Pruebas

```
NODE_PATH=<carpeta con puppeteer-core> node armador/pruebas/probar_reproductor.js [--cuadros <carpeta>] [--sin-voz]
python3 armador/armar.py                      # vuelve a meter los ejemplos en el reproductor
python3 armador/armar.py --drive "<carpeta>"  # y deja la copia para el Drive
```

Las pruebas corren en Chrome sin interfaz y mudo (`--mute-audio`). La voz del dispositivo se prueba con volumen 0.
