'use strict';
/* ======================================================================
   Módulo 1 de 2.º grado · 2G-M01 · ¡Cuidado con el tronco que respira!
   ======================================================================
   Fuentes:
   - Documento para Desarrollo Digital v1.10 (2G-M01): arquitectura,
     Orientaciones didácticas (sección 11), Estar cerca (12) y Mapa de
     Verbos (13).
   - El HTML del módulo (modulos/2G-M01-cuidado-con-el-tronco-que-respira.html):
     lo que se describe en cada actividad es lo que el niño ve en pantalla.
     Cada actividad se abre directamente con ?p=P1-01 … P5-01.
   En las actividades 2, 4 y 5 el niño no arrastra: toca una tarjeta y
   después toca el lugar donde la quiere poner. */

MODS.tronco = {
  id:'tronco', codigo:'2G-M01', numero:1, grade:2, area:'len',
  eje:'Práctica de la oralidad',
  cont:['Escucha y producción de narraciones orales sobre experiencias de un personaje (anécdotas), respetando los turnos de intercambio y conservando el hilo argumental del relato.'],
  title:'¡Cuidado con el tronco que respira!', icon:'carta',
  /* lo que se lee y se escucha al tocar el lugar en el mapa: para chicos de 2.º grado */
  blurb:'Kapi llegó a la casa de Yrupe hecho una estatua de barro. ¡No sabés lo que le pasó en el camino! Escuchá su aventura y ayudalo a contarla bien.',
  duration:'20 min',
  reward:{icon:'carta', name:'El primer pedazo del mensaje de Ñasaindy'},
  activity:'Aventura con Kapi, Yrupe y los animales del estero: escuchar una anécdota, ordenar lo que pasó, comparar versiones y armar una anécdota nueva en tres partes.',
  kw:'anécdota anécdotas narración narrar contar relato oralidad escuchar escucha orden secuencia algo pasó se complicó así terminó inicio complicación final desenlace versiones comparar producir tormenta yarará mbyja tronco pozo barro yrupe ñasaindy mensaje del viento',
  html:'modulos/2G-M01-cuidado-con-el-tronco-que-respira.html',
  claveEstado:'educaplay_2G-M01_modulo',
  autoria:'Docentes: Romero Victoria Beatriz, Lator Elena y Centurión Daniela. Especialista: Natalia Passicot.',

  /* Cuadernillo para imprimir (materiales/) */
  imprimibles:{
    html:'materiales/cuadernillo-cuidado-con-el-tronco-que-respira.html',
    pdf:'materiales/cuadernillo-cuidado-con-el-tronco-que-respira.pdf',
    desc:'Todo lo que hace falta para el inicio, el juego de mesa sin pantalla, el cierre y el cuaderno. Se imprime en A4 y se recorta por la línea punteada.',
    items:[
      {img:'materiales/img/g2-kapi-emb2.webp', t:'Kapi y los personajes', d:'Imagen grande de Kapi embarrado y 8 tarjetas de personajes'},
      {img:'materiales/img/g2-card-c3.webp', t:'Escenas de la anécdota', d:'9 tarjetas en orden y los carteles de las tres partes'},
      {img:'materiales/img/g2-obj-nube.webp', t:'El dado del Iberá', d:'Desplegable de modelo y otro en blanco para diseñar'},
      {img:'materiales/img/g2-kapi-senala.webp', t:'Tablero y cuaderno', d:'Tablero en tres zonas y la ficha “Una tarde gris Kapi…”'}
    ]},

  /* ---------- las cinco actividades del módulo ---------- */
  stations:[
    { n:1, p:'P1-01', momento:'Situación disparadora',
      title:'Kapi te cuenta lo que le pasó', pantalla:'Kapi te cuenta lo que le pasó',
      aim:'Escuchar una anécdota narrada oralmente por Kapi y reconocer los hechos principales de lo que le pasó, en el orden en que ocurrieron.',
      historia:'Kapi esperaba a Ñasaindy en la orilla de la laguna. La jabirú traía un aviso urgente sobre la creciente, pero se le cayó y se hizo pedazos entre los pastizales. Kapi salió corriendo a buscar a Yrupe, la garza que mejor mira en el estero. En el camino lo agarró la tormenta, se arrimó a un tronco que resultó ser Mbyja, la yarará, se cayó en un pozo de barro y se cruzó con Yvytu. Llega a la casa de Yrupe hecho una estatua de barro.',
      consigna:'Escuchá lo que le cuenta Kapi a Yrupe. Cuando aparezca la mano, tocá lo que señala para que la historia siga.',
      enPantalla:'¿Ves la nube? ¡Tocala!',
      queHace:'Escucha la anécdota que Kapi le cuenta a Yrupe. En cada parte la historia se detiene y una mano señala algo de la escena: la nube de tormenta, el tronco, el pozo y el animal que se asoma entre las ramas. Al tocarlo, la historia sigue. Al final Yrupe descubre que Kapi tiene un papel pegado en la espalda.',
      termina:'Cuando Kapi e Yrupe encuentran en el barro de la espalda un pedazo del mensaje de Ñasaindy y deciden ordenar el camino para buscar el resto.',
      relacion:'Presenta la anécdota completa que se va a ordenar en la actividad 2 y genera la necesidad de entender cómo llegó el papel hasta ahí.' },
    { n:2, p:'P2-01', momento:'Exploración individual',
      title:'Ayudemos a Yrupe a entender lo que pasó', pantalla:'Ayudemos a Yrupe a entender lo que pasó',
      aim:'Reconstruir el orden temporal de la anécdota con procedimientos propios: volver a escuchar, recordar y relacionar cada escena con lo que pasó antes y después.',
      historia:'Yrupe quiere entender cómo terminó el papel pegado en la espalda de Kapi. Para eso hay que poner la aventura en orden, tal como pasó.',
      consigna:'Poné mi aventura en orden, tal como pasó. Tocá una tarjeta y después tocá donde va.',
      enPantalla:'Poné mi aventura en orden, tal como pasó.',
      queHace:'Tiene 11 tarjetas con dibujos: las 9 escenas de la anécdota y 2 que no pasaron (Kapi en la copa de un timbó y Kapi cruzando sobre un camalote). Al tocar una tarjeta la escucha y queda marcada; después toca uno de los 9 lugares numerados del riel para ponerla ahí. Si toca una tarjeta que ya está en el riel, las dos se cambian de lugar. Cuando completa el riel toca LISTO.',
      termina:'Cuando las nueve escenas quedan en orden. Si hay un error, Kapi no lo marca como equivocación: pregunta si esa escena pasó antes o después, o dice que eso nunca pasó, y el niño vuelve a probar.',
      relacion:'Retoma lo que se escuchó en la actividad 1. Con el orden armado, en la actividad 3 se pueden comparar las versiones que circulan en el estero.' },
    { n:3, p:'P3-01', momento:'Confrontación y puesta en común',
      title:'¿Quién cuenta bien la historia?', pantalla:'¿Quién cuenta bien la historia?',
      aim:'Comparar distintas versiones orales de un mismo hecho y reconocer cuál es completa, fiel y ordenada.',
      historia:'En el estero se cuentan distintas versiones de lo que le pasó a Kapi. Mbyja, Tatarendy e Yrupe tienen cada uno la suya.',
      consigna:'Escuchá a los tres y elegí quién contó la historia tal como pasó.',
      enPantalla:'Escuchá a los tres y elegí quién contó la historia tal como pasó.',
      queHace:'Toca a cada personaje para escuchar su versión, las veces que quiera. Mbyja cuenta solo lo que vio (el tronco, el susto y el pozo). Tatarendy, que no estuvo, cuenta una tormenta gigante, una yarará que lo persigue y a Kapi saliendo volando como un monstruo de barro. Yrupe cuenta todo, desde el principio hasta el final. Después elige quién la contó tal como pasó.',
      termina:'Cuando elige a Yrupe. Si elige a Mbyja, Kapi le dice que faltan el principio y el final; si elige a Tatarendy, que agregó cosas que no pasaron. Puede volver a escuchar y elegir otra vez.',
      relacion:'Usa el orden armado en la actividad 2 para comparar. Prepara la actividad 4: una buena anécdota tiene todo lo que pasó, en orden y sin inventar.',
      confrontacion:[
        ['Estrategia 1','Comparar cada versión con lo que se recuerda de la anécdota (los nueve hechos ordenados en la actividad 2): la salida a buscar a Yrupe, la lluvia, el susto con Mbyja, la caída al pozo y la llegada. Una versión fiel tiene todos los hechos, en orden, sin agregar nada. Quien compara así nota tanto lo que falta como lo que sobra.'],
        ['Estrategia 2','Elegir la versión que suena más emocionante o más larga. Una versión llamativa atrae la atención, pero eso no la hace fiel: puede tener hechos que no pasaron.'],
        ['Error frecuente','Elegir la versión de Mbyja porque es la que “estuvo ahí”. Fue testigo de una parte, pero cuenta solo el momento del tronco y deja afuera el principio y el final. Tampoco se ridiculiza a Tatarendy: su versión tiene imaginación, pero agrega hechos que nunca ocurrieron.']] },
    { n:4, p:'P4-01', momento:'Sistematización',
      title:'Así se arma la historia que te pasó', pantalla:'Así se arma la historia que te pasó',
      aim:'Organizar y nombrar lo aprendido: clasificar las escenas en las tres partes de una anécdota y reconocer el género.',
      historia:'Kapi descubre que su aventura tiene tres partes: primero pasa algo, después se arma un lío y al final todo se arregla.',
      consigna:'Tocá una tarjeta y después tocá el cartel donde va: algo pasó, se complicó o así terminó.',
      enPantalla:'Tocá una tarjeta y después tocá el cartel donde va.',
      queHace:'Kapi presenta los tres carteles: “Algo pasó”, “Se complicó” y “Así terminó”. El niño toca cada escena para escucharla y después toca el cartel donde va. Cuando ubica las nueve, toca LISTO. Si una escena queda en otra parte, Kapi pregunta por esa escena (“Cuando el tronco resultó ser Mbyja… ¿andaba tranquilo o se armó el lío?”).',
      termina:'Cuando las nueve escenas están en su parte. Kapi nombra el género (“Eso es una anécdota bien contada en tres partes”) y recibe el collar guaraní de gran contador de anécdotas.',
      relacion:'Pone nombre a lo que se hizo en las actividades 2 y 3. Las tres partes son la base para armar una anécdota nueva en la actividad 5.' },
    { n:5, p:'P5-01', momento:'Producción y cierre',
      title:'Armemos una anécdota para el estero', pantalla:'Armemos una anécdota para el estero',
      aim:'Producir una anécdota ficcional breve eligiendo un personaje, un inicio, una complicación y un final que la resuelva.',
      historia:'Hay amigos del estero que todavía no tienen su propia aventura: Yvytu, la mona carayá; Tatarendy, la guacamaya, e Yvy, la tortuga.',
      consigna:'Elegí un personaje y armá su anécdota: algo pasó, se complicó, así terminó.',
      enPantalla:'Elegí un personaje y armá su anécdota: algo pasó, se complicó, así terminó.',
      queHace:'Elige a Yvytu, a Tatarendy o a Yvy. Cada uno tiene 12 frases, cuatro para cada parte, mezcladas en la mesa. El niño toca una frase, la escucha y después toca el cartel donde va. Si la pone en otra parte, Kapi le pide que pruebe en otra. Con las tres partes completas toca CONTAR y Kapi cuenta la anécdota armada.',
      termina:'Cuando escucha su anécdota completa. El final tiene que arreglar el problema elegido. Kapi cierra el módulo invitando a contarle una anécdota propia a la maestra, y el pedazo del mensaje se guarda en el mapa.',
      relacion:'Aplica las tres partes de la actividad 4 a una historia nueva. Es el cierre del módulo y el puente al aula: contar una anécdota de verdad.' }
  ],

  /* ---------- Aprendizajes en acción (Mapa de Verbos) ---------- */
  apr:[
    {verbo:'ESCUCHAR', otro:'COMPRENDER',
     hace:'Escucha anécdotas narradas oralmente por los personajes y recupera los hechos principales de lo que ocurrió.',
     comprende:'Puede comprender que para entender una historia necesita atender a lo que se cuenta y reconocer los hechos que forman parte del relato.',
     curricular:['Lengua · Eje Práctica de la oralidad','Escucha y producción de narraciones orales sobre experiencias de un personaje (anécdotas), respetando los turnos de intercambio y conservando el hilo argumental.']},
    {verbo:'COMPARAR', otro:'RELACIONAR',
     hace:'Escucha distintas versiones sobre un mismo hecho y las contrasta con lo que ocurrió en la anécdota para reconocer cuál es completa, fiel y ordenada.',
     comprende:'Puede reconocer que un relato cambia cuando se dejan afuera hechos, se agregan cosas que no ocurrieron o se altera el orden de lo que pasó.',
     curricular:['Lengua · Eje Práctica de la oralidad','Escucha comparativa de narraciones orales y reconocimiento de versiones completas y fieles de un mismo hecho (las versiones de Mbyja, Tatarendy e Yrupe).']},
    {verbo:'PRODUCIR', otro:'NARRAR',
     hace:'Elige un personaje, un inicio, una complicación y un final para construir y escuchar una anécdota ficcional breve.',
     comprende:'Puede empezar a construir relatos breves que mantienen una secuencia de hechos organizada en tres momentos: algo pasó, se complicó y así terminó.',
     curricular:['Lengua · Eje Práctica de la oralidad','Producción de narraciones orales breves sobre experiencias ficcionales, con inicio, complicación y desenlace.']}
  ],

  /* ---------- Estar cerca (Acompañar) ---------- */
  card:{
    idea:'Compartan en familia un rato de charla y anécdotas sobre sus propios sustos, sorpresas o aventuras. Cuenten una historia divertida o curiosa que les haya pasado de verdad, prestando atención a cómo empezó, cuál fue el lío y cómo terminó. ¿Te acordás de alguna vez que te sorprendió una lluvia fuerte afuera de casa? ¿Con quién estabas? ¿Qué hicieron?',
    consigna:'¡No sabés lo que me pasó! Siéntense un ratito a recordar y compartan una aventura, un susto o un viaje accidentado que les haya pasado de verdad.',
    tiempo:'10 a 15 minutos',
    con:'Con alguien que acompañe en casa: mamá, papá, abuelos, tíos, hermanos mayores, cuidadores o vecinos.',
    materiales:'Ninguno.',
    preguntas:['¿Te acordás de la aventura de Kapi camino a la casa de la garza Yrupe? ¿Cuál fue el susto más grande que se pegó entre los pastizales?',
               '¿Qué hace que una anécdota no se olvide nunca?',
               'A mí una vez me pasó algo muy loco cuando iba a… ¿Querés que te cuente qué problema se me armó en el medio del camino y cómo lo solucioné?'],
    orientacion:'No hace falta que el niño cuente todo perfecto. Lo importante es que disfrute de contar. Si le cuesta empezar, se traba o la historia sale desordenada, ayudalo con paciencia con preguntas como “¿Y qué pasó después?” o “¿Cómo se solucionó?”, para que retome el hilo.',
    mas:'Inventen juntos un final superdivertido para la historia que contaron, o imaginen qué hubiera pasado si las cosas se complicaban todavía más: ¡si aparecía un yacaré en el medio del patio!',
    aula:'El niño puede llevar a la escuela el título de la anécdota anotado en un papelito, o recordar cuál fue el lío de la historia para contarlo en la ronda de inicio.',
    adapt:['Si hay poco tiempo: aprovechen mientras cocinan, lavan los platos o caminan hasta el almacén para contarse un recuerdo cortito que les dé risa o los sorprenda.',
           'No hacen falta objetos: se puede hacer antes de dormir, antes de comer, en la vereda, en el auto, en el colectivo o en una sala de espera. Solo hay que recordar las anécdotas más divertidas de la familia.'],
    voz:'Llevate esta aventura a casa: pedile a alguien de tu familia que te cuente una anécdota, y después contá vos una tuya.',
    /* Bloque B: para el equipo, no se muestra a las familias */
    equipo:{
      retoma:'A Kapi, su caminata accidentada por el Iberá (donde confunde a la yarará Mbyja con un tronco) y la anécdota organizada en tres momentos: algo pasó, se complicó y así terminó.',
      cotidiano:'La costumbre familiar de conversar y contar historias en la cena, en la ronda de mate o en el descanso. Toma como disparadores los imprevistos de todos los días: una caminata bajo la lluvia, un animalito que se cruzó en el patio, un tropezón que nadie olvida.',
      hace:'Escucha una historia real de un adulto, cuenta una propia en voz alta y reconstruye lo que pasó, reconociendo el problema y cómo terminó, sin lápiz ni papel.',
      verbo:'ESCUCHAR',
      escuela:'El docente puede abrir la clase en ronda: “¿Quién se acuerda de la anécdota que le contaron en casa? ¿Cuál fue el lío de esa historia?”. Las vivencias de la casa se retoman para armar entre todos la estructura de la anécdota, sin evaluar.'
    }
  },

  /* ---------- Guía docente: orientaciones didácticas ---------- */
  guia:{
    duracion:'Diez minutos',
    referencias:'“Escuchar y contar anécdotas personales y familiares y volver a narrar historias que les leyeron, les contaron o vieron” (Diseño Curricular Jurisdiccional de Corrientes, p. 83). El diseño curricular establece además como saber la “escucha y producción de narraciones orales, con la colaboración del docente, sobre sus propias experiencias de manera comprensible y completa, respetando los turnos de intercambio” (p. 83), y señala que a lo largo del Primer Ciclo el docente promoverá “narraciones de experiencias personales, renarraciones de historias que han escuchado, visto o leído” (p. 84).',
    proposito:'Que el niño pueda apropiarse de la estructura básica de una anécdota y reconocerla como una forma de organizar y compartir experiencias, avanzando desde el relato oral espontáneo hacia formas más organizadas de narrar, sin perder el hilo de lo que se cuenta.',
    objetivos:['Escucha y comprende una anécdota narrada oralmente por Kapi e identifica la secuencia de hechos que la componen.',
               'Reconoce cuándo un relato está completo y ordenado.',
               'Construye anécdotas ficcionales breves para otros personajes del estero, con inicio, complicación y desenlace.'],
    esperado:'Se espera que los niños escuchen y comprendan la anécdota de Kapi, identifiquen la secuencia de hechos que la componen, reconozcan cuándo un relato está completo y ordenado, y practiquen armar anécdotas breves con inicio, complicación y desenlace.',

    inicio:{
      intro:'se preparen para escuchar con atención una anécdota y seguir lo que pasa',
      relacion:'Funciona como disparador: presenta a Kapi y el conflicto del módulo. Anticipa la escucha atenta y la idea de una serie de hechos imprevistos en el estero, que prepara el terreno para entender cómo se arma una anécdota.',
      variante:'Subgrupos rotativos.',
      mediacion:'Para sostener la atención del grupo total ayudan la modulación de la voz, los recursos visuales y los gestos teatralizados. Moderá los turnos de palabra para que los chicos compartan sus hipótesis sin dispersarse.',
      opcionA:'Si los chicos hicieron en casa la propuesta de Estar cerca, empezá por ahí: que cuenten alguna anécdota que recogieron en casa, por ejemplo una travesura que hicieron sus papás cuando eran chicos o una vez que los sorprendió una lluvia o una tormenta fuerte, y qué hicieron. Escuchá cómo empieza cada historia, cuál fue el lío y cómo terminó.',
      opcionB:'Mostrá la imagen de Kapi hecho una estatua de barro, con el papel pegado en la espalda, y dejá que los chicos la miren con calma antes de preguntar. Que imaginen qué le pudo haber pasado y por qué vendrá tan asustado. Las ideas que surjan se retoman después, cuando escuchen la anécdota en el módulo.',
      materialesInicio:'La imagen grande de Kapi embarrado y las tarjetas de los personajes están en el cuadernillo de la solapa Materiales. También podés mostrar la portada del módulo en un dispositivo.',
      desafio:'Presentá a Kapi: llegó a la casa de Yrupe lleno de barro, agitado y con un papel pegado en la espalda.',
      preguntas:['¿Qué creen que le sucedió a Kapi? ¿Por qué vendrá tan asustado y embarrado?',
                 '¿Alguna vez les pasó algo raro, divertido o que les dio miedo en el camino a la escuela o a la casa de un amigo?'],
      consigna:'Vamos a escuchar la anécdota de Kapi. Él se la cuenta a Yrupe en el juego, así que prestemos mucha atención a todo lo que le pasó.',
      observar:['Las hipótesis que hacen antes de escuchar y si activan ideas previas sobre relatos de experiencias personales.',
                'Si reconocen elementos de la fauna y del paisaje del estero (barro, lluvia, animales) y los peligros típicos del lugar.',
                'Si se ponen en el lugar de Kapi y muestran interés y atención sostenida ante la presentación del personaje.'],
      puente:'Kapi está tan agitado que no sabemos bien qué le pasó. Vamos a los dispositivos a reconstruir, paso a paso, en qué orden le ocurrieron las cosas.',
      despues:'Terminado el inicio, los chicos se agrupan de a 2 o de a 4 frente a los dispositivos (o en mesas para la versión desconectada) y entran a la primera actividad, “Kapi te cuenta lo que le pasó”. También podés abrir directamente la que elegiste para tu clase.'
    },

    desarrollo:{
      propuesta:'Las 5 actividades del módulo. Podés usarlas todas, en orden, o elegir con cuáles trabajar en la solapa “Las 5 actividades”.',
      duracion:'20 minutos.',
      organizacion:'En parejas frente a los dispositivos, o en grupos de 4 en mesas si se hace la actividad desconectada.',
      docente:['Circula entre las mesas guiando con preguntas.',
               'Media en los conflictos y en los bloqueos con el dispositivo, sin dar la respuesta.',
               'Ayuda a volver a escuchar (botón VOZ) cuando un detalle de la historia se escapó.'],
      relanzar:['¿Qué sonido hacía el tronco caído en la oscuridad? ¡A ver quién hace el “sssss” más fuerte del equipo!',
                '¿Cómo suena un rayo?',
                '¡Miren la pantalla de los compañeros! ¿Qué es ese bulto ruidoso en el camino? ¡Toquen rápido antes de que se escape!',
                '¿Quién cuenta la anécdota, Kapi o Yrupe?'],
      profundizar:['¿Con qué otro animal de los Esteros del Iberá se cruzó Kapi en medio de la tormenta? ¿Cómo reaccionó?',
                   '¿Por qué la parte en que Kapi se cae al pozo va en el cartel “Se complicó” y no en “Algo pasó”?'],
      errores:[
        {e:'Confundir el orden de los hechos.', q:'Preguntar: “¿Se cayó en el pozo antes o después de asustarse con la yarará? Vamos a recordar qué pasó primero con el ‘sssss’”.'},
        {e:'Confundir la complicación con el final (por ejemplo, poner el hallazgo del mensaje en “Se complicó”).', q:'Preguntar: “Cuando Kapi encuentra el papel en la espalda, ¿eso es parte del lío y del susto, o es el momento en que ya están tranquilos en la casa de Yrupe y todo se soluciona?”.'}],
      bloqueos:'Si un chico se frustra porque no puede ordenar las 9 escenas de la actividad 2, sentate con él y dividí el desafío: “No pongas todas juntas. Busquemos solo la primera: ¿qué estaba haciendo Kapi al principio de todo, antes de que empezara a llover?”.',
      desacuerdos:'Si discuten por el orden de las tarjetas, propongan una comprobación: “Escuchen juntos cada tarjeta. Vos decís que se cayó al pozo antes de ver a Mbyja. Pongámoslo así y escuchemos si la historia tiene sentido o si Kapi se asustó primero”.',
      convivencia:'Acordar el cambio de turno: “En la actividad 1, uno toca la nube y el tronco, y el otro el pozo y a Yvytu. En la actividad 2, uno ubica las tarjetas de los lugares impares y el otro las de los pares. ¡Los dos participan igual!”.',
      indicios:['Identifican las tres partes: algo pasó, se complicó y así terminó.',
                'Usan las ideas de inicio, complicación y final para explicar por qué ordenaron los hechos así.',
                'Reconocen que las tarjetas que sobran son cosas que no pasaron en la historia.',
                'Arman oraciones con coherencia temporal cuando inventan historias nuevas.'],
      acelerar:'Si alguien termina muy rápido, puede ensayar con su compañero la dramatización con sonidos que aparece en el juego (la tormenta, el “sssss”, el ¡paf! en el barro).',
      pausar:'Si se quedan mucho tiempo con las tarjetas que no pasaron, conviene parar y recordar en voz alta los hechos que contó Kapi.'
    },

    desconectada:{
      nombre:'El juego de mesa de la aventura de Kapi',
      agrupamiento:'Grupos de 4 chicos por mesa',
      uso:'Reemplazo del módulo cuando no se lo puede usar (sin conectividad o sin dispositivos). También puede funcionar como estación en los subgrupos rotativos.',
      tipo:'Juego de mesa: cada equipo diseña un tablero en tres zonas y su propio dado del Iberá. El desplegable del dado, el modelo del tablero, las tarjetas de escenas y los carteles de las tres partes están para imprimir en la solapa Materiales.',
      consignas:['Después de escuchar la anécdota de Kapi: “¡Vamos a diseñar un juego de mesa sobre la aventura de Kapi! En grupos, van a dibujar el tablero con el recorrido de cómo empezó y cómo terminó el viaje de nuestro amigo. Después vamos a construir el dado del Iberá: pueden usar números, dibujos, sonidos y nuevos desafíos que Kapi tenga que superar”.'],
      propuesta:'Cada equipo recibe una cartulina dividida en tres zonas (algo pasó, se complicó, así terminó) y el desplegable de un dado. Primero dibujan entre todos el tablero: Kapi viendo caer el aviso de Ñasaindy, la tormenta, el tronco que era Mbyja, el pozo, Kapi llegando sucio pero feliz a la casa de Yrupe. Después diseñan el dado, por ejemplo tres caras con peligros de la historia (tormenta, yarará, pozo) y tres con un signo de pregunta bien visible, y deciden las reglas: cómo se avanza, cuándo se retrocede, qué pasa si sale un peligro que ya escucharon o un sonido (¡Sssss!, ¡Chaf!, ¡Splash!). Quien saca el signo de pregunta inventa un percance nuevo: se cruzaron con un carpincho en la ruta, los asustó un tero que levantó vuelo, no pudieron dormir por los grillos. Para terminar escriben un instructivo sencillo y prueban el juego. Después pueden conversar sobre qué tablero fue el más desafiante y qué dado resultó más original.',
      maestra:[['Dinamiza y sostiene','Recorre las mesas animando las producciones y sugiriendo ideas: “¿Qué le puede pasar a Kapi en esta parte del camino?”. Felicita la creatividad.'],
               ['Recupera las dudas','Cuando aparece una duda que sirve para todos, la comparte con el grupo total: “En esta mesa se preguntan si el pozo va antes o después de la yarará. ¿Qué dicen ustedes?”.'],
               ['Media sin dar respuestas','Si una complicación inventada no encaja, pregunta: “¿Eso le podría pasar a Kapi en el estero? ¿En qué zona del tablero iría?”.']],
      observar:['Si respetan la estructura y la secuencia de la anécdota al armar el tablero.',
                'Si inventan complicaciones lógicas y creíbles dentro del contexto de la historia.',
                'Si colaboran activamente en las decisiones sobre el tablero, el dado y cada nueva complicación.']
    },

    cierre:{
      actividad:'Recuperar entre todos qué tuvieron que tener en cuenta para proponer las estaciones y diseñar el tablero, qué fue lo más difícil y cómo lo solucionaron. Es un repaso de cómo se arma una anécdota.',
      preguntas:['Cuando Kapi contó lo que le pasó en el estero, nos enseñó cómo se llaman estas historias que pasaron de verdad. ¿Se acuerdan? (Anécdotas).',
                 'Si queremos contar una buena anécdota, ¿cuáles son las tres partes que no pueden faltar?'],
      aporte:'Volvé a contar en voz alta la historia de Kapi y marcá las tres partes: el momento en que “algo pasa”, el momento en que “la cosa se complica” y el final, “así terminó”. Podés cerrar así: “Hoy aprendimos que cuando contamos algo divertido, que asusta o que nos sorprendió, estamos contando una anécdota. Y para que se entienda bien, la organizamos en tres partes: primero algo pasa, después algo se complica y al final se resuelve”.',
      subgrupos:['Si se trabajó con la actividad desconectada, cada equipo muestra su tablero y su dado y explica cómo se juega.',
                 'El dado es lo que más cambia de un grupo a otro: la complicación inventada y el uso de las caras. Vale la pena comparar.'],
      registro:'Tablero de recorrido, uno por grupo. Quedan a la vista del aula con los carteles de las tres partes.'
    },

    cuaderno:{
      consigna:'Completan con sus palabras la anécdota de “¡Cuidado con el tronco que respira!” a partir de tres comienzos: “Una tarde gris Kapi…”, “Mientras…” y “Al final…”. Los marcadores orientan, pero cada uno puede escribir cada parte con bastante libertad. También se pone a prueba su capacidad de resumir.',
      momento:'Cierre.',
      formato:'Escritura propia de textos breves a partir de marcadores cronológicos dados. La ficha, con un espacio para dibujar la parte que más les gustó, está para imprimir en Materiales.',
      titulo:'¡Cuidado con el tronco que respira!',
      frase:'Hoy jugamos con las aventuras de Kapi en los Esteros del Iberá. En casa les propongo sentarse unos minutos a conversar: ¿qué anécdota divertida o sorprendente recuerdan de cuando eran chicos? ¡Mañana las compartimos en el aula!'
    },

    materiales:{
      resumen:'La imagen de Kapi embarrado y las tarjetas de personajes para el inicio, el desplegable del dado, el tablero en tres zonas y las tarjetas de escenas para el juego sin pantalla, y la ficha del cuaderno.',
      digitales:['Tablets, celulares o computadoras escolares: un dispositivo cada dos chicos, con el módulo interactivo.',
                 'Parlantes para el aula o auriculares por pareja, para escuchar las voces y los sonidos.',
                 'Conexión a internet, o el módulo descargado antes de la clase para usarlo sin conexión.',
                 'Enlace directo al módulo 1, “¡Cuidado con el tronco que respira!”, o código QR impreso en el aula.'],
      analogicos:['Inicio: la imagen grande de Kapi hecho una estatua de barro, con el papel pegado en la espalda, y las tarjetas de los personajes.',
                  'Actividad sin pantalla, por equipo: un desplegable del dado (el modelo o el que está en blanco), una cartulina dividida en tres zonas para el tablero (o el modelo impreso en A3), lápices de colores o fibras, tijera y plasticola.',
                  'Las 9 tarjetas de escenas de la anécdota, para recordar el orden mientras dibujan el tablero.',
                  'Cierre: los carteles “Algo pasó”, “Se complicó” y “Así terminó” para el pizarrón, y una ficha del cuaderno por chico.',
                  'Todo lo impreso está en el cuadernillo de esta misma solapa.'],
      preparacion:['Cargar los dispositivos y probar el enlace del juego antes de empezar la clase.',
                   'Armar las mesas en grupos si se hace la actividad desconectada o una modalidad mixta.',
                   'Repartir antes los materiales de arte por equipo para agilizar la entrega.'],
      bibliografia:[{ref:'Ministerio de Educación de la Nación. (2004). Núcleos de Aprendizajes Prioritarios (NAP): Lengua, 1.° y 2.° ciclo, Educación Primaria. Buenos Aires, Argentina.', estado:'Verificada'}]
    }
  }
};
