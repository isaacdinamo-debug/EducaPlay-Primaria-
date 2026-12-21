'use strict';
/* ======================================================================
   Módulo 2 de 1.º grado · 1G-M02 · Una pista, una aventura
   ======================================================================
   Fuentes:
   - Documento para Desarrollo Digital v1.0 (1G-M02-LENG): arquitectura,
     Orientaciones didácticas (sección 11), Estar cerca (12) y Mapa de
     Verbos (13).
   - El HTML del módulo (modulos/1G-M02-una-pista-una-aventura.html), que
     ya incorpora las revisiones del equipo: lo que se describe en cada
     actividad es lo que el niño ve en pantalla. Cada actividad se abre
     directamente con ?p=P1-01 … P5-01. */

MODS.pistas = {
  id:'pistas', codigo:'1G-M02', numero:2, grade:1, area:'len',
  eje:'Comprensión y producción del discurso oral',
  cont:['Descripciones orales breves'],
  title:'Una pista, una aventura', icon:'hoja',
  /* lo que se lee y se escucha al tocar el lugar en el mapa: para chicos de 1.º grado */
  blurb:'¡El viento se llevó el morral de Kapi con su mapa adentro! Escuchá las pistas de Tatarendy, seguí las huellas y ayudalo a encontrarlo.',
  duration:'20 min',
  reward:{icon:'mapa', name:'Otro pedacito del mapa de Kapi'},
  activity:'Aventura con Kapi, Tatarendy e Yvoty: escuchar pistas, comparar características y describir para encontrar el mapa.',
  kw:'descripción descripciones describir descripciones orales breves oralidad discurso oral escuchar escucha pistas pista preguntas guía cómo es qué forma tiene qué tamaño tiene de qué color es dónde está qué partes tiene características comparar identificar reconocer huellas morral mapa palmera pindó adivinanzas vocabulario descriptivo',
  html:'modulos/1G-M02-una-pista-una-aventura.html',
  claveEstado:'educaplay_G1-M02_completo_v1',
  autoria:'Docentes: Vega Patricia, Galarza Patricia, Di Núbila Verónica y Romero Antonela. Especialista: Natalia Passicot.',

  /* Cuadernillo para imprimir (materiales/) */
  imprimibles:{
    html:'materiales/tarjetas-una-pista-una-aventura.html',
    pdf:'materiales/tarjetas-una-pista-una-aventura.pdf',
    desc:'Todo lo que hace falta para la actividad de inicio, el juego sin pantalla y el cierre. Se imprime en A4 y se recorta por la línea punteada.',
    items:[
      {img:'arte/animales/yaguarete.webp', t:'Animales del Iberá', d:'16 tarjetas para el juego de adivinar (inicio)'},
      {img:'materiales/img/m2-tatu.svg', t:'Tarjetones del estero', d:'12 tarjetones: los 4 del módulo y 8 nuevos'},
      {img:'materiales/img/m2-tata.webp', t:'Mazo de pistas de Tatarendy', d:'12 pistas, una por tarjetón'},
      {img:'materiales/img/m2-morral.svg', t:'Morral de Kapi y preguntas', d:'Imagen grande del morral, 7 preguntas y la ficha del cuaderno'}
    ]},

  /* ---------- las cinco actividades del módulo ---------- */
  stations:[
    { n:1, p:'P1-01', momento:'Situación disparadora',
      title:'El morral perdido', pantalla:'El morral perdido',
      aim:'Escuchar y comprender descripciones orales breves, identificando las características que permiten reconocer y diferenciar un objeto entre varias opciones.',
      historia:'Kapi pasea por los Esteros del Iberá, ve algo brillante y deja su morral colgado en una rama. El viento se lo lleva, y adentro está su mapa. Tatarendy baja a ayudarlo: desde el aire ve varias cosas que se pueden confundir con el morral.',
      consigna:'Tocá un elemento del paisaje y escuchá lo que dice Tatarendy para descubrir cuál es el morral de Kapi.',
      enPantalla:'Tocá un elemento y escuchá. Si creés que es el morral, tocá ELEGIR. Si no, tocá VER OTRO.',
      queHace:'En una vista desde arriba del estero hay cuatro elementos camuflados: una caja, un tronco, un tatú mulita y el morral. Al tocar cada uno, Tatarendy lo describe (“Entre unos pastizales veo algo redondo, con una cola larga, de color marrón”). Si elige algo que no es el morral, Tatarendy revela qué era y el narrador lo invita a seguir mirando. No hay límite de intentos.',
      termina:'Cuando elige el morral. Kapi lo abre: el mapa no está, pero al lado hay unas huellas.',
      relacion:'Presenta la historia y la necesidad de escuchar pistas. Las huellas junto al morral abren la actividad 2.' },
    { n:2, p:'P2-01', momento:'Exploración individual',
      title:'Siguiendo las huellas', pantalla:'Siguiendo las huellas',
      aim:'Observar, comparar y relacionar las características de una huella con las de varias opciones para identificar a qué animal pertenece.',
      historia:'Tatarendy piensa que el animal que dejó las huellas abrió el morral en busca de comida y se llevó el mapa. Para saber quién fue, primero recuerdan cómo son las patas de los animales de la zona.',
      consigna:'Tocá dos tarjetas para darlas vuelta. Buscá cada huella con su descripción. Después mirá la forma y las partes de la huella y tocá el animal que tiene una huella igual.',
      enPantalla:'Juego de la memoria y elección de la huella.',
      queHace:'Primero juega a la memoria con seis tarjetas: tres huellas (garza, ciervo de los pantanos y aguará guazú) y tres descripciones que se escuchan (“Son como dos gotas largas y finas”). Después compara la huella encontrada con las tres y elige la que coincide. Si se equivoca, Tatarendy le pide que mire otra vez la forma y las partes.',
      termina:'Cuando elige la huella del ciervo de los pantanos. Siguen el rastro hasta una sombra.',
      relacion:'Retoma la escucha de la actividad 1 y suma la comparación de características. La huella los lleva hasta Yvoty.' },
    { n:3, p:'P3-01', momento:'Confrontación y puesta en común',
      title:'La pista escondida', pantalla:'La pista escondida',
      aim:'Comparar descripciones y reconocer cuál aporta la información relevante para reconocer y ubicar lo que se busca.',
      historia:'Las huellas eran de Yvoty, el ciervo de los pantanos. Abrió el morral buscando comida y vio un papel, pero como no parecía rico lo dejó y se lo llevó el viento. Yvoty intenta recordar dónde lo vio.',
      consigna:'Escuchá lo que recuerda Yvoty y tocá la pieza que describe.',
      enPantalla:'Escuchá lo que recuerda Yvoty y tocá la pieza que describe.',
      queHace:'Yvoty describe el lugar por partes: una isla con agua alrededor y pastizales, un tronco muy largo y finito con rayitas, hojas largas como plumas y frutitas redondas y anaranjadas. Para cada parte hay tres piezas y el niño elige la que tiene todo lo que dice la descripción. Si elige otra, Yvoty le explica en qué no coincide (“Ese tronco es corto. El que vi era muy largo”). Con las cuatro piezas aparece la palmera pindó.',
      termina:'Cuando arma la palmera completa y Yvoty se acuerda: ahí vio el papel.',
      relacion:'Pone en común lo que se hizo en las actividades 1 y 2: para reconocer algo hay que mirar varias características a la vez. Prepara la actividad 4.',
      confrontacion:[
        ['Estrategia 1','Escucha la descripción completa y compara cada pieza con todas las características que nombra Yvoty: para la isla, que tenga agua alrededor y pastizales; para el tronco, que sea largo, finito y con rayitas.'],
        ['Estrategia 2','Descarta las piezas por la característica que no coincide: el tronco grueso y torcido no es “finito”; las hojas chiquitas no son “largas, como plumas”.'],
        ['Error frecuente','Elegir por un solo rasgo, por ejemplo cualquier tronco largo o cualquier hoja verde, sin atender al resto de la descripción. No se marca como equivocación: Yvoty dice qué parte no coincide y el niño vuelve a comparar.']] },
    { n:4, p:'P4-01', momento:'Sistematización',
      title:'El morral de las pistas', pantalla:'El morral de las pistas',
      aim:'Sistematizar las preguntas que permiten construir descripciones orales claras y completas, reconociendo qué información sirve para identificar y diferenciar personas, animales, objetos y lugares.',
      historia:'Kapi y Tatarendy hacen un alto en el camino para recordar qué preguntas los ayudaron a encontrar el morral, la huella y la palmera.',
      consigna:'Tocá cada tarjeta y guardá en el morral las preguntas que nos ayudaron en la aventura.',
      enPantalla:'Tocá cada tarjeta y guardá en el morral las preguntas que nos ayudaron.',
      queHace:'Aparecen siete tarjetas con preguntas. Al tocarlas las escucha y decide cuáles guardar. Cuatro ayudaron en la aventura, y el narrador dice para qué sirvió cada una: ¿Qué forma tiene? (el morral), ¿Qué tamaño tiene? (la palmera más alta), ¿Qué partes tiene? (las huellas y la palmera) y ¿Dónde está? (el morral y el mapa en la isla). Las otras tres (¿Qué come?, ¿Cuántos años tiene?, ¿Cómo es su casa?) no se usaron, y también dice por qué.',
      termina:'Cuando guarda las cuatro preguntas. Tatarendy dice qué aprendimos: cuantas más pistas damos, más fácil es reconocer algo.',
      relacion:'Ordena lo que apareció en las actividades anteriores. Esas preguntas se usan en la actividad 5 para elegir a quién pedirle ayuda.' },
    { n:5, p:'P5-01', momento:'Producción y cierre',
      title:'La palmera más alta', pantalla:'La palmera más alta',
      aim:'Aplicar las preguntas guía para reconocer características de los personajes, elegir el más adecuado para resolver una situación y justificar la elección con cualidades observables.',
      historia:'Yvoty los lleva a la isla de las palmeras. El mapa está en la más alta, entre las hojas. Tatarendy puede volar hasta ahí, pero con sus garras y su pico lo podría romper. Necesitan a alguien que pueda subir, moverse entre las ramas y agarrar con cuidado.',
      consigna:'Elegí al amigo de los esteros que mejor puede subir a la palmera y agarrar con cuidado el mapa. Después, escuchá a Yrupe y tocá el camino más despejado para que Yvytu suba.',
      enPantalla:'Buscá al que puede subir entre las ramas y agarrar con cuidado.',
      queHace:'Tiene tres tarjetas con su descripción: Mbyja, la serpiente (sube enroscada, pero no tiene manos); Yrupe, la garza (alas muy grandes, se enreda entre las hojas) e Yvytu, la mona carayá (manos y cola larga, trepa rápido y agarra con cuidado). Después de elegir a Yvytu, Yrupe describe dos caminos en cada tramo de la palmera (enredaderas, hojas secas, un nido con pichones, avispas, una telaraña) y el niño elige el despejado.',
      termina:'Cuando Yvytu llega arriba y baja con un pedazo del mapa. Falta el resto: la aventura continúa.',
      relacion:'Usa las preguntas de la actividad 4. Es el cierre del módulo: describir sirvió para conocer, elegir y cuidar.' }
  ],

  /* ---------- Aprendizajes en acción (Mapa de Verbos) ---------- */
  apr:[
    {verbo:'COMPARAR', otro:'RELACIONAR',
     hace:'Compara las características de una huella con diferentes opciones y relaciona su forma y sus partes con la huella encontrada.',
     comprende:'Puede reconocer que observar y comparar características permite encontrar semejanzas y diferencias, y usar esas pistas para identificar un animal.',
     curricular:['Lengua · Eje Comprensión y producción oral · Descripciones orales breves','Escucha y comprensión de descripciones apoyadas en imágenes, objetos, personajes o experiencias.']},
    {verbo:'IDENTIFICAR', otro:'RECONOCER',
     hace:'Identifica las características que aportan información para reconocer un objeto, un animal o un lugar a partir de las pistas que escucha y observa.',
     comprende:'Puede reconocer que una descripción es más útil cuando da información sobre la forma, el tamaño, el color, las partes y la ubicación de lo que se describe.',
     curricular:['Lengua · Eje Comprensión y producción oral · Descripciones orales breves','Reconocimiento y selección de información relevante en descripciones orales.']},
    {verbo:'DESCRIBIR', otro:'EXPLICAR',
     hace:'Describe las características de objetos, animales o lugares usando pistas que permiten reconocerlos.',
     comprende:'Puede producir descripciones breves con información sobre cómo es algo, qué tiene y dónde está, para ayudar a otra persona a reconocerlo.',
     curricular:['Lengua · Eje Comprensión y producción oral · Descripciones orales breves','Producción de descripciones orales breves apoyadas en imágenes, objetos, personajes o experiencias.']}
  ],

  /* ---------- Estar cerca (Acompañar) ---------- */
  card:{
    idea:'Jueguen a buscar objetos o rastros en casa o en el barrio dando pistas sobre sus formas, tamaños y colores, y elijan a quién invitar para resolver juntos la aventura.',
    /* el documento ofrece dos maneras de jugar */
    opciones:['Busquen objetos o rastros en la casa o en el barrio y den pistas sobre su forma, su tamaño y su color para que el otro adivine qué es. Pueden invitar a alguien más de la familia a resolver juntos la aventura.',
              'Jueguen al revés: la persona adulta da las pistas y el niño busca un objeto que tenga las características que escuchó.'],
    /* búsquedas cortas que propone el documento, para elegir una o varias */
    ideas:['Busquen 2 objetos con punta, finos pero resistentes, que sirvan para escribir.',
           'Busquen 3 objetos con forma de pelota que se usen para cosas distintas.',
           'Busquen 2 objetos que sirvan para lo mismo pero que sean de materiales distintos.'],
    consigna:'Elijan un objeto o un rastro escondido en la casa o en el patio y jueguen a dar y escuchar pistas sobre cómo es, hasta adivinarlo.',
    tiempo:'10 a 15 minutos',
    con:'Con alguien de la familia (mamá, papá, abuelos, hermanos o primos) o con un vecino.',
    materiales:'Objetos de la casa (juguetes, utensilios, calzado) o rastros del entorno (huellas en la tierra, hojas, marcas).',
    preguntas:['¿Qué pistas o preguntas usaron que ayudaron a adivinar más rápido de qué se trataba?',
               '¿En qué se fijaron para saber cómo era ese objeto o esa marca antes de decir la respuesta?',
               'Si tuvieran que pedir ayuda para buscar algo muy alto o difícil, ¿a quién de la familia elegirían y por qué?'],
    orientacion:'No hace falta decirle la respuesta ni corregirlo. Se lo puede orientar con preguntas como “¿De qué color es?”, “¿Qué forma tiene?”, “¿Dónde está guardado?” o “¿Para qué sirve?”.',
    mas:'Cambien los roles: que el niño invente las pistas y las preguntas, y que el adulto adivine.',
    aula:'El niño puede llevar a la escuela un objeto de la casa o contarle al grupo qué pistas usaron para adivinar en familia.',
    adapt:['Si hay poco tiempo: adivinen un objeto que esté a la vista en la habitación, en 2 minutos y con solo 2 pistas.',
           'Si no hay objetos: adivinen animales o personas conocidas imitando cómo caminan, cómo se ven o sus gestos.'],
    voz:'Llevate esta aventura a casa: escondé algo y dale pistas a tu familia para que lo adivine.',
    /* Bloque B: para el equipo, no se muestra a las familias */
    equipo:{
      retoma:'La búsqueda del morral de Kapi, las huellas de Yvoty y las cualidades de los amigos para alcanzar el mapa, con preguntas para describir (¿Cómo es?, ¿A qué se parece?, ¿Dónde está?).',
      cotidiano:'Objetos guardados en casa, pisadas en la tierra o el barro, sonidos de la calle o el patio, y personas o vecinos con distintas habilidades para ayudar.',
      hace:'Observa el entorno, escucha o da pistas orales, compara características de objetos, animales o voces y explica brevemente su elección, sin lápiz ni papel.',
      verbo:'DESCRIBIR',
      escuela:'En el aula, el docente abre un espacio para que cada niño cuente qué objeto, rastro o sonido descubrió en su casa y qué pistas usó para reconocerlo, valorando las distintas miradas sin evaluar.'
    }
  },

  /* ---------- Guía docente: orientaciones didácticas ---------- */
  guia:{
    duracion:'Diez minutos',
    referencias:'La propuesta se vincula con el contenido “Realización de descripciones orales breves que incorporen recursos de estilo de lenguaje escrito y la estructura prototípica enseñada” del Eje 1, Comprensión y producción del discurso oral, del área de Lengua del Diseño Curricular de la provincia de Corrientes (2026). Las actividades promueven la escucha y la producción de descripciones breves de manera oral, identificando cualidades y características de seres y objetos del entorno.',
    proposito:'Propiciar situaciones de intercambio oral en las que los niños puedan observar, reconocer y comunicar características de personas, animales, objetos y lugares, organizando la información relevante para producir descripciones orales breves, claras y ordenadas, con una estructura descriptiva sencilla.',
    objetivos:['Realiza descripciones orales breves de personas, animales, objetos y lugares, identificando y comunicando algunas de sus características relevantes.',
               'Organiza la información de manera clara y comprensible para que otra persona pueda reconocer lo que se describe.'],
    esperado:'Se espera que los niños logren realizar descripciones orales breves de personas, animales, objetos y lugares, identificando y comunicando algunas de sus características relevantes y organizando la información de manera clara y comprensible.',

    inicio:{
      intro:'escuchen con atención y den pistas sobre cómo son las cosas',
      relacion:'Anticipa el eje del módulo: activa la escucha atenta y la observación a partir de un juego de adivinanzas orales, antes de entrar a la pantalla.',
      variante:'Subgrupos rotativos.',
      mediacion:'Permite dar apoyos específicos y preguntas orientadoras (“¿Qué tamaño tiene?”, “¿A qué se parece?”, “¿Qué forma tiene?”) a los grupos que empiezan la adivinanza, mientras acompañás a los subgrupos que usan el módulo o la versión desconectada, sin darles la respuesta.',
      opcionA:'Si los chicos hicieron en casa la propuesta de Estar cerca, empezá por ahí: conversen un rato sobre el objeto o el rastro que adivinaron en familia y qué pistas usaron. Si no la hicieron, se puede hacer una versión rápida en el aula: con la imagen del morral de Kapi como “caja misteriosa”, alguien describe el objeto que guardó adentro, sin nombrarlo, dando pistas sobre su forma, su tamaño, su color y dónde está.',
      opcionB:'Juego “¿Qué animal soy?”: elegís al azar una tarjeta de animales del Iberá y te la ponés en la frente sin mirarla. Los chicos te dan pistas para que descubras de qué animal se trata. Después juegan en grupos, con la misma dinámica, pero intercambiando los roles: uno se pone la tarjeta y los demás dan las pistas.',
      materialesInicio:'Las 16 tarjetas de animales del Iberá están listas para imprimir en la solapa Materiales. Para la opción A, la imagen grande del morral de Kapi (también en Materiales) hace de “caja misteriosa”: se pone un objeto de la clase detrás o adentro de un sobre con la imagen.',
      desafio:'Presentá a Kapi y a Tatarendy y mostrá la imagen del morral de Kapi como si fuera una caja misteriosa, con un objeto de la clase escondido. Dales pistas breves sobre cómo es (forma, tamaño, color, dónde está) para que descubran qué es sin adivinar al azar.',
      preguntas:['¿Cómo podemos saber cuál de todos los objetos del paisaje es el morral si no podemos ir a tocarlo?',
                 '¿Qué datos o detalles de los que nos dice Tatarendy nos ayudan a no confundir el morral con una piedra o con un tronco?',
                 '¿Alguna vez tuvieron que describirle algo a alguien que no lo estaba viendo, para que lo encuentre?'],
      consigna:'Hoy vamos a ayudar a Kapi y a Tatarendy en los Esteros del Iberá. Escuchemos muy bien las pistas que nos dan desde arriba y observemos con atención para descubrir dónde está el morral perdido.',
      observar:['Si prestan atención sostenida a las descripciones orales y distinguen las pistas importantes (forma, color, tamaño, textura, ubicación) de los datos menos importantes.',
                'Si comparan las pistas que escucharon con las opciones que ven antes de responder.',
                'Qué vocabulario descriptivo usan de manera espontánea (tamaño, color, forma).'],
      puente:'Ahora que sabemos escuchar bien los detalles, vamos a los dispositivos para ayudar a Kapi a encontrar su morral.',
      despues:'Terminado el inicio, los chicos se organizan frente a los dispositivos (o en mesas para la versión desconectada) y entran a la primera actividad, “El morral perdido”. También podés abrir directamente la que elegiste para tu clase.'
    },

    desarrollo:{
      propuesta:'Las 5 actividades del módulo. Podés usarlas todas, en orden, o elegir con cuáles trabajar en la solapa “Las 5 actividades”.',
      duracion:'20 minutos.',
      organizacion:'En subgrupos frente a las tablets o computadoras.',
      docente:['Circula por las mesas observando cómo interactúan.',
               'Guía con preguntas sin dar la respuesta: “¿Qué datos de los que dijo Tatarendy les sirvieron?”, “¿Por qué descartaron esta opción?”.',
               'Ayuda a volver a escuchar las pistas (botón VOZ) y a resolver dudas sobre cómo usar el dispositivo.'],
      relanzar:['¿Recuerdan qué estaba buscando Kapi en este lugar de los esteros y por qué necesita nuestra ayuda?',
                '¿Qué les parece si tocamos VOZ para escuchar otra vez y prestar atención a un detalle que se nos haya escapado?',
                '¡Miren bien la pantalla! Tatarendy nos está dando una pista desde el cielo. ¿Quién se anima a escuchar qué dice?'],
      profundizar:['¿En qué características o detalles (forma, tamaño, color) se fijaron antes de elegir esa opción?',
                   '¿Qué pregunta de las del morral (¿cómo es?, ¿dónde está?, ¿qué tamaño tiene?) nos sirve para darnos cuenta de que esta pista es mejor que la otra?',
                   '¿Por qué les parece que las características de este personaje sirven más para subir a la palmera pindó que las de los demás?'],
      errores:[
        {e:'Confundir un objeto o un animal por guiarse por una sola característica (por ejemplo, elegir la piedra solo porque es marrón).', q:'Sugerir volver a escuchar la pista completa: “¿Decía solo el color, o también que tenía cola larga y forma redonda?”.'},
        {e:'En la actividad 3, elegir una pieza que coincide en una parte y no en todo lo que dice Yvoty.', q:'Invitar a comparar: “¿Esta pieza tiene todo lo que nos contó Yvoty, o solo una parte?”.'},
        {e:'En la actividad 5, elegir un personaje porque gusta y no por lo que puede hacer.', q:'Preguntar: “¿Este personaje puede agarrar el papel sin romperlo? ¿Puede moverse entre las ramas?”.'}],
      bloqueos:'Volver al relato: “Kapi necesita tu ayuda para encontrar su mapa. ¿Escuchamos de nuevo qué nos dice Tatarendy desde el cielo?”. Ofrecer el acompañamiento de un compañero o tocar juntos el botón de voz o de ayuda, sin dar la respuesta.',
      desacuerdos:'Pedir que cada uno explique su elección con las pistas: “Uno eligió la garza y otro la mona carayá. Escuchemos qué parte de la pista tuvo en cuenta cada uno y comparemos”.',
      convivencia:'Acordar antes de empezar: “Un compañero toca el botón para escuchar la pista y el otro elige la respuesta en la pantalla. En cada actividad cambian”.',
      indicios:['Escuchan las descripciones completas antes de tocar una opción.',
                'Usan solos las preguntas guía (“¿cómo es?”, “¿qué forma tiene?”, “¿dónde está?”) para explicar por qué una opción es la correcta o descartar las demás.',
                'Comparan varias características (forma, tamaño, color, partes) cuando miran imágenes o rastros.'],
      acelerar:'Resuelven con fluidez y pueden explicar en voz alta sus elecciones sin dudar.',
      pausar:'Tocan al azar, no recuerdan lo que escucharon o responden solo por el color o el tamaño, sin atender al resto de la pista.'
    },

    desconectada:{
      nombre:'El mazo de Tatarendy y el morral de Kapi',
      agrupamiento:'Mesas de 4 a 5 chicos',
      uso:'Reemplazo del módulo cuando no se lo puede usar (sin conectividad o sin dispositivos). También puede funcionar como estación en los subgrupos rotativos.',
      tipo:'Juego de mesa o de cartas: 12 tarjetones del estero (los 4 del módulo y 8 nuevos), un mazo de 12 pistas y las tarjetas de preguntas para describir. Todo está para imprimir en la solapa Materiales.',
      consignas:['Hoy nos convertimos en exploradores de los Esteros del Iberá. En cada mesa hay tarjetas con imágenes de objetos y animales del universo de Kapi, y un mazo de pistas. Un compañero va a sacar una pista y la va a decir para los demás. ¡Escuchemos con atención la forma, el tamaño y el color antes de señalar el tarjetón!'],
      propuesta:'Por turnos, un niño hace de Tatarendy: saca una tarjeta del mazo y dice la pista sin nombrar el elemento, por ejemplo: “Veo algo redondo, de color marrón y con una correa como cola larga, junto a una piedra… ¿Qué es?”. Los tarjetones son 12: los que aparecen en el módulo (piedra, tronco, tatú mulita y morral) y otros nuevos (caparazón de tortuga, nido de hornero, sombrero de guardaparque, mochila, canasto, banquito, canoa y camalote). Los demás escuchan, señalan el tarjetón y explican por qué lo eligieron. La comprobación la da la misma tarjeta, que tiene la respuesta dibujada en la esquina. Si aciertan, la tarjeta va al “morral” del equipo. Para avanzar, quien hace de Tatarendy inventa su propia pista con ayuda de las tarjetas de preguntas.',
      maestra:[['Dinamiza y sostiene','Circula por las mesas animando a todos: “¡Muy bien cómo escucharon esa pista! A ver qué otra pista tiene guardada Tatarendy”.'],
               ['Garantiza la rotación','Se asegura de que todos pasen por el rol de dar las pistas y por el de descubrir: “Ahora le toca a Mariana sacar la carta, a Sofía elegir las de las pistas y a Juan descubrir qué es”.'],
               ['Media sin dar respuestas','Si hay dudas, pregunta: “Escuchemos otra vez la pista: ¿dijo que era alargado o que era redondo? ¿En qué se diferencia esa piedra del morral?”.']],
      observar:['Si escuchan la descripción completa antes de decir qué es.',
                'Si relacionan las palabras con lo que ven (distinguen forma, color, tamaño y ubicación).',
                'Si justifican su respuesta en voz alta, por ejemplo: “Es este, porque la pista decía que era marrón y redondo”.',
                'Si usan las tarjetas de preguntas (“¿Cómo es?”, “¿De qué color es?”) cuando les toca dar las pistas.']
    },

    cierre:{
      actividad:'Puesta en común breve para recuperar el recorrido de Kapi y Tatarendy, en el módulo y en la actividad sin pantalla, y dejar a la vista las preguntas que sirven para describir personas, animales, objetos y lugares.',
      preguntas:['¿Qué detalles o pistas de las que escuchamos nos ayudaron a darnos cuenta de cuál era el morral y cuál era la huella, sin confundirnos?',
                 'Cuando queremos contarle a alguien cómo es algo para que lo encuentre o lo adivine, ¿qué preguntas tenemos que hacernos?'],
      aporte:'“Hoy descubrimos que para describir algo no alcanza con decir una sola cosa ni con adivinar al azar. Cuando contamos cómo es algo (su forma, su color, su tamaño, sus partes, para qué sirve y dónde está) le damos pistas a la otra persona para que se lo imagine y lo reconozca. Cuantas más pistas precisas damos, mejor nos entienden”.',
      subgrupos:['Cada equipo cuenta cómo resolvió la búsqueda: uno explica cómo descartó opciones por el tamaño o la forma; otro, qué cualidades tuvo en cuenta para elegir quién subía a la palmera (la mona Yvytu porque trepa y agarra con cuidado, la garza Yrupe que se enreda, la serpiente Mbyja que no tiene manos).',
                 'Se remarca que todos usaron la misma estrategia: escuchar, observar y comparar características.'],
      registro:'Lámina “Pistas para describir”: un dibujo del morral de Kapi rodeado por las tarjetas de preguntas guía (¿Qué es?, ¿Cómo es?, ¿De qué color es?, ¿Qué tamaño tiene?, ¿Qué forma tiene?, ¿Dónde está?). Queda en la pared del aula para consultarla en las próximas clases de lectura y escritura.'
    },

    cuaderno:{
      consigna:'Jugamos a dar pistas y adivinar objetos y personajes de los Esteros del Iberá. Pegamos el “Morral de las preguntas” para recordar qué mirar antes de describir.',
      momento:'Cierre.',
      formato:'Cada niño pega en su cuaderno la imagen del morral de Kapi (o lo dibuja) rodeado por las 6 tarjetas de preguntas guía: ¿Cómo es?, ¿De qué color es?, ¿Qué forma tiene?, ¿Dónde está?, ¿Qué tamaño tiene? y ¿Para qué sirve? La ficha está para imprimir en Materiales. Al lado dibuja un objeto que le tocó adivinar o describir durante el juego, en el módulo o en la mesa.',
      animarse:['Las huellas que dejan los caracoles.','Las huellas que dejan las hormigas.','Las huellas que dejan los grillos.','El rastro que deja una yarará.','El rastro que deja una rana.'],
      titulo:'¡Aventureros de las pistas!',
      frase:'Hoy en la escuela ayudamos a Kapi a buscar pistas usando preguntas para describir objetos y animales. En casa pueden jugar a elegir un objeto guardado y darle pistas a la familia con preguntas como “¿De qué color es?” o “¿Qué forma tiene?”. ¡A ver quién adivina más rápido!'
    },

    materiales:{
      resumen:'Tarjetas de animales del Iberá y la imagen del morral de Kapi para el inicio, 12 tarjetones y el mazo de pistas para el juego sin pantalla, y la ficha “Morral de las preguntas” para el cuaderno.',
      digitales:['Tablets, netbooks o computadoras: una por pareja o por subgrupo.',
                 'Conexión a internet para entrar a Educaplay Primaria, o el módulo cargado antes para usarlo sin conexión.',
                 'Enlace directo al módulo 2, “Una pista, una aventura”, o código QR impreso en el aula.',
                 'Auriculares para cada subgrupo o parlantes para el aula.'],
      analogicos:['Inicio: la imagen del “Morral de Kapi”, usada como “caja misteriosa” con un objeto de la clase, y las 16 tarjetas de animales del Iberá.',
                  'Actividad sin pantalla, un kit por mesa de 4 a 5 chicos: 12 tarjetones grandes, los que aparecen en el módulo (piedra, tronco, tatú mulita y morral) y otros nuevos (caparazón de tortuga, nido de hornero, sombrero de guardaparque, mochila, canasto, banquito, canoa y camalote); el mazo de 12 pistas y 6 tarjetas de preguntas guía (¿Qué es?, ¿Cómo es?, ¿De qué color es?, ¿Qué tamaño tiene?, ¿Qué forma tiene?, ¿Para qué sirve?).',
                  'Una lámina ilustrada de los Esteros del Iberá, con Kapi y la palmera pindó: puede ser la portada del módulo proyectada o impresa.',
                  'Cierre: un afiche para la lámina “Pistas para describir”, marcadores y una ficha “Morral de las preguntas” por chico para el cuaderno. Para presentar a Kapi y Tatarendy alcanza con mostrar la portada del módulo en un dispositivo.',
                  'Todo lo impreso está en el cuadernillo de esta misma solapa.'],
      preparacion:['Comprobar que los dispositivos tengan batería y que el audio funcione. Abrir el módulo antes de la clase para evitar demoras.',
                   'Armar mesas de trabajo en grupo, para trabajar frente al dispositivo o con las tarjetas del juego.',
                   'Tener las tarjetas recortadas y guardadas en sobres o en bolsitas (“morrales”), una por mesa, y el afiche del cierre preparado en el pizarrón.'],
      bibliografia:[{ref:'Ministerio de Educación de la Nación. (2004). Núcleos de Aprendizajes Prioritarios (NAP): Lengua, 1.er grado. Buenos Aires, Argentina.', estado:'Verificada'}]
    }
  }
};
