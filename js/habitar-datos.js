/* Datos de Habitar, cargados al entrar a Acompañar. */
/* ---------- Habitar lo digital (Acompañar > Estar cerca) ----------
   Tres temas del taller. Cada uno tiene:
   · escenas "Para pensar entre adultos" (3 respuestas posibles, ninguna es la correcta)
   · dinámicas "Para hacer juntos" dentro del mundo de Kapi (con audio, cierre fuera de pantalla)
   Contenido: borrador del equipo. */
const HABITAR = {
  autonomia:{ title:'Aprender con autonomía', sub:'Ayudar sin resolver por ellos.', personaje:'kapi', listo:true,
    saludo:'Ayudar sin resolver por ellos. Mirá estas situaciones y pensá qué harías vos.',
    escenas:[
      {id:'e1', title:'«No me sale, hacelo vos»', lead:'Martina se traba en una actividad y te pide que la hagas por ella.',
       texto:'Martina está jugando una actividad de Kapi en el celular. A los pocos segundos de empezar, se frena y le dice a la persona adulta que la acompaña: «No me sale, hacelo vos».',
       opc:[
        {q:'Lo hago yo para que no se frustre.', fav:'Que la actividad avance y el momento siga tranquilo.', ojo:'Frustrarse es parte de aprender. Si pasa seguido, puede quedar la idea de que la solución siempre llega de afuera. Se puede combinar con presencia: hacer juntos el primer paso y que siga solo.'},
        {q:'Le pido que me cuente qué intentó hasta ahora.', fav:'Preguntar «¿qué probaste?» la ayuda a pensar y a encontrar el paso siguiente con una ayuda a su medida.', ojo:'Pide un rato de presencia adulta. A veces necesita calmarse un momento antes de poder contar.'},
        {q:'Le digo que siga sola y me llame cuando termine.', fav:'Que tenga espacio para probar a su manera y sienta que confían en ella.', ojo:'A esta edad, quedarse solo frente a la traba puede llevar a abandonar. Se puede combinar con presencia: quedarse cerca un momento antes de irse.'}],
       fondo:'Frustrarse es parte de aprender. Preguntar «¿qué probaste?» ayuda a pensar. Hacerlo por ella o dejarla sola tienen su razón de ser, pero se pueden combinar con presencia.',
       idea:{t:'La escalera de ayudas', txt:'Antes de dar la respuesta, subí un escalón por vez:',
        pasos:['Esperar unos segundos.','Poner en palabras lo que siente: «Veo que te frustraste, es parte de aprender».','Preguntar: «¿Qué probaste? ¿Qué te pide la actividad?».','Dar una pista: «Mirá otra vez el dibujo de arriba».','Hacer juntos: «Vos tocás, yo te acompaño».']}},
      {id:'e2', title:'«Dejame solo, quiero hacerlo yo»', lead:'Pide jugar sin ayuda y tenés que decidir cómo acompañar sin invadir.',
       texto:'Benjamín tiene 7 años y está jugando en la tablet. La persona adulta que lo acompaña se sienta a su lado para ayudarlo. Benjamín tapa la pantalla con la mano y dice: «Dejame solo, quiero hacerlo yo».',
       opc:[
        {q:'Me quedo al lado mirando la pantalla.', fav:'Estar atento por si se traba y ver cómo resuelve.', ojo:'Puede sentir que lo controlan y que no confían en él. Si me quedo, mejor mirar sin intervenir.'},
        {q:'Me quedo cerca haciendo otra cosa, disponible.', fav:'Que tenga espacio y confianza, y sepa que hay alguien cerca si lo necesita.', ojo:'Conviene decírselo con palabras, «estoy cerca si me necesitás», para que se anime a llamar.'},
        {q:'Acordamos un momento para que me muestre lo que hizo.', fav:'Que se sienta protagonista y tenga ganas de contar lo que logró.', ojo:'Si se traba antes, puede no animarse a pedir ayuda. Vale avisarle que puede llamar antes de ese momento.'}],
       fondo:'La autonomía crece con confianza y con un «estoy cerca si me necesitás».',
       idea:{t:'Estoy cerca si me necesitás', txt:'Cuando pida jugar solo, decile esa frase antes de alejarte y quedate a la vista. Al terminar, pedile que te muestre algo que hizo solo, contale qué te gustó y preguntale: «¿Cómo te sentiste haciéndolo vos?».'}},
      {id:'e3', title:'«Yo ya busqué y dice esto. ¿Está bien?»', lead:'Muestra lo que encontró en internet y te pregunta si es cierto.',
       texto:'Valentina tiene 8 años y está haciendo una tarea en la tablet. Buscó en internet cuántos años vive un carpincho y le apareció una respuesta. Te la muestra y te pregunta: «Yo ya busqué y dice esto. ¿Está bien?».',
       opc:[
        {q:'Le digo que sí, que confíe.', fav:'Que se sienta acompañado y que el momento siga tranquilo.', ojo:'Si siempre decimos que sí sin mirar, puede creer que todo lo que aparece es cierto. Se puede combinar: felicitarla por haber buscado y mirar juntos de dónde viene la respuesta.'},
        {q:'Le pregunto de dónde lo sacó y buscamos juntos otra fuente.', fav:'Aprende a mirar de dónde viene lo que lee y a comparar. No hace falta saber del tema ni ser experto en tecnología.', ojo:'Lleva un ratito más. Conviene preguntar con curiosidad, para que no sienta que dudamos de lo que hizo.'},
        {q:'Le digo que internet no sirve para estudiar.', fav:'Que tenga cuidado con lo que no es confiable.', ojo:'Internet sirve, pero hay que aprender a elegir. Si le decimos que no sirve, puede dejar de contarnos lo que encuentra o buscar sola, a escondidas. Mejor enseñarle a chequear.'}],
       fondo:'Acompañar a chequear la información es enseñarles a buscar, algo que no necesita ser experto en tecnología.',
       idea:{t:'Buscamos dos veces', txt:'Cuando te muestre algo que encontró, felicitala por haber buscado y preguntale: «¿De dónde lo sacaste?». Después buscá con ella otra página o un libro y fíjense si dicen lo mismo. Si no coinciden, pregúntenle a otra persona.'}}
    ],
    juntos:[
      {t:'El camino de Kapi', d:'Ayudamos al carpincho a encontrar su camino siguiendo pistas de audio.'},
      {t:'Hoy enseñás vos', d:'El audio le pide al niño o a la niña que te enseñe algo que aprendió. Vos hacés de alumno y te equivocás a propósito.', c:'Dibujan juntos lo aprendido.'},
      {t:'El desafío del yacaré', d:'El audio propone armar una torre con cinco objetos de la casa. Vos solo podés decir «seguí» y «me gusta cómo lo pensaste».', c:'Chocan los cinco y la torre queda a la vista.'},
      {t:'Preguntas del guardaparque', d:'El audio plantea una curiosidad sobre el Iberá: ¿qué comen los carpinchos? Juntos la buscan en un libro, en el cuaderno o preguntándole a otra persona de la familia.', c:'El niño o la niña cuenta la respuesta en voz alta.'},
      {t:'Respiro, miro, pruebo', d:'Tres gestos que Kapi hace cuando algo no sale: respirar hondo, mirar bien y probar otra cosa. Los imitan al escuchar cada situación.', c:'Usan los tres gestos en casa con algo que cueste, como un rompecabezas o un cordón.'},
      {t:'Probamos otro camino', d:'Kapi se pierde en un laberinto de camalotes y se equivoca. El niño o la niña lo ayuda a volver y a probar otro camino.', c:'Dibujan un laberinto con tiza en el patio. Se equivocan y vuelven a probar, sin que nadie «pierda».'}
    ]},
  disfrute:{ title:'Disfrutar y cuidarse', sub:'Pausas, emociones y acuerdos para disfrutar con cuidado.', personaje:'tortuga',
    saludo:'Disfrutar y cuidarse. Mirá estas situaciones y pensá qué harías vos.',
    escenas:[
      {id:'e1', title:'«Cinco minutos más, estoy por ganar»', lead:'Es hora de dejar la pantalla y el juego está en lo mejor.',
       texto:'Thiago tiene 7 años y está jugando una carrera en el celular. Falta poco para la cena y la persona adulta se acerca a avisarle que ya es hora de ir dejando. Sin despegar los ojos de la pantalla, Thiago contesta: «Cinco minutos más, estoy por ganar».',
       opc:[
        {q:'Le apago la pantalla en el momento y le explico que el tiempo de juego terminó.', fav:'Pone límites claros y ayuda a comprender que las actividades tienen un comienzo y un final.', ojo:'Si se hace de manera brusca, puede generar enojo, frustración o una discusión.'},
        {q:'Le aviso con anticipación y le doy un cierre claro: «termina esta partida y paramos».', fav:'Favorece la anticipación, la organización de rutinas y el aprendizaje de acuerdos y límites a través del juego.', ojo:'Es importante que el cierre tenga un límite concreto y que los cinco minutos no se conviertan en diez o veinte.'},
        {q:'Lo dejo seguir jugando hasta que se canse y decida apagar la pantalla por su cuenta.', fav:'Le da la oportunidad de tomar decisiones, desarrollar autonomía y reconocer cuándo necesita terminar una actividad.', ojo:'A esta edad, todavía puede necesitar acompañamiento para regular el tiempo de juego y reconocer cuándo es momento de parar.'}],
       fondo:'Los avisos previos y las rutinas ayudan más que los cortes bruscos. Y vale reconocer lo que ya hace bien.',
       idea:{t:'Avisar antes de que termine', txt:'Antes de que termine el tiempo de pantalla, avisale a tu hijo o hija que se acerca el momento de parar. Acuerden juntos un cierre concreto (por ejemplo, terminar una partida) y acompañalo para cumplirlo. La anticipación y la constancia ayudan a construir hábitos digitales saludables.'}},
      {id:'e2', title:'«Vi un video y me dio miedo»', lead:'Algo que vio en la pantalla lo asustó y viene a contártelo.',
       texto:'Joaquín tiene 6 años y está mirando videos en el celular. De pronto lo deja, se acerca a una persona adulta y le dice: «Vi un video y me dio miedo».',
       opc:[
        {q:'Le digo que no pasa nada.', fav:'Que se tranquilice rápido y sepa que está a salvo.', ojo:'Si el miedo se minimiza, puede sentir que lo que siente no importa y no volver a contar. Primero conviene escucharlo.'},
        {q:'Le pregunto qué vio y cómo se siente.', fav:'Que ponga en palabras lo que vio y sienta que puede contar lo que le pasa.', ojo:'Pide calma y un rato de tiempo. No hace falta que cuente todo de una vez.'},
        {q:'Le digo que, de ahora en más, los videos que mira los elegimos juntos.', fav:'Que haya un acuerdo claro y la persona adulta sepa qué mira.', ojo:'Si llega justo después del susto, puede sentirlo como un reto y pensar que contar trae problemas. Funciona mejor después de acompañar la emoción.'}],
       fondo:'Primero se acompaña la emoción y después se conversa sobre qué mirar.',
       idea:{t:'Primero escuchar, después la charla', txt:'Si te cuenta que algo le dio miedo, primero acompañá la emoción:',
        pasos:['«Gracias por contármelo, acá estoy».','Cuando esté tranquilo, preguntá qué vio.','Hagan juntos algo sin pantalla que lo calme, como alguna de las propuestas de «Para hacer juntos» de Compartir experiencias.','Más tarde, o incluso al otro día, armá con él una lista de videos o canales que sí puede mirar.']}}
    ],
    juntos:[
      {t:'El semáforo de las emociones', d:'Reconocemos cómo se siente Kapi durante distintas situaciones de juego.'},
      {t:'La pausa del carpincho', d:'Imitamos movimientos y sonidos de animales después de una actividad digital.'},
      {t:'El descanso del aguará guazú', d:'El audio guía una pausa: estirarse, mirar por la ventana, contar cosas verdes, respirar como animales.', c:'Terminan tomando agua juntos.'},
      {t:'Semáforo de pantallas', d:'El audio cuenta situaciones con sonidos (alguien pide tu contraseña, ves un dibujito divertido). Con tarjetas de papel de colores que hicieron juntos, el niño o la niña muestra verde, amarillo o rojo.', c:'Guardan las tarjetas para usarlas otro día.'},
      {t:'El nido de la casa', d:'Dibujan en un papel grande dónde y cuándo usan pantallas en casa. El audio hace preguntas simples, como «¿dónde descansa el celu de noche?».', c:'Lo pegan en la heladera.'},
      {t:'El cuerpo avisa', d:'Kapi cuenta lo que le pasa: ojos cansados, ganas de moverse, hambre, tristeza. El niño o la niña elige qué puede hacer el cuerpo para sentirse mejor: pausa, agua, abrazo.', c:'Toman agua o hacen un movimiento juntos, con la pantalla apagada.'}
    ]},
  compartir:{ title:'Compartir experiencias', sub:'Conversar sobre lo que vivimos en la pantalla y jugar juntos.', personaje:'yabiru',
    saludo:'Compartir experiencias. Mirá esta situación y pensá qué harías vos.',
    escenas:[
      {id:'e1', title:'«Juega y no cuenta nada»', lead:'Termina de jugar y, cuando le preguntamos, no cuenta nada.',
       texto:'Termina de jugar y, cuando le preguntamos cómo le fue, contesta «bien» y nada más.',
       opc:[
        {q:'Lo dejamos ir: si dice que le fue bien, está bien.', fav:'Que se respete que no siempre tiene ganas de hablar.', ojo:'Si pasa siempre, nos perdemos lo que aprende y lo que le cuesta.'},
        {q:'Le hacemos más preguntas hasta que cuente algo.', fav:'Que sienta que nos interesa.', ojo:'Muchas preguntas seguidas pueden parecer un examen.'},
        {q:'Le preguntamos algo concreto del juego: «¿Qué animal te ayudó hoy?».', fav:'Una pregunta fácil de contestar, que abre la charla.', ojo:'Hay que conocer un poco el juego, o animarse a preguntar sin saber.'}]}
    ],
    juntos:[
      {t:'La galería de la heladera', d:'El niño o la niña elige tres cosas que le gustaron del juego (un animal, un personaje, un lugar) y el audio lo invita a dibujarlas después.', c:'Pegan los dibujos en la heladera como una galería.'},
      {t:'Adiviná quién soy', d:'El niño o la niña elige un personaje y el audio le da una pista de gesto o sonido para que el adulto adivine.', c:'Mímica sin pantalla, con otros personajes o animales.'},
      {t:'Cuando vos eras chico', d:'Tarjetas con juegos de antes: rayuela, trompo, bolitas, ronda. El niño o la niña elige una y el audio lo invita a preguntarle al adulto cómo jugaba.', c:'El adulto le enseña un juego de su infancia y juegan.'},
      {t:'El cuento que se escapa', d:'Escuchan una historia, recuerdan sus escenas y crean un final juntos, partiendo de imágenes que se les dan.'},
      {t:'La merienda de Kapi', d:'Cuentan, agregan y quitan frutas para compartir con los personajes.'},
      {t:'El baile de los animales', d:'Escuchan sonidos o ritmos y crean juntos una secuencia de movimientos.'}
    ]}
};
const HABITAR_FRASE = 'Cada vivencia digital es una oportunidad para ganar autonomía, disfrutar con cuidado y compartir con otros lo que se aprende.';
const HABITAR_INTRO = 'Una pantalla en la mesa, un rato de juego, una pausa a tiempo. Acá encontrás situaciones para pensar entre adultos y juegos para hacer juntos.';


/* Temas de cada subsección (de la maqueta del equipo).
   [título, capa (a = adultos, j = juntos, aj = ambas), tipo, nombre de la propuesta, cómo es, cierre fuera de la pantalla, segundo ciclo, IA?, solo segundo ciclo?] */
const HAB_TEMAS = {
 autonomia:[
  ['Escuchar y comprender consignas','j','Reconocer','¿Qué nos pide Kapi?','Kapi da una consigna en audio y aparecen tres dibujos de lo que podría estar pidiendo. El botón "escuchar otra vez" es parte del juego.','La persona adulta da una consigna doble ("traé algo rojo y algo blando") y el chico o la chica la resuelve.','Comprender consignas escritas más largas e identificar sus pasos.'],
  ['Probar, equivocarse y volver a intentar','j','Construir','El puente del estero','Armar un puente con piezas para que un personaje cruce. Cada intento queda dibujado como una huella en el camino: los intentos se ven y no se penalizan.','Contar algo que les costó varios intentos hasta que salió.','Usar el error como información para ajustar la estrategia; sostener la frustración en desafíos más largos.'],
  ['Cuándo ayudar y cuándo dar espacio','a','Situaciones para pensar','«No me sale, hacelo vos» · «Dejame solo, quiero hacerlo yo» · «Yo ya busqué y dice esto»','Tres situaciones con tres respuestas posibles y lo que favorece cada una, con una idea para probar esta semana.','Probar la idea en la próxima vez que jueguen.','Estar disponible sin estar al lado; acordar cuándo conviene consultar.'],
  ['Cómo ayudar a pensar sin dar la respuesta','a','Tarjetas para dar vuelta','Preguntas que ayudan a pensar','De un lado, una frase que resuelve ("es el tercero"); del otro, una pregunta que ayuda a pensar ("¿qué tienen en común estos dos?").','Elegir una pregunta para usar la próxima vez que jueguen juntos.','Preguntas que piden explicar el razonamiento; revisar juntos lo que encontraron. Usar la inteligencia artificial para aprender sin delegarle el pensamiento: cuándo ayuda y cuándo es un atajo.',1],
  ['Reconocer cuándo necesita ayuda','j','Elegir en una situación','Kapi se trabó','Microhistoria narrada: un personaje se traba y el chico o la chica elige qué puede hacer (probar otra vez, pedir una pista, pedir ayuda).','Semáforo de ayuda imprimible.','Distinguir lo que pueden resolver solos, lo que pueden buscar y lo que tienen que consultar.'],
  ['Qué hacer cuando algo no se entiende o no funciona','j','Clasificar','¿No entiendo o no anda?','Escenas breves que se arrastran a dos canastas: "no entiendo" (escucho otra vez, pregunto) y "no anda" (le aviso a una persona adulta).','Una tarjeta "¿Qué hago si...?" para tener al lado del dispositivo.','Resolver problemas técnicos simples y buscar instructivos.'],
  ['Primeros manejos del dispositivo','j','Ordenar pasos','Del principio al final','Ordenar las imágenes de los pasos: prender, entrar, jugar, volver atrás, salir y avisar que terminé.','Hacer el recorrido en el dispositivo real, con la persona adulta mirando.','Organizar archivos y tareas; usar buscadores con criterio.'],
  ['Retomar donde quedaron','j','Buscar en una escena','Mi marca en el mapa','Al terminar, el chico o la chica deja su marca en el mapa del mundo. La próxima vez, empieza por buscarla.','Contarle a alguien dónde quedó y qué le falta.','Organizar tareas pendientes y planificar.'],
  ['Terminar lo que empezaron','j','Construir','El camino de piedras','Una actividad larga se divide en tramos; cada tramo completa una parte de un dibujo. Cuando el dibujo está completo, la actividad termina.','Dibujar en papel algo que les costó terminar y lo lograron.','Dividir una tarea larga en partes y sostenerla en el tiempo.'],
  ['Darse cuenta de lo que ya pueden hacer','j','Clasificar','Yo puedo / Lo hacemos juntos','Tarjetas con tareas para arrastrar a dos canastas. Al volver semanas después, se ve qué cambió de lugar.','Conversar sobre lo que ya pueden hacer sin ayuda.','Autoevaluar el propio progreso.'],
  ['El primer celular propio','a','Situaciones para pensar','','','','Cuándo, para qué y con qué acuerdos.',0,1]
 ],
 disfrute:[
  ['Tiempos y transiciones','j','Ordenar pasos','Un ratito y a otra cosa','Una tortuga que cruza el estero muestra cuánto falta, sin números. Al llegar, el chico o la chica elige qué hace después.','La actividad elegida para después.','Administrar el propio tiempo y reconocer cuándo parar. Cómo los algoritmos eligen qué vemos y nos invitan a seguir mirando.',1],
  ['Pausas y cuerpo','j','Sortear','Ruleta de pausas de los esteros','Se gira la ruleta y sale un animal con un movimiento para imitar unos veinte segundos.','El movimiento corporal.','Reconocer las propias señales de cansancio; pantallas y sueño.'],
  ['Emociones mientras juegan','j','Reconocer y nombrar','¿Cómo se siente?','Escenas de un personaje que pierde, gana o tiene que terminar. El chico o la chica elige la cara que pondría y qué podría hacer.','Una conversación breve sobre cómo se sintieron jugando.','Cómo influyen los juegos y las redes en el ánimo; diseños que invitan a seguir. Los vínculos con asistentes y chatbots: qué les contamos y qué esperamos de ellos.',1],
  ['Acuerdos en casa','j','Construir','Armamos nuestro acuerdo','Constructor por pasos con pictogramas que termina en un cartel.','El cartel impreso y pegado en la casa.','Acuerdos que se negocian y se revisan juntos.'],
  ['Momentos sin pantalla','j','Buscar en una escena','Un día en casa','Una ilustración de la casa a lo largo del día. Con la familia, marcan en qué momentos va la pantalla y en cuáles no.','Elegir un momento sin pantalla para esta semana.','Hábitos de descanso; manejo de notificaciones.'],
  ['Contenidos para su edad','a','Tarjetas para dar vuelta','¿Qué mirar en un juego o un video?','Sobre los juegos y videos que ya usan: de un lado, un elemento (clasificación por edad, publicidad, compras, chat abierto); del otro, qué significa y qué conviene mirar.','Revisar juntos un juego que ya usan.','Elegir juntos; leer la clasificación por edad.'],
  ['Lo que es de cada uno','j','Clasificar','Lo que se cuenta y lo que se guarda','Tarjetas para llevar a dos cofres. Una muestra a alguien diciéndole su dirección al asistente de voz del celular.','Armar con la familia la lista de lo que es privado.','Contraseñas, privacidad y configuración de cuentas. Qué datos recogen las aplicaciones y los asistentes con inteligencia artificial.',1],
  ['Si algo incomoda','j','Elegir en una situación','Algo raro en la pantalla','A un personaje le aparece algo que lo asusta, un mensaje de alguien que no conoce o un cartel que le pide tocar. Todos los caminos llevan a contárselo a una persona de confianza.','Dibujar la mano de confianza: cinco personas a las que se les puede contar algo.','Reconocer situaciones de riesgo; bloquear y denunciar, siempre con una persona adulta.'],
  ['Cuidar a los otros','j','Elegir en una situación','¿Le pregunto?','Escenas: mandar una foto de una amiga, grabar al abuelo cantando, decirle algo a un compañero en un juego, alguien que se ríe de cómo habla una persona en un audio. El personaje muestra cómo se siente el otro.','Pedir permiso antes de sacarle una foto a alguien de la casa.','Convivencia en grupos de mensajería; huella digital; ciberacoso y discursos de odio: reconocerlos, no replicarlos y contárselo a una persona adulta.'],
  ['Elegir juegos y aplicaciones de calidad','aj','Situaciones para pensar','¿Lo descargamos? · Elegimos juntos','Para adultos, dos juegos para comparar con siete criterios. Para hacer juntos, el chico o la chica prueba un juego y responde con caritas: ¿me hizo pensar?, ¿pude hacerlo solo?, ¿se lo quiero mostrar a alguien?','Una "lupa de calidad" imprimible para elegir el próximo juego.','Los chicos usan la lupa de calidad por su cuenta; se suma la clasificación por edad de las tiendas de aplicaciones.']
 ],
 compartir:[
  ['Conversar sobre lo que juegan','j','Sortear','Mazo de sobremesa','Una carta que se da vuelta con una pregunta narrada en audio.','Una charla sin pantalla.','Hablar de lo que ven y siguen; intereses propios.'],
  ['Mirar y jugar juntos','j','Elegir en una situación','Jugamos a la par','Actividad para dos personas en el mismo dispositivo: una ve la pista y la otra toca. Solo se resuelve si juegan juntos.','Contar quién hizo qué para resolverlo.','Compartir sus juegos, series y creadores favoritos; que la persona adulta pregunte y se deje mostrar.'],
  ['Hoy me enseñás vos','j','Ordenar pasos','La persona adulta aprende','El chico o la chica guía a la persona adulta, que se equivoca a propósito en un paso para que la corrijan.','Que el chico o la chica cuente qué enseñó.','Enseñar herramientas y crear algo juntos.'],
  ['Compartir el dispositivo','j','Construir','La rueda de turnos','Con dibujos o fotos de quienes viven en la casa, se arma una rueda de turnos para el dispositivo compartido.','La rueda impresa cerca del dispositivo.','Acuerdos de uso compartido y privacidad dentro de la familia.'],
  ['Jugar con otros','j','Elegir en una situación','Carrera de canoas','Un juego breve por turnos para dos, donde alguien gana y alguien pierde. Al final, los personajes muestran distintas formas de ganar y de perder.','Jugar un juego de mesa en familia.','Juegos en línea con otras personas, equipos y chat dentro de los juegos.'],
  ['¿Quién hizo esto? Personas y máquinas','j','Buscar en una escena','Detrás de la pantalla','Al tocar cada parte de la pantalla, el chico o la chica decide si la hizo una persona o una máquina.','Buscar en la casa algo con publicidad y conversar.','Información falsa; imágenes, voces y videos falsos creados con inteligencia artificial (deepfakes); influencers y marcas.',1],
  ['Crear con lo digital','j','Crear y grabar','Mi postal del estero','Dibujar y grabar la propia voz en una postal digital. Lo creado queda en el dispositivo.','Mostrar la postal a alguien y contarle cómo la hicieron.','Producir y publicar contenidos con criterios de cuidado.'],
  ['Contar a otros lo que aprendieron','j','Ordenar pasos','Contalo en tres','Elegir tres imágenes y ordenarlas para contar lo que aprendieron.','Contárselo a alguien que no estuvo.','Presentar lo aprendido en distintos formatos.'],
  ['Del juego a la vida cotidiana','j','Sortear','Misión a casa','Se sortea una misión para hacer en la casa. Al volver, se marca con un sello.','La búsqueda en la casa.','Proyectos que combinan lo digital y lo físico.'],
  ['Comunicarse con quienes están lejos','j','Construir','Un mensaje para alguien lejos','Elegir a quién, qué contar y grabar con la persona adulta un audio para mandar desde el teléfono de la familia.','Mandar el audio y esperar la respuesta.','Mensajes escritos y cuidado de lo que se envía.']
 ]
};
for(const k of Object.keys(HAB_TEMAS)) HABITAR[k].temas = HAB_TEMAS[k].map(a=>({t:a[0],c:a[1],tipo:a[2],din:a[3],d:a[4],ci:a[5],sc:a[6],ia:!!a[7],soloSC:!!a[8]}));
HABITAR.autonomia.sub = 'Ayudar sin resolver por ellos.';
HABITAR.disfrute.sub = 'Bienestar, emociones, acuerdos y cuidados.';
HABITAR.compartir.sub = 'Conversaciones, juegos y momentos en común.';

/* Autonomía > Para hacer juntos: dinámicas del borrador (juegos con Kapi y Tatarendy) */
HABITAR.autonomia.temas = HABITAR.autonomia.temas.filter(t=>t.c==='a').concat([
  {t:'La escalera de Kapi',c:'j',tipo:'Elegir en una situación',din:'Ayudamos a Kapi a alcanzar un fruto',d:'Kapi quiere alcanzar un fruto en lo alto de un árbol. Cada escalón es una ayuda distinta: probar otra vez, escuchar de nuevo, pedir una pista y hacerlo juntos. El niño o la niña toca los escalones y Kapi cuenta cómo se siente.',ci:'Dibujar juntos la escalera de ayudas en un papel y pegarla cerca del dispositivo. Cuando el niño o la niña se trabe, la persona adulta pregunta: «¿En qué escalón estás?».',sc:'',ia:false,soloSC:false,juego:'escalera'},
  {t:'La señal secreta',c:'j',tipo:'Elegir en una situación',din:'Kapi cruza solo, pero puede llamar si necesita',d:'Kapi quiere cruzar el estero saltando de camalote en camalote, sin ayuda. Tatarendy vuela cerca, sin molestar, y en la pantalla hay una campanita. En cada momento, el niño o la niña decide si Kapi sigue probando o toca la campanita.',ci:'Inventan su propia señal secreta, un gesto o un sonido, que quiere decir «necesito una pista», y la practican. La persona adulta dice: «Estoy cerca si me necesitás».',sc:'',ia:false,soloSC:false,juego:'senal'},
  {t:'Mi truco para calmarme',c:'j',tipo:'Elegir en una situación',din:'Kapi se enoja y aprende a calmarse',d:'Kapi se traba en un desafío. Kapi cuenta que a él le pasa. El niño o la niña elige su carita (enojado, triste o nervioso) y después un truco para calmarse. Hacen el truco juntos, Kapi vuelve a probar y le sale.',ci:'Practicar juntos los tres trucos. El niño o la niña elige su favorito para usar cuando algo le cuesta, y la persona adulta también elige el suyo.',sc:'',ia:false,soloSC:false,juego:'truco'}
]);
HABITAR.autonomia.temas.forEach(t=>{ if(t.c==='a' && t.t.startsWith('Cuándo')) t.esc=true; });
const HAB_CICLOS = {pc:{n:'Primer ciclo',g:'1.º a 3.º grado · 6 a 8 años',capa:'Narración en audio, pictogramas, juegos breves'}, sc:{n:'Segundo ciclo',g:'4.º a 6.º grado · 9 a 11 años',capa:'Lectura propia, casos para decidir, desafíos para resolver juntos'}};

/* Respuesta en una sola oración (sin rótulos) para las situaciones de Autonomía */
HABITAR.autonomia.escenas.find(e=>e.id==='e1').opc[0].r='Si lo hacemos nosotros, la actividad avanza y el momento sigue tranquilo, pero frustrarse es parte de aprender, y si pasa seguido puede quedar la idea de que la solución siempre llega de afuera. Se puede combinar con presencia: hacer juntos el primer paso y que siga solo.';
HABITAR.autonomia.escenas.find(e=>e.id==='e1').opc[1].r='Preguntar «¿qué probaste?» la ayuda a pensar y a encontrar el paso siguiente con una ayuda a su medida, aunque pide un rato de presencia adulta, porque a veces necesita calmarse un momento antes de poder contar.';
HABITAR.autonomia.escenas.find(e=>e.id==='e1').opc[2].r='Así tiene espacio para probar a su manera y siente que confían en ella, pero a esta edad quedarse sola frente a la traba puede llevar a abandonar. Se puede combinar con presencia: quedarse cerca un momento antes de irse.';
HABITAR.autonomia.escenas.find(e=>e.id==='e2').opc[0].r='Estás atento por si se traba y ves cómo resuelve, pero puede sentir que lo controlan y que no confían en él. Si te quedás, mejor mirar sin intervenir.';
HABITAR.autonomia.escenas.find(e=>e.id==='e2').opc[1].r='Tiene espacio y confianza, y sabe que hay alguien cerca si lo necesita. Conviene decírselo con palabras, «estoy cerca si me necesitás», para que se anime a llamar.';
HABITAR.autonomia.escenas.find(e=>e.id==='e2').opc[2].r='Se siente protagonista y tiene ganas de contar lo que logró, pero si se traba antes, puede no animarse a pedir ayuda. Vale avisarle que puede llamar antes de ese momento.';
HABITAR.autonomia.escenas.find(e=>e.id==='e3').opc[0].r='Se siente acompañada y el momento sigue tranquilo, pero si siempre decimos que sí sin mirar, puede creer que todo lo que aparece es cierto. Se puede combinar: felicitarla por haber buscado y mirar juntos de dónde viene la respuesta.';
HABITAR.autonomia.escenas.find(e=>e.id==='e3').opc[1].r='Aprende a mirar de dónde viene lo que lee y a comparar, y no hace falta saber del tema ni ser experto en tecnología. Lleva un ratito más, así que conviene preguntar con curiosidad para que no sienta que dudamos de lo que hizo.';
HABITAR.autonomia.escenas.find(e=>e.id==='e3').opc[2].r='Así se cuida de lo que no es confiable, pero internet sirve y hay que aprender a elegir. Si le decimos que no sirve, puede dejar de contarnos lo que encuentra o buscar sola, a escondidas. Mejor enseñarle a chequear.';

/* Autonomía > Para pensar entre adultos: cuarta situación (Cómo ayudar a pensar sin dar la respuesta) */
HABITAR.autonomia.escenas.push({id:'e4', title:'«Pide ayuda todo el tiempo»', lead:'Antes de intentar, ya pide que le muestres cómo se hace.',
 texto:'Mateo tiene 7 años y está jugando en la tablet. Apenas aparece una actividad nueva, te llama: «¿Cuál va acá? ¿Me decís?». Todavía no probó. ¿Qué harías si te dice esto?',
 opc:[
  {q:'Le digo cuál es para que avance.', fav:'La actividad avanza y no se frustra.', ojo:'Si siempre damos la respuesta, puede acostumbrarse a esperar que alguien le diga qué hacer.',
   r:'La actividad avanza y no se frustra, pero si siempre le damos la respuesta, puede acostumbrarse a esperar que alguien le diga qué hacer. Se puede combinar: darle la respuesta después de que pruebe una vez.'},
  {q:'Le hago una pregunta que lo ayude a pensar.', fav:'Lo ayuda a mirar mejor y a encontrar la respuesta por su cuenta.', ojo:'Lleva un ratito más y puede parecer un examen.',
   r:'Una pregunta como «¿qué tienen en común estos dos?» lo ayuda a mirar mejor y a encontrar la respuesta por su cuenta, aunque lleva un ratito más y conviene hacerla con curiosidad, para que no parezca un examen.'},
  {q:'Le digo que pruebe primero y después vemos.', fav:'Lo anima a intentar antes de pedir ayuda.', ojo:'Si se traba mucho, puede enojarse o abandonar.',
   r:'Lo anima a intentar antes de pedir ayuda, pero si se traba mucho, puede enojarse o abandonar. Conviene avisarle que estás cerca para cuando lo necesite.'}],
 fondo:'Una buena pregunta ayuda a pensar más que una respuesta, y se puede combinar con presencia.',
 idea:{t:'Cambiar la frase por una pregunta', txt:'La próxima vez que quieras decirle la respuesta, probá darle vuelta la tarjeta:',
  pasos:['En vez de «Es el tercero», preguntá: «¿Qué tienen en común estos dos?».','En vez de «Tocá ahí», preguntá: «¿Qué te pide la actividad?».','En vez de «Está mal», preguntá: «¿Cómo te diste cuenta?».','En vez de «Hacelo así», preguntá: «¿Qué probaste hasta ahora?».','Si se traba mucho, dale una pista: «Mirá otra vez el dibujo de arriba».']}});
HABITAR.autonomia.temas.forEach(t=>{
  if(t.t==='Cuándo ayudar y cuándo dar espacio') t.ids=['e1','e2','e3'];
  if(t.t==='Cómo ayudar a pensar sin dar la respuesta'){ Object.assign(t,{ids:['e4'],esc:true,ia:false,ia:false,tipo:'Situaciones para pensar',din:'«Pide ayuda todo el tiempo»',d:'Una situación con tres respuestas posibles y una idea para probar: cambiar la frase que resuelve por una pregunta que ayuda a pensar.',ci:'Elegir una pregunta para usar la próxima vez que jueguen juntos.'}); }
});
/* Respuesta corta: la primera oración se dice y se ve; el resto queda en «Leer más». Juntas dicen lo mismo que la respuesta completa. */
for(const g of Object.values(HABITAR)) for(const e of g.escenas) for(const o of e.opc){
  const r=o.r||(o.fav+' '+o.ojo), m=r.match(/^(.*?), (pero|aunque) (.*)$/), i=r.indexOf('. ');
  if(m){ o.r1=m[1]+'.'; o.r2=m[2][0].toUpperCase()+m[2].slice(1)+' '+m[3]; }
  else if(i>0){ o.r1=r.slice(0,i+1); o.r2=r.slice(i+2); }
  else { o.r1=r; o.r2=''; }
}
