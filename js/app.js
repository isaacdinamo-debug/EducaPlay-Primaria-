'use strict';
/* ============ avance guardado en el dispositivo ============
   Sin cuentas ni datos personales: sólo qué aventuras terminó y qué dibujo
   eligió. La voz no se guarda: arranca siempre encendida, porque sin ella
   un chico que todavía no lee no entiende el juego. Si el navegador no deja guardar, la app
   funciona igual y el avance dura lo que dura la pestaña. */
const CLAVE = 'educaplay-primaria-v2';
function guardar(){
  try{ localStorage.setItem(CLAVE, JSON.stringify({done:state.done, col:state.col, me:state.me})); }catch(e){}
}
function cargar(){
  try{
    const d = JSON.parse(localStorage.getItem(CLAVE)||'null'); if(!d) return;
    state.done = d.done||{}; state.col = d.col||[]; state.voz = true; state.me = d.me||null;
    Object.values(WORLDS).forEach(w=>{ if(w.ready) w.nodes.forEach(n=>{ const k=n.mddi?'mddi-'+n.mddi:n.mod; if(k && state.done[k]) state.seenScenery[w.id+':'+k]=true; }); });
  }catch(e){}
}

/* ============ módulo infantil: ciclo de vida ============ */
function makeCtx(st){
  return {
    st, mod:P.mod,
    say(t, opciones={}){ const n=$('#narr-t'); if(n) n.textContent=t; P.last=t; if(!P.consigna) P.consigna=t; speak(t,opciones); },
    buddy(mood){ const b=$('#buddy'); if(!b) return; b.classList.remove('happy','think'); void b.offsetWidth; b.classList.add(mood);
      if(mood==='happy') gestoCompanero($('video',b),'festeja'); },
    done(){
      const d=$$('#dots i')[P.i]; if(d){ d.classList.remove('on'); d.classList.add('ok'); }
      const nx=$('#next'); if(!nx) return;
      nx.hidden=false; nx.textContent = P.i>=P.mod.stations.length-1 ? '¡Terminar!' : 'Seguir';
      nx.onclick = nextStation;
      kapiEstado('anima');
      festejarVoz();
    }
  };
}
function openStation(){
  clearTimers();
  const m=P.mod, st=m.stations[P.i]; if(!st) return;
  const stage=$('#stage'); stage.innerHTML='';
  const nx=$('#next'); nx.hidden=true;
  $$('#dots i').forEach((d,i)=>{ d.classList.toggle('on', i===P.i); if(i>=P.i) d.classList.remove('ok'); });
  $('#stage-wrap').classList.remove('paper');
  P.consigna=null; P.last=null; P.ayudas=0;
  kapiEstado('reposo'); reiniciarQuieto();
  STN[st.type](makeCtx(st), stage);
}
function nextStation(){
  if(P.i<P.mod.stations.length-1){ P.i++; openStation(); } else finishModule();
}
function finishModule(){
  clearTimers(); clearTimeout(relojQuieto); P.finished=true;
  const m=P.mod, w=WORLDS[m.grade];
  const yaEstaba = !!state.done[m.id];
  state.done[m.id]=true; if(!state.col.includes(m.id)){ state.col.push(m.id); state.nuevoHallazgo=true; }
  guardar();
  const lugar = w.nodes.find(n=>n.mod===m.id);
  $$('#dots i').forEach(d=>{ d.classList.remove('on'); d.classList.add('ok'); });
  $('#next').hidden=true;
  $('#stage').innerHTML = `<div class="finish">${state.me?`<div class="finish-yo">${companeroVivo(state.me,'festeja')}</div>`:''}<h2>¡Aventura completada!</h2>
    <div class="rew"><span class="rew-ico">${hallazgo(m.reward.icon)}</span><div><b>Encontraste: ${m.reward.name}</b></div></div>
    ${!yaEstaba && lugar?`<p class="unlock">${ico('mapa')}Se despejó la niebla de ${lugar.zone}.</p>`:''}
    <div class="fila centro">
      <a class="btn btn-accion btn-big" href="#/descubrir/${m.grade}">${ico('mapa')}Volver al mapa</a>
      <button class="btn btn-big" data-act="share">${ico('casa')}Para casa</button>
      <button class="btn btn-big" data-act="replay">${ico('otro')}Jugar de nuevo</button></div></div>`;
  /* festejo: llueven pétalos de lapacho, una sola vez */
  const colores=['#f3a6c0','#f7c6d6','#efbb3f','#f3a6c0'];
  for(let i=0;i<22;i++){ const s=document.createElement('span'); s.className='confeti'; s.style.left=(6+Math.random()*88)+'%'; s.style.background=colores[i%4]; s.style.animationDelay=(Math.random()*.7)+'s'; $('#stage').appendChild(s); }
  const b=$('#buddy'); if(b){ b.classList.remove('think'); b.classList.add('happy'); }
  kapiEstado('celebra'); gestoCompanero($('#buddy video'),'festeja');
  const yo=$('.finish-yo video'); if(yo) yo.onended=()=>{ yo.onended=null; yo.loop=true; yo.src=`arte/companeros-video/${yo.dataset.quien}-reposo.webm`; yo.play().catch(()=>{}); };
  const msg='¡Aventura completada! Encontraste '+m.reward.name+'.';
  $('#narr-t').textContent=msg; P.last=msg; P.consigna=msg; speak(msg); festejarVoz(true);
}

/* ============ Kapi por estados ============
   Cuando Kapi es el compañero del módulo, cambia de pose según lo que
   pasa: piensa si el chico se queda quieto un rato, anima cuando avanza
   y celebra al terminar. Son cuadros de sus videos, no dibujos nuevos. */
function kapiEstado(pose){ const k=$('#buddy .kapi-pose'); if(k) k.src='arte/kapi/'+pose+'.webp'; }
let relojQuieto=null;
function reiniciarQuieto(){
  clearTimeout(relojQuieto);
  if(!document.body.classList.contains('in-module') || P.finished) return;
  if($('#buddy .kapi-pose') && $('#buddy .kapi-pose').src.includes('piensa')) kapiEstado('reposo');
  relojQuieto=setTimeout(()=>kapiEstado('piensa'), 12000);
}
document.addEventListener('pointerdown', reiniciarQuieto);

/* ============ ventanas ============ */
function closeModal(){ const v=$('#veil'); if(v){ detenerVoz(); v.remove(); } }
function openModal(html){
  closeModal(); detenerVoz();
  const v=document.createElement('div'); v.className='veil'; v.id='veil'; v.dataset.veil='1'; v.innerHTML=html; document.body.appendChild(v);
  const hoja=$('.sheet',v); if(hoja) hoja.insertAdjacentHTML('beforeend',`<div class="guia-voz">${controlesVoz()}<p id="voz-modal"></p></div>`);
  const f=$('button.x',v)||$('button',v); if(f) f.focus();
}
const CERRAR = `<button class="x" data-act="closeModal" aria-label="Cerrar">${boton('cerrar')}</button>`;
function openShare(id){
  const m=MODS[id]; if(!m) return;
  openModal(`<div class="sheet" role="dialog" aria-modal="true" aria-label="Llevate esta misión a casa">${CERRAR}
    <h2>Llevate esta misión a casa</h2>
    <div class="homebig"><span class="bigico">${glifo(m.icon)}</span><p class="carry">${m.card.voz}</p>
     <button class="btn-oir" data-act="say" data-text="${esc(m.card.voz)}" aria-label="Escuchar">${ico('parlante')}</button></div>
    <p>Quien te acompaña puede ver la propuesta completa: qué hacer, qué preguntar y cómo ayudarte.</p>
    <div class="fila"><a class="btn btn-accion btn-big" href="${m.html&&mddiDe(m.id)?'#/acompanar/mddi/'+mddiDe(m.id):'#/acompanar/estar-cerca'}">Ver la propuesta</a><button class="btn btn-big" data-act="closeModal">Seguir jugando</button></div></div>`);
  speak(m.card.voz);
}
/* Desde Proyectar, cada actividad de un piloto se abre directamente
   (?act=1…5) y la barra del juego vuelve a la guía docente (?desde=). */
function abrirActividad(id, n){
  if(!(n>=1 && n<=5)) return;
  if(id==='1g-01'){ const k=J1_ORDEN.find(x=>J1P[x].act===n); if(k){ J1.s.hecho=false; j1Ir(k); } return; }
  if(id==='1g-02'){ MDDI_02={...MDDI_02_INICIAL, escuchados:[], seleccion:[], paso:n-1}; guardarMddi02(); }
  if(id==='1g-03'){ MDDI_03={...nuevoMddi03(), paso:n-1}; guardarMddi03(); }
}
/* El módulo MDDI que corresponde a un módulo de los docentes (tesoros → 1g-01). */
const mddiDe = modId => Object.keys(MODULO_DOCENTES).find(k=>MODULO_DOCENTES[k]===modId);
const desdeValido = d => typeof d==='string' && /^#\/(proyectar|acompanar)\//.test(d) ? d : null;

/* ============ carga diferida (Fase C, auditoría M1) ============
   Lo que sólo usa una pantalla se pide cuando se entra a esa pantalla: el juego anterior del módulo 1
   (?version=educaplay), los juegos de los módulos 1G-02 y 1G-03 y los juegos de Habitar lo digital.
   Así el camino de un chico hasta su juego baja ≈ 140 KB menos de código. */
const DIFERIDOS = {
  juego1g01: ['arte/1g01/manifiesto.js?v=20261119', 'js/juego_1g01.js?v=20261202-voces'],
  ninos02: ['js/mddi_ninos_02.js?v=20261117'],
  ninos03: ['js/mddi_ninos_03.js?v=20261117'],
  habitar: ['js/habjuegos.js?v=20261201-tanda2']
};
const cargados = new Set(Array.from(document.scripts||[]).map(s=>s.getAttribute("src")).filter(Boolean));
function cargarScript(src){ return new Promise((ok,mal)=>{ const s=document.createElement('script'); s.src=src; s.async=false; s.onload=()=>{ cargados.add(src); ok(); }; s.onerror=()=>mal(new Error('No se pudo cargar '+src)); document.head.appendChild(s); }); }
const cargando = {};
const PRESENTE = { juego1g01:()=>typeof vJuego1g01==='function', ninos02:()=>typeof renderMddiNino02==='function', ninos03:()=>typeof renderMddiNino03==='function', habitar:()=>typeof hjIniciar==='function' };
function necesita(...claves){
  const faltan=claves.filter(k=>!(PRESENTE[k] && PRESENTE[k]())).flatMap(k=>DIFERIDOS[k]||[]).filter(src=>!cargados.has(src));
  if(!faltan.length) return null;
  const k=faltan.join('|'); return cargando[k] || (cargando[k]=Promise.all(faltan.map(cargarScript)).finally(()=>delete cargando[k]));
}
function diferidosDeRuta(parts, q){
  const [a,b,c,d]=parts;
  if(a==='descubrir' && c==='mddi' && !moduloAbierto(d)) return [];
  if(a==='descubrir' && c==='mddi'){ if(d==='1g-01') return q.version==='educaplay' ? ['juego1g01'] : []; if(d==='1g-02') return ['ninos02']; if(d==='1g-03') return ['ninos03']; }
  if(a==='acompanar' && b==='habitar') return ['habitar'];
  return [];
}

/* ============ router ============ */
function parseHash(){
  const h=(location.hash.slice(1)||'/').split('#')[0];
  const [path,qsr]=h.split('?');
  return { parts:path.split('/').filter(Boolean).map(decodeURIComponent), q:Object.fromEntries(new URLSearchParams(qsr||'')) };
}
function route(){
  { const {parts,q}=parseHash(); const p=necesita(...diferidosDeRuta(parts,q));
    if(p){ p.then(route, e=>{ console.error(e); if(typeof toast==='function') toast('No se pudo abrir esta pantalla. Revisá la conexión.'); }); return; } }
  clearTimers(); closeModal();

  P.mod=null; P.last=null; P.consigna=null;
  const {parts,q}=parseHash(); const [a,b,c,d]=parts;
  sincronizarModulosHTML();
  let html='', zone='home', after=null;
  state.volverA = a==='descubrir' ? desdeValido(q.desde) : null;
  if(!a){ html=vIntro(); after=iniciarBienvenida; }
  else if(a==='inicio'){ html=vInicio(); }
  else if(a==='equipo'){ html=vEquipo(); }
  else if(a==='descubrir'){
    zone='descubrir';
    if(!b) html=vExplorar();
    else if(!state.me && !state.volverA){ html=vElegir(); }
    /* cambios 2/12: lo que no es el módulo 1 de 1.º se ve «En proceso» y no se abre */
    else if(!gradoAbierto(+b) && WORLDS[+b]){ html=vSoonWorld(+b); }
    else if(c==='mddi' && !moduloAbierto(d)){ html=vEnProceso('descubrir', (mddiModule(d)||{}).title||'Esta aventura', '#/descubrir/'+(+b||1), 'Volver al mapa'); }
    else if(c==='modulo' && MODS[d] && !(MODS[d].html && mddiDe(d) && moduloAbierto(mddiDe(d)))){ html=vEnProceso('descubrir', MODS[d].title, '#/descubrir/'+(+b||1), 'Volver al mapa'); }
    else if(!c){ const g=+b; if(!WORLDS[g]){ location.hash='#/descubrir'; return; } /* 1.º: el mapa de los docentes; 2.º: el catálogo de aventuras de MDDI. */
      if(g===1){ html=vWorld(g); after=()=>mountMap(g); } else html=WORLDS[g].ready?vMddiCatalogo(g):vSoonWorld(g); }
    /* 1G-M01: el juego de los docentes. La versión anterior de EducaPlay queda para comparar (?version=educaplay). */
    else if(c==='mddi' && docentesDe(d) && docentesDe(d).grade===+b && q.version!=='educaplay'){ const dm=docentesDe(d); html=vModuloHTML(+b,dm,+q.act); P.mod=dm; }
    else if(c==='modulo' && MODS[d] && MODS[d].html && mddiDe(d)){ location.replace('#/descubrir/'+b+'/mddi/'+mddiDe(d)); return; }
    else if(c==='mddi' && d==='1g-01' && +b===1){ html=vJuego1g01(); after=()=>{ j1Iniciar(); abrirActividad(d,+q.act); }; }
    else if(c==='mddi' && ['1g-02','1g-03'].includes(d) && +b===1){ html=vMddiNino(d); after=()=>{ abrirActividad(d,+q.act); renderMddiNino(); }; }
    else if(c==='modulo' && MODS[d] && MODS[d].grade===+b){
      html=vModule(+b,d); P.mod=MODS[d]; P.i=Math.max(0,Math.min(+q.est||0,MODS[d].stations.length-1)); P.finished=false;
      after=()=>{ openStation(); };
    } else { location.hash='#/descubrir/'+(+b||''); return; }
  }
  else if(a==='proyectar'){
    zone='proyectar';
    const ir = h => { location.replace(h); };
    /* Rutas viejas: el apartado «Módulos diseñados en MDDI» y las fichas de
       demostración se integraron en Guías docentes. Redirigen sin romper enlaces. */
    if(b==='mddi'){ ir(c?'#/proyectar/guias/'+encodeURIComponent(c):'#/proyectar/guias'+qs({g:q.g})); return; }
    if(b==='modulo'){ ir(MODS[c] && mddiDe(c) ? '#/proyectar/guias/'+mddiDe(c)+qs({tab:q.tab}) : '#/proyectar/guias'); return; }
    if(b==='actividad' && MODS[c] && mddiDe(c)){ ir('#/proyectar/actividad/'+mddiDe(c)+(d?'/'+d:'')); return; }
    if(b==='sin-pantallas' && c){ ir(mddiModule(c)?'#/proyectar/guias/'+c+'?sec=g-desconectada':'#/proyectar/sin-pantallas'); return; }
    if(!b) html=vProyectarHub();
    else if((b==='guias'||b==='actividad') && c && mddiModule(c) && !moduloAbierto(c)){ html=vEnProceso('proyectar', 'La guía de «'+mddiModule(c).title+'»', '#/proyectar/guias', 'Volver a Guías docentes'); }
    else if(b==='guias' && c){ html=vGuiaMddi(c,q); if(!html){ ir('#/proyectar/guias'+qs({g:q.g,a:q.a})); return; } }
    else if(b==='guias') html=vGuias(q);
    else if(b==='actividad' && c){ html=vVisor(c,d,q); if(!html){ ir('#/proyectar/guias'); return; } }
    else if(b==='buscar') html=vSearch(q);
    else if(b==='aprendizajes'){ html=vVerbos('proyectar',c,q); if(!c && q.q) after=()=>{ const i=$('[data-filtro="verbos"]'); if(i) filtrarVerbos(i); }; }
    else if(b==='sin-pantallas') html=vSinPantallasList(q);
    else if(b==='recursos') html=vRecursosAula(q);
    else if(b==='cuaderno') html=vCuadernoList(q);
    else if(b==='que-pasa-si') html=vQuePasaSi();
    else { location.hash='#/proyectar'; return; }
    if(q.sec) after=()=>{ const s=document.getElementById(q.sec); if(s){ if(s.tagName==='DETAILS') s.open=true; s.scrollIntoView({block:'start'}); } };
  }
  else if(a==='acompanar'){
    zone='acompanar';
    if(!b) html=vAcomp();
    else if(b==='mddi' && c && mddiModule(c) && !moduloAbierto(c)){ html=vEnProceso('acompanar', 'La propuesta de «'+mddiModule(c).title+'»', '#/acompanar/estar-cerca', 'Volver a Estar cerca'); }
    else if(b==='mddi' && c){ html=vMddiFamily(c); if(!html){ location.replace('#/acompanar/estar-cerca'); return; } }
    else if(b==='tarjeta'){ location.replace(MODS[c] && mddiDe(c) ? '#/acompanar/mddi/'+mddiDe(c) : '#/acompanar/estar-cerca'); return; }
    else if(b==='conocer') html=vConocer();
    else if(b==='estar-cerca') html=vEstarCerca();
    else if(b==='aprendizajes'){ html=vVerbos('acompanar',c,q); if(!c && q.q) after=()=>{ const i=$('[data-filtro="verbos"]'); if(i) filtrarVerbos(i); }; }
    /* Habitar lo digital es una sola pantalla. Las rutas viejas (tema
       desconocido o ficha por eje, p. ej. #/acompanar/habitar/autonomia/ha1)
       se redirigen a la pantalla del tema. */
    else if(b==='habitar' && (d || (c && !HABITAR[c]))){ location.replace('#/acompanar/habitar'+(HABITAR[c]?'/'+c:'')); return; }
    else if(b==='habitar'){ html=vHabitar(c); after=()=>habMontar(false); }
    else if(b==='preguntas') html=vPreguntas(c);
    else { location.hash='#/acompanar'; return; }
  }
  else { location.hash='#/inicio'; return; }
  const pintar = () => {
    const app=$('#app');
    app.dataset.zone=zone; app.innerHTML=html;
    document.body.classList.toggle('in-module', a==='descubrir' && (c==='modulo' || !!P.mod));
    document.title = 'Educaplay Primaria · '+({home:'Inicio',descubrir:'Descubrir',proyectar:'Proyectar',acompanar:'Acompañar'}[zone]);
    window.scrollTo(0,0);
    const mn=$('#main'); if(mn) mn.focus({preventScroll:true});
    if(after) after();
    orientarVoz(parts);
    state.nuevoHallazgo=false;
  };
  /* La pantalla nueva entra deslizándose. Si el navegador no sabe hacer la
     transición, o el dispositivo pide menos movimiento, cambia de una. */
  if(document.startViewTransition && !SIN_MOVIMIENTO && primeraPintada) document.startViewTransition(pintar); else pintar();
  primeraPintada=true;
}
let primeraPintada=false;
window.addEventListener('hashchange', route);

/* ============ eventos ============ */
const ACT = {
  voz(){ state.voz=!state.voz; guardar();
    $$('[data-act="voz"]').forEach(b=>{ b.classList.toggle('on',state.voz); b.setAttribute('aria-pressed',state.voz); b.setAttribute('aria-label',state.voz?'Silenciar voz':'Activar voz'); });
    toast(state.voz?'Voz activada':'Voz apagada');
    if(state.voz) repetirVoz(); else detenerVoz(); },
  detenerVoz(){ detenerVoz(); },
  repetirVoz(){ repetirVoz(); },
  speak(){ const texto=P.consigna || P.last; if(texto) speak(texto,{manual:true}); },
  say(el){ speak(el.dataset.text,{manual:true,personaje:el.dataset.personaje || personajeGuia()}); },
  share(){ if(P.mod) openShare(P.mod.id); },
  closeModal(){ closeModal(); },
  presentar(el){ presentarAmigo(el.dataset.quien); },
  ir(el){ const s=document.getElementById(el.dataset.sec); if(!s) return; if(s.tagName==='DETAILS') s.open=true; s.scrollIntoView({block:'start',behavior:SIN_MOVIMIENTO?'auto':'smooth'}); },
  popclose(){ closePop(); },
  /* Habitar lo digital */
  habSub(el){ HABUI.sub=el.dataset.s; HABUI.item=null; habRefrescar(false,false); const t=$('.hab-tab[aria-selected="true"]'); if(t) t.focus({preventScroll:true}); speak(habSaludo(HABUI.sub),{personaje:habVozId(HABUI.sub)}); hablaPor(habVozId(HABUI.sub),habSaludo(HABUI.sub)); },
  habItem(el){ HABUI.item=+el.dataset.i; habRefrescar(true); const h=$('.hab-h'); if(h){ h.tabIndex=-1; h.focus({preventScroll:true}); } },
  habLista(){ detenerVoz(); HABUI.item=null; habRefrescar(false); const t=$('.hab-tab[aria-selected="true"]'); if(t) t.focus({preventScroll:true}); },
  habIr(el){ HAB.paso=Math.max(0,HAB.paso+(+el.dataset.d)); habPintar(true); const st=$('#hab-st'); if(st) st.scrollIntoView({block:'start',behavior:SIN_MOVIMIENTO?'auto':'smooth'}); },
  habOpc(el){ const n=+el.dataset.i; HAB.sel=n; if(!HAB.vistas.includes(n)) HAB.vistas.push(n); habPintar(false);
    const o=habEsc().opc[n]; speak(o.r1,{personaje:habVozId(HAB.topic)});
    habSalto(); const b=$('.hab-tile[data-i="'+n+'"]'); if(b) b.focus({preventScroll:true}); },
  habPaso(el){ const n=+el.dataset.n; HAB.hechos=n; habPintar(false);
    speak(habEsc().idea.pasos[n],{personaje:habVozId(HAB.topic)});
    habSalto(); const b=$('.esc-b[data-n="'+n+'"]'); if(b) b.focus({preventScroll:true}); },
  habRepetir(){ speak(HAB.voz,{manual:true,personaje:HAB.pj||habVozId(HAB.topic)}); },
  hjAcc(el){ hjAccion(el.dataset.a); },
  hjSeguir(){ hjSiguiente(true); },
  hjOtra(){ hjIniciar(HJ.juego,true); },
  node(el){ openPop(el.dataset.node); },
  /* El compañero es un botón: la primera vez repite la consigna; la
     siguiente, si la actividad tiene pista, la da. Siempre en voz alta. */
  ayuda(el){
    const st=P.mod && P.mod.stations[P.i]; P.ayudas=(P.ayudas||0)+1;
    const pista = st && st.hint && P.ayudas>1 ? 'Una pista: '+st.hint : (P.consigna||P.last);
    if(!pista) return;
    const n=$('#narr-t'); if(n) n.textContent=pista;
    P.last=pista; speak(pista,{manual:true});
    gestoCompanero($('video',el),'saluda'); kapiEstado('anima');
  },
  replay(){ P.i=0; P.finished=false; $$('#dots i').forEach(d=>d.className=''); openStation(); },
  toast(el){ toast(el.dataset.msg); },
  print(){ window.print(); },
  /* El elegido salta y los demás se apartan; después sigue el recorrido. */
  elegirme(el){
    if(state.me) return;
    state.me=el.dataset.me; guardar();
    state.saludoPendiente=state.me;
    if(SIN_MOVIMIENTO){ route(); return; }
    $$('.comp').forEach(c=>c.classList.add(c===el?'elegida':'aparta'));
    const v=$('video',el); gestoCompanero(v,'saluda');
    setTimeout(route, v&&v.dataset.quien?800:650);   // Fase A · G-4: el saludo dura 0,8 s (antes 2,7)

  },
  cambiarme(){ state.me=null; guardar(); location.hash='#/descubrir'; route(); },
  reiniciar(){ state.done={}; state.col=[]; state.seenScenery={}; state.avatar={}; state.me=null; guardar();
    Object.values(MODULO_DOCENTES).forEach(k=>{ const m=MODS[k]; if(m && m.claveEstado){ try{ localStorage.removeItem(m.claveEstado); }catch(e){} } });
    toast('Avance reiniciado'); },
  saltar(el,e){ e.preventDefault(); const m=$('#main'); if(m){ m.focus(); m.scrollIntoView(); } },
  tab(el){
    const k=el.dataset.tab;
    $$('[role="tab"]').forEach(t=>{ const on=t===el; t.setAttribute('aria-selected',on); t.tabIndex=on?0:-1; });
    $$('[role="tabpanel"]').forEach(p=>p.hidden = p.id!=='p-'+k);
    /* la dirección recuerda la solapa: sirve para volver y para compartir el enlace */
    if(el.dataset.ruta){ try{ history.replaceState(null,'',el.dataset.ruta); }catch(e){} }
  },
  /* Guía docente de los docentes: ver una de las cinco actividades */
  verAct(el){
    const n=el.dataset.n;
    $$('.act-card').forEach(c=>c.setAttribute('aria-pressed', c===el));
    $$('.act-det').forEach(d=>d.hidden = d.id!=='act-'+n);
    const det=$('#act-'+n); if(det && det.getBoundingClientRect().top>window.innerHeight*.7) det.scrollIntoView({behavior:SIN_MOVIMIENTO?'auto':'smooth',block:'start'});
  },
  /* Guía docente: marcar las actividades que se van a usar en la clase */
  elegirAct(el){
    const m=MODS[el.dataset.mod]; if(!m) return;
    const n=+el.dataset.n; let lista=elegidas(m.id);
    lista = lista.includes(n) ? lista.filter(x=>x!==n) : [...lista,n];
    try{ localStorage.setItem(CLAVE_ELEGIDAS(m.id), JSON.stringify(lista)); }catch(e){}
    const si=lista.includes(n);
    $$(`.act-card[data-n="${n}"]`).forEach(c=>c.classList.toggle('elegida',si));
    const det=$('#act-'+n); if(det) det.classList.toggle('elegida',si);
    el.setAttribute('aria-pressed',si); el.innerHTML = si ? `${ico('tilde')}Elegida para mi clase` : 'Elegir para mi clase';
    const plan=$('#act-plan'); if(plan) plan.textContent=textoPlan(m,lista);
    toast(si?'Actividad '+n+' elegida para tu clase':'Actividad '+n+' quitada de tu clase');
  },
  imprimirSolapa(){ document.body.classList.add('imprimir-solapa'); window.print(); },
  pantallaCompleta(){
    const v=$('#visor'); if(!v) return;
    const pedir=v.requestFullscreen||v.webkitRequestFullscreen;
    const aviso=()=>toast('Este navegador no deja usar pantalla completa acá.');
    if(!pedir){ aviso(); return; }
    try{ const r=pedir.call(v); if(r && r.catch) r.catch(aviso); }catch(e){ aviso(); }
  }
};
document.addEventListener('click', e=>{
  if(e.target.matches && e.target.matches('[data-veil]')){ closeModal(); return; }
  const nd=e.target.closest('[data-node]');
  if(nd && nd.closest('#map') && !nd.matches('[data-act]')){ openPop(nd.dataset.node); return; }
  const act=e.target.closest('[data-act]');
  if(act && ACT[act.dataset.act]){ ACT[act.dataset.act](act,e); return; }
  if(!e.target.closest('#pop')) closePop();
});
document.addEventListener('keydown', e=>{
  if(e.key==='Escape'){ closeModal(); closePop(); }
  if((e.key==='Enter'||e.key===' ') && e.target.matches && e.target.matches('.node')){ e.preventDefault(); openPop(e.target.dataset.node); }
  if((e.key==='ArrowRight'||e.key==='ArrowLeft') && e.target.matches && e.target.matches('[role="tab"]')){
    const tabs=$$('[role="tab"]'); const i=tabs.indexOf(e.target); const n=tabs[(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length]; n.focus(); n.click();
  }
});
document.addEventListener('input', e=>{
  if(e.target.matches && e.target.matches('[data-filtro="verbos"]')) filtrarVerbos(e.target);
});
document.addEventListener('submit', e=>{
  if(e.target.closest('[data-form="verbos"]')){ e.preventDefault(); const i=$('[data-filtro="verbos"]'); if(i) filtrarVerbos(i); return; }
  const f=e.target.closest('[data-form="search"]'); if(!f) return;
  e.preventDefault();
  const datos=new FormData(f);
  location.hash='#/proyectar/buscar'+qs({q:datos.get('q')||'',g:datos.get('g'),a:datos.get('a')});
});
/* Al imprimir la ficha docente salen los tres momentos, no sólo el abierto. */
window.addEventListener('beforeprint', ()=>{
  /* «Imprimir esta solapa» deja ocultas las demás */
  if(!document.body.classList.contains('imprimir-solapa')) $$('.ficha .tpanel').forEach(p=>{ p.dataset.oculto=p.hidden?'1':''; p.hidden=false; });
  $$('#app details').forEach(d=>{ d.dataset.abierto=d.open?'1':''; d.open=true; });
});
window.addEventListener('afterprint', ()=>{
  if(!document.body.classList.contains('imprimir-solapa')) $$('.ficha .tpanel').forEach(p=>{ p.hidden=p.dataset.oculto==='1'; });
  document.body.classList.remove('imprimir-solapa');
  $$('#app details').forEach(d=>{ d.open=d.dataset.abierto==='1'; });
});

/* ============ arranque ============ */
document.addEventListener('DOMContentLoaded', ()=>{
    cargar();
  guardar();
  route();
});

/* Fase C: service worker para volver a abrir el módulo 1 sin internet. Sólo servido por http(s):
   con doble clic en index.html (file://) no se registra y el sitio funciona como siempre. */
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
  addEventListener('load', ()=>{ navigator.serviceWorker.register('sw.js').catch(()=>{}); });
}
