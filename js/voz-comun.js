'use strict';
/* C-03 (auditoría 12/2026): las piezas de la voz que comparten el sitio (js/sonido.js) y el juego del módulo 1.
   - REPRODUCTOR ÚNICO: Safari y Chrome en iOS sólo dejan sonar un elemento de audio que ya sonó dentro de un toque;
     por eso todas las voces pasan por un solo elemento, que se «desbloquea» con el primer toque.
   - CARGA ENTERA: cada voz se baja completa (blob) antes de sonar: con red lenta empieza un poco más tarde, pero
     nunca se corta a la mitad (regla «voces siempre enteras»). Con doble clic (file://) se usa la ruta tal cual.
   El juego, dentro del sitio, sigue usando el reproductor del sitio (window.EducaVoz). */
const VozComun = (()=>{
  const SILENCIO_WAV='data:audio/wav;base64,UklGRkYDAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YSID'+'A'.repeat(1072);
  const normalizar = t => String(t).normalize('NFC').replace(/\s+/g,' ').trim();
  /* opciones: adjuntar (agrega el <audio> al body), soloNoPermitido (sólo un NotAllowedError deja de nuevo bloqueado) */
  function reproductor({adjuntar=false, soloNoPermitido=false}={}){
    let el=null, desbloqueado=false;
    const crear=()=>{ if(el) return el; el=new Audio(); el.preload='auto'; el.setAttribute('playsinline','');
      if(adjuntar){ el.hidden=true; try{ document.body && document.body.appendChild(el); }catch(e){} } return el; };
    return {
      get el(){ return crear(); },
      get desbloqueado(){ return desbloqueado; },
      desbloquear(){
        const a=crear(); if(desbloqueado) return; desbloqueado=true;
        if(a.src && !a.paused) return;
        try{ a.src=SILENCIO_WAV; const p=a.play(); if(p && p.catch) p.catch(e=>{ if(!soloNoPermitido || (e && e.name==='NotAllowedError')) desbloqueado=false; }); }catch(e){ desbloqueado=false; }
      }
    };
  }
  /* devuelve cargar(url) → promesa de la ruta lista para sonar (blob entero por http, la misma ruta con file://) */
  function cargador(cache=new Map()){
    return function cargar(url){
      if(!url) return Promise.resolve(null);
      if(cache.has(url)) return cache.get(url);
      const p=(typeof fetch==='function' && typeof URL!=='undefined' && URL.createObjectURL && /^https?:$/.test((typeof location!=='undefined' && location.protocol)||'')
        ? fetch(url).then(r=>{ if(!r.ok) throw new Error(r.status); return r.blob(); }).then(b=>URL.createObjectURL(b))
        : Promise.resolve(url)).catch(()=>{ cache.delete(url); return url; });
      p.then(src=>{ p.listo=src; });
      cache.set(url,p); return p;
    };
  }
  return { SILENCIO_WAV, normalizar, reproductor, cargador };
})();
