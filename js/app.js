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
/* El módulo MDDI que corresponde a un módulo de los docentes (tesoros → 1g-01). */
const mddiDe = modId => Object.keys(MODULO_DOCENTES).find(k=>MODULO_DOCENTES[k]===modId);
const desdeValido = d => typeof d==='string' && /^#\/(proyectar|acompanar)\//.test(d) ? d : null;

/* 9/12: la lista de lo que hay que guardar para jugar sin internet, por módulo (herramientas/generar_precarga.py). */
const PRECARGA_DE = {'1g-01':'1g-m01', '1g-02':'1g-m02', '1g-03':'1g-m03', '1g-04':'1g-m04', '1g-05':'1g-m05', '2g-01':'2g-m01', '2g-02':'2g-m02', '2g-03':'2g-m03', '2g-04':'2g-m04', '2g-05':'2g-m05'};
/* El manifiesto de index.html incluye sólo los módulos disponibles. */
const DIFERIDOS = {
  recorrido: Array.from(document.scripts||[]).filter(s=>s.type==='application/x-recorrido').map(s=>s.dataset.src),
  'mddi:1g-01': ['js/mddi-fichas/1g-01.js?v=7d019641'],
  'mddi:1g-02': ['js/mddi-fichas/1g-02.js?v=465772bc'],
  'mddi:1g-03': ['js/mddi-fichas/1g-03.js?v=245ca766'],
  'mddi:2g-03': ['js/mddi-fichas/2g-03.js?v=70ba949c'],
  'mddi:2g-01': ['js/mddi-fichas/2g-01.js?v=2b43c012'],
  'mddi:2g-02': ['js/mddi-fichas/2g-02.js?v=5eda0003'],
  habitar: ['js/habitar-datos.js?v=021e9125', 'js/habjuegos.js?v=a17f1377']
};
const cargados = new Set(Array.from(document.scripts||[]).map(s=>s.getAttribute("src")).filter(Boolean));
function cargarScript(src){ return new Promise((ok,mal)=>{ const s=document.createElement('script'); s.src=src; s.async=false; s.onload=()=>{ cargados.add(src); ok(); }; s.onerror=()=>mal(new Error('No se pudo cargar '+src)); document.head.appendChild(s); }); }
const cargando = {};
const PRESENTE = { habitar:()=>typeof hjIniciar==='function' };
Object.keys(DIFERIDOS).filter(k=>k.startsWith('mddi:')).forEach(k=>{ const id=k.slice(5); PRESENTE[k]=()=>Array.isArray(mddiModule(id)?.activities); });   // 16/12: un módulo nuevo sólo se suma a DIFERIDOS (herramientas/nuevo_modulo.py --abrir)
function necesita(...claves){
  const faltan=claves.filter(k=>!(PRESENTE[k] && PRESENTE[k]())).flatMap(k=>DIFERIDOS[k]||[]).filter(src=>!cargados.has(src));
  if(!faltan.length) return null;
  const k=faltan.join('|'); return cargando[k] || (cargando[k]=Promise.all(faltan.map(cargarScript)).finally(()=>delete cargando[k]));
}
function diferidosDeRuta(parts){
  const [a,b,c]=parts;
  // 10/12: la ficha de un módulo cerrado no se pide (en lo publicado no está): la pantalla muestra «En proceso»
  if(DIFERIDOS['mddi:'+c] && (typeof moduloAbierto!=='function' || moduloAbierto(c)) && ((a==='proyectar' && ['guias','actividad'].includes(b)) || (a==='acompanar' && b==='mddi'))) return ['mddi:'+c];
  if(a==='acompanar' && b==='habitar') return ['habitar'];
  return [];
}

/* F-04: aviso mientras se baja una pantalla diferida (Kapi quieto, sin animación) y «Reintentar» si falla. */
function avisoCarga(fallo){
  let a=$('#cargando');
  if(fallo===null){ if(a) a.remove(); return; }
  if(!a){ a=document.createElement('div'); a.id='cargando'; a.className='cargando'; a.setAttribute('role','status'); document.body.appendChild(a); }
  a.innerHTML=`<div class="cargando-caja">${kapiPose(fallo?'piensa':'reposo','cargando-kapi')}<p>${fallo?'No se pudo abrir esta pantalla. Revisá la conexión.':'Cargando…'}</p>${fallo?`<button type="button" class="btn btn-accion" data-act="reintentar">${ico('otro')}Reintentar</button>`:''}</div>`;
  if(fallo){ const b=a.querySelector('button'); if(b) b.focus(); }
}

/* ============ C-09: tabla de rutas ============
   Para cada zona (primera parte del hash), las reglas en orden: [condición(r), vista(r)], con r={a,b,c,d,q,parts}.
   La vista devuelve {html, after?, mod?} o una redirección {reemplazar:'#/…'} (sin dejar historia) o {hash:'#/…'}. */
const aprendizajes = (zona,{c,q}) => ({html:vVerbos(zona,c,q), after: !c && q.q ? ()=>{ const i=$('[data-filtro="verbos"]'); if(i) filtrarVerbos(i); } : null});
const ZONAS = {
  '': {zona:'home', reglas:[[()=>true, ()=>({html:vIntro()})]]},
  inicio: {zona:'home', reglas:[[()=>true, ()=>({html:vInicio()})]]},
  equipo: {zona:'home', reglas:[[()=>true, ()=>({html:vEquipo()})]]},
  descubrir: {zona:'descubrir', reglas:[
    [({b})=>!b, ()=>({html:vExplorar()})],
    [()=>!state.me && !state.volverA, ()=>({html:vElegir()})],
    /* 9/12: lo que no son los módulos 1 y 2 de 1.º y de 2.º se ve «En proceso» y no se abre */
    [({b})=>!gradoAbierto(+b) && WORLDS[+b], ({b})=>({html:vSoonWorld(+b)})],
    [({c,d})=>c==='mddi' && !moduloAbierto(d), ({b,d})=>({html:vEnProceso('descubrir', (mddiModule(d)||{}).title||'Esta aventura', '#/descubrir/'+(+b||1), 'Volver al mapa')})],
    [({c,d})=>c==='modulo' && MODS[d] && !(MODS[d].html && mddiDe(d) && moduloAbierto(mddiDe(d))), ({b,d})=>({html:vEnProceso('descubrir', MODS[d].title, '#/descubrir/'+(+b||1), 'Volver al mapa')})],
    /* 1.º y 2.º: el mapa (en 2.º, «Kapi y el mensaje del viento», como lo armaron los docentes el 04/12). */
    [({c})=>!c, ({b})=>{ const g=+b; if(!WORLDS[g]) return {hash:'#/descubrir'}; return (g===1||g===2) ? {html:vWorld(g), after:()=>mountMap(g)} : {html:vSoonWorld(g)}; }],
    [({b,c,d})=>c==='mddi' && docentesDe(d) && docentesDe(d).grade===+b, ({b,d,q})=>{ const dm=docentesDe(d); return {html:vModuloHTML(+b,dm,+q.act), mod:dm}; }],
    [({c,d})=>c==='modulo' && MODS[d] && MODS[d].html && mddiDe(d), ({b,d})=>({reemplazar:'#/descubrir/'+b+'/mddi/'+mddiDe(d)})],
    [({c})=>c==='modulo', ({b})=>({html:vEnProceso('descubrir', 'Esta aventura', '#/descubrir/'+(+b||1), 'Volver al mapa')})],
    [()=>true, ({b})=>({hash:'#/descubrir/'+(+b||'')})]
  ]},
  proyectar: {zona:'proyectar', porDefecto:'#/proyectar', reglas:[
    /* Rutas viejas: el apartado «Módulos diseñados en MDDI» y las fichas de demostración se integraron en Guías docentes. */
    [({b})=>b==='mddi', ({c,q})=>({reemplazar: c?'#/proyectar/guias/'+encodeURIComponent(c):'#/proyectar/guias'+qs({g:q.g})})],
    [({b})=>b==='modulo', ({c,q})=>({reemplazar: MODS[c] && mddiDe(c) ? '#/proyectar/guias/'+mddiDe(c)+qs({tab:q.tab}) : '#/proyectar/guias'})],
    [({b,c})=>b==='actividad' && MODS[c] && mddiDe(c), ({c,d})=>({reemplazar:'#/proyectar/actividad/'+mddiDe(c)+(d?'/'+d:'')})],
    [({b,c})=>b==='sin-pantallas' && c, ({c})=>({reemplazar: mddiModule(c)?'#/proyectar/guias/'+c+'?sec=g-desconectada':'#/proyectar/sin-pantallas'})],
    [({b})=>!b, ()=>({html:vProyectarHub()})],
    [({b,c})=>(b==='guias'||b==='actividad') && c && mddiModule(c) && !moduloAbierto(c), ({c})=>({html:vEnProceso('proyectar', 'La guía de «'+mddiModule(c).title+'»', '#/proyectar/guias', 'Volver a Guías docentes')})],
    [({b,c})=>b==='guias' && c, ({c,q})=>{ const h=vGuiaMddi(c,q); return h ? {html:h} : {reemplazar:'#/proyectar/guias'+qs({g:q.g,a:q.a})}; }],
    [({b})=>b==='guias', ({q})=>({html:vGuias(q)})],
    [({b,c})=>b==='actividad' && c, ({c,d,q})=>{ const h=vVisor(c,d,q); return h ? {html:h} : {reemplazar:'#/proyectar/guias'}; }],
    [({b})=>b==='buscar', ({q})=>({html:vSearch(q)})],
    [({b})=>b==='aprendizajes', r=>aprendizajes('proyectar',r)],
    [({b})=>b==='sin-pantallas', ({q})=>({html:vSinPantallasList(q)})],
    [({b})=>b==='recursos', ({q})=>({html:vRecursosAula(q)})],
    [({b})=>b==='cuaderno', ({q})=>({html:vCuadernoList(q)})],
    [({b})=>b==='que-pasa-si', ()=>({html:vQuePasaSi()})]
  ], despues:({q},after)=> q.sec ? ()=>{ const s=document.getElementById(q.sec); if(s){ if(s.tagName==='DETAILS') s.open=true; s.scrollIntoView({block:'start'}); } } : after},
  acompanar: {zona:'acompanar', porDefecto:'#/acompanar', reglas:[
    [({b})=>!b, ()=>({html:vAcomp()})],
    [({b,c})=>b==='mddi' && c && mddiModule(c) && !moduloAbierto(c), ({c})=>({html:vEnProceso('acompanar', 'La propuesta de «'+mddiModule(c).title+'»', '#/acompanar/estar-cerca', 'Volver a Estar cerca')})],
    [({b,c})=>b==='mddi' && c, ({c})=>{ const h=vMddiFamily(c); return h ? {html:h} : {reemplazar:'#/acompanar/estar-cerca'}; }],
    [({b})=>b==='tarjeta', ({c})=>({reemplazar: MODS[c] && mddiDe(c) ? '#/acompanar/mddi/'+mddiDe(c) : '#/acompanar/estar-cerca'})],
    [({b})=>b==='conocer', ()=>({html:vConocer()})],
    [({b})=>b==='estar-cerca', ()=>({html:vEstarCerca()})],
    [({b})=>b==='aprendizajes', r=>aprendizajes('acompanar',r)],
    /* Habitar lo digital es una sola pantalla. Las rutas viejas (tema desconocido o ficha por eje) van al tema. */
    [({b,c,d})=>b==='habitar' && (d || (c && !HABITAR[c])), ({c})=>({reemplazar:'#/acompanar/habitar'+(HABITAR[c]?'/'+c:'')})],
    [({b})=>b==='habitar', ({c})=>({html:vHabitar(c), after:()=>habMontar(false)})],
    [({b})=>b==='preguntas', ({c})=>({html:vPreguntas(c)})]
  ]}
};

/* Auditoría A (14/12/2026): «Mapa» en la barra del juego no suma una página al historial. Si se llegó al juego
   desde ese mapa, vuelve con history.back(); si no, reemplaza la entrada. Así el botón atrás del celular no mete
   otra vez al chico en el juego. Rutas.antes es la pantalla anterior a la actual (sin contar los reemplazos). */
const Rutas = { antes:null, ahora:location.hash, reemplazo:false };
window.addEventListener('hashchange', ()=>{ if(!Rutas.reemplazo) Rutas.antes=Rutas.ahora; Rutas.reemplazo=false; Rutas.ahora=location.hash; });
function volverSinApilar(href){ if(Rutas.antes===href) history.back(); else { Rutas.reemplazo=true; location.replace(href); } }
/* ============ router ============ */
function parseHash(){
  const h=(location.hash.slice(1)||'/').split('#')[0];
  const [path,qsr]=h.split('?');
  return { parts:path.split('/').filter(Boolean).map(decodeURIComponent), q:Object.fromEntries(new URLSearchParams(qsr||'')) };
}
function route(){
  { const {parts,q}=parseHash(); const p=parts.length && (necesita('recorrido') || necesita(...diferidosDeRuta(parts,q)));
    if(p){ const reloj=setTimeout(()=>avisoCarga(false),300);   // F-04: si tarda, Kapi quieto con «Cargando…»
      p.then(()=>{ clearTimeout(reloj); route(); }, e=>{ clearTimeout(reloj); console.error(e); avisoCarga(true); }); return; } }
  avisoCarga(null);
  clearTimers(); closeModal();

  P.mod=null; P.last=null; P.consigna=null;
  const {parts,q}=parseHash(); const [a,b,c,d]=parts;
  if(parts.length) sincronizarModulosHTML();
  /* C-09: el router es una tabla (ZONAS, más abajo): cada zona tiene reglas [condición, vista] en orden. */
  const zona=ZONAS[a||'']; if(!zona){ location.hash='#/inicio'; return; }
  const zone=zona.zona;
  state.volverA = a==='descubrir' ? desdeValido(q.desde) : null;
  const r={a,b,c,d,q,parts}, regla=zona.reglas.find(([si])=>si(r));
  const res=regla ? regla[1](r) : {hash:zona.porDefecto};
  if(res.reemplazar){ Rutas.reemplazo=true; location.replace(res.reemplazar); return; }
  if(res.hash){ location.hash=res.hash; return; }
  if(res.mod) P.mod=res.mod;
  const html=res.html; let after=res.after||null;
  if(zona.despues) after=zona.despues(r, after);
  const pintar = () => {
    const app=$('#app');
    app.dataset.zone=zone; app.innerHTML=html;
    document.body.classList.toggle('in-module', a==='descubrir' && (c==='modulo' || !!P.mod));
    /* F-05: «<h1 de la vista> · <zona> · Educaplay Primaria» y el foco en el h1 de la pantalla nueva */
    const h1=$('#app h1'), nombre=h1 ? String((h1.dataset && h1.dataset.titulo) || h1.textContent || '').replace(/\s+/g,' ').trim() : '';
    const zonaTxt={home:'Inicio',descubrir:'Descubrir',proyectar:'Proyectar',acompanar:'Acompañar'}[zone];
    document.title = !nombre || /^Educaplay/.test(nombre) ? 'Educaplay Primaria'+(a?' · '+zonaTxt:'') : nombre+' · '+zonaTxt+' · Educaplay Primaria';
    window.scrollTo(0,0);
    if(h1 && h1.focus){ if(h1.hasAttribute && !h1.hasAttribute('tabindex')) h1.setAttribute('tabindex','-1'); h1.focus({preventScroll:true}); }
    else { const mn=$('#main'); if(mn) mn.focus({preventScroll:true}); }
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
/* D-03: mantener apretado el botón de voz de los chicos (650 ms) la silencia o la prende */
const VOZ_LARGA={reloj:null,hecha:false};
if(document.addEventListener){
  document.addEventListener('pointerdown',e=>{ const b=e.target.closest && e.target.closest('[data-act="vozNino"]'); if(!b) return;
    VOZ_LARGA.hecha=false; clearTimeout(VOZ_LARGA.reloj); VOZ_LARGA.reloj=setTimeout(()=>{ VOZ_LARGA.hecha=true; ACT.voz(); },650); });
  ['pointerup','pointercancel','pointerleave'].forEach(t=>document.addEventListener(t,()=>clearTimeout(VOZ_LARGA.reloj)));
}
const ACT = {
  voz(){ state.voz=!state.voz; guardar();
    $$('[data-act="voz"]').forEach(b=>{ b.classList.toggle('on',state.voz); b.setAttribute('aria-pressed',state.voz); b.setAttribute('aria-label',state.voz?'Silenciar voz':'Activar voz'); });
    $$('[data-act="vozNino"]').forEach(b=>{ b.classList.toggle('on',state.voz); b.setAttribute('aria-pressed',state.voz); b.setAttribute('aria-label',state.voz?'Repetir voz (mantené apretado para silenciar)':'Activar voz'); });
    toast(state.voz?'Voz activada':'Voz apagada');
    if(state.voz) repetirVoz(); else detenerVoz(); },
  /* D-03: botón único de voz de Descubrir: tocar = repetir (o prender); mantener = silenciar/prender */
  vozNino(){ if(VOZ_LARGA.hecha){ VOZ_LARGA.hecha=false; return; } if(!state.voz){ ACT.voz(); return; } if(!VOZ.actual) repetirVoz(); },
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
  /* F-03: la tarjeta de un grado «En proceso» responde: Kapi lo dice con su voz grabada y aparece el aviso. */
  gradoEnProceso(){ const texto='Este mundo se está preparando. Podés elegir otro mundo.';
    const a=$('#aviso-grado'); if(a){ a.innerHTML=`<p>${ico('niebla')} <b>En proceso.</b> ${texto}</p>`; a.hidden=false; a.scrollIntoView({block:'nearest',behavior:SIN_MOVIMIENTO?'auto':'smooth'}); }
    speak(texto,{manual:true,personaje:'kapi'}); },
  /* R-03: la docente deja el juego guardado en este aparato antes de la clase (sin que nadie juegue antes) */
  sinInternet(){ const e=$('#sin-internet-estado');
    if(!('serviceWorker' in navigator)){ if(e) e.textContent='Este navegador no puede guardar el juego para usarlo sin internet.'; return; }
    if(e) e.textContent='Preparando…';
    navigator.serviceWorker.register('sw.js').catch(()=>{});
    const mid=(location.hash.match(/guias\/(\dg-\d+)/)||[])[1], rec='modulos/recursos-'+(PRECARGA_DE[mid]||'1g-m01')+'/precarga.json';
    navigator.serviceWorker.ready.then(r=>{ (r.active||navigator.serviceWorker.controller).postMessage({tipo:'precargar', lista:rec}); })
      .catch(()=>{ if(e) e.textContent='No se pudo preparar. Revisá la conexión y probá otra vez.'; }); },
  reintentar(){ avisoCarga(null); route(); },
  cambiarme(){ state.me=null; guardar(); location.hash='#/descubrir'; route(); },
  /* F-02: reiniciar borra todo lo que guardó el sitio o un juego (toda clave que empieza con «educaplay»). */
  reiniciar(){ state.done={}; state.col=[]; state.seenScenery={}; state.avatar={}; state.me=null;
    try{ Object.keys(localStorage).filter(k=>k.startsWith('educaplay')).forEach(k=>localStorage.removeItem(k)); }catch(e){}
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
  const vuelta=e.target.closest && e.target.closest('a[data-volver]');
  if(vuelta && !e.defaultPrevented && !e.button && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey){ e.preventDefault(); volverSinApilar(vuelta.getAttribute('href')); return; }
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
  /* R-03: avance de la precarga que avisa el service worker */
  navigator.serviceWorker.addEventListener('message', ev=>{ const m=ev.data; if(!m || m.educaplay!=='precarga') return; const e=$('#sin-internet-estado'); if(!e) return;
    e.textContent = m.lista ? 'Listo: el juego y la guía ya se pueden usar sin internet en este aparato.' : (m.total ? `Guardando: ${m.hechos} de ${m.total}` : 'Faltan archivos: volvé a probar con conexión.'); });
  addEventListener('load', ()=>{ navigator.serviceWorker.register('sw.js').catch(()=>{}); });
}
