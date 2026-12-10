I.reintentar=`<path ${S} d="M50 30a18 18 0 10-5 14"/><path fill="currentColor" d="M52 14v20H32z"/>`;
I.pista=`<path ${S} d="M32 8a15 15 0 00-9 27c2 2 3 4 3 7h12c0-3 1-5 3-7a15 15 0 00-9-27z"/><path ${S} d="M26 52h12M28 58h8"/>`;
I.mostrar=`<circle ${S} cx="28" cy="28" r="16"/><path ${S} d="M40 40l16 16"/>`;
I.solo=`<circle ${S} cx="32" cy="20" r="10"/><path ${S} d="M12 56q0-20 20-20t20 20"/>`;
I.respirar=`<path ${S} d="M8 22h30a8 8 0 100-8M8 34h40a8 8 0 110 8M8 46h22"/>`;
I.estirar=`<path ${S} d="M32 58V8M16 24l16-16 16 16"/>`;
I.quieto=`<path ${S} d="M22 10v44M42 10v44"/>`;
I.campana=`<path fill="currentColor" d="M32 8c-10 0-17 8-17 18v10l-6 10h46l-6-10V26c0-10-7-18-17-18z"/><path fill="currentColor" d="M24 52a8 8 0 0016 0z"/>`;
/* Habitar lo digital · Aprender con autonomía · Para hacer juntos
   Tres juegos con Kapi y Tatarendy (dinámicas del borrador del equipo). */
const HJ = {juego:null, fase:0, nivel:0, cola:[], actual:null, hablando:'kapi', pose:'senala', flag:{}};
const HJ_NOM = {kapi:'Kapi', guacamayo:'Tatarendy'};
const hjPj = (q,pose,cls='') => q==='kapi'
  ? `<figure class="hj-pj kapi ${cls}" data-hablapj="kapi"><img src="arte/kapi/${pose}.webp" alt="" draggable="false"></figure>`
  : `<figure class="hj-pj tata ${cls}" data-hablapj="guacamayo"><img src="arte/cuerpo/guacamayo.webp" alt="" draggable="false"></figure>`;
const HJ_GUIA = {
  escalera:{hace:'Tocá un escalón para que Kapi use esa ayuda.', adulto:'Miren juntos y preguntale: «¿Qué escalón elegirías?». Si se traba, dale una pista, pero que toque él o ella.'},
  senal:{hace:'Elegí qué hace Kapi: seguir solo o tocar la campanita.', adulto:'Quedate cerca, sin ayudar de más. Cuando termine, inventen juntos su propia señal secreta.'},
  truco:{hace:'Elegí tu carita y después un truco para calmarte.', adulto:'Contale cómo te sentís vos cuando algo no te sale. Después hacé el truco junto con el niño o la niña, así lo imita.'}
};
const HJ_CIERRE = {
  escalera:'Dibujar juntos la escalera de ayudas en un papel y pegarla cerca del dispositivo. Cuando el niño o la niña se trabe, la persona adulta pregunta: «¿En qué escalón estás?».',
  senal:'Inventan su propia señal secreta, un gesto o un sonido, que quiere decir «necesito una pista», y la practican. La persona adulta dice: «Estoy cerca si me necesitás».',
  truco:'Practicar juntos los tres trucos. El niño o la niña elige su favorito para usar cuando algo le cuesta, y la persona adulta también elige el suyo.'
};
/* Kapi nunca está triste ni enojado: ante cualquier carita, invita a probar un truco y volver a intentar. */
const HJ_INVITA = 'Eso que sentís está bien. ¿Probamos un truco y lo intentamos de nuevo?';
const HJ_CARAS = {
  enojado:{n:'Enojado',svg:'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#f6c453" stroke="#3b2a22" stroke-width="3"/><path d="M16 20l14 6M48 20l-14 6" stroke="#3b2a22" stroke-width="4" stroke-linecap="round"/><circle cx="23" cy="31" r="3" fill="#3b2a22"/><circle cx="41" cy="31" r="3" fill="#3b2a22"/><path d="M22 46c6-6 14-6 20 0" fill="none" stroke="#3b2a22" stroke-width="4" stroke-linecap="round"/></svg>',
    l:HJ_INVITA},
  triste:{n:'Triste',svg:'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#9ccfe0" stroke="#3b2a22" stroke-width="3"/><path d="M17 26l12-3M47 26l-12-3" stroke="#3b2a22" stroke-width="3.5" stroke-linecap="round"/><circle cx="23" cy="32" r="3" fill="#3b2a22"/><circle cx="41" cy="32" r="3" fill="#3b2a22"/><path d="M22 46c6-6 14-6 20 0" fill="none" stroke="#3b2a22" stroke-width="4" stroke-linecap="round"/><path d="M45 38c3 4 3 7 0 9-3-2-3-5 0-9z" fill="#4aa3c7"/></svg>',
    l:HJ_INVITA},
  nervioso:{n:'Nervioso',svg:'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#c9e3a5" stroke="#3b2a22" stroke-width="3"/><path d="M16 22l12-2M48 22l-12-2" stroke="#3b2a22" stroke-width="3.5" stroke-linecap="round"/><circle cx="23" cy="31" r="4.5" fill="#fff" stroke="#3b2a22" stroke-width="2"/><circle cx="41" cy="31" r="4.5" fill="#fff" stroke="#3b2a22" stroke-width="2"/><circle cx="24" cy="32" r="1.8" fill="#3b2a22"/><circle cx="42" cy="32" r="1.8" fill="#3b2a22"/><path d="M21 46q3.500-4 7 0t7 0 7 0" fill="none" stroke="#3b2a22" stroke-width="3.5" stroke-linecap="round"/></svg>',
    l:HJ_INVITA}
};
/* tanda 2 · R25: cada truco muestra al animal haciéndolo (se elige sin leer, C9), apoyado en su manchita de arena */
const HJ_TRUCO_IMG = {carpincho:'truco-kapi', yabiru:'truco-yabiru', yacare:'truco-yacare'};
const trucoImg = id => `<picture class="hj-truco-ico"><source type="image/avif" srcset="arte/habitar/${HJ_TRUCO_IMG[id]}.avif"><img src="arte/habitar/${HJ_TRUCO_IMG[id]}.webp" alt="" width="160" height="160" draggable="false"></picture>`;
const HJ_TRUCOS = [
  {id:'carpincho',ic:'respirar',n:'Respirar como el carpincho en el agua',l:'Inflo la barriga como un globo… y suelto despacito. Otra vez. ¡Ya estoy mejor!',anim:'respira',c:'Inflá la barriga como un globo… y soltá despacito.'},
  {id:'yabiru',ic:'estirar',n:'Estirarse alto como la jabirú',l:'Me estiro bien alto… y bajo despacio. ¡Qué bien se siente!',anim:'estira',c:'Estirate bien alto… y bajá despacio.'},
  {id:'yacare',ic:'quieto',n:'Quedarse quieto como el yacaré',l:'Me quedo quietito y cuento hasta cinco: uno, dos, tres, cuatro, cinco.',anim:'quieto',c:'Quedate quietito y contá hasta cinco.'}
];
function hjIniciar(juego, hablar=false){
  Object.assign(HJ,{juego,fase:0,nivel:0,cola:[],actual:null,pose:'senala',flag:{}});
  if(juego==='escalera') hjDecir([['kapi','¡Quiero ese fruto, pero está muy alto! Cada escalón es una ayuda. ¿Me ayudás a subir?']],'senala',hablar);
  if(juego==='senal') hjDecir([['kapi','Hoy quiero hacerlo yo solo. Tatarendy está cerca. Si la necesito, toco la campanita.']],'senala',hablar);
  if(juego==='truco') hjDecir([['kapi','¡Uy, no me sale! A mí me pasa a veces. ¿Y a vos? ¿Cómo te sentís cuando algo no te sale? Elegí tu carita.']],'uy',hablar);   // tanda 1 · R06: «¡uy!»
}
/* Cola de líneas: [quién, texto]. Cada una se dice en un globo; "Seguir" pasa a la siguiente. */
function hjDecir(lineas, pose, hablar=true, luego){
  HJ.cola=lineas.slice(); HJ.pose=pose||HJ.pose; HJ.luego=luego||null; hjSiguiente(hablar);
}
function hjSiguiente(hablar=true){
  const l=HJ.cola.shift(); if(!l) return;
  HJ.actual=l; HJ.hablando=l[0]; HAB.voz=l[1]; HAB.pj=l[0];
  hjPintar();
  if(hablar) speak(l[1],{personaje:l[0]});
  hablaPor(l[0],l[1]);
}
function hjOcupado(){ return HJ.cola.length>0; }
function hjFin(){ return HJ.fase==='fin'; }
function hjGlobo(){
  const q=HJ.actual?HJ.actual[0]:'kapi', t=HJ.actual?HJ.actual[1]:'';
  return `<div class="hab-globo hj-globo ${q==='guacamayo'?'der':''}"><span class="chip dato">${HJ_NOM[q]}</span><p>${t}</p><div class="fila"><button type="button" class="btn btn-sm" data-act="habRepetir">${ico('parlante')}Escuchar otra vez</button>${HJ.cola.length?`<button type="button" class="btn btn-sm btn-zona" data-act="hjSeguir">Seguir ${ico('flecha')}</button>`:''}</div></div>`;
}
function hjCierre(){
  return `<div class="hj-cierre"><span class="chip dato">Cierre fuera de la pantalla</span><p>${HJ_CIERRE[HJ.juego]}</p><div class="fila"><button type="button" class="btn btn-sm" data-act="hjOtra">Jugar otra vez</button><button type="button" class="btn btn-sm" data-act="habLista">Volver a la lista</button></div></div>`;
}
function hjCierreAntes(){
  return `<div class="hj-cierre previo"><span class="chip dato">Después, fuera de la pantalla</span><p>${HJ_CIERRE[HJ.juego]}</p></div>`;
}
function hjPintar(){
  const c=$('#hab-juego'); if(!c) return;
  const j=HJ.juego, ocup=hjOcupado();
  let pista='', cuerpo='', tata=true;
  if(j==='escalera'){
    /* 2/12 · Isaac eligió los íconos v2 (objetos del Iberá): caracol, globo con pluma, luciérnaga, huellas y pata con ala.
       Los rótulos se cortan donde corresponde (sin partir palabras) y el alto de cada escalón sale del CSS (--n). */
    const pasos=[['Esperar<br>un poquito','esperar'],['Preguntar','preguntar'],['Pedir<br>una pista','pista'],['Mostrar<br>una parte','mostrar'],['Hacerlo<br>juntos','juntos']];
    const escIco = id => `<picture><source type="image/avif" srcset="arte/habitar/esc-${id}.avif"><img class="hj-esc-ico" src="arte/habitar/esc-${id}.webp" alt="" draggable="false"></picture>`;
    const us=HJ.flag.usados||[];
    cuerpo=`<div class="hj-arbol"><div class="hj-fruto${HJ.fase==='fin'?' tomado':''}" aria-hidden="true"></div><div class="hj-esc" role="group" aria-label="Escalera de ayudas">
      ${[0,1,2,3,4,5].map(n=>n===0
        ? `<div class="hj-col suelo">${HJ.nivel===0?hjPj('kapi',HJ.pose,'mini'):''}</div>`
        : `<div class="hj-col" style="--n:${n}">${HJ.nivel===n?hjPj('kapi',HJ.pose,'mini'):''}<button type="button" class="hj-esc-b ${us.includes(n)?'on':''}" data-act="hjAcc" data-a="${n}" aria-label="${pasos[n-1][0].replace('<br>',' ')}" ${ocup||HJ.fase==='fin'?'disabled':''}>${escIco(pasos[n-1][1])}<span>${pasos[n-1][0]}</span></button></div>`).join('')}
     </div></div>`;
    pista = '';
  }
  if(j==='senal'){
    const sit=['Kapi ve el camino de camalotes.','Un camalote se mueve y Kapi duda.','Kapi probó varias veces y no encuentra el camino.','Kapi sigue las flores amarillas.'][Math.min(HJ.nivel,3)];
    cuerpo=`<div class="hj-estero"><div class="hj-agua" aria-hidden="true"></div>
      ${[0,1,2,3,4].map(n=>`<div class="hj-camalote ${n===0||n===4?'orilla':''}" style="--n:${n}">${HJ.nivel===n?hjPj('kapi',HJ.pose,'mini'):''}${n===3?'<i class="hj-flores" aria-hidden="true"></i>':''}</div>`).join('')}
      </div>
      ${HJ.fase==='fin'?'':`<p class="hj-sit">${sit}</p><div class="fila hj-acc"><button type="button" class="btn btn-zona" data-act="hjAcc" data-a="solo" ${ocup?'disabled':''}>${ico('solo')}Seguir solo</button><button type="button" class="btn hj-campana" data-act="hjAcc" data-a="campana" ${ocup?'disabled':''}>${ico('campana')}Tocar la campanita</button></div>`}`;
  }
  if(j==='truco'){
    tata=false;
    if(HJ.fase===0) cuerpo=`<div class="hj-caras" role="group" aria-label="Elegir tu carita">${Object.entries(HJ_CARAS).map(([k,x])=>`<button type="button" class="hj-cara" data-act="hjAcc" data-a="${k}" ${ocup?'disabled':''}>${x.svg}<span>${x.n}</span></button>`).join('')}</div>`;
    if(HJ.fase===1) cuerpo=`<p class="hj-sit">Elegí un truco para calmarse.</p><div class="hj-trucos">${HJ_TRUCOS.map(x=>`<button type="button" class="hj-truco" data-act="hjAcc" data-a="${x.id}" ${ocup?'disabled':''}>${trucoImg(x.id)}<span>${x.n}</span></button>`).join('')}</div>`;
    if(HJ.fase===2){ const x=HJ.flag.truco; cuerpo=`<p class="hj-sit">¡Hacelo junto con Kapi! ${x.c}</p><div class="fila hj-acc"><button type="button" class="btn btn-zona" data-act="hjAcc" data-a="listo" ${ocup?'disabled':''}>Ya lo hicimos</button></div>`; }
  }
  const anim = (j==='truco' && HJ.fase===2) ? HJ.flag.truco.anim : '';
  const carita = (j==='truco' && HJ.flag.cara && HJ.fase!=='fin') ? `<div class="hj-carita" aria-live="polite">${HJ_CARAS[HJ.flag.cara].svg}<span>Tu carita: ${HJ_CARAS[HJ.flag.cara].n.toLowerCase()}</span></div>` : '';
  const kapiBig = (j==='escalera'||j==='senal') ? '' : hjPj('kapi',HJ.pose,'grande '+(anim?'a-'+anim:''));
  const tataFig = (tata && j) ? hjPj('guacamayo','', 'chico') : '';
  c.innerHTML=`<div class="hj-fila ${j==='truco'?'solo-kapi':''}">${kapiBig}${hjGlobo()}${tataFig}</div>${carita}${cuerpo}${pista}${HJ.fase==='fin'?hjCierre():''}`;
}
function hjAccion(a){
  if(hjOcupado()) return;
  const j=HJ.juego, K=(t)=>['kapi',t];
  if(j==='escalera'){
    const n=+a, us=HJ.flag.usados||(HJ.flag.usados=[]);
    if(us.includes(n)){ hjDecir([K('Mmm, todavía no llego. ¿Qué otro escalón probamos?')],'dale'); return; }   // tanda 1 · R07: «¡dale, otra vez!»
    us.push(n); HJ.nivel=n;
    const L={1:[K('Espero un poquito y respiro hondo. ¿Lo intentamos de nuevo?')],
             2:[K('¿Qué me pide el árbol? Ah, había que trepar por la rama, no saltar.')],
             3:[['guacamayo','Mirá esa rama baja.'],K('¡Ahí está! Gracias, ahora sigo yo.')],
             4:[['guacamayo','Te muestro el primer tramo. El resto lo hacés vos.'],K('¡Gracias! Ahora subo yo.')],
             5:[K('Tatarendy sostiene la rama y yo trepo. Juntos llegamos. ¡Qué lindo!')]}[n];
    if(us.length===5){ HJ.nivel=5; L.push(K('¡Lo logré! Me costó, pero subí escalón por escalón.'),K('¿Y vos? ¿En qué escalón estás cuando algo te cuesta? Contáselo a la persona que te acompaña.')); HJ.fase='fin'; }
    hjDecir(L, us.length===5?'celebra':n===1?'dale':'anima');   // escalón 1: «¿Lo intentamos de nuevo?»
  }
  if(j==='senal'){
    const n=HJ.nivel, TA=(t)=>['guacamayo',t];
    if(a==='solo'){
      if(n===0){ HJ.nivel=1; hjDecir([K('¡Puedo! Voy saltando de a uno.')],'anima'); }
      else if(n===1){ HJ.nivel=2; hjDecir([K('Me da un poco de miedo, pero voy despacito.')],'piensa'); }
      else if(n===2){ hjDecir([K('Ya probé un montón… ¿será momento de llamar a Tatarendy?')],'piensa'); }
      else { HJ.nivel=4; HJ.fase='fin'; hjDecir([K('¡Llegué! Hice casi todo solo, y pedí ayuda cuando la necesité.'),K('¿Y vos? ¿Cuándo te animás a hacerlo solo y cuándo pedís una pista? Contáselo a la persona que te acompaña.')],'celebra'); }
    } else {
      if(n===2){ HJ.nivel=3; hjDecir([TA('Acá estoy. Mirá las flores amarillas: marcan el camino.'),K('¡Gracias! Ahora sigo yo.')],'senala'); }
      else hjDecir([TA('Te veo bien. ¿Querés probar un poquito más?')],HJ.pose);
    }
    if(HJ.nivel===3 && a==='solo'){ /* tras las flores, el último salto */ }
  }
  if(j==='truco'){
    if(HJ_CARAS[a]){ HJ.fase=1; HJ.flag.cara=a; hjDecir([K(HJ_CARAS[a].l)],'dale'); return; }   // «¿Probamos un truco y lo intentamos de nuevo?»
    const x=HJ_TRUCOS.find(t=>t.id===a);
    if(x){ HJ.fase=2; HJ.flag.truco=x; HJ.flag.cuenta='';
      hjDecir([K(x.l)],'anima');
      return; }
    if(a==='listo'){ clearInterval(HJ.t); HJ.fase='fin'; hjDecir([K('Ahora que estoy tranquilo, pruebo otra vez… ¡Me salió!'),K('¿Y vos? ¿Cuál fue tu truco favorito? Contáselo a la persona que te acompaña.')],'celebra'); }
  }
}
