'use strict';
/* Apertura de 2.º M3 · Adivina adivinador (item 256): «La adivinanza de las pajas coloradas».
   Un sendero angosto de pasto pisado y húmedo entre dos paredes de paja colorada, con la tarde baja a contraluz, bruma
   entre las matas y viento suave. Kapi e Yvy van SIEMPRE de espaldas (decisión de Isaac: no hay contraplano de frente).
   Cuenta todo el narrador: ningún personaje mueve la boca. Guion, tabla de planos y decisiones:
   aperturas-cortometraje-2026-12-19/2g-m03.html. El mundo mide 2000 × 1000; el horizonte, y = 440; el sendero fuga ahí. */
const AP_2G_M03 = (()=>{
  const R='recursos-2g-m03/img/', K='../arte/kit/personajes/', EK=100/456, EY=.6*(100/456)*450/392;
  const mata=(f,x,y,w,esp,clase)=>({src:R+f, x, y, w, clase:'ap-mece '+(clase||''), css:esp?'scale:-1 1':''});
  /* Loop de diseño, vuelta 3: el pie de cada lado del telón. Las matas terminaban en un corte recto sobre el pasto y sobre
     el charco; ahora apoyan en una sombra de suelo húmedo y un borde de pasto les tapa la base. */
  const mechon=(x,y,e,esp)=>`<path transform="translate(${x} ${y}) scale(${esp?-e:e} ${e})" d="M-16 0Q-20 -20 -30 -34Q-14 -24 -8 -8Q-8 -30 -2 -46Q4 -28 2 -6Q10 -26 24 -36Q14 -20 12 0Z"/>`;
  const pie=`<svg class="ap-pie-t" viewBox="-380 -60 560 90" style="left:-380px;top:-60px;width:560px;height:90px" aria-hidden="true">
    <ellipse cx="-110" cy="16" rx="270" ry="20" fill="url(#ap-pie-g)"/>
    <defs><radialGradient id="ap-pie-g"><stop offset="0" stop-color="#2f4515" stop-opacity=".5"/><stop offset=".6" stop-color="#2f4515" stop-opacity=".28"/><stop offset="1" stop-color="#2f4515" stop-opacity="0"/></radialGradient></defs>
    <g fill="#9cb755" stroke="#607f33" stroke-width="2.6" stroke-linejoin="round">${[[-346,18,.5],[-300,22,.62,1],[-262,16,.42],[-214,24,.58],[-160,18,.46,1],[-118,23,.66],[-64,17,.44,1],[-20,22,.56],[34,19,.48,1],[76,24,.62],[122,18,.44,1]].map(([x,y,e,esp])=>mechon(x,y,e,esp)).join('')}</g></svg>`;
  /* un lado del telón: tres matas altas, con la base sobre el sendero */
  const lado=(d)=>`<div class="ap-fig ap-telon" style="scale:${d} 1">
    <img class="ap-mece m2" src="${R}ap-paja-1.webp" alt="" style="left:-330px;top:-470px;width:300px">
    <img class="ap-mece" src="${R}ap-paja-1.webp" alt="" style="left:-205px;top:-520px;width:330px;scale:-1 1">
    <img class="ap-mece m3" src="${R}ap-paja-2.webp" alt="" style="left:-120px;top:-300px;width:200px">${pie}</div>`;
  const semillas=Array.from({length:14},(_,i)=>`<i style="left:${(i*137)%1000}px;top:${(i*71)%330}px;animation-delay:${-(i*.9)}s;animation-duration:${7+i%5}s"></i>`).join('');
  /* de espaldas por el sendero: cuanto más lejos, más arriba y más chicos */
  const KX=845, YX=958, KXV=900, YXV=1010;
  const F=(fono,tableta)=>innerWidth*3<=innerHeight*2 ? fono : tableta;   /* item 275 */
  const dos=(y, esc, o={})=>({
    kapi:Object.assign({pose:'kapi.espaldas', x:KX, y, esc, clase:o.anda?'anda':'', v:{x:KXV}}, o.a ? {a:{y:o.a[0], esc:o.a[1], ms:o.a[2], curva:'linear'}} : {}),
    yvy:Object.assign({pose:'yvy.espaldas', x:YX, y:y+6, esc, clase:o.anda?'anda a2':'', v:{x:YXV}}, o.a ? {a:{y:o.a[0]+6, esc:o.a[1], ms:o.a[2], curva:'linear'}} : {}) });
  const abierto={telonI:{x:330, y:716, z:700}, telonD:{x:1670, y:716, z:700}};
  const cerrado={telonI:{x:905, y:716, z:700}, telonD:{x:1095, y:716, z:700}};
  return {
    id:'2g-m03', u:2.3, mundo:{w:2000,h:1000}, ref:{h:[1000,560,2000], v:[1000,560,900]},
    velos:['contraluz'],
    capas:[
      {id:'cielo', p:.12, html:`<div class="ap-cielo-t"></div><div class="ap-sol-t"></div>`},
      {id:'lejos', p:.35, img:[{src:R+'ap-lejos.webp', x:300, y:176, w:1400}]},
      {id:'campo', p:1, html:`<div class="ap-suelo-t"></div><div class="ap-resplandor"></div>`, img:[{src:R+'ap-campo.webp', x:0, y:79, w:2000},
        /* la paja sigue a los costados, fuera de la placa, y más abajo del sendero (se ve con el celular parado) */
        mata('ap-paja-1.webp',-330,330,400), mata('ap-paja-1.webp',1930,330,400,1,'m2'),
        mata('ap-paja-3.webp',640,850,140,0,'m3'), mata('ap-paja-3.webp',1240,860,140,1),
        mata('ap-paja-1.webp',380,880,390,0,'m2'), mata('ap-paja-1.webp',1235,885,390,1,'m3'), mata('ap-paja-1.webp',700,925,380,1,'v'), mata('ap-paja-1.webp',960,905,380,0,'m2 v'),
        mata('ap-paja-1.webp',180,950,400,1,'m3'), mata('ap-paja-1.webp',1450,940,400),
        mata('ap-paja-1.webp',520,1230,400,0,'m2'), mata('ap-paja-1.webp',860,1260,400,1), mata('ap-paja-1.webp',1180,1240,400,0,'m3')]},
      {id:'bruma', p:1, html:`<div class="ap-bruma-t"></div><div class="ap-bruma-t b2"></div><div class="ap-bruma-t b3"></div>`},
      {id:'act', p:1},
      {id:'aire', p:1.06, html:`<div class="ap-semillas">${semillas}</div><div class="ap-rafaga"><i></i><i></i><i></i></div>`},
      {id:'frente', p:1.22, img:[mata('ap-paja-1.webp',-60,560,430,0,'osc'), mata('ap-paja-1.webp',1630,560,430,1,'osc m2')]}
    ],
    actores:{ kapi:{}, yvy:{}, telonI:{html:lado(1)}, telonD:{html:lado(-1)} },
    poses:{
      'kapi.espaldas':{src:K+'kapi-espaldas.webp', w:267, h:450, e:EK, mudo:true},
      'yvy.espaldas':{src:R+'yvy-espaldas.webp', w:256, h:392, e:EY, mudo:true}
    },
    planos:{
      /* 0 · el mismo gran plano general, quieto, mientras se presentan los botones (sólo la primera vez) */
      0:{luz:'tarde', clima:{viento:1, semillas:0}, cam:[1000,440,2000], get camV(){ return F([957,480,430],[1000,400,760]); }, act:Object.assign({}, abierto, dos(700, .55))},
      /* 1 · gran plano general: el pajonal y el sendero; la cámara baja despacio; Kapi e Yvy entran */
      1:{luz:'tarde', clima:{viento:1, semillas:0}, cam:[1000,440,2000], get camV(){ return F([957,480,430],[1000,400,760]); }, a:{cam:[1000,520,1840], get camV(){ return F([957,448,380],[1000,500,700]); }, ms:5200, curva:'ease-out'},
         act:Object.assign({}, abierto, dos(700, .55, {anda:1, a:[648, .47, 5200]}))},
      /* 2 · plano medio de espaldas, con la cámara baja que los sigue: el plano de los docentes */
      2:{luz:'tarde', clima:{viento:1, semillas:1}, cam:[960,620,900], get camV(){ return F([953,556,430],[955,570,540]); }, a:{cam:[962,600,860], get camV(){ return F([953,535,410],[955,550,520]); }, ms:5600, curva:'linear'},
         act:Object.assign({}, abierto, dos(792, 1, {anda:1, a:[760, .93, 5600]}))},
      /* 3 · cámara quieta: una ráfaga, y las pajas se corren desde los dos lados, como un telón (3,2 s) */
      3:{luz:'tarde', clima:{viento:2, semillas:1}, cam:[975,606,960], get camV(){ return F([953,535,410],[962,545,580]); },
         act:Object.assign({}, dos(760, .93),
           {telonI:Object.assign({}, abierto.telonI, {a:Object.assign({}, cerrado.telonI, {ms:3200, curva:'cubic-bezier(.5,0,.3,1)'})}),
            telonD:Object.assign({}, abierto.telonD, {a:Object.assign({}, cerrado.telonD, {ms:3200, curva:'cubic-bezier(.5,0,.3,1)'})})})},
      /* 4 · el mismo encuadre, con el sendero cerrado: Kapi empuja las pajas, se mecen y no ceden (lo mueve el juego) */
      4:{luz:'tarde', clima:{viento:1, semillas:1}, cam:[975,606,960], get camV(){ return F([953,535,410],[962,545,580]); },
         act:Object.assign({}, cerrado, dos(760, .93))}
    },
    css:`
/* el juego pinta su estero detrás: mientras dura la apertura no se ve; con el celular parado la apertura ocupa el mismo
   cuadro que ese estero (y no el aumento de las piezas de la escena) */
html[data-apertura="2g-m03"] #escena>.estero{visibility:hidden}
html.vertical #stage #escena>.ap.ap{zoom:1;margin:0;inset:auto;left:50%;translate:-50% 0;top:calc(-1*var(--arriba));height:calc(var(--alto) - var(--pie) + 1px);aspect-ratio:390/734}
/* tarde baja a contraluz, con el cielo del «Sol del palmar» del juego: el sol queda detrás del fondo del sendero */
.ap-cielo-t{left:-6000px;top:-6000px;width:14000px;height:6460px;background:linear-gradient(180deg,#a987c4 0,#a987c4 calc(100% - 1100px),#c48192 calc(100% - 700px),#ec8d79 calc(100% - 420px),#fc9c70 calc(100% - 230px),#fdc070 calc(100% - 90px),#fde29a 100%)}
.ap-sol-t{left:830px;top:215px;width:340px;height:340px;border-radius:50%;background:radial-gradient(closest-side,#fffbe2 0 30%,#fff3b4cc 42%,#ffe69a55 64%,#ffe69a00)}
.ap[data-ap="2g-m03"] .ap-capa[data-c="lejos"] img{filter:sepia(.5) saturate(1.3) hue-rotate(-18deg) brightness(.92)}
.ap-suelo-t{left:-6000px;top:812px;width:14000px;height:5000px;background:#b8ce6d}
/* el contraluz enciende las pajas: un resplandor dorado que sale del fondo del sendero */
.ap-resplandor{left:200px;top:120px;width:1600px;height:640px;background:radial-gradient(closest-side,#fff1b0d9,#ffd98a66 45%,#ffd98a00);mix-blend-mode:screen;opacity:.55}
.ap-velo.contraluz{background:linear-gradient(180deg,#ffb45a,#ff9a4a)}
.ap[data-ap="2g-m03"][data-luz="tarde"] .ap-velo.contraluz{opacity:.1;mix-blend-mode:multiply}
/* bruma baja entre las matas */
.ap-bruma-t{left:120px;top:505px;width:1100px;height:120px;background:radial-gradient(closest-side,#fffdf0a8,#fffdf050 50%,#fffdf000);animation:ap-bruma-t 26s ease-in-out infinite alternate}
.ap-bruma-t.b2{left:900px;top:560px;width:1200px;height:150px;opacity:.7;animation-duration:34s;animation-direction:alternate-reverse}
.ap-bruma-t.b3{left:-300px;top:640px;width:1000px;height:170px;opacity:.5;animation-duration:30s}
@keyframes ap-bruma-t{from{translate:-90px 0}to{translate:90px 0}}
/* viento: las matas se mecen desde la base; con la ráfaga (viento 2), más y más rápido */
.ap[data-ap="2g-m03"] .ap-mece{transform-origin:50% 100%;animation:ap-mece-t 3.6s ease-in-out infinite alternate}
.ap[data-ap="2g-m03"] .ap-mece.m2{animation-duration:4.3s;animation-delay:-1.2s}.ap[data-ap="2g-m03"] .ap-mece.m3{animation-duration:3.1s;animation-delay:-2s}
.ap[data-ap="2g-m03"][data-viento="2"] .ap-mece{animation-name:ap-rafaga-t;animation-duration:1.5s}
.ap[data-ap="2g-m03"] .ap-a.sacude .ap-mece{animation-name:ap-sacude-t;animation-duration:.3s}
@keyframes ap-mece-t{from{rotate:-1.3deg}to{rotate:1.6deg}}
@keyframes ap-rafaga-t{from{rotate:-1deg}to{rotate:4.5deg}}
@keyframes ap-sacude-t{from{rotate:-3.5deg}to{rotate:3.5deg}}
.ap[data-ap="2g-m03"] .ap-mece.osc{filter:brightness(.72) saturate(.9)}
@media(max-aspect-ratio:2/3){.ap-mece.v{margin-top:-145px}}
.ap-telon{left:0;top:0;width:0;height:0}.ap-telon img{position:absolute;max-width:none;-webkit-mask-image:linear-gradient(#000 calc(100% - 22px),#0000);mask-image:linear-gradient(#000 calc(100% - 22px),#0000)}
.ap-telon .ap-pie-t{position:absolute;overflow:visible}
/* semillas en el aire */
.ap-semillas{left:500px;top:360px;width:1000px;height:340px;opacity:0;transition:opacity 1.2s}
.ap[data-semillas="1"] .ap-semillas{opacity:1}
.ap-semillas i{position:absolute;width:7px;height:7px;border-radius:50%;background:#fff8dc;box-shadow:0 0 5px #fff3b0;animation:ap-semilla 8s linear infinite}
@keyframes ap-semilla{from{translate:-140px 30px;opacity:0}15%{opacity:.95}85%{opacity:.9}to{translate:200px -70px;opacity:0}}
/* la ráfaga: tres trazos claros que cruzan el cuadro */
.ap-rafaga{left:400px;top:430px;width:1200px;height:300px;opacity:0}
.ap[data-viento="2"] .ap-rafaga{opacity:1}
.ap-rafaga i{position:absolute;left:0;height:6px;width:260px;border-radius:6px;background:linear-gradient(90deg,#fff0,#fffbe0d0,#fff0);animation:ap-trazo 1.7s ease-in infinite}
.ap-rafaga i:nth-child(1){top:40px}.ap-rafaga i:nth-child(2){top:150px;width:340px;animation-delay:-.6s}.ap-rafaga i:nth-child(3){top:250px;animation-delay:-1.1s}
@keyframes ap-trazo{from{translate:-200px 0;opacity:0}30%{opacity:.9}to{translate:1150px -24px;opacity:0}}
/* caminan de espaldas: un vaivén corto del cuerpo, cada uno a su paso */
.ap[data-ap="2g-m03"] .ap-a.anda>.ap-gira>.ap-fig{animation:ap-anda .52s ease-in-out infinite alternate}
.ap[data-ap="2g-m03"] .ap-a.anda.a2>.ap-gira>.ap-fig{animation-duration:.66s;animation-delay:-.2s}
@keyframes ap-anda{from{transform:translateY(0) rotate(-2.2deg)}to{transform:translateY(-7px) rotate(2.2deg)}}
.ap[data-ap="2g-m03"] .ap-a.asombro>.ap-gira>.ap-fig{animation:ap-asombro .45s ease-out 2 alternate}
@keyframes ap-asombro{to{transform:translateY(-12px) scale(.97,1.04)}}
`
  };
})();
