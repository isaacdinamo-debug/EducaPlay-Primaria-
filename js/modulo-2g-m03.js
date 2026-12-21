'use strict';
/* ======================================================================
   Módulo 3 de 2.º grado · Lengua · Adivina adivinador
   ======================================================================
   Fuentes: el Documento para Desarrollo Digital v1.0 del módulo, con sus
   Orientaciones didácticas (sección 11), Estar cerca (12) y Mapa de Verbos (13),
   y el juego tal como funciona hoy (modulos/2G-M03-adivina-adivinador.html),
   con las correcciones del 14/12 y las voces grabadas.
   Cada actividad se abre directo con ?p=P1-01 … P5-01. Los imprimibles
   (tarjetas de personajes, cartas de desafío, versos para “Pasamona” y la
   ficha del cuaderno) están en materiales/tarjetas-adivina-adivinador.(html|pdf). */

MODS.adivinanzas = {
  id:'adivinanzas', codigo:'2G-M03', numero:3, grade:2, area:'len',
  eje:'Práctica de la oralidad',
  cont:['Escucha, comprensión y disfrute de poesías, coplas, canciones, adivinanzas y otros géneros poéticos orales',
        'Identificación de recursos sonoros (rima, aliteraciones) en adivinanzas',
        'Características propias de las adivinanzas: pistas, pregunta final y rima'],
  title:'Adivina adivinador', icon:'brote',
  /* lo que se lee y se escucha al tocar el lugar en el mapa: para chicos de 2.º grado */
  blurb:'¡El monte esconde secretos! Escuchá las adivinanzas, descubrí qué animal se esconde y armá tu propia adivinanza para Mbyja, la yarará.',
  duration:'20 min',
  reward:{icon:'carta', name:'Un pedacito del mensaje perdido'},
  activity:'Aventura por el monte con Kapi, Yvy y Tatarendy: resolver adivinanzas, distinguirlas de un versito, encontrar palabras que riman y armar una adivinanza propia.',
  kw:'adivinanza adivinanzas adivinar pistas pregunta rima riman suenan parecido versito verso copla oralidad escuchar Morotí oso hormiguero yacaré mona carayá aguará guazú garza tero Mbyja yarará luciérnagas mburucuyá pajas coloradas Yvy Tatarendy',
  html:'modulos/2G-M03-adivina-adivinador.html',
  imprimibles:{ver:'Ver las tarjetas', html:'materiales/tarjetas-adivina-adivinador.html', pdf:'materiales/tarjetas-adivina-adivinador.pdf',
    texto:'Las tarjetas de personajes del monte para el inicio “Escuchá, escuchá” (y dos en blanco para dibujar un animal nuevo), las cartas de desafío (“Con rima”, “Con 4 pistas”, “Con pregunta”, “Con el nombre escondido” y un comodín), las tarjetas de versos para el juego “Pasamona” y la ficha del cuaderno con la adivinanza para Mbyja. Se imprimen en A4 al 100 %; en cartulina duran más.',
    items:[['materiales/img/2g03/hoja-personajes.webp','Tarjetas de personajes','12 tarjetas: 10 personajes y 2 en blanco'],
           ['materiales/img/2g03/hoja-desafios.webp','Cartas de desafío','9 naipes para hacer más difícil el juego'],
           ['materiales/img/2g03/hoja-versos.webp','Versos para “Pasamona”','6 adivinanzas y 3 versitos “tramposos”'],
           ['materiales/img/2g03/hoja-ficha.webp','Ficha para el cuaderno','La adivinanza para Mbyja, dos por hoja']]},
  claveEstado:'educaplay_2G-M03_modulo',
  autoria:'Docentes: Romero Victoria Beatriz, Lator Elena y Centurión Daniela. Especialista: Passicot Natalia.',

  /* ---------- las cinco actividades del módulo ---------- */
  stations:[
    { n:1, p:'P1-01', momento:'Situación disparadora',
      title:'El secreto entre las pajas coloradas', pantalla:'Las pajas coloradas',
      aim:'Reconocer, entre cuatro opciones, al animal al que se refiere una adivinanza, a partir de las pistas que escucha.',
      historia:'Kapi e Yvy buscan otro pedacito del mensaje perdido. De pronto, las pajas coloradas les cierran el camino: para abrirlas, hay que adivinar.',
      consigna:'Escuchá y elegí.',
      enPantalla:'Escuchá y elegí.',
      queHace:'Escucha la adivinanza “Tengo hocico muy flaquito, busco hormigas, ¡qué apetito! ¿Quién soy?” en un cartel tallado, con las palabras que se resaltan al ritmo de la voz, y elige entre cuatro tarjetas sin palabras: Morotí (el oso hormiguero), la aguará guazú, el yacaré y la mona carayá. Si toca otro animal, ese animal le contesta con su propia voz por qué no es él (la aguará: “Yo también tengo hocico largo, pero no busco hormigas”; el yacaré: “¡Mi hocico no es flaquito!”; la mona: “Tengo hocico, pero es redondeado”) y puede volver a escuchar la adivinanza las veces que quiera.',
      termina:'Cuando elige a Morotí: el oso hormiguero sale de la tarjeta (“¡Sí, soy yo! ¡Me encantan las hormigas!”), las pajas se abren y se enciende la primera tortuguita del mensaje.',
      relacion:'Es la primera actividad: instala la idea de que una adivinanza se resuelve con pistas, sin nombrarla todavía. En la actividad 2 se hace lo mismo sin tarjetas de opciones.' },
    { n:2, p:'P2-01', momento:'Exploración individual',
      title:'Lo que se esconde entre las sombras', pantalla:'Las sombras',
      aim:'Encontrar por su cuenta, entre seis formas parecidas, al animal que describe una adivinanza, usando las pistas y sin tarjetas de opciones.',
      historia:'El camino sigue por un sendero de atardecer con muchas sombras. Algo se esconde en la orilla del agua y hay que escuchar bien para descubrirlo.',
      consigna:'Tocá donde se esconde.',
      enPantalla:'Tocá donde se esconde.',
      queHace:'Escucha “Mi boca es grande y mi piel muy dura, asusto a todos con mi figura. ¿Quién soy?” y busca en el paisaje entre seis formas: un tronco caído, una piedra, un carpincho entre los pastos, una garza, un tronco corto y rugoso, y el yacaré semisumergido, con solo los ojos afuera. Cada forma que no es reacciona a su manera (la garza estira el cuello, el carpincho mastica, el tronco se mueve) y Kapi se rasca la oreja, sin sonido de error. Cada tres intentos, el narrador propone escuchar la adivinanza otra vez. El juego guarda el orden de las formas que exploró.',
      termina:'Cuando toca al yacaré: asoma del agua, parpadea como quien se despierta de la siesta y se hace a un lado.',
      relacion:'Retira la ayuda de las tarjetas de la actividad 1: el chico sostiene las pistas por su cuenta. Quien llega a la actividad 3 ya resolvió dos adivinanzas distintas y puede empezar a preguntarse qué tienen en común.' },
    { n:3, p:'P3-01', momento:'Confrontación y puesta en común',
      title:'Tres maneras de contar el mismo secreto', pantalla:'La enredadera de mburucuyá',
      aim:'Comparar tres textos breves sobre el mismo animal (dos adivinanzas y un versito con rima que no es adivinanza) y decidir cuáles dejan adivinar y cuál ya dice quién es.',
      historia:'Tatarendy se suma a Kapi e Yvy frente a una enredadera de mburucuyá. Cada fruta guarda pistas sobre una amiga del monte: dos son adivinanzas y una es solo un versito.',
      consigna:'Tocá una fruta y escuchá su versito. ¿Es una adivinanza o es solo un versito?',
      enPantalla:'Tocá una fruta y escuchá su versito.',
      queHace:'Toca cada una de las tres frutas y Tatarendy le lee lo que guarda: “De rama en rama voy saltando, con mi colita me voy colgando. ¿Quién soy?”, “¡Mona, monita carayá, qué contenta que está!” y “Vivo arriba, entre las hojas, como un acróbata sin red. ¿Quién soy?”. Después de cada una decide con dos tarjetas: “Es una adivinanza” (con el signo de pregunta) o “Es solo un versito” (con el “¡Es…!”). Si acierta, Tatarendy explica por qué (“Da pistas… no dice el nombre y termina preguntando”); si no, lo invita a volver a escuchar: “¿Nos pide que adivinemos o ya nos dice de quién se trata?”. La fruta queda marcada con su respuesta.',
      termina:'Cuando las tres frutas están marcadas: la enredadera se abre, aparece la mona carayá y Tatarendy cierra la idea en un cartel con dos íconos: la adivinanza da pistas y termina con una pregunta; el versito ya dice quién es.',
      relacion:'Parte de las dos adivinanzas ya resueltas. Ahora se mira cómo está hecho el texto y no solo cuál es la respuesta. Deja planteadas dos ideas, la rima y las pistas con pregunta, que la actividad 4 organiza y nombra.',
      confrontacion:[
        ['Idea de Yvy','Las pistas y la pregunta final son lo que deja adivinar. Sirve aunque el texto no rime, como “Vivo arriba, entre las hojas…”.'],
        ['Idea de Kapi','La rima hace que el texto suene a adivinanza y ayuda a recordarlo, pero sola no alcanza para adivinar.'],
        ['Error frecuente','Pensar que “si rima, es una adivinanza”, porque la rima es lo primero que se escucha. El versito de la mona rima, pero no tiene pistas ni pregunta y ya nombra al animal. No se señala a nadie como equivocado: es una idea que se pone a prueba.']] },
    { n:4, p:'P4-01', momento:'Sistematización',
      title:'El puente de las palabras que suenan parecido', pantalla:'El puente de las luciérnagas',
      aim:'Reconocer los pares de palabras que riman en las adivinanzas ya conocidas y nombrar la estructura de la adivinanza: pistas que no dicen el nombre, una pregunta al final y, muchas veces, rima.',
      historia:'El sol ya empieza a esconderse. Para cruzar el desnivel hay un tronco, pero está muy oscuro. Las luciérnagas pueden iluminar el paso si escuchamos las palabras que guardan.',
      consigna:'Tocá las luciérnagas y escuchá las palabras. Después elegí dos que suenen parecido al final para que iluminen el camino.',
      enPantalla:'Tocá las luciérnagas y escuchá las palabras.',
      queHace:'Primero vuelve a escuchar la adivinanza de Morotí y nota que “flaquito” y “apetito” suenan parecido al final. Después toca seis luciérnagas, cada una con una palabra de las adivinanzas que ya escuchó (flaquito, apetito, dura, figura, saltando, colgando), que aparecen en un orden distinto en cada partida. Cada par que suena parecido ilumina un tramo del tronco. Al cruzar se nombra la rima. Por último completa una adivinanza nueva: “Con mis patas largas pesco en la laguna, y tengo plumas blancas como la…”, eligiendo entre luna, nube y leche. Si elige otra palabra, el narrador lee las dos juntas (“laguna… nube”) para que escuche si suenan parecido. Al final toca la respuesta: la garza.',
      termina:'Cuando el tronco brilla de punta a punta, completa la adivinanza de la garza y escucha el resumen: “Ya conocés las tres claves para armar una adivinanza: pistas que no dicen el nombre, una pregunta al final y, si querés, rima”.',
      relacion:'Integra las dos ideas de la actividad 3 con los pares flaquito/apetito, dura/figura y saltando/colgando. Deja disponible lo necesario para armar una adivinanza propia.' },
    { n:5, p:'P5-01', momento:'Producción y cierre',
      title:'Un secreto para dejar entrar', pantalla:'El hueco del ombú',
      aim:'Armar una adivinanza cuya respuesta es la yarará, combinando pistas y un cierre con rima, y reconocer las dos palabras que riman.',
      historia:'Al otro lado, el sendero sube hasta un ombú muy grande. En el hueco de la base espera Mbyja, la yarará: para dejarlos pasar, le tienen que decir una adivinanza en la que la respuesta sea ella, sin decir su nombre.',
      consigna:'Primero tocá y escuchá una opción de la lista de Pistas y de la lista Cierre con rima. Después, tocá las dos palabras que riman.',
      enPantalla:'Armá tu adivinanza para Mbyja.',
      queHace:'Arma la adivinanza con dos bandejas. En Pistas elige entre “gruesa y parda”, “manchada y atenta” y “silenciosa y paciente” (y dos que no sirven para Mbyja: “peluda y saltarina”, “verde y voladora”). En Cierre con rima elige entre “me deslizo como un rizo”, “me enrosco al sol como un caracol” y “me escondo en un hueco hondo” (y dos que no sirven: uno que no rima y otro que rima pero no le corresponde, porque Mbyja no vuela). Cada opción se escucha al tocarla y aparece en un orden distinto en cada partida. Con LISTO escucha su adivinanza completa (son nueve combinaciones posibles) y después toca en el cartel las dos palabras que riman.',
      termina:'Cuando toca las dos palabras que riman: Tatarendy dice “¡La respuesta es la yarará!”, Mbyja acepta la adivinanza y se desenrosca, Kapi encuentra el pedacito del mensaje (“El agua sube por el bañado”) y se gana el collar de las adivinanzas.',
      relacion:'Es la última actividad: pone en práctica la rima y la estructura que se nombraron en la actividad 4. Deja la adivinanza lista para futuras propuestas de lectura y producción de textos breves.' }
  ],

  /* ---------- Aprendizajes en acción (Mapa de Verbos) ---------- */
  apr:[
    {verbo:'ADIVINAR', otro:'INFERIR',
     hace:'Adivina qué animal se esconde detrás de las pajas coloradas, entre las sombras o en la enredadera de mburucuyá, a partir de las descripciones que escucha, y deja de lado los textos “tramposos” que dicen la respuesta antes de tiempo.',
     comprende:'Puede empezar a comprender que para jugar a adivinar el texto tiene que guardar un secreto, con pistas y una pregunta, y que los versos que solo riman no dejan jugar.',
     curricular:['Lengua · Comprensión','Comprensión de textos poéticos y juegos de palabras breves, distinguiendo las intenciones lúdicas del texto (ocultar o revelar).']},
    {verbo:'IDENTIFICAR', otro:'COMPARAR',
     hace:'Identifica y empareja palabras que suenan parecido al final, como flaquito y apetito o dura y figura, para iluminar el tronco del monte. Compara los textos de las frutas de mburucuyá y separa los que dan pistas y preguntan del que ya dice quién es.',
     comprende:'Puede empezar a comprender que los textos tienen recursos sonoros y que jugar con el final de las palabras hace que los versos rimen y suenen mejor.',
     curricular:['Lengua · Práctica de la oralidad','Identificación de recursos sonoros (rima) en una amplia gama de textos líricos, como las adivinanzas.']},
    {verbo:'PRODUCIR', otro:'ESCUCHAR',
     hace:'Produce una adivinanza propia para la yarará Mbyja, combinando una pista sobre cómo es y un cierre con rima, y escucha con atención los versos para captar el ritmo de las rimas.',
     comprende:'Puede empezar a comprender que una adivinanza necesita varias pistas y una pregunta final (¿Quién soy?), y que eso la diferencia de un versito común.',
     curricular:['Lengua · Práctica de la oralidad y escritura','Participación en situaciones de producción de textos líricos breves con intención lúdica y recursos sonoros.']}
  ],

  /* ---------- Estar cerca (Acompañar) ---------- */
  card:{
    idea:'Jueguen al clásico “Veo veo”, pero con pistas: busquen objetos o rincones escondidos en el patio o adentro de la casa y descríbanlos sin decir el nombre. Diviértanse encontrando palabras que rimen para armar su propia adivinanza.',
    consigna:'Elijan un objeto, una planta o un animal y descríbanlo con pistas divertidas que terminen con la pregunta “¿Quién soy?”. Intenten que algunas palabras rimen, como hacían Kapi e Yvy en el monte. Si resulta muy difícil, pueden sumar la pista: “Empieza con la letra…”.',
    tiempo:'10 a 15 minutos',
    con:'Mamá, papá, abuelos, hermanos, tíos, vecinos, amigos o quien acompañe al chico.',
    materiales:'Cualquier cosa que tengan a mano: una planta del patio, una escoba, una fruta de la cocina, las llaves o un juguete.',
    preguntas:['No podemos decir su nombre: ¿qué pistas podemos dar para que los demás imaginen el tamaño, el color o la forma de nuestro objeto secreto?',
               '¿Qué palabras podemos buscar que suenen parecido al final, como “flaquito” y “apetito” en el juego, para que nuestra adivinanza suene linda?',
               '¿Cómo cambia el juego si en lugar de decir cómo es, damos pistas sobre para qué sirve o qué ruido hace?'],
    orientacion:'No hace falta que el chico escriba la adivinanza. No busquen palabras difíciles ni pidan rimas perfectas. Si le cuesta empezar, pueden describir ustedes un objeto primero: “Es verde, tiene hojas y vive en una maceta… ¿Quién soy?”. Si todavía le cuesta pensar pistas, sumen una pista divertida imitando un sonido o dejen que toque el objeto. Lo importante es que use su imaginación con libertad.',
    mas:'Armen un “morral de adivinanzas” con una lata, un envase o una caja: lo que hay adentro no se ve. El que adivina solo puede meter la mano para tocarlo y dar nuevas pistas usando los sentidos.',
    aula:'Puede llevar en la memoria la adivinanza que armaron juntos para decírsela a sus compañeros. Si prefiere, la escribe en un papel o en una tarjeta para jugar en el aula.',
    adapt:['Si hay poco tiempo: jueguen con un solo objeto de la cocina mientras preparan la mesa o la comida (un tenedor, un tomate), o una ronda rápida de “Veo veo” en el colectivo, camino al almacén o mientras esperan.',
           'Si no hay objetos: usen partes del cuerpo (las manos, los ojos, el pelo) o imiten sonidos de animales. También pueden pensar en un animal del Iberá y decir lo que recuerdan de él para que el otro adivine cuál es.'],
    voz:'Llevate este juego a casa: elegí algo secreto, da pistas sin decir su nombre y terminá con “¿Quién soy?”.',
    /* Bloque B: para el equipo, no se muestra a las familias */
    equipo:{
      retoma:'La búsqueda de Kapi e Yvy de lo que se esconde en el paisaje (Morotí entre las pajas, el yacaré en el barro) y la escucha de pistas que describen sin nombrar.',
      cotidiano:'Los espacios de la casa y los objetos de todos los días, las plantas o las mascotas, y el juego tradicional del “Veo veo”. Sirve en cualquier lugar cercano: la cocina, el patio, el almacén del barrio, la plaza.',
      hace:'Elige un objeto cercano, reconoce algunas de sus características más llamativas y lo describe sin nombrarlo. Arma adivinanzas con rimas orales sencillas para guiar la búsqueda del adulto.',
      verbo:'COMPARAR',
      escuela:'La docente invita a los chicos a compartir en voz alta las adivinanzas que inventaron en casa, como inicio de la clase, para desafiar a sus compañeros de banco y sin poner notas. Con todas se puede armar un “banco de adivinanzas” del aula para volver en momentos de pausa.'
    }
  },

  /* ---------- Guía docente: orientaciones didácticas ---------- */
  guia:{
    duracion:'20 minutos de juego, con un inicio y un cierre en el aula',
    referencias:'El módulo se enmarca en el Diseño Curricular Jurisdiccional de Educación Primaria de Corrientes, área Lengua, eje Práctica de la oralidad, para 2.º grado. Propone la escucha y la producción de adivinanzas, textos sencillos, breves y en general estructurados en versos rimados y fáciles de memorizar, pensados para la interacción porque plantean una pregunta explícita o implícita (Lengua 2, Cuadernos para el aula). La aventura recupera animales del monte correntino, como el oso hormiguero, el yacaré, la mona carayá y la yarará, que dan sentido a cada adivinanza.',
    proposito:'Que el chico construya una idea clara de cómo está hecha una adivinanza: que se apoya en pistas, que termina con una pregunta y que muchas veces tiene rima. Mientras arriesga respuestas, puede pedir que le repitan las adivinanzas varias veces para prestar más atención a los detalles. Que pueda resolver adivinanzas que escucha y armar una propia.',
    objetivos:['Reconoce, a partir de las pistas que escucha, el animal al que se refiere una adivinanza.',
               'Distingue una adivinanza de otro texto breve en verso, por tener pistas y una pregunta final.',
               'Identifica pares de palabras que riman en adivinanzas conocidas.',
               'Nombra las partes de una adivinanza: pistas, pregunta y rima.',
               'Arma una adivinanza sencilla combinando pistas y un cierre con rima, y reconoce las palabras que riman.'],
    esperado:'Que al terminar el módulo el chico resuelva adivinanzas escuchadas apoyándose en las pistas, distinga una adivinanza de un versito que ya dice quién es, encuentre palabras que suenan parecido al final y arme una adivinanza propia con pistas, pregunta y rima.',

    inicio:{
      pone:'la escucha atenta de adivinanzas y el juego de inventarlas con las tarjetas de personajes',
      relacion:'Anticipa la escucha de textos rimados y acerca a los chicos a los animales del monte correntino que aparecen en la historia: el oso hormiguero, el yacaré, la mona carayá y la yarará.',
      variante:'Subgrupos rotativos. Conviene empezar con todo el grupo para la introducción de la historia y después trabajar en dos subgrupos o en parejas, según los dispositivos disponibles (celulares, tablets o netbooks).',
      mediacion:'Para el inicio, proponé la escucha atenta: decí una adivinanza que inventaste y contá qué tuviste en cuenta para armarla. Abrí una conversación sobre los personajes para que los chicos tengan disponibles sus características y organizá los turnos para que participen todos.',
      opcionA:'Si los chicos hicieron en casa la propuesta de Estar cerca, empezá por ahí: invitalos a decir en voz alta la adivinanza que inventaron con el “Veo veo” y a desafiar a su compañero de banco. Podés guardarlas en un “cofre de adivinanzas” del aula para usar en las pausas.',
      opcionB:'Si no todos la hicieron, jugá “Escuchá, escuchá” con las tarjetas de personajes. Primero elegís vos una tarjeta al azar y armás una adivinanza para el grupo. Después se invierten los roles: los chicos eligen una tarjeta e inventan la adivinanza, y vos o sus compañeros intentan adivinar. Para hacerlo más interesante, sumá las cartas de desafío: “Con rima”, “Con 4 pistas”, “Con pregunta” o “Con el nombre escondido”.',
      materialesInicio:'Las tarjetas de personajes y las cartas de desafío de la solapa Materiales. Si no se pueden imprimir, alcanza con el nombre o un dibujo de cada animal en un papel.',
      desafio:'“Hoy vamos a acompañar a nuestros amigos Kapi e Yvy en una aventura por el monte. Buscan un mensaje perdido, pero el monte esconde secretos que solo se abren si resolvemos las pistas del camino. Vamos a practicar inventar y resolver pistas.”',
      preguntas:['¿Cómo podemos dar pistas de un animal, describirlo, pero sin decir su nombre?',
                 '¿Qué quiere decir que dos palabras suenen parecido al final?'],
      consigna:'Vamos a ponernos a prueba: vamos a escuchar las pistas del “Veo veo” que inventamos en casa. O sea, vamos a jugar al “Escuchá, escuchá” con las pistas que nos da el monte. ¡A trabajar en parejas como Kapi e Yvy para cruzar el pastizal!',
      observar:['Si reconocen qué es una adivinanza e identifican sus partes.',
                'Si vinculan las características físicas con animales concretos.',
                'Si notan, sin que se lo digan, las rimas simples.'],
      puente:'Después de unas rondas de “Escuchá, escuchá”, invitá a entrar a la plataforma para descubrir qué secreto se esconde entre las pajas coloradas. Podés retomar una frase del módulo: “Kapi e Yvy caminan juntos por el monte. Van en busca de otro pedacito del mensaje perdido: Yvy sabe dónde está, pero tienen que hacer todo el camino, así que avanzan despacio, juntos”.',
      despues:'Terminado el inicio, pasan a la pantalla. Podés seguir las cinco actividades en orden o abrir directamente la que elegiste para tu clase (solapa “Las 5 actividades”).'
    },

    desarrollo:{
      propuesta:'Las cinco actividades del módulo, en orden. Cada una se puede abrir directamente desde la solapa “Las 5 actividades”.',
      duracion:'20 minutos aproximadamente.',
      organizacion:'Con pocos dispositivos, dividí el grado en dos subgrupos que trabajan al mismo tiempo: uno usa el juego acompañado por vos y el otro hace la actividad sin pantalla, que se sostiene sin un adulto al lado. Con un dispositivo por pareja, trabajan de a dos frente a la misma pantalla mientras recorrés los grupos, registrás lo que pasa y mediás los diálogos. Con una sola pantalla (proyector), juega todo el grupo junto: elegís quién resuelve cada adivinanza y hacés puestas en común con todos.',
      docente:['Recorrer los grupos y escuchar cómo justifican sus elecciones.','Pedir que vuelvan a escuchar antes de dar la respuesta.','Registrar las ideas que aparecen sobre la rima y las pistas.'],
      relanzar:['¿Vieron cómo se iluminan las luciérnagas? ¡Falta un solo tramo del tronco para que Kapi pueda cruzar!',
                '¿Están seguros de que es el oso hormiguero? ¿Cómo se dieron cuenta?',
                'Toquen el parlante y escuchen otra vez: ¿qué pista los ayuda?'],
      profundizar:['En la actividad 3: ¿por qué el versito de la mona no nos deja jugar a adivinar, aunque rime? ¿Qué palabra dijo la respuesta antes de tiempo?',
                   '¿Alcanza con que un texto rime para que sea una adivinanza?'],
      errores:[
        {e:'Relacionar palabras por lo que significan y no por cómo suenan (unir “flaquito” con “hormigas” porque las dos hablan del oso hormiguero).', q:'“Hagamos cantar las palabras en voz alta: fla-qui-to, hor-mi-gas. ¿Terminan igual? Probemos con a-pe-ti-to.”'},
        {e:'Pensar que si un texto rima ya es una adivinanza.', q:'Volver al versito de la mona: “¿Nos deja adivinar o ya nos dice quién es? ¿Tiene pistas? ¿Termina con una pregunta?”.'},
        {e:'Elegir un cierre que rima pero que no corresponde al animal (en la actividad 5, “vuelo bajito como un pajarito” para la yarará).', q:'“¿Mbyja vuela? Una pista tiene que servir para el animal, además de sonar lindo.”'}],
      bloqueos:'Si una pareja no puede avanzar en la actividad 5 al elegir las tarjetas para la yarará, recordales que cada opción se escucha al tocarla y que pueden volver a escuchar la adivinanza armada con el parlante antes de tocar LISTO.',
      desacuerdos:'Si dos compañeros no se ponen de acuerdo (por ejemplo, en la actividad 3, uno dice que la fruta es una adivinanza y el otro que es un versito), proponé que prueben primero una opción en la pantalla, que escuchen qué dice Tatarendy y, si no los convence, prueben la otra.',
      convivencia:'Armá roles que se alternan: uno toca la pantalla y el otro escucha, pero la respuesta se decide entre los dos. En la pantalla siguiente cambian.',
      indicios:['Anticipan en voz alta la palabra que rima antes de que el juego la valide.',
                'Asocian enseguida “pistas y pregunta” (o “pistas, pregunta y rima”) con la forma de una adivinanza.',
                'Explican por qué un versito no deja adivinar: “ya dice el nombre”.'],
      acelerar:'Si una pareja resuelve las primeras actividades enseguida, pedile que invente otro cierre con rima para Mbyja antes de entrar a la actividad 5.',
      pausar:'Si un equipo se confunde una y otra vez con las formas de la actividad 2, pausá y resolvé la adivinanza con todo el grupo: qué dice cada pista y qué forma la cumple.'
    },

    desconectada:{
      uso:'Complemento: la usa el subgrupo que no está con el juego, en estaciones rotativas, o todo el grado si no hay dispositivos.',
      tipo:'Juego corporal “Pasamona”, con las tarjetas de versos de la solapa Materiales.',
      consignas:['Vamos a movernos como animales del monte, pero solo podemos avanzar si la frase que dice nuestro compañero tiene pistas de verdad.',
                 '¡Cuidado con las frases tramposas que dicen el nombre del animal!'],
      propuesta:'Armá subgrupos de 4 a 6 chicos. Marcá una línea de partida (“la orilla”) y una de llegada (“el monte”). Los grupos avanzan saltando en un pie. Un chico de cada grupo recita una tarjeta de versos. Si dice una adivinanza con pistas y pregunta, como “De rama en rama voy saltando, con mi colita me voy colgando. ¿Quién soy?”, el grupo da dos saltos gigantes. Si dice una frase tramposa que ya nombra al animal, como “¡Mona, monita carayá, qué contenta que está!”, todos se quedan quietos como estatuas de piedra; el que se mueve retrocede un paso.',
      maestra:[['Organiza','Arma los grupos, recuerda cómo se juega y reparte las tarjetas de versos.'],
               ['Invita a decir en voz alta','“Díganlo en voz alta, despacito: ¿qué palabras suenan parecido al final?”'],
               ['Pregunta sin dar la respuesta','“¿Esta frase nos deja adivinar o ya nos dice quién es? ¿Qué le falta? ¿Qué le sobra?”']],
      observar:['Si diferencian una adivinanza de un versito y de un texto que solo describe.',
                'Si identifican las rimas.']
    },

    cierre:{
      actividad:'Puesta en común con todo el grupo, sentados en semicírculo (5 a 10 minutos). Funciona como institucionalización de lo aprendido.',
      preguntas:['¿Qué se necesita para que un texto sea una adivinanza?',
                 '¿Alcanza solo con que rime para ser una adivinanza? ¿Por qué?'],
      aporte:'Retomá lo que dijeron los chicos y nombrá el saber: “¡Excelente trabajo, exploradores! Hoy descubrimos que las adivinanzas son como cofres con candado: tienen pistas que nos cuentan cómo es, una pregunta final que nos invita a jugar y, muchas veces, rima para que suenen musicales”.',
      subgrupos:['Si jugaron “Pasamona”: cada subgrupo cuenta cómo se dio cuenta de cuáles eran las frases tramposas, las que decían la respuesta.',
                 'Si jugaron con la plataforma: comparen las adivinanzas que armaron para Mbyja en la actividad 5. ¿Qué pistas eligieron? ¿Qué palabras riman en cada una?'],
      registro:'“Buzón de voz: los secretos del monte”. Cada chico graba su adivinanza en un celular o grabador, y puede sumarle sonidos, onomatopeyas y efectos.'
    },

    cuaderno:{
      consigna:'Copiá la adivinanza que armamos para Mbyja: “Soy silenciosa y paciente, me enrosco al sol como un caracol. ¿Quién soy?”. Marcá con un color las pistas y con otro la rima. Escribí cómo hace el animal y dibujalo.',
      momento:'Cierre.',
      formato:'Escritura o dictado de la adivinanza y un dibujo del animal. La ficha, dos por hoja, está en las tarjetas de la solapa Materiales.',
      titulo:'Hoy jugamos a los secretos del monte con Kapi, Yvy y Tatarendy.',
      frase:'Les comparto la adivinanza que escribí en clase. ¿Se animan a resolverla juntos en casa sin mirar el dibujo?'
    },

    materiales:{
      digitales:['Dispositivos: netbooks, tablets, celulares o computadoras cargados, uno por pareja o subgrupo.',
                 'Acceso: enlace directo al módulo 3 de 2.º grado “Adivina adivinador”.',
                 'Audio: parlantes encendidos, o auriculares si se trabaja en estaciones simultáneas. Todo el módulo se juega escuchando: las adivinanzas, los personajes y las consignas tienen voz.'],
      analogicos:['Inicio: las tarjetas de personajes y las cartas de desafío (tamaño naipe) de esta solapa.',
                  'Actividad sin pantalla: las tarjetas de versos para “Pasamona” y un patio o espacio libre para saltar.',
                  'Cierre: celulares o grabadores de voz para el “buzón de voz”, y la ficha del cuaderno.'],
      preparacion:['Verificar que las baterías estén cargadas, probar la conexión y abrir el enlace del juego antes de la clase. Probar el volumen: el narrador y los personajes se tienen que escuchar bien.',
                   'Si se trabaja en modalidad desconectada o mixta, disponer las mesas en grupos para que las parejas puedan conversar y debatir sus elecciones.'],
      bibliografia:[{ref:'Ministerio de Educación de la Provincia de Corrientes. (2017). Diseño Curricular Jurisdiccional para la Educación Primaria: Área Lengua.', estado:'Verificada'},
                    {ref:'Ministerio de Educación, Ciencia y Tecnología. (2004). Cuadernos para el aula. Lengua 2. NAP.', estado:'Verificada'},
                    {ref:'Ministerio de Educación de la Provincia de Corrientes. (2025). Aprendemos con Kapi. 2.º grado. Nivel Primario.', estado:'Verificada'}]
    }
  }
};
