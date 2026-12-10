/* Datos de demostración, tomados del prototipo original. Solo cambian los
   íconos (ahora son nombres del juego de íconos de arte.js) y las paletas
   de los mapas (ahora son las de Kapi). */
'use strict';
/* ============ DATOS DE DEMOSTRACIÓN ============
   Todo lo que ve la app sale de estas estructuras. Para sumar un grado, un mundo o un módulo
   se agregan datos: no hace falta tocar las pantallas. Contenido ficticio, a validar por el equipo. */

const AREAS = { mat:'Matemática', len:'Lengua', cn:'Ciencias Naturales', cs:'Ciencias Sociales', ed:'Educación Digital' };
const GRADES = [1,2,3,4,5,6];
const ordinal = g => g + '.º';

/* ---------- Mundos (uno por grado) ---------- */
const WORLDS = {
  /* 1.º grado: el mapa del prototipo de los docentes (27/11/2026): mismos lugares y textos.
     Decisión de Isaac (30/11): los lugares 2 y 3, «en proceso» en su mapa, abren los pilotos
     jugables 1G-M02 y 1G-M03; 4 y 5 quedan en proceso, como ellos los muestran.
     «mddi» enlaza cada lugar con su módulo de MDDI (Descubrir, avance y Estar cerca). */
  1:{ id:'kapi', ready:true, name:'Kapi y el camino a casa', place:'Esteros del Iberá', layout:'estero', avatar:'kapi', mapaAvif:true, rizos:[[520,425],[430,482],[560,516]],   // tanda 2 · R17: mapa plano nuevo; nodos en el centro de cada claro
      mission:'Kapi perdió su mapa. Ayudalo a encontrar el camino a casa: en cada aventura un amigo del estero le da un pedacito.',
      palette:{sky:'#fbf3df',sun:'#efbb3f',hill1:'#c9d8a8',hill2:'#a9c187',monte:'#84ad63',water:'#8fc4c4',waterLuz:'#cbe6e2',sand:'#e6d3ae'},
      nodes:[
        {id:'n1',guia:'guacamayo',mod:'tesoros',mddi:'1g-01',x:207,y:511,zone:'Tesoros en el Iberá',icon:'guacamayo',requires:[]},
        {id:'n2',guia:'yvoty',mod:'pistas',mddi:'1g-02',x:167,y:169,labx:70,zone:'Una pista, una aventura',icon:'hoja',requires:[]},   // 9/12: módulo 2 de los docentes (04/12)
        {id:'n3',soon:true,x:503,y:307,zone:'La laguna',icon:'yacare',title:'Módulo 3',blurb:'Esta aventura está en proceso.',requires:[]},
        {id:'n4',soon:true,x:741,y:210,zone:'La comunidad',icon:'casa',title:'Módulo 4',blurb:'Esta aventura está en proceso.',requires:[]},
        {id:'n5',soon:true,x:798,y:528,zone:'Los senderos',icon:'brote',title:'Módulo 5',blurb:'Esta aventura está en proceso.',requires:[]}
      ],
      edges:[['n1','n2'],['n2','n3'],['n3','n4'],['n4','n5']] },
  /* 2.º grado (docentes, 04/12 y 08/12): el universo de «Kapi y el mensaje del viento» (antes «Kapi y el mensaje oculto»),
     con el mismo mapa y la misma forma de jugar que 1.º. Están abiertos «El tronco» (2G-M01) y «El ibapoy» (2G-M02). */
  2:{ id:'aguara', ready:true, name:'Kapi y el mensaje del viento', place:'Esteros del Iberá', layout:'estero', avatar:'kapi', mapaAvif:true, rizos:[[60,110],[860,250],[90,600],[640,575]],   // 9/12 (modulos-nivel-1): mapa de estero nuevo (Higgsfield), nodos en el centro de cada claro
      mission:'El viento se llevó el mensaje de Ñasaindy y lo rompió en pedazos. Ayudá a Kapi a encontrarlos: en cada aventura aparece uno.',
      palette:{sky:'#fbf3df',sun:'#f0b36b',hill1:'#c9d8a8',hill2:'#a9c187',monte:'#84ad63',water:'#8fc4c4',waterLuz:'#cbe6e2',sand:'#e6d3ae'},
      nodes:[
        {id:'m1',mod:'tronco',mddi:'2g-01',x:186,y:337,zone:'El tronco',icon:'carta',requires:[]},
        {id:'m2',mod:'alturas',mddi:'2g-02',x:367,y:213,zone:'El ibapoy',icon:'hoja',requires:[]},
        {id:'m3',soon:true,x:497,y:450,zone:'El río',icon:'pez',title:'Módulo 3',blurb:'Esta aventura está en proceso.',requires:[]},
        {id:'m4',soon:true,x:724,y:203,zone:'La feria',icon:'feria',title:'Módulo 4',blurb:'Esta aventura está en proceso.',requires:[]},
        {id:'m5',soon:true,x:818,y:496,zone:'La isla',icon:'isla',title:'Módulo 5',blurb:'Esta aventura está en proceso.',requires:[]}
      ],
      edges:[['m1','m2'],['m1','m3'],['m2','m4'],['m3','m4'],['m4','m5']],
      scenery:[
        {t:'cloud',a:[300,80,1,10]},{t:'cloud',a:[640,54,.85,30]},{t:'cloud',a:[900,120,1,55]},
        {t:'tree',a:[80,330,1.1]},{t:'tree',a:[610,300,1]},{t:'tree',a:[905,285,1.2]},{t:'tree',a:[460,318,.9]},
        {t:'palm',a:[250,548,1.1]},{t:'palm',a:[790,540,1.2]},{t:'palm',a:[420,580,.9]},
        {t:'camalote',a:[300,470,.9]},{t:'camalote',a:[690,470,1]},{t:'camalote',a:[560,505,.8]},
        {t:'house',a:[86,388,.9]},{t:'house',a:[655,206,.9]},
        {t:'boat',a:[-40,388,.9]},
        {t:'kapi',a:[215,300,.75],after:'puerto'},
        {t:'fish',a:[620,455,1],after:'peces'},{t:'fish',a:[350,488,.8],after:'peces'},
        {t:'house',a:[655,206,.9,true],after:'feria'},{t:'flower',a:[840,340,1],after:'feria'},{t:'flower',a:[870,352,1],after:'feria'}
      ]}
};
[3,4,5,6].forEach(g=>{ WORLDS[g] = { ready:false, id:'g'+g, name:'Universo del '+ordinal(g)+' grado' }; });

// Sólo se registra el módulo 1 abierto; el catálogo anterior está en archivo/js/datos-demo.js.
const MODS = {};

/* ---------- Contenidos generales de ACOMPAÑAR (por grado) ---------- */
const GEN = {
 1:{theme:'Primeros pasos en el mundo digital',role:'Estar al lado',
   intro:'En esta etapa lo más importante no es el dispositivo, sino tener a alguien cerca. Acompañar es mirar juntos y conversar.',
   items:[
    {id:'g1a',title:'Mirar juntos la pantalla',min:2,sum:'Por qué en 1.º grado conviene estar al lado.',
     body:['A esta edad, lo que un niño hace en la pantalla vale mucho más cuando alguien lo mira con él. Sentarse cerca, preguntar y comentar convierte un rato de juego en una conversación.','No hace falta saber de tecnología: alcanza con interesarse por lo que el niño descubre.'],
     tips:['Preguntá “¿qué hiciste?” y “¿qué descubriste?”.','Dejá que sea el niño quien muestre cómo se hace.','Si hay un solo dispositivo en casa, pueden turnarse los hermanos.']},
    {id:'g1b',title:'Un ratito y a otra cosa',min:2,sum:'Acordar cuánto tiempo y cómo se termina.',
     body:['Es más fácil cuando el cierre es claro y siempre parecido: “se termina la aventura, apagamos y jugamos afuera”.','Los momentos de pantalla funcionan mejor cuando no sustituyen el juego, el sueño ni las comidas.'],
     tips:['Anticipá: “cuando termines esta aventura, seguimos con otra cosa”.','Elijan juntos un ritual de cierre.','Ofrecé una actividad concreta para después.']},
    {id:'g1c',title:'Lo que es de cada uno: nuestros datos',min:3,sum:'Qué no se comparte y por qué.',
     body:['Nombre completo, dirección, escuela y fotos son datos personales. En Educaplay Primaria los niños usan un apodo y un avatar.','Con los más chicos alcanza una regla sencilla: “eso lo hablamos siempre con un adulto antes de contárselo a alguien”.'],
     tips:['Practiquen inventar un apodo.','Pregunten antes de sacar o compartir fotos.','Cuando algo les da dudas, se cuenta.']}]},
 2:{theme:'Hábitos y cuidado',role:'Acordar reglas juntos',
   intro:'A esta edad los niños ya pueden participar en los acuerdos: cuánto, cuándo y dónde usar el dispositivo, y cómo cuidarlo.',
   items:[
    {id:'g2a',title:'Cuidar el dispositivo y cuidarnos',min:2,sum:'Manos limpias, distancia y lugares.',
     body:['Cuidar el dispositivo se parece a cuidar un juguete valioso: se guarda en su lugar y se trata con cuidado.','También es cuidarse: buena luz, distancia de la pantalla, postura y descansos para mover el cuerpo.'],
     tips:['Definan un lugar fijo para guardar el dispositivo.','Hagan pausas para mirar lejos y estirar el cuerpo.']},
    {id:'g2b',title:'Dormir bien: pantallas y descanso',min:2,sum:'Cómo cuidar el sueño.',
     body:['Dormir bien es parte de aprender bien. Conviene evitar las pantallas un rato antes de acostarse.','Un acuerdo compartido (“la pantalla se apaga antes de la cena”) suele funcionar mejor que una prohibición.'],
     tips:['Acuerden una hora de apagado.','Reemplacen la pantalla por un cuento o una charla.']},
    {id:'g2c',title:'Si algo nos incomoda, lo contamos',min:3,sum:'Construir confianza para hablar.',
     body:['A veces aparece algo que da miedo, vergüenza o confusión. Lo más protector es que el niño sepa que puede contarlo sin que lo reten.','Respondé con calma: agradecé que lo haya contado y busquen juntos qué hacer.'],
     tips:['Dejale claro que no se va a enojar.','Escuchá primero, preguntá después.']}]},
 3:{theme:'Comunicación y convivencia digital',role:'Conversar antes de que aparezcan los problemas',soonItems:['Mensajes y grupos: cómo hablamos','Cuando un juego se pone feo','Primeras conversaciones sobre inteligencia artificial en casa']},
 4:{theme:'Información, búsqueda y seguridad',role:'Guiar la búsqueda',soonItems:['¿Cómo sabemos si algo es cierto?','Buscar juntos en internet','Contraseñas y cuentas']},
 5:{theme:'Identidad digital, privacidad y redes',role:'Confiar y acordar',soonItems:['Qué cuenta de nosotros el mundo digital','Redes sociales: edades, reglas y acuerdos','Pensamiento crítico ante lo que vemos']},
 6:{theme:'Ciudadanía digital, inteligencia artificial y participación',role:'Acompañar la autonomía',soonItems:['Participar y opinar en el mundo digital','Inteligencia artificial: para qué sirve y cuándo desconfiar','Derechos y responsabilidades en línea']}
};
const ADULTS = ['Familias','Abuelas y abuelos','Tíos y tías','Hermanos y hermanas mayores','Tutores','Vecinos y vecinas','Docentes','Educadores comunitarios'];

/* =========================================================
   Educaplay Primaria — arquitectura Descubrir / Proyectar / Acompañar
   Agregados a partir de "Sitio Educaplay Primaria Sugerencias" y
   "Mapa de Verbos". No reemplaza los datos anteriores: los reorganiza
   y completa. Los verbos son la ETIQUETA (Mapa de Verbos); la ficha
   completa (qué hace / qué puede comprender / referencia curricular)
   es la capa docente en PROYECTAR. En ACOMPAÑAR se muestra solo el
   verbo y la explicación breve, sin la referencia curricular.
   ========================================================= */

/* ---------- Mapa de Verbos (vocabulario común del sitio) ---------- */
const VERB_FAMILIES = [
  {id:'explorar', name:'EXPLORAR', verbs:['observar','explorar','descubrir','experimentar']},
  {id:'pensar', name:'PENSAR', verbs:['comparar','relacionar','anticipar','clasificar','inferir','resolver','registrar','ubicarse']},
  {id:'crear', name:'CREAR', verbs:['imaginar','diseñar','construir','transformar','producir']},
  {id:'comunicar', name:'COMUNICAR', verbs:['contar','describir','explicar','preguntar','argumentar','representar']},
  {id:'interactuar', name:'INTERACTUAR', verbs:['escuchar','compartir','acordar','colaborar','participar','cuidar']},
  {id:'usar', name:'USAR CONOCIMIENTOS', verbs:['contar','medir','localizar','identificar','reconocer','seleccionar']}
];
// Verbos nuevos propuestos (no están aún en el documento base; ver informe de arquitectura):
// REGISTRAR y UBICARSE se sumaron a PENSAR, CUIDAR se sumó a INTERACTUAR — marcados como propuesta.
const VERB_NEW = ['registrar','ubicarse','cuidar','describir'];
const familyOfVerb = v => VERB_FAMILIES.find(f=>f.verbs.includes(v));

/* ---------- Conocer Educaplay Primaria (Acompañar) ---------- texto base del documento, con una corrección de tipeo evidente ---------- */
const CONOCER = {
  bajada:'interesarse, escuchar y aventurarse con los niños y niñas.',
  parrafos:[
   'Cuando los chicos y las chicas llevan a casa algo de lo que descubrieron, jugaron o aprendieron en la escuela, se abre una oportunidad para seguir preguntando, conversando y compartiendo. No hace falta saber de tecnología ni tener todas las respuestas: muchas veces, acompañar empieza simplemente por interesarse, escuchar y aventurarse con ellos.',
   'Educaplay Primaria propone experiencias digitales interactivas que forman parte de lo que chicos y chicas aprenden en la escuela. En esta sección, las familias y los adultos que los acompañan podrán conocer estas propuestas y acercarse a los personajes, historias y mundos que forman parte de sus experiencias de aprendizaje.',
   'Conocer estos mundos permite compartir aquello que los entusiasma, los sorprende o los invita a hacerse nuevas preguntas. Estar cerca del aprendizaje no siempre significa saber de antemano qué hacer, a veces alcanza con mirar juntos, preguntar, escuchar y dejarse sorprender.',
   'En este recorrido también encontrarán ideas para estar cerca de los aprendizajes, conocer qué se pone en juego en cada experiencia e identificar algunas claves para habitar lo digital de manera cuidada, acompañada y significativa.',
   'Educaplay Primaria es una propuesta del Ministerio de Educación de Corrientes para enriquecer las experiencias educativas de chicos y chicas, en la escuela y junto a quienes acompañan su crecimiento.'
  ],
  mundosBajada:'Las experiencias de Educaplay transcurren en distintos mundos, con personajes, historias y escenarios que acompañan a chicos y chicas mientras exploran, juegan y aprenden. Conocelos y descubrí qué hay detrás de cada propuesta.'
};

/* ---------- Preguntas que nos hacemos (Acompañar) — FAQ con texto real del documento base ---------- */
const FAQ = {
  entender:{ label:'Para entender', items:[
    {q:'¿Qué es Educaplay Primaria?', to:'#/acompanar/conocer', toLabel:'Conocer Educaplay Primaria'},
    {q:'¿Qué encuentran chicos y chicas en este sitio?', to:'#/acompanar/conocer#mundos', toLabel:'Conocer los mundos'},
    {q:'¿Por qué hay juegos e historias dentro de una propuesta de aprendizaje?', to:'#/acompanar/conocer', toLabel:'Conocer Educaplay Primaria'},
    {q:'¿Qué aprenden chicos y chicas cuando juegan e interactúan en lo digital?', to:'#/acompanar/aprendizajes', toLabel:'Aprendizajes en acción'},
    {q:'¿Dónde puedo saber qué aprendizajes hay detrás de cada actividad?', to:'#/acompanar/aprendizajes', toLabel:'Aprendizajes en acción'}
  ]},
  resolver:{ label:'Para resolver', items:[
    {q:'¿Necesito conexión a internet?', a:'Educaplay Primaria necesita conexión a internet para funcionar. Alcanza con una conexión estable, y si se corta, la actividad se puede retomar cuando vuelva.'},
    {q:'¿Puedo usarlo desde el celular?', a:'Educaplay Primaria se puede usar desde computadora, tablet y celular. (Recomendación de uso: a confirmar por el equipo.)'},
    {q:'¿Cómo vuelvo a una actividad?', a:'Cada actividad se puede volver a abrir desde el mundo o el módulo correspondiente. (A confirmar si el avance se guarda o si la actividad empieza de nuevo.)'},
    {q:'¿Qué hago si no carga?', a:'Probá con estos pasos: revisá la conexión, volvé a cargar la página, cerrá y abrí el navegador o probá con otro dispositivo. Si sigue sin funcionar, escribinos contándonos qué dispositivo usás y qué actividad querías abrir. (Canal de contacto: a definir.)'},
    {q:'¿Se pueden repetir las actividades?', a:'Sí, y volver a jugar es parte de aprender: cada vez se puede probar otra estrategia, corregir un intento o simplemente disfrutar de nuevo. (A confirmar que el diseño lo permita en todos los módulos.)'},
    {q:'¿Dónde encuentro las propuestas apropiadas para cada grado?', a:'En Descubrir, las propuestas se organizan por grado, área y mundo. (A confirmar el criterio final para que se reconozca fácilmente el grado de cada actividad.)'}
  ]},
  guiar:{ label:'Para guiar', items:[
    {q:'¿Tengo que ayudar mientras chicos y chicas usan Educaplay?', to:'#/acompanar/habitar/autonomia', toLabel:'Habitar lo digital → Aprender con autonomía'},
    {q:'¿Qué puedo hacer si se frustran?', to:'#/acompanar/habitar/autonomia', toLabel:'Aprender con autonomía'},
    {q:'¿Cómo puedo ayudar a quien participa sin darle la respuesta?', to:'#/acompanar/habitar/autonomia', toLabel:'Aprender con autonomía'},
    {q:'¿Cómo puedo ayudar aunque no sepa de tecnología?', to:'#/acompanar/estar-cerca', toLabel:'Estar cerca'},
    {q:'¿Cuánto tiempo conviene que usen Educaplay?', to:'#/acompanar/habitar/disfrute', toLabel:'Disfrutar y cuidarse'}
  ]},
  seguir:{ label:'Para seguir', items:[
    {q:'¿Dónde encuentro ideas para seguir en casa lo que se jugó en Educaplay?', to:'#/acompanar/estar-cerca', toLabel:'Estar cerca'},
    {q:'¿Cómo puedo retomar y conversar sobre lo que se vivió en una actividad?', to:'#/acompanar/habitar/compartir', toLabel:'Compartir experiencias'},
    {q:'¿Puedo proponer mis propios juegos a partir de una actividad?', to:'#/acompanar/estar-cerca', toLabel:'Estar cerca'}
  ]}
};
'use strict';


/* Utilidades compartidas de las vistas. */
/* Utilidades y actividades de los módulos, sin cambios de lógica respecto
   del prototipo original. */
/* ============ utilidades ============ */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const rnd = n => Math.floor(Math.random()*n);
const shuffle = a => { a=[...a]; for(let i=a.length-1;i>0;i--){ const j=rnd(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const norm = s => (s||'').toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const esc = s => String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const state = { done:{}, col:[], voz:true, me:null, seenUnlocked:{}, seenScenery:{}, avatar:{} };
const P = { mod:null, i:0, timers:[], finished:false };

function later(fn, ms){ const t=setTimeout(fn,ms); P.timers.push(t); return t; }
function clearTimers(){ P.timers.forEach(clearTimeout); P.timers=[]; detenerVoz(); }
function toast(msg){
  let t=$('#toast'); if(!t) return;
  t.textContent=msg; t.classList.add('on');
  clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.remove('on'),2600);
}

// Las estaciones de demostración están en archivo/js/actividades-demo.js.
