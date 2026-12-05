'use strict';
/* Piloto infantil 1G-M01. Fuente: mddi-1g-01.md (exportación 24/11/2026).
   El catálogo completo se toma de MDDI_MODULES. */
let MDDI_NINO_ACTUAL = '1g-01';
const MDDI_NINO_CLAVE = 'educaplay-mddi-1g-01';
/* Marcadores vectoriales livianos hasta recibir GRA-06 y GRA-09 de MDDI. */
const MDDI_FRUTO_PINDO='<svg viewBox="0 0 48 48" role="img" aria-label="Fruto de pindó"><path d="M24 6v11" stroke="#597c36" stroke-width="3" fill="none"/><path d="M24 12c-6-5-10-4-12-2 4 1 7 4 12 4" fill="#7ba852"/><circle cx="16" cy="27" r="8" fill="#e9a42b"/><circle cx="30" cy="27" r="8" fill="#f2b842"/><circle cx="23" cy="36" r="8" fill="#d98725"/></svg>';
const MDDI_FRUTO_INGA='<svg viewBox="0 0 48 48" role="img" aria-label="Fruto de ingá"><path d="M7 31Q20 10 41 22Q31 42 7 31Z" fill="#94b45b" stroke="#55793f" stroke-width="2"/><path d="M10 30Q24 24 40 22" fill="none" stroke="#628943" stroke-width="2"/></svg>';
const MDDI_01_RELATO_INICIO=`Mmm… Es una hermosa mañana soleada en los Esteros del Iberá. ¡Ahí está Kapi! Es un carpincho muy curioso. ¿Ven eso? Kapi está preocupado. Está buscando el camino de regreso a su laguna. Kapi pregunta: ¿Y ahora cómo vuelvo a casa? Pero esperen… ¿Qué es eso que se acerca volando? ¡Es Tatarendy! Un guacamayo rojo de hermosos colores. Tatarendy vuela muy alto y, desde el cielo, puede observar todo lo que sucede en los esteros. Tal vez pueda ayudar a Kapi. Tatarendy dice: ¡Hola, Kapi! ¿Qué pasó? ¿Estás buscando algo? Kapi responde: Sí... perdí mi mapa y no sé cómo volver a mi laguna. Tatarendy piensa un momento. Entonces, se le ocurre una idea. Yo puedo ayudarte. Desde el cielo puedo ver una parte del camino. Kapi responde: ¿De verdad? ¡Qué bueno! ¡Gracias, Tatarendy! Tatarendy dice: Pero antes necesito tu ayuda. Mis pichones tienen hambre. ¿Me ayudás a buscar algunos frutos para ellos? Kapi responde: ¡Claro que sí! ¡Vamos a buscarlos juntos! Y así, Kapi y Tatarendy comienzan a recorrer los esteros en busca de frutos… y también de una pista que ayude a Kapi a encontrar el camino a casa. ¿Los ayudamos?`;
const MDDI_01_RELATO_PALMERA=`¡Miren! Tatarendy y Kapi llegaron hasta una palmera de pindó. Tiene frutos muy dulces. Pero… parece que algunos están escondidos entre las hojas, detrás de los troncos y cerca de los arbustos. Tatarendy pregunta: ¿Encontraremos suficientes frutos para que cada uno de mis pichones tenga uno? Kapi responde: Mmm… Tenemos que averiguarlo. ¿Podrán encontrar la cantidad de frutos que necesitan?`;
let MDDI_NINO = {paso:0, fase:0, cantidad:0, seleccion:[], contados:[], hallados:[], modoAjuste:'', pista:0, pichones:7, mazo:0, mensaje:'', terminado:false};
let mddi01AyudaTimer;
try { MDDI_NINO = {...MDDI_NINO, ...JSON.parse(localStorage.getItem(MDDI_NINO_CLAVE)||'{}')}; } catch(e) {}
const guardarMddiNino = () => { try { localStorage.setItem(MDDI_NINO_CLAVE, JSON.stringify(MDDI_NINO)); } catch(e) {} };
const reiniciarPasoMddi = paso => {
  MDDI_NINO.paso=paso; MDDI_NINO.fase=0; MDDI_NINO.cantidad=0;
  MDDI_NINO.seleccion=[]; MDDI_NINO.contados=[]; MDDI_NINO.hallados=[]; MDDI_NINO.modoAjuste=''; MDDI_NINO.pista=0; MDDI_NINO.mazo=0; MDDI_NINO.mensaje='';
  MDDI_NINO.pichones=paso===0?7:paso===1?8:7;
  guardarMddiNino(); renderMddiNino();
};
const mddiFrutos = (n,tipo='pindo') => Array.from({length:n},(_,i)=>`${tipo==='inga'&&(i===2||i===5)?'<br>':''}<span class="mddi-fruto" aria-hidden="true">${tipo==='inga'?MDDI_FRUTO_INGA:MDDI_FRUTO_PINDO}</span>`).join('');
const mddiZonas = () => `<div class="mddi-zonas" aria-label="Buscá frutos entre hojas, tronco y arbustos">${Array.from({length:12},(_,i)=>{
  const nombre=['Hojas','Arbusto','Tronco','Hojas','Pastos','Arbusto','Tronco','Hojas','Pastos','Arbusto','Hojas','Pastos'][i];
  const visto=MDDI_NINO.hallados.includes(i);
  return `<button class="mddi-zona ${visto?'hallado':''} ${MDDI_NINO.pista&&i===2&&!visto?'pista':''}" data-mddi="fruto" data-i="${i}" aria-label="Revisar ${nombre.toLowerCase()} ${i+1}" ${visto?'disabled':''}><span aria-hidden="true">${nombre}</span></button>`;
}).join('')}</div>`;
const mddiCanasta = () => `<div class="mddi-canasta"><b>Canasta · ${MDDI_NINO.hallados.length}</b><div>${MDDI_NINO.hallados.map(i=>`<button class="mddi-fruto-removible" data-mddi="quitar-fruto" data-i="${i}" aria-label="Quitar un fruto de la canasta">${MDDI_FRUTO_PINDO}</button>`).join('')}</div></div>`;
const mddiPichones = (n, interactivo=false, tipo='pichon') => Array.from({length:n},(_,i)=>interactivo
  ? `<button class="mddi-pichon ${(tipo==='contar-pichon'?MDDI_NINO.contados:MDDI_NINO.seleccion).includes(i)?'elegido':''}" data-mddi="${tipo}" data-i="${i}" aria-pressed="${(tipo==='contar-pichon'?MDDI_NINO.contados:MDDI_NINO.seleccion).includes(i)}" aria-label="Pichón ${i+1}">${objeto('pichon')}</button>`
  : `<span class="mddi-pichon" aria-hidden="true">${objeto('pichon')}</span>`).join('');
const mddiBoton = (accion, texto, extra='') => `<button class="btn btn-accion btn-big" data-mddi="${accion}" ${extra}>${texto}</button>`;

/* Frases breves para el niño en el catálogo de Descubrir. MDDI no las trae (su
   descripción es para docentes): están redactadas por el prototipo y marcadas
   «a validar» en LEEME.md. */
const MDDI_FRASE_NINO={
  '1g-01':'Ayudá a Kapi y a Tatarendy a reunir frutos para los pichones.',
  '1g-02':'Seguí las pistas para encontrar el morral y el mapa de Kapi.',
  '1g-03':'Contá peces, ranitas y patitos para cruzar la laguna hasta la botella.',
  '1g-04':'Escuchá un cuento del Iberá y ayudá a mover el nido.',
  '1g-05':'Medí ramas y caminos para seguir las huellas.',
  '2g-01':'Escuchá lo que le pasó a Kapi en la laguna y contalo vos también.',
  '2g-02':'Resolvé cálculos para que Yvytu llegue a la copa del ibapoy.',
  '2g-03':'Adiviná qué animal se esconde entre las pajas coloradas.',
  '2g-04':'Ubicá a los vecinos del timbó y llevales sus frutas.',
  '2g-05':'Escribí palabras del Iberá para armar el mensaje.'
};
function vMddiCatalogo(g){
  const mods=MDDI_MODULES.filter(m=>m.grade===g);
  const nombre=(WORLDS[g]&&WORLDS[g].name)||`Aventuras de ${ordinal(g)} grado`;
  return `${kbar(nombre,'#/descubrir','Mundos')}<main class="mddi-catalogo" id="main" tabindex="-1">
    <header class="mddi-cabecera"><p class="mddi-etiqueta">${ordinal(g)} grado · Aventuras del Iberá</p><h1>Elegí una aventura</h1>
    <p>Elegí una aventura y seguí la historia de Kapi.</p></header>
    <div class="mddi-modulos">${mods.map(m=>{ const jugable=['1g-01','1g-02','1g-03'].includes(m.id), hecho=!!state.done['mddi-'+m.id];
      return `<article class="mddi-modulo ${jugable?'jugable':'pendiente'}"><span class="mddi-numero">${m.number}</span>
        <div><small>${esc(m.area)} · ${m.activities.length} actividades</small><h2>${esc(m.title)}</h2>
        <p>${esc(MDDI_FRASE_NINO[m.id]||m.title)}</p>
        <span class="mddi-estado">${hecho?'✓ Misión completada':jugable?'Piloto jugable':'En diseño · juego en preparación'}</span></div>
        ${jugable?`<a class="btn btn-accion" href="#/descubrir/${g}/mddi/${m.id}">${hecho?'Jugar otra vez':'Jugar'}</a>`:''}</article>`; }).join('')}</div>
    <p class="mddi-nota">Los módulos en diseño ya tienen contenido didáctico. Sus juegos estarán disponibles cuando se desarrollen y validen.</p>
  </main>`;
}

function vMddiNino(id){
  if(!['1g-01','1g-02','1g-03'].includes(id)) return vMddiCatalogo(+(id[0])||1);
  MDDI_NINO_ACTUAL=id;
  const m=MDDI_MODULES.find(x=>x.id===id);
  return `<div class="mddi-juego mddi-juego-${id}"><header class="kbar"><a class="kb-btn" href="${volverAventuras()}" aria-label="${volverAventurasTexto()}">${boton(state.volverA?'volver':'mapa')}<span>${state.volverA?'Guía docente':'Aventuras'}</span></a>
    <div class="grow kb-title">${esc(m.title)}</div><div class="riel" id="mddi-pasos" aria-label="Actividades de esta aventura">${m.activities.map(()=>`<i>${ico('huella')}</i>`).join('')}</div>${controlesVoz()}</header>
    <main class="mddi-escena" id="main" tabindex="-1"><div class="mddi-escena-in" id="mddi-escena-in"></div></main>
    <footer class="mddi-pie"><button class="btn-oir" data-mddi="oir" aria-label="Escuchar la indicación">${ico('parlante')}</button><p id="mddi-narracion" aria-live="polite"></p>
    <button class="btn" data-mddi="ayuda">Pista</button></footer></div>`;
}

function renderMddiNino(){
  clearTimeout(mddi01AyudaTimer);
  if(MDDI_NINO_ACTUAL==='1g-02') return renderMddiNino02();
  if(MDDI_NINO_ACTUAL==='1g-03') return renderMddiNino03();
  const root=document.querySelector('#mddi-escena-in'); if(!root) return;
  const s=MDDI_NINO, p=s.paso, n=s.pichones;
  document.querySelectorAll('#mddi-pasos i').forEach((el,i)=>{el.classList.toggle('ok',i<p);el.classList.toggle('on',i===p);});
  let h='', voz='';
  if(s.terminado){
    h=`<div class="mddi-panel mddi-final"><span class="mddi-sello">✦</span><h1>¡Misión cumplida!</h1><p>Tatarendy le entrega a Kapi el primer fragmento del mapa. Ya sabés reunir y representar cantidades de distintas maneras.</p>
       <div class="mddi-personajes">${kapiPose('celebra')}${companeroVivo('guacamayo','festeja')}</div><div class="mddi-fragmento">Primer fragmento del mapa</div>
       <a class="btn btn-accion btn-big" href="#/descubrir/1/mddi/1g-02">Siguiente aventura</a><a class="btn" href="#/descubrir/1">Volver a las aventuras</a><button class="btn" data-mddi="reiniciar">Jugar de nuevo</button></div>`;
    voz='¡Misión cumplida! Tatarendy le entrega a Kapi el primer fragmento del mapa.';
  } else if(p===0){
    if(s.fase===0){
      h=`<div class="mddi-panel"><p class="mddi-etiqueta">Actividad 1 de 5 · Tesoros en el Iberá</p><h1>Kapi encuentra a Tatarendy</h1>
        <p>Kapi busca los pedazos de un mapa perdido. Tatarendy necesita frutos de pindó para sus pichones. ¿Los ayudamos?</p>
        <div class="mddi-personajes">${kapiPose('reposo')}${companeroVivo('guacamayo','reposo')}</div><div class="mddi-acciones"><button class="btn" data-mddi="narrar">Escuchar cuento</button>${mddiBoton('empezar','Empezar')}</div></div>`;
      voz=MDDI_01_RELATO_INICIO;
    } else if(s.fase===1){
      h=`<div class="mddi-panel"><p class="mddi-etiqueta">Actividad 1 · Llegada a la palmera</p><h1>¡Son siete pichones!</h1>
        <p>Mirá cuántos pichones esperan su fruto. Cada uno necesita uno.</p><div class="mddi-pichones">${mddiPichones(7)}</div><div class="mddi-acciones"><button class="btn" data-mddi="narrar">Escuchar escena</button>${mddiBoton('continuar','Continuar')}</div></div>`;
      voz=MDDI_01_RELATO_PALMERA;
    } else {
      h=`<div class="mddi-panel"><p class="mddi-etiqueta">Actividad 1 · Juntando frutos</p><h1>Un fruto para cada pichón</h1>
        <p>Reuní los frutos necesarios para que cada pichón reciba uno, sin que sobre ni falte ninguno.</p>
        <div class="mddi-pichones">${mddiPichones(7)}</div><div class="mddi-cosecha">${mddiZonas()}${mddiCanasta()}</div>
        <div class="mddi-acciones">${mddiBoton('listo','¡Listo!')}${s.modoAjuste?'<button class="btn" data-mddi="recolectar">Recolectar</button><button class="btn" data-mddi="eliminar">Eliminar</button>':''}</div><p class="mddi-feedback" role="status">${esc(s.mensaje)}</p></div>`;
      voz='Reuní los frutos necesarios para que cada pichón reciba uno, sin que sobre ni falte ninguno.';
    }
  } else if(p===1){
    if(s.fase===0 || s.fase===2){
      h=`<div class="mddi-panel"><p class="mddi-etiqueta">Actividad 2 · Vuelo a la palmera</p><h1>${s.fase===2?'Contemos de nuevo':'Mirá y recordá'}</h1>
        <p>Contá los pichones. Podés tocarlos uno por uno. Cuando Tatarendy vuele a la palmera, ya no podrás verlos.</p><div class="mddi-pichones">${mddiPichones(n,true,'contar-pichon')}</div>
        ${mddiBoton(s.fase===2?'volver':'volar',s.fase===2?'Volver a la palmera':'Iniciar el vuelo')}</div>`;
      voz='Contá los pichones. Después, recordá cuántos frutos necesitás.';
    } else {
      h=`<div class="mddi-panel"><p class="mddi-etiqueta">Actividad 2 · La palmera</p><h1>Elegí los frutos</h1>
        <p>Los pichones ya no se ven. ¿Cuántos frutos necesitaba Tatarendy?</p><div class="mddi-palmera mddi-palmera-grande">${Array.from({length:10},(_,i)=>`<button data-mddi="alternar-fruto" data-i="${i}" class="${s.seleccion.includes(i)?'elegido':''}" aria-pressed="${s.seleccion.includes(i)}" aria-label="Fruto ${i+1}">${MDDI_FRUTO_PINDO}</button>`).join('')}</div>
        <p class="mddi-cuenta">Frutos elegidos: ${s.seleccion.length}</p><div class="mddi-acciones">${mddiBoton('recoger','Recoger',s.seleccion.length?'':'disabled')}<button class="btn" data-mddi="contar">Contemos de nuevo</button></div><p class="mddi-feedback" role="status">${esc(s.mensaje)}</p></div>`;
      voz='Ayudá a Tatarendy a recoger la cantidad de frutos necesaria para que cada pichón reciba uno.';
    }
  } else if(p===2){
    const esSeis=s.mazo===0, tarjetas=esSeis
      ? ['Seis frutos','1, 2, 3, 4, 5, 6','6','Seis puntos']
      : ['7 en espejo','7','Siete frutos','Siete puntos'];
    const figura=(i)=>esSeis
      ? [mddiFrutos(6),'<span class="mddi-num-tarjeta">1 · 2 · 3<br>4 · 5 · 6</span>','<span class="mddi-num-tarjeta">6</span>','<span class="mddi-puntos">● ● ●<br>● ● ●</span>'][i]
      : ['<span class="mddi-num-tarjeta espejo">7</span>','<span class="mddi-num-tarjeta">7</span>',`<span class="mddi-frutos-inga">${mddiFrutos(7,'inga')}</span>`,'<span class="mddi-puntos">● ● ●<br>● ● ●<br>●</span>'][i];
    h=`<div class="mddi-panel"><p class="mddi-etiqueta">Actividad 3 · Mazo ${s.mazo+1} de 2</p><h1>Un mensaje para Tatarendy</h1>
      <p>Observá los mensajes y seleccioná los que representan la misma cantidad.</p><div class="mddi-tarjetas">${tarjetas.map((t,i)=>`<button data-mddi="tarjeta" data-i="${i}" class="${s.seleccion.includes(i)?'elegido':''}" aria-pressed="${s.seleccion.includes(i)}" aria-label="${t}">${figura(i)}<small>${t}</small></button>`).join('')}</div>
      ${mddiBoton('enviar','Enviar',s.seleccion.length?'':'disabled')}<p class="mddi-feedback" role="status">${esc(s.mensaje)}</p></div>`;
    voz='Observá los mensajes y seleccioná los que representan la misma cantidad.';
  } else if(p===3){
    const panel=s.fase;
    h=`<div class="mddi-panel"><p class="mddi-etiqueta">Actividad 4 · Lo que aprendimos</p><h1>${['¿Qué aprendimos durante esta aventura?','Contar para saber cuántos hay','Una misma cantidad, distintas formas','Guardamos lo aprendido'][panel]}</h1>
      <p>${['Kapi y Tatarendy quieren guardar en su bolsito lo que descubrieron.','Contar nos ayuda a saber cuántos objetos hay. También sirve cuando ya no podemos verlos juntos.','Seis frutos, el número 6 y seis puntos representan la misma cantidad, aunque se vean diferentes.','Kapi guarda estas ideas para su próxima misión.'][panel]}</p>
      <div class="mddi-aprendizaje">${panel===2?`${mddiFrutos(6)} <b>6</b> <span>● ● ●<br>● ● ●</span>`:kapiPose('senala')}</div>${mddiBoton('continuar','Continuar')}</div>`;
    voz=['¿Qué aprendimos durante esta aventura?','Contar nos ayuda a saber cuántos objetos hay, incluso cuando ya no podemos verlos juntos.','Seis frutos, el número seis y seis puntos representan la misma cantidad.','Guardemos lo que aprendimos en el bolsito de Kapi.'][panel];
  } else {
    if(s.fase===0){
      h=`<div class="mddi-panel"><p class="mddi-etiqueta">Actividad 5 · La gran misión de Tatarendy</p><h1>Formá un grupo de pichones</h1>
        <p>Tocá los pichones que querés reunir. Podés elegir entre uno y diez.</p><div class="mddi-pichones mddi-pichones-juego">${mddiPichones(10,true)}</div>
        <p class="mddi-cuenta">En tu nido: ${s.seleccion.length}</p>${mddiBoton('continuar','Continuar',s.seleccion.length?'':'disabled')}</div>`;
      voz='Formá un grupo de pichones. Tocá los que querés reunir.';
    } else if(s.fase===1){
      h=`<div class="mddi-panel"><p class="mddi-etiqueta">Actividad 5 · El mensaje</p><h1>¿Qué número representa tu grupo?</h1>
        <p>Elegí el número que le dirá a Tatarendy cuántos frutos traer.</p><div class="mddi-pichones">${mddiPichones(s.seleccion.length)}</div>
        <div class="mddi-numeros">${Array.from({length:10},(_,i)=>`<button data-mddi="numero" data-i="${i+1}" class="${s.cantidad===i+1?'elegido':''}" aria-pressed="${s.cantidad===i+1}">${i+1}</button>`).join('')}</div>
        <div class="mddi-acciones">${mddiBoton('enviar','Enviar',s.cantidad?'':'disabled')}<button class="btn" data-mddi="volver-pichones">Cambiar grupo</button></div>
        <p class="mddi-feedback" role="status">${esc(s.mensaje)}</p>${s.modoAjuste==='correcto'?mddiBoton('finalizar-mision','Finalizar misión'):''}</div>`;
      voz='Seleccioná el número que representa la cantidad de pichones de tu grupo.';
    } else {
      h=`<div class="mddi-panel mddi-final"><p class="mddi-etiqueta">Actividad 5 · El primer pedacito de mapa</p><h1>¡Finalizamos la misión!</h1>
        <p>Tatarendy trae el fragmento del mapa. Kapi lo guarda en su bolsito junto con las dos hojas de lo aprendido.</p>
        <div class="mddi-personajes">${kapiPose('celebra')}${companeroVivo('guacamayo','festeja')}</div><div class="mddi-fragmento">Primer fragmento del mapa</div>${mddiBoton('finalizar','Finalizar')}</div>`;
      voz='¡Finalizamos la misión! Tatarendy le entrega a Kapi el primer pedacito del mapa.';
    }
  }
  root.innerHTML=h;
  root.onclick=eventoMddiNino;
  const pie=document.querySelector('#mddi-narracion'); if(pie) pie.textContent=s.mensaje||(p===0&&s.fase<2?'Escuchá el relato y después continuá.':voz);
  const footer=document.querySelector('.mddi-pie'); if(footer) footer.onclick=eventoMddiNino;
  MDDI_NINO.voz=voz;
  if(p===0&&s.fase===2&&s.pista<2&&typeof window.setTimeout==='function'){
    mddi01AyudaTimer=window.setTimeout(()=>{
      if(s.paso!==0||s.fase!==2)return;
      s.pista++;
      s.mensaje=s.pista===1?'Mirá cómo se mueven las hojas y el tronco.':'¡Parece que vi un fruto detrás del tronco!';
      guardarMddiNino();renderMddiNino();
    },20000);
  }
}

function eventoMddiNino(e){
  const b=e.target.closest('[data-mddi]'); if(!b || b.disabled) return;
  clearTimeout(mddi01AyudaTimer);
  const s=MDDI_NINO, a=b.dataset.mddi, i=Number(b.dataset.i);
  if(a==='oir'){ speak(s.mensaje||s.voz,{manual:true,personaje:'kapi'}); return; }
  if(a==='narrar'){ speak(s.voz,{manual:true,personaje:'kapi'}); return; }
  if(a==='ayuda'){ const pistas=['Mirá los siete pichones: cada uno necesita un fruto. Buscá entre las hojas, el tronco y los arbustos.','Contá los pichones antes de volar. Podés volver a mirarlos.','Buscá frutos, puntos y un solo número que muestren lo mismo.','Escuchá y mirá las ideas que Kapi guarda.','Contá los pichones de tu grupo y buscá ese número.']; s.mensaje=pistas[s.paso]; speak(s.mensaje,{manual:true,personaje:'kapi'}); renderMddiNino(); return; }
  if(a==='reiniciar'){s.terminado=false; reiniciarPasoMddi(0); return;}
  if(a==='empezar'||a==='volar'||a==='volver'){s.fase=a==='volver'?1:s.fase+1;s.contados=[];s.mensaje='';}
  else if(a==='continuar'){
    if(s.paso===0 && s.fase===1) s.fase=2;
    else if(s.paso===3 && s.fase<3) s.fase++;
    else if(s.paso===4 && s.fase===0) {s.fase=1;s.cantidad=0;}
    else {reiniciarPasoMddi(s.paso+1);return;}
    s.mensaje='';
  } else if(a==='fruto'){
    if(i<10 && !s.hallados.includes(i)){s.hallados.push(i);s.mensaje='¡Encontraste un fruto!';}
    else s.mensaje='Aquí no había un fruto. Probá en otra parte.';
  }
  else if(a==='quitar-fruto'){s.hallados=s.hallados.filter(x=>x!==i);s.mensaje='Quitaste un fruto. Podés seguir buscando.';}
  else if(a==='recolectar'){s.modoAjuste='recolectar';s.mensaje='Seguí explorando las hojas, el tronco y los arbustos.';}
  else if(a==='eliminar'){s.modoAjuste='eliminar';s.mensaje='Tocá un fruto de la canasta para quitarlo.';}
  else if(a==='listo'){
    if(s.hallados.length===7){reiniciarPasoMddi(1);return;}
    s.modoAjuste='revisar';
    s.mensaje=s.hallados.length<7?'Todavía faltan frutos. Volvé a mirar y seguí recolectando.':'Hay frutos de más. Cada pichón recibe uno: tocá los que sobran en la canasta.';
  } else if(a==='contar-pichon'){
    if(!s.contados.includes(i)){s.contados.push(i);s.mensaje=`${s.contados.length} ${s.contados.length===1?'pichón contado':'pichones contados'}.`;speak(String(s.contados.length),{manual:true,personaje:'kapi'});}
  } else if(a==='alternar-fruto'||a==='tarjeta'||a==='pichon'){
    s.seleccion=s.seleccion.includes(i)?s.seleccion.filter(x=>x!==i):[...s.seleccion,i];s.mensaje='';
  } else if(a==='contar'){s.fase=2;s.contados=[];s.mensaje='Contemos juntos otra vez.';}
  else if(a==='recoger'){
    if(s.seleccion.length===s.pichones){reiniciarPasoMddi(2);return;}
    s.mensaje=s.seleccion.length<s.pichones?'Faltan frutos. Volvamos a contar juntos.':'Sobran frutos. Recordá: uno para cada pichón.';
  } else if(a==='numero'){s.cantidad=i;s.modoAjuste='';s.mensaje='';}
  else if(a==='volver-pichones'){s.fase=0;s.cantidad=0;s.modoAjuste='';s.mensaje='';}
  else if(a==='enviar'){
    if(s.paso===2){
      const bien=s.mazo===0?[0,2,3]:[1,2,3];
      if(s.seleccion.length===3 && bien.every(x=>s.seleccion.includes(x))){
        if(s.mazo===0){s.mazo=1;s.seleccion=[];s.mensaje='¡Entendido! Ahora busquemos las tarjetas que representan siete.';}
        else {reiniciarPasoMddi(3);return;}
      } else s.mensaje=s.seleccion.length<3?'Todavía podés encontrar otro mensaje.':'No todas representan la misma cantidad. Revisá tus elecciones.';
    } else if(s.paso===4){
      if(s.cantidad===s.seleccion.length){s.modoAjuste='correcto';s.mensaje='¡Misión cumplida! Ya estamos listos para nuestra próxima aventura.';}
      else s.mensaje='Contemos para estar seguros. Tocá cada pichón y revisá el número.';
    }
  }
  else if(a==='finalizar-mision'){s.fase=2;s.mensaje='';}
  else if(a==='finalizar'){s.terminado=true;state.done['mddi-1g-01']=true;state.nuevoHallazgo=true;guardar();}
  guardarMddiNino();renderMddiNino();
}
