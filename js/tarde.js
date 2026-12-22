'use strict';
/* Loop de diseño, vuelta 2 (común, 21/12): PESO HASTA EL PRIMER BOTÓN. La apertura (js/apertura.js y la del juego) no se usa
   en la portada: se pide recién cuando la portada terminó de cargar, mientras el chico mira COMENZAR.
   En el HTML del juego van como <script type="tarde" src="…"> justo antes de este archivo: el navegador no los baja ni los
   corre, y versionar.py y generar_precarga.py los siguen viendo (versión, precarga, doble clic).
   · Entrando directo a una pantalla (?p=… que no sea la portada) se cargan ya, en su lugar, como antes.
   · Si no, hasta que llegan: Apertura es un suplente mudo (voz, suena, tiene, actual) y toda pantalla que no sea la
     portada espera a que lleguen antes de empezar (ir() es la misma en los seis juegos). */
(()=>{
  const tags=[...document.querySelectorAll('script[type="tarde"]')], srcs=tags.map(s=>s.getAttribute('src'));
  const p=new URLSearchParams(location.search).get('p');
  if(!srcs.length || (p && p!=='portada' && document.readyState==='loading')){
    srcs.forEach(s=>document.write(`<script src="${s}"><\/script>`));
    window.Tarde={ listo:true, lista:Promise.resolve() }; return;
  }
  let avisar; const lista=new Promise(r=>avisar=r), T=window.Tarde={ listo:false, lista };
  window.Apertura={ actual:null, voz(){}, suena(){}, tiene(){ return false; } };
  let pedido=false;
  function pedir(){ if(pedido) return; pedido=true; let i=0;
    const otro=(intento=0)=>{ if(i>=srcs.length){ T.listo=true; avisar(); return; }
      const s=document.createElement('script'); s.src=srcs[i]; s.async=false;
      s.onload=()=>{ i++; otro(); };
      s.onerror=()=>{ s.remove(); if(intento<4) setTimeout(()=>otro(intento+1), 600*(intento+1)); };   // sin red un momento: se reintenta
      document.head.appendChild(s); };
    otro(); }
  /* las pantallas (salvo la portada) esperan a la apertura; una vez que llegó, ir() es la de siempre */
  function envolver(){ const ir0=window.ir; if(typeof ir0!=='function' || ir0._tarde) return;
    const ir=function(id){ const a=arguments; if(T.listo || id==='portada') return ir0.apply(this, a); pedir(); return lista.then(()=>ir0.apply(this, a)); };
    ir._tarde=true; window.ir=ir; }
  if(document.readyState==='loading') addEventListener('DOMContentLoaded', envolver); else envolver();
  if(document.readyState==='complete') pedir(); else addEventListener('load', ()=>setTimeout(pedir, 0));
})();
