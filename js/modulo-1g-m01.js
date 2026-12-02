'use strict';
/* ======================================================================
   Módulo 1 de 1.º grado · 1G-M01 · Tesoros en el Iberá
   ======================================================================
   Fuentes, en este orden de prioridad:
   - Documento para Desarrollo Digital v1.0 de MDDI (27/11/2026), con las
     Orientaciones didácticas (sección 11).
   - Plantilla de guía pedagógica docente completada por el equipo: aporta
     lo que la versión de MDDI no repite (consigna 2 de la actividad
     desconectada, segunda puesta en común, objetivos observables).
   - Cuadro del Mapa de Verbos (sin lo tachado; con lo agregado en azul).
   - Plantilla de Acompañar · Estar cerca.
   El juego es el HTML del módulo (modulos/1G-M01-tesoros-en-el-ibera.html):
   se abre en un marco y cada actividad se puede abrir directamente con
   ?p=P1-01 … P5-01. */

MODS.tesoros = {
  id:'tesoros', codigo:'1G-M01', numero:1, grade:1, area:'mat',
  eje:'Números y Operaciones',
  cont:['Comparación de colecciones y posiciones utilizando distintas estrategias (correspondencia, estimación, conteo)',
        'Reconocimiento, conteo y representación de cantidades hasta 10',
        'Construcción de colecciones con el mismo cardinal que una colección dada'],
  title:'Tesoros en el Iberá', icon:'guacamayo',
  blurb:'Kapi y Tatarendy juntan frutos de pindó para los pichones, sin que sobre ni falte ninguno.',
  duration:'50 min',
  reward:{icon:'mapa', name:'Pedacito del mapa de Kapi'},
  activity:'Aventura matemática con Kapi y Tatarendy: contar, comparar y representar cantidades hasta 10.',
  kw:'conteo contar colecciones colección equivalente tantos como correspondencia uno a uno percepción global cardinal cardinalidad comparar comparación cantidades hasta 10 números del 1 al 10 representar representaciones número escrito puntos del dado frutos pichones pindó memoria de la cantidad referente ausente banda numérica',
  html:'modulos/1G-M01-tesoros-en-el-ibera.html',
  imprimibles:{html:'materiales/tarjetas-tesoros-en-el-ibera.html', pdf:'materiales/tarjetas-tesoros-en-el-ibera.pdf'},
  claveEstado:'educaplay_1G-M01_modulo',
  autoria:'Docentes: Vega Patricia, Galarza Patricia, Di Núbila Verónica y Romero Antonela. Especialista en Didáctica: Centurión Lorena.',

  /* ---------- las cinco actividades del módulo ---------- */
  stations:[
    { n:1, p:'P1-01', momento:'Situación disparadora',
      title:'Juntando frutos para los pichones de Tatarendy', pantalla:'Juntando frutos',
      aim:'Utilizar estrategias personales de percepción, correspondencia y conteo para construir una colección equivalente a otra dada, reconocer que cada pichón necesita un fruto y verificar que no sobren ni falten elementos.',
      historia:'Kapi recorre los esteros para encontrar los pedazos del mapa perdido. En el camino se encuentra con Tatarendy, una guacamaya que necesita ayuda para buscar los frutos de pindó y alimentar a sus pichones, garantizando que cada uno reciba un fruto, sin que sobren ni falten.',
      consigna:'Reuní los frutos necesarios para que cada pichón reciba uno, sin que sobre ni falte ninguno.',
      enPantalla:'Juntá un fruto para cada pichón.',
      queHace:'Tatarendy piensa en sus siete pichones. El niño toca hojas, troncos y pajonales para encontrar los frutos escondidos, los junta en la canasta y toca LISTO. Si faltan, Kapi lo anima a seguir buscando; si sobran, le recuerda que cada pichón come uno solo y puede sacar frutos de la canasta.',
      termina:'Cuando la cantidad de frutos en la canasta coincide con la cantidad de pichones y el niño toca LISTO.',
      relacion:'Es la actividad de apertura: presenta a los personajes y la situación que da inicio a toda la secuencia.' },
    { n:2, p:'P2-01', momento:'Exploración individual',
      title:'Vuelo a la palmera', pantalla:'Camino al nido',
      aim:'Reconocer el conteo como herramienta para recordar y reproducir una cantidad, aun cuando la referencia visual ya no esté presente.',
      historia:'Kapi y Tatarendy descubren otros nidos con pichones en un árbol y deciden ayudarlos. Esta vez tienen que recordar la cantidad exacta de frutos antes de volar hacia la palmera, porque desde allá no se ven los nidos.',
      consigna:'Ayudá a Tatarendy a recoger la cantidad de frutos necesaria para que cada pichón reciba uno.',
      enPantalla:'Elegí tantos frutos como pichones.',
      queHace:'Mira los pichones de los nidos y puede tocarlos para contarlos: cada uno se ilumina y se escucha el número. Después vuelan a la palmera, los nidos ya no se ven y elige los frutos que recuerda. Si no coincide, vuelven al árbol a contar juntos y lo intenta de nuevo.',
      termina:'Cuando elige la misma cantidad de frutos que de pichones. No hay límite de intentos.',
      relacion:'En la actividad 1 la referencia estaba siempre a la vista; acá desaparece y el niño tiene que confiar en lo que contó.' },
    { n:3, p:'P3-01', momento:'Confrontación y puesta en común',
      title:'Un mensaje para Tatarendy', pantalla:'¡Qué desorden se armó!',
      aim:'Reconocer que una misma cantidad puede representarse de diferentes maneras.',
      historia:'Kapi descubre otros nidos con pichones y le deja mensajes a Tatarendy para que traiga la cantidad justa, pero los mensajes se mezclaron y necesita ayuda para identificar los que representan la misma cantidad.',
      consigna:'Observá los mensajes y seleccioná los que representan la misma cantidad.',
      enPantalla:'Elegí las tarjetas iguales.',
      queHace:'Resuelve dos mazos de tarjetas, uno para el 6 (cinco tarjetas) y otro para el 7 (cuatro), con frutos, puntos de dado y números escritos; en el del 6, una tarjeta muestra seis frutos con su número del 1 al 6 al lado, y también es igual. En cada mazo hay una tarjeta que no corresponde: cinco frutos en el primero y un 7 escrito en espejo en el segundo.',
      termina:'Cuando resuelve el mazo del 6 y después el del 7.',
      relacion:'Retoma el conteo de la actividad 2. Lo que se construye acá se sistematiza en la actividad 4.',
      confrontacion:[
        ['Estrategia 1','Señala o cuenta uno por uno los frutos o los puntos de cada tarjeta para verificar que llega a 6 (o a 7). Después busca el número que coincide con ese total.'],
        ['Estrategia 2','Reconoce de un vistazo la configuración, por ejemplo la constelación del dado como 6 o el patrón 3-3-1 como 7, y la asocia con el número o con los frutos.'],
        ['Error frecuente','Elegir el 7 en espejo, o tomar la tira 1, 2, 3, 4, 5, 6 como si fuera el 6 solo porque aparece la secuencia.']] },
    { n:4, p:'P4-01', momento:'Sistematización',
      title:'Lo que aprendimos con Kapi y Tatarendy', pantalla:'Lo que aprendimos',
      aim:'Institucionalizar los conocimientos construidos durante las actividades anteriores, recuperando y organizando las estrategias utilizadas para determinar cantidades y relacionarlas con diferentes representaciones.',
      historia:'Kapi y Tatarendy recuperan lo que aprendieron, que puede servir para resolver nuevos problemas. Kapi guarda sus papeles en su bolsito para usarlos en otras situaciones.',
      consigna:'¿Qué aprendimos durante esta aventura?',
      enPantalla:'¿Qué aprendimos durante esta aventura?',
      queHace:'Escucha y mira dos paneles: «Contar para saber cuántos hay», también cuando los objetos están separados o ya no se ven; y «Una misma cantidad, distintas formas»: seis dibujos, el número 6 y seis puntitos como en el dado.',
      termina:'Cuando recorre los dos paneles y toca CONTINUAR.',
      relacion:'Ordena lo que apareció en la actividad 3. Lo sistematizado se usa en la actividad 5.' },
    { n:5, p:'P5-01', momento:'Producción y cierre',
      title:'¡La gran misión de Tatarendy!', pantalla:'¡La gran misión de Tatarendy!',
      aim:'Integrar y poner en juego, de manera autónoma, los conocimientos construidos en torno a diferentes cantidades y representaciones numéricas del 1 al 10.',
      historia:'El niño conforma un grupo con otros pichones de los esteros y elabora un mensaje para que Tatarendy recuerde la cantidad precisa al volar a buscar los frutos. Al terminar, Tatarendy le entrega a Kapi un pedacito del mapa.',
      consigna:'Formá un grupo de pichones. Después, seleccioná el número que representa la cantidad de pichones del grupo.',
      enPantalla:'Formá un grupo de pichones. · Elegí el número de pichones del nido.',
      queHace:'Arma libremente un grupo de 1 a 10 pichones en el nido y elige en la serie del 1 al 10 el número que lo representa. No hay una cantidad correcta impuesta: se valida que el número coincida con el grupo que armó. Si no coincide, Kapi cuenta con él.',
      termina:'Cuando el número elegido coincide con la cantidad de pichones del grupo. Después llega el pedacito del mapa.',
      relacion:'Es la última actividad: retoma el conteo y la equivalencia entre representaciones.' }
  ],

  /* ---------- Aprendizajes en acción (Mapa de Verbos) ---------- */
  apr:[
    {verbo:'COMPARAR', otro:'RELACIONAR',
     hace:'Compara colecciones y representaciones para determinar si tienen la misma cantidad o si faltan o sobran elementos.',
     comprende:'Puede reconocer que dos colecciones pueden tener igual o diferente cantidad y buscar maneras de comprobarlo.',
     curricular:['Matemática · Eje Números y Operaciones','Comparación de colecciones y posiciones utilizando distintas estrategias: correspondencia, estimación y conteo.']},
    {verbo:'CONTAR', otro:'IDENTIFICAR',
     hace:'Cuenta los elementos de una colección y conserva la cantidad obtenida para construir una colección equivalente.',
     comprende:'Puede usar el conteo para saber cuántos elementos hay y evocar esa cantidad o reproducirla, aunque los objetos ya no estén visibles.',
     curricular:['Matemática · Eje Números y Operaciones','Comparación de colecciones y posiciones utilizando distintas estrategias: correspondencia, estimación y conteo.','Construcción de colecciones que tienen el mismo cardinal que el de una colección dada.']},
    {verbo:'RELACIONAR', otro:'REPRESENTAR',
     hace:'Relaciona una cantidad con diferentes formas de registrarla, con objetos, constelaciones de puntos y números escritos en forma convencional.',
     comprende:'Puede reconocer que una misma cantidad puede representarse de distintas maneras y vincularla con el número que la representa.',
     curricular:['Matemática · Eje Números y Operaciones','Comparación de colecciones y posiciones utilizando distintas estrategias: correspondencia, estimación y conteo.','Uso de representaciones (dibujos, palillos, grillas) para resolver problemas que implican contar y comparar colecciones.']}
  ],

  /* ---------- Estar cerca (Acompañar) ---------- */
  card:{
    idea:'Busquen un grupo de objetos pequeños que tengan en casa, como cucharas, tapitas o broches, y jueguen a buscar en otro lugar de la casa la misma cantidad de otra colección de objetos.',
    consigna:'Jueguen a buscar «frutos» para los pichones de Tatarendy. Elijan de 6 a 10 objetos cotidianos, como broches o tapitas. Después busquen en otro lugar de la casa otra colección de la misma cantidad, sin que sobre ni falte.',
    tiempo:'10 a 15 minutos',
    con:'Un familiar (mamá, papá, abuelos, tíos), hermanos, primos o amigos.',
    materiales:'Objetos cotidianos: broches de la ropa, tapitas de botellas, cubiertos, botones, frutas o piedritas del patio.',
    preguntas:['¿Cómo hiciste para saber cuántos broches (o tapitas) tenías que buscar la segunda vez?',
               'Si tuviéramos que indicarle a alguien cuántos objetos debe traer, ¿de qué otra forma se te ocurre mostrar esta cantidad usando tus dedos o dibujando?',
               'Si tuviéramos una tapita (o un broche) más, ¿cuántos objetos tendríamos que juntar ahora?'],
    orientacion:'No hace falta dar la respuesta ni corregir de inmediato. Si se equivoca, se puede preguntar: «¿Te parece que alcanza un broche para cada uno o nos falta alguno?».',
    mas:'Dibujen en un papel una tarjeta con los puntos del dado o con el número escrito y jueguen a adivinar qué cantidad representa antes de juntar los objetos, o a traer la cantidad justa de objetos que indica la tarjeta.',
    aula:'Puede llevar en una bolsita, o dibujar en el cuaderno, la cantidad de «tesoros» que juntó en casa para contárselo a sus compañeros y al docente.',
    adapt:['Si hay poco tiempo: hagan una sola ronda rápida contando las cucharas mientras ponen la mesa para la comida.',
           'Si no hay objetos: jueguen a aplaudir o saltar tantas veces como indique un número, o muestren cantidades con los dedos de las manos.'],
    voz:'Llevate esta misión a casa: juntá tantos tesoros como pichones, sin que sobre ni falte ninguno.',
    /* Bloque B: para el equipo, no se muestra a las familias */
    equipo:{
      retoma:'Los personajes Kapi y Tatarendy y la misión de juntar «tantos frutos como pichones» para alimentarlos.',
      cotidiano:'Objetos cotidianos de la casa (broches para la ropa, tapitas, cubiertos, frutas de la cocina o piedritas del patio).',
      hace:'Cuenta los objetos seleccionados, busca la misma cantidad de otro elemento y le dicta o le muestra a un familiar la cantidad alcanzada.',
      verbo:'CONTAR',
      escuela:'En la ronda de inicio, el docente invita a los chicos a contar qué «tesoros» o elementos contaron en casa con Kapi, usándolo como ejemplo de conteo sin calificar.'
    }
  },

  /* ---------- Guía docente: orientaciones didácticas ---------- */
  guia:{
    duracion:'50 minutos',
    referencias:'La propuesta se vincula con el eje Números y Operaciones, particularmente con situaciones que favorecen el uso y reconocimiento de los números naturales en contextos significativos, el conteo de colecciones, la exploración de relaciones entre cantidades y representaciones numéricas. Las actividades proponen que los niños resuelvan problemas en los que sea necesario contar, comparar, establecer correspondencias, determinar cantidades y representarlas, favoreciendo la construcción progresiva del sentido del número. El recorrido contempla diferentes formas de resolución: contar los frutos, contar los pichones, señalar los elementos mientras se cuenta, realizar correspondencia uno a uno, reconocer visualmente cantidades y utilizar representaciones numéricas como apoyo para resolver las situaciones. De este modo, se promueve que el conocimiento matemático se construya a partir de la acción, la exploración, la reflexión sobre los procedimientos utilizados y la confrontación de diferentes estrategias.',
    proposito:'Generar situaciones significativas de conteo y resolución de problemas que permitan a los estudiantes construir y ampliar sus conocimientos sobre los números del 1 al 10, poniendo en juego y enriqueciendo sus procedimientos personales para determinar y comunicar cantidades. Los desafíos favorecen el tránsito desde la correspondencia uno a uno y la percepción global hacia el uso del conteo como una estrategia eficaz, para determinar cantidades, construir colecciones equivalentes a partir de un referente ausente y relacionar las cantidades con sus diversas representaciones.',
    objetivos:['Reconoce el conteo como estrategia óptima para construir una colección equivalente a una dada sin que esta esté presente.',
               'Utiliza procedimientos personales para determinar y comunicar el cardinal de una colección.',
               'Establece relaciones entre maneras diferentes de comunicar el cardinal de una colección.'],
    esperado:'Que el niño logre avanzar en la construcción de conocimientos sobre los números del 1 al 10 a partir de situaciones relacionadas con la función del número como memoria de la cantidad; utilizar diferentes estrategias personales para armar una colección equivalente a una dada; avanzar hacia el conteo como estrategia para determinar el cardinal de una colección y relacionar cantidades con sus representaciones numéricas.',

    inicio:{
      relacion:'Anticipa la construcción de colecciones equivalentes («tantos como») y la memoria de cantidad. Activa el conteo oral, la correspondencia uno a uno y la percepción global antes de interactuar con la pantalla.',
      variante:'Subgrupos rotativos (2 a 3 niños).',
      mediacion:'Se sugiere que el docente brinde una ayuda específica en la estación digital a quienes requieran apoyo en el conteo o en la relación cantidad-número, mientras se observan las estrategias individuales, sin interrumpir al resto del grupo.',
      /* el inicio se puede hacer de dos maneras: retomando Estar cerca o con la actividad de aula */
      opcionA:'Si los chicos hicieron en casa la propuesta de Estar cerca, empezá por ahí: en una ronda, invitalos a contar qué «tesoros» juntaron y cómo hicieron para que hubiera la misma cantidad. Escuchá sin calificar y anotá en el pizarrón algunas de las formas de contar que aparezcan.',
      opcionB:'Si no todos hicieron la propuesta en casa, o preferís empezar en el aula, usá las tarjetas de pichones de Tatarendy y los frutos de pindó. Cada subgrupo recibe una tarjeta de pichones y un montón de frutos: pueden ser las fichas para recortar o tapitas, semillas o bodoquitos de papel. Juegan unos minutos a juntar un fruto para cada pichón.',
      materialesInicio:'Tarjetas de pichones de Tatarendy (de 5 a 10 pichones para empezar) y frutos: fichas para recortar, tapitas, semillas o bodoquitos de papel. Están listas para imprimir en la solapa Materiales.',
      desafio:'Presentá a Kapi muy preocupado porque perdió su mapa para volver a su laguna. Aparece Tatarendy y promete guiarlo desde el aire, pero antes necesita ayuda para juntar frutos dulces de la palmera de pindó para alimentar a sus pichones.',
      preguntas:['¿Cómo podemos saber cuántos frutos tiene que buscar Tatarendy para que cada pichón reciba el suyo?',
                 'Si no podemos ver el nido mientras juntamos los frutos, ¿de qué manera podemos recordar la cantidad exacta para no traer de más ni de menos?'],
      consigna:'¡Ayudemos a Tatarendy! Mirá los pichones que hay en el nido, contalos con atención y juntá en tu canasta exactamente la misma cantidad de frutos, sin que sobre ni falte ninguno.',
      observar:['Si reconocen pequeñas cantidades a simple vista (percepción global) o si necesitan contar una a una (correspondencia uno a uno).',
                'Si sobrepasan el número de elementos, si se saltean números al contar o si reconocen que el último número dicho es el total de pichones (cardinalidad).'],
      puente:'¡Excelente! Ahora que aprendimos a juntar la cantidad exacta de frutos, entren a la pantalla para ayudar a Kapi y Tatarendy a volar hasta la palmera.',
      despues:'Terminado el inicio, pasan a la pantalla. Podés seguir las cinco actividades en orden o abrir directamente la que elegiste para tu clase (solapa «Las 5 actividades»).'
    },

    desarrollo:{
      propuesta:'Las cinco actividades del módulo. Podés usarlas todas, en orden, o elegir con cuáles trabajar en la solapa «Las 5 actividades».',
      duracion:'20 a 25 minutos.',
      organizacion:'Se sugiere que un grupo trabaje en la pantalla o dispositivo interactivo (o con la versión en papel desconectada), mientras los otros subgrupos, mixtos, realizan actividades complementarias de conteo y registro numérico en sus mesas.',
      docente:['Observar y diagnosticar.','Acompañar sin anticipar la respuesta.','Garantizar la autonomía.'],
      relanzar:['¡Atención! Tatarendy necesita volar muy rápido. ¿Lo ayudamos a encontrar los frutos antes de que los pichones se pongan tristes?',
                '¿Se acuerdan de la pista del mapa de Kapi? ¡Falta muy poco para descubrir adónde nos lleva!'],
      profundizar:['¿Cómo supieron cuántos frutos buscar cuando los pichones ya no se veían en la pantalla?',
                   '¿En qué se parecen estas dos tarjetas si una tiene puntitos y la otra tiene el número escrito?'],
      errores:[
        {e:'Pérdida de correspondencia: cuentan dos veces el mismo elemento o se saltean alguno.', q:'Sugerir el señalamiento físico o separar los objetos contados: «Contá despacio tocando uno por uno».'},
        {e:'Ausencia de cardinalidad.', q:'Preguntar «¿Cuántos hay en total?» para que reconozcan que el último número nombrado indica la cantidad.'},
        {e:'Confusión con el número escrito: eligen la serie «123456» en vez del «6», o un número escrito al revés.', q:'Apoyarse en la banda numérica del aula: «¡Mirá la banda numérica! Busquemos ahí cuál es el número que representa esa cantidad».'}],
      bloqueos:'Reducir la cantidad de elementos o fragmentar la consigna para evitar la frustración: «No te preocupes, busquemos primero un fruto para este pichón. ¿Probamos de a uno?». Valorar sus avances e invitar a Kapi para brindar la pista visual del juego.',
      desacuerdos:'Transformar el desacuerdo en confrontación matemática invitando a la verificación: «Marcos dice que hay 7 y Sofía dice que hay 6. ¿De qué manera podemos comprobarlo juntos para estar seguros?».',
      convivencia:'Establecer la alternancia por roles claros en los subgrupos: «En este desafío uno cuenta los pichones en la pantalla y otro presiona el botón. En el siguiente intercambian los roles».',
      indicios:['Pasan de la percepción global o el tanteo al conteo organizado, tocando o señalando un elemento por vez.',
                'Utilizan el número dicho al final para recordar la cantidad cuando los pichones ya no están visibles.',
                'Reconocen que un grupo de objetos y la grafía numérica representan el mismo cardinal.'],
      acelerar:'Resuelven rápido por percepción visual directa, sin dudar: conviene pasar a cantidades mayores (7 a 10) o esconder la referencia.',
      pausar:'Recuentan varias veces el mismo grupo, se saltean números de la serie oral o eligen tarjetas al azar: conviene detenerse y recurrir al material concreto o a la banda numérica del aula.'
    },

    desconectada:{
      uso:'Reemplazo del módulo cuando no se lo puede usar (sin conectividad o sin dispositivos): en ese caso trabaja todo el grado con ella. También puede funcionar como estación autónoma en los subgrupos rotativos.',
      tipo:'Juego de mesa o cartas con material concreto: tarjetas de pichones, frutos de pindó (fichas, tapitas, semillas o bodoquitos de papel) y tarjetas con números. Todo está para imprimir en la solapa Materiales.',
      consignas:['Mirá los pichones de Tatarendy en la tarjeta. Contá cuántos hay y juntá en la canasta exactamente esa misma cantidad de frutos de pindó, sin que sobre ni falte ninguno.',
                 'Ahora un niño es el encargado de entregar los frutos a cada equipo que los pida. Tienen que ir hasta el canasto y pedirle los frutos que necesitan para que todos los pichones reciban uno, por medio de un mensaje: una tarjeta con el número, una de frutos o un dibujo propio.'],
      propuesta:'Juego «Los frutos de Tatarendy»: en parejas, un niño toma una tarjeta de pichones (de 5 a 10 para empezar; hasta 20 para avanzar) y el otro tiene que ir hasta la mesa de suministros a armar una colección equivalente de frutos con fichas o semillas, utilizando el conteo para recordar la cantidad. Luego confrontan la tarjeta del nido con una tarjeta numérica o de puntos del dado para validar.',
      maestra:[['Dinamiza y sostiene','«¡Vamos a alimentar a estos pichones hambrientos!»'],
               ['Garantiza la alternancia','Regula el intercambio de roles: quién busca los frutos y quién valida.'],
               ['Modera sin dar respuestas','«¿Cómo podemos comprobar juntos si trajiste los frutos exactos?»']],
      observar:['Si utilizan el conteo como memoria de la cantidad al desplazarse a buscar los frutos.',
                'Si establecen correspondencia uno a uno entre fichas y pichones.',
                'Si reconocen la equivalencia entre la cantidad de objetos, la configuración de puntos del dado y la grafía numérica escrita.']
    },

    cierre:{
      actividad:'Puesta en común e institucionalización (5 a 10 minutos). Funciona como repaso de estrategias y refuerzo: se reflexiona sobre cómo hicieron para recordar las cantidades y se guardan las conclusiones en un afiche que simula «el bolsito de Kapi».',
      preguntas:['¿Qué hicieron para acordarse de cuántos frutos buscar cuando los pichones ya no se veían en la pantalla o en la tarjeta?',
                 '¿En qué se parecen la tarjeta que tiene el número 6 y la que tiene los 6 puntitos del dado?'],
      aporte:'Retomá las respuestas y nombrá el saber: «Hoy aprendimos que contar nos sirve para recordar una cantidad cuando ya no la vemos, y que un mismo número, como el 6, se puede mostrar con dibujos, con puntos o escrito».',
      subgrupos:['Se comparan las distintas formas de resolver entre quienes usaron el módulo digital y quienes trabajaron en la mesa: «Los chicos de la pantalla contaron con el dedo y en las mesas usaron fichas. ¡De las dos formas llegaron a la misma cantidad!».',
                 'Un grupo eligió el 7 y otro eligió la carta con puntitos para comunicar los frutos que necesitaba: las dos representan la misma cantidad.'],
      registro:'Afiche colectivo «El bolsito de Kapi»: dibujo o pegado colectivo del número de la clase (por ejemplo, el 6 o el 7) rodeado por sus tres representaciones: la cantidad de frutos, los puntos del dado y la grafía numérica escrita.'
    },

    cuaderno:{
      consigna:'Dibujá de un lado los pichones de tu nido y del otro lado mostrá una forma distinta de esa misma cantidad.',
      momento:'Cierre, después de la puesta en común y de armar el bolsito de Kapi.',
      formato:'Dibujo de la colección, pegado de una fotocopia pequeña o tarjeta con los puntos del dado y escritura autónoma (o punteada) del número.',
      titulo:'¡Hoy ayudamos a Kapi y Tatarendy en los Esteros del Iberá!',
      frase:'Aprendimos que una misma cantidad se puede representar de distintas maneras (dibujos, puntos y números). ¡Preguntame cómo contamos hoy!'
    },

    materiales:{
      digitales:['Dispositivos: tablets o computadoras, una por pareja o subgrupo.',
                 'Audio: auriculares por pareja o parlantes para el aula.',
                 'Conectividad y acceso: conexión a internet (o el módulo cargado previamente para usar sin conexión) con el enlace o el código QR directo al módulo 1G-M01 «Tesoros en el Iberá».'],
      analogicos:['Cierre: un afiche para armar «El bolsito de Kapi» y marcadores. Para presentar a Kapi y Tatarendy al inicio alcanza con proyectar o mostrar la portada del módulo en un dispositivo.',
                  'Inicio y actividad sin pantalla: tarjetas de pichones de Tatarendy (de 5 a 20), tarjetas de frutos de pindó (de 5 a 20), tarjetas con números del 5 al 20 y frutos para recortar. Están en el cuadernillo para imprimir de esta misma solapa. Los frutos se pueden reemplazar por tapitas de botellas, semillas, botones o bodoquitos de papel.'],
      preparacion:['Verificación técnica: dispositivos cargados, sonido probado y módulo 1G-M01 abierto en la pantalla de inicio antes de la clase.',
                   'Organización del espacio: aula dispuesta por estaciones, con una mesa digital equipada y mesas con kits de materiales concretos para la actividad desconectada.'],
      bibliografia:[{ref:'Ministerio de Educación de la Nación. (2004). Núcleos de Aprendizajes Prioritarios (NAP): Matemática, 1.er ciclo, Educación Primaria. Buenos Aires, Argentina.', estado:'Verificada'}]
    }
  }
};
