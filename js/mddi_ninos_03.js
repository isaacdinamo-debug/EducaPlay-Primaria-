'use strict';
/* Piloto 1G-M03 «En el camalotal». Fuente: mddi-1g-03.md (exportación 24/11/2026),
   pantallas P1-01 a P5-05 y guion E.3 (Personaje y Estados y feedback).
   Textos de MDDI con los nombres oficiales (Tatarendy, el guacamayo rojo).
   Peces, ranitas, patitos, mariposas, burbujas, camalotes y botella son dibujos
   vectoriales con el contorno castaño del proyecto, provisorios hasta recibir los GRA de MDDI.
   Contar tocando está disponible desde el inicio (MDDI lo habilitaba tras dos errores;
   se adelantó porque el conteo uno a uno es la estrategia base, ver LEEME). */
const MDDI_03_KEY='educaplay-mddi-1g-03';
const MDDI_03_BASE={paso:0,fase:0,errores:0,ayuda:false,contados:[],parejas:[],escena:'',fichas:[],eleccion:'',elegidos:[],agregados:0,mensaje:'',terminado:false};
const nuevoMddi03=()=>({...MDDI_03_BASE,contados:[],parejas:[],fichas:[],elegidos:[]});
let MDDI_03=nuevoMddi03();
try{MDDI_03={...MDDI_03,...JSON.parse(localStorage.getItem(MDDI_03_KEY)||'{}')};}catch(e){}
for(const k of ['contados','parejas','fichas','elegidos']) if(!Array.isArray(MDDI_03[k])) MDDI_03[k]=[];
const guardarMddi03=()=>{try{localStorage.setItem(MDDI_03_KEY,JSON.stringify(MDDI_03));}catch(e){}};

/* ---------- Quién habla ---------- */
const M03_VOZ={narr:'narrador',kapi:'kapi',tata:'guacamayo',ita:'ita'};
const M03_NOMBRE={narr:'Narrador',kapi:'Kapi',tata:'Tatarendy',ita:'Itá'};
const m03L=(q,t)=>({q,t});
const m03Dialogo=l=>l.length?`<div class="mddi-dialogo">${l.map(x=>`<p class="habla-${x.q}"><b>${M03_NOMBRE[x.q]}:</b> ${esc(x.t)}</p>`).join('')}</div>`:'';
const m03Hablar=(l,manual=false)=>l.forEach((x,i)=>speak(x.t,{personaje:M03_VOZ[x.q],manual,sumar:i>0}));
const m03Decir=(q,t)=>{MDDI_03.mensaje=t;MDDI_03.quien=q;speak(t,{personaje:M03_VOZ[q]});};

/* ---------- Guion de MDDI ---------- */
const M03={
  relato1:[m03L('narr','Kapi, el carpincho, está tomando sol a la orilla de la laguna con su amigo Itá, el yacaré. ¡Qué lindo día! Kapi abre su morral y saca los pedacitos de mapa que encontró. Uno por aquí… otro por allá… Los acomoda, los junta y los mira con atención. Pero… ¡oh, oh! ¡Faltan piezas!'),
    m03L('kapi','¡Uy! ¡Mi mapa aún está incompleto! ¿Y ahora cómo voy a encontrar el camino a casa?'),
    m03L('narr','Kapi mira a un lado. Mira al otro. De pronto… ¡Fuuu, fuuu! Se escucha un alegre aleteo. ¡Es Tatarendy, el guacamayo rojo!'),
    m03L('tata','¡Hola, Kapi! ¡Hola, Itá! ¿Qué les pasa?'),
    m03L('kapi','¡Es mi mapa, todavía está incompleto!'),
    m03L('narr','Tatarendy observa los pedacitos de mapa y se queda pensando. De pronto, recuerda algo que vio desde el cielo.'),
    m03L('tata','¡Tengo una pista! Mientras volaba sobre la laguna, vi unos brillitos cerca de la otra orilla. ¡Creo que podrían llevarnos hasta otro pedacito del mapa!'),
    m03L('kapi','¿Un pedacito del mapa? ¡Quiero encontrarlo!'),
    m03L('narr','Tatarendy les cuenta que, del otro lado de la laguna, hay una botella con un papel misterioso en su interior. Para llegar hasta ella, tienen que recorrer un camino de camalotes.'),
    m03L('tata','¡Entonces, tenemos una misión! ¡Vamos a descubrir qué esconde esa botella!')],
  relato2:[m03L('narr','Tatarendy abre sus alas con entusiasmo. Pero, antes de comenzar, observa el camino y descubre un pequeño problema.'),
    m03L('tata','¡Oh, oh! Para llegar hasta la otra orilla tendremos que superar algunos desafíos. ¡Necesitaremos estar muy atentos!'),
    m03L('narr','Kapi mira el agua. Después mira los camalotes. Y vuelve a mirar el agua.'),
    m03L('kapi','Mmm… Yo todavía no nado muy bien. ¿Cómo vamos a llegar hasta allí?'),
    m03L('ita','¡Yo puedo ayudarte a cruzar, si te subís a mi lomo! Conozco muy bien esta laguna. Pero tendremos que observar las pistas y contar con mucho cuidado para encontrar el camino correcto.'),
    m03L('narr','Kapi sonríe. ¡Ya no está solo! Tatarendy puede volar y observar desde el cielo. Itá conoce muy bien la laguna. Y Kapi… ¡tiene muchas ganas de descubrir qué esconde aquella botella!'),
    m03L('tata','¡Vamos! ¿Nos ayudan a recorrer juntos el camino de los camalotes?'),
    m03L('narr','¡La aventura está por comenzar! Tatarendy guiará el recorrido y, en cada parada, encontrará un nuevo desafío para resolver junto con Kapi e Itá. Y con tu ayuda, avanzarán paso a paso hacia la botella misteriosa.'),
    m03L('tata','¡Vamos, vamos! ¡Cada desafío resuelto nos acerca un poquito más a nuestra meta!'),
    m03L('narr','¿Están listos para acompañar a Tatarendy en esta aventura por los Esteros del Iberá? ¡Observen las pistas, cuenten con atención y ayuden a nuestros amigos a cruzar la laguna! ¡A volar, Tatarendy! ¡La aventura nos espera!')],
  a1:[m03L('narr','¡Miren! ¡Hemos llegado al primer camalote! ¿Qué pasa por aquí? Cerca de un gran camalotal hay cinco peces nadando tranquilamente. Desde otro sector de la laguna se acercan cuatro peces más, nadando juntos.'),
    m03L('kapi','Si se reúnen en un mismo lugar… ¿Cuántos peces habrá en total? Si lo averiguamos, podemos avanzar. ¿Nos ayudás a averiguarlo?')],
  a1_consigna:'Seleccioná el número que corresponde a la cantidad total de peces.',
  a1_casi:'¡Casi! Estás muy cerca. Contemos de nuevo con cuidado, de a un pez. ¿Querés intentarlo otra vez?',
  a1_grupos:'Mirá bien: hay peces de este lado y peces del otro lado. ¿Cuántos hay si los contamos a todos juntos?',
  a1_otro:'¿Qué podemos hacer para saber cuántos peces hay en total? ¿Cómo lo averiguamos?',
  a1_poquito:'Probemos de a poquito. Tocá los peces y contá de a uno.',
  a1_juntos:'Contemos juntos. Acá hay uno, dos, tres, cuatro, cinco… Y ahora sigo contando con los que van llegando: seis, siete, ocho, nueve. ¿Cuántos peces hay en total? ¡Seleccioná el número correcto!',
  a1_espera:'¿Seguimos investigando? Si querés, tocá ESCUCHAR DE NUEVO para volver a oír la pregunta.',
  a1_contando:'¡Eso, contando de a uno! Cuando termines, elegí el número que dice cuántos peces hay en total.',
  a1_ok:[m03L('tata','¡Lo logramos! Mirá esa luz… es una señal, no es el pedacito del mapa, pero nos indica hacia dónde ir. ¡Seguimos la pista!'),
    m03L('kapi','¡Bien hecho! Cada vez estamos más cerca. Vamos, que el camino continúa.')],
  a2:[m03L('tata','¡Miren! Hay algo que se mueve entre las hojas. Son ranitas. Antes de que nos acerquemos, había muchas descansando aquí. Algunas se asustaron y se sumergieron. ¿Cuántas ranitas había en el camalote antes de que se asusten y salten al agua?'),
    m03L('kapi','Yo las vi descansando antes… Eran más que las que se ven ahora. Si las contamos todas, podemos saber cuántas son.')],
  a2_consigna:'¿Cuántas ranitas había en el camalote antes de que se asusten y salten al agua?',
  a2_burbujas:'Mirá las burbujas que suben desde abajo. Cada una nos recuerda una ranita que se sumergió. Podés contar las ranitas que están en el camalote y las burbujas.',
  a2_no:'Casi… Contá despacio las ranitas que están en el camalote y las burbujas. Cada burbuja indica dónde está una ranita bajo el agua. ¿Cuántas ranitas hay en total?',
  a2_ok:[m03L('tata','¡Muy bien! ¡Las partes juntas forman el total! Todas las ranitas están de vuelta y nos muestran el camino. ¡Seguimos avanzando!')],
  a3:[m03L('narr','Después de atravesar el camino de los camalotes, Kapi, Tatarendy e Itá continúan avanzando por la laguna. De repente, escuchan: ¡Cuac, cuac, cuac!'),
    m03L('kapi','¡Esperen! ¡Quiero saber cuántos patitos había antes de que se fueran esos siete!'),
    m03L('ita','Ahora solo vemos los que quedaron, pero estoy seguro de que se fueron siete patitos.'),
    m03L('tata','Entonces tenemos que pensar cómo averiguar cuántos había al principio.')],
  a3_consigna:'¿Cuántos patitos había en total antes de que se fueran los 7?',
  a3_no:'Agregá los patitos que necesites y después contalos. ¡Volvé a intentarlo!',
  a3_espera:'Agregá los patitos que necesites y después contalos para averiguar cuántos había al principio.',
  a3_ok:'¡Encontraste el total! Había once patitos antes de que siete se fueran.',
  a3_estrategias:[m03L('kapi','Yo pensé en los siete patitos que se fueron y seguí contando los cuatro que quedaron: ocho, nueve, diez y once.'),
    m03L('tata','Si se fueron siete y quedaron cuatro, había siete patitos en total.'),
    m03L('ita','Yo lo pienso de otra manera: junto los cuatro patitos que quedaron con los siete que se fueron y los cuento de a uno. ¡Son once!')],
  a3_acuerdo:'¿Con cuál de los personajes estás de acuerdo? Elegí a Kapi, a Itá o a los dos.',
  a3_listo:'Ya elegiste una manera de resolverlo. Cuando estés listo, tocá CONFIRMAR.',
  a3_tata:'Se fueron siete y quedaron cuatro. ¿Están incluidos los cuatro que quedaron en tu cuenta? Volvé a comparar las estrategias.',
  a3_raro:'Mirá cómo pensó cada personaje. Elegí a Kapi, a Itá o a los dos y después tocá CONFIRMAR.',
  a3_fin:[m03L('narr','¡Ahora sabemos cómo averiguar cuántos había al principio! Los siete patitos que se fueron y los cuatro que quedaron forman un total de once.'),
    m03L('kapi','¡Ahora entendimos cómo descubrir cuántos había al principio!'),
    m03L('tata','¡Miren! ¡Allá hay otra señal brillante!'),
    m03L('ita','Debe estar cerca del lugar donde encontraremos nuestra próxima pista.'),
    m03L('kapi','¡Sigamos! El pedacito del mapa todavía nos está esperando.')],
  a4:[m03L('tata','¡Miren todo lo que descubrimos en el camino! Cada escena tiene un mensaje de números que cuenta lo que pasó. Uní cada escena con su mensaje.')],
  a4_consigna:'Uní cada escena con el mensaje que cuenta lo que pasó.',
  a4_ayuda:'Observá lo que pasó en esta escena. ¿Qué cantidades aparecen?',
  a4_no:'Mirá bien los números de esta escena. ¿Cuántos había en cada grupo?',
  a4_patos:'¡Mirá! Cuatro más siete y siete más cuatro nos permiten averiguar cuántos patitos había al principio. ¡Las dos cuentas dan once!',
  a4_2:[m03L('tata','Cuando juntamos grupos para saber cuántos hay en total, hacemos una suma. El signo + se lee «más». Por ejemplo: cuatro más siete es igual a once. Ahora te toca a vos. Llegaron mariposas al camalote. ¡Armá el mensaje!')],
  a4_2_consigna:'Armá el mensaje que cuenta lo que pasó con las mariposas.',
  a4_2_no:'Revisá el orden: la cantidad de un grupo, el signo más, la cantidad del otro grupo, el signo igual y el total. Probá de nuevo.',
  signo:'Para juntar usamos este signo.',
  a4_3:[m03L('tata','¡Lo escribiste! Seis más tres es igual a nueve. Cuando juntamos grupos, podemos contar lo que pasó con un mensaje de números y el +.'),
    m03L('ita','¡Mirá! Si cambiamos de lugar los grupos, el total sigue siendo nueve. Podemos empezar a contar por cualquiera de los dos.'),
    m03L('kapi','Con estos mensajes ya podemos contar todo lo que pasó en el camino: con los peces, las ranitas y los patitos.'),
    m03L('tata','¡Miren! ¡Ya casi llegamos a la botella! ¡Vamos a la misión final!')],
  a5:[m03L('narr','Kapi, Tatarendy e Itá llegan al último tramo de la laguna. Pero, de pronto... ¡una niebla espesa cubre el agua!'),
    m03L('tata','¡Voy a mirar desde arriba!'),
    m03L('tata','¡Encontré la botella! Está sobre un camalote, al final del camino. Para llegar hay que cruzar 15 camalotes.'),
    m03L('kapi','¡Quince! ¡Qué largo! Menos mal que Itá me lleva.'),
    m03L('ita','Vamos de a poco. Primero, 5 camalotes… y ahora, 4 más.')],
  a5_1:'Avanzamos 5 camalotes y después 4 más. ¿En qué camalote estamos?',
  a5_1_no:'Mirá bien: primero avanzamos 5 camalotes. ¿Cuántos más avanzamos después?',
  a5_1_ok:'Cinco más cuatro es igual a nueve.',
  a5_2:'Estamos en el camalote 9 y la botella está en el 15. ¿Cuántos camalotes faltan para llegar?',
  a5_2_no:'Casi... Contemos juntos desde el 9.',
  a5_2_espera:'Podés empezar en el 9 y seguir contando hasta el 15, como hicimos con los patitos.',
  a5_2_ok:'¡Seis camalotes! Justo los que faltaban.',
  a5_3:[m03L('tata','Escribamos en un mensaje lo que descubrimos: en qué camalote estábamos y cuántos faltaban.')],
  a5_3_consigna:'Armá el mensaje que cuenta el viaje hasta la botella.',
  a5_3_no:'Casi... Un número, el signo que junta, el otro número, el signo igual y el total. Probá de nuevo.',
  a5_fin:[m03L('tata','¡Lo lograron!'),
    m03L('kapi','¡Con los mensajes supimos justo cuántos camalotes faltaban! No solo descubrimos el camino... aprendimos a pensar juntos.'),
    m03L('ita','Y eso vale más que cualquier mapa.'),
    m03L('tata','Gracias por acompañarnos. ¡Hasta la próxima aventura!')]
};
const M03_LEE={'9+3=12':'Nueve más tres es igual a doce.','5+4=9':'Cinco más cuatro es igual a nueve.','4+7=11':'Cuatro más siete es igual a once.','7+4=11':'Siete más cuatro es igual a once.','5+5=10':'Cinco más cinco es igual a diez.','6+3=9':'Seis más tres es igual a nueve.','3+6=9':'Tres más seis es igual a nueve.','9+6=15':'Nueve más seis es igual a quince.','6+9=15':'Seis más nueve es igual a quince.'};

/* ---------- Dibujos (contorno castaño, colores planos) ---------- */
const M03_T='stroke="#4a2c1a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
const M03_ART={
  pez:`<g ${M03_T}><path d="M8 24q14-14 30 0-16 14-30 0z" fill="#d9a441"/><path d="M38 24l10-8v16z" fill="#c78a2c"/><circle cx="16" cy="22" r="1.8" fill="#4a2c1a" stroke="none"/><path d="M22 18q4 6 0 12" fill="none" stroke-width="1.6"/></g>`,
  rana:`<g ${M03_T}><ellipse cx="24" cy="30" rx="14" ry="10" fill="#7fb24a"/><circle cx="16" cy="18" r="5" fill="#7fb24a"/><circle cx="32" cy="18" r="5" fill="#7fb24a"/><circle cx="16" cy="18" r="2" fill="#4a2c1a" stroke="none"/><circle cx="32" cy="18" r="2" fill="#4a2c1a" stroke="none"/><path d="M18 32q6 4 12 0" fill="none" stroke-width="1.6"/><path d="M10 38l-4 4M38 38l4 4" fill="none"/></g>`,
  pato:`<g ${M03_T}><path d="M8 30q2 12 20 12t16-14q-8 4-14 0-4-4-10-2z" fill="#f2cf4a"/><circle cx="16" cy="18" r="8" fill="#f2cf4a"/><path d="M6 18l-5 2 5 2z" fill="#e8893a"/><circle cx="14" cy="16" r="1.6" fill="#4a2c1a" stroke="none"/><path d="M22 34q6 3 12-1" fill="none" stroke-width="1.6"/></g>`,
  mariposa:`<g ${M03_T}><path d="M24 24q-14-18-18-4 0 10 18 4z" fill="#e8893a"/><path d="M24 24q14-18 18-4 0 10-18 4z" fill="#e8893a"/><path d="M24 26q-12 4-12 12 6 2 12-10zM24 26q12 4 12 12-6 2-12-10z" fill="#f2b54a"/><path d="M24 14v22" stroke-width="3"/><path d="M24 14l-4-6M24 14l4-6" fill="none" stroke-width="1.6"/></g>`,
  burbuja:`<g ${M03_T}><circle cx="24" cy="24" r="13" fill="#e9f6f3" fill-opacity=".7" stroke="#5a8fa0"/><path d="M17 19q3-4 8-4" fill="none" stroke="#fff" stroke-width="2.4"/></g>`,
  camalote:`<g ${M03_T}><ellipse cx="24" cy="32" rx="20" ry="8" fill="#5d8a3e"/><path d="M14 30q4-14 10-10 2 6-10 10zM26 28q4-12 12-8 0 6-12 8z" fill="#7ba852"/><circle cx="24" cy="18" r="4" fill="#b59ad8"/></g>`,
  botella:`<g ${M03_T}><path d="M20 6h8v8q8 4 8 12v14q0 4-4 4H16q-4 0-4-4V26q0-8 8-12z" fill="#bfe1da" fill-opacity=".85"/><rect x="19" y="3" width="10" height="5" rx="1" fill="#a7774a"/><path d="M18 26h12v12H18z" fill="#f6e6bf"/></g>`
};
const m03Dib=(n,cls='')=>`<svg class="m03-dib ${cls}" viewBox="0 0 48 48" aria-hidden="true">${M03_ART[n]}</svg>`;
const M03_NOMBRE_ITEM={pez:'Pez',rana:'Ranita',pato:'Patito',mariposa:'Mariposa',burbuja:'Burbuja',camalote:'Camalote'};
/* Un grupo de elementos que se pueden contar tocándolos: cada uno muestra su numeral. */
function m03Grupo(tipo,n,grupo,{contar=true,cls=''}={}){
  const s=MDDI_03;
  return `<div class="m03-grupo ${cls}" role="group" aria-label="${n} ${M03_NOMBRE_ITEM[tipo].toLowerCase()}s">${Array.from({length:n},(_,i)=>{
    const id=grupo+'-'+i,k=s.contados.indexOf(id);
    return contar?`<button class="m03-item ${k>=0?'contado':''}" data-mddi03="contar" data-valor="${id}" aria-label="${M03_NOMBRE_ITEM[tipo]}${k>=0?', contado: '+(k+1):''}">${m03Dib(tipo)}${k>=0?`<b>${k+1}</b>`:''}</button>`
      :`<span class="m03-item">${m03Dib(tipo)}</span>`;}).join('')}</div>`;
}
const m03Tira=(desde,hasta)=>`<div class="mddi-numeros">${Array.from({length:hasta-desde+1},(_,i)=>`<button data-mddi03="numero" data-valor="${desde+i}">${desde+i}</button>`).join('')}</div>`;
const m03Boton=(accion,texto)=>`<button class="btn btn-accion btn-big" data-mddi03="${accion}">${texto}</button>`;
const m03Fichas=(opciones,resaltaMas=false)=>{const s=MDDI_03;return `<div class="mddi03-casillas">${Array.from({length:5},(_,i)=>`<span class="${resaltaMas&&i===1&&!s.fichas[1]?'resalta':''}">${s.fichas[i]||''}</span>`).join('')}</div>
  <div class="mddi-numeros">${opciones.map(x=>`<button data-mddi03="ficha" data-valor="${x}" ${s.fichas.includes(x)?'disabled':''}>${x}</button>`).join('')}</div>
  <div class="mddi-acciones"><button class="btn" data-mddi03="borrar-fichas">Borrar mensaje</button>${m03Boton('validar-fichas','Comprobar')}</div>`;};
function m03Camalotes(visibles,{iluminados=0,numeros=false,botella=true}={}){
  return `<div class="m03-camino" aria-label="Camino de 15 camalotes">${Array.from({length:15},(_,i)=>{const n=i+1,oculto=n>visibles;
    return `<span class="m03-cama ${oculto?'niebla':''} ${n<=iluminados?'luz':''}">${oculto?'':m03Dib('camalote')}${numeros&&!oculto?`<b>${n}</b>`:''}${n===15&&botella?m03Dib('botella','m03-botella'):''}</span>`;}).join('')}</div>`;
}
const m03Personajes=(...p)=>`<div class="mddi-personajes">${p.join('')}</div>`;

/* ---------- Pantallas ---------- */
function m03Pantalla(){
  const s=MDDI_03,p=s.paso,f=s.fase,K=kapiPose,I=g=>companeroVivo('ita',g),T=g=>companeroVivo('guacamayo',g);
  if(s.terminado) return {titulo:'Misión cumplida. ¡Aprender nos lleva lejos!',lineas:[],cuerpo:`${m03Personajes(K('celebra'),I('festeja'),T('festeja'))}
    <div class="mddi-acciones"><a class="btn btn-accion btn-big" href="#/descubrir/1">Volver a las aventuras</a><button class="btn" data-mddi03="reiniciar">Jugar de nuevo</button></div>`};
  if(p===0){
    if(f===0) return {titulo:'Una pista entre los camalotes',lineas:M03.relato1,cuerpo:m03Personajes(K('piensa'),I('reposo'),T('reposo'))+m03Boton('seguir','Continuar')};
    if(f===1) return {titulo:'Una pista entre los camalotes',lineas:M03.relato2,cuerpo:m03Personajes(K('anima'),I('reposo'),T('reposo'))+m03Boton('seguir','Continuar')};
    if(f===2) return {titulo:'Los peces del primer camalote',consigna:M03.a1_consigna,lineas:s.errores||s.contados.length?[]:M03.a1,
      cuerpo:`<div class="mddi03-dosgrupos ${s.ayuda?'resalta':''}">${m03Grupo('pez',5,'a')}<span class="m03-agua" aria-hidden="true"></span>${m03Grupo('pez',4,'b')}</div><p class="m03-nota">Podés tocar los peces para contarlos.</p>${m03Tira(1,10)}`};
    if(f===3) return {titulo:'Una luz entre los camalotes',lineas:M03.a1_ok,cuerpo:`<div class="mddi03-dosgrupos brillo">${m03Grupo('pez',9,'z',{contar:false})}</div>${m03Boton('siguiente','Seguir')}`};
  }
  if(p===1){
    if(f===0) return {titulo:'El camalote de las ranitas',consigna:M03.a2_consigna,lineas:s.errores||s.contados.length||s.ayuda?[]:M03.a2,
      cuerpo:`<div class="m03-laguna">${m03Grupo('rana',9,'r',{cls:'sobre-camalote'})}<div class="m03-agua-baja">${s.ayuda?m03Grupo('burbuja',3,'u'):''}</div></div>${m03Tira(5,15)}`};
    if(f===1) return {titulo:'¡Lo logramos! Seguimos avanzando',lineas:M03.a2_ok,cuerpo:`<div class="m03-laguna brillo">${m03Grupo('rana',12,'z',{contar:false,cls:'sobre-camalote'})}</div>${m03Boton('siguiente','Seguimos la pista')}`};
  }
  if(p===2){
    if(f===0) return {titulo:'Los patitos cruzan la laguna',lineas:M03.a3,cuerpo:`<div class="m03-patos">${m03Grupo('pato',4,'z',{contar:false})}<div class="m03-se-fueron"><small>Se fueron</small>${m03Grupo('pato',7,'y',{contar:false,cls:'lejos'})}</div></div>${m03Boton('seguir','Continuar')}`};
    if(f===1) return {titulo:'¿Cuántos había al principio?',consigna:M03.a3_consigna,lineas:[],
      cuerpo:`<div class="m03-patos"><div>${m03Grupo('pato',4+s.agregados,'q')}${s.errores||s.ayuda?`<button class="btn" data-mddi03="agregar">Agregar un patito</button>`:''}</div><div class="m03-se-fueron"><small>Se fueron 7</small>${m03Grupo('pato',7,'y',{contar:false,cls:'lejos'})}</div></div>
        <div class="mddi-acciones">${[7,10,11,8].map(n=>`<button class="mddi03-respuesta" data-mddi03="numero" data-valor="${n}">${n}</button>`).join('')}</div>`};
    if(f===2){const sel=s.elegidos,op=(k,t,rep)=>`<button class="mddi-opcion m03-estrategia ${sel.includes(k)?'elegido':''}" data-mddi03="estrategia" data-valor="${k}" aria-pressed="${sel.includes(k)}"><b>${t}</b>${rep}</button>`;
      return {titulo:'Tres maneras de pensarlo',consigna:M03.a3_acuerdo,lineas:sel.length?[]:M03.a3_estrategias,
      cuerpo:`<div class="m03-estrategias">${op('kapi','Kapi',`<span class="m03-serie">7 → 8 → 9 → 10 → 11</span>`)}${op('tata','Tatarendy',`<span class="m03-tachados">${Array.from({length:7},(_,i)=>m03Dib('pato',i>=4?'tachado':'')).join('')}</span><small>Quedan 4</small>`)}${op('ita','Itá',`<span class="m03-juntos">${Array.from({length:11},(_,i)=>m03Dib('pato',i<4?'':'otro')).join('')}</span><small>4 y 7: once</small>`)}</div>
        ${sel.length?m03Boton('confirmar-estrategia','Confirmar'):''}`};}
    if(f===3) return {titulo:'Una nueva señal',lineas:M03.a3_fin,cuerpo:`<div class="m03-patos brillo">${m03Grupo('pato',11,'z',{contar:false})}</div>${m03Boton('siguiente','Continuar')}`};
  }
  if(p===3){
    if(f===0){const esc_=[['peces','Los peces',`${m03Grupo('pez',5,'z',{contar:false,cls:'mini'})}${m03Grupo('pez',4,'z',{contar:false,cls:'mini'})}`],['ranas','Las ranitas',`${m03Grupo('rana',9,'z',{contar:false,cls:'mini'})}${m03Grupo('burbuja',3,'z',{contar:false,cls:'mini'})}`],['patos','Los patitos',`${m03Grupo('pato',4,'z',{contar:false,cls:'mini'})}${m03Grupo('pato',7,'z',{contar:false,cls:'mini lejos'})}`]];
      const unida=e=>({peces:['5+4=9'],ranas:['9+3=12'],patos:['4+7=11','7+4=11']}[e].find(t=>s.parejas.includes(t)));
      return {titulo:'Unimos las escenas con sus mensajes',consigna:M03.a4_consigna,lineas:s.parejas.length||s.escena?[]:M03.a4,
      cuerpo:`<div class="m03-escenas">${esc_.map(([id,n,dib])=>`<button class="mddi-opcion m03-escena ${s.escena===id?'elegido':''} ${unida(id)?'unida':''}" data-mddi03="escena" data-valor="${id}" aria-pressed="${s.escena===id}"><b>${n}</b><span class="m03-mini">${dib}</span>${unida(id)?`<span class="m03-tarjeta pegada">${unida(id).replace(/([+=])/g,' $1 ')}</span>`:''}</button>`).join('')}</div>
        <div class="mddi-numeros m03-tarjetas">${['5+4=9','9+3=12','4+7=11','7+4=11','5+5=10'].map(t=>`<button data-mddi03="pareja" data-valor="${t}" ${s.parejas.includes(t)?'disabled':''}>${t.replace(/([+=])/g,' $1 ')}</button>`).join('')}</div>`};}
    if(f===1) return {titulo:'Armamos el mensaje de las mariposas',consigna:M03.a4_2_consigna,lineas:s.fichas.length||s.errores?[]:M03.a4_2,
      cuerpo:`<p class="m03-ejemplo">4 <span class="m03-signo">+</span> 7 = 11 <small>Signo de suma</small></p><div class="mddi03-dosgrupos">${m03Grupo('mariposa',6,'m')}<span class="m03-agua" aria-hidden="true"></span>${m03Grupo('mariposa',3,'n')}</div>${m03Fichas(['6','3','+','=','9','2'],s.ayuda)}`};
    if(f===2) return {titulo:'Lo que aprendimos',lineas:M03.a4_3,cuerpo:`<p class="m03-ejemplo grande">6 + 3 = 9 <span>·</span> 3 + 6 = 9</p>${m03Boton('siguiente','Continuar')}`};
  }
  if(p===4){
    if(f===0) return {titulo:'Aparece la niebla',lineas:M03.a5,cuerpo:m03Camalotes(9,{iluminados:9})+m03Boton('seguir','Continuar')};
    if(f===1) return {titulo:'¿En qué camalote estamos?',consigna:M03.a5_1,lineas:[],cuerpo:m03Camalotes(9,{iluminados:s.errores?9:0})+m03Tira(5,15)};
    if(f===2) return {titulo:'¿Cuántos camalotes faltan?',consigna:M03.a5_2,lineas:[],cuerpo:`<p class="m03-ejemplo">5 + 4 = 9</p>${m03Camalotes(s.errores?15:9,{iluminados:9,numeros:true})}${m03Tira(1,10)}`};
    if(f===3) return {titulo:'Armá el mensaje',consigna:M03.a5_3_consigna,lineas:s.fichas.length||s.errores?[]:M03.a5_3,cuerpo:m03Camalotes(15,{iluminados:9,numeros:true})+m03Fichas(['9','6','15','+','=','4'],s.ayuda)};
    if(f===4) return {titulo:'Misión cumplida',lineas:M03.a5_fin,cuerpo:`${m03Camalotes(15,{iluminados:15,numeros:true,botella:true})}<div class="mddi-fragmento"><span>Misión cumplida. ¡Aprender nos lleva lejos!</span></div>${m03Boton('terminar','Finalizar')}`};
  }
  return {titulo:'',lineas:[],cuerpo:''};
}
function renderMddiNino03(){
  const root=document.querySelector('#mddi-escena-in');if(!root)return;
  const s=MDDI_03,p=s.paso;
  document.querySelectorAll('#mddi-pasos i').forEach((el,i)=>{el.classList.toggle('ok',i<p||s.terminado);el.classList.toggle('on',i===p&&!s.terminado);});
  const P=m03Pantalla();
  root.innerHTML=`<div class="mddi-panel m03"><p class="mddi-etiqueta">Actividad ${Math.min(p+1,5)} de 5 · En el camalotal</p><h1>${P.titulo}</h1>
    ${P.consigna?`<p class="nino-consigna">${esc(P.consigna)}</p>`:''}${m03Dialogo(P.lineas)}${P.cuerpo}
    <p class="mddi-feedback" role="status">${s.mensaje?`<b>${M03_NOMBRE[s.quien]||'Kapi'}:</b> `:''}${esc(s.mensaje)}</p></div>`;
  root.onclick=eventoMddi03;const footer=document.querySelector('.mddi-pie');if(footer)footer.onclick=eventoMddi03;
  const narr=document.querySelector('#mddi-narracion');if(narr)narr.textContent=s.mensaje||P.consigna||(P.lineas[0]?P.lineas[0].t:'');
  s.voz=P.lineas;s.vozConsigna=P.consigna||'';
  const clave=[p,s.fase,s.terminado].join('|');
  if(MDDI_03._dicho!==clave){MDDI_03._dicho=clave; if(typeof speak==='function'){ m03Hablar(P.lineas); if(P.consigna) speak(P.consigna,{personaje:'narrador',sumar:true}); }}
  m03Espera();
}
/* Casos límite de MDDI: ayudas por tiempo sin interacción. */
function m03Espera(){
  clearTimeout(MDDI_03._espera); const s=MDDI_03,p=s.paso,f=s.fase; if(s.terminado) return;
  const t=(ms,fn)=>{MDDI_03._espera=setTimeout(()=>{ if(document.querySelector('.mddi-panel.m03')) fn(); },ms); if(MDDI_03._espera&&MDDI_03._espera.unref) MDDI_03._espera.unref();};
  if(p===0&&f===2) t(20000,()=>{ if(s.contados.length) m03Decir('kapi',M03.a1_contando); else m03Decir('ita',M03.a1_espera); renderMddiNino03(); });
  if(p===1&&f===0&&!s.ayuda) t(10000,()=>{ s.ayuda=true; m03Decir('tata',M03.a2_burbujas); guardarMddi03(); renderMddiNino03(); });
  if(p===2&&f===1&&!s.ayuda&&!s.errores) t(20000,()=>{ s.ayuda=true; m03Decir('tata',M03.a3_espera); renderMddiNino03(); });
  if((p===3&&f===1)||(p===4&&f===3)) t(20000,()=>{ s.ayuda=true; m03Decir('kapi',M03.signo); renderMddiNino03(); });
  if(p===4&&f===2) t(20000,()=>{ m03Decir('kapi',M03.a5_2_espera); renderMddiNino03(); });
}
function eventoMddi03(e){
  const b=e.target.closest('[data-mddi03],[data-mddi]');if(!b||b.disabled)return;
  const s=MDDI_03,a=b.dataset.mddi03||b.dataset.mddi,v=b.dataset.valor;
  clearTimeout(MDDI_03._espera);
  if(a==='oir'){ if(s.mensaje) speak(s.mensaje,{manual:true,personaje:M03_VOZ[s.quien]||'kapi'}); else { m03Hablar(s.voz||[],true); if(s.vozConsigna) speak(s.vozConsigna,{personaje:'narrador',manual:true,sumar:true}); } return; }
  if(a==='ayuda'){ // AYUDA de MDDI: repite la consigna y resalta los grupos; no da la cantidad.
    s.ayuda=true;
    const pista=[[ 'narr',M03.a1_consigna],['tata',M03.a2_burbujas],['tata',s.fase===2?M03.a3_raro:M03.a3_espera],['tata',s.fase===0?M03.a4_ayuda:M03.signo],['kapi',s.fase===2?M03.a5_2_espera:s.fase===3?M03.signo:M03.a5_1_no]][s.paso];
    m03Decir(pista[0],pista[1]); s.mensaje=pista[1]; s.quien=pista[0]; guardarMddi03(); renderMddiNino03(); return; }
  if(a==='reiniciar'){ MDDI_03=nuevoMddi03(); guardarMddi03(); renderMddiNino03(); return; }
  s.mensaje='';
  if(a==='seguir'){ s.fase++; s.errores=0; s.ayuda=false; s.contados=[]; s.fichas=[]; }
  else if(a==='siguiente'){ s.paso++; s.fase=0; s.errores=0; s.ayuda=false; s.contados=[]; s.parejas=[]; s.fichas=[]; s.eleccion=''; s.elegidos=[]; s.escena=''; s.agregados=0; }
  else if(a==='contar'){ // Contar tocando, en cualquier orden; tocar uno ya contado repite su numeral.
    if(!s.contados.includes(v)) s.contados.push(v);
    speak(String(s.contados.indexOf(v)+1),{manual:true,personaje:'narrador'});
  }
  else if(a==='agregar'){ if(s.agregados<10) s.agregados++; }
  else if(a==='numero'){
    const n=Number(v),esperado=[9,12,11,0,s.fase===1?9:6][s.paso];
    if(n===esperado){
      s.errores=0; s.ayuda=false; s.contados=[];
      if(s.paso===0){ s.fase=3; }
      else if(s.paso===1){ s.fase=1; }
      else if(s.paso===2){ s.fase=2; m03Decir('tata',M03.a3_ok); }
      else if(s.fase===1){ s.fase=2; m03Decir('tata',M03.a5_1_ok); s.mensaje='5 + 4 = 9 · '+M03.a5_1_ok; }
      else { s.fase=3; m03Decir('ita',M03.a5_2_ok); }
    } else {
      s.errores++;
      if(s.paso===0){
        if(s.errores>=3){ s.contados=[...Array(5).keys()].map(i=>'a-'+i).concat([...Array(4).keys()].map(i=>'b-'+i)); m03Decir('kapi',M03.a1_juntos); }
        else if(s.errores===2){ s.ayuda=true; m03Decir('ita',M03.a1_poquito); }
        else if(n===8||n===10) { s.ayuda=true; m03Decir('ita',M03.a1_casi); }
        else if(n===5||n===4) { s.ayuda=true; m03Decir('tata',M03.a1_grupos); }
        else m03Decir('tata',M03.a1_otro);
      }
      else if(s.paso===1){ s.ayuda=true; m03Decir('tata',M03.a2_no); }
      else if(s.paso===2){ m03Decir('tata',M03.a3_no); }
      else if(s.fase===1){ m03Decir('ita',M03.a5_1_no); }
      else { m03Decir('tata',M03.a5_2_no); }
    }
  }
  else if(a==='estrategia'){ s.elegidos=s.elegidos.includes(v)?s.elegidos.filter(x=>x!==v):[...s.elegidos,v]; m03Decir('tata',M03.a3_listo); }
  else if(a==='confirmar-estrategia'){
    const sel=[...s.elegidos].sort().join(',');
    if(['kapi','ita','ita,kapi'].includes(sel)){ s.fase=3; s.elegidos=[]; }
    else if(sel==='tata') m03Decir('tata',M03.a3_tata);
    else m03Decir('tata',M03.a3_raro);
  }
  else if(a==='escena'){ s.escena=v; }
  else if(a==='pareja'){
    const validas={peces:['5+4=9'],ranas:['9+3=12'],patos:['4+7=11','7+4=11']};
    if(!s.escena){ m03Decir('tata',M03.a4_ayuda); }
    else if(validas[s.escena].includes(v) && !validas[s.escena].some(t=>s.parejas.includes(t))){
      s.parejas.push(v); speak(M03_LEE[v],{manual:true,personaje:'guacamayo'});
      if(s.escena==='patos'){ s.mensaje=M03.a4_patos; s.quien='ita'; speak(M03.a4_patos,{personaje:'ita',sumar:true}); }
      s.escena='';
      if(['peces','ranas','patos'].every(e=>validas[e].some(t=>s.parejas.includes(t)))){ s.fase=1; s.fichas=[]; s.errores=0; }
    }
    else m03Decir('tata',M03.a4_no);
  }
  else if(a==='ficha'){ if(s.fichas.length<5) s.fichas.push(v); }
  else if(a==='borrar-fichas'){ s.fichas=[]; }
  else if(a==='validar-fichas'){
    const msg=s.fichas.join(''),validas=s.paso===3?['6+3=9','3+6=9']:['9+6=15','6+9=15'];
    if(validas.includes(msg)){ speak(M03_LEE[msg],{manual:true,personaje:'guacamayo'}); s.fase++; s.fichas=[]; s.errores=0; s.ayuda=false; }
    else { s.errores++; s.fichas=[]; m03Decir('tata',s.paso===3?M03.a4_2_no:M03.a5_3_no); }
  }
  else if(a==='terminar'){ s.terminado=true; state.done['mddi-1g-03']=true; state.nuevoHallazgo=true; guardar(); }
  guardarMddi03(); renderMddiNino03();
}
