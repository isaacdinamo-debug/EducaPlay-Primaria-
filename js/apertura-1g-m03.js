'use strict';
/* Apertura de 1.º M3 · En el camalotal (item 256): «El viaje de Itá», la orilla antes del viaje.
   Una laguna enorme y un Kapi chiquito: atardecer de «Sol del palmar» (propuesta P01, 21/12; antes, mañana despejada), el agua como un espejo. Itá espera en la
   orilla desde el plano 1 con la laguna a sus espaldas, Tatarendy ya está en el aire y, del otro lado, la botella brilla
   sobre un embalsado. Guion, tabla de planos y decisiones: aperturas-cortometraje-2026-12-19/1g-m03.html.
   La orilla es de estero (pasto húmedo, barro y juncos), nunca arena. El mundo mide 2000 × 1000; el horizonte, y = 440. */
const AP_1G_M03 = (()=>{
  const R='recursos-1g-m03/img/', K='../arte/kit/personajes/', EK=100/456, ET=75/348, EI=.37;
  const lejos=(x,esp)=>({src:R+'ap-lejos.webp', x, y:318, w:2000, css:esp?'transform:scaleX(-1)':''});
  const orilla=(x,esp)=>({src:R+'ap-orilla.webp', x, y:496, w:2000, css:esp?'transform:scaleX(-1)':''});
  const mata=(f,x,y,w,esp)=>({src:R+f, x, y, w, css:esp?'transform:scaleX(-1)':''});
  const nube=(x,y,w,o=1)=>`<div class="ap-nube" style="left:${x}px;top:${y}px;width:${w}px;height:${w*.3}px;opacity:${o}"></div>`;
  const KX=700, KY=884;            // Kapi en la orilla
  const IX=1180, IY=868;           // Itá en la orilla, mirando a Kapi, con la laguna a sus espaldas
  const NX=1235, NY=716;           // Itá a flote, cerca de la orilla (vuelta 5: 26 más adentro, la espuma ya no se pinta sobre el pasto)
  const BX=1345, BY=497;           // el embalsado lejano de la botella
  /* con el celular parado los tres van más juntos, para que entren a lo ancho */
  const KXV=760, IXV=1130, NXV=1130, BXV=1215;
  const isla={isla:{x:BX, y:BY, z:1, v:{x:BXV}}, botella:{x:BX+6, y:BY-13, z:2, v:{x:BXV+6}}, destello:{x:BX+2, y:BY-50, z:3, v:{x:BXV+2}}};
  const con=(o)=>Object.assign({}, isla, o);
  const kapi=(pose)=>({pose, x:KX, y:KY, v:{x:KXV}});
  /* vuelta 3: en los planos 6 y 7, con el celular parado, Kapi va 30 más adentro (tocaba el borde izquierdo) */
  const kapiV6=(pose)=>({pose, x:KX, y:KY, v:{x:KXV+30}});
  const ita=(pose, o={}, ov={})=>Object.assign({pose, x:IX, y:IY, esp:true, v:Object.assign({x:IXV}, ov)}, o);
  /* vuelta 4: la botonera no tapa a nadie. Apaisado, los planos se abren y suben; el celular acostado (más bajo) lleva su propio encuadre */
  /* item 275: el celular parado lleva su propio encuadre (los pies a tres cuartos del cuadro); la tableta parada conserva el suyo */
  const F=(fono,tableta)=>innerWidth*3<=innerHeight*2?fono:tableta;
  const bajo=()=>innerWidth>innerHeight*1.9;
  return {
    id:'1g-m03', u:2.3, mundo:{w:2000,h:1000}, ref:{h:[1000,560,2000], v:[1000,560,900]},
    velos:['leche'],
    capas:[
      {id:'cielo', p:.12, html:`<div class="ap-cielo-m"></div><div class="ap-sol"></div>${nube(300,190,320,.75)}${nube(1380,120,260,.6)}${nube(-380,260,240,.6)}${nube(1900,250,220,.55)}`},
      {id:'lejos', p:.3, html:`<div class="ap-agua"></div><div class="ap-calima"></div>`, img:[lejos(0), lejos(-1998,1), lejos(1998,1)]},
      {id:'espejo', p:.5, html:`<div class="ap-reflejo"></div>`},
      {id:'flot', p:.7, img:[
        {src:R+'ap-camalote.webp', x:420, y:560, w:230, clase:'ap-flota'}, {src:R+'ap-camalote-2.webp', x:1640, y:600, w:120, clase:'ap-flota f2'},
        {src:R+'ap-camalote-2.webp', x:150, y:640, w:140, clase:'ap-flota f3'}, {src:R+'ap-camalote.webp', x:1830, y:520, w:170, clase:'ap-flota f2', css:'transform:scaleX(-1)'}]},
      /* la botella va a profundidad 1 para que el acercamiento del plano 2 llegue hasta ella; por eso sólo está en los
         planos abiertos (1, 2 y 9): en los cercanos quedaría despegada del horizonte */
      {id:'isla', p:1},
      {id:'orilla', p:1, html:`<div class="ap-suelo"></div>`, img:[orilla(0), orilla(-1998,1), orilla(1998,1),
        /* matas del pastizal más abajo de la orilla: sólo se ven con el celular parado, donde entra mucho más suelo */
        mata('ap-paja.webp',610,1130,170), mata('ap-junco.webp',1290,1090,150), mata('ap-paja.webp',1080,1330,190,1), mata('ap-junco.webp',700,1420,170,1), mata('ap-paja.webp',1380,1520,170),
        /* vuelta 5: matas al pie del plano abierto (apaisado): la orilla pintada termina ahí y dejaba una franja lisa que cortaba los juncos */
        mata('ap-paja.webp',-60,940,210), mata('ap-paja.webp',110,965,190,1), mata('ap-paja.webp',285,1000,140), mata('ap-paja.webp',1590,1000,140,1), mata('ap-paja.webp',1715,962,190), mata('ap-paja.webp',1880,935,210,1)]},
      {id:'act', p:1}, {id:'frente', p:1.18}
    ],
    actores:{ kapi:{quien:'kapi'}, kapiF:{quien:'kapi', capa:'frente'}, ita:{quien:'ita'}, tata:{quien:'tata'},
      isla:{capa:'isla', html:`<img class="ap-fig ap-flota" src="../arte/kit/apoyos/embalsado.webp" alt="" style="left:-80px;top:-27px;width:160px">`},
      botella:{capa:'isla', html:`<img class="ap-fig ap-botella" src="../arte/kit/objetos/botella.webp" alt="" style="left:-13px;top:-46px;width:26px">`},
      destello:{capa:'isla', html:`<div class="ap-fig ap-destello"></div>`},
      chapuzon:{html:`<div class="ap-fig ap-chapuzon"><i></i><i></i><i></i><i></i><i></i></div>`},
      estela:{html:`<div class="ap-fig ap-estela"></div>`} },
    poses:{
      'kapi.mira':{src:K+'kapi-mira.webp', w:296, h:464, e:EK, habla:{src:K+'kapi-habla-tira.webp', w:338, h:456, n:3}},
      'kapi.espaldas':{src:K+'kapi-espaldas.webp', w:267, h:450, e:EK},
      'kapi.corre':{src:K+'kapi-corre.webp', w:368, h:448, e:EK},
      'ita.tierra':{src:K+'ita-tierra.webp', w:681, h:259, e:EI, sombra:.9, habla:{src:K+'ita-tierra-habla-tira.webp', n:3, durh:.5}},
      'ita.saluda':{src:K+'ita-tierra-saluda.webp', w:681, h:257, e:EI, sombra:.9},
      'ita.vuelta':{src:K+'ita-tierra-vuelta.webp', w:613, h:351, e:EI, sombra:.8, ay:.9},
      'ita.nada':{src:K+'ita-nada.webp', w:680, h:179, e:EI, agua:true, sombra:1.05},
      /* 20/12 (item 258): sobre Itá habla el que suena, con la tira del viaje (5 cuadros: cerrada, Kapi a medio abrir y abierta, Itá a medio abrir y abierta) */
      'ita.kapi':{src:K+'ita-kapi-grande.webp', w:680, h:426, e:EI, agua:true, sombra:1.05,
        hablaDe:{kapi:{src:K+'ita-kapi-grande-habla-tira.webp', n:5, de:0, a:2, durh:.5}, ita:{src:K+'ita-kapi-grande-habla-tira.webp', n:5, de:3, a:4, durh:.5}}},   /* 20/12 (item 244): Kapi más grande sobre Itá, el mismo dibujo que en el viaje */
      'tata.vuelo':{src:K+'tatarendy-vuelo.webp', w:620, h:600, n:3, e:ET, corre:true, dur:.3, ax:.42, ay:.55, aire:true,
        habla:{src:K+'tatarendy-vuelo-habla-tira.webp', w:558, h:487, n:6, ax:.419, ay:.598, durh:.6}}
    },
    planos:{
      /* 1 · gran plano general: la laguna ancha, Kapi chiquito de espaldas, Itá esperando, Tatarendy lejos */
      1:{luz:'clara', cam:[1000,560,2000], get camV(){ return F([1055,498,780],[1010,590,860]); },
         act:con({kapi:kapi('kapi.espaldas'), ita:ita('ita.tierra'),
           tata:{pose:'tata.vuelo', x:1450, y:250, esc:.5, clase:'planea', v:{x:1250, y:170}}})},
      /* 2 · la mirada cruza la laguna hasta la botella (sigue desde el plano 1, sin corte) */
      2:{luz:'clara', suave:3400, curva:'cubic-bezier(.45,0,.3,1)', cam:[BX,BY-34,430], camV:[BXV,BY-125,250], a:{cam:[BX,BY-36,390], camV:[BXV,BY-123,236], ms:2600, curva:'linear'},
         act:con({kapi:kapi('kapi.espaldas'), ita:ita('ita.tierra')})},
      /* 3 · Kapi en la orilla, de tres cuartos; Itá, quieto, al borde del cuadro */
      3:{luz:'clara', get cam(){ return bajo()?[840,750,760]:[840,765,720]; }, get camV(){ return F([850,668,430],[850,770,430]); }, a:{get cam(){ return bajo()?[845,750,740]:[845,765,700]; }, get camV(){ return F([854,672,414],[854,770,414]); }, ms:3800, curva:'linear'},
         act:{kapi:kapi('kapi.mira'), ita:ita('ita.tierra')}},
      /* 4 · el saludo de Itá, por encima del hombro de Kapi */
      4:{luz:'clara', get cam(){ return bajo()?[1070,752,730]:[1070,760,680]; }, get camV(){ return F([1085,610,540],[1085,780,540]); },
         act:{ita:ita('ita.saluda'), kapiF:{pose:'kapi.espaldas', x:800, y:1040, esc:1.25, v:{x:830, y:1010, esc:1.1}}}},
      /* 5 · plano de conjunto: Itá le ofrece el lomo */
      5:{luz:'clara', cam:[960,760,1000], get camV(){ return F([1050,492,770],[1050,770,770]); }, a:{cam:[972,756,950], get camV(){ return F([1056,498,745],[1056,768,745]); }, ms:3000, curva:'linear'},
         act:{kapi:kapi('kapi.mira'), ita:ita('ita.tierra')}},
      /* 6 · Itá se da vuelta y se zambulle (3 s, como en los docentes; el chapuzón suena a los 2,2 s) */
      6:{luz:'clara', get cam(){ return bajo()?[1080,650,1400]:[1080,690,1340]; }, get camV(){ return F([1090,473,800],[1090,750,800]); },
         act:{kapi:kapiV6('kapi.mira'), ita:ita('ita.vuelta', {x:IX+40, a:{x:IX+150, y:IY-66, ms:1500, curva:'ease-in'}}, {x:IXV+30, a:{x:IXV+90, y:IY-66, ms:1500, curva:'ease-in'}})},
         luego:[[1500, ap=>ap.poner('ita',{pose:'ita.vuelta', x:(ap.vertical()?IXV+170:IX+300), y:IY-150, gira:16, esc:.9, clase:'hunde'}, 700)],
                [2200, ap=>{ ap.poner('chapuzon',{x:(ap.vertical()?IXV+160:IX+290), y:NY, clase:'salta'}); ap.poner('ita',{op:0}, 200); }]]},
      /* 7 · asoma pegado a la orilla, salpicando (1,3 s), y Kapi salta a su lomo (0,75 s) */
      7:{luz:'clara', get cam(){ return bajo()?[1080,650,1400]:[1080,690,1340]; }, get camV(){ return F([1090,473,800],[1090,750,800]); },
         act:{kapi:kapiV6('kapi.mira'), ita:{pose:'ita.nada', x:NX, y:NY+34, esp:true, clase:'asoma', a:{y:NY, ms:500, curva:'ease-out'}, v:{x:NXV}},
           chapuzon:{x:NX-60, y:NY+4, clase:'salta', v:{x:NXV-60}}},
         luego:[[1300, ap=>ap.poner('kapi',{pose:'kapi.corre', x:(ap.vertical()?NXV:NX)+30, y:NY-70, clase:'brinca', z:900}, 750)]]},
      /* 7b · Kapi ya está sentado en el lomo */
      71:{luz:'clara', get cam(){ return bajo()?[1080,650,1400]:[1080,690,1340]; }, get camV(){ return F([1090,473,800],[1090,750,800]); },
         act:{ita:{pose:'ita.kapi', x:NX, y:NY, esp:true, v:{x:NXV}}, chapuzon:{x:NX+20, y:NY+4, clase:'salta chico', v:{x:NXV+20}}}},
      /* 8 · contrapicado: Tatarendy pasa por encima de los dos, hablando */
      8:{luz:'clara', get cam(){ return bajo()?[1260,534,1120]:[1260,520,1010]; }, get camV(){ return F([NXV,350,760],[NXV-10,560,600]); }, a:{get cam(){ return bajo()?[1256,532,1090]:[1256,518,980]; }, get camV(){ return F([NXV,356,735],[NXV-14,556,580]); }, ms:3400, curva:'linear'},
         act:{ita:{pose:'ita.kapi', x:NX, y:NY, esp:true, v:{x:NXV}},
           tata:{pose:'tata.vuelo', x:1560, y:475, esc:.8, a:{x:1470, y:450, ms:3300, curva:'ease-out'}, v:{x:NXV+190, get y(){ return F(215,300); }, esc:.85, a:{x:NXV+10, get y(){ return F(275,370); }, ms:3300, curva:'ease-out'}}}}},
      /* 9 · el plano del principio, ahora con los tres en camino hacia la botella */
      9:{luz:'clara', cam:[1000,560,2000], get camV(){ return F([1055,498,780],[1010,590,860]); },
         act:con({ita:{pose:'ita.kapi', x:NX, y:NY, a:{x:NX+760, y:NY-70, ms:3000, curva:'ease-in'}, v:{x:NXV, a:{x:NXV+420, y:NY-60, ms:3000, curva:'ease-in'}}},
           estela:{x:NX-150, y:NY, a:{x:NX+610, y:NY-70, ms:3000, curva:'ease-in'}, v:{x:NXV-150, a:{x:NXV+270, y:NY-60, ms:3000, curva:'ease-in'}}},
           tata:{pose:'tata.vuelo', x:1490, y:415, esc:.7, esp:true, a:{x:2330, y:425, ms:2400, curva:'ease-in'}, v:{x:1150, y:300, a:{x:1700, y:230, ms:2400, curva:'ease-in'}}}})}
    },
    css:`
.ap[data-ap="1g-m03"]{--h:440px}
/* Propuesta P01 (aprobada por Isaac el 21/12): la luz es el atardecer de «Sol del palmar», la misma de la portada y del viaje.
   El cielo es el del juego (lila arriba, durazno y dorado en el horizonte), el sol está bajo detrás de la otra orilla y el
   agua, quieta como un espejo, repite el cielo. Item 275: el sol va a la derecha, como en el viaje (antes, a la izquierda);
   --sol es su centro, a la derecha de la botella, y lo siguen su brillo en el agua y las sombras de contacto. Los dibujos son los mismos: sólo cambia la luz (cielo, agua, filtros y velo). */
.ap-cielo-m{left:-6000px;top:-6000px;width:14000px;height:6460px;background:linear-gradient(180deg,#a987c4 0,#a987c4 calc(100% - 1100px),#c48192 calc(100% - 700px),#ec8d79 calc(100% - 420px),#fc9c70 calc(100% - 230px),#fdc070 calc(100% - 90px),#fde29a 100%)}
.ap[data-ap="1g-m03"]{--sol:1500px}
.vertical .ap[data-ap="1g-m03"]{--sol:1320px}
.ap-sol{left:calc(var(--sol) - 150px);top:270px;width:300px;height:300px;border-radius:50%;background:radial-gradient(closest-side,#fffbe2 0 30%,#fff3b4cc 42%,#ffe69a55 64%,#ffe69a00)}
.ap-nube{border-radius:999px;--n:#ffd9b8;background:radial-gradient(60% 120% at 30% 100%,var(--n) 0 60%,#ffd9b800 62%),radial-gradient(50% 150% at 62% 100%,var(--n) 0 60%,#ffd9b800 62%),radial-gradient(40% 90% at 85% 100%,var(--n) 0 60%,#ffd9b800 62%);animation:ap-deriva 90s linear infinite alternate}
@keyframes ap-deriva{to{translate:120px 0}}
.ap-agua{left:-6000px;top:436px;width:14000px;height:6000px;background:linear-gradient(180deg,#fde3a4 0,#f9bd86 46px,#e69c8c 170px,#a98da6 360px,#6c96a0 560px)}
/* la calima del horizonte: una franja clara, quieta, que separa la otra orilla del agua */
.ap-calima{left:-6000px;top:404px;width:14000px;height:70px;background:linear-gradient(180deg,#ffe9b800,#ffe9b8a6 50%,#ffe9b800)}
.ap-reflejo{left:-600px;top:478px;width:3200px;height:270px;background:repeating-linear-gradient(180deg,#fff1c800 0 30px,#fff1c866 30px 33px,#fff1c800 33px 74px);-webkit-mask:radial-gradient(55% 100% at calc(var(--sol) + 600px) 0,#000 20%,#0000 78%);mask:radial-gradient(55% 100% at calc(var(--sol) + 600px) 0,#000 20%,#0000 78%);animation:ap-riza 9s ease-in-out infinite alternate}
@keyframes ap-riza{to{translate:20px 2px}}
.ap-suelo{left:-6000px;top:990px;width:14000px;height:5000px;background:#c2cd6e}
/* los dibujos pintados de mañana reciben la luz baja: la otra orilla, a contraluz; el pasto de la orilla y lo que flota, apenas dorados (siguen verdes: es estero) */
.ap[data-ap="1g-m03"] .ap-capa[data-c="lejos"] img{filter:sepia(.5) saturate(1.3) hue-rotate(-18deg) brightness(.92)}
.ap[data-ap="1g-m03"] .ap-capa:is([data-c="orilla"],[data-c="flot"]) img,.ap[data-ap="1g-m03"] .ap-a[data-id="isla"] img{filter:sepia(.24) saturate(1.14) brightness(.97)}
.ap-flota{animation:ap-flota 6.5s ease-in-out infinite alternate}.ap-flota.f2{animation-duration:7.7s;animation-delay:-2s}.ap-flota.f3{animation-duration:5.8s;animation-delay:-1s}
@keyframes ap-flota{to{translate:4px 3px}}
.ap-velo.leche{background:linear-gradient(180deg,#ffb45a,#ff9a4a);mix-blend-mode:multiply}
.ap[data-luz="clara"] .ap-velo.leche{opacity:.12}
/* Itá es largo y bajo: su sombra de contacto, más chata */
.ap-a[data-id="ita"]:not(.agua)>.ap-sombra::before{height:calc(var(--sw) * .075);top:calc(var(--sw) * -.035)}
/* el sol bajo, atrás y a la derecha: la sombra cae apenas hacia la izquierda, sin despegarse de las patas */
.ap[data-ap="1g-m03"] .ap-a:not(.agua)>.ap-sombra::before{margin-left:calc(var(--sw) * -.05)}
.ap-botella{rotate:-16deg;transform-origin:50% 100%}
.ap-destello{left:-17px;top:-17px;width:34px;height:34px;background:radial-gradient(closest-side,#fff 0 14%,#fffbd0cc 32%,#fff6a800 70%),conic-gradient(from 0deg,#fff0 0 40deg,#fff 45deg,#fff0 50deg 130deg,#fff 135deg,#fff0 140deg 220deg,#fff 225deg,#fff0 230deg 310deg,#fff 315deg,#fff0 320deg);border-radius:50%;animation:ap-titila 1.1s ease-in-out infinite alternate}
@keyframes ap-titila{from{transform:scale(.55) rotate(0);opacity:.6}to{transform:scale(1.15) rotate(24deg);opacity:1}}
.ap[data-plano="1"] .ap-destello,.ap[data-plano="9"] .ap-destello{left:-30px;top:-30px;width:60px;height:60px}
.ap-a.planea>.ap-gira{animation:ap-planea 3.4s ease-in-out infinite alternate}
@keyframes ap-planea{from{translate:0 -10px}to{translate:-60px 14px}}
.ap-a.brinca{transition:left var(--ms) linear,top var(--ms) cubic-bezier(.3,-1.1,.6,1)}
.ap-a.hunde{transition:left var(--ms) ease-in,top var(--ms) ease-in,opacity .2s ease}
.ap-a.asoma>.ap-gira>.ap-fig{animation:ap-mece 1.3s ease-in-out infinite alternate}
@keyframes ap-mece{to{transform:translateY(5px) rotate(-1deg)}}
/* chapuzón: gotas que saltan y un anillo que se abre en el agua */
.ap-chapuzon{left:0;top:0;width:0;height:0}
.ap-chapuzon::before{content:"";position:absolute;left:-90px;top:-13px;width:180px;height:26px;border-radius:50%;border:5px solid #fff;opacity:0}
.ap-chapuzon i{position:absolute;left:-7px;top:-14px;width:14px;height:20px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:#fff;opacity:0}
.ap-a.salta .ap-chapuzon::before{animation:ap-anillo .9s ease-out both}
.ap-a.salta .ap-chapuzon i{animation:ap-gota .75s ease-out both}
.ap-chapuzon i:nth-child(1){--gx:-86px;--gy:-70px}.ap-chapuzon i:nth-child(2){--gx:-40px;--gy:-118px;animation-delay:.04s!important}.ap-chapuzon i:nth-child(3){--gx:4px;--gy:-140px}.ap-chapuzon i:nth-child(4){--gx:46px;--gy:-112px;animation-delay:.06s!important}.ap-chapuzon i:nth-child(5){--gx:88px;--gy:-64px}
.ap-a.chico .ap-chapuzon{scale:.7}
@keyframes ap-anillo{0%{opacity:.9;transform:scale(.25)}100%{opacity:0;transform:scale(1.25)}}
@keyframes ap-gota{0%{opacity:1;transform:translate(0,0) scale(.6)}60%{opacity:1;transform:translate(var(--gx),var(--gy)) scale(1)}100%{opacity:0;transform:translate(calc(var(--gx) * 1.25),calc(var(--gy) * .45)) scale(.7)}}
.ap-estela{left:-260px;top:-9px;width:260px;height:18px;border-radius:50%;background:linear-gradient(90deg,#fff0,#ffffffb0);animation:ap-estela .9s ease-in-out infinite alternate}
@keyframes ap-estela{to{transform:scaleY(.6);opacity:.6}}
`
  };
})();
