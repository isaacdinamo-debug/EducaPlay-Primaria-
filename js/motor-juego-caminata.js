/* Kapi 2b, Higgsfield, 2/12. Las alturas y el cuadro de reposo salen de
   herramientas/kapi-camina/integrar/kapi-tiras.json. El video de Tesoros y
   la tira WebP de los demás juegos comparten la longitud y el ritmo del paso. */
const CK = { n:12, fps:12, parar:4, alt:[230,228,225,226,232,233,232,229,225,226,228,231] };
CK.cum=(()=>{ const mn=Math.min(...CK.alt), w=CK.alt.map(a=>a-mn+1.5), t=w.reduce((a,b)=>a+b,0), c=[0]; w.forEach((x,i)=>c.push(c[i]+x/t)); return c; })();
/** fracción del ciclo (dos pasos) recorrida tras f cuadros contados desde PARAR (f puede tener decimales) */
CK.pos=f=>{ const F=Math.floor(f), q=f-F, at=k=>{ const j=CK.parar+k; return Math.floor(j/CK.n)+CK.cum[j%CK.n]-CK.cum[CK.parar]; }; return at(F)+(at(F+1)-at(F))*q; };
CK.ritmo=(dist,H,T)=>{
  // ciclos enteros (dos pasos cada uno): el paso más cercano a medio cuerpo, entre 9 y 24 cuadros por segundo
  // (las salidas son rápidas: ahí trota, con pasos más seguidos, en lugar de dar trancos que patinan)
  let mejor=null; for(let c=1;c<=16;c++){ const fps=c*CK.n/T; if(fps<9||fps>24) continue; const e=Math.abs(dist/(2*c)-0.48*H); if(!mejor||e<mejor.e) mejor={c,fps,e}; }
  if(!mejor) mejor={c:Math.max(1,Math.round(T*CK.fps/CK.n)),fps:0}; mejor.fps=mejor.c*CK.n/T;
  return mejor;
};
// En los juegos con transiciones CSS, dejar que el motor siga resolviendo
// las coordenadas verticales y el giro. Sólo se ajusta el ritmo de la transición.
CK.pasos=(pj,dist,segundos)=>{
  const capa=pj.querySelector('.kcamina');
  if(!capa || pj.hasAttribute('data-barro')) return;
  if(!segundos){
    const estilo=getComputedStyle(pj);
    const i=estilo.transitionProperty.split(', ').indexOf('left');
    const tiempos=estilo.transitionDuration.split(', ');
    segundos=parseFloat(tiempos[i]||tiempos[0])||2.2;
  }
  const ciclos=CK.ritmo(Math.abs(dist),capa.offsetHeight,segundos).c;
  pj.style.setProperty('--ciclo-kapi',segundos/ciclos+'s');
  if(CSS.supports('transition-timing-function','linear(0, 1)')){
    const puntos=Array.from({length:ciclos*CK.n+1},(_,i)=>+(CK.pos(i)/ciclos).toFixed(5));
    pj.style.setProperty('--avance-kapi','linear('+puntos.join(',')+')');
  }
};
