/* Item 244 (pasada de estética): el estero «Sol del palmar» de los juegos (js/escenario-camalotal.js) es también el fondo
   de la bienvenida y de Descubrir (¿Quién sos hoy?, Elegí tu grado y los mapas): el chico está en el mismo lugar antes y
   después de entrar a un juego. Un solo lienzo fijo detrás de #app; se pinta al cambiar de pantalla o de encuadre.
   Si el lienzo no se puede pintar, queda la orilla dibujada de siempre (botones.css y bienvenida.css). */
(()=>{
  if(typeof document==='undefined' || !document.body) return;
  const marco=document.createElement('div'); marco.id='palmar'; marco.className='estero'; marco.setAttribute('aria-hidden','true');
  document.body.insertBefore(marco, document.body.firstChild);
  let clave='';
  /* Dónde cae la orilla (parte del alto) en cada pantalla: en la bienvenida el pasto tiene que alojar a los ocho amigos. */
  function cual(){
    const app=document.getElementById('app'); if(!app) return null;
    if(app.querySelector(':scope>.intro-ibera')) return 'intro';
    if(app.dataset.zone==='descubrir' && app.querySelector(':scope>.pick,:scope>.mapscreen')) return 'descubrir';
    return null;
  }
  function pintar(){
    const tipo=cual(), w=innerWidth, h=innerHeight;
    document.body.classList.toggle('con-palmar', !!tipo && typeof pintarCamalotal==='function');
    if(typeof pintarCamalotal==='function') grupo();
    if(!tipo || typeof pintarCamalotal!=='function' || w<2 || h<2) return;
    const V=h>w, H=V?734:640, W=Math.max(V?300:640, Math.round(H*w/h));
    const nueva=[tipo,V,W].join('-'); if(nueva===clave) return; clave=nueva;
    const hz=tipo==='intro' ? (V?300:262) : (V?330:300);
    const costa=tipo==='intro' ? (V?392:372) : (V?520:470);
    try{ pintarCamalotal(marco, V, true, 'C', costa, {ancho:W, alto:H, horizonte:hz, nitidez:Math.min(2, Math.max(1, (window.devicePixelRatio||1)*h/H)), despejado:true,
      palmeras: V ? [[-.03,.72,.86],[1.04,.84,.9]] : [[-.006,.78,.92],[1.008,.9,.97]]}); }
    catch(e){ document.body.classList.remove('con-palmar'); clave=''; }
  }
  /* El dibujo de la puerta Descubrir (inicio): el mismo estero, en chico, detrás de los ocho amigos. */
  function grupo(){
    const g=document.querySelector('#app .descubrir-grupo'); if(!g || g.querySelector(':scope>.estero')) return;
    const r=g.getBoundingClientRect(); if(r.width<2 || r.height<2) return;
    const e=document.createElement('span'); e.className='estero'; g.insertBefore(e, g.firstChild);
    const H=640, W=Math.max(640, Math.round(H*r.width/r.height));
    try{ pintarCamalotal(e, false, true, 'C', 400, {ancho:W, alto:H, horizonte:250, nitidez:Math.min(2, Math.max(.6, (window.devicePixelRatio||1)*r.height/H)), despejado:true, palmeras:[[-.01,.7,.9],[1.01,.8,.95]]}); }
    catch(err){ e.remove(); }
  }
  let cuadro=0; const pedir=()=>{ cancelAnimationFrame(cuadro); cuadro=requestAnimationFrame(pintar); };
  const app=document.getElementById('app');
  if(app) new MutationObserver(pedir).observe(app,{childList:true,attributes:true,attributeFilter:['data-zone']});
  addEventListener('resize',pedir); pedir();
})();
