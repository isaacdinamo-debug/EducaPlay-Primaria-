'use strict';
/* 1G-M02 «Una pista, una aventura». Fuente: mddi-1g-02.md (exportación 24/11/2026).
   Textos de narrador, diálogos, consignas, pistas y devoluciones tomados de MDDI
   (Pantallas, Personaje, Recursos sonoros y Estados). Sólo se normalizan los nombres
   oficiales (Tatarendy, Yrupe, Yvytu, Ñasaindy, la yabirú) y la puntuación.
   Decisiones donde MDDI se contradice (ver LEEME > Pendiente):
   - A4: tarjetas de «Datos y respuestas» (¿A qué se parece?… ¿De qué color es?); basta con guardar una.
   - A5: respuesta esperada Yvytu («Datos y respuestas», «Personaje» y «Recursos sonoros»);
     Yrupe y Ñasaindy reciben la devolución de revisión de Kapi.
   El arte es vectorial y provisorio hasta recibir los gráficos de MDDI. */
const MDDI_02_CLAVE='educaplay-mddi-1g-02';
const MDDI_02_INICIAL={paso:0,fase:0,seleccion:[],eleccion:'',escuchados:[],mensaje:'',terminado:false};
let MDDI_02={...MDDI_02_INICIAL};
try{MDDI_02={...MDDI_02,...JSON.parse(localStorage.getItem(MDDI_02_CLAVE)||'{}')};}catch(e){}
MDDI_02.escuchados=Array.isArray(MDDI_02.escuchados)?[...MDDI_02.escuchados]:[]; MDDI_02.seleccion=Array.isArray(MDDI_02.seleccion)?[...MDDI_02.seleccion]:[];
const guardarMddi02=()=>{try{localStorage.setItem(MDDI_02_CLAVE,JSON.stringify(MDDI_02));}catch(e){}};
const avanzarMddi02=()=>{MDDI_02.paso++;MDDI_02.fase=0;MDDI_02.seleccion=[];MDDI_02.eleccion='';MDDI_02.escuchados=[];MDDI_02.mensaje='';guardarMddi02();renderMddiNino02();};

/* ---------- Quién habla ---------- */
const M02_VOZ={narr:'narrador',kapi:'kapi',tata:'guacamayo',yvoty:'yvoty',arandu:'arandu',yvytu:'caraya'};
const M02_NOMBRE={narr:'Narrador',kapi:'Kapi',tata:'Tatarendy',yvoty:'Yvoty',arandu:'Arandu',yvytu:'Yvytu'};
const m02L=(q,t)=>({q,t});
const m02Dialogo=lineas=>lineas.length?`<div class="mddi-dialogo">${lineas.map(l=>`<p class="habla-${l.q}"><b>${M02_NOMBRE[l.q]}:</b> ${esc(l.t)}</p>`).join('')}</div>`:'';
function m02Hablar(lineas,manual=false){
  lineas.forEach((l,i)=>speak(l.t,{personaje:M02_VOZ[l.q],manual,sumar:i>0}));
}

/* ---------- Textos de MDDI ---------- */
const M02={
  // A1 · P1-01 (AUD-2-01 y AUD-02-02), P1-02, P1-03 y P1-04
  a1_relato:[
    m02L('narr','Kapi sale a pasear por los Esteros del Iberá; a él le encanta explorar nuevos lugares, pero a veces se distrae y se pierde, por eso siempre lleva en su morral un mapa que lo ayuda a regresar a casa.'),
    m02L('narr','Una mañana, Kapi camina tranquilamente con su morral al hombro. Lleva todo lo necesario para su aventura y, sobre todo, algo muy importante: ¡su mapa para volver a casa! De pronto…'),
    m02L('kapi','¿Eh? ¿Qué es eso?'),
    m02L('narr','Algo brillante llama su atención entre los arbustos. Kapi deja su morral colgado en una rama y se acerca para mirar mejor. Pero mientras Kapi investiga aquel misterioso brillo, el viento comienza a soplar cada vez más fuerte. ¡El viento desprende el morral de la rama y se lo lleva!'),
    m02L('kapi','¡¿Y mi morral?!'),
    m02L('narr','El morral desaparece entre los juncos. En ese momento, Tatarendy, el guacamayo rojo, que vuela por encima de los esteros, escucha el grito de Kapi y baja rápidamente para ayudarlo.')],
  a1_dialogo:[
    m02L('tata','¿Qué pasó, Kapi?'),
    m02L('kapi','¡El viento se llevó mi morral! Y adentro está mi mapa. ¡Necesito encontrarlo para no perderme!'),
    m02L('tata','Tranquilo, Kapi. Desde acá arriba puedo ver mucho mejor. Vamos a buscarlo juntos.'),
    m02L('tata','¡Kapi! ¡Desde acá arriba veo varias cosas que pueden confundirse con tu morral!')],
  a1_consigna:[m02L('narr','Escuchá muy bien las pistas y observá las diferentes opciones para descubrir dónde está el morral de Kapi.')],
  a1_pantalla:'Hacé clic en un elemento y escuchá.',
  a1_pistas:{
    A:'Veo algo en la orilla. Es grande, marrón y se parece a una caja. ¿Será este el morral?',
    B:'Más allá hay algo ancho, alargado y marrón. Está cerca de unas flores pequeñas y amarillas. ¿Será este el morral?',
    C:'Debajo de unas matas veo algo marrón, con rayas que se parece a una pelota. ¿Será este el morral?',
    D:'Y junto a una piedra veo algo redondo, con una cola larga, de color marrón. ¿Será este el morral?'},
  a1_si:'Apretá SÍ, si creés que este elemento es el morral.',
  a1_no:'Seguí mirando… hay algo más que descubrir.',
  a1_otra:'¿Querés escuchar de nuevo?',
  a1_espera:'¿Ahí? Mirá bien la escena y tocá lo que creas que es el morral de Kapi.',
  a1_cierre:[
    m02L('kapi','¡Lo encontramos! Seguiste muy bien las pistas y nos ayudaste con el morral.'),
    m02L('narr','Pero al abrirlo, Kapi descubre que adentro ¡ya no está el mapa!'),
    m02L('kapi','Pero… el mapa no está.'),
    m02L('tata','Esperá, Kapi… hay una huella cerca del morral.'),
    m02L('narr','Una nueva pista espera.')],
  // A2 · P2-01 a P2-05
  a2_1:[m02L('tata','Esperá, Kapi… hay algo más. ¡Mirá! Hay una huella cerca del morral.')],
  a2_2:[m02L('narr','Tenemos que descubrir de qué animal es. Observemos con atención.'),
    m02L('kapi','Es una huella más grande que la mía y tiene uñas o pezuñas.'),
    m02L('tata','Veo dos marcas grandes, como dos gotas grandes de agua que se juntan un poco en las puntas.')],
  a2_3:[m02L('tata','Vamos a comparar sus huellas con las que encontramos al lado del morral, ¿te acordás cómo eran, Kapi?'),
    m02L('narr','Observá la huella que encontraron. Comparala con las cinco opciones. ¿Cuál coincide?')],
  a2_ok:'¡Coincide! La forma y el tamaño nos dieron una pista.',
  a2_no:'Mirá nuevamente su forma y su tamaño. ¿Se parece realmente a la huella encontrada?',
  a2_arandu:[m02L('arandu','Observen bien. Miren la forma, el tamaño y la profundidad de la huella.')],
  a2_4:[m02L('tata','¡Coincide! La forma y el tamaño nos dieron una pista.'),m02L('narr','Las huellas nos llevaron hasta acá.')],
  a2_5:[m02L('yvoty','Yo no vi ningún mapa, pero puedo ayudarlos a seguir buscando.')],
  // A3 · P3-01 a P3-05
  a3_1:[m02L('kapi','Las huellas nos trajeron hasta acá. ¡Son tus huellas, Yvoty!'),
    m02L('yvoty','Sí, son mis huellas, pero yo no vi ningún mapa.'),
    m02L('yvoty','Cuando el viento lleva un papel puede terminar en el agua, pero lo más seguro es que quede enganchado en alguna rama de un árbol muy alto.')],
  a3_2:[m02L('yvoty','Ahora les voy a dar otras pistas. Si descubren cuál es la más completa, podrán continuar la búsqueda del mapa.'),
    m02L('narr','Escuchá las tres pistas. ¿Cuál nos da más información para encontrar el mapa?')],
  a3_3:[m02L('narr','Pensá: ¿qué pista nos ayuda a imaginar mejor el lugar?'),
    m02L('yvoty','Miren qué información nos da cada pista. Recuerden que buscamos un lugar con ramas altas.')],
  a3_4:[m02L('narr','Elegí la pista que creés que nos acerca más al mapa.')],
  a3_pistas:{
    A:'Por el sendero de la derecha van a la isla de palmeras. Allí hay una palmera pindó, con un tronco largo y muchas palmas en la parte de arriba.',
    B:'El sendero del medio los lleva a la orilla de la laguna.',
    C:'El sendero de la izquierda va a los pastizales. Ahí hay pocos árboles.'},
  a3_ok:'Esta pista nos da más información: habla de una palmera pindó, de su tronco largo y de las palmas que están arriba.',
  a3_pregunta:{B:'¿Esta pista nos cuenta dónde podría estar un árbol alto?',C:'¿Esta pista nos ayuda a encontrar un árbol alto?'},
  a3_no:'Volvé a escuchar las tres pistas. ¿Cuál nos cuenta más sobre el lugar donde podría estar el mapa?',
  a3_5:[m02L('narr','¡Llegamos a la isla de palmeras! Pero hay tantas hojas que no podemos ver bien.'),
    m02L('kapi','¡Llegamos! Pero hay tantas hojas que no puedo ver dónde está el mapa.'),
    m02L('narr','Necesitamos pensar en las pistas que nos ayudaron a describir: esta aventura todavía no termina y las van a necesitar.')],
  // A4 · P4-01 a P4-04
  a4_1:[m02L('tata','Kapi, hagamos un descanso y pensemos. Ya seguimos muchas pistas, ¿te parece si las recordamos? Creo que las vamos a necesitar.'),
    m02L('narr','Hagamos un alto en el camino. ¡Ya seguimos muchas pistas! Vamos a recordar qué preguntas nos ayudaron a descubrir dónde estaba el morral y qué camino seguir para encontrar el mapa.')],
  a4_2:[m02L('narr','Tocá cada tarjeta para escuchar la pista y guardala en el morral.')],
  a4_tarjetas:['¿A qué se parece?','¿Qué tamaño tiene?','¿Qué forma tiene?','¿Qué partes tiene?','¿Dónde está?','¿De qué color es?'],
  a4_elegiste:t=>`¡Muy bien! Elegiste: ${t}`,
  a4_ok:'¡Excelente! Esa es una pista muy clara.',
  a4_espera:'Estas son nuestras preguntas amigas. Tocá la que nos ayuda a saber cómo es algo.',
  a4_3:[m02L('tata','Cuando describimos algo, podemos contar: cómo es, de qué color es, qué tamaño tiene, qué forma tiene, dónde está y qué partes tiene. Cuantas más pistas damos, más fácil es reconocerlo.')],
  a4_4:[m02L('tata','¡Ya tenemos todo lo necesario! Ahora sí, vamos a recuperar el mapa.')],
  // A5 · P5-01 a P5-04
  a5_1:[m02L('kapi','¡Todavía tenemos que encontrar el mapa que me lleve de nuevo a casa!'),
    m02L('tata','Necesitamos la ayuda de alguien experto. Yo puedo volar hasta ahí, pero mis garras y mi pico pueden romper el papel. Buscamos a alguien que pueda subir, sea rápido, se mueva por las ramas, tenga buena vista y agarre con cuidado.')],
  a5_consigna:[m02L('narr','Necesitamos elegir quién ayuda a recuperar el mapa. Mirá bien a cada personaje. Leé las pistas y elegí el que mejor puede subir, llegar con cuidado y traer el mapa sin romperlo.'),
    m02L('kapi','Mirá bien a cada uno, pensá con atención y elegí al que nos puede ayudar más. ¿A quién elegís?')],
  a5_personajes:[
    ['garza','Yrupe','la garza','Es detallista, cuidadosa, paciente, tiene muy buena vista y agarra con suavidad, pero es muy grande.'],
    ['caraya','Yvytu','la mona carayá','Trepa muy rápido, llega a lo más alto, se mueve con agilidad, pero le cuesta quedarse quieta.'],
    ['yabiru','Ñasaindy','la yabirú','Vuela muy alto, llega enseguida, pero a veces se distrae y no ve los detalles.']],
  a5_pantalla:'Tocá el personaje que elegís.',
  a5_elegiste:n=>`Elegiste a ${n}. ¿Es este el que querés que nos ayude?`,
  a5_otro:'Claro, elegí el que te parezca mejor. Mirá bien las pistas y tocá al que quieras que nos ayude.',
  a5_revisar:'Mirá nuevamente con atención. ¿Tiene todas las cualidades que necesitamos? Fijate si puede subir ágilmente y agarrar con cuidado.',
  a5_espera:'Recordá: buscamos a quien pueda subir, moverse por las ramas y agarrar con cuidado. ¿Seguimos eligiendo?',
  a5_ok:[m02L('kapi','¡Exacto! Yvytu es la indicada. Sube veloz, se mueve entre las ramas con destreza y puede tomar el papel con mucho cuidado. ¡Ella nos va a ayudar!')],
  a5_sube:[m02L('narr','Yvytu trepa rapidísimo, llega arriba enseguida, se mueve inquieta y por fin lo encuentra. Lo logró… pero es solo un trozo del mapa.'),
    m02L('tata','¡Yvytu llegó rapidísimo! Le costó quedarse quieta, pero lo logró. Fijate… solo es un trozo. Falta el resto.')],
  a5_baja:[m02L('yvytu','¡Lo tengo! Pero… mirá, Kapi, el mapa está incompleto, solo recuperamos una parte.'),
    m02L('kapi','Con ayuda de Yvytu y todo lo que aprendimos a describir, recuperamos una parte. Todavía faltan otras… ¡La aventura continúa!')],
  a5_cierre:[m02L('narr','¡Gracias por ayudarnos! Elegiste bien y eso nos permitió avanzar. Ahora sabemos: describir nos ayuda a conocer, a elegir y a cuidar. Falta encontrar el resto del mapa… y vamos a hacerlo juntos. ¡Nos vemos en la próxima aventura!')],
  pista:['¿Ahí? Mirá bien la escena y tocá lo que creas que es el morral de Kapi.','Observen bien. Miren la forma, el tamaño y la profundidad de la huella.','¿Seguimos buscando? Escuchá nuevamente las pistas.','¿Viste las tarjetas? Tocá la que te guste más.','Recordá: buscamos a quien pueda subir, moverse por las ramas y agarrar con cuidado. ¿Seguimos eligiendo?']
};

/* ---------- Arte vectorial (contorno castaño, colores planos del Iberá) ---------- */
const M02_T='stroke="#4a2c1a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const M02_ELEMENTOS={
  // A: piedra en forma de cubo, en la orilla
  A:`<g ${M02_T}><path d="M10 26l14-8 18 6-14 8z" fill="#b58a5e"/><path d="M10 26v16l18 6V32z" fill="#8f6741"/><path d="M28 32v16l14-8V24z" fill="#7a5636"/></g>`,
  // B: fragmento de tronco, cerca de flores amarillas
  B:`<g ${M02_T}><rect x="4" y="24" width="42" height="14" rx="7" fill="#8f6741"/><ellipse cx="46" cy="31" rx="5" ry="7" fill="#c9a274"/><path d="M14 28h14M18 34h16" fill="none" stroke-width="1.6"/></g>`,
  // C: caparazón de tatú, debajo de las matas
  C:`<g ${M02_T}><path d="M8 38q0-22 20-22t20 22z" fill="#9b7650"/><path d="M16 38q2-14 12-16M24 38q1-12 6-15M32 38q0-10-2-15M40 38q-2-10-8-14" fill="none" stroke-width="1.6"/></g>`,
  // D: el morral de Kapi (redondo, con una correa larga), junto a una piedra
  D:`<g ${M02_T}><path d="M14 22q14-22 30 2" fill="none" stroke="#7a5636" stroke-width="3"/><circle cx="26" cy="32" r="12" fill="#946a43"/><path d="M17 28q9 5 18 0" fill="none" stroke-width="1.6"/></g>`
};
const M02_DISTRACTORES=[
  [8,62,`<g ${M02_T}><ellipse cx="24" cy="30" rx="15" ry="10" fill="#7c8a4a"/><circle cx="42" cy="28" r="5" fill="#9aa65d"/><path d="M14 38l-3 4M34 38l3 4" fill="none"/></g>`],
  [34,12,`<g ${M02_T}><circle cx="16" cy="30" r="10" fill="#8a6a3e"/><circle cx="30" cy="26" r="12" fill="#9b7a48"/><circle cx="42" cy="32" r="9" fill="#7d5f37"/></g>`],
  [60,64,`<g ${M02_T}>${[[12,28,'#d8584a'],[26,22,'#f1c94b'],[38,30,'#9c6fd6']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="5" fill="${c}"/><path d="M${x} ${y+5}v9" fill="none" stroke="#4f7a3a"/>`).join('')}</g>`],
  [88,76,`<g ${M02_T}><path d="M4 40q20-24 44 0z" fill="#b98c4c"/><path d="M14 36l6-6M26 34l4-8M36 36l4-5" fill="none" stroke-width="1.6"/></g>`]
];
const M02_POS={A:[14,30],B:[44,46],C:[70,62],D:[76,30]};
function m02Aereo(){
  const s=MDDI_02,item=(x,y,html,extra='')=>`<span class="m02-item" style="left:${x}%;top:${y}%" ${extra}><svg viewBox="0 0 52 52">${html}</svg></span>`;
  const deco=`<span class="m02-deco" style="left:40%;top:52%"><svg viewBox="0 0 52 52"><g ${M02_T}>${[[10,30],[22,24],[34,30]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.5" fill="#f1c94b"/>`).join('')}</g></svg></span>
    <span class="m02-deco" style="left:68%;top:55%"><svg viewBox="0 0 52 52"><g ${M02_T}><path d="M4 44q6-30 22-34 16 4 22 34z" fill="#5d8a3e"/></g></svg></span>
    <span class="m02-deco" style="left:84%;top:40%"><svg viewBox="0 0 52 52"><g ${M02_T}><ellipse cx="26" cy="32" rx="18" ry="10" fill="#a3a091"/></g></svg></span>`;
  return `<div class="m02-aereo" role="group" aria-label="Vista desde arriba de los esteros">
    <svg class="m02-suelo" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="60" fill="#b9d290"/><path d="M0 0h100v14q-20 8-50 2T0 18z" fill="#8fc4c4"/><path d="M0 18q30-6 50-2t50-2" fill="none" stroke="#e9f6f3" stroke-width=".6"/></svg>
    ${deco}${M02_DISTRACTORES.map(([x,y,h])=>item(x,y,h,'aria-hidden="true"')).join('')}
    ${Object.keys(M02_ELEMENTOS).map(k=>{const [x,y]=M02_POS[k];return `<button class="m02-item m02-elemento ${s.eleccion===k?'elegido':''} ${s.escuchados.includes(k)?'oido':''}" style="left:${x}%;top:${y}%" data-mddi02="elemento" data-clave="${k}" aria-pressed="${s.eleccion===k}" aria-label="Elemento ${'ABCD'.indexOf(k)+1}"><svg viewBox="0 0 52 52" aria-hidden="true">${M02_ELEMENTOS[k]}</svg></button>`;}).join('')}
  </div>`;
}
/* Huellas de P2-03 (storyboard de MDDI). La del ciervo es la encontrada. */
const M02_HUELLAS={
  ciervo:['Ciervo de los pantanos',`<g ${M02_T} fill="#6b4933"><path d="M28 10q-12 14-8 34 8 6 10-2 0-18-2-32z"/><path d="M36 10q12 14 8 34-8 6-10-2 0-18 2-32z"/></g>`],
  yacare:['Yacaré',`<g ${M02_T} fill="none" stroke="#6b4933" stroke-width="3"><path d="M32 4v56" stroke-dasharray="3 4"/><path d="M14 34l-8-14M18 30l-4-18M24 30l2-18M28 34l8-12"/><path d="M6 20l-2-3M14 12l-1-4M26 12l1-4M36 22l3-2"/></g>`],
  aguara:['Aguará guazú',`<g ${M02_T} fill="#6b4933"><path d="M20 46q12-14 24 0-12 8-24 0z"/><ellipse cx="16" cy="28" rx="4" ry="6"/><ellipse cx="26" cy="20" rx="4" ry="6"/><ellipse cx="38" cy="20" rx="4" ry="6"/><ellipse cx="48" cy="28" rx="4" ry="6"/><path d="M16 21v-4M26 13v-4M38 13v-4M48 21v-4" fill="none"/></g>`],
  garza:['Garza',`<g ${M02_T} fill="none" stroke="#6b4933" stroke-width="3.5"><path d="M32 40V8M32 40L14 18M32 40l18-22M32 40v18"/></g>`],
  tatu:['Tatú',`<g ${M02_T} fill="#6b4933"><ellipse cx="32" cy="38" rx="7" ry="6"/><path d="M26 32l-4-10M30 31l-1-12M34 31l1-12M38 32l4-10" fill="none" stroke-width="2"/></g>`]
};
const m02Huella=(k,cls='')=>`<svg class="m02-huella ${cls}" viewBox="0 0 64 64" aria-hidden="true">${M02_HUELLAS[k][1]}</svg>`;
const M02_SENDEROS={
  C:['Sendero de la izquierda',`<g ${M02_T}><rect width="96" height="64" fill="#d9cf8c" stroke="none"/>${[10,26,42,58,74,88].map(x=>`<path d="M${x} 58q2-14 6-20M${x+4} 58q0-12-4-18" fill="none" stroke="#9a8a3c"/>`).join('')}<path d="M70 52V30" fill="none"/><circle cx="70" cy="26" r="7" fill="#7ba852"/></g>`],
  B:['Sendero del medio',`<g ${M02_T}><rect width="96" height="64" fill="#b9d290" stroke="none"/><path d="M6 40q42-24 84 0q-42 24-84 0z" fill="#8fc4c4"/><path d="M28 40q8-4 16 0M52 44q8-4 16 0" fill="none" stroke="#e9f6f3"/></g>`],
  A:['Sendero de la derecha',`<g ${M02_T}><rect width="96" height="64" fill="#b9d290" stroke="none"/><path d="M48 62V14" fill="none" stroke="#8f6741" stroke-width="4"/><path d="M48 14q-16-6-26 6M48 14q16-6 26 6M48 14q-8-12-20-10M48 14q8-12 20-10M48 14q0-10 2-12" fill="none" stroke="#4f7a3a" stroke-width="4"/><path d="M24 62V40M72 62V42" fill="none" stroke="#8f6741" stroke-width="3"/><path d="M24 40q-8-2-12 4M24 40q8-2 12 4M72 42q-8-2-12 4M72 42q8-2 12 4" fill="none" stroke="#4f7a3a" stroke-width="3"/></g>`]
};
const M02_MORRAL=`<svg class="m02-morral" viewBox="0 0 120 100" aria-hidden="true"><g ${M02_T}><path d="M26 34q34-40 68 0" fill="none" stroke="#7a5636" stroke-width="5"/><path d="M16 40h88l-8 50H24z" fill="#946a43"/><path d="M16 40q44 22 88 0" fill="#b0845a"/><circle cx="60" cy="56" r="5" fill="#e7b84a"/></g></svg>`;
const M02_MAPA=`<svg class="m02-mapa" viewBox="0 0 80 60" aria-hidden="true"><g ${M02_T}><path d="M6 8l22 4 4 14-6 10 8 18-28-4z" fill="#f6e6bf"/><path d="M12 20q6 8 14 4M14 40l6-6" fill="none" stroke="#b4553b" stroke-dasharray="3 3"/></g></svg>`;

/* ---------- Pantallas ---------- */
const m02Boton=(accion,texto,extra='')=>`<button class="btn btn-accion btn-big" data-mddi02="${accion}" ${extra}>${texto}</button>`;
const m02Personajes=(...p)=>`<div class="mddi-personajes">${p.join('')}</div>`;
function m02Pantalla(){
  const s=MDDI_02,p=s.paso,f=s.fase,K=kapiPose,T=g=>companeroVivo('guacamayo',g);
  if(s.terminado) return {title:'¡Lo recuperamos!',lineas:M02.a5_cierre,body:`${m02Personajes(K('celebra'),T('festeja'),companeroVivo('caraya','festeja'))}<div class="mddi-fragmento">${M02_MAPA}<span>Una parte del mapa</span></div>
    <div class="mddi-acciones"><a class="btn btn-accion btn-big" href="#/descubrir/1/mddi/1g-03">Siguiente aventura</a><a class="btn" href="#/descubrir/1">Volver a las aventuras</a><button class="btn" data-mddi02="reiniciar">Jugar de nuevo</button></div>`};
  if(p===0){
    if(f===0) return {title:'El morral perdido',lineas:M02.a1_relato,body:m02Personajes(K('piensa')),accion:['continuar','Continuar']};
    if(f===1) return {title:'El morral perdido',lineas:M02.a1_dialogo,body:m02Personajes(K('piensa'),T('reposo')),accion:['continuar','Continuar']};
    if(f===2) return {title:'El morral perdido',lineas:M02.a1_consigna,body:m02Personajes(K('piensa'),T('reposo')),accion:['continuar','Continuar']};
    if(f===3){const k=s.eleccion;return {title:'Las pistas',consigna:M02.a1_pantalla,lineas:k?[m02L('tata',M02.a1_pistas[k]),m02L('narr',M02.a1_si)]:[],
      body:m02Aereo()+(k?`<div class="mddi-acciones">${m02Boton('si',ico('tilde')+'<span>Sí</span>')}</div>`:'')};}
    if(f===4) return {title:'¡Lo encontramos!',lineas:M02.a1_cierre,body:m02Personajes(K('senala'),T('reposo'))+`<div class="m02-huella-suelo">${m02Huella('ciervo','brilla')}</div>`,accion:['continuar','Continuar']};
  }
  if(p===1){
    if(f===0) return {title:'La nueva pista',lineas:M02.a2_1,body:m02Personajes(K('piensa'),T('reposo'))+`<div class="m02-huella-suelo">${m02Huella('ciervo')}</div>`,accion:['continuar','Continuar']};
    if(f===1) return {title:'Miramos la huella',lineas:M02.a2_2,body:`<div class="m02-huella-suelo grande">${m02Huella('ciervo','brilla')}</div>`,accion:['continuar','Continuar']};
    if(f===2){const k=s.eleccion;return {title:'¿De quién será?',consigna:'Observá la huella que encontraron. Comparala con las cinco opciones. ¿Cuál coincide?',lineas:f===2&&!k?M02.a2_3:[],
      body:`<div class="m02-comparar"><figure class="m02-globo">${m02Huella('ciervo')}<figcaption>La huella encontrada</figcaption></figure>${k?`<figure class="m02-globo elegida">${m02Huella(k)}<figcaption>${M02_HUELLAS[k][0]}</figcaption></figure>`:''}</div>
      <div class="m02-animales">${Object.keys(M02_HUELLAS).map(h=>`<button class="mddi-opcion m02-animal ${k===h?'elegido':''}" data-mddi02="huella" data-clave="${h}" aria-pressed="${k===h}">${m02Huella(h)}<b>${M02_HUELLAS[h][0]}</b></button>`).join('')}</div>`};}
    if(f===3) return {title:'Seguimos la huella',lineas:M02.a2_4,body:m02Personajes(K('anima'),T('reposo'))+`<div class="m02-rastro">${[0,1,2,3].map(()=>m02Huella('ciervo')).join('')}</div>`,accion:['continuar','Continuar']};
    if(f===4) return {title:'Encontramos a Yvoty',lineas:M02.a2_5,body:m02Personajes(K('reposo'),companeroVivo('yvoty','saluda'),T('reposo')),accion:['continuar','Continuar']};
  }
  if(p===2){
    const senderos=(modo)=>`<div class="m02-senderos">${['C','B','A'].map(k=>`<button class="mddi-opcion m02-sendero ${s.eleccion===k?'elegido':''} ${s.escuchados.includes(k)?'oido':''}" data-mddi02="${modo}" data-clave="${k}" aria-pressed="${s.eleccion===k}"><svg viewBox="0 0 96 64" aria-hidden="true">${M02_SENDEROS[k][1]}</svg><b>${k} · ${M02_SENDEROS[k][0]}</b>${s.escuchados.includes(k)?`<small>${esc(M02.a3_pistas[k])}</small>`:''}</button>`).join('')}</div>`;
    if(f===0) return {title:'La ayuda de Yvoty',lineas:M02.a3_1,body:m02Personajes(K('reposo'),companeroVivo('yvoty','reposo'),T('reposo')),accion:['continuar','Continuar']};
    if(f===1) return {title:'Tres caminos, tres pistas',consigna:'Escuchá las tres pistas. ¿Cuál nos da más información para encontrar el mapa?',lineas:s.escuchados.length?[]:M02.a3_2,body:senderos('escuchar'),accion:s.escuchados.length?['continuar','Continuar']:null};
    if(f===2) return {title:'Comparamos las pistas',consigna:'Pensá: ¿qué pista nos ayuda a imaginar mejor el lugar?',lineas:M02.a3_3,body:senderos('escuchar'),accion:['continuar','Continuar']};
    if(f===3) return {title:'Elegimos el camino',consigna:'Elegí la pista que creés que nos acerca más al mapa.',lineas:M02.a3_4,body:senderos('camino')};
    if(f===4) return {title:'La palmera pindó',lineas:[m02L('yvoty',M02.a3_ok),...M02.a3_5],body:`<p class="m02-rasgos">Palmera pindó — Tronco largo — Palmas arriba</p><div class="m02-palmera"><svg viewBox="0 0 96 64" aria-hidden="true">${M02_SENDEROS.A[1]}</svg></div>`,accion:['continuar','Continuar']};
  }
  if(p===3){
    const guardadas=s.seleccion,tarjetas=M02.a4_tarjetas;
    if(f===0) return {title:'El morral mágico de las preguntas',lineas:M02.a4_1,body:m02Personajes(K('reposo'),T('reposo'))+M02_MORRAL,accion:['continuar','Continuar']};
    if(f===1){const k=s.eleccion;return {title:'Las tarjetas de las preguntas',consigna:'Tocá cada tarjeta para escuchar la pista y guardala en el morral.',lineas:guardadas.length||k!==''?[]:M02.a4_2,
      body:`<div class="m02-tarjetas-morral">${M02_MORRAL}<div class="mddi-opciones m02-tarjetas">${tarjetas.map((t,i)=>guardadas.includes(i)?`<span class="mddi-opcion guardada">${t}<small>En el morral</small></span>`:`<button class="mddi-opcion ${k===String(i)?'elegido':''}" data-mddi02="tarjeta" data-clave="${i}" aria-pressed="${k===String(i)}">${t}</button>`).join('')}</div></div>
      <div class="mddi-acciones">${k!==''?m02Boton('guardar','Guardar en el morral'):''}${guardadas.length?`<button class="btn" data-mddi02="continuar">Continuar</button>`:''}</div>`};}
    if(f===2) return {title:'Aprendemos a describir',lineas:M02.a4_3,body:`<ul class="m02-tildes">${tarjetas.map(t=>`<li>${ico('tilde')} ${t}</li>`).join('')}</ul>`,accion:['continuar','Continuar']};
    if(f===3) return {title:'¡Listos para la siguiente pista!',lineas:M02.a4_4,body:m02Personajes(K('senala'),T('reposo'))+`<div class="m02-palmera">${`<svg viewBox="0 0 96 64" aria-hidden="true">${M02_SENDEROS.A[1]}</svg>`}</div>`,accion:['continuar','Finalizar']};
  }
  if(p===4){
    const P=M02.a5_personajes;
    if(f===0) return {title:'Hay que recuperar el mapa',lineas:M02.a5_1,body:m02Personajes(K('senala'),T('reposo'))+`<div class="m02-palmera alta"><svg viewBox="0 0 96 64" aria-hidden="true">${M02_SENDEROS.A[1]}</svg></div>`,accion:['continuar','Continuar']};
    if(f===1) return {title:'Necesitamos recuperar el mapa',consigna:M02.a5_pantalla,lineas:M02.a5_consigna,
      body:`<div class="m02-candidatos">${P.map(([id,n,quien,desc])=>`<button class="mddi-opcion m02-candidato" data-mddi02="personaje" data-clave="${id}">${companeroVivo(id,'reposo')}<b>${n}, ${quien}</b><small>${desc}</small></button>`).join('')}</div>`};
    if(f===2){const q=P.find(x=>x[0]===s.eleccion)||P[1];return {title:`Elegiste a ${q[1]}`,lineas:[m02L('narr',M02.a5_elegiste(q[1]))],
      body:`<div class="m02-candidatos uno"><div class="mddi-opcion m02-candidato elegido">${companeroVivo(q[0],'reposo')}<b>${q[1]}, ${q[2]}</b><small>${q[3]}</small></div></div><div class="mddi-acciones"><button class="btn" data-mddi02="cambiar">Quiero elegir otro</button>${m02Boton('confirmar-personaje','Sí, es este')}</div>`};}
    if(f===3) return {title:'Yvytu trepa con agilidad',lineas:[...M02.a5_ok,...M02.a5_sube],body:`<div class="m02-palmera alta con-mapa"><svg viewBox="0 0 96 64" aria-hidden="true">${M02_SENDEROS.A[1]}</svg>${companeroVivo('caraya','festeja','m02-trepa')}</div>`,accion:['continuar','Explorar']};
    if(f===4) return {title:'El mapa está incompleto',lineas:M02.a5_baja,body:m02Personajes(K('celebra'),companeroVivo('caraya','reposo'),T('reposo'))+`<div class="mddi-fragmento">${M02_MAPA}<span>Una parte del mapa</span></div>`,accion:['terminar','Continuar aventura']};
  }
  return {title:'',lineas:[],body:''};
}
const m02Tarde=(fn,ms)=>{ const t=setTimeout(fn,ms); if(t&&t.unref) t.unref(); return t; };
function renderMddiNino02(){
  const root=document.querySelector('#mddi-escena-in');if(!root)return;
  const s=MDDI_02,p=s.paso;
  document.querySelectorAll('#mddi-pasos i').forEach((el,i)=>{el.classList.toggle('ok',i<p||s.terminado);el.classList.toggle('on',i===p&&!s.terminado);});
  const P=m02Pantalla();
  root.innerHTML=`<div class="mddi-panel m02"><p class="mddi-etiqueta">Actividad ${Math.min(p+1,5)} de 5 · Una pista, una aventura</p><h1>${P.title}</h1>
    ${P.consigna?`<p class="nino-consigna">${esc(P.consigna)}</p>`:''}${m02Dialogo(P.lineas)}${P.body}
    ${P.accion?m02Boton(P.accion[0],P.accion[1]):''}<p class="mddi-feedback" role="status">${esc(s.mensaje)}</p></div>`;
  root.onclick=eventoMddi02;const footer=document.querySelector('.mddi-pie');if(footer)footer.onclick=eventoMddi02;
  const narr=document.querySelector('#mddi-narracion');if(narr)narr.textContent=s.mensaje||P.consigna||(P.lineas[0]?P.lineas[0].t:'');
  s.voz=P.lineas;
  const clave=[p,s.fase,s.terminado,s.eleccion].join('|');
  if(MDDI_02._dicho!==clave){MDDI_02._dicho=clave; if(typeof speak==='function') m02Hablar(P.lineas);}
  clearTimeout(MDDI_02._espera);
  // Casos límite de MDDI: tras 20 segundos sin interacción se ofrece la ayuda de la actividad.
  if(!s.terminado && ((p===0&&s.fase===3)||(p===1&&s.fase===2)||(p===2&&s.fase===3)||(p===3&&s.fase===1)||(p===4&&s.fase===1)))
    MDDI_02._espera=m02Tarde(()=>{ if(document.querySelector('.mddi-panel.m02')){ s.mensaje=M02.pista[p]; speak(s.mensaje,{personaje:p===1?'arandu':'kapi'}); const fb=document.querySelector('.mddi-panel.m02 .mddi-feedback'); if(fb) fb.textContent=s.mensaje; } },20000);
}
function eventoMddi02(e){
  const b=e.target.closest('[data-mddi02],[data-mddi]');if(!b||b.disabled)return;
  const s=MDDI_02,a=b.dataset.mddi02||b.dataset.mddi,clave=b.dataset.clave;
  clearTimeout(MDDI_02._espera);
  if(a==='oir'){ if(s.mensaje) speak(s.mensaje,{manual:true,personaje:'kapi'}); else m02Hablar(s.voz||[],true); return; }
  if(a==='ayuda'){ s.mensaje=M02.pista[s.paso]; speak(s.mensaje,{manual:true,personaje:s.paso===1?'arandu':'kapi'}); renderMddiNino02(); return; }
  if(a==='reiniciar'){ MDDI_02={...MDDI_02_INICIAL,escuchados:[],seleccion:[]}; guardarMddi02(); renderMddiNino02(); return; }
  s.mensaje='';
  if(a==='elemento'){ // A1: cada elemento repite su pista; no se dice cuál es el morral
    s.eleccion=clave; if(!s.escuchados.includes(clave)) s.escuchados.push(clave);
    MDDI_02._dicho=[s.paso,s.fase,s.terminado,clave].join('|');
    m02Hablar([m02L('tata',M02.a1_pistas[clave]),m02L('narr',M02.a1_si)],true); // se repite cada vez que se toca
  }
  else if(a==='si'){
    if(s.eleccion==='D'){ s.fase=4; s.eleccion=''; }
    else { s.mensaje=M02.a1_no+' '+M02.a1_otra; speak(s.mensaje,{personaje:'narrador'}); s.eleccion=''; }
  }
  else if(a==='huella'){
    s.eleccion=clave; MDDI_02._dicho=[s.paso,s.fase,s.terminado,clave].join('|');
    if(clave==='ciervo'){ s.mensaje=M02.a2_ok; speak(s.mensaje,{personaje:'guacamayo'}); s.fase=3; s.eleccion=''; }
    else { s.mensaje=M02.a2_no; speak(s.mensaje,{personaje:'guacamayo'}); }
  }
  else if(a==='escuchar'){
    s.eleccion=clave; if(!s.escuchados.includes(clave)) s.escuchados.push(clave);
    MDDI_02._dicho=[s.paso,s.fase,s.terminado,clave].join('|'); speak(M02.a3_pistas[clave],{personaje:'yvoty',manual:true});
  }
  else if(a==='camino'){
    s.eleccion=clave; MDDI_02._dicho=[s.paso,s.fase,s.terminado,clave].join('|');
    if(clave==='A'){ s.fase=4; s.eleccion=''; }
    else { s.mensaje=M02.a3_pregunta[clave]+' '+M02.a3_no; speak(s.mensaje,{personaje:'yvoty'}); }
  }
  else if(a==='tarjeta'){ s.eleccion=clave; const t=M02.a4_tarjetas[+clave]; s.mensaje=M02.a4_elegiste(t); MDDI_02._dicho=[s.paso,s.fase,s.terminado,clave].join('|'); speak(t,{personaje:'narrador'}); speak(s.mensaje,{personaje:'guacamayo',sumar:true}); }
  else if(a==='guardar'){ const i=+s.eleccion; if(s.eleccion!==''&&!s.seleccion.includes(i)) s.seleccion.push(i); s.eleccion=''; s.mensaje=M02.a4_ok; MDDI_02._dicho=[s.paso,s.fase,s.terminado,''].join('|'); speak(s.mensaje,{personaje:'guacamayo'}); }
  else if(a==='personaje'){ s.eleccion=clave; s.fase=2; }
  else if(a==='cambiar'){ s.fase=1; s.eleccion=''; s.mensaje=M02.a5_otro; MDDI_02._dicho=[s.paso,1,s.terminado,''].join('|'); speak(s.mensaje,{personaje:'kapi'}); }
  else if(a==='confirmar-personaje'){
    if(s.eleccion==='caraya'){ s.fase=3; }
    else { s.fase=1; s.eleccion=''; s.mensaje=M02.a5_revisar; MDDI_02._dicho=[s.paso,1,s.terminado,''].join('|'); speak(s.mensaje,{personaje:'kapi'}); }
  }
  else if(a==='terminar'){ s.terminado=true; state.done['mddi-1g-02']=true; state.nuevoHallazgo=true; guardar(); }
  else if(a==='continuar'){
    const fin=[4,4,4,3,4][s.paso];
    if(s.fase>=fin){ avanzarMddi02(); return; }
    s.fase++; s.eleccion=''; s.escuchados=s.paso===2&&s.fase===2?s.escuchados:(s.paso===2&&s.fase===3?s.escuchados:[]);
  }
  guardarMddi02(); renderMddiNino02();
}
