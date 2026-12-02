# Voces del módulo 1 y de la portada

Las voces que suenan hoy son **provisorias**, generadas por computadora. La versión final
lleva grabaciones de locutores. Esta carpeta junta lo necesario para pasar de unas a otras.

## Qué voces suenan (provisorias, 30/11/2026)

- **Narrador, Kapi y Tatarendy**: las mismas voces del juego de los docentes. Los 122 audios del
  juego que vinieron con el demo se hicieron con Fish Audio; las frases nuevas se generaron con
  Higgsfield **Seed Audio 1.5** clonando esas voces desde audios del propio juego
  (`referencias/*.wav`; de qué frases salió cada una, en `referencias/fuentes.json`). Isaac eligió
  esta opción en `prueba-clonado/comparar-voces.html`. Kapi y Tatarendy suenan igual en la portada,
  en Descubrir y en el juego. En `arte/voces/reparto.json` son las voces `narrador-juego`,
  `kapi-juego` y `guacamayo-juego`; cada frase del catálogo dice cuál usa en el campo `voz`.
- **Los demás compañeros de la portada** (Arandu, Yvy, Mbyja, Yvytu, Ñasaindy): elenco Higgsfield
  del demo (ElevenLabs), como estaban. Yrupe reusa la grabación del demo «Soy Yrupé.».
- El saludo «¡Hola! Soy Kapi. Tocá Comenzar…» se rehízo con la voz de Kapi del juego; la toma
  anterior (voz Leo) quedó en `descartadas/`, sin uso.
- **Habitar lo digital** (01/12/2026): Kapi y Tatarendy con los mismos clones del juego; la tortuga y el
  yabirú de Habitar con voces del elenco Higgsfield del sitio, **Willow** y **Elena** (en el reparto, `tortuga` y
  `yabiru`; en el catálogo, personajes `htortuga` y `hyabiru`, zona `habitar`). `frases_habitar.js` lista lo que dice
  la sección y `--catalogo` suma las frases nuevas al catálogo. Falta 1 (ver `herramientas/habitar/FRASES_SIN_VOZ.md`).
  Las tres escenas largas (Martina, Valentina, Mateo) se generan en partes (`partes-habitar/`) y se unen con
  `unir_partes_habitar.py` en el archivo de la frase; al grabar con locutor se graba la frase entera y se reemplaza ese archivo.
- Ojo con Seed Audio 1.5: si el texto tiene una cita entre «» o empieza con «Algo:», a veces lee solo eso y saltea
  lo demás. Conviene verificar con transcripción (whisper) y, si pasa, generar con `texto_locucion` sin comillas.
- El resto del sitio (otros módulos) sigue con el elenco Higgsfield anterior.

### Cómo salieron los nombres

Se escriben como en el demo de los docentes; no se cambió ninguna grafía en pantalla. Según la
transcripción de los audios (falta confirmarlo al oído):

| Nombre | Cómo se dijo |
|---|---|
| Tatarendy | «Tatarendi»: la *y* final suena *i*. |
| Kapi | «Kapi». |
| Arandu | «Arandu». |
| Yrupe | «Yrupé», aguda (grabación del demo, que escribía «Yrupé»). |
| Iberá | «Iberá». |

## Qué hay

| Archivo | Qué es |
|---|---|
| `GUION_LOCUTORES.md` | El guion para grabar: todas las frases del juego del módulo 1, de la portada (con el camino de Descubrir a 1.°) y de Habitar lo digital, por personaje, con el archivo que reemplaza cada toma. |
| `frases_modulo1_portada.json` | La misma lista en datos: `id`, `personaje`, `texto`, `archivo`, si el archivo existe. |
| `escucha-frases-nuevas.html` | Página para escuchar las frases nuevas de esta tanda. |
| `frases_modulo1.js` | Lista los tramos que dice el juego 1G-M01 y avisa cuáles no tienen audio. |
| `frases_habitar.js` | Lista lo que se dice en Habitar lo digital y avisa cuáles no tienen audio. |
| `exportar_guion.js` | Rehace `GUION_LOCUTORES.md` y `frases_modulo1_portada.json`. |
| `prueba-clonado/` | La prueba de voces que se usó para decidir: originales del juego, clon Seed Audio 1.5, clon Qwen3-TTS y las tres tomas con el elenco Higgsfield (`elenco/`), guardadas sin uso. Se rehace con `armar_pagina.py`. |
| `referencias/` | Los audios del juego que sirven de muestra para clonar cada voz. |
| `clonar_qwen.py` | Clonado local con Qwen3-TTS (se probó; no se eligió). |
| `descartadas/` | Tomas reemplazadas, guardadas sin uso. |

## Dónde viven los audios

- **Portada y Descubrir** (`js/sonido.js`, `js/vistas.js`): catálogo `arte/voces/catalogo.json`.
  El reproductor busca `personaje|texto` en `arte/voces/audios.js` y toca `arte/voces/<id>.mp3`.
- **Juego 1G-M01** (`modulos/1G-M01-tesoros-en-el-ibera.html`): los audios del demo de los
  docentes están en `modulos/recursos-1g-m01/voces/` y su índice va dentro del HTML. Los que se
  sumaron después están en el catálogo `modulos/recursos-1g-m01/voces/catalogo.json`, con su
  índice en `modulos/recursos-1g-m01/voces/audios.js` (el HTML lo carga y lo suma al suyo).
- El juego busca un audio **por tramo de subtítulo**, no por frase entera: una frase larga
  suena como dos o tres audios. Por eso el guion trae las frases partidas como las dice el juego.
- Si una frase no tiene audio, suena la voz del dispositivo. `node herramientas/voces/frases_modulo1.js`
  tiene que decir «0 sin audio».

## Cómo pasar a las grabaciones reales

1. Exportar el guion al día: `node herramientas/voces/exportar_guion.js`.
2. Grabar cada línea de `GUION_LOCUTORES.md` como toma aparte y nombrarla como su columna
   **Archivo** (por ejemplo `arte/voces/fd90000abcf25b74.mp3`).
3. Dejar cada MP3 en su ruta, **reemplazando** el provisorio. No hace falta tocar código ni índices:
   la frase y el nombre del archivo no cambian.
4. Formato recomendado, para que suenen parejas: MP3 mono, 44,1 kHz, 128 kbps, normalizado a
   −18 LUFS con pico de −1,5 dBTP. Con ffmpeg:
   `ffmpeg -i toma.wav -af loudnorm=I=-18:TP=-1.5:LRA=9 -ar 44100 -ac 1 -b:a 128k <archivo>.mp3`
5. Correr `node herramientas/probar_vistas.js` y `node herramientas/probar_sonido.js`.

Dos frases pueden compartir archivo (por ejemplo «Soy Yrupe.» y «Soy Yrupé.»): al reemplazarlo cambian las dos, que es lo buscado.

Si se cambia el **texto** de una frase, ya no es reemplazo: la frase nueva necesita su propio
archivo (ver «Generar lo que falta»).

## Generar lo que falta (voces provisorias)

`herramientas/generar_voces.py` reanuda y nunca vuelve a comprar un audio que ya existe.
Con `--ids` se limita a las frases pedidas (el catálogo del sitio tiene pendientes viejos
de otros módulos que no hay que generar).

- Sitio: `python3 herramientas/generar_voces.py --ids <id1>,<id2>`
- Juego: `python3 herramientas/generar_voces.py --catalogo modulos/recursos-1g-m01/voces/catalogo.json --web modulos --manifiesto 'const AUDIOS_VOZ_EXTRA = {};\n'`

El elenco está en `arte/voces/reparto.json`. Una frase nueva de Narrador, Kapi o Tatarendy tiene que
llevar `"voz": "<personaje>-juego"` para sonar como el juego. Después: `python3 herramientas/voces/armar_escucha.py`
y `node herramientas/voces/exportar_guion.js`.
