# Habitar lo digital · frases sin voz

Actualizado el 01/12/2026, segunda tanda. De las **67 frases** que se dicen hoy en la sección, **66 tienen audio** provisorio y **1 no**. Esa suena con la voz del dispositivo hasta que se grabe.

La lista completa sale de `node herramientas/voces/frases_habitar.js` (recorre la sección con el mismo código del sitio). Las voces se escuchan en `ANTES_DESPUES_HABITAR.html`.

## La que falta (Kapi)

| Frase | Qué pasó |
|---|---|
| Se siente protagonista y tiene ganas de contar lo que logró. | Higgsfield devolvió «failed» cuatro veces: dos en la primera tanda y dos al reintentar (la segunda vez, con una coma: «Se siente protagonista, y tiene ganas…»). No se probó más. Queda para el locutor, o para probar otra redacción que diga lo mismo. |

En el catálogo (`arte/voces/catalogo.json`) tiene su campo `error` y los trabajos fallidos en `intentos_fallidos`.

## Cómo se resolvieron las otras cuatro

- **Escenas de Martina, Valentina y Mateo.** Seed Audio 1.5 leía solo la cita entre «» y salteaba la narración. Ahora la narración y la cita se generan por separado, sin comillas (`herramientas/voces/partes-habitar/`), y `herramientas/voces/unir_partes_habitar.py` las une con una pausa corta en el archivo que busca el sitio (`arte/voces/<id>.mp3`). En pantalla no cambió nada. Para la voz, «8 años» y «7 años» se escribieron en letras. Verificadas con transcripción: dicen la frase entera.
- **«Inflo la panza…»** (Higgsfield la rechazaba por su filtro de contenido). Ahora dice «Inflo la barriga como un globo… y suelto despacito. Otra vez. ¡Ya estoy mejor!». En pantalla, la consigna del truco también cambió: «Inflá la barriga como un globo… y soltá despacito.».

Las tomas recortadas de la primera tanda quedaron en `herramientas/voces/descartadas/`, sin uso.

## Se rehicieron con texto de locución (primera tanda)

Cuatro frases cortas salieron recortadas por el mismo motivo (el modelo toma lo que va después de «Algo:» o entre «» como diálogo y saltea lo anterior). Se generaron leyendo el mismo texto sin comillas ni dos puntos (campo `texto_locucion` del catálogo): «Poner en palabras lo que siente…», «Preguntar: ¿Qué probaste?…», «Dar una pista…» y «Hacer juntos…».
