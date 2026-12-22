'use strict';
/* Apertura de 2.º M2 · Misión en las alturas (item 256): al pie del ibapoy.
   Un ibapoy enorme pintado en una sola placa alta, de la raíz a la copa, para subir con la mirada hasta el papel
   enganchado y bajar con Yvytu hasta la rama baja. Atardecer de «Sol del palmar» filtrado por la copa (21/12, loop de
   diseño, P01; antes, media mañana): cielo violeta y naranja, manchas de sol doradas en el pasto y rayos entre las hojas. Guion, tabla de planos y decisiones: aperturas-cortometraje-2026-12-19/2g-m02.html.
   El mundo mide 2000 de ancho; el suelo está en y = 940 y la copa llega a y = −1100. El juego le pasa su papel y su higo
   de energía (actores.papel.html y actores.higo.html) para que sean los mismos dibujos de la partida. */
const AP_2G_M02 = (()=>{
  const R='recursos-2g-m02/img/', K='../arte/kit/personajes/', EK=100/456, EY=.66/2.3;
  const AX=250, AY=-1129, AW=1500, AH=2155;                 // la placa del ibapoy en el mundo
  const arbol=(fx,fy)=>[AX+fx*AW, AY+fy*AH];
  const KX=200, KY=952;                                      // Kapi, al pie, a la izquierda
  const YX=426, YY=585;                                      // Yvytu sentada en la rama baja (la del recorte del kit)
  const [RX,RY]=arbol(.80,.458);                             // la rama alta de la derecha, donde está al principio
  const [PX,PY]=arbol(.515,.105);                            // el papel, enganchado en la copa
  const HX=600, HY=604;                                      // el higo de energía, colgado de la rama baja
  const paj=(x,esp)=>({src:R+'ap-pajonal.webp', x, y:384, w:2000, css:esp?'transform:scaleX(-1)':''});
  const JUEGO=[650,662,1400], F=(fono,tableta)=>innerWidth*3<=innerHeight*2 ? fono : tableta;   /* item 275: con el celular parado, la cámara más cerca */
  const JV=()=>F([374,641,600],[440,400,860]);          // el encuadre del juego: Kapi abajo a la izquierda, Yvytu en la rama baja
  const PIES=w=>KY-.27*w*VISTA.EH/VISTA.W;              // con el celular parado, los pies de Kapi al 77 % del cuadro
  const fijos={papel:{x:PX, y:PY, z:5}, higo:{x:HX, y:HY, z:700}};
  const con=o=>Object.assign({}, fijos, o);
  const hojas=Array.from({length:9},(_,i)=>`<i style="left:${(i*211)%1500}px;animation-delay:${-(i*1.7)}s;animation-duration:${9+i%4*2}s"></i>`).join('');
  /* Propuesta 13 (22/12): el borde de la laguna del tablero asoma detrás de Kapi, al pie del pajonal, con sus camalotes. El
     agua y las plantas son las mismas del tablero: se pintan con js/escenario-camalotal.js y se recortan acá. */
  const LX0=-420, LY0=716, LW=1200, LH=170, LQ=1.5;
  const LEJOS='M-420 742C-300 733 -190 746 -60 738S180 748 330 739S520 741 610 752C668 757 690 768 662 780';
  const CERCA='C632 794 588 788 540 806C470 832 380 838 270 848C130 858 20 842 -110 851S-330 846 -420 852';
  function laguna(raiz){
    const capa=raiz.querySelector('[data-c="laguna"]'), tablero=document.createElement('div');
    if(!capa || typeof pintarCamalotal!=='function') return;
    pintarCamalotal(tablero, false, true, 'C', 497, {nitidez:LQ});
    const base=tablero.querySelector('canvas:not([class])'), agua=document.createElement('canvas'), p=new Path2D(LEJOS+CERCA+'Z');
    let c=agua.getContext('2d');
    agua.width=LW*LQ; agua.height=LH*LQ; agua.style.cssText=`left:${LX0}px;top:${LY0}px;width:${LW}px;height:${LH}px`;
    c.scale(LQ,LQ); c.translate(-LX0,-LY0); c.lineJoin='round';
    c.save(); c.clip(p); c.drawImage(base, 240*LQ, 372*LQ, 886*LQ, 112*LQ, LX0, 734, LW, 120); c.restore();
    /* la orilla, como la del tablero: filo de tinta finito y, del lado de acá, matas de pasto sueltas que tapan el borde */
    c.lineCap='round'; c.strokeStyle='#27402f'; c.lineWidth=2.6; c.stroke(p);
    const g=document.createElementNS('http://www.w3.org/2000/svg','path'); g.setAttribute('d','M662 780'+CERCA);
    let az=71; const r=(a,b)=>{ az=Math.imul(48271,az)>>>0; return a+(b-a)*az/4294967296; }, verdes=['#a9bf4c','#bfc85e','#8fae45','#cdd46a'];
    const hoja=(x,y,h,k,ancho,f)=>{ c.beginPath(); c.moveTo(x-ancho,y); c.quadraticCurveTo(x-ancho*.3+k*.3,y-h*.6,x+k,y-h); c.quadraticCurveTo(x+ancho+k*.3,y-h*.5,x+ancho,y); c.fillStyle=f; c.lineWidth=1.8; c.stroke(); c.fill(); };
    for(let l=0,L=g.getTotalLength();l<L;l+=r(16,62)){ const q=g.getPointAtLength(l), n=Math.round(r(3,6)), h=r(9,19);
      for(let i=0;i<n;i++){ const t=i-(n-1)/2; hoja(q.x+t*5, q.y+5, h*(1-Math.abs(t)*.17)*r(.85,1.1), t*3.4, 2.8, verdes[~~r(0,4)]); } }
    capa.append(agua);
    /* con el celular parado se ve más pasto debajo de los pies: matas sueltas del mismo trazo, que asoman por el borde de abajo */
    if(F(1,0)){ const m=document.createElement('canvas'); m.width=720*LQ; m.height=250*LQ; m.style.cssText='left:0;top:980px;width:720px;height:250px'; c=m.getContext('2d'); c.scale(LQ,LQ); c.translate(0,-980); c.lineJoin='round'; c.strokeStyle='#27402f';
      for(const [x,y,h] of [[92,1068,40],[318,1074,46],[40,1160,40],[236,1190,48],[448,1130,38],[560,1206,46],[640,1100,34]])
        for(let i=-3;i<4;i++) hoja(x+i*6, y+Math.abs(i), h*(1-Math.abs(i)*.16)*r(.85,1.1), i*5, 3.6, verdes[~~r(0,4)]);
      capa.append(m); }
    const flota=[...tablero.querySelectorAll('.aire-flota')], onda=[...tablero.querySelectorAll('.aire-onda')];
    /* [cuál, x, línea de agua, escala] */
    [[0,-10,800,.86],[1,430,806,.84],[0,592,775,.56]].forEach(([k,x,y,s],i)=>[[onda[k],232,26,6],[flota[k],226,125,112]].forEach(([o,w,h,alto],j)=>{
      if(!o) return; const d=document.createElement('canvas'); d.width=o.width; d.height=o.height; d.getContext('2d').drawImage(o,0,0);
      d.className=j?'ap-flota':'ap-onda'; d.style.cssText=`left:${x-w*s/2}px;top:${y-alto*s}px;width:${w*s}px;height:${h*s}px;animation-delay:${-i*1.7}s`; capa.append(d);
    }));
  }
  return {
    laguna,
    id:'2g-m02', u:2.3, mundo:{w:2000,h:1000}, ref:{h:[1000,560,2000], v:[1000,560,900]},
    velos:['filtrada'],
    capas:[
      {id:'cielo', p:.12, html:`<div class="ap-cielo-i"></div>`},
      {id:'lejos', p:.35, html:`<div class="ap-bajo-i"></div>`, img:[{src:R+'ap-lejos.webp', x:-420, y:196, w:1500}, {src:R+'ap-lejos.webp', x:1078, y:196, w:1500, css:'transform:scaleX(-1)'}, {src:R+'ap-lejos.webp', x:-1918, y:196, w:1500, css:'transform:scaleX(-1)'}]},
      {id:'suelo', p:1, html:`<div class="ap-suelo-i"></div><div class="ap-mancha" style="left:330px;top:905px;width:330px"></div><div class="ap-mancha m2" style="left:20px;top:985px;width:250px"></div><div class="ap-mancha m3" style="left:1230px;top:930px;width:380px"></div><div class="ap-mancha m2" style="left:420px;top:1090px;width:420px"></div><div class="ap-mancha" style="left:60px;top:1200px;width:300px"></div>`,
        img:[paj(0), paj(-1998,1), paj(1998,1)]},
      {id:'laguna', p:1},
      {id:'arbol', p:1, html:`<div class="ap-solcopa"></div><div class="ap-rayos"></div>`,
        img:[{src:R+'ap-rama.webp', x:YX-.152*789*.66+318*.66, y:YY-.75*333*.66+118*.66, w:471*.66}, {src:R+'ap-ibapoy.webp', x:AX, y:AY, w:AW}]},
      {id:'act', p:1},
      {id:'aire', p:1.05, html:`<div class="ap-hojitas">${hojas}</div>`},
      {id:'frente', p:1.2}
    ],
    actores:{ kapi:{quien:'kapi'}, kapiF:{capa:'frente'}, yvytu:{quien:'yvytu'},
      papel:{capa:'arbol', html:`<div class="ap-fig ap-papel"><span></span></div>`},
      higo:{html:`<div class="ap-fig ap-higo"><span></span></div>`} },
    poses:{
      'kapi.mira':{src:K+'kapi-mira.webp', w:296, h:464, e:EK, habla:{src:K+'kapi-habla-tira.webp', w:338, h:456, n:3}},
      'kapi.habla':{src:K+'kapi-habla.webp', w:338, h:456, e:EK, habla:{src:K+'kapi-habla-tira.webp', n:3}},
      'kapi.corre':{src:K+'kapi-corre.webp', w:368, h:448, e:EK},
      'kapi.espaldas':{src:K+'kapi-espaldas.webp', w:267, h:450, e:EK, mudo:true},
      /* la mona sola (el recorte del kit trae su rama: acá se usa sólo el cuadrado de la izquierda) */
      'yvytu.sola':{src:K+'yvytu-saluda.webp', w:333, h:333, n:789/333, e:EY, ax:.36, ay:.75, aire:true, mudo:true},
      /* sentada en la rama baja, con la rama de su recorte encima de la misma rama del árbol */
      'yvytu.rama':{src:K+'yvytu-saluda.webp', w:789, h:333, e:EY, ax:.152, ay:.75, aire:true, habla:{src:K+'yvytu-saluda-habla-tira.webp', n:3, durh:.4}}
    },
    planos:{
      /* 1 · plano general con la cámara baja: Kapi llega siguiendo el rastro y frena al pie del árbol */
      1:{luz:'tarde', clima:{rayos:0}, cam:[640,690,1500], get camV(){ return F([465,545,800],[470,560,1000]); }, a:{cam:[650,680,1420], get camV(){ return F([420,576,700],[470,550,960]); }, ms:2600, curva:'ease-out'},
         act:con({kapi:{pose:'kapi.corre', x:KX-330, y:KY, esp:true, clase:'trota', a:{x:KX, ms:1900, curva:'ease-out'}}}),
         luego:[[1950, ap=>ap.poner('kapi',{pose:'kapi.mira', clase:''})]]},
      /* 2 · contrapicado: la mirada sube de la raíz a la copa, donde flamea el papel a contraluz (vuelta 3: la cámara termina un poco más arriba y el papel queda en el cielo libre, no pegado a los botones de arriba) */
      2:{luz:'tarde', clima:{rayos:1}, cam:[1000,560,1300], camV:[1000,400,950], a:{cam:[1010,-850,1250], camV:[1010,-640,1100], ms:2300, curva:'cubic-bezier(.45,0,.25,1)'},
         act:con({kapi:{pose:'kapi.mira', x:KX, y:KY}, kapiF:{pose:'kapi.espaldas', x:900, y:1040, esc:1.35, v:{x:960, y:1180}}, yvytu:{pose:'yvytu.sola', x:RX, y:RY, esp:true}})},
      /* 3 · plano medio en la copa: Yvytu, entre los higos */
      3:{luz:'tarde', clima:{rayos:1}, cam:[RX-150,RY-150,1050], get camV(){ return F([RX-50,RY-134,500],[RX-110,RY-190,640]); }, a:{cam:[RX-170,RY-130,1000], get camV(){ return F([RX-50,RY-126,470],[RX-110,RY-170,620]); }, ms:1400, curva:'linear'},
         act:con({kapi:{pose:'kapi.mira', x:KX, y:KY}, yvytu:{pose:'yvytu.sola', x:RX, y:RY, esp:true, clase:'atenta'}})},
      /* 3b · baja de un salto hasta la rama baja, con la cámara que baja con ella (2,4 s) */
      31:{luz:'tarde', clima:{rayos:0}, suave:2400, curva:'cubic-bezier(.5,0,.4,1)', cam:JUEGO, get camV(){ return JV(); },
         act:con({kapi:{pose:'kapi.mira', x:KX, y:KY}, yvytu:{pose:'yvytu.sola', x:YX, y:YY, clase:'salta'}})},
      /* 4 · plano medio de Kapi, en picado suave: señala hacia arriba */
      4:{luz:'tarde', clima:{rayos:0}, cam:[KX+70,826,700], get camV(){ return F([KX,PIES(292),292],[KX,830,292]); }, a:{cam:[KX+76,822,670], get camV(){ return F([KX,PIES(282),282],[KX,826,282]); }, ms:5200, curva:'linear'},   /* vuelta 2: con el celular parado el cuadro se cierra sobre Kapi; antes asomaba Yvytu cortada en la esquina, debajo de AYUDA */
         act:con({kapi:{pose:'kapi.habla', x:KX, y:KY}, yvytu:{pose:'yvytu.rama', x:YX, y:YY}})},
      /* 5 · plano conjunto: es el encuadre del juego */
      5:{luz:'tarde', clima:{rayos:0}, cam:JUEGO, get camV(){ return JV(); },
         act:con({kapi:{pose:'kapi.mira', x:KX, y:KY}, yvytu:{pose:'yvytu.rama', x:YX, y:YY}})},
      /* 6 · primer plano de Yvytu */
      6:{luz:'tarde', clima:{rayos:0}, cam:[YX+60,YY-70,760], camV:[YX+56,YY-70,360],   /* vuelta 2: parado, sólo Yvytu (antes asomaba media cabeza de Kapi en la esquina de abajo) */
         act:con({kapi:{pose:'kapi.mira', x:KX, y:KY}, yvytu:{pose:'yvytu.rama', x:YX, y:YY}})},
      /* 7 · detalle del higo de energía, que brilla; el plano se abre y queda listo para el tablero */
      7:{luz:'tarde', clima:{rayos:0, higo:1}, cam:[HX-50,HY-52,690],   /* vuelta 4: un poco más abierto y más alto, para que la cabeza de Yvytu no quede cortada por la barra de arriba */
         camV:[HX-60,HY-10,440], a:{cam:JUEGO, get camV(){ return JV(); }, ms:3600, curva:'cubic-bezier(.5,0,.3,1)'},
         act:con({kapi:{pose:'kapi.mira', x:KX, y:KY}, yvytu:{pose:'yvytu.rama', x:YX, y:YY}})}
    },
    css:`
/* la apertura va por encima de la escena del juego, que ya está armada debajo para que el pase no tenga salto */
#escena>.ap[data-ap="2g-m02"]{z-index:20;transition:opacity .7s ease}
.ap[data-ap="2g-m02"].ap-sale{opacity:0}
/* atardecer de «Sol del palmar», el cielo del juego: violeta arriba, rosa y naranja hacia el horizonte */
.ap-cielo-i{left:-6000px;top:-9000px;width:14000px;height:13000px;background:linear-gradient(180deg,#a987c4 0,#a987c4 7900px,#c48192 8450px,#ec8d79 8900px,#fc9c70 9180px,#fdc070 9370px,#fde29a 9470px,#fde29a 100%)}
/* debajo de la franja lejana, el verde claro del estero abierto (se ve desde la copa) */
.ap-bajo-i{left:-6000px;top:484px;width:14000px;height:5000px;background:linear-gradient(180deg,#d9c878 0,#cdd070 300px,#bfc85e 900px)}
.ap[data-ap="2g-m02"] .ap-capa[data-c="lejos"] img{filter:sepia(.55) saturate(1.5) hue-rotate(-18deg) brightness(.98);opacity:.92}
.ap-suelo-i{left:-6000px;top:955px;width:14000px;height:5000px;background:#bfc85e}
/* manchas de sol en el pasto, que respiran apenas */
.ap-mancha{height:70px;background:radial-gradient(closest-side,#ffd98ac7,#ffd98a55 55%,#ffd98a00);animation:ap-mancha 5.5s ease-in-out infinite alternate}
.ap-mancha.m2{animation-duration:7s;animation-delay:-2s}.ap-mancha.m3{animation-duration:6.2s;animation-delay:-3.5s}
@keyframes ap-mancha{from{opacity:.55;scale:.94 1}to{opacity:1;scale:1.05 1}}
/* el sol queda detrás de la copa: un resplandor y, en el contrapicado, rayos entre las hojas */
.ap-solcopa{left:${PX-560}px;top:${PY-520}px;width:1120px;height:1120px;border-radius:50%;background:radial-gradient(closest-side,#fff1c4 0 22%,#ffd98acc 38%,#ffb96a55 62%,#ffb96a00)}
.ap-rayos{left:${PX-1100}px;top:${PY-1100}px;width:2200px;height:2200px;border-radius:50%;opacity:0;transition:opacity 1.2s;
  background:repeating-conic-gradient(from 8deg,#ffe2a000 0 9deg,#ffe2a0a6 12deg 15deg,#ffe2a000 18deg 31deg);
  -webkit-mask:radial-gradient(closest-side,#000 18%,#0000 78%);mask:radial-gradient(closest-side,#000 18%,#0000 78%);animation:ap-rayos 60s linear infinite}
.ap[data-rayos="1"] .ap-rayos{opacity:.75}
@keyframes ap-rayos{to{rotate:40deg}}
/* la luz de la tarde sobre todo el cuadro: violeta arriba y dorado abajo, como en el tablero */
.ap-velo.filtrada{background:linear-gradient(180deg,#b98ac9,#f5a184 45%,#fbc36a)}
.ap[data-ap="2g-m02"][data-luz="tarde"] .ap-velo.filtrada{opacity:.22;mix-blend-mode:multiply}
.ap-flota{animation:ap-flota 5.6s ease-in-out infinite alternate}
.ap-onda{animation:ap-onda 5.6s ease-in-out infinite alternate}
@keyframes ap-flota{from{translate:-3px 0;rotate:-.6deg}to{translate:3px 2px;rotate:.6deg}}
@keyframes ap-onda{from{opacity:.5}to{opacity:1}}
/* hojitas que caen de la copa */
.ap-hojitas{left:250px;top:-700px;width:1500px;height:1700px}
.ap-hojitas i{position:absolute;top:0;width:16px;height:9px;border-radius:0 100% 0 100%;background:#6fa83e;border:2px solid #2e562d;opacity:0;animation:ap-hojita 10s linear infinite}
@keyframes ap-hojita{0%{translate:0 0;rotate:0deg;opacity:0}8%{opacity:.95}50%{translate:70px 800px;rotate:200deg}92%{opacity:.95}100%{translate:-30px 1620px;rotate:420deg;opacity:0}}
/* el papel enganchado en la copa flamea y brilla a contraluz */
.ap-papel{left:-36px;top:-27px;width:72px;height:54px;transform-origin:10% 50%;animation:ap-flamea 1.5s ease-in-out infinite alternate;filter:drop-shadow(0 0 12px #fff6c4) drop-shadow(0 0 26px #fff3b0)}
.ap-papel svg{width:100%;height:100%;display:block;overflow:visible}
.ap-papel span{position:absolute;inset:8px 6px;background:#F7E9C6;border:3px solid #9C7A57;rotate:-6deg}
.ap-papel svg+span{display:none}
@keyframes ap-flamea{from{rotate:-9deg;scale:1 1}to{rotate:7deg;scale:.94 1.03}}
/* el higo de energía: verde, colgado de la rama baja; en el plano 7 toma brillo propio */
.ap-higo{left:-30px;top:-10px;width:60px;height:72px;transform-origin:50% -10%;animation:ap-pendula 3.8s ease-in-out infinite alternate}
.ap-higo svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.ap-higo span{position:absolute;left:8px;top:10px;width:44px;height:58px;border-radius:50% 50% 50% 50%/38% 38% 62% 62%;background:#9CCB5A;border:3px solid #2E562D}
.ap-higo svg~span{display:none}
@keyframes ap-pendula{from{rotate:-4deg}to{rotate:4deg}}
.ap[data-higo="1"] .ap-higo{filter:drop-shadow(0 0 8px #F6D27A) drop-shadow(0 0 18px #FFE7A0);animation:ap-pendula 3.8s ease-in-out infinite alternate,ap-brilla 1.1s ease-in-out infinite alternate}
@keyframes ap-brilla{from{scale:1}to{scale:1.12}}
/* Kapi llega al trote; Yvytu, atenta arriba; el salto de rama a rama */
.ap[data-ap="2g-m02"] .ap-a.trota>.ap-gira>.ap-fig{animation:ap-trota .34s ease-in-out infinite alternate}
@keyframes ap-trota{to{transform:translateY(-9px) rotate(2deg)}}
.ap[data-ap="2g-m02"] .ap-a.atenta>.ap-gira>.ap-fig{animation:ap-atenta 1.1s ease-in-out infinite alternate}
@keyframes ap-atenta{to{transform:translateY(-4px) rotate(-3deg)}}
/* vuelta 4: baja al ritmo de la cámara (con un saltito al arrancar); antes se quedaba arriba y salía del cuadro */
.ap[data-ap="2g-m02"] .ap-a.salta{transition:left var(--ms) cubic-bezier(.3,0,.5,1),top var(--ms) cubic-bezier(.45,-.22,.42,1)}
/* sentada en la rama no lleva sombra de suelo */
.ap[data-ap="2g-m02"] .ap-a[data-id="papel"]>.ap-sombra,.ap[data-ap="2g-m02"] .ap-a[data-id="higo"]>.ap-sombra{display:none}
`
  };
})();
