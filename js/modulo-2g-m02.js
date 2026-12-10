'use strict';
/* ======================================================================
   Módulo 2 de 2.º grado · 2G-M02 · Misión en las alturas
   ======================================================================
   Fuentes, en este orden de prioridad (mismo criterio que 1G-M01):
   - Documento para Desarrollo Digital v1.0 de MDDI (7/12/2026), con las
     Orientaciones didácticas (sección 11), Estar cerca (12) y Mapa de Verbos (13).
   - Plantilla de guía pedagógica docente completada por el equipo: aporta lo
     que MDDI no repite (variante de organización, desafíos para el desarrollo).
   - Cuadro del Mapa de Verbos (verbo principal y “otro verbo”, como en MDDI).
   - Plantilla de Acompañar · Estar cerca.
   - El prototipo del juego (2G-M02_prototipo_MATEMATICA): lo que hace el niño
     en pantalla se describe como funciona hoy el juego.
   El juego es el HTML del módulo (modulos/2G-M02-mision-en-las-alturas.html):
   se abre en un marco y cada actividad se puede abrir directamente con
   ?p=P1-01 … P5-01. Los imprimibles (tres tableros de 5 × 5 y higos dorados)
   están en materiales/tableros-mision-en-las-alturas.(html|pdf). */

MODS.alturas = {
  id:'alturas', codigo:'2G-M02', numero:2, grade:2, area:'mat',
  eje:'Números y Operaciones',
  cont:['Construcción de repertorios aditivos para desarrollar y validar estrategias de cálculo aproximado y exacto',
        'Sumas de dígitos (7 + 6, 5 + 4, etc.)',
        'Sumas de decenas enteras más unidades (10 + 8, 20 + 5, etc.)'],
  title:'Misión en las alturas', icon:'hoja',
  /* lo que se lee y se escucha al tocar el lugar en el mapa: para chicos de 2.º grado */
  blurb:'¡Yvytu, la mona carayá, tiene que trepar hasta la copa del ibapoy! Ayudala con sumas para que rescate otro pedazo del mensaje.',
  duration:'50 min',
  reward:{icon:'carta', name:'Segundo pedazo del mensaje del viento'},
  activity:'Aventura matemática con Kapi, Yvytu y Tatarendy: sumas que dan 10, dobles y pasar por la decena.',
  kw:'suma sumas sumar cálculo mental repertorio aditivo repertorios complementos al 10 sumas que dan 10 dobles doble 6 + 6 casi dobles uno más uno menos compensación descomposición descomponer pasar por la decena decena 20 dos cifras estrategias distintos caminos sobreconteo ibapoy higos Yvytu alguaciles',
  html:'modulos/2G-M02-mision-en-las-alturas.html',
  imprimibles:{ver:'Ver el cuadernillo', html:'materiales/tableros-mision-en-las-alturas.html', pdf:'materiales/tableros-mision-en-las-alturas.pdf',
    texto:'Tres tableros distintos de 5 × 5 con números del 1 al 9, como el del desafío 1 del juego, e higos dorados para recortar. Son para la actividad sin pantalla y, si querés, para retomar las sumas que dan 10 en el inicio. Cada tablero tiene parejas de casilleros pegados que suman 10 y otras que se resuelven apoyándose en el doble 6 + 6 = 12. Además trae la hoja de registro de “Llegar a 12” y las tarjetas de sumas que dan 10 y dobles para la lámina de trucos del cierre, y la ficha de 9 + 8 para el cuaderno. Al final está la clave con todas las parejas marcadas.',
    items:[['materiales/img/tablero-2g02.webp','Tableros de 5 × 5','3 modelos distintos, uno por hoja'],
           ['materiales/img/higo-dorado.webp','Higos dorados','48 fichas para recortar (6 por grupo)'],
           [null,'Para el cierre','Llegar a 12 y tarjetas para la lámina de trucos','12'],
           [null,'Para el cuaderno','La ficha de 9 + 8, dos por hoja','9 + 8'],
           [null,'Clave para el docente','Las parejas de los tres tableros','10']]},
  claveEstado:'educaplay_2G-M02_modulo',
  autoria:'Docentes: Romero Victoria Beatriz, Lator Elena y Centurión Daniela. Especialista en Didáctica: Centurión Lorena.',

  /* ---------- las cinco actividades del módulo ---------- */
  stations:[
    { n:1, p:'P1-01', momento:'Situación disparadora',
      title:'Sumas que dan 10', pantalla:'Sumas que dan 10',
      aim:'Identificar y seleccionar pares de números contiguos en un tablero cuya suma sea exactamente 10, utilizando el repertorio memorizado de complementos a 10, para hacer madurar los higos que le dan energía a Yvytu para subir de rama.',
      historia:'Kapi sigue el rastro de otro pedazo del mensaje perdido de Ñasaindy, que quedó enganchado en la copa de un ibapoy enorme. Como no puede trepar, le pide ayuda a Yvytu, la mona carayá. Cada rama solo resiste su peso si el cálculo que la sostiene es exacto: cada cálculo correcto madura un higo y cada higo le da energía para el siguiente salto.',
      consigna:'Buscá casilleros que están pegados y que juntos sumen 10.',
      enPantalla:'Buscá casilleros pegados que sumen 10.',
      queHace:'En un tablero de 5 × 5 con números del 1 al 9 une dos casilleros vecinos (arriba, abajo, a un costado, nunca en diagonal). Si suman 10, aparece un higo dorado con el 10 y se llena el medidor de energía. Si no suman 10, el narrador hace con él un sobreconteo (“ocho, nueve, diez, once”) y lo invita a probar otra pareja, sin sonido de error. Si pasan 10 segundos sin jugar, una mano muestra cómo se unen dos casilleros.',
      termina:'Cuando encuentra 4 parejas que suman 10. Yvytu come el higo y salta a la rama.',
      relacion:'Es la actividad de apertura: retoma la historia del módulo 1 (“El mensaje del viento”) y los complementos al 10 que los chicos ya tienen. Deja el 10 disponible como apoyo para el desafío 2.' },
    { n:2, p:'P2-01', momento:'Exploración individual',
      title:'Los alguaciles, el 10 y los dobles', pantalla:'Los alguaciles, el 10 y los dobles',
      aim:'Clasificar cuentas que llevan los alguaciles según la suma conocida que sirve de apoyo para resolverlas (6 + 4 = 10 o 6 + 6 = 12), y reconocer cálculos que admiten los dos apoyos, como 6 + 5.',
      historia:'Yvytu llega a una rama a media altura. A su alrededor vuela una nube de alguaciles y cada uno lleva una cuenta en las alas. En la rama hay dos carteles con sumas conocidas: 6 + 4 = 10 y 6 + 6 = 12.',
      consigna:'Tocá un alguacil y después tocá la cuenta resuelta que te ayuda a resolver la suya.',
      enPantalla:'Tocá un alguacil y después tocá la cuenta resuelta que te ayuda a resolver la suya.',
      queHace:'Decide por sí mismo qué cuenta resuelta le sirve a cada uno de los 6 alguaciles (6 + 3, 7 + 4, 6 + 7, 6 + 8, 6 + 5 y 5 + 6): toca el alguacil, que queda marcado, y después toca el cartel de la rama. Si la rama sirve, aparece la relación en un globo (“Como 6 + 6 = 12, entonces 6 + 7 da 13”) y el higo absorbe energía. Si no sirve, el alguacil da una vuelta en el aire y vuelve a su lugar, sin sonido de error. 6 + 5 y 5 + 6 valen en las dos ramas.',
      termina:'Cuando los 6 alguaciles están en una rama que les sirve, el higo madura del todo y toca CONTINUAR.',
      relacion:'Usa el 10 de la actividad 1 y suma el doble como segunda referencia. Prepara la confrontación de caminos de la actividad 3.' },
    { n:3, p:'P3-01', momento:'Confrontación y puesta en común',
      title:'Distintos caminos para una misma cuenta', pantalla:'Distintos caminos para una misma cuenta',
      aim:'Reconocer que una misma cuenta (8 + 5) puede resolverse con distintos procedimientos que llegan al mismo resultado (13), asociar cada procedimiento con su descripción e identificar la descripción que no corresponde a ninguno.',
      historia:'Yvytu llega a una horqueta, bien arriba. Kapi ya no la ve entre las hojas y aparece Tatarendy, la guacamaya, para contarle lo que pasa allá arriba. En la horqueta se ven tres caminos distintos para resolver 8 + 5.',
      consigna:'Para resolver 8 + 5, aparecieron tres caminos distintos. Descubrí cuál es cuál.',
      enPantalla:'Para resolver 8 + 5, aparecieron tres caminos distintos. Descubrí cuál es cuál.',
      queHace:'Toca cada viñeta para ver la animación de Yvytu, que el narrador va contando: saltar de uno en uno desde el 8; saltar 2 hasta el 10 y después 3 más; pensar el 8 como 5 + 3, juntar los dos 5 y sumar los 3 que quedaron. Las tarjetas se escuchan al tocarlas. Para ubicarlas, toca una tarjeta y después la viñeta que explica. Una tarjeta (“Pensó el 5 como 4 + 1”) no corresponde a ninguna. Si la tarjeta no es la de esa viñeta, vuelve sola a la bandeja, sin texto ni sonido.',
      termina:'Cuando las tres tarjetas correctas están en su viñeta y termina el diálogo de cierre de Tatarendy y Yvytu.',
      relacion:'Amplía lo de la actividad 2 (6 + 5 admitía dos apoyos): ahora una misma cuenta se resuelve de tres maneras. Lo que se compara acá se ordena y se nombra en la actividad 4.',
      confrontacion:[
        ['Estrategia 1','Contar desde el 8 cinco saltos cortos y consecutivos: 9, 10, 11, 12 y 13 (sobreconteo).'],
        ['Estrategia 2','Completar primero el 10: sumar 2 al 8 para llegar a 10 y después los 3 que quedan para llegar a 13.'],
        ['Estrategia 3','Descomponer el 8 en 5 + 3 para formar el doble 5 + 5 = 10 y sumar después los 3: 10 + 3 = 13.'],
        ['Error frecuente','Pensar que se pensó el 5 en partes cuando en realidad se pensó el 8 como 5 + 3. Conviene volver a mirar la animación: qué número se parte y cómo se usan sus partes.']] },
    { n:4, p:'P4-01', momento:'Sistematización',
      title:'Sumas que ayudan a sumar', pantalla:'Sumas que ayudan a sumar',
      aim:'Utilizar una suma ya conocida (un complemento al 10 o un doble) como apoyo para resolver una suma nueva, ajustar el resultado en uno más o uno menos e institucionalizar el procedimiento de apoyarse en cálculos memorizados.',
      historia:'Tatarendy vuela junto a Yvytu hasta la rama más alta que alcanzan. Ahí Yvytu encuentra dos cálculos conocidos: 6 + 4 y 6 + 6.',
      consigna:'Elegí qué suma ya conocida puede ayudarte a resolver 6 + 5. Después, lo mismo para 6 + 7.',
      enPantalla:'Elegí qué suma ya conocida puede ayudarte a resolver 6 + 5.',
      queHace:'Elige el apoyo (6 + 4 = 10 o 6 + 6 = 12) y se arma la cadena “6 + 4 = 10 → 10 … = ?”, mientras el narrador pregunta: “¿Qué hay que hacerle a la suma conocida 6 + 4 para obtener 6 + 5?”. Después decide el ajuste entre tres tarjetas: sumar 1, restar 1 o sumar 3. Si el ajuste no lleva al resultado, el narrador lo prueba en voz alta con él (“Seis más seis es igual a doce, y doce más tres es igual a quince. Probá con otra opción”) y puede volver a elegir. Hace lo mismo con 6 + 7.',
      termina:'Cuando completa los caminos de 6 + 5 y de 6 + 7 y escucha el cierre de Tatarendy: “Hay sumas que ya conocemos que nos ayudan a resolver otras sumas”.',
      relacion:'Retoma los dos apoyos del desafío 2 y la elección de un camino entre varios del desafío 3. Apoyarse en un cálculo conocido y ajustar es la base que el desafío 5 lleva a números de dos cifras.' },
    { n:5, p:'P5-01', momento:'Producción y cierre',
      title:'La copa del ibapoy y el mensaje recuperado', pantalla:'La copa del ibapoy',
      aim:'Transferir los complementos al 10 y el cálculo reflexivo al procedimiento de “pasar por la decena” con números de dos cifras: resolver dos saltos guiados (16 + 8 con base en 16 + 4 = 20, y 9 + 8 con base en 9 + 1 = 10) y producir luego una descomposición propia para 17 + 6.',
      historia:'Yvytu ya está en lo más alto del ibapoy. Con tres saltos exactos alcanza el pedazo del mensaje y lo comparte con Tatarendy y Kapi: “¡Atención! La gran crecida comenzó a llegar”.',
      consigna:'Completá los saltos pasando por el 10 para que Yvytu alcance el mensaje.',
      enPantalla:'Completá los saltos pasando por el 10 para alcanzar el mensaje.',
      queHace:'En los dos primeros saltos elige qué parte del 8 falta sumar (16 + 4 = 20 → 20 + 4 = 24; 9 + 1 = 10 → 10 + 7 = 17). En el último desarma el 6 por sí mismo con piezas del 1 al 5: primero completa el 20 (17 + 3, o 17 + 2 + 1) y después suma lo que queda hasta 23. Se valida cualquier combinación que pase por el 20. Toca un número y después el lugar vacío. Cuando llega a 20, el narrador le recuerda: “Ya usaste 3 de los 6. ¿Cuánto falta usar del 6 para llegar al resultado final?”.',
      termina:'Cuando completa los tres saltos, Yvytu recupera el mensaje y aparece la pantalla de misión cumplida.',
      relacion:'Es la última actividad: extiende la estrategia de “hacer escala en el 10” a “hacer escala en el 20”. Deja abierta la historia hacia el módulo 3, donde hay que avisar a los habitantes del monte que llega la crecida.' }
  ],

  /* ---------- Aprendizajes en acción (Mapa de Verbos) ---------- */
  apr:[
    {verbo:'RELACIONAR', otro:'USAR',
     hace:'Recupera sumas que ya conoce, como los complementos a 10 y los dobles, y las usa como apoyo para resolver sumas nuevas.',
     comprende:'Puede comprender que una suma conocida puede ayudarlo a resolver otra que todavía no tiene automatizada, ajustando el resultado cuando corresponde.',
     curricular:['Matemática · Eje Número y Operaciones · Sumas y restas','Construcción de repertorios aditivos para desarrollar y validar estrategias de cálculo aproximado y exacto.']},
    {verbo:'COMPARAR', otro:'RELACIONAR',
     hace:'Compara distintos caminos para resolver una misma suma y reconoce qué procedimiento representa cada animación.',
     comprende:'Puede reconocer que una misma suma puede resolverse de diferentes maneras y que algunos procedimientos resultan más económicos que otros.',
     curricular:['Matemática · Eje Número y Operaciones · Sumas y restas','Estrategias personales de cálculo mental, descomposición aditiva y validación de distintos procedimientos.']},
    {verbo:'CONSTRUIR', otro:'CREAR',
     hace:'Construye una descomposición propia de una suma nueva, seleccionando y combinando las piezas que necesita para llegar primero a una decena y luego completar el cálculo.',
     comprende:'Puede resolver una suma de dos cifras descomponiendo el segundo sumando, completar primero la decena más próxima y sumar después lo que queda.',
     curricular:['Matemática · Eje Número y Operaciones · Sumas y restas','Descomposición aditiva y procedimiento de pasar por la decena; producción autónoma de estrategias de cálculo.']}
  ],

  /* ---------- Estar cerca (Acompañar) ---------- */
  card:{
    idea:'Busquen objetos pequeños en casa y jueguen a armar parejas que sumen 10 para ayudar a la mona Yvytu a conseguir energía. Conversen sobre los distintos caminos y trucos que usan para resolver las sumas rápidamente.',
    consigna:'Junten un grupo de objetos pequeños y jueguen a encontrar todas las formas posibles de armar “dieces” (parejas que sumen 10) para hacer madurar los higos del ibapoy.',
    tiempo:'10 a 15 minutos',
    con:'Un familiar, un vecino, hermanos, primos o amigos.',
    materiales:'Tapitas, botones, porotos, ramitas o piedras.',
    preguntas:['Si ya tenemos 6 objetos en una mano, ¿cuántos nos faltan agregar para armar un grupo de 10 como los que necesita Yvytu?',
               'Para resolver una cuenta difícil como 8 + 5, ¿qué te resulta más fácil: contar de a uno o ayudarte con una suma que ya sabés de memoria?',
               '¿Qué otra combinación de dos números se te ocurre que también sume 10?'],
    orientacion:'Si aparece algún obstáculo, se le puede sugerir que cuente los objetos, o animarlo a avanzar: “¿Cuánto le falta a este número para llegar a 10?”, “Seguro que vos ya sabés cuánto falta para llegar a 10 sin contar todos”. Lo importante es valorar todos los caminos que use para llegar al resultado e invitarlo a probar, contando todos para verificar si hay 10 y cambiando lo que haga falta.',
    mas:'Prueben con números un poco más grandes. Armen dos grupos de objetos, por ejemplo 8 y 6, o 17 y 5, y jueguen a averiguar cuántos hay en total sin contarlos todos. Para verificar, vean cómo pueden desarmar un grupito para armar un “10” y cuántos objetos quedan sueltos (por ejemplo, desarmar el 6 en 2 + 4 para sumarle 2 al 8).',
    aula:'Puede contarles a sus compañeros qué objetos usó en casa, mostrar los cálculos que hizo o llevar anotadas algunas sumas que puede resolver sin hacer la cuenta.',
    adapt:['Si hay poco tiempo: armen una sola ronda rápida de “parejas de 10” con los dedos de las manos mientras cocinan o ponen la mesa.',
           'Si no hay objetos: jueguen al “veo veo” de cálculos en el patio o la vereda: cuenten plantas, baldosas o autos y piensen cuánto falta para completar la decena.'],
    voz:'Llevate esta misión a casa: buscá parejas de objetos que sumen 10 para darle energía a Yvytu.',
    /* Bloque B: para el equipo, no se muestra a las familias */
    equipo:{
      retoma:'Los personajes Yvytu (la mona carayá) y Kapi (el carpincho), la búsqueda de higos dulces para ganar energía y la estrategia de completar 10 o usar sumas conocidas (como los dobles) para resolver cálculos nuevos.',
      cotidiano:'Elementos cotidianos del hogar (tapitas, botones, porotos, fideos o piedritas) y las formas en que resolvemos cuentas rápido cuando compramos o repartimos cosas.',
      hace:'Manipula los objetos sueltos para armar grupos de 10, propone combinaciones numéricas y explica con sus palabras cómo pensó la suma.',
      verbo:'CONSTRUIR',
      escuela:'El docente puede iniciar la clase invitando a los chicos a contar qué objetos usaron en casa y qué “trucos” o parejas de números descubrieron que son más fáciles de sumar para llegar a 10 o a números más grandes.'
    }
  },

  /* ---------- Guía docente: orientaciones didácticas ---------- */
  guia:{
    duracion:'50 minutos',
    referencias:'El módulo se enmarca en el Diseño Curricular Jurisdiccional de Educación Primaria de Corrientes, dentro del eje Número y Operaciones, para 2.º grado. En el Primer Ciclo se prioriza la construcción del sentido del número y la comprensión progresiva del sistema de numeración decimal mediante la exploración de regularidades, la lectura, escritura, comparación y orden de números, así como la construcción de repertorios aditivos y estrategias personales de cálculo mental. En este marco, la propuesta plantea situaciones contextualizadas que favorecen la descomposición aditiva, el reconocimiento de regularidades, la validación de estrategias y el cálculo mental, promoviendo una progresiva autonomía en la resolución de problemas. Para ello recupera elementos del entorno natural y cultural de Corrientes, como el carpincho Kapi, la mona Yvytu, la guacamaya Tatarendy, los alguaciles y el árbol ibapoy, que funcionan como recursos didácticos que dan sentido a los desafíos numéricos.',
    proposito:'Que el niño construya y utilice un repertorio de sumas memorizadas (complementos al 10 y dobles) como herramienta para resolver nuevos cálculos con mayor agilidad. Se espera que reconozca que una misma suma puede resolverse mediante distintos procedimientos igualmente válidos y que avance progresivamente hacia la descomposición de un sumando para completar la decena más próxima.',
    objetivos:['Reconoce y usa las sumas que dan 10 y los dobles como sumas conocidas.',
               'Relaciona una suma nueva con una suma conocida y ajusta el resultado (uno más, uno menos).',
               'Compara distintos procedimientos para una misma suma y reconoce que llegan al mismo resultado.',
               'Descompone un sumando para completar la decena más próxima y resolver sumas de dos cifras.'],
    esperado:'Que el niño logre utilizar sumas ya memorizadas (los complementos que dan 10 y los dobles) como apoyo para resolver nuevas sumas, a partir de estrategias de descomposición y “paso por la decena” (completar la decena más próxima y sumar lo que resta). Reconocer que una misma cuenta puede resolverse por caminos distintos e igualmente válidos, y producir por sí mismo la descomposición necesaria para resolver un cálculo nuevo de dos cifras, ampliando el procedimiento de sumas simples con apoyo en el 10 a sumas que requieren pasar por una decena mayor.',

    inicio:{
      pone:'las sumas que dan 10 y los dobles con tapitas',
      relacion:'Reactiva los conocimientos previos necesarios para la aventura. Se enfoca en que los chicos automaticen los “dieces” (sumas que dan 10) y los dobles de una cifra, que serán los pilares para resolver las misiones en el ibapoy.',
      variante:'Subgrupos rotativos. La plantilla del equipo propone además empezar en grupo total para la dinámica introductoria y después organizar equipos de 2 o 3 chicos según los dispositivos disponibles.',
      mediacion:'Para sostener la atención del grupo durante la puesta en común inicial, brindá ayudas específicas a los equipos sin intervenir directamente en las respuestas, y moderá los turnos de palabra para que los chicos compartan cómo pensaron las cuentas.',
      opcionA:'Si los chicos hicieron en casa la propuesta de Estar cerca, empezá por ahí: invitalos a compartir qué objetos usaron y qué “trucos” o parejas de números descubrieron que son más fáciles de sumar para llegar a 10 o a números más grandes. Escuchá sin calificar y anotá en el pizarrón algunas parejas que aparezcan.',
      opcionB:'Si no todos la hicieron, o preferís empezar en el aula, jugá “La lata de las tapitas”. Primera ronda: cada grupo tiene una lata con 10 tapitas; por turnos, uno saca un puñado y los demás dicen cuántas quedaron adentro. Segunda ronda: ahora son 12 tapitas afuera; por turnos, cada uno pone en la lata dos grupos con la misma cantidad y los demás dicen cuántas quedaron afuera.',
      materialesInicio:'Por grupo: una lata y 12 tapitas (o fichas, porotos, botones). Si querés retomar los “dieces” con la imagen del juego, podés usar uno de los tableros de 5 × 5 de la solapa Materiales.',
      desafio:'Contá que Kapi vio que otro pedazo del mensaje quedó enganchado en la copa del ibapoy, pero como tiene patitas cortas no puede trepar. Le pide ayuda a Yvytu, la mona carayá, que necesita mucha energía para subir: cada cuenta exacta hace madurar un higo que le da fuerza para el siguiente salto.',
      preguntas:['¿Se acuerdan qué números sumados daban 10? Por ejemplo, si tenemos 7, ¿cuánto falta para llegar a 10?',
                 'Si 6 + 6 es 12, el resultado de 6 + 7, ¿estará cerca de 12?'],
      consigna:'En cada grupo tienen una lata con 10 tapitas. Por turnos, cada uno saca de la lata un grupo de tapitas. Los demás dicen en voz alta cuántas creen que quedaron en la lata. Gana un punto el primero que lo dice bien; si nadie acierta, el punto es del que sacó las tapitas. Juegan dos rondas. Después, con 12 tapitas afuera, cada uno pone en la lata dos grupos con la misma cantidad y los demás adivinan cuántas quedaron afuera.',
      observar:['Si recurren al conteo de uno en uno, al sobreconteo o si ya tienen disponibles las sumas que dan 10.',
                'Si usan los dobles (6 + 6, 5 + 5) para la segunda ronda o necesitan contar todas las tapitas.'],
      puente:'Ya conocen algunas sumas que dan 10. ¡Ahora ayudemos a Kapi! Entren a la plataforma para darle energía a Yvytu en su primera trepada por el ibapoy.',
      despues:'Terminado el inicio, pasan a la pantalla (tablets, computadoras o celulares). Podés seguir las cinco actividades en orden o abrir directamente la que elegiste para tu clase (solapa “Las 5 actividades”).'
    },

    desarrollo:{
      propuesta:'Las cinco actividades del módulo. La guía de los docentes propone empezar por los desafíos 1 (tablero de sumas que dan 10) y 2 (los alguaciles, el 10 y los dobles). Podés usarlas todas, en orden, o elegir con cuáles trabajar en la solapa “Las 5 actividades”.',
      duracion:'20 minutos aproximadamente.',
      organizacion:'Parejas o tríos con netbooks, tablets, celulares o computadoras. Mientras juegan, recorré los grupos e intervení de forma indirecta: guiá la mirada ante posibles bloqueos y registrá las estrategias personales de cada chico.',
      docente:['Recorrer los grupos y observar.','Guiar la mirada sin anticipar la respuesta.','Registrar las estrategias que aparecen.'],
      relanzar:['Ustedes ya saben muchas sumas que dan 10, ¡busquen las parejas!',
                '¿Por qué rama irá Yvytu ahora?',
                '¡Ustedes pueden hacerlo! Prueben con otra de las ramas.',
                '¡Falta muy poco para ver qué dice el mensaje secreto!'],
      profundizar:['Si ya sabemos que 6 + 6 es 12, ¿se puede saber rápido cuánto es 6 + 7? ¿Cómo nos ayuda eso?',
                   '¿Habrá un solo camino correcto para resolverlo? Por ejemplo, para saber cuánto es 6 + 5, ¿sirve saber que 6 + 4 = 10? ¿Y que 6 + 6 = 12?'],
      errores:[
        {e:'Unir por parecido visual (“los dos empiezan con 6”).', q:'Mostrar el límite de ese criterio con un caso: “6 + 3 y 6 + 8 también empiezan con 6. ¿Usarías el 6 + 4 para los dos? ¿Te sirve igual?”.'},
        {e:'No comprenden la compensación: uno más o uno menos en un sumando.', q:'Hacer visible qué número cambió: “¿Qué número es distinto entre 6 + 4 y 7 + 4? ¿Es más o es menos?”, “6 + 7, ¿estará más cerca de 6 + 6 o de 6 + 4?”. Para el “uno menos”, que suele costar más, usar la banda numérica para ir hacia atrás.'},
        {e:'Confundir qué número se descompone (en el desafío 3, creer que se partió el 5 cuando se partió el 8).', q:'Volver a mirar la animación: “¿Qué número se partió? ¿En qué partes? ¿Con quién se juntó una de esas partes para formar el 10?”.'}],
      bloqueos:'Si un equipo no encuentra parejas en el tablero del desafío 1: “Recuerden que los números tienen que estar juntos”, “Ustedes conocen muchas sumas que dan 10. Si tengo un 8, ¿qué número vecino le sirve para formar 10?”. Si no avanzan en el desafío 2, retomá la consigna y relacioná cada suma conocida con las que ayuda a resolver: “Si sabés que 6 + 4 = 10, ¿cuáles de las cuentas de los alguaciles podés resolver rápido? ¿Habrá otras?”.',
      desacuerdos:'Si dos compañeros no se ponen de acuerdo sobre la rama de un alguacil: “Antes de tocarla en la pantalla, explicale a tu compañero por qué creés que esa suma te sirve para calcular la cuenta del alguacil, y anótenlo en un borrador para probarlo juntos”.',
      convivencia:'Establecé roles que se alternan: “En esta pantalla uno elige la estrategia y el otro toca; en la siguiente cambian”.',
      indicios:['Resuelven los cálculos mentalmente, sin contar de uno en uno con los dedos.',
                'Usan argumentos como “uso este porque está cerca del 10” o “este es el doble más uno”.',
                'En el último desafío desarman el 6 para llegar primero al 20.'],
      acelerar:'Si un equipo resuelve los desafíos 1 y 2 de forma automática, encaminalo hacia los desafíos de descomposición (4 y 5).',
      pausar:'Si un equipo se traba una y otra vez en el desafío 1 o 2, pausá y retomá en el pizarrón, con todo el grupo, las sumas que dan 10 y los dobles que ya conocen; después vuelven al juego.'
    },

    desconectada:{
      uso:'Reemplazo del módulo cuando no hay conectividad o dispositivos para todo el grupo (en ese caso trabaja todo el grado con ella), o complemento simultáneo en estaciones rotativas.',
      tipo:'Juego de mesa con tableros de 5 × 5 y fichas de higos dorados. Los tres tableros y los higos para recortar están en la solapa Materiales.',
      consignas:['Busquen en el tablero cuatro parejas de números vecinos que sumen 10 para hacer madurar un higo.',
                 'Busquen en el tablero dos parejas de números vecinos cuya suma pueda resolverse sabiendo que 6 + 6 = 12.'],
      propuesta:'Cada equipo recibe un tablero de 5 × 5 con números del 1 al 9 y 6 fichas de higos dorados. En parejas o tríos buscan casilleros vecinos (arriba, abajo, a la izquierda o a la derecha) que sumen exactamente 10; cada vez que encuentran una pareja (por ejemplo 7 y 3, 6 y 4) ponen un higo sobre la unión. Después buscan parejas cuya suma se pueda resolver con 6 + 6 = 12 (6 y 5, 6 y 7, 6 y 8). El juego termina cuando los 6 higos maduros están en el tablero. Si repartís los tres modelos de tablero, en el cierre los grupos pueden comparar parejas distintas.',
      maestra:[['Anima el juego','“¡Vamos a buscar esos higos para Yvytu! Si encontrás un 8, buscale un vecino que lo ayude a llegar a 10.”'],
               ['Valida sin dar respuestas','“¿Cómo saben que esa pareja suma 10? ¿Cómo los ayuda el 6 + 6 con esta otra?”'],
               ['Sostiene los turnos','Regula quién busca la pareja y quién pone el higo, y que cambien en cada ronda.']],
      observar:['Si identifican los complementos de 10 de manera directa (recuperación memorizada) o si necesitan contar de uno en uno con elementos auxiliares.',
                'Si explican las parejas del doble con “uno más” o “uno menos” que 12.']
    },

    cierre:{
      actividad:'“Llegar a 12” (5 a 10 minutos). Sirve como refuerzo después del módulo o como aplicación a una situación nueva después de la actividad desconectada. En equipos de dos o tres, con un dado y una hoja: por turno, cada uno tira el dado y dice rápido cuánto hay que sumarle al número que salió para llegar a 12. Anotan el número del dado y lo que hay que sumar. Después comparten con la clase. Ajustá la cantidad de rondas según los avances del grupo.',
      preguntas:['Cuando Yvytu tenía que calcular una cuenta difícil como 8 + 5 o 16 + 8, ¿en qué cuentas conocidas se apoyaron para encontrar el resultado?',
                 '¿Por qué número redondo nos convenía pasar siempre para no caernos de las ramas más altas?'],
      aporte:'Retomá lo que dijeron los chicos y nombrá el saber: “Descubrimos junto a Kapi, Yvytu y Tatarendy que para resolver una suma difícil no hace falta contar de a uno. Podemos buscar los números amigos que forman 10, usar los dobles que ya sabemos de memoria, o desarmar un número en pedacitos para pisar la decena (como el 10 o el 20) y después sumar el resto. ¡Todos estos caminos valen!”.',
      subgrupos:['Si usaron la actividad desconectada: comparen por grupos las parejas que encontró cada uno, sobre todo las que se resolvieron con el doble.',
                 'Si usaron el juego: comparen cómo resolvieron la última misión de la copa, 17 + 6. Un equipo puede contar cómo desarmó el 6 en 3 + 3 para hacer 17 + 3 = 20 y luego 20 + 3 = 23, y otro si pensó un camino distinto (por ejemplo 2 + 1 y 3).'],
      registro:'Lámina colectiva de “trucos matemáticos”: se pegan las tarjetas que descubrieron los chicos (las sumas que dan 10, los dobles) y ejemplos de cómo esas sumas conocidas sirvieron para resolver otras.'
    },

    cuaderno:{
      consigna:'Yvytu resolvió la cuenta 9 + 8 desarmando uno de los números para pasar por el 10. Dibujá en tu cuaderno cómo lo pensaste y escribí el resultado final.',
      momento:'Cierre.',
      formato:'Escritura propia del cálculo, mostrando los pasos intermedios y no solo el resultado final. La ficha de 9 + 8, con la banda numérica y espacio para dibujar, está en el cuadernillo de la solapa Materiales.',
      titulo:'¡Hoy ayudamos a Kapi e Yvytu a recuperar un mensaje importante en el ibapoy!',
      frase:'En casa, pueden jugar a desafiarse a decir combinaciones de números que den 10 exacto sin usar los dedos. ¡Averigüen quién lo dice más rápido!'
    },

    materiales:{
      digitales:['Dispositivos: netbooks, tablets, celulares o computadoras cargados, uno por pareja o trío.',
                 'Acceso: enlace directo al módulo 2G-M02 “Misión en las alturas” (o el módulo cargado previamente para usar sin conexión).',
                 'Audio: parlantes para el aula, o auriculares si se trabaja en estaciones simultáneas, para escuchar a Kapi, Yvytu y Tatarendy.'],
      analogicos:['Inicio: por grupo, una lata y 12 tapitas o fichas.',
                  'Actividad sin pantalla: un tablero de 5 × 5 y 6 higos dorados por grupo. Están en el cuadernillo para imprimir de esta solapa; si no se puede imprimir, el tablero se dibuja en una hoja cuadriculada y los higos se reemplazan por tapitas o porotos.',
                  'Cierre: un dado por equipo y la hoja de registro de “Llegar a 12”; para la lámina de trucos, un afiche, marcadores, cinta adhesiva y las tarjetas de sumas que dan 10 y dobles del cuadernillo.'],
      preparacion:['Probar la conectividad con anticipación, o tener listas las actividades desconectadas si no hay internet. Dispositivos con batería completa y el enlace del juego probado antes de la clase.',
                   'Si se trabaja en modalidad desconectada o mixta, disponer las mesas en grupos para facilitar el trabajo en parejas y el debate sobre las estrategias.'],
      bibliografia:[{ref:'Bressan, A. M., & Bogisic, B. (2015). La estimación y el cálculo mental en la escuela primaria. Universidad Nacional de Río Negro.', estado:'Verificada'},
                    {ref:'Ministerio de Educación de la Nación. (2018). Núcleos de aprendizajes prioritarios (NAP): Matemática. 2.° grado.', estado:'Verificada'},
                    {ref:'Saiz, I., & Parra, C. (2021). Hacer matemática juntos 2. Estrada.', estado:'Verificada'}]
    }
  }
};
