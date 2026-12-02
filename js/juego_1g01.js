'use strict';
/* 1G-M01 «Tesoros en el Iberá» como escenario por capas.
   Fuente única: 1G-M01_documento_desarrollo.md (guion, estados, pistas y casos límite).
   - Enunciador (narrador) y personajes en voces separadas; el que habla se anima y muestra su globo.
   - Las voces son de referencia (Higgsfield o síntesis del dispositivo) hasta la grabación con voces regionales.
   - El arte de arte/1g01/ se usa si figura en ARTE_1G01 (manifiesto); si no, un reemplazo vectorial del mismo estilo. */

const J1_CLAVE = 'educaplay-1g01-v2';
const J1_DIR = 'arte/1g01/';
const J1_TIENE = n => typeof ARTE_1G01 !== 'undefined' && ARTE_1G01.includes(n);
const J1_ORDEN = ['p1-01','p1-02','p1-03','p2-01','p2-02','p2-03','p3-01','p3-02','p4-01','p4-02','p4-03','p4-04','p5-01','p5-02'];
const J1_VOZ = {narr:'narrador', kapi:'kapi', tata:'guacamayo'};
const J1_NOMBRE = {narr:'Narrador', kapi:'Kapi', tata:'Tatarendy'};
const J1_NUM = ['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez'];
const J1_PICH_A1 = 7;

/* ---------- Guion (texto exacto de la guía) ---------- */
const J1G = {
  a1_1:{q:'narr', t:'Mmm… Es una hermosa mañana soleada en los Esteros del Iberá. ¡Ahí está Kapi! Es un carpincho muy curioso.'},
  a1_2:{q:'narr', t:'¿Ven eso? Kapi está preocupado. Está buscando el camino de regreso a su laguna.'},
  a1_3:{q:'kapi', t:'¿Y ahora cómo vuelvo a casa?'},
  a1_4:{q:'narr', t:'Pero esperen… ¿Qué es eso que se acerca volando? ¡Es Tatarendy! Un guacamayo rojo de hermosos colores. Tatarendy vuela muy alto y, desde el cielo, puede observar todo lo que sucede en los esteros. Tal vez pueda ayudar a Kapi…'},
  a1_5:{q:'tata', t:'¡Hola, Kapi! ¿Qué pasó?... ¿Estás buscando algo?'},
  a1_6:{q:'kapi', t:'Sí... perdí mi mapa y no sé cómo volver a mi laguna.'},
  a1_7:{q:'narr', t:'Tatarendy piensa un momento. Entonces, se le ocurre una idea.'},
  a1_8:{q:'tata', t:'Yo puedo ayudarte. Desde el cielo puedo ver una parte del camino.'},
  a1_9:{q:'kapi', t:'¿De verdad? ¡Qué bueno! ¡Gracias, Tatarendy!'},
  a1_10:{q:'tata', t:'Pero antes necesito tu ayuda. Mis pichones tienen hambre. ¿Me ayudás a buscar algunos frutos para ellos?'},
  a1_11:{q:'kapi', t:'¡Claro que sí! ¡Vamos a buscarlos juntos!'},
  a1_12:{q:'narr', t:'Y así, Kapi y Tatarendy comienzan a recorrer los esteros en busca de frutos… y también de una pista que ayude a Kapi a encontrar el camino a casa. ¿Los ayudamos?'},
  a1_13:{q:'narr', t:'¡Miren! Tatarendy y Kapi llegaron hasta una palmera de pindó. Tiene frutos muy dulces. Pero… parece que algunos están escondidos entre las hojas, detrás de los troncos y cerca de los arbustos.'},
  a1_14:{q:'tata', t:'¿Encontraremos suficientes frutos para que cada uno de mis pichones tenga uno?'},
  a1_15:{q:'kapi', t:'Mmm… Tenemos que averiguarlo.'},
  a1_16:{q:'narr', t:'¿Podrán encontrar la cantidad de frutos que necesitan?'},
  a1_consigna:{q:'narr', t:'Reuní los frutos necesarios para que cada pichón reciba uno, sin que sobre ni falte ninguno.'},
  a1_pista:{q:'kapi', t:'¡Parece que vi un fruto detrás del tronco!'},
  a1_faltan:{q:'kapi', t:'Mmm… Parece que todavía falta algún fruto. Podés volver a mirar y seguir recolectando.'},
  a1_sobran:{q:'kapi', t:'Parece que juntamos algunos frutos de más. Recordá que cada pichón puede comer un solo fruto.'},
  a1_ok1:{q:'kapi', t:'¡Lo hicimos!'},
  a1_ok2:{q:'tata', t:'¡Gracias, Kapi! Ahora cada uno de mis pichones tiene su fruto y no sobró ninguno.'},
  a1_ok3:{q:'narr', t:'Kapi y Tatarendy continúan su recorrido por los esteros. Tal vez, en el camino, encuentren una nueva pista para recuperar el mapa.'},

  a2_1:{q:'narr', t:'Kapi y Tatarendy continúan recorriendo los esteros, pero… un momento. ¡Tatarendy, mirá hacia aquel árbol! Hay algunos nidos con pichones.'},
  a2_2:{q:'tata', t:'¡Uy! A estos pichones también les falta comida.'},
  a2_3:{q:'kapi', t:'Esta vez tenemos que estar muy atentos. ¿Podremos recordar cuántos frutos necesitamos?'},
  a2_4:{q:'narr', t:'Tatarendy va a volar hasta la palmera para buscar los frutos. Pero hay algo importante: cuando llegue a la palmera, ya no podrá ver los nidos. Entonces, ¿cómo podrá saber cuántos frutos necesita? ¡Claro! Primero tendremos que recordar cuántos pichones había.'},
  a2_5:{q:'kapi', t:'Tenemos que recordar bien cuántos son.'},
  a2_consigna:{q:'narr', t:'Ayudá a Tatarendy a recoger la cantidad de frutos necesaria para que cada pichón reciba uno.'},
  a2_espera:{q:'kapi', t:'¿Te acordás de cuántos pichones eran? Buscá esa misma cantidad de frutos.'},
  a2_sobran:{q:'kapi', t:'Creo que elegimos algunos frutos de más. Recordá que necesitamos un fruto para cada pichón. Volvé al árbol para contarlos y probá de nuevo.'},
  a2_faltan:{q:'kapi', t:'Mmm… Parece que faltan frutos. Volvamos al árbol para contar los pichones y probá de nuevo.'},
  a2_contemos:{q:'kapi', t:'Contemos.'},
  a2_ahora:{q:'kapi', t:'Ahora sí, buscá los frutos.'},
  a2_ok1:{q:'narr', t:'¡Tatarendy vuelve volando, feliz! Los pichones ya van a comer.', texto:'¡Lo logramos!'},
  a2_ok2:{q:'tata', t:'¡Lo logramos Kapi! ¡Cada pichón tiene su fruto!'},
  a2_ok2b:{q:'tata', t:'¡Esta vez sí! ¡Lo hiciste solito!'},
  a2_ok3:{q:'kapi', t:'¡Sí! ¡Qué bueno que pudimos ayudarlos!'},
  a2_ok4:{q:'narr', t:'Tatarendy y Kapi se preparan para continuar su camino, pero de repente Kapi mira hacia otros árboles.'},
  a2_ok5:{q:'kapi', t:'Pero, Tatarendy… ¡mirá! ¡Hay más pichones que están esperando su comida!'},

  a3_1:{q:'narr', t:'¡Kapi! Parece que algunos pichones todavía necesitan frutos. ¿Qué podemos hacer?'},
  a3_2:{q:'kapi', t:'¡Ya sé! Podemos dejarle un mensaje a Tatarendy. Así podrá saber cuántos frutos necesitamos, aunque los pichones estén lejos.'},
  a3_3:{q:'narr', t:'Kapi prepara varios mensajes. Algunos tienen números, otros tienen dibujos y otros muestran puntos.'},
  a3_4:{q:'kapi', t:'Pero… ¡un momento! Hay varios mensajes y no sé cuáles representan la misma cantidad. ¿Me ayudás a descubrirlo?'},
  a3_consigna:{q:'narr', t:'Observá los mensajes y seleccioná los que representan la misma cantidad.'},
  a3_ok:{q:'tata', t:'¡Entendido! Estas tarjetas representan la misma cantidad.'},
  a3_mazo2:{q:'kapi', t:'¡Buenísimo! Ya descubrimos los mensajes del 6. ¡Ahora miremos estas nuevas tarjetas!'},
  a3_mal:{q:'kapi', t:'Mmm… Parece que no todas representan la misma cantidad. Revisá tus elecciones y quitá la que no corresponde.'},
  a3_espejo:{q:'kapi', t:'Mmm... ese número parece estar mirando hacia el otro lado. ¿Probamos con el 7 escrito correctamente?'},
  a3_incompleta:{q:'kapi', t:'Todavía podés encontrar otro mensaje que represente la misma cantidad. Volvé a observar las tarjetas.'},
  a3_espera:{q:'narr', t:'Recordá que podés contar los puntos y frutos de las tarjetas para encontrar las que son iguales.'},

  a4_1:{q:'tata', t:'Kapi, ya juntamos los frutos y elegimos los mensajes correctos. ¿Qué aprendimos durante esta aventura?'},
  a4_2:{q:'kapi', t:'Aprendimos varias cosas. ¡Vamos a guardarlas en mi bolsito para no olvidarlas!'},
  a4_p1:{q:'narr', t:'Contar nos ayuda a saber cuántos objetos hay. También podemos usar el conteo cuando los objetos están separados o cuando ya no podemos verlos juntos.'},
  a4_p2:{q:'narr', t:'6 dibujos, el número 6 y 6 puntitos como en el dado representan la misma cantidad, aunque se vean diferentes.'},
  a4_3:{q:'tata', t:'¡Ahora sí! Ya sabemos cómo podemos averiguar cuántos frutos necesitamos.'},
  a4_4:{q:'kapi', t:'Y también aprendimos que una misma cantidad puede representarse de distintas maneras.'},
  a4_5:{q:'tata', t:'¡Todo esto nos va a servir para nuestra próxima misión!'},

  a5_1:{q:'kapi', t:'¡Genial! Ahora con lo que ya sabemos podemos ayudar a buscar frutos para otros pichones.'},
  a5_2:{q:'tata', t:'¡Sí! Y puedo llevar el mensaje en mi pico para acordarme cuántos traer.'},
  a5_c1:{q:'narr', t:'Formá un grupo de pichones.'},
  a5_c2:{q:'narr', t:'Seleccioná el número que representa la cantidad de pichones del grupo.'},
  a5_incompleto:{q:'narr', t:'Armá tu grupo de pichones y elegí el mensaje.'},
  a5_ok:{q:'kapi', t:'¡Misión cumplida! Ya estamos listos para nuestra próxima aventura.'},
  a5_mal:{q:'kapi', t:'Contemos para estar seguros.'},
  a5_f5:{q:'tata', t:'¡Gracias! Ya junté frutos para otros pichones de la laguna.'},
  a5_f6:{q:'kapi', t:'¡Qué bueno!'},
  a5_f7:{q:'narr', t:'Es hora de que Kapi vuelva a buscar el camino a casa. Aguarden… ¿Qué tiene Tatarendy en su pico? Parece un papel.'},
  a5_f8:{q:'tata', t:'Desde las copas de los árboles veo el estero... Encontré este pedacito de mapa; a lo mejor te sirve. Es solo un pedacito. Dicen que el resto anda disperso, que cada amigo del estero tiene guardado el suyo.'},
  a5_f9:{q:'kapi', t:'¡Genial, ya tengo una pista! Gracias, Tatarendy. Creo que me va a llevar un tiempo juntar todos los pedazos, pero por algo se empieza.'},
};
for(let i=1;i<=10;i++){
  const p=J1_NUM[i]; J1G['n'+i]={q:'kapi', t:p[0].toUpperCase()+p.slice(1)+'.'};
  J1G['hay'+i]={q:'kapi', t:`Hay ${p} ${i===1?'pichón':'pichones'}.`};
}

/* ---------- Estado ---------- */
const J1_NUEVO = () => ({pant:'p1-01', canasta:[], pista:0, ajuste:false, n2:6+Math.floor(Math.random()*5), cont2:[], sel2:[], int2:0,
  mazo:0, sel3:[], grupo:[], num:0, fase5:0, ok5:false, hecho:false, visto:{}});
const J1 = {s:null, turno:0, timers:[], audio:null, mudo:false, ultimo:null, musica:null};
function j1Cargar(){
  let s=null; try{ s=JSON.parse(localStorage.getItem(J1_CLAVE)||'null'); }catch(e){}
  s = s && J1_ORDEN.includes(s.pant) ? {...J1_NUEVO(), ...s} : J1_NUEVO();
  // Reingreso según la guía: A3 a mitad del Mazo 1 vuelve a P3-01; A5 no conserva la jugada.
  if(s.pant==='p3-02' && s.mazo===0){ s.pant='p3-01'; s.sel3=[]; }
  if(s.pant==='p5-01'){ s.grupo=[]; s.num=0; s.fase5=0; s.ok5=false; }
  if(s.pant==='p1-01' || s.pant==='p4-01') s.visto={};
  return s;
}
const j1Guardar = () => { try{ localStorage.setItem(J1_CLAVE, JSON.stringify(J1.s)); }catch(e){} };

/* ---------- Arte: generado o reemplazo vectorial ---------- */
const J1_T = 'stroke="#4a2c1a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
function j1PichonSVG(e='neutro'){
  const ojos = e==='feliz' ? `<path d="M37 40q5-5 10 0M53 40q5-5 10 0" fill="none" ${J1_T}/>`
    : e==='triste' ? `<circle cx="42" cy="42" r="5" fill="#2b1607"/><circle cx="58" cy="42" r="5" fill="#2b1607"/><circle cx="43.5" cy="40.5" r="1.6" fill="#fff"/><circle cx="59.5" cy="40.5" r="1.6" fill="#fff"/><path d="M35 34l9 3M65 34l-9 3" ${J1_T} fill="none"/><path d="M39 49q-2 5 1 7q3-2 1-7z" fill="#8fc4e8" stroke="#4a6f8a" stroke-width="1.5"/>`
    : e==='duda' ? `<circle cx="42" cy="42" r="5.5" fill="#2b1607"/><circle cx="58" cy="43" r="4" fill="#2b1607"/><circle cx="43.6" cy="40.4" r="1.8" fill="#fff"/><path d="M36 33q6-4 11 0M54 37h9" ${J1_T} fill="none"/>`
    : `<circle cx="42" cy="42" r="5.5" fill="#2b1607"/><circle cx="58" cy="42" r="5.5" fill="#2b1607"/><circle cx="43.8" cy="40.2" r="2" fill="#fff"/><circle cx="59.8" cy="40.2" r="2" fill="#fff"/>`;
  const pico = e==='feliz' ? `<path d="M43 50q7-4 14 0l-7 7z" fill="#f3e3c3" ${J1_T}/><path d="M45 55q5 6 10 0" fill="#c8312d" ${J1_T}/>`
    : e==='triste' ? `<path d="M44 50q6-3 12 0l-6 10z" fill="#f3e3c3" ${J1_T}/>`
    : `<path d="M43 49q7-4 14 0l-7 9z" fill="#f3e3c3" ${J1_T}/><path d="M46 55l4 4 4-4" fill="#6b5446" ${J1_T}/>`;
  const alas = e==='feliz' ? `<path d="M22 60q-10-14-2-22q6 8 8 18z" fill="#e7b3ad" ${J1_T}/><path d="M78 60q10-14 2-22q-6 8-8 18z" fill="#e7b3ad" ${J1_T}/><path d="M18 40q2-4 6-2M82 40q-2-4-6-2" stroke="#c8312d" stroke-width="3" fill="none"/>`
    : e==='duda' ? `<path d="M24 66q-6-8-2-14q6 4 8 12z" fill="#e7b3ad" ${J1_T}/><path d="M74 58q10-20 0-30q-6 8-6 22z" fill="#e7b3ad" ${J1_T}/>`
    : `<path d="M24 68q-7-8-3-16q7 4 9 13z" fill="#e7b3ad" ${J1_T}/><path d="M76 68q7-8 3-16q-7 4-9 13z" fill="#e7b3ad" ${J1_T}/>`;
  return `<svg viewBox="0 0 100 100" class="j1-svg" aria-hidden="true"><ellipse cx="50" cy="94" rx="20" ry="3" fill="#00000014"/>
    <path d="M42 92l-3 4M42 92l1 4M58 92l-1 4M58 92l3 4" stroke="#d98b8b" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="50" cy="70" rx="27" ry="23" fill="#ead2cd" ${J1_T}/><ellipse cx="50" cy="74" rx="15" ry="13" fill="#f6e6e2"/>
    ${alas}<circle cx="50" cy="42" r="21" fill="#efdbd6" ${J1_T}/>
    <path d="M44 22q2-9 6-12q1 7 0 12M50 21q4-8 9-9q-2 6-5 10" fill="#c8312d" ${J1_T}/>${ojos}${pico}
    <circle cx="35" cy="50" r="3.5" fill="#f2b8a8"/><circle cx="65" cy="50" r="3.5" fill="#f2b8a8"/></svg>`;
}
const J1_SVG = {
  'fruto-pindo':`<svg viewBox="0 0 60 60" class="j1-svg" aria-hidden="true"><path d="M30 12q2-7 8-9" fill="none" stroke="#6b4a2a" stroke-width="3" stroke-linecap="round"/><circle cx="30" cy="34" r="20" fill="#f08a24" ${J1_T}/><path d="M23 15q7-4 14 0l-3 4h-8z" fill="#8a5a34" ${J1_T}/><ellipse cx="22" cy="27" rx="5" ry="7" fill="#ffd08a" transform="rotate(25 22 27)"/></svg>`,
  inga:`<svg viewBox="0 0 80 40" class="j1-svg" aria-hidden="true"><path d="M6 22q30-24 68-10q-4 16-30 18q-24 1-38-8z" fill="#8fb55a" ${J1_T}/><path d="M14 22q24-10 54-10" fill="none" stroke="#5f8a3a" stroke-width="2.5"/><circle cx="24" cy="24" r="3" fill="#cfe3a8"/><circle cx="38" cy="22" r="3" fill="#cfe3a8"/><circle cx="52" cy="20" r="3" fill="#cfe3a8"/><path d="M74 12q4-5 3-9" stroke="#6b4a2a" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  arbusto:`<svg viewBox="0 0 160 120" class="j1-svg" aria-hidden="true"><path d="M14 108q-14-30 12-44q-2-30 30-36q16-24 44-12q28-8 38 20q28 8 18 40q8 22-10 32z" fill="#6e8b3d" ${J1_T}/><path d="M40 60q10-10 22-4M86 40q12-6 22 4M98 80q12-6 20 2M30 90q10-6 20 0" fill="none" stroke="#4f7f3a" stroke-width="3" stroke-linecap="round"/><circle cx="62" cy="76" r="5" fill="#f6d27a" ${J1_T}/><circle cx="118" cy="56" r="5" fill="#f6d27a" ${J1_T}/></svg>`,
  tronco:`<svg viewBox="0 0 200 90" class="j1-svg" aria-hidden="true"><rect x="10" y="22" width="170" height="54" rx="27" fill="#9c6435" ${J1_T}/><ellipse cx="170" cy="49" rx="20" ry="27" fill="#c8915a" ${J1_T}/><ellipse cx="170" cy="49" rx="11" ry="16" fill="#3a2414"/><path d="M30 36h50M60 60h60M40 50h30" stroke="#6b4a2a" stroke-width="3" stroke-linecap="round"/><path d="M60 22q4-12 12-10q2 8-6 10z" fill="#e36a5a" ${J1_T}/><path d="M90 76q6-14 18-6" fill="#a9be7b" ${J1_T}/></svg>`,
  paja:`<svg viewBox="0 0 80 140" class="j1-svg" aria-hidden="true">${[[40,2],[24,14],[56,10],[14,34],[66,30],[32,6],[50,18]].map(([x,y],i)=>`<path d="M40 136Q${(x+40)/2} ${(y+136)/2} ${x} ${y}" fill="none" stroke="${i%2?'#b5884a':'#c8b26a'}" stroke-width="5" stroke-linecap="round"/>`).join('')}<path d="M24 136h32" stroke="#4a2c1a" stroke-width="3" stroke-linecap="round"/></svg>`,
  hojarasca:`<svg viewBox="0 0 200 80" class="j1-svg" aria-hidden="true"><path d="M8 72q20-30 60-26q-20 26-60 26z" fill="#a9be7b" ${J1_T}/><path d="M50 74q30-44 80-30q-30 34-80 30z" fill="#6e8b3d" ${J1_T}/><path d="M110 74q30-36 80-22q-34 28-80 22z" fill="#c8b26a" ${J1_T}/><path d="M86 60q12-24 34-30q-6 24-34 30z" fill="#4f7f3a" ${J1_T}/><circle cx="150" cy="54" r="7" fill="#c8312d" ${J1_T}/></svg>`,
  irupe:`<svg viewBox="0 0 200 80" class="j1-svg" aria-hidden="true"><ellipse cx="60" cy="52" rx="54" ry="16" fill="#a3262a" ${J1_T}/><ellipse cx="60" cy="47" rx="50" ry="12" fill="#6e8b3d"/><ellipse cx="148" cy="58" rx="44" ry="13" fill="#a3262a" ${J1_T}/><ellipse cx="148" cy="54" rx="40" ry="9" fill="#a9be7b"/><path d="M104 46q-6-18 6-24q6 10 0 24z" fill="#fff" ${J1_T}/><path d="M104 46q10-16 20-12q-6 12-20 12z" fill="#f2b8a8" ${J1_T}/></svg>`,
  'hoja-saber':`<svg viewBox="0 0 120 150" class="j1-svg" aria-hidden="true"><path d="M60 140V128M60 128Q4 110 10 60Q20 14 60 6Q100 14 110 60Q116 110 60 128z" fill="#f5eedc" ${J1_T}/><path d="M60 122Q16 106 20 62Q28 22 60 14Q92 22 100 62Q104 106 60 122z" fill="none" stroke="#6e8b3d" stroke-width="3" stroke-dasharray="2 6"/></svg>`,
  mapa:`<svg viewBox="0 0 140 110" class="j1-svg" aria-hidden="true"><path d="M8 14l30-6 12 8 26-10 20 8 30-4-6 20 8 22-8 18 6 26-34 6-20-8-24 8-20-6-18 4 4-24-8-20 8-22z" fill="#f2e2bc" ${J1_T}/><ellipse cx="48" cy="56" rx="24" ry="14" fill="#7fa9b5" ${J1_T}/><path d="M74 60q16-20 36-14" fill="none" stroke="#c8312d" stroke-width="4" stroke-dasharray="6 6" stroke-linecap="round"/><path d="M108 40l8 8M116 40l-8 8" stroke="#c8312d" stroke-width="4" stroke-linecap="round"/><path d="M96 82v-14M96 70q-8-4-12 2M96 70q8-4 12 2M96 70q-2-8 4-10" fill="none" stroke="#4f7f3a" stroke-width="3" stroke-linecap="round"/></svg>`,
  bolsito:`<svg viewBox="0 0 120 110" class="j1-svg" aria-hidden="true"><path d="M20 30Q60-30 100 30" fill="none" stroke="#5c7a3a" stroke-width="6"/><rect x="14" y="34" width="92" height="66" rx="14" fill="#7a9a4a" ${J1_T}/><path d="M14 40q46 26 92 0v-6H14z" fill="#5c7a3a" ${J1_T}/><circle cx="60" cy="56" r="6" fill="#c8b26a" ${J1_T}/></svg>`,
  papel:`<svg viewBox="0 0 40 30" class="j1-svg" aria-hidden="true"><path d="M4 6l30-3 3 22-30 3z" fill="#f5eedc" ${J1_T}/><path d="M10 12h18M11 18h14" stroke="#9c7a57" stroke-width="2"/></svg>`,
};
function j1Arte(n, alt=''){
  if(J1_TIENE(n)) return `<img src="${J1_DIR}${n}.webp" alt="${alt}" draggable="false">`;
  if(n.startsWith('pichon')) return j1PichonSVG(n.split('-')[1]||'neutro');
  if(n==='nido') return `<img src="${J1_DIR}nido.webp" alt="" draggable="false">`;
  if(n==='canasta') return `<img src="arte/objetos/cesta.webp" alt="" draggable="false">`;
  return J1_SVG[n] || '';
}
const j1Pich = e => j1Arte(e==='neutro'?'pichon':'pichon-'+e);
const j1KapiSrc = p => p==='triste' ? (J1_TIENE('kapi-triste')?J1_DIR+'kapi-triste.webp':'arte/kapi/piensa.webp') : `arte/kapi/${p}.webp`;
const j1TataSrc = p => p==='vuela' ? 'arte/bienvenida/tataendy-vuelo-v2.webp'
  : p==='papel' ? (J1_TIENE('tatarendy-papel')?J1_DIR+'tatarendy-papel.webp':'arte/bienvenida/tataendy-vuelo-v2.webp')
  : p==='piensa' && J1_TIENE('tatarendy-piensa') ? J1_DIR+'tatarendy-piensa.webp' : 'arte/cuerpo/guacamayo.webp';
const j1Pos = (x,y,w,extra='') => `style="--x:${x};--y:${y};--w:${w};${extra}"`;
const j1Kapi = (pose,x,y,w=15) => `<div class="j1-el j1-pj j1-kapi" id="j1-kapi" data-pose="${pose}" ${j1Pos(x,y,w)}><img src="${j1KapiSrc(pose)}" alt="Kapi, el carpincho" draggable="false"></div>`;
const j1Tata = (pose,x,y,w=11,cls='') => `<div class="j1-el j1-pj j1-tata ${pose==='vuela'||pose==='papel'?'vuela':''} ${cls}" id="j1-tata" data-pose="${pose}" ${j1Pos(x,y,w)}><img src="${j1TataSrc(pose)}" alt="Tatarendy, el guacamayo rojo" draggable="false">${pose==='papel'&&!J1_TIENE('tatarendy-papel')?`<span class="j1-papel">${J1_SVG.papel}</span>`:''}</div>`;
function j1Pose(quien, pose){
  const el=document.getElementById('j1-'+quien); if(!el) return;
  el.dataset.pose=pose; el.querySelector('img').src = quien==='kapi' ? j1KapiSrc(pose) : j1TataSrc(pose);
  el.classList.toggle('vuela', quien==='tata' && (pose==='vuela'||pose==='papel'));
  const papel=el.querySelector('.j1-papel'); if(papel) papel.remove();
  if(quien==='tata' && pose==='papel' && !J1_TIENE('tatarendy-papel')) el.insertAdjacentHTML('beforeend',`<span class="j1-papel">${J1_SVG.papel}</span>`);
  el.classList.remove('salta'); void el.offsetWidth; if(['celebra','festeja'].includes(pose)) el.classList.add('salta');
}
const j1Mover = (id,x,y,w) => { const el=document.getElementById(id); if(!el) return; el.style.setProperty('--x',x); el.style.setProperty('--y',y); if(w) el.style.setProperty('--w',w); };

/* ---------- Sonido ---------- */
function j1Son(tipo){
  if(J1.mudo) return;
  try{
    const c = J1.ctx || (J1.ctx = new (window.AudioContext||window.webkitAudioContext)());
    if(c.state==='suspended') c.resume();
    const t=c.currentTime;
    const tono=(f,d,del=0,type='sine',v=.16)=>{ const o=c.createOscillator(), g=c.createGain(); o.type=type; o.frequency.setValueAtTime(f,t+del);
      g.gain.setValueAtTime(0,t+del); g.gain.linearRampToValueAtTime(v,t+del+.012); g.gain.exponentialRampToValueAtTime(.001,t+del+d);
      o.connect(g).connect(c.destination); o.start(t+del); o.stop(t+del+d+.05); return o; };
    const ruido=(d,del=0,f=900,v=.12)=>{ const b=c.createBuffer(1,c.sampleRate*d,c.sampleRate), x=b.getChannelData(0); for(let i=0;i<x.length;i++) x[i]=(Math.random()*2-1)*(1-i/x.length);
      const s=c.createBufferSource(), fl=c.createBiquadFilter(), g=c.createGain(); fl.type='bandpass'; fl.frequency.value=f; g.gain.value=v; s.buffer=b; s.connect(fl).connect(g).connect(c.destination); s.start(t+del); };
    if(tipo==='pop'){ const o=tono(500,.2,0,'sine',.2); o.frequency.exponentialRampToValueAtTime(1050,t+.14); }
    else if(tipo==='sel') tono(880,.13,0,'triangle',.14);
    else if(tipo==='desel'){ const o=tono(560,.16,0,'triangle',.12); o.frequency.exponentialRampToValueAtTime(300,t+.15); }
    else if(tipo==='logro') [784,988,1175,1568].forEach((f,i)=>tono(f,.4,i*.1,'sine',.12));
    else if(tipo==='suave') tono(392,.25,0,'sine',.08);
    else if(tipo==='hoja') ruido(.25,0,2400,.1);
    else if(tipo==='aleteo') [0,.16,.32].forEach(d=>ruido(.12,d,700,.22));
    else if(tipo==='cuenta') tono(660,.12,0,'triangle',.12);
  }catch(e){}
}
function j1Ambiente(){
  if(J1.musica || J1.mudo) return;
  const pista = J1_TIENE('audio/musica') ? J1_DIR+'audio/musica.mp3' : null;
  if(!pista) return;
  const a=new Audio(pista); a.loop=true; a.volume=.12; J1.musica=a; a.play().catch(()=>{ J1.musica=null; });
}

/* ---------- Voz y secuencias ---------- */
function j1Hablar(linea, fin){
  const turno=J1.turno, clave=J1_VOZ[linea.q]+'|'+linea.t;
  let listo=false; const terminar=()=>{ if(listo||turno!==J1.turno) return; listo=true; fin(); };
  const porTiempo=()=>j1Tiempo(terminar, 700+linea.t.length*55);
  if(J1.mudo) return porTiempo();
  if(J1.musica) J1.musica.volume=.05;
  const src = typeof AUDIOS_VOZ!=='undefined' && AUDIOS_VOZ[clave];
  if(src){
    // reproductor único del sitio (js/sonido.js): ya desbloqueado por el primer toque, también en iOS; la voz se baja entera antes de sonar
    const a=REPRO.el; J1.audio=a;
    cargarAudioVoz(src).then(s=>{ if(turno!==J1.turno) return;
      a.onended=()=>{ a.onended=a.onerror=null; j1Tiempo(terminar,300); }; a.onerror=()=>{ a.onended=a.onerror=null; sintetizar(); };
      a.src=s||src; const p=a.play(); if(p && p.catch) p.catch(e=>{ if(e && e.name==='AbortError') return; a.onended=a.onerror=null; sintetizar(); }); });
    return;
  }
  sintetizar();
  function sintetizar(){
    if(turno!==J1.turno) return;
    if(!('speechSynthesis' in window)) return porTiempo();
    try{
      speechSynthesis.cancel();
      const u=new SpeechSynthesisUtterance(linea.t), voces=speechSynthesis.getVoices().filter(v=>/^es/i.test(v.lang));
      const v=voces.find(v=>/es-AR/i.test(v.lang))||voces.find(v=>/es-(MX|US|419)/i.test(v.lang))||voces[0];
      if(v){u.voice=v;u.lang=v.lang;} else u.lang='es-AR';
      u.rate=.95; u.pitch = linea.q==='tata'?1.35 : linea.q==='kapi'?1.1 : .95;
      const guardia=j1Tiempo(terminar, 2500+linea.t.length*90);
      u.onend=()=>{ clearTimeout(guardia); j1Tiempo(terminar,250); };
      u.onerror=()=>{ clearTimeout(guardia); porTiempo(); };
      speechSynthesis.speak(u);
    }catch(e){ porTiempo(); }
  }
}
/* Reproduce líneas en orden. Cada línea puede cambiar poses o ejecutar una acción al empezar. */
function j1Decir(lineas, fin, {repetible=true}={}){
  const turno=++J1.turno; j1CortarAudio();
  const lista=lineas.map(l=>typeof l==='string'?{...J1G[l]}:l);
  if(repetible) J1.ultimo=lineas;
  let i=0;
  const sig=()=>{
    if(turno!==J1.turno) return;
    if(i>=lista.length){ j1Globo(null); if(J1.musica) J1.musica.volume=.12; if(fin) fin(); return; }
    const l=lista[i++];
    if(l.kapi) j1Pose('kapi',l.kapi); if(l.tata) j1Pose('tata',l.tata); if(l.fx) l.fx();
    if(!l.t){ j1Tiempo(sig, l.ms||500); return; }
    j1Globo(l.sinGlobo?null:l); j1Hablar(l, sig);
  };
  sig();
}
function j1Globo(l){
  const g=document.getElementById('j1-globo'); if(!g) return;
  document.querySelectorAll('.j1-pj.habla').forEach(e=>e.classList.remove('habla'));
  if(!l){ g.hidden=true; return; }
  const txt=esc(l.texto||l.t);
  g.className='j1-globo j1-globo-'+l.q;
  g.innerHTML = l.q==='narr' ? `<span class="j1-narr-ico" aria-hidden="true">${ico('parlante')}</span><p>${txt}</p>` : `<b>${J1_NOMBRE[l.q]}</b><p>${txt}</p>`;
  g.hidden=false; g.style.left=''; g.style.top=''; g.style.bottom='';
  const pj=document.getElementById('j1-'+l.q);
  if(l.q!=='narr' && pj){
    pj.classList.add('habla');
    const esc_=document.getElementById('j1-esc').getBoundingClientRect(), r=pj.getBoundingClientRect();
    const cx=(r.left+r.width/2-esc_.left)/esc_.width*100;
    const medio=g.offsetWidth/esc_.width*50+1;
    g.style.left=Math.max(medio,Math.min(100-medio,cx))+'%';
    g.style.bottom=Math.min(80,(esc_.bottom-r.top)/esc_.height*100+1)+'%';
    g.classList.add('anclado');
    g.style.setProperty('--cola', (cx-parseFloat(g.style.left))*esc_.width/100+'px');
  }
}
const j1Tiempo = (fn,ms) => { const id=setTimeout(fn,ms); J1.timers.push(id); return id; };
function j1CortarAudio(){
  if(J1.audio){ J1.audio.onended=null; J1.audio.onerror=null; J1.audio.pause(); J1.audio=null; }
  try{ window.speechSynthesis && speechSynthesis.cancel(); }catch(e){}
}
function j1Limpiar(){ J1.turno++; J1.timers.forEach(clearTimeout); J1.timers=[]; clearTimeout(J1.espera); j1CortarAudio(); }
/* Pistas por inactividad: se reprograma con cada toque en el escenario. */
function j1Espera(ms, fn){ clearTimeout(J1.espera); J1.esperaCfg={ms,fn}; J1.espera=setTimeout(()=>{ J1.esperaCfg=null; fn(); }, ms); }
function j1Toque(){ if(J1.esperaCfg){ const {ms,fn}=J1.esperaCfg; j1Espera(ms,fn); } }

/* ---------- Movimiento ---------- */
const J1_QUIETO = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Un objeto vuela en arco entre dos puntos del escenario (coordenadas en %). */
function j1Volar(html, [x1,y1], [x2,y2], w, ms=650){
  return new Promise(ok=>{
    const capa=document.getElementById('j1-esc'); if(!capa) return ok();
    const el=document.createElement('div'); el.className='j1-el j1-vuelo'; el.innerHTML=html;
    el.style.cssText=`--x:${x1-w/2};--y:${y1-w};--w:${w}`; capa.appendChild(el);
    if(J1_QUIETO() || !el.animate){ el.remove(); return ok(); }
    const alto=Math.min(y1,y2)-14;
    const a=el.animate([{left:(x1-w/2)+'%',top:(y1-w)+'%',transform:'scale(.6)'},{left:((x1+x2)/2-w/2)+'%',top:alto+'%',transform:'scale(1.15) rotate(-12deg)',offset:.5},{left:(x2-w/2)+'%',top:(y2-w)+'%',transform:'scale(1)'}],{duration:ms,easing:'cubic-bezier(.3,.6,.4,1)'});
    a.onfinish=()=>{ el.remove(); ok(); };
  });
}
function j1Clase(el, c, ms=700){ if(!el) return; el.classList.remove(c); void el.offsetWidth; el.classList.add(c); if(ms) j1Tiempo(()=>el.classList.remove(c), ms); }
const j1Acciones = html => { const a=document.getElementById('j1-acc'); if(a) a.innerHTML=html; };
const j1Btn = (accion, texto, icono='flecha', extra='', sec=false) => `<button class="j1-btn ${sec?'sec':''}" data-j="${accion}" ${extra}>${icono?ico(icono):''}<span>${texto}</span></button>`;
const j1Consigna = (clave) => `<div class="j1-consigna" id="j1-consigna"><button class="j1-oir" data-j="oir-consigna" data-c="${clave}" aria-label="Escuchar la consigna">${ico('parlante')}</button><p>${esc(J1G[clave].t)}</p></div>`;

/* ---------- Actividad 1 · Juntando frutos ---------- */
const J1_ZONAS = [
  {id:'arbusto', arte:'arbusto', x:26, y:57, w:13, cx:32.5, cy:66, f:2},
  {id:'irupe', arte:'irupe', x:44, y:47.5, w:13, cx:50.5, cy:52, f:1},
  {id:'arbusto2', arte:'arbusto', x:58, y:58, w:12, cx:64, cy:66, f:2, giro:true},
  {id:'paja', arte:'paja', x:87, y:46, w:8, cx:91, cy:60, f:1},
  {id:'hojarasca', arte:'hojarasca', x:22, y:80, w:15, cx:29.5, cy:86, f:2},
  {id:'tronco', arte:'tronco', x:73, y:76, w:22, cx:84, cy:86, f:2},
];
const j1Tomados = id => J1.s.canasta.filter(f=>f.startsWith(id+'-')).length;
const j1Quedan = z => z.f - j1Tomados(z.id);
const J1_CANASTA = {x:42.5, y:66, w:15};
const j1Ranura = i => [44.6+(i%5)*2.7, 68.5-Math.floor(i/5)*3.4];
function j1Globo7(){
  return `<div class="j1-el j1-pensamiento" id="j1-pensamiento" ${j1Pos(31,15,30)}><span class="j1-burbuja b1"></span><span class="j1-burbuja b2"></span>
    <div class="j1-nido-globo"><div class="j1-pichones-globo">${Array.from({length:J1_PICH_A1},(_,i)=>`<span class="j1-pich-g" data-i="${i}">${j1Pich('neutro')}<i class="j1-come"></i></span>`).join('')}</div>${j1Arte('nido')}</div></div>`;
}
function j1PintarCanasta(){
  const c=document.getElementById('j1-frutos-canasta'); if(!c) return;
  c.innerHTML=J1.s.canasta.map((f,i)=>{ const [x,y]=j1Ranura(i); return `<button class="j1-el j1-fruto-c ${J1.s.ajuste==='eliminar'?'quitable':''}" data-j="quitar" data-f="${f}" aria-label="Quitar un fruto de la canasta" ${j1Pos(x-1.4,y-2.6,2.8)}>${j1Arte('fruto-pindo')}</button>`; }).join('');
}
function j1MarcarZonas(){
  J1_ZONAS.forEach(z=>{ const el=document.querySelector(`[data-zona="${z.id}"]`); if(el) el.classList.toggle('pista', J1.s.pista===z.id); });
}
function j1ReiniciarPichonesGlobo(){
  document.querySelectorAll('.j1-pich-g').forEach(p=>{ p.innerHTML=j1Pich('neutro')+'<i class="j1-come"></i>'; p.className='j1-pich-g'; });
}
function j1EsperaA1(){
  // MDDI: «Pista verbal (tras 20 segundos sin hallazgos)»; la pista visual la acompaña.
  j1Espera(20000, ()=>{
    const z=J1_ZONAS.find(z=>z.id==='tronco' && j1Quedan(z)>0) || J1_ZONAS.find(z=>j1Quedan(z)>0); if(!z) return;
    J1.s.pista=z.id; j1MarcarZonas();
    if(z.id==='tronco') j1Decir([{...J1G.a1_pista, kapi:'senala'}], ()=>{ j1Pose('kapi','reposo'); j1EsperaA1(); }, {repetible:false});
    else j1EsperaA1();
  });
}
async function j1ListoA1(){
  const s=J1.s, n=s.canasta.length; clearTimeout(J1.espera); J1.esperaCfg=null; J1.turno++; j1CortarAudio(); j1Globo(null);
  j1Acciones(''); s.ajuste=false; s.pista=0; j1MarcarZonas(); j1ReiniciarPichonesGlobo();
  const turno=J1.turno, pich=[...document.querySelectorAll('.j1-pich-g')], frutos=[...document.querySelectorAll('.j1-fruto-c')];
  // Correspondencia uno a uno: cada fruto de la canasta se ilumina y un pichón recibe el suyo.
  for(let i=0;i<Math.min(n,J1_PICH_A1);i++){
    await new Promise(r=>j1Tiempo(r,380)); if(turno!==J1.turno) return;
    if(frutos[i]) frutos[i].classList.add('contado');
    pich[i].innerHTML=j1Pich('feliz')+`<i class="j1-come si">${j1Arte('fruto-pindo')}</i>`; pich[i].classList.add('comio'); j1Son('pop');
  }
  await new Promise(r=>j1Tiempo(r,450)); if(turno!==J1.turno) return;
  if(n===J1_PICH_A1){
    j1Son('logro'); document.getElementById('j1-pensamiento').classList.add('fiesta');
    j1Decir([{...J1G.a1_ok1,kapi:'celebra'},{...J1G.a1_ok2,tata:'posada'},J1G.a1_ok3], ()=>j1Ir('p2-01'));
    return;
  }
  if(n<J1_PICH_A1){ pich.slice(n).forEach(p=>{ p.innerHTML=j1Pich('triste')+'<i class="j1-come"></i>'; p.classList.add('sin'); }); }
  else { const p=pich[J1_PICH_A1-1]; p.innerHTML=j1Pich('duda')+p.querySelector('.j1-come').outerHTML; frutos.slice(J1_PICH_A1).forEach(f=>f.classList.add('sobra')); }
  s.ajuste='elegir'; j1Guardar();
  j1Decir([{...(n<J1_PICH_A1?J1G.a1_faltan:J1G.a1_sobran), kapi:'piensa'}], ()=>{ j1Pose('kapi','reposo'); j1BotonesA1(); });
}
function j1BotonesA1(){
  const s=J1.s;
  j1Acciones(s.ajuste==='elegir' ? j1Btn('recolectar','Recolectar','buscar','',true)+j1Btn('eliminar','Eliminar','cerrar','',true)+j1Btn('listo','¡Listo!','tilde')
    : j1Btn('listo','¡Listo!','tilde'));
}
async function j1TocarZona(id){
  const s=J1.s, z=J1_ZONAS.find(z=>z.id===id), el=document.querySelector(`[data-zona="${id}"]`);
  j1Clase(el,'sacude',600); j1Son('hoja');
  if(s.ajuste==='elegir'){ s.ajuste=false; j1BotonesA1(); }
  if(s.pista===id){ s.pista=0; j1MarcarZonas(); }
  if(!z || j1Quedan(z)<=0 || s.canasta.length>=10) return;   // sin fruto: no pasa nada visible
  let k=0; while(s.canasta.includes(id+'-'+k)) k++;
  const destino=j1Ranura(s.canasta.length);
  s.canasta.push(id+'-'+k); j1Guardar(); j1ReiniciarPichonesGlobo();
  j1Son('pop');
  await j1Volar(j1Arte('fruto-pindo'), [z.cx,z.cy], [destino[0],destino[1]+1.4], 3.4);
  j1PintarCanasta(); j1EsperaA1();
}
async function j1QuitarFruto(f){
  const s=J1.s, z=J1_ZONAS.find(z=>f.startsWith(z.id+'-')), i=s.canasta.indexOf(f); if(i<0) return;
  const desde=j1Ranura(i); s.canasta.splice(i,1); j1Guardar(); j1ReiniciarPichonesGlobo(); j1PintarCanasta(); j1Son('desel');
  if(s.ajuste==='elegir'){ s.ajuste='eliminar'; j1BotonesA1(); }
  if(z) await j1Volar(j1Arte('fruto-pindo'), [desde[0],desde[1]+1.4], [z.cx,z.cy], 3.2, 550);
}

/* ---------- Actividad 2 · Vuelo a la palmera ---------- */
const J1_NIDOS = [[53,12],[72,6],[59,34],[78,30]];
function j1Reparto(n){ const r=[0,0,0,0]; for(let i=0;i<n;i++) r[i%4]++; return r; }
function j1Arbol(estado='neutro', tocable=true){
  const n=J1.s.n2, rep=j1Reparto(n); let k=0;
  return `<div class="j1-el j1-arbol" ${j1Pos(50,1,42)}><img src="arte/objetos/arbol.webp" alt="" draggable="false"></div>`+
    J1_NIDOS.map(([x,y],ni)=>`<div class="j1-el j1-nido" ${j1Pos(x,y,16.5)}><div class="j1-nido-pich">${Array.from({length:rep[ni]},()=>{ const i=k++;
      const contado=J1.s.cont2.indexOf(i);
      return tocable ? `<button class="j1-pich2 ${contado>=0?'contado':''}" data-j="contar" data-i="${i}" aria-label="Pichón">${j1Pich(estado)}${contado>=0?`<b>${contado+1}</b>`:''}</button>` : `<span class="j1-pich2">${j1Pich(estado)}</span>`; }).join('')}</div>${j1Arte('nido')}</div>`).join('');
}
function j1Contar(i){
  const s=J1.s, b=document.querySelector(`.j1-pich2[data-i="${i}"]`); if(!b || s.cont2.includes(i)) { j1Clase(b,'salta',500); return; }
  s.cont2.push(i); j1Guardar();
  b.classList.add('contado'); b.insertAdjacentHTML('beforeend',`<b>${s.cont2.length}</b>`); j1Clase(b,'salta',500); j1Son('cuenta');
  const k=s.cont2.length;
  j1Decir([J1G['n'+k]], ()=>{
    if(s.pant==='p2-03' && k===s.n2) j1Decir([J1G['hay'+s.n2]], ()=>j1Acciones(j1Btn('volver-palmera','Volver a la palmera','flecha')), {repetible:false});
  }, {repetible:false});
}
const J1_RAMAS = [[57.5,29],[61,33],[58,37.5],[62,41],[65.5,36.5],[71,30],[74.5,33.5],[71.5,38],[75,41.5],[78,36],[68,43],[64.5,46]];
function j1PintarCesta2(){
  const c=document.getElementById('j1-cesta2'); if(!c) return;
  c.innerHTML=J1.s.sel2.map((f,i)=>`<span class="j1-el j1-fruto-c" ${j1Pos(42.4+(i%6)*2.6, 72-Math.floor(i/6)*3.2, 2.6)}>${j1Arte('fruto-pindo')}</span>`).join('');
}
function j1ElegirFruto2(i){
  const s=J1.s, b=document.querySelector(`[data-j="fruto2"][data-i="${i}"]`);
  if(s.sel2.includes(i)){ s.sel2=s.sel2.filter(x=>x!==i); j1Son('desel'); } else { s.sel2.push(i); j1Son('sel'); }
  b.classList.toggle('elegido', s.sel2.includes(i)); b.setAttribute('aria-pressed', s.sel2.includes(i));
  j1Guardar(); j1PintarCesta2(); j1Clase(b,'salta',400);
  const r=document.querySelector('[data-j="recoger"]'); if(r) r.disabled=!s.sel2.length;
}
function j1Recoger(){
  const s=J1.s, n=s.sel2.length; J1.esperaCfg=null; clearTimeout(J1.espera); j1Acciones('');
  if(n===s.n2){
    j1Son('logro'); s.int2++; j1Guardar();
    j1Ir('p2-ok'); return;
  }
  s.int2++; j1Guardar();
  j1Decir([{...(n>s.n2?J1G.a2_sobran:J1G.a2_faltan), kapi:'piensa'}], ()=>{ j1Pose('kapi','reposo'); j1Tiempo(()=>j1Ir('p2-03'),600); });
}

/* ---------- Actividad 3 · Mensajes ---------- */
const j1Puntos = (filas) => `<svg viewBox="0 0 ${Math.max(...filas)*30} ${filas.length*30}" class="j1-puntos" aria-hidden="true">${filas.map((n,f)=>Array.from({length:n},(_,c)=>`<circle cx="${15+c*30+(Math.max(...filas)-n)*15}" cy="${15+f*30}" r="10" fill="#2b2a26"/>`).join('')).join('')}</svg>`;
const j1Dado6 = `<svg viewBox="0 0 80 110" class="j1-puntos dado" aria-hidden="true"><rect x="3" y="3" width="74" height="104" rx="14" fill="#fff" stroke="#4a2c1a" stroke-width="3"/>${[[22,22],[58,22],[22,55],[58,55],[22,88],[58,88]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="10" fill="#2b2a26"/>`).join('')}</svg>`;
const J1_MAZOS = [
  {n:6, ok:[0,2,3], tarjetas:[
    ()=>`<span class="j1-fila">${Array.from({length:6},()=>`<i>${j1Arte('fruto-pindo')}</i>`).join('')}</span>`,
    ()=>`<span class="j1-serie">1 2 3<br>4 5 6</span>`,
    ()=>`<span class="j1-numeral">6</span>`,
    ()=>j1Dado6]},
  {n:7, ok:[1,2,3], espejo:0, tarjetas:[
    ()=>`<span class="j1-numeral espejo">7</span>`,
    ()=>`<span class="j1-numeral">7</span>`,
    ()=>`<span class="j1-filas-inga">${[2,3,2].map(k=>`<span>${Array.from({length:k},()=>`<i>${j1Arte('inga')}</i>`).join('')}</span>`).join('')}</span>`,
    ()=>j1Puntos([3,3,1])]},
];
function j1Mazo(){
  const m=J1_MAZOS[J1.s.mazo];
  return `<div class="j1-el j1-tarjetas" id="j1-tarjetas" ${j1Pos(36,15,46)}>${m.tarjetas.map((f,i)=>`<button class="j1-tarjeta ${J1.s.sel3.includes(i)?'elegida':''}" data-j="tarjeta" data-i="${i}" aria-pressed="${J1.s.sel3.includes(i)}" aria-label="Mensaje ${i+1}"><span class="j1-tilde" aria-hidden="true">${ico('tilde')}</span>${f()}</button>`).join('')}</div>`;
}
function j1Tarjeta(i){
  const s=J1.s, b=document.querySelector(`[data-j="tarjeta"][data-i="${i}"]`);
  J1.toques=(J1.toques||0)+1; clearTimeout(J1.toquesT); J1.toquesT=setTimeout(()=>J1.toques=0,2500);
  if(J1.toques>=4){ J1.toques=0; j1Clase(document.getElementById('j1-kapi'),'duda',1200); }
  if(s.sel3.includes(i)){ s.sel3=s.sel3.filter(x=>x!==i); j1Son('desel'); } else { s.sel3.push(i); j1Son('sel'); }
  b.classList.toggle('elegida', s.sel3.includes(i)); b.setAttribute('aria-pressed', s.sel3.includes(i)); b.classList.remove('titila','brilla');
  j1Guardar(); const e=document.querySelector('[data-j="enviar3"]'); if(e) e.disabled=!s.sel3.length;
}
function j1Enviar3(){
  const s=J1.s, m=J1_MAZOS[s.mazo], sel=[...s.sel3].sort(), env=document.querySelector('[data-j="enviar3"]');
  if(env) env.disabled=true;
  const bien = sel.length===3 && m.ok.every(x=>sel.includes(x));
  const reactivar=()=>{ j1Pose('kapi','reposo'); const e=document.querySelector('[data-j="enviar3"]'); if(e) e.disabled=!s.sel3.length; j1Espera3(); };
  if(bien){
    j1Son('logro'); document.querySelectorAll('.j1-tarjeta.elegida').forEach(t=>t.classList.add('brilla'));
    j1Mover('j1-tata',-14,10); j1Pose('tata','vuela');
    j1Decir([{fx:()=>{ j1Son('aleteo'); j1Mover('j1-tata',38,2); }, ms:900}, {...J1G.a3_ok}, {fx:()=>j1Mover('j1-tata',112,6), ms:900}], ()=>{
      if(s.mazo===0){ s.mazo=1; s.sel3=[]; j1Guardar(); const t=document.getElementById('j1-tarjetas'); t.outerHTML=j1Mazo(); j1Decir([J1G.a3_mazo2, J1G.a3_consigna], ()=>{ j1Acciones(j1Btn('enviar3','Enviar','flecha','disabled')); j1Espera3(); }); j1Acciones(j1Btn('enviar3','Enviar','flecha','disabled')); }
      else { s.visto['a3']=1; j1Ir('p4-01'); }
    });
    return;
  }
  if(m.espejo!==undefined && sel.includes(m.espejo)){
    j1Clase(document.querySelector(`[data-j="tarjeta"][data-i="${m.espejo}"]`),'titila',2400);
    j1Decir([{...J1G.a3_espejo,kapi:'piensa'}], reactivar); return;
  }
  if(sel.some(x=>!m.ok.includes(x))){ j1Decir([{...J1G.a3_mal,kapi:'piensa'}], reactivar); return; }
  j1Decir([{...J1G.a3_incompleta,kapi:'senala'}], reactivar);
}
function j1Espera3(){
  j1Espera(25000, ()=>{ j1Clase(document.querySelector('#j1-consigna .j1-oir'),'brilla',3000); j1Clase(document.getElementById('j1-kapi'),'saluda',1500); j1Decir([J1G.a3_espera], j1Espera3, {repetible:false}); });
}

/* ---------- Actividad 5 · La gran misión ---------- */
const J1_DISPERSOS = [[24,57],[33,62],[42,56.5],[51,61.5],[60,56],[29,68],[39,69],[48,67.5],[19,63],[57,67]];
const j1Hueco = k => [72+(k%5)*4.3, 60.5+Math.floor(k/5)*6.6];
function j1Pichones5(){
  return J1_DISPERSOS.map(([x,y],i)=>{ const k=J1.s.grupo.indexOf(i); const [px,py]=k>=0?j1Hueco(k):[x,y];
    return `<button class="j1-el j1-pich5 ${k>=0?'en-nido':''}" data-j="pich5" data-i="${i}" aria-pressed="${k>=0}" aria-label="Pichón ${i+1}" ${j1Pos(px,py,k>=0?4.6:5.6)}>${j1Pich('neutro')}</button>`; }).join('');
}
function j1Reacomodar5(){
  J1_DISPERSOS.forEach(([x,y],i)=>{ const b=document.querySelector(`[data-j="pich5"][data-i="${i}"]`); if(!b) return; const k=J1.s.grupo.indexOf(i);
    const [px,py]=k>=0?j1Hueco(k):[x,y]; b.style.setProperty('--x',px); b.style.setProperty('--y',py); b.style.setProperty('--w',k>=0?4.6:5.6);
    b.classList.toggle('en-nido',k>=0); b.setAttribute('aria-pressed',k>=0); });
}
function j1Pich5(i){
  const s=J1.s; if(s.fase5!==0) return;
  const b=document.querySelector(`[data-j="pich5"][data-i="${i}"]`);
  s.grupo = s.grupo.includes(i) ? s.grupo.filter(x=>x!==i) : [...s.grupo,i];
  j1Clase(b,'revolotea',650); j1Son(s.grupo.includes(i)?'sel':'desel'); j1Reacomodar5();
  const c=document.querySelector('[data-j="continuar5"]'); if(c) c.disabled=!s.grupo.length;
}
function j1Serie(){ return `<div class="j1-el j1-serie10" id="j1-serie10" ${j1Pos(18,86,64)}>${Array.from({length:10},(_,i)=>`<button class="j1-num ${J1.s.num===i+1?'elegido':''}" data-j="num" data-i="${i+1}" aria-pressed="${J1.s.num===i+1}">${i+1}</button>`).join('')}</div>`; }
function j1Num(n){
  const s=J1.s; if(s.ok5) return; s.num=n; j1Son('sel');
  document.querySelectorAll('.j1-num').forEach(b=>{ const on=+b.dataset.i===n; b.classList.toggle('elegido',on); b.setAttribute('aria-pressed',on); });
  const e=document.querySelector('[data-j="enviar5"]'); if(e) e.disabled=false;
}
async function j1ContarNido(){
  const s=J1.s, turno=J1.turno;
  document.querySelectorAll('.j1-num').forEach(b=>b.classList.remove('cuenta'));
  for(let k=0;k<s.grupo.length;k++){
    if(turno!==J1.turno) return;
    const b=document.querySelector(`[data-j="pich5"][data-i="${s.grupo[k]}"]`); j1Clase(b,'revolotea',650);
    const nb=document.querySelector(`.j1-num[data-i="${k+1}"]`); if(nb) nb.classList.add('cuenta'); j1Son('cuenta');
    await new Promise(r=>j1Decir([J1G['n'+(k+1)]], r, {repetible:false}));
  }
}
async function j1Enviar5(){
  const s=J1.s; if(!s.num) { j1Decir([J1G.a5_incompleto]); return; }
  j1Acciones(''); J1.esperaCfg=null; clearTimeout(J1.espera);
  document.querySelectorAll('.j1-num,.j1-pich5').forEach(b=>b.disabled=true);
  if(s.num===s.grupo.length){
    await j1ContarNido(); j1Son('logro'); s.ok5=true; j1Guardar();
    j1Decir([{...J1G.a5_ok, kapi:'celebra', texto:'¡Misión cumplida!'}], ()=>j1Acciones(j1Btn('finalizar-mision','Finalizar','estrella')));
  } else {
    await new Promise(r=>j1Decir([{...J1G.a5_mal, kapi:'piensa'}], r));
    await j1ContarNido();
    j1Pose('kapi','reposo'); document.querySelectorAll('.j1-num').forEach(b=>b.disabled=false);
    j1Acciones(j1Btn('enviar5','Enviar','flecha')); j1Espera5();
  }
}
function j1Espera5(){ j1Espera(25000, ()=>{ j1Pose('kapi','piensa'); j1Clase(document.getElementById('j1-kapi'),'duda',1600); }); }

/* ---------- Pantallas ---------- */
const J1P = {
  'p1-01':{act:1, fondo:'fondo-camino', titulo:'Tesoros en el Iberá',
    montar:()=>j1Kapi('reposo',-20,45,15)+j1Tata('vuela',104,-6,13),
    entrar:()=>{
      if(J1.s.visto['p1-01']) j1Acciones(j1Btn('saltar','Saltar relato','',  '',true));
      j1Decir([
        {...J1G.a1_1, fx:()=>{ const k=document.getElementById('j1-kapi'); k.classList.add('camina'); j1Mover('j1-kapi',22,45); j1Tiempo(()=>k.classList.remove('camina'),2600); }},
        {...J1G.a1_2, kapi:'triste'}, {...J1G.a1_3, kapi:'triste'},
        {...J1G.a1_4, fx:()=>{ j1Son('aleteo'); j1Mover('j1-tata',60,24); }},
        {fx:()=>{ j1Mover('j1-tata',41,49,11); }, ms:1300},
        {...J1G.a1_5, tata:'posada'}, {...J1G.a1_6, kapi:'triste'}, {...J1G.a1_7, tata:'piensa'},
        {...J1G.a1_8, tata:'posada'}, {...J1G.a1_9, kapi:'celebra'}, {...J1G.a1_10, kapi:'reposo'},
        {...J1G.a1_11, kapi:'anima'}, {...J1G.a1_12, fx:()=>{ j1Mover('j1-kapi',28,45); j1Mover('j1-tata',46,47); }}],
        ()=>{ J1.s.visto['p1-01']=1; j1Guardar(); j1Acciones(j1Btn('empezar','Empezar','jugar')); });
    }},
  'p1-02':{act:1, fondo:'fondo-palmera', titulo:'Llegada a la palmera',
    montar:()=>j1Kapi('reposo',3,42,15)+j1Tata('posada',17,51,11)+j1Globo7().replace('j1-pensamiento"','j1-pensamiento" hidden'),
    entrar:()=>j1Decir([J1G.a1_13, {...J1G.a1_14, tata:'piensa', fx:()=>{ const g=document.getElementById('j1-pensamiento'); g.hidden=false; j1Clase(g,'aparece',900); }},
      {...J1G.a1_15, kapi:'piensa'}, {...J1G.a1_16, kapi:'reposo', tata:'posada'}], ()=>j1Acciones(j1Btn('continuar','Continuar')))},
  'p1-03':{act:1, fondo:'fondo-palmera', titulo:'Juntando frutos',
    montar:()=>j1Kapi('reposo',3,42,15)+j1Tata('posada',14,51,11)+j1Globo7()+
      J1_ZONAS.map(z=>`<button class="j1-el j1-zona ${z.giro?'giro':''}" data-j="zona" data-zona="${z.id}" aria-label="Buscar frutos aquí" ${j1Pos(z.x,z.y,z.w)}>${j1Arte(z.arte)}</button>`).join('')+
      `<div class="j1-el j1-canasta" ${j1Pos(J1_CANASTA.x,J1_CANASTA.y,J1_CANASTA.w)}>${j1Arte('canasta')}</div><div id="j1-frutos-canasta"></div>`+j1Consigna('a1_consigna'),
    entrar:()=>{ j1PintarCanasta(); j1MarcarZonas(); j1BotonesA1(); j1Decir(['a1_consigna'], j1EsperaA1); }},
  'p2-01':{act:2, fondo:'fondo-camino', titulo:'El árbol de los pichones. Vuelo a la palmera',
    montar:()=>j1Kapi('reposo',4,44,15)+j1Tata('posada',19,52,11)+j1Arbol('neutro'),
    entrar:()=>{ J1.s.cont2=[]; j1Guardar();
      j1Decir([J1G.a2_1, {...J1G.a2_2, tata:'piensa'}, {...J1G.a2_3, kapi:'senala', tata:'posada'}, J1G.a2_4, {...J1G.a2_5, kapi:'senala'}],
        ()=>{ j1Pose('kapi','reposo'); j1Acciones(j1Btn('iniciar','Iniciar el vuelo','jugar')); j1Espera(20000,()=>j1Decir([J1G.a2_5])); }); }},
  'p2-02':{act:2, fondo:'fondo-palmera', titulo:'La palmera: elegí los frutos',
    montar:()=>j1Kapi('reposo',3,42,15)+j1Tata('posada',17,51,11)+
      `<div class="j1-el j1-racimo" ${j1Pos(56,24,10)}>${J1_TIENE('racimo-pindo')?j1Arte('racimo-pindo'):''}</div>`+
      J1_RAMAS.map(([x,y],i)=>`<button class="j1-el j1-fruto2 ${J1.s.sel2.includes(i)?'elegido':''}" data-j="fruto2" data-i="${i}" aria-pressed="${J1.s.sel2.includes(i)}" aria-label="Fruto ${i+1}" ${j1Pos(x-2,y-2,4)}>${j1Arte('fruto-pindo')}<span class="j1-tilde" aria-hidden="true">${ico('tilde')}</span></button>`).join('')+
      `<div class="j1-el j1-canasta" ${j1Pos(41,70,18)}>${j1Arte('canasta')}</div><div id="j1-cesta2"></div>`+j1Consigna('a2_consigna'),
    entrar:()=>{ j1PintarCesta2();
      const espera=()=>j1Espera(30000,()=>j1Decir([{...J1G.a2_espera,kapi:'piensa'}],()=>{ j1Pose('kapi','reposo'); espera(); },{repetible:false}));
      const botones=()=>{ j1Acciones(j1Btn('recoger','Recoger','tilde',J1.s.sel2.length?'':'disabled')); espera(); };
      j1Decir([...(J1.s.int2?[J1G.a2_ahora]:[]), 'a2_consigna'], botones); }},
  'p2-03':{act:2, fondo:'fondo-camino', titulo:'Contemos de nuevo',
    montar:()=>j1Kapi('senala',4,44,15)+j1Tata('posada',19,52,11)+j1Arbol('neutro'),
    entrar:()=>{ J1.s.cont2=[]; j1Guardar(); j1Decir([J1G.a2_contemos], ()=>j1Pose('kapi','reposo')); }},
  'p2-ok':{act:2, fondo:'fondo-camino', titulo:'El árbol de los pichones',
    montar:()=>j1Kapi('reposo',4,44,15)+j1Tata('vuela',104,4,12)+j1Arbol('feliz',false),
    entrar:()=>{
      j1Decir([{...J1G.a2_ok1, fx:()=>{ j1Son('aleteo'); j1Mover('j1-tata',36,20); }}, {...J1G.a2_ok2, fx:()=>j1Clase(document.getElementById('j1-tata'),'salta',900)},
        ...(J1.s.int2>1?[J1G.a2_ok2b]:[]), {...J1G.a2_ok3, kapi:'celebra'}], ()=>j1Acciones(j1Btn('seguir2','Seguir'))); }},
  'p3-01':{act:3, fondo:'fondo-camino', titulo:'Un mensaje para Tatarendy',
    montar:()=>j1Kapi('triste',4,44,15)+j1Arbol('triste',false).replace(/j1-pich2/g,'j1-pich2 llora'),
    entrar:()=>{ J1.s.mazo=0; J1.s.sel3=[]; j1Guardar();
      j1Decir([J1G.a3_1, {...J1G.a3_2, kapi:'anima'}, {...J1G.a3_3, kapi:'reposo'}, {...J1G.a3_4, kapi:'piensa'}], ()=>j1Tiempo(()=>j1Ir('p3-02'),500)); }},
  'p3-02':{act:3, fondo:'fondo-sereno', titulo:'Un mensaje para Tatarendy',
    montar:()=>j1Kapi('reposo',3,44,15)+j1Tata('vuela',-16,10,12)+j1Mazo()+j1Consigna('a3_consigna'),
    entrar:()=>{ j1Acciones(j1Btn('enviar3','Enviar','flecha',J1.s.sel3.length?'':'disabled')); j1Decir(['a3_consigna'], j1Espera3); }},
  'p4-01':{act:4, fondo:'fondo-sereno', titulo:'Recuperamos lo aprendido',
    montar:()=>j1Kapi('reposo',8,44,15)+j1Tata('posada',23,52,11)+`<div class="j1-el j1-hoja h1" ${j1Pos(48,14,15)} hidden>${j1Arte('hoja-saber')}</div><div class="j1-el j1-hoja h2" ${j1Pos(66,14,15)} hidden>${j1Arte('hoja-saber')}</div>`,
    entrar:()=>j1Decir([{...J1G.a4_1, tata:'piensa'}, {...J1G.a4_2, tata:'posada', kapi:'anima', fx:()=>{ j1Son('hoja'); document.querySelectorAll('.j1-hoja').forEach((h,i)=>j1Tiempo(()=>{ h.hidden=false; j1Clase(h,'aparece',900); },i*500)); }}],
      ()=>j1Tiempo(()=>j1Ir('p4-02'),700))},
  'p4-02':{act:4, fondo:'fondo-sereno', titulo:'Contar para saber cuántos hay',
    montar:()=>j1Kapi('senala',3,44,14)+`<div class="j1-el j1-panel" ${j1Pos(24,4,62)}><h2>Contar para saber cuántos hay</h2><div class="j1-panel-imgs">
      <figure class="j1-luz"><div class="j1-mini-canasta">${Array.from({length:7},()=>`<i>${j1Arte('fruto-pindo')}</i>`).join('')}${j1Arte('canasta')}</div></figure>
      <figure class="j1-luz"><img src="arte/bienvenida/tataendy-vuelo-v2.webp" alt=""><i class="j1-fruto-pico">${j1Arte('fruto-pindo')}</i></figure></div><p>${esc(J1G.a4_p1.t)}</p></div>`,
    entrar:()=>{ document.querySelectorAll('.j1-luz').forEach((f,i)=>j1Tiempo(()=>j1Clase(f,'brilla',2200),400+i*1600));
      j1Decir([{...J1G.a4_p1, sinGlobo:true}], ()=>j1Acciones(j1Btn('continuar','Continuar'))); }},
  'p4-03':{act:4, fondo:'fondo-sereno', titulo:'Una misma cantidad, distintas formas',
    montar:()=>j1Kapi('senala',3,44,14)+`<div class="j1-el j1-panel" ${j1Pos(24,4,62)}><h2>Una misma cantidad, distintas formas</h2><div class="j1-panel-imgs tres">
      <figure class="j1-luz"><span class="j1-fila dos">${Array.from({length:6},()=>`<i>${j1Arte('fruto-pindo')}</i>`).join('')}</span></figure>
      <figure class="j1-luz"><span class="j1-numeral">6</span></figure><figure class="j1-luz">${j1Dado6}</figure></div><p>${esc(J1G.a4_p2.t)}</p></div>`,
    entrar:()=>{ document.querySelectorAll('.j1-luz').forEach((f,i)=>j1Tiempo(()=>{ j1Clase(f,'brilla',1800); j1Son('cuenta'); },500+i*1700));
      j1Decir([{...J1G.a4_p2, sinGlobo:true}], ()=>j1Acciones(j1Btn('continuar','Continuar'))); }},
  'p4-04':{act:4, fondo:'fondo-sereno', titulo:'Guardamos lo aprendido',
    montar:()=>j1Kapi('reposo',8,44,15)+j1Tata('posada',23,52,11)+`<div class="j1-el j1-bolsito" id="j1-bolsito" ${j1Pos(30,64,9)}>${j1Arte('bolsito')}</div>`+
      `<div class="j1-el j1-hoja h1" ${j1Pos(48,14,15)}>${j1Arte('hoja-saber')}</div><div class="j1-el j1-hoja h2" ${j1Pos(66,14,15)}>${j1Arte('hoja-saber')}</div>`,
    entrar:()=>j1Decir([{...J1G.a4_3}, {...J1G.a4_4, fx:()=>{ document.querySelectorAll('.j1-hoja').forEach((h,i)=>j1Tiempo(()=>{ j1Son('hoja'); h.style.setProperty('--x',31); h.style.setProperty('--y',62); h.style.setProperty('--w',4); h.classList.add('guardada'); },i*700)); j1Tiempo(()=>j1Clase(document.getElementById('j1-bolsito'),'salta',700),1500); }},
      {...J1G.a4_5, kapi:'celebra'}], ()=>j1Acciones(j1Btn('seguir4','Seguir')))},
  'p5-01':{act:5, fondo:'fondo-camino', titulo:'¡La gran misión de Tatarendy!',
    montar:()=>j1Kapi('reposo',1,34,12)+j1Tata('posada',11,46,8.5)+`<div class="j1-el j1-nido5" ${j1Pos(69,56,26)}>${j1Arte('nido')}</div>`+j1Pichones5()+`<div id="j1-zona-serie"></div><div id="j1-zona-consigna"></div>`,
    entrar:()=>{ const s=J1.s;
      const fase1=()=>{ document.getElementById('j1-zona-consigna').innerHTML=j1Consigna('a5_c1'); j1Acciones(j1Btn('continuar5','Continuar','flecha',s.grupo.length?'':'disabled')); j1Decir(['a5_c1'], j1Espera5); };
      if(s.fase5===1) return j1Fase2();
      j1Decir([{...J1G.a5_1, kapi:'anima'}, {...J1G.a5_2, kapi:'reposo', tata:'posada'}], fase1); }},
  'p5-02':{act:5, fondo:'fondo-atardecer', titulo:'El primer pedacito de mapa',
    montar:()=>j1Kapi('reposo',22,44,15)+j1Tata('papel',104,-4,13)+`<div class="j1-el j1-bolsito" id="j1-bolsito" ${j1Pos(36,70,7)}>${j1Arte('bolsito')}</div><div class="j1-el j1-mapa" id="j1-mapa" ${j1Pos(56,30,9)} hidden>${j1Arte('mapa')}</div>
      <div class="j1-el j1-bolsito-abierto" id="j1-abierto" ${j1Pos(34,14,34)} hidden><div>${j1Arte('mapa')}${j1Arte('hoja-saber')}${j1Arte('hoja-saber')}</div></div>`,
    entrar:()=>j1Decir([
      {...J1G.a5_f5, fx:()=>{ j1Son('aleteo'); j1Mover('j1-tata',52,26); }}, {...J1G.a5_f6, kapi:'celebra'}, {...J1G.a5_f7, kapi:'piensa'},
      {...J1G.a5_f8, fx:()=>{ j1Mover('j1-tata',46,46,11); j1Pose('tata','posada'); const m=document.getElementById('j1-mapa'); m.hidden=false; j1Clase(m,'aparece',900); }},
      {...J1G.a5_f9, kapi:'celebra', fx:()=>{ j1Mover('j1-mapa',37,71,4); j1Tiempo(()=>{ document.getElementById('j1-mapa').hidden=true; const a=document.getElementById('j1-abierto'); a.hidden=false; j1Clase(a,'aparece',900); j1Son('logro');
        j1Tiempo(()=>{ a.classList.add('cierra'); j1Tiempo(()=>{ a.hidden=true; j1Clase(document.getElementById('j1-bolsito'),'salta',700); },700); },4200); },900); }}],
      ()=>j1Acciones(j1Btn('finalizar','Finalizar','estrella')))},
};
function j1Fase2(){
  const s=J1.s; s.fase5=1; j1Guardar();
  document.getElementById('j1-zona-consigna').innerHTML=j1Consigna('a5_c2');
  document.getElementById('j1-zona-serie').innerHTML=j1Serie();
  j1Acciones(j1Btn('enviar5','Enviar','flecha',s.num?'':'disabled'));
  j1Decir(['a5_c2'], j1Espera5);
}

/* ---------- Vista, ciclo y eventos ---------- */
function vJuego1g01(){
  const m=typeof MDDI_MODULES!=='undefined' && MDDI_MODULES.find(x=>x.id==='1g-01');
  return `<div class="j1" id="j1"><header class="j1-barra">
    <a class="j1-ico" href="${volverAventuras()}" aria-label="${volverAventurasTexto()}">${ico('mapa')}</a>
    <button class="j1-ico" data-j="atras" aria-label="Volver al paso anterior">${ico('volver')}</button>
    <div class="j1-titulo"><small>${esc(m?m.title:'Tesoros en el Iberá')}</small><b id="j1-titulo"></b></div>
    <div class="j1-huellas" id="j1-huellas" aria-label="Actividades de la aventura">${[1,2,3,4,5].map(i=>`<i data-a="${i}">${ico('huella')}</i>`).join('')}</div>
    <button class="j1-ico" data-j="ayuda" aria-label="Pedir una pista">${ico('duda')}</button>
    <button class="j1-ico grande" data-j="repetir" aria-label="Repetir la voz">${ico('parlante')}</button>
    <button class="j1-ico" data-j="mudo" aria-label="Silenciar la voz" aria-pressed="false"><svg class="ico" viewBox="0 0 64 64" aria-hidden="true"><path d="M10 24h10l14-11v38L20 40H10z" fill="currentColor"/><path d="M44 24l14 16M58 24L44 40" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg></button>
  </header><main class="j1-marco" id="main" tabindex="-1"><div class="j1-esc" id="j1-esc"></div><p class="j1-girar">Girá la tablet o el celular para jugar con la pantalla acostada.</p></main></div>`;
}
function j1Iniciar(){
  if(typeof detenerVoz==='function') detenerVoz();
  J1.s=j1Cargar(); j1Ambiente();
  const raiz=document.getElementById('j1'); if(!raiz) return;
  raiz.onclick=j1Evento; raiz.onpointerdown=j1Toque;
  const salir=()=>{ if(!document.getElementById('j1')){ j1Limpiar(); if(J1.musica){J1.musica.pause();J1.musica=null;} window.removeEventListener('hashchange',salir); } };
  window.addEventListener('hashchange',salir);
  j1Render();
}
function j1Ir(p){ J1.s.pant=p; if(p==='p1-03') J1.s.pista=0; j1Guardar(); j1Render(); }
function j1Render(){
  j1Limpiar();
  const s=J1.s, P=J1P[s.pant], esc_=document.getElementById('j1-esc'); if(!esc_) return;
  if(s.hecho) return j1Final();
  esc_.innerHTML=`<img class="j1-fondo" src="${J1_DIR}${P.fondo}.webp" alt="" draggable="false">${P.montar(s)}<div class="j1-globo" id="j1-globo" hidden></div><div class="j1-acciones" id="j1-acc"></div>`;
  esc_.className='j1-esc pant-'+s.pant;
  document.getElementById('j1-titulo').textContent=P.titulo;
  document.querySelectorAll('#j1-huellas i').forEach(i=>{ const a=+i.dataset.a; i.className=a<P.act?'ok':a===P.act?'on':''; });
  P.entrar(s);
}
function j1MarcarHecho(){ state.done['mddi-1g-01']=true; state.nuevoHallazgo=true; if(typeof guardar==='function') guardar(); }
/* Reingreso a una aventura terminada: P5-02 de MDDI cierra con «¡Finalizamos la misión!». */
function j1Final(){
  j1MarcarHecho();
  const e=document.getElementById('j1-esc');
  e.className='j1-esc pant-final';
  e.innerHTML=`<img class="j1-fondo" src="${J1_DIR}fondo-atardecer.webp" alt="">${j1Kapi('celebra',20,44,15)}${j1Tata('posada',35,51,11)}
    <div class="j1-el j1-panel final" ${j1Pos(52,10,40)}><span class="j1-sello">${j1Arte('mapa')}</span><h2>¡Finalizamos la misión!</h2>
    <a class="j1-btn" href="#/descubrir/1/mddi/1g-02">${ico('flecha')}<span>Siguiente aventura</span></a>
    <button class="j1-btn sec" data-j="reiniciar">${ico('volver')}<span>Jugar de nuevo</span></button></div><div class="j1-globo" id="j1-globo" hidden></div><div class="j1-acciones" id="j1-acc"></div>`;
  document.getElementById('j1-titulo').textContent='El primer pedacito de mapa';
  document.querySelectorAll('#j1-huellas i').forEach(i=>i.className='ok');
}
function j1Evento(e){
  const b=e.target.closest('[data-j]'); if(!b || b.disabled) return;
  const s=J1.s, a=b.dataset.j, i=+b.dataset.i;
  if(a==='mudo'){ J1.mudo=!J1.mudo; b.setAttribute('aria-pressed',J1.mudo); b.classList.toggle('on',J1.mudo); if(J1.mudo){ j1CortarAudio(); if(J1.musica){J1.musica.pause();J1.musica=null;} } else j1Ambiente(); return; }
  if(a==='repetir'){ if(J1.ultimo){ const fin=J1.ultimoFin; j1Decir(J1.ultimo.filter(l=>typeof l==='string'||!l.fx).map(l=>typeof l==='string'?l:{...l,fx:null}), null); } return; }
  if(a==='oir-consigna'){ j1Decir([b.dataset.c], null, {repetible:false}); return; }
  if(a==='ayuda'){ j1Ayuda(); return; }
  if(a==='atras'){ const k=J1_ORDEN.indexOf(s.pant); if(k>0){ s.hecho=false; j1Ir(J1_ORDEN[k-1]); } return; }
  if(a==='saltar'){ J1.s.visto[s.pant]=1; j1Ir(s.pant==='p1-01'?'p1-02':s.pant); return; }
  if(a==='empezar') return j1Ir('p1-02');
  if(a==='continuar'){ const sig={'p1-02':'p1-03','p4-02':'p4-03','p4-03':'p4-04'}[s.pant]; if(sig) j1Ir(sig); return; }
  if(a==='zona') return j1TocarZona(b.dataset.zona);
  if(a==='quitar') return j1QuitarFruto(b.dataset.f);
  if(a==='listo') return j1ListoA1();
  if(a==='recolectar'){ s.ajuste=false; j1BotonesA1(); j1EsperaA1(); return; }
  if(a==='eliminar'){ s.ajuste='eliminar'; j1PintarCanasta(); j1BotonesA1(); return; }
  if(a==='contar') return j1Contar(i);
  if(a==='iniciar'){ j1Acciones(''); j1Pose('tata','vuela'); j1Son('aleteo'); j1Mover('j1-tata',112,-10); j1Tiempo(()=>j1Ir('p2-02'),1300); return; }
  if(a==='fruto2') return j1ElegirFruto2(i);
  if(a==='recoger') return j1Recoger();
  if(a==='al-arbol') return j1Ir('p2-03');
  if(a==='volver-palmera') return j1Ir('p2-02');
  if(a==='seguir2'){ j1Acciones(''); j1Decir([J1G.a2_ok4, {...J1G.a2_ok5, kapi:'senala'}], ()=>j1Ir('p3-01')); return; }
  if(a==='tarjeta') return j1Tarjeta(i);
  if(a==='enviar3') return j1Enviar3();
  if(a==='seguir4') return j1Ir('p5-01');
  if(a==='pich5') return j1Pich5(i);
  if(a==='continuar5'){ if(!s.grupo.length) return j1Decir([J1G.a5_incompleto]); j1Fase2(); return; }
  if(a==='volver5'){ s.fase5=0; s.num=0; s.ok5=false; j1Guardar(); j1Render(); return; }
  if(a==='num') return j1Num(i);
  if(a==='enviar5') return j1Enviar5();
  if(a==='finalizar-mision') return j1Ir('p5-02');
  if(a==='finalizar'){ s.hecho=true; j1Guardar(); j1Limpiar(); j1MarcarHecho(); location.hash='#/descubrir/1/mddi/1g-02'; return; }
  if(a==='reiniciar'){ J1.s=J1_NUEVO(); j1Guardar(); j1Render(); return; }
}
function j1Ayuda(){
  const s=J1.s, p=s.pant;
  if(p==='p1-03'){ const z=J1_ZONAS.find(z=>z.id==='tronco'&&j1Quedan(z)>0)||J1_ZONAS.find(z=>j1Quedan(z)>0); if(z){ s.pista=z.id; j1MarcarZonas(); }
    return j1Decir([z&&z.id==='tronco'?{...J1G.a1_pista,kapi:'senala'}:J1G.a1_consigna], ()=>j1Pose('kapi','reposo'), {repetible:false}); }
  if(p==='p2-01'||p==='p2-03'){ document.querySelectorAll('.j1-pich2:not(.contado)').forEach(b=>j1Clase(b,'salta',600)); return j1Decir([J1G.a2_5],null,{repetible:false}); }
  if(p==='p2-02') return j1Decir([{...J1G.a2_espera,kapi:'piensa'}], ()=>j1Pose('kapi','reposo'), {repetible:false});
  if(p==='p3-02') return j1Decir([J1G.a3_espera], null, {repetible:false});
  if(p==='p5-01') return j1Decir([s.fase5?J1G.a5_mal:J1G.a5_c1], null, {repetible:false});
  if(J1.ultimo) j1Decir(J1.ultimo.map(l=>typeof l==='string'?l:{...l,fx:null}), null, {repetible:false});
}
