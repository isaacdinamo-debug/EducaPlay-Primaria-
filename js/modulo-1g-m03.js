'use strict';
/* ======================================================================
   Módulo 3 de 1.º grado · 1G-M03 · En el camalotal (El viaje de Itá)
   ======================================================================
   Fuentes, en este orden (mismo criterio que 1G-M01 y 2G-M02):
   - Guía pedagógica docente revisada por el equipo (plantilla completa).
   - Mapa de Verbos revisado: ANTICIPAR, COMPARAR, REPRESENTAR.
   - Acompañar · Estar cerca (v2): las tapitas debajo del vaso.
   - El prototipo del juego (modulos/1G-M03-en-el-camalotal.html): lo que hace el
     niño en pantalla se describe como funciona hoy el juego, con las voces grabadas.
   El juego es un viaje continuo de seis paradas; la libreta de Kapi y las mariposas
   forman la actividad 4. Cada actividad se abre directo con ?p=peces | ranitas |
   patitos | cuadros | niebla. Los imprimibles (mazo de cartas de peces y fichas)
   están en materiales/cartas-y-fichas-en-el-camalotal.(html|pdf).
   16/12 (item 144, decisión de Isaac: el irupé no es propio del Iberá): donde la entrega decía «irupé» dice
   «camalote», en la guía (actividades 1 y 2 y el desafío de la clase) y en las 3 frases del juego («semillas de
   camalote», «flor de camalote», «ranitas del camalote»), con sus voces regrabadas con nuestro banco. */

MODS.camalotal = {
  id:'camalotal', codigo:'1G-M03', numero:3, grade:1, area:'mat',
  eje:'Número y Operaciones',
  cont:['Resolución de problemas de suma con los sentidos de juntar, agregar, completar y avanzar, por medio de diversas estrategias',
        'Estrategias no algorítmicas para sumar: conteo de a uno, sobreconteo y uso de dedos, dibujos y material concreto',
        'Representación simbólica de la suma con los signos + e ='],
  title:'En el camalotal', icon:'yacare',
  /* lo que se lee y se escucha al tocar el lugar en el mapa: para chicos de 1.º grado */
  blurb:'¡Itá, el yacaré, lleva a Kapi en su lomo para cruzar la laguna! Juntá regalos para los peces, las ranitas y los patitos, y llegá a la botella.',
  duration:'2 clases de 80 min',
  reward:{icon:'carta', name:'Un pedazo del mapa de Kapi'},
  activity:'Viaje por la laguna con Kapi, Itá y Tatarendy: juntar dos grupos, saber cuántos son y escribirlo con + e =.',
  kw:'suma sumar juntar agregar completar avanzar total conteo contar de a uno sobreconteo seguir contando dedos signo más igual mensaje de números libreta orden de los sumandos conmutativa peces ranitas patitos mariposas niebla camalotes botella Itá yacaré Kapi Tatarendy laguna pesca cartas fichas',
  html:'modulos/1G-M03-en-el-camalotal.html',
  imprimibles:{ver:'Ver las cartas y fichas', html:'materiales/cartas-y-fichas-en-el-camalotal.html', pdf:'materiales/cartas-y-fichas-en-el-camalotal.pdf',
    texto:'El mazo de cartas de peces (dorados, rojos, azules y verdes, del 1 al 9, con su dorso) y las fichas de peces para la “laguna”. Son para la actividad sin pantalla “Pesca en la laguna”. Se imprimen en cartulina A4 al 100 %; el dorso va del otro lado de cada hoja de cartas. Si no se puede imprimir, las cartas se hacen a mano y las fichas se reemplazan por tapitas o porotos.',
    items:[['materiales/img/1g03/carta-dorada.webp','Mazo de cartas de peces','4 palos del 1 al 9: dorados, rojos, azules y verdes'],
           ['materiales/img/1g03/dorso.webp','Dorso de las cartas','Una hoja, igual para todos los palos'],
           ['materiales/img/1g03/fichas.webp','Fichas de peces','54 por hoja, para la “laguna” de cada equipo'],
           [null,'Las hojas por separado','El mazo o las fichas solos, desde “Ver las cartas y fichas”','+']]},
  claveEstado:'educaplay_1G-M03_modulo',
  autoria:'Docentes: Vega Patricia, Galarza Patricia, Di Núbila Verónica y Romero Antonela.',

  /* ---------- las cinco actividades del módulo ---------- */
  stations:[
    { n:1, p:'peces', momento:'Situación disparadora',
      title:'Los peces que guían', pantalla:'Los peces',
      aim:'Reunir dos colecciones (5 peces y 3 que llegan) para anticipar cuántas semillas de camalote hacen falta, una para cada pez, usando el conteo de a uno o el sobreconteo.',
      historia:'Tatarendy vio desde el aire una botella del otro lado de la laguna: adentro puede haber un pedazo del mapa de Kapi. Itá lo lleva en su lomo y los peces, que conocen el paso entre los camalotes, se ofrecen a guiarlos. Kapi les quiere regalar una semilla de camalote a cada uno.',
      consigna:'¿Cuántas semillas hay que juntar? Una para cada pez.',
      enPantalla:'¿Cuántas semillas hay que juntar? Una para cada pez.',
      queHace:'Elige cuántas semillas hacen falta (8, 5 o 7). Después junta del agua justo esa cantidad tocando montoncitos de 1, 2 o 3 sin pasarse: la bolsita de Kapi tiene un marco de diez que muestra cuántas faltan. Al final reparte una semilla a cada pez para comprobar si alcanzó; si faltan, el juego pregunta cuántas más hay que juntar, y si sobran, lo muestra. Termina viendo escrita la suma 5 + 3 = 8.',
      termina:'Cuando cada pez tiene su semilla y aparece el mensaje 5 + 3 = 8.',
      relacion:'Es la apertura del viaje: pone en juego las estrategias espontáneas de los chicos para juntar dos grupos. Los mismos cuatro pasos (anticipar, juntar, repartir y ver la suma) se repiten con las ranitas y los patitos.' },
    { n:2, p:'ranitas', momento:'Exploración individual',
      title:'Las ranitas escondidas', pantalla:'Las ranitas',
      aim:'Reunir una colección que se ve (6 ranitas sobre el camalote) con otra que no se ve (3 ranitas bajo el agua, señaladas por burbujas) para anticipar cuántas flores hacen falta.',
      historia:'Más adelante, unas ranitas descansan sobre un camalote. Tres se asustan y saltan al agua: solo se ven sus burbujas. Kapi quiere darle una flor a cada ranita, también a las que se escondieron.',
      consigna:'¿Cuántas flores hay que juntar? Una para cada ranita, también para las que están escondidas.',
      enPantalla:'¿Cuántas flores hay que juntar? Una para cada ranita.',
      queHace:'Tiene que tener en cuenta las ranitas que no se ven. Elige la cantidad (9, 6 u 8), junta las flores del agua con la bolsita y las reparte: si solo contó las 6 que se ven, aparecen ranitas sin flor con un “?”, y el juego pregunta cuántas flores más hacen falta. Ve escrita la suma 6 + 3 = 9.',
      termina:'Cuando las nueve ranitas tienen su flor y aparece 6 + 3 = 9.',
      relacion:'Retoma el juntar de la actividad 1, pero ahora una de las partes no está a la vista. Prepara la reconstrucción del total con los patitos.' },
    { n:3, p:'patitos', momento:'Confrontación y puesta en común',
      title:'Los patitos que se fueron a explorar', pantalla:'Los patitos',
      aim:'Reconstruir el total de patitos (4 que se quedaron y 7 que se fueron) para saber cuántas lentejitas hacen falta, y comparar tres maneras de contar, una de ellas con un error.',
      historia:'Mamá pata llama a merendar, pero siete patitos se fueron a explorar y solo quedan cuatro. Kapi propone juntar lentejitas de agua, una para cada patito, también para los que se fueron.',
      consigna:'¿Cuántas lentejitas hay que juntar? Una para cada patito, también para los que se fueron.',
      enPantalla:'¿Cuántas lentejitas hay que juntar?',
      queHace:'Elige la cantidad (11, 4 o 7), junta las lentejitas y las reparte cuando vuelven todos los patitos. Después escucha cómo contó cada personaje: Kapi cuenta todos de a uno, Tatarendy se guarda el 7 “en la cabeza” y sigue contando (8, 9, 10, 11) e Itá empieza en el 7 y lo cuenta dos veces (7, 8, 9, 10). Elige las explicaciones que le sirven a mamá pata.',
      termina:'Cuando elige las explicaciones que sirven y mamá pata agradece: “Mis once patitos merendaron juntos”.',
      relacion:'Pone a la vista distintas estrategias para el mismo problema, que se ordenan y se escriben en la actividad 4.',
      confrontacion:[
        ['Kapi','Cuenta todos los patitos de a uno, desde el uno hasta el once.'],
        ['Tatarendy','Se guarda el 7 en la cabeza y sigue contando los que se quedaron: 8, 9, 10, 11 (sobreconteo).'],
        ['Itá (error frecuente)','Empieza en el 7 y lo vuelve a contar: 7, 8, 9, 10. Llega a 10. Conviene preguntar: “El 7 ya son los que se fueron, ¿cuál sigue?”.']] },
    { n:4, p:'cuadros', momento:'Sistematización',
      title:'La libreta de Kapi y las mariposas', pantalla:'La libreta de Kapi',
      aim:'Escribir con números y los signos + e = el mensaje de cada encuentro, y descubrir que si se cambia el orden de los grupos el total no cambia.',
      historia:'Kapi quiere guardar en su libreta lo que pasó con cada amigo de la laguna. Tatarendy le muestra dos signos para escribirlo. Más adelante aparecen mariposas en los camalotes, tres de un lado y seis del otro, que de pronto se cambian de lugar.',
      consigna:'Escribí el mensaje de números de cada encuentro. Después, ¿cuántas mariposas hay ahora? ¡Sin contar!',
      enPantalla:'Escribí el mensaje de números.',
      queHace:'En tres cuadros (peces, ranitas y patitos) toca números y signos para armar cada suma en los casilleros de la libreta. Tatarendy explica el signo más (“juntamos dos grupos”) y el igual (“después va cuántos son en total”). Con las mariposas escribe 3 + 6 = 9; cuando se cambian de lugar responde sin contar que siguen siendo 9. Por último, sabiendo que 4 + 7 = 11, responde cuánto da 7 + 4.',
      termina:'Cuando responde 7 + 4 = 11 y Tatarendy anuncia la misión final.',
      relacion:'Pasa de las formas personales de contar a un mensaje que todos entienden: juntar partes se escribe como suma. El orden de los sumandos queda disponible para la actividad 5.' },
    { n:5, p:'niebla', momento:'Producción y cierre',
      title:'La botella entre la niebla', pantalla:'La niebla',
      aim:'Avanzar de camalote en camalote hasta el 9 y averiguar cuántos faltan para llegar al 15, donde está la botella, cuando la niebla no deja ver los camalotes.',
      historia:'Una niebla cubre el último tramo de la laguna. Tatarendy alcanza a ver la botella en el camalote quince. Itá salta con Kapi de camalote en camalote.',
      consigna:'Estamos en el 9 y la botella está en el 15. ¿Cuánto falta para llegar?',
      enPantalla:'Estamos en el 9 y la botella está en el 15. ¿Cuánto falta?',
      queHace:'Toca el camalote que sigue para que Itá salte, del 1 al 9. Tatarendy duda (“seis… o siete… o cinco”) y el niño elige cuánto falta. Si se pasa o no llega, Kapi lo muestra y los camalotes del 10 al 15 brillan para contarlos. Con la respuesta correcta Itá da los seis saltos y aparece 9 + 6 = 15.',
      termina:'Cuando llegan a la botella: adentro está el pedazo del mapa y se ven todas las sumas que escribió en la libreta.',
      relacion:'Es el cierre del viaje: usa la suma en el sentido de avanzar y completar, y recupera en la libreta todo lo que se escribió en el camino.' }
  ],

  /* ---------- Aprendizajes en acción (Mapa de Verbos) ---------- */
  apr:[
    {verbo:'ANTICIPAR', otro:'RESOLVER',
     hace:'Anticipa cuántos regalos hacen falta para dos grupos de animales, los que se ven y los que no (ranitas escondidas, patitos que se fueron), junta justo esa cantidad y lo comprueba repartiendo uno a cada uno. Si faltan, averigua cuántos más necesita.',
     comprende:'Que juntar o agregar objetos de dos grupos distintos permite saber cuántos hay en total, con distintas formas de contar. Y que, para que alcance uno para cada uno, hay que tener en cuenta también a los que no se ven.',
     curricular:['Matemática · Eje Número y Operaciones · Operaciones con números naturales','Resolución de problemas que involucran la suma en el sentido de juntar, agregar y completar.']},
    {verbo:'COMPARAR', otro:'RELACIONAR',
     hace:'Compara las estrategias de los personajes para reconstruir cuántos patitos había antes de que algunos se alejaran. Detecta el error de un personaje que cuenta dos veces el número desde el que parte.',
     comprende:'Que un problema se puede pensar de distintas maneras válidas y que se puede averiguar el total a partir de las partes que quedaron y las que se fueron.',
     curricular:['Matemática · Eje Número y Operaciones · Estrategias de cálculo','Exploración de estrategias no algorítmicas y reconstrucción de la cantidad total (relación parte-todo).']},
    {verbo:'REPRESENTAR', otro:'IDENTIFICAR',
     hace:'Escribe en la libreta de Kapi el mensaje de números de cada encuentro, tocando los números y los signos + e = en los casilleros. Descubre que, si se cambia el orden de los grupos, el total no cambia.',
     comprende:'Que lo que pasa al juntar se puede escribir y comunicar con números y signos. Y que cambiar el orden de los números de una suma no cambia el total.',
     curricular:['Matemática · Eje Número y Operaciones · Escritura de la suma','Introducción a la escritura simbólica de la suma con los signos + e =. Uso intuitivo de la propiedad conmutativa.']}
  ],

  /* ---------- Estar cerca (Acompañar) ---------- */
  card:{
    idea:'Escondan unas tapitas debajo de un vaso, contándolas juntos, y pongan otras al lado. ¿Cuántas hay en total? Conversen cómo lo pensaron y levanten el vaso para comprobar.',
    consigna:'Pongan unas tapitas (o porotos, o botones) sobre la mesa y cuéntenlas juntos en voz alta. Después tápenlas con un vaso dado vuelta. Al lado del vaso, pongan otras tapitas que se vean. ¿Cuántas tapitas hay en total, contando las escondidas? Cuando lo hayan pensado, levanten el vaso y comprueben. Después cambien: el niño esconde y el adulto averigua.',
    tiempo:'10 minutos',
    con:'Un familiar o una persona cercana que acompañe.',
    materiales:'Porotos, botones, tapitas o piedritas (entre 15 y 20) y un vaso, una taza o un recipiente que no deje ver lo que hay adentro.',
    preguntas:['¿Cómo hiciste para saber cuántas hay sin levantar el vaso?',
               '¿Qué te ayudó a acordarte de cuántas había escondidas?',
               '¿Se te ocurre otra manera de averiguarlo?'],
    orientacion:'No es necesario decirle al niño cómo resolverlo. Si quiere volver a mirar debajo del vaso o contar con los dedos, está bien: es parte de cómo lo piensa. Podés preguntarle cómo lo pensó y, si no coincide con lo que hay, comprueben juntos levantando el vaso.',
    mas:'Pueden ir cambiando las cantidades: primero pocas (por ejemplo, 4 escondidas y 3 a la vista) y después más. También pueden probar qué pasa si esconden el grupo más grande o el más chico: ¿cuándo es más fácil averiguar el total? Quien esconde puede anotar en un papel, con números o dibujos, cuántas puso debajo del vaso, para no olvidarse.',
    aula:'Si quiere, puede contar en la escuela cómo jugaron y cómo hizo para saber cuántas había, o llevar el papel donde anotaron alguna jugada.',
    adapt:['Si hay poco tiempo: jueguen una sola ronda con pocas cantidades, 4 tapitas escondidas debajo del vaso y 3 a la vista.',
           'Si no hay objetos: jueguen con los dedos. Uno levanta algunos dedos, dice cuántos son y esconde esa mano detrás de la espalda; después muestra la otra mano. ¿Cuántos dedos hay en total? Al final muestran las dos manos para comprobar.'],
    voz:'Llevate este juego a casa: escondan tapitas debajo de un vaso, pongan otras al lado y averigüen cuántas hay en total.',
    /* Bloque B: para el equipo, no se muestra a las familias */
    equipo:{
      retoma:'Anticipa la situación central del módulo: juntar dos colecciones para saber cuántos hay en total cuando una no se ve (en el juego, las ranitas escondidas y los patitos que se fueron; en la actividad sin pantalla, la carta boca abajo de “Pesca en la laguna”).',
      cotidiano:'Los juegos de adivinar y de esconder que se juegan en familia, y los objetos de la cocina que se guardan en vasos, tazas o frascos.',
      hace:'Averigua cuántos objetos hay en total cuando una parte está escondida y otra a la vista, explica cómo lo pensó y lo comprueba levantando el vaso.',
      verbo:'ANTICIPAR',
      escuela:'En la actividad de inicio, la docente invita a contar cómo jugaron en casa y registra en el pizarrón las estrategias que aparecen, sin decir cuál es mejor. Se retoman después con los patitos y en “Pesca en la laguna”.'
    }
  },

  /* ---------- Guía docente: orientaciones didácticas ---------- */
  guia:{
    duracion:'2 clases de 80 minutos',
    referencias:'De acuerdo con el Diseño Curricular Jurisdiccional de la Provincia de Corrientes (Educación Primaria, Primer Ciclo), la propuesta se vincula con el eje Número y Operaciones, subeje suma y resta: resolución de problemas con los significados más sencillos de la suma y la resta (juntar, agregar, ganar, avanzar, separar, quitar, perder y retroceder) por medio de diversas estrategias; exploración de estrategias no algorítmicas (conteo término a término, sobreconteo, memorización de mojones) con distintos soportes (dedos, dibujos, material manipulable); y representación simbólica de la suma incorporando los signos + e =. En este módulo se trabaja la suma apoyada en problemas que le dan sentido, habilitando la exploración y la comparación de estrategias antes de los procedimientos algorítmicos.',
    proposito:'Que los chicos resuelvan problemas con distintos sentidos de la suma (juntar, agregar, completar y avanzar), construyendo de a poco estrategias de cálculo y relaciones entre los números y la operación.',
    objetivos:['Resuelve situaciones de juntar, agregar, completar y avanzar, y explica su estrategia (conteo, sobreconteo, cálculo mental).',
               'Identifica el procedimiento que usó y reconoce que un mismo problema admite distintas formas de resolución.',
               'Usa los signos + e = para registrar las operaciones asociadas a lo que hizo.'],
    esperado:'Que los chicos anticipen el total al reunir dos colecciones, aun cuando una de ellas no se vea, que empiecen a seguir contando desde un número que ya conocen y que escriban la suma con + e =.',

    inicio:{
      pone:'el juntar dos grupos con objetos del aula',
      relacion:'Introduce la situación de reunir colecciones en el contexto de los Esteros del Iberá con una charla grupal: cómo se puede anticipar el total al juntar dos grupos, recuperando lo que los chicos viven en su casa, sin escritura ni cuentas formales.',
      variante:'Uso simultáneo, con el grupo total.',
      mediacion:'Sostené la atención del grupo total, guiá la observación inicial y hacé preguntas abiertas que inviten a contar y a pensar en voz alta antes de entrar a la plataforma.',
      opcionA:'Si hicieron en casa la propuesta de Estar cerca, empezá en ronda: “¿Cómo supieron cuántas tapitas había en total? Cuando levantaron el vaso y contaron, ¿coincidió con lo que habían dicho?”. Anotá en el pizarrón las formas de contar que aparezcan, sin decir cuál es mejor.',
      opcionB:'Entrá al aula con un morral gastado, parecido al de Kapi. Guardá adentro 7 lápices y después otros 4. Preguntá si los lápices del morral alcanzan para los chicos de una mesa y pediles que averigüen cuántos hay en total. Cada grupo puede anotar en una hoja lo que necesite (dibujos o números). Después comparten sus anotaciones y verifican juntos sacando los lápices del morral.',
      materialesInicio:'Un morral o bolso, 11 lápices (7 y 4), hojas en blanco y un lápiz por grupo.',
      desafio:'Presentá a Kapi el carpincho, a Itá el yacaré y a Tatarendy la guacamaya roja: “¡Chicos! Tatarendy voló sobre los Esteros del Iberá y vio una botella flotando del otro lado de la laguna. ¡Kapi cree que adentro hay un pedazo de su mapa! Itá lo va a llevar en su lomo, pero el camino entre los camalotes cambia todos los días. Los peces conocen el paso y se ofrecieron a guiarlos. Kapi quiere regalarle una semilla de camalote a cada pez: ¿nos ayudan a saber cuántas semillas hay que juntar?”.',
      preguntas:['¿Alcanzarán estos lápices para todos los chicos de esta mesa? ¿Y para los de esta fila? ¿Cómo podemos averiguarlo?',
                 '¿Cómo podemos saber cuántos lápices hay en total en el morral?'],
      consigna:'Kapi quiere darle un lápiz a cada compañero de esta mesa. ¿Le alcanzan los que tiene en el morral? ¿Cuántos lápices hay en el morral?',
      observar:['Si cuentan de a uno, si usan los dedos como apoyo o si siguen contando desde uno de los grupos.',
                'Qué dudas aparecen al juntar los dos grupos, para ajustar las ayudas en el desarrollo.'],
      puente:'Ya sabemos juntar dos grupos para saber cuántos hay. ¡Ahora vamos a la laguna! Itá y Kapi necesitan ayuda para cruzar entre los camalotes.',
      despues:'A partir de esta primera resolución colectiva, el grupo queda listo para recorrer el módulo. Podés seguir las cinco actividades en orden o abrir directamente la que elegiste para tu clase.'
    },

    desarrollo:{
      propuesta:'El viaje de Itá: un recorrido continuo con seis paradas, que se ven en el mapita de arriba de la pantalla, agrupadas en cinco actividades. En las tres primeras (peces, ranitas y patitos) el juego sigue siempre los mismos pasos: anticipar cuántos regalos hacen falta, uno para cada animal; juntar del agua justo esa cantidad con montoncitos de 1, 2 o 3 sin pasarse (la bolsita de Kapi tiene un marco de diez que muestra cuántos faltan); repartir uno a cada animal para comprobar si alcanzó, y ver escrita la suma.',
      duracion:'25 a 30 minutos.',
      organizacion:'Con pocos dispositivos: un subgrupo juega en las pantallas mientras el resto del grado hace la actividad sin pantalla; a los 12 o 15 minutos rotan, para que todos pasen por las dos. Con un único dispositivo: proyectá el módulo para toda el aula y repartí roles que rotan en cada parada. Un chico o una pareja hace de “Itá” y pasa a tocar la pantalla; un subgrupo hace de “Kapi” y representa la situación con tapitas o dedos en el banco; otro subgrupo hace de “Tatarendy”, mira con atención, valida el mensaje de números y canta el conteo en voz alta.',
      docente:['En el grupo digital: circular y observar las estrategias (conteo de a uno, sobreconteo, uso de dedos).',
               'Ante un bloqueo de más de 10 a 20 segundos, no dar la respuesta: orientar hacia las ayudas del módulo (el botón AYUDA, tocar los animales para numerarlos, la bolsita que indica cuántos faltan, los “?” sobre los animales sin regalo, los camalotes que brillan en la niebla).',
               'En el grupo sin pantalla: dinamizar el juego con preguntas (“¿Cuántos avanzamos? ¿Qué signo usamos para unirlos? ¿Alcanzan para todos? ¿Cuántos faltan?”), cuidar la rotación de turnos y sostener el relato de la laguna.'],
      relanzar:['¡Atención! Tatarendy vio algo brillante entre los camalotes. ¡Es una botella! ¿Qué tendrá adentro? Ayuden a Kapi e Itá a llegar.',
                'Miren las ranitas y los patitos… ¿qué pasó ahí? ¿Se juntaron o se fueron? ¡Vamos a ver cómo sigue el camino!'],
      profundizar:['Si la bolsita dice “Faltan 4”, ¿qué montoncitos te sirven para llegar justo?',
                   '¿Cómo supiste cuántos regalos había que traer? ¿Contaste también a los que no se ven?',
                   '¿Contaste de a uno o empezaste a contar desde los que ya sabías que estaban?',
                   'Uno de los personajes contó 10 patitos. ¿Tiene razón? ¿Qué habrá pasado?'],
      errores:[
        {e:'Volver a contar desde el uno al agregar un grupo.', q:'No es un error sino un procedimiento espontáneo, pero conviene que avancen. Si después de las primeras paradas no aparece otra forma, invitá a “guardar en la cabeza” el número del primer grupo y seguir contando desde ahí (por ejemplo, desde el 7 de los patitos).'},
        {e:'Tener en cuenta solo una de las partes (5 semillas para los peces, 6 flores sin las ranitas escondidas, 4 o 7 lentejitas para los patitos).', q:'Ayudalos a juntar con las manos, en el aire o en el banco, los que se quedaron con los que se fueron, para rearmar el grupo completo antes de elegir. En el juego, el reparto lo hace visible: los animales sin regalo aparecen con un “?”.'},
        {e:'Pasarse al juntar del agua.', q:'Invitalos a mirar cuántos cuadraditos vacíos quedan en la bolsita antes de elegir el montoncito.'},
        {e:'Contar dos veces el número de partida al sobrecontar (como Itá: “7, 8, 9, 10”).', q:'Retomá la explicación de Tatarendy, que se guarda el 7 “en la cabeza” y sigue desde el 8: “El 7 ya son los que se fueron. ¿Cuál sigue?”.'}],
      bloqueos:'Si un chico no responde o deja de jugar, recurrí a las ayudas del entorno y de los personajes: usar los dedos, tocar AYUDA para escuchar una pista de Tatarendy, tocar los animales para que se numeren de a uno, contar las burbujas de las ranitas escondidas o mirar en la bolsita cuántos faltan.',
      desacuerdos:'Aprovechá las diferencias de resultados o de caminos para comparar estrategias: “Miren cómo lo pensó Kapi, contando todos los patitos de a uno, y cómo lo pensó Tatarendy, guardándose el 7 y siguiendo con los que se quedaron. ¿Llegaron al mismo número? Vamos a comprobarlo”. También pueden analizar el error de Itá.',
      convivencia:'Repartí roles claros al compartir el dispositivo: uno es “Itá” y toca la pantalla, otro es “Tatarendy” y cuenta y observa desde afuera. Cambian en cada parada.',
      indicios:['Anticipan el resultado sin contar todos los elementos desde cero.',
                'Usan de forma espontánea el sobreconteo: parten del número de un grupo y siguen contando el otro, como Tatarendy.',
                'Usan solos el signo + para unir partes y el = para decir el total al armar los mensajes.',
                'Reconstruyen el total a partir de las partes que quedaron y las que se fueron (ranitas, patitos).',
                'Responden sin contar en el desafío de las mariposas (3 + 6 y 6 + 3) y en 7 + 4 a partir de 4 + 7 = 11.',
                'Usan el marco de diez de la bolsita para saber cuántos faltan y eligen montoncitos que llegan justo.'],
      acelerar:'Si resuelven con facilidad los primeros encuentros y arman los mensajes sin dificultad, avanzá hacia la niebla y la búsqueda de la botella, dejando que exploren las estrategias por su cuenta.',
      pausar:'Si buena parte del grupo se traba más de 20 segundos al reconstruir cuántas ranitas o patitos había, hacé una pausa colectiva: volvé a las burbujas o dramatizá la situación con objetos reales sobre el banco.'
    },

    desconectada:{
      uso:'Complemento, en subgrupos que rotan, o reemplazo cuando no hay dispositivos o conectividad en el aula.',
      tipo:'Juego de cartas: “Pesca en la laguna”. Por equipo de 4 chicos: un mazo de cartas de peces, una “laguna” (un plato, una bandeja o una tapa de caja con 40 fichas de peces) y una hoja, la “libreta del pescador”, con un lápiz por chico. Las cartas y las fichas están para imprimir en la solapa Materiales.',
      consignas:['Al empezar la ronda, cada uno toma una carta, la mira y la deja boca abajo: son los peces que ya tiene en su canasta. En su turno, tira al centro otra carta boca arriba: son los peces que pesca. Tiene que recoger de la laguna, de una sola vez, una ficha para cada pez, los que tenía y los que pescó. Si no se acuerda cuántos tenía, puede levantar su carta y volver a mirar. Para comprobar, da vuelta su carta y pone una ficha sobre cada pez de las dos cartas: si alcanzaron justo, se queda con las fichas; si no, las devuelve. En la libreta anota los peces que tenía, los que pescó y el total. Gana quien recogió más peces.',
                 'Para avanzar: las reglas son las mismas, pero ya no se puede volver a mirar la carta boca abajo. Si alguien la levanta antes de sacar las fichas, pierde el turno.'],
      propuesta:'El juego retoma lo de las primeras paradas del módulo. Como con los peces, hay que juntar dos colecciones para saber cuántos son. Como con las ranitas escondidas y los patitos que se fueron, una colección no se ve: la carta boca abajo cumple el papel de las burbujas. Aparecen las estrategias que discuten Kapi, Tatarendy e Itá: contar todo desde el uno, guardarse el número y seguir contando, y el error de contar dos veces el número de partida. Recoger las fichas de una sola vez y comprobar es la misma lógica que juntar los regalos y repartirlos. La libreta del pescador cumple la función de la libreta de Kapi: registrar lo que pasó, y ahí aparece la escritura de la suma.',
      maestra:[['Acompaña el juego','Circula por los grupos, se asegura de que se entiendan las reglas y de que las fichas se recojan de una sola vez. Si un grupo tiene dificultades, puede usar primero solo las cartas del 1 al 5.'],
               ['Pregunta sin dar la respuesta','No dice si la cantidad está bien o mal: deja que la comprobación con las cartas lo muestre. “¿Cómo supiste cuántas fichas sacar?”, “Si tenías 6 escondidos, ¿hace falta contarlos otra vez? ¿Desde qué número seguís?”, “¿Conviene empezar por los que tenías o por los que pescaste?”.'],
               ['Ante el error de repetir el número','Si cuentan “6, 6, 7, 8…”, pregunta: “El 6 ya son los peces que tenías. ¿Cuál sigue?”.'],
               ['Pone en común las libretas','Después de la primera ronda muestra algunas libretas: “¿Con cuál de estas anotaciones se entiende cuántos peces tenía, cuántos pescó y cuántos recogió?”. A partir de ahí presenta o retoma la escritura con los signos (6 + 3 = 9).'],
               ['Decide cuándo avanzar','Pasa al momento en que ya no se puede mirar la carta cuando la mayoría recuerda el número. A los que avanzan rápido les propone: “Necesitás 10 fichas: ¿cuántas más tenés que sacar?”.']],
      observar:['Cómo hallan el total: si cuentan todos los peces desde el uno o si parten del número de la carta y siguen contando.',
                'Desde dónde empiezan: si parten de la carta con más peces.',
                'Errores frecuentes: contar dos veces el número de partida, olvidarse de los peces escondidos o recoger solo los que pescaron.',
                'Cómo cambian las anotaciones de la libreta: dibujos, números sueltos o la escritura con + e =.']
    },

    cierre:{
      actividad:'Plenario breve (5 a 10 minutos). Funciona como refuerzo y aplicación de las estrategias para juntar colecciones que se trabajaron en la pantalla y con el juego de cartas.',
      preguntas:['Cuando había grupos distintos de peces o de ranitas, ¿cómo hacíamos para saber el total sin contar todo de nuevo desde el principio?',
                 '¿Cómo supieron si los regalos alcanzaban para todos?'],
      aporte:'Retomá las palabras de los chicos y las anotaciones de los pescadores o de la libreta de Kapi, y nombrá el saber: “Hoy vimos que, cuando juntamos dos grupos para saber cuántos hay en total, como hicieron Kapi y Tatarendy con los animales de la laguna, estamos sumando. Podemos usar el signo + para escribirlo y seguir contando desde un número para contar más rápido”. Entre todos, escriban con + e = algunas anotaciones de los pescadores.',
      subgrupos:['Comparen las estrategias de los equipos: quienes contaron de a uno y quienes siguieron contando con un número guardado en la cabeza.',
                 'Destaquen que, sin importar el camino o el orden (5 + 3 o 3 + 5), el total es el mismo.'],
      registro:'Afiche mural “Nuestros descubrimientos en la laguna de Kapi”, armado por dictado al docente, con algunas tarjetas de los mensajes de números de la jornada (peces, ranitas y patitos).'
    },

    cuaderno:{
      consigna:'Dibujá la escena que más te gustó de la laguna (los peces, las ranitas o los patitos) y escribí el mensaje de números con + e = que usaste para saber cuántos regalos hacían falta (por ejemplo, 5 + 3 = 8 o 4 + 7 = 11).',
      momento:'Cierre.',
      formato:'Dibujo propio con la escritura del mensaje de números.',
      titulo:'¡Hoy ayudamos a Kapi, Itá y Tatarendy a cruzar los camalotes juntando grupos!',
      frase:'Preguntale en casa cómo hizo para saber cuántos regalos había que juntar para cada animal, y jueguen a averiguar el total de dos grupos de tapitas, como en la propuesta Estar cerca. Anoten en una hoja las sumas que les salieron.'
    },

    materiales:{
      digitales:['Dispositivos (netbooks, tablets o celulares) por pareja o por grupo, o un proyector o pantalla interactiva para el grupo total.',
                 'Conexión a internet, o el módulo descargado antes de la clase.',
                 'Enlace o código QR del módulo 3 de EducaPlay Primaria.',
                 'Audio: parlantes del aula o auriculares para escuchar a Kapi, Itá y Tatarendy.'],
      analogicos:['Inicio: un morral o bolso con 11 lápices, hojas blancas y lápices.',
                  'Actividad sin pantalla: por equipo, un mazo de cartas de peces, unas 40 fichas de peces y una hoja para la libreta del pescador. Están en el cuadernillo para imprimir de esta solapa; si no se puede imprimir, las cartas se hacen a mano y las fichas se reemplazan por tapitas.',
                  'Cierre: un afiche para el registro colectivo y marcadores.'],
      preparacion:['Dejá espacio libre en las mesas para trabajar en subgrupos.',
                   'Antes de la clase: dispositivos con carga, el enlace o el QR probado y el módulo 3 abierto en la pantalla.'],
      bibliografia:[{ref:'Ministerio de Educación de la Nación. (2004). Núcleos de Aprendizajes Prioritarios: Matemática. 1.er ciclo, Educación Primaria.', estado:'Verificada'},
                    {ref:'Broitman, C. (1999). Las operaciones en el primer ciclo: aportes para el trabajo en el aula. Novedades Educativas.', estado:'Verificada'},
                    {ref:'Saiz, I., & Parra, C. (2021). Hacer matemática juntos 1. Estrada.', estado:'Verificada'}]
    }
  }
};
