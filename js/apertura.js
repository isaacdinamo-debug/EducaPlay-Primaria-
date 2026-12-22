'use strict';
/* APERTURAS COMO CORTOMETRAJE (item 256, 20/12/2026). Motor común de las seis aperturas.
   La apertura de cada juego es un «mundo» pintado por capas (cielo, lejos y agua, orilla, actores, primer término) y
   una lista de PLANOS. Cada plano es un encuadre de ese mismo mundo: la «cámara» es un transform sobre las capas, y cada
   capa se corre según su profundidad (parallax). Los personajes son los recortes del kit, apoyados y con su sombra de
   contacto. No hay video: las voces siguen siendo las frases sueltas del juego (cola, PAUSAR, VOZ y ADELANTAR no cambian).

   Cada juego define su apertura en su HTML (así generar_precarga.py ve las imágenes que nombra):
     const ap = Apertura.montar({ id, mundo:{w,h}, ref:{h:[x,y,w], v:[x,y,w]}, capas:[…], poses:{…}, planos:{…}, css })
     ap.plano(n)                  pone el plano n ENTERO (encuadre, luz, clima y cada actor en su lugar): se puede llamar en
                                  cualquier orden, así ADELANTAR o VOZ nunca dejan la escena a medias
     ap.luego(ms, n | función)    más tarde, dentro del mismo plano (se cancela al cambiar de plano; respeta PAUSAR)
     Apertura.voz(quien, true|false)   lo llama el motor de voces del juego cuando empieza y termina cada frase: se anima
                                  SÓLO el actor de ese personaje (data-habla), y sólo mientras suena
     Apertura.suena()             (opcional) la grabación empezó a sonar de verdad: desde ahí cuentan los «luego»
   Un plano:
     { cam:[x,y,ancho], camV:[x,y,ancho],        centro del encuadre y cuánto mundo entra a lo ancho (apaisado y vertical)
       a:{cam, camV, ms, curva},                 movimiento de cámara dentro del plano (lento: 2 a 9 s)
       suave:ms,                                 llega desde el plano anterior sin corte
       luz:'alba', clima:{bruma:1, viento:2},    atributos data-* de la raíz: el CSS del juego hace el resto
       act:{ kapi:{pose:'mira', x, y, esp:true, z, a:{x, y, ms, curva}}, … } }   los actores que no se nombran no están
   Con «reducir movimiento» no hay parallax ni clima en movimiento: cada plano queda quieto en su encuadre final y sólo
   cambia por corte; el que habla muestra un cuadro quieto. */
const Apertura = (()=>{
  const RM = ()=>{ try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };
  const vel = ()=>(typeof VEL!=='undefined' && VEL>0) ? VEL : 1;
  const enPausa = ()=>(typeof Pausa!=='undefined' && Pausa && Pausa.on) || (typeof Reloj!=='undefined' && Reloj && Reloj.pausado===true) || (typeof pausado!=='undefined' && pausado===true);
  let actual=null, estilo=false;
  const CSS = `
.ap{position:absolute;inset:0;overflow:visible;pointer-events:none;z-index:0;contain:layout style}
.ap-capa{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform;transition:transform var(--ap-ms,0ms) var(--ap-curva,ease-in-out),filter 1.6s ease,opacity 1.2s ease}
.ap-capa>*{position:absolute}
.ap-capa img{display:block;position:absolute;max-width:none;user-select:none;-webkit-user-drag:none}
.ap-a{position:absolute;width:0;height:0;transition:left var(--ms,0ms) var(--curva,linear),top var(--ms,0ms) var(--curva,linear),opacity .35s ease}
.ap-a[hidden]{display:none}
.ap-fig{position:absolute;left:0;top:0;background-repeat:no-repeat;background-size:auto 100%;background-position:0 0;transform-origin:50% 100%}
.ap-a.esp>.ap-gira{transform:scaleX(-1)}
.ap-gira{position:absolute;left:0;top:0;width:0;height:0;transition:transform var(--msg,0ms) ease-in-out;transform-origin:0 0}
.ap-sombra{position:absolute;left:0;top:0;height:0;width:0}
.ap-sombra::before{content:"";position:absolute;left:calc(var(--sw) * -.5);top:calc(var(--sw) * -.07);width:var(--sw);height:calc(var(--sw) * .16);background:radial-gradient(closest-side,#25330fa8,#25330f5c 52%,#25330f00)}
.ap-a.agua>.ap-sombra::before{background:radial-gradient(closest-side,#ffffffb0,#ffffff55 55%,#fff0);height:calc(var(--sw) * .09);top:calc(var(--sw) * -.045)}
.ap-a.aire>.ap-sombra{display:none}
/* cuadros de una tira: la tira mide n cuadros a lo ancho */
.ap-fig.tira{animation:ap-cuadros var(--dur,.9s) steps(var(--n),jump-none) infinite var(--dir,alternate)}
@keyframes ap-cuadros{from{background-position-x:0}to{background-position-x:100%}}
/* EL QUE HABLA: la tira de bocas del kit (cerrada, media, abierta) o, si la pose no la tiene, un vaivén del cuerpo */
/* (los nombres llevan «ap» adelante para no pisar los @keyframes habla y pico que algunos juegos ya tienen) */
.ap-a[data-habla]>.ap-gira>.ap-fig.boca{animation:apHabla var(--durh,.42s) steps(var(--pasos,var(--n)),jump-none) infinite alternate}
@keyframes apHabla{from{background-position-x:var(--x0,0%)}to{background-position-x:var(--x1,100%)}}
.ap-a[data-habla]>.ap-gira>.ap-fig.cuerpo{animation:apRebotaHabla .62s ease-in-out infinite}
@keyframes apRebotaHabla{0%,100%{transform:none}50%{transform:scale(1.025,.972) rotate(-1.2deg)}}
.ap-a[data-habla]>.ap-gira>.ap-fig.pico{animation:apPico .34s steps(1) infinite}
@keyframes apPico{0%{background-position-x:0}50%{background-position-x:var(--pico,25%)}}
.ap.ap-corte .ap-capa,.ap.ap-corte .ap-a,.ap.ap-corte .ap-gira,.ap.ap-corte .ap-capa *{transition:none!important}
.ap-velo{position:absolute;inset:-200%;pointer-events:none;opacity:0;transition:opacity var(--ap-luz,1.6s) ease}
#stage.pausado .ap *, .ap.ap-pausa *{animation-play-state:paused!important}
/* Loop de diseño, vuelta 2 (común): en computadora y tablet acostada el escenario deja arriba una franja (--extra) que sigue
   el cielo del tablero. Mientras dura la apertura, esa franja muestra el mismo plano de la apertura (el mundo sigue hacia
   arriba), sin el corte recto contra el violeta del tablero. Por abajo y a los lados la escena se sigue cortando igual. */
html.alta[data-apertura] #stage>#escena{overflow:visible;clip-path:inset(calc(var(--extra,0px) * -1) 0 0 0)}
html.alta[data-apertura] #stage.cielo-alto>#escena::before{content:none}
/* 2.º M1: el fondo de la casa de Yrupe es el lienzo del juego (.ap-lienzo), que termina en el borde de arriba de la escena.
   En la franja, su cielo sigue hacia arriba con el color de la primera fila del lienzo (--ap-tope, medido abajo) y se
   oscurece de a poco como el cielo del tablero: sin franja crema ni corte recto cuando la cámara se acerca. */
.ap-lienzo::before{content:"";position:absolute;left:0;right:0;bottom:calc(100% - 2px);height:2400px;pointer-events:none;
  background:linear-gradient(to top,var(--ap-tope,#a178ae),color-mix(in srgb,var(--ap-tope,#a178ae) 62%,#3d3370) 1400px)}
html:not(.alta) .ap-lienzo::before{content:none}
@media (prefers-reduced-motion:reduce){
  .ap-capa,.ap-a,.ap-gira,.ap-velo{transition:none!important}
  .ap *,.ap *::before,.ap *::after{animation:none!important}
}`;
  function montar(def, padre){
    if(actual) actual.quitar();
    if(!estilo){ estilo=true; document.head.insertAdjacentHTML('beforeend', '<style id="estilo-apertura">'+CSS+'</style>'); }
    if(def.css && !document.getElementById('estilo-ap-'+def.id)) document.head.insertAdjacentHTML('beforeend', `<style id="estilo-ap-${def.id}">${def.css}</style>`);
    padre = padre || (typeof escena==='function' ? escena() : document.body);
    const raiz=document.createElement('div'); raiz.className='ap'; raiz.dataset.ap=def.id; raiz.setAttribute('aria-hidden','true');
    const U=def.u||2.3, capas={}, actores={}, relojes=new Set();
    let nPlano=null, cam=null, vivoAp=true, tSuena=0, espera=[];
    for(const c of def.capas){
      const d=document.createElement('div'); d.className='ap-capa '+(c.clase||''); d.dataset.c=c.id; d._p=c.p==null?1:c.p;
      d.style.width=def.mundo.w+'px'; d.style.height=def.mundo.h+'px';
      d.innerHTML=(c.html||'')+(c.img||[]).map(i=>`<img src="${i.src}" alt="" draggable="false" class="${i.clase||''}" style="left:${i.x}px;top:${i.y}px;width:${i.w}px;${i.h?`height:${i.h}px;`:''}${i.css||''}">`).join('');
      raiz.appendChild(d); capas[c.id]=d;
    }
    for(const v of (def.velos||[])){ const d=document.createElement('div'); d.className='ap-velo '+v; raiz.appendChild(d); }
    padre.insertBefore(raiz, padre.firstChild);
    document.documentElement.dataset.apertura=def.id;

    const vertical=()=>raiz.clientHeight>raiz.clientWidth*1.05;
    const vista=(p, fin)=>{ const v=vertical(); let c=(v && p.camV) || p.cam; if(fin && p.a){ c=(v && p.a.camV) || p.a.cam || c; } return c; };
    /* un actor puede tener otro lugar con el celular parado: {x, y, …, v:{x, y, a:{…}}} */
    const deVista=q=>vertical() && q.v ? Object.assign({}, q, q.v) : q;
    function encuadrar(c, ms, curva){
      if(!c) return; cam=c;
      const cw=raiz.clientWidth||1280, ch=raiz.clientHeight||560, r=(vertical() ? def.ref.v : def.ref.h), s=cw/c[2], s0=cw/r[2];
      raiz.style.setProperty('--ap-ms', (RM()?0:ms||0)+'ms'); raiz.style.setProperty('--ap-curva', curva||'ease-in-out');
      for(const id in capas){ const d=capas[id], p=RM() ? 1 : d._p;
        const sl=s0*Math.pow(s/s0, p), x=r[0]+(c[0]-r[0])*p, y=r[1]+(c[1]-r[1])*p;
        d.style.transform=`translate(${(cw/2-x*sl).toFixed(2)}px,${(ch/2-y*sl).toFixed(2)}px) scale(${sl.toFixed(5)})`; }
    }
    /* def.vestido: una imagen (data:) que se pinta sobre el recorte y se corta con su silueta. Va en un lienzo y no con
       mask-image, porque abriendo el juego con doble clic (file://) el navegador no deja usar un archivo como máscara. */
    let tela=null;
    function vestir(f, src, n){
      let c=f._vestido; if(!c){ c=f._vestido=document.createElement('canvas'); c.className='ap-vestido'; f.appendChild(c); }
      if(c._src===src) return; c._src=src;
      if(!tela){ tela=new Image(); tela.src=def.vestido; }
      const dib=new Image();
      const pintar=()=>{ if(c._src!==src || !dib.naturalWidth || !tela.naturalWidth) return;
        const w=Math.round(dib.naturalWidth/n), h=dib.naturalHeight, x=c.getContext('2d'); c.width=w; c.height=h;
        x.drawImage(tela, 0, 0, w, h); x.globalCompositeOperation='destination-in'; x.drawImage(dib, 0, 0, w, h, 0, 0, w, h); };
      dib.onload=pintar; if(!tela.complete) tela.addEventListener('load', pintar); dib.src=src;
    }
    function figura(a, nombre){
      const P=def.poses[nombre]; if(!P){ console.warn('apertura: falta la pose', nombre); return; }
      a._pose=nombre; a._P=P;
      /* item 258: un recorte con dos personajes (Kapi sobre Itá) lleva hablaDe:{quien:{…}}: la misma tira, y de ella sólo los
         cuadros de boca de quien suena (de:primer cuadro, a:último) */
      const H=(P.hablaDe && P.hablaDe[a.dataset.habla]) || P.habla, hablando=a.dataset.habla && H, Q=hablando ? Object.assign({}, P, H) : P;
      const e=(Q.e||P.e)*U, w=Q.w*e, h=Q.h*e, f=a._fig, n=Q.n||1;
      f.style.width=w.toFixed(1)+'px'; f.style.height=h.toFixed(1)+'px';
      f.style.left=(-w*(Q.ax==null?.5:Q.ax)).toFixed(1)+'px'; f.style.top=(-h*(Q.ay==null?1:Q.ay)).toFixed(1)+'px';
      f.style.backgroundImage=`url(${Q.src})`; f.style.backgroundSize=`${n*100}% 100%`;
      if(def.vestido) vestir(f, Q.src, n);   // algo pintado encima del recorte y cortado con su silueta (el barro de 2.º M1)
      f.style.setProperty('--n', n); f.style.backgroundPositionX=n>1 && Q.cuadro ? (Q.cuadro/(n-1)*100)+'%' : '0%';
      if(hablando && Q.de!=null && n>1){ f.style.setProperty('--x0', (Q.de/(n-1)*100)+'%'); f.style.setProperty('--x1', (Q.a/(n-1)*100)+'%'); f.style.setProperty('--pasos', Q.a-Q.de+1); }
      else { f.style.removeProperty('--x0'); f.style.removeProperty('--x1'); f.style.removeProperty('--pasos'); }
      if(Q.dur) f.style.setProperty('--dur', Q.dur+'s'); else f.style.removeProperty('--dur');
      f.style.setProperty('--dir', Q.dir||'alternate');
      /* tira que corre siempre (aleteo); boca: sólo mientras habla */
      f.className='ap-fig'+(Q.corre && n>1 ? ' tira' : '')+(hablando ? ' boca' : (P.habla || P.hablaDe ? '' : (P.pico ? ' pico' : ' cuerpo')));
      if(P.pico) f.style.setProperty('--pico', P.pico);
      a.style.setProperty('--sw', (w*(P.sombra==null?.8:P.sombra)).toFixed(1)+'px');
      a.classList.toggle('aire', !!P.aire); a.classList.toggle('agua', !!P.agua);
    }
    function actor(id){
      if(actores[id]) return actores[id];
      const A=(def.actores||{})[id]||{}, a=document.createElement('div'); a.className='ap-a'; a.dataset.id=id; if(A.quien) a.dataset.quien=A.quien;
      a.innerHTML='<div class="ap-sombra"></div><div class="ap-gira"><div class="ap-fig"></div></div>'; a._fig=a.querySelector('.ap-fig'); a.hidden=true;
      if(A.html){ a._fig.outerHTML=A.html; a._html=true; }
      capas[A.capa||'act'].appendChild(a); actores[id]=a; return a;
    }
    function poner(id, o, ms){
      const a=actor(id); a.hidden=false;
      if(o.pose && !a._html && (o.pose!==a._pose)) figura(a, o.pose);
      a.style.setProperty('--ms', (RM()?0:ms||0)+'ms'); a.style.setProperty('--curva', o.curva||'linear');
      if(o.x!=null) a.style.left=o.x+'px'; if(o.y!=null) a.style.top=o.y+'px';
      if(o.esp!=null) a.classList.toggle('esp', !!o.esp);
      if(o.z!=null) a.style.zIndex=o.z; else if(o.y!=null && !a.style.zIndex) a.style.zIndex=Math.round(o.y);
      if(o.op!=null) a.style.opacity=o.op;
      const g=a.querySelector('.ap-gira');
      if(g && (o.gira!=null || o.esc!=null)){ a._gira=o.gira==null?(a._gira||0):o.gira; a._esc=o.esc==null?(a._esc||1):o.esc;
        g.style.setProperty('--msg', (RM()?0:ms||0)+'ms'); g.style.transform=`${a.classList.contains('esp')?'scaleX(-1) ':''}rotate(${a._gira}deg) scale(${a._esc})`; }
      else if(g && o.esp!=null && (a._gira||a._esc)) g.style.transform=`${o.esp?'scaleX(-1) ':''}rotate(${a._gira||0}deg) scale(${a._esc||1})`;
      if(o.clase!=null){ if(a._clase) a.classList.remove(...a._clase.split(' ')); a._clase=o.clase; if(o.clase) a.classList.add(...o.clase.split(' ')); }
      return a;
    }
    const limpiarRelojes=()=>{ relojes.forEach(clearTimeout); relojes.clear(); espera=[]; };
    /* cuenta sólo el tiempo en que el juego no está en pausa (así sigue acompasado con las esperas del juego) */
    function luego(ms, que){
      const mi=nPlano; let r=Math.max(0, ms)/vel(), antes=performance.now(), t;
      const paso=()=>{ relojes.delete(t); if(!vivoAp || mi!==nPlano) return;
        const ya=performance.now(); if(!enPausa()) r-=Math.min(120, ya-antes); antes=ya;
        if(r<=0){ typeof que==='function' ? que(api) : plano(que); return; }
        t=setTimeout(paso, Math.min(50, Math.max(4, r))); relojes.add(t); };
      t=setTimeout(paso, Math.min(50, r)); relojes.add(t); return t;
    }
    function estado(p, o){
      for(const k in (p.clima||{})) raiz.dataset[k]=p.clima[k];
      if(p.luz) raiz.dataset.luz=p.luz;
      for(const id in actores) if(!(p.act && id in p.act)) actores[id].hidden=true;
      for(const id in (p.act||{})){ const q=deVista(p.act[id]), a=actor(id);
        if(!o.suave){ a.style.zIndex=''; a._gira=0; a._esc=1; const g=a.querySelector('.ap-gira'); if(g) g.style.transform=''; a.style.opacity=''; if(!q.clase) poner(id,{clase:''}); if(q.esp==null) a.classList.remove('esp'); }
        poner(id, RM() && q.a ? Object.assign({}, q, q.a) : q, o.suave||0); }
    }
    function plano(n, o={}){
      const p=def.planos[n]; if(!p || !vivoAp) return api;
      limpiarRelojes(); nPlano=n; raiz.dataset.plano=n;
      const suave=!RM() && (o.suave!=null ? o.suave : p.suave)/vel() || 0;
      if(!suave){ raiz.classList.add('ap-corte'); estado(p,{}); encuadrar(vista(p, RM()), 0); void raiz.offsetWidth; raiz.classList.remove('ap-corte'); }
      else { estado(p,{suave}); encuadrar(vista(p), suave, p.curva); }
      const mover=()=>{ if(!vivoAp || nPlano!==n || RM()) return;
        if(p.a) encuadrar(vista(p, true), (p.a.ms||3000)/vel(), p.a.curva||'ease-in-out');
        for(const id in (p.act||{})){ const q=deVista(p.act[id]); if(q.a) poner(id, q.a, (q.a.ms||1500)/vel()); } };
      if(p.a || Object.values(p.act||{}).some(q=>q.a)){ if(suave) luego(suave*vel(), mover); else requestAnimationFrame(()=>requestAnimationFrame(mover)); }
      if(p.al) p.al(api);
      (p.luego||[]).forEach(([ms,f])=>luego(ms, f));
      /* la frase que ya está sonando sigue teniendo a su hablante marcado en el plano nuevo */
      if(hablante) marcar(hablante, true);
      return api;
    }
    let hablante=null;
    function marcar(quien, si){
      for(const id in actores){ const a=actores[id]; if(!a.dataset.quien) continue;
        const le=!!(si && (a.dataset.quien===quien || a._P?.hablaDe?.[quien]) && !a.hidden && !a._P?.mudo);
        /* el estado propio va aparte del atributo: en 2.º el Gesto del juego también pone y saca data-habla en todo [data-quien] */
        if(le===!!a._habla && le===!!a.dataset.habla) continue;
        a._habla=le; if(le) a.dataset.habla=quien; else delete a.dataset.habla;
        if(a._pose) figura(a, a._pose); }
    }
    /* el color de arriba de cada lienzo del juego (ver .ap-lienzo::before); se vuelve a medir porque se pinta al cargar */
    function tope(){ if(!vivoAp) return; for(const l of raiz.querySelectorAll('.ap-lienzo')){ const cv=l.querySelector('canvas'); if(!cv || !cv.width) continue;
      try{ const d=cv.getContext('2d').getImageData(cv.width>>1,0,1,1).data; if(d[3]>200) l.style.setProperty('--ap-tope', `rgb(${d[0]},${d[1]},${d[2]})`); }catch(e){} } }
    [60, 500, 1800].forEach(ms=>setTimeout(tope, ms));
    let eraV=null;
    const alGirar=()=>{ if(!vivoAp || nPlano==null) return; const v=vertical(); setTimeout(tope, 450);
      if(eraV!==null && v!==eraV){ eraV=v; const p=def.planos[nPlano]; raiz.classList.add('ap-corte'); estado(Object.assign({}, p, {act:Object.fromEntries(Object.entries(p.act||{}).map(([k,q])=>{ q=deVista(q); return [k, q.a ? Object.assign({}, q, q.a) : q]; }))}), {}); encuadrar(vista(p, true), 0); void raiz.offsetWidth; raiz.classList.remove('ap-corte'); return; }
      eraV=v; raiz.classList.add('ap-corte'); encuadrar(cam, 0); void raiz.offsetWidth; raiz.classList.remove('ap-corte'); };
    let ro=null; try{ ro=new ResizeObserver(alGirar); ro.observe(raiz); }catch(e){ addEventListener('resize', alGirar); }
    /* PAUSAR también frena los movimientos de cámara y de actores, que son transiciones (animation-play-state no las alcanza) */
    let frenadas=null;
    const vigia=setInterval(()=>{ if(!vivoAp) return; const p=enPausa();
      if(p && !frenadas){ frenadas=raiz.getAnimations({subtree:true}).filter(x=>x.playState==='running'); frenadas.forEach(x=>{ try{ x.pause(); }catch(e){} }); raiz.classList.add('ap-pausa'); }
      else if(!p && frenadas){ frenadas.forEach(x=>{ try{ if(x.playState==='paused') x.play(); }catch(e){} }); frenadas=null; raiz.classList.remove('ap-pausa'); } }, 120);
    /* si el juego vacía la escena (cambio de pantalla), la apertura se desarma sola */
    const mo=new MutationObserver(()=>{ if(!raiz.isConnected) api.quitar(); }); mo.observe(padre, {childList:true});
    /* como luego(), pero cuenta desde que la frase empieza a sonar de verdad (con red lenta la grabación tarda en llegar) */
    function alSonar(ms, que){ const mi=nPlano, t0=Date.now();
      const ver=()=>{ if(!vivoAp || mi!==nPlano) return; if(tSuena>=t0 || Date.now()-t0>3000/vel()) luego(ms, que); else relojes.add(setTimeout(ver, 50)); }; ver(); }
    const api={ raiz, def, capas, actores, plano, luego, alSonar, poner, encuadrar, get n(){ return nPlano; }, vertical,
      voz(quien, si){ hablante=si ? quien : (hablante===quien || quien==null ? null : hablante); marcar(quien, si); if(!si && !hablante) marcar(null,false); },
      suena(){ tSuena=Date.now(); },
      quitar(){ if(!vivoAp) return; vivoAp=false; limpiarRelojes(); clearInterval(vigia); try{ ro && ro.disconnect(); mo.disconnect(); }catch(e){} raiz.remove(); if(actual===api) actual=null;
        if(document.documentElement.dataset.apertura===def.id) delete document.documentElement.dataset.apertura; } };
    actual=api; return api;
  }
  /* si el juego sacó la escena de la apertura por su cuenta (cambio de pantalla), ya no hay apertura */
  const viva=()=>{ if(actual && !actual.raiz.isConnected) actual.quitar(); return actual; };
  return { montar, get actual(){ return viva(); },
    voz(quien, si){ if(viva()) try{ actual.voz(quien, si); }catch(e){} },
    suena(){ if(viva()) actual.suena(); },
    /* ¿hay un actor de este personaje a la vista? (para que el juego no anime además otra cosa, como la cara de AYUDA) */
    tiene(quien){ return !!(viva() && Object.values(actual.actores).some(a=>(a.dataset.quien===quien || a._P?.hablaDe?.[quien]) && !a.hidden)); } };
})();
