'use strict';
/* Una sola voz a la vez. Los audios producidos se resuelven por personaje
   y texto; la síntesis del dispositivo queda como respaldo del contenido
   dinámico o todavía no producido. Nunca se llama a Higgsfield desde la web. */
const VOZ = { lista:[], actual:null, ultimo:null, preparada:false, turno:0, voces:[] };
const GUIA_MODULO = {guaca:'guacamayo', yaca:'ita', kapi:'kapi'};
const NOMBRES_VOZ = {kapi:'Kapi', guacamayo:'Tatarendy', ita:'Itá', garza:'Yrupe', yarara:'Mbyja', caraya:'Yvytu', tortuga:'Yvy', yabiru:'Ñasaindy', arandu:'Arandu', yvoty:'Yvoty', jasy:'Jasy', htortuga:'La tortuga', hyabiru:'El yabirú'};
const FESTEJOS_VOZ = {
  kapi:'¡Lo logramos! Gracias por explorar conmigo.',
  guacamayo:'¡Qué alegría! Seguimos descubriendo juntos.',
  ita:'¡Lo lograste! Paso a paso encontramos el camino.',
  garza:'¡Qué lindo aprender juntos! Vamos por otra aventura.',
  yarara:'¡Lo descubrimos! Sigamos explorando.',
  caraya:'¡Sí! ¡Lo logramos juntos!',
  tortuga:'¡Qué bien! Cada paso nos ayuda a aprender.',
  yabiru:'¡Una aventura más! Mirá todo lo que descubriste.'
};
const normalizarVoz = texto => texto.normalize('NFC').replace(/\s+/g,' ').trim();
function personajeGuia(){ return GUIA_MODULO[P.mod && P.mod.buddy] || 'kapi'; }
/* Los personajes se mueven un poco mientras "hablan" */
const HABLA={t:null};
function hablaApagar(){ clearTimeout(HABLA.t); document.querySelectorAll('[data-hablapj].habla').forEach(f=>f.classList.remove('habla')); }
function hablaMarcar(pj,ms){ document.querySelectorAll('[data-hablapj]').forEach(f=>f.classList.toggle('habla',f.dataset.hablapj===pj)); clearTimeout(HABLA.t); if(ms) HABLA.t=setTimeout(hablaApagar,ms); }
function hablaPor(pj,texto){ if(typeof SIN_MOVIMIENTO!=='undefined' && SIN_MOVIMIENTO) return; if(state.voz && VOZ.preparada) return; hablaMarcar(pj,Math.min(7000,900+String(texto||'').length*55)); }
/* REPRODUCTOR ÚNICO. Safari y Chrome en iOS sólo dejan sonar un elemento de audio que ya sonó dentro de un
   toque. Si cada frase creara su propio Audio, la primera sonaría y las siguientes podían quedar mudas o a
   medias. Por eso hay un solo elemento: se «desbloquea» en el primer toque del chico (el botón de entrada)
   y todas las voces pasan por él. El juego del módulo 1, dentro del sitio, usa este mismo elemento
   (window.EducaVoz), porque su marco todavía no recibió ningún toque cuando arranca el cuento. */
const SILENCIO_WAV='data:audio/wav;base64,UklGRkYDAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YSID'+'A'.repeat(1072);
const REPRO=(()=>{
  let el=null, desbloqueado=false;
  const crear=()=>{ if(el) return el; el=new Audio(); el.preload='auto'; el.setAttribute('playsinline',''); el.hidden=true; try{ document.body && document.body.appendChild(el); }catch(e){} return el; };
  return {
    get el(){ return crear(); },
    get desbloqueado(){ return desbloqueado; },
    desbloquear(){
      const a=crear(); if(desbloqueado) return; desbloqueado=true;
      if(a.src && !a.paused) return;
      try{ a.src=SILENCIO_WAV; const p=a.play(); if(p && p.catch) p.catch(()=>{ desbloqueado=false; }); }catch(e){ desbloqueado=false; }
    }
  };
})();
/* PRECARGA. Cada voz se baja entera antes de sonar (y la de la pantalla siguiente, mientras suena la actual):
   así una red lenta atrasa el comienzo pero nunca deja una frase por la mitad. */
const VOZ_CACHE=new Map();
function cargarAudioVoz(url){
  if(!url) return Promise.resolve(null);
  if(VOZ_CACHE.has(url)) return VOZ_CACHE.get(url);
  const p=(typeof fetch==='function' && typeof URL!=='undefined' && URL.createObjectURL && /^https?:$/.test(location.protocol||'')
    ? fetch(url).then(r=>{ if(!r.ok) throw new Error(r.status); return r.blob(); }).then(b=>URL.createObjectURL(b))
    : Promise.resolve(url)).catch(()=>{ VOZ_CACHE.delete(url); return url; });
  p.then(src=>{ p.listo=src; });
  VOZ_CACHE.set(url,p); return p;
}
const registroVoz=(texto,personaje)=>typeof AUDIOS_VOZ!=='undefined' && AUDIOS_VOZ[personaje+'|'+normalizarVoz(texto)];
function precargarVoz(texto,personaje){ const r=registroVoz(texto,personaje||personajeGuia()); if(r) cargarAudioVoz(r); }
window.EducaVoz={get el(){ return REPRO.el; }, desbloquear:()=>REPRO.desbloquear(), cargar:cargarAudioVoz, detenerSitio:()=>detenerVoz()};

function soltarAudio(m){ if(m && m.audio){ m.audio.onended=null; m.audio.onerror=null; m.audio.pause(); } }
function detenerVoz(){
  hablaApagar();
  VOZ.turno++;
  VOZ.lista=[];
  soltarAudio(VOZ.actual);
  VOZ.actual=null;
  try{ window.speechSynthesis && window.speechSynthesis.cancel(); }catch(e){}
}
function textoVoz(mensaje){
  const texto=$('#voz-modal') || $('#voz-texto') || $('#narr-t');
  if(texto) texto.textContent=(NOMBRES_VOZ[mensaje.personaje] || 'Guía')+': '+mensaje.texto;
}
/* Al cambiar de pantalla se corta la voz anterior, salvo que le falte muy poco: entonces termina y sigue la nueva. */
function casiTermina(){
  const a=VOZ.actual && VOZ.actual.audio;
  return !!(a && !a.paused && isFinite(a.duration) && a.duration>0 && a.duration-a.currentTime<1.2);
}
function speak(texto, opciones={}){
  if(!texto) return;
  const mensaje={texto:normalizarVoz(texto), personaje:opciones.personaje || personajeGuia(), manual:!!opciones.manual};
  if(!opciones.sumar){ if(casiTermina()) VOZ.lista=[]; else detenerVoz(); }
  VOZ.ultimo=mensaje;
  if(!state.voz && !mensaje.manual) return;
  const registro=registroVoz(mensaje.texto,mensaje.personaje); if(registro) cargarAudioVoz(registro);
  VOZ.lista.push(mensaje);
  if(!document.hidden) reproducirVoz();
}
function reproducirVoz(){
  if(!VOZ.preparada || VOZ.actual || !VOZ.lista.length || document.hidden) return;
  const mensaje=VOZ.lista.shift(), turno=VOZ.turno;
  VOZ.actual=mensaje;
  textoVoz(mensaje); hablaMarcar(mensaje.personaje);
  const terminar=()=>{ if(turno!==VOZ.turno) return; VOZ.actual=null; hablaApagar(); reproducirVoz(); };
  let respaldado=false;
  const respaldo=()=>{
    if(turno!==VOZ.turno || respaldado) return;
    respaldado=true;
    soltarAudio(mensaje); mensaje.audio=null;
    if(!('speechSynthesis' in window)){
      toast('La voz no está disponible. Podés seguir las indicaciones escritas.'); terminar(); return;
    }
    try{
      const u=new SpeechSynthesisUtterance(mensaje.texto);
      const voces=VOZ.voces.filter(v=>/^es(?:-|$)/i.test(v.lang));
      const elegida=voces.find(v=>/^es-AR$/i.test(v.lang)) || voces.find(v=>/^es-(MX|419)$/i.test(v.lang)) || voces[0];
      if(elegida) u.voice=elegida;
      u.lang=elegida?elegida.lang:'es-AR';u.rate=.92;u.pitch=1;
      u.onend=terminar;
      u.onerror=e=>{
        if(turno!==VOZ.turno) return;
        if(!['canceled','interrupted'].includes(e.error)) toast('No pudimos reproducir la voz. Tocá Repetir voz para intentarlo otra vez.');
        terminar();
      };
      mensaje.utterance=u;
      window.speechSynthesis.speak(u);
    }catch(e){ toast('La voz no está disponible. La indicación queda escrita.'); terminar(); }
  };
  const registro=registroVoz(mensaje.texto,mensaje.personaje);
  if(!registro){ respaldo(); return; }
  const audio=REPRO.el; mensaje.audio=audio;
  const tocar=src=>{
    if(turno!==VOZ.turno || VOZ.actual!==mensaje) return;
    audio.onended=()=>{ audio.onended=audio.onerror=null; terminar(); };
    audio.onerror=respaldo;
    audio.src=src;
    const p=audio.play();
    if(p && p.catch) p.catch(e=>{
      if(turno!==VOZ.turno) return;
      // La preferencia sigue encendida: la frase espera al próximo toque y suena entera.
      if(e && e.name==='NotAllowedError'){
        audio.onended=audio.onerror=null; VOZ.actual=null; VOZ.lista.unshift(mensaje); VOZ.preparada=false;
        toast('Tocá la pantalla para escuchar la guía.');
      }else if(!(e && e.name==='AbortError')) respaldo();
    });
  };
  const listo=VOZ_CACHE.get(registro);
  // si la voz ya está bajada suena enseguida (dentro del mismo toque, como pide iOS); si no, se espera a tenerla entera
  if(listo && listo.listo) tocar(listo.listo);
  else cargarAudioVoz(registro).then(src=>tocar(src||registro));
}
function habilitarVoz(e){
  if(e.type==='keydown' && !['Enter',' ','Tab'].includes(e.key)) return;
  REPRO.desbloquear();
  if(VOZ.preparada) return;
  VOZ.preparada=true; reproducirVoz();
}
document.addEventListener('pointerdown',habilitarVoz,{capture:true});
document.addEventListener('touchend',habilitarVoz,{capture:true});
document.addEventListener('keydown',habilitarVoz,{capture:true});
/* Cambiar de pestaña o bloquear el celular pausa la voz; al volver sigue desde donde estaba (no se pierde ni se apaga). */
document.addEventListener('visibilitychange',()=>{
  const a=VOZ.actual && VOZ.actual.audio;
  if(document.hidden){
    if(a && !a.paused){ a.pause(); VOZ.pausadaOculta=true; }
    else if(VOZ.actual && VOZ.actual.utterance){ try{ window.speechSynthesis.pause(); }catch(e){} VOZ.pausadaOculta=true; }
    return;
  }
  if(!VOZ.pausadaOculta){ reproducirVoz(); return; }
  VOZ.pausadaOculta=false;
  if(a){ const p=a.play(); if(p && p.catch) p.catch(()=>{}); }
  else try{ window.speechSynthesis.resume(); }catch(e){}
});
window.addEventListener('pagehide',e=>{ if(!e.persisted) detenerVoz(); });
function cargarVoces(){
  try{ VOZ.voces=window.speechSynthesis ? window.speechSynthesis.getVoices() : []; }catch(e){ VOZ.voces=[]; }
}
cargarVoces();
if(window.speechSynthesis && window.speechSynthesis.addEventListener) window.speechSynthesis.addEventListener('voiceschanged',cargarVoces);
function repetirVoz(){
  VOZ.preparada=true;
  const mensaje=VOZ.ultimo;
  if(mensaje) speak(mensaje.texto,{personaje:mensaje.personaje,manual:true});
}
function festejarVoz(final=false){
  const personaje=state.me || personajeGuia();
  const texto=final ? FESTEJOS_VOZ[personaje] : '¡Lo lograste! Tocá '+(P.i>=P.mod.stations.length-1?'Terminar':'Seguir')+' cuando quieras continuar.';
  if(!texto) return;
  speak(texto,{personaje,sumar:true});
}
/* Mientras suena la pantalla actual se bajan las voces de la que probablemente sigue. */
function precargarSiguientes(a,b){
  const k=(t,pj='kapi')=>precargarVoz(t,pj);
  if(!a) k('¿Cómo querés entrar hoy? Si venís a jugar, tocá Descubrir.');
  else if(a==='inicio'){ k('¿Quién sos hoy? Elegí un compañero para explorar. Podés cambiarlo después.'); k('Elegí tu grado para conocer las aventuras del Iberá.'); }
  else if(a==='descubrir' && !b){
    if(typeof COMPANEROS!=='undefined') COMPANEROS.forEach(c=>k('Soy '+c[1]+'. ¡Vamos a explorar juntos!',c[0]));
    k('Elegí tu grado para conocer las aventuras del Iberá.');
    Object.keys(typeof WORLDS!=='undefined'?WORLDS:{}).forEach(i=>{ const w=WORLDS[i]; if(w && w.ready && +i===1) k(w.mission+' Tocá un lugar del mapa para conocer su aventura.', w.avatar==='guacamayo'?'guacamayo':'kapi'); });
  }
}
function orientarVoz(parts){
  const [a,b,c,d]=parts;
  let texto='', personaje='kapi';
  if(!a) texto='¡Hola! Soy Kapi. Tocá Comenzar para entrar a Educa Primaria. Podés silenciar la voz cuando quieras.';
  else if(a==='inicio') texto='¿Cómo querés entrar hoy? Si venís a jugar, tocá Descubrir.';
  else if(a==='descubrir' && (!b || !state.me)) texto=state.me?'Elegí tu grado para conocer las aventuras del Iberá.':'¿Quién sos hoy? Elegí un compañero para explorar. Podés cambiarlo después.';
  else if(a==='descubrir' && !c){
    const w=WORLDS[+b];
    if(w && w.ready){ personaje=w.avatar==='guacamayo'?'guacamayo':'kapi';texto=+b===1 ? w.mission+' Tocá un lugar del mapa para conocer su aventura.' : 'Este grado tiene cinco aventuras del Iberá. Tocá una para conocerla.'; }
    else texto='Este mundo se está preparando. Podés elegir otro mundo.';
  }
  else if(a==='acompanar' && b==='habitar'){ texto=HABITAR_INTRO+' Elegí un tema y tocá una situación o un juego.'; }
  precargarSiguientes(a,b);
  if(!texto) return;
  const panel=$('#voz-texto');if(panel) panel.textContent=texto;
  const saludo=state.saludoPendiente;
  state.saludoPendiente=null;
  if(saludo){
    const companero=COMPANEROS.find(c=>c[0]===saludo);
    if(companero) speak('Soy '+companero[1]+'. ¡Vamos a explorar juntos!',{personaje:saludo});
    speak(texto,{personaje,sumar:true});
  }else speak(texto,{personaje});
}
