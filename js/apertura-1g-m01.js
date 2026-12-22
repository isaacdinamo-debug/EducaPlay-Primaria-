'use strict';
/* Apertura de 1.º M1 · Tesoros en el Iberá (item 256): «Juntando frutos», P1-01 y P1-02.
   Un solo lugar del estero a dos horas: amanecer con bruma (planos 1 a 8) y mañana clara al pie del ceibo del nido
   (planos 9 a 11). Guion, tabla de planos y decisiones: aperturas-cortometraje-2026-12-19/1g-m01.html.
   En cuadro, sólo Kapi, Tatarendy y los pichones. El mundo mide 2000 × 1000; el horizonte está en y = 440. */
const AP_1G_M01 = (()=>{
  const R='recursos-1g-m01/img/', K='../arte/kit/personajes/', EK=100/456, ET=75/348;
  const lejos=(x,esp)=>({src:R+'ap-lejos.webp', x, y:118, w:1800, css:esp?'transform:scaleX(-1)':''});
  const orilla=(x,esp)=>({src:R+'ap-orilla.webp', x, y:496, w:2000, css:esp?'transform:scaleX(-1)':''});
  const nube=(x,y,w,o=1)=>`<div class="ap-nube" style="left:${x}px;top:${y}px;width:${w}px;height:${w*.3}px;opacity:${o}"></div>`;
  /* siete pichones en dos filas, como en el juego: los de atrás, más arriba */
  const CRIAS=[[-96,-42],[-32,-46],[32,-46],[96,-42],[-68,42],[0,46],[68,42]];   /* loop de diseño, vuelta 3: la fila de adelante está adentro del nido, como en el juego (antes estaban las siete paradas en el borde de atrás, con el nido vacío) */
  const act={ kapi:{quien:'kapi'}, kapiF:{quien:'kapi', capa:'frente'}, tata:{quien:'tata'},
    tronco:{html:`<div class="ap-fig ap-sombra-tronco"></div><img class="ap-fig" src="${R}ap-tronco.webp" alt="" style="left:-170px;top:-166px;width:340px">`},
    ceibo:{capa:'arbol', html:`<img class="ap-fig" src="${R}ap-ceibo.webp" alt="" style="left:-200px;top:-880px;width:1170px">`},
    nido:{capa:'arbol', html:`<img class="ap-fig" src="${R}nido.webp" alt="" style="left:-170px;top:-118px;width:340px">`},
    mata1:{html:`<img class="ap-fig" src="${R}ap-paja.webp" alt="" style="left:-90px;top:-150px;width:180px">`},
    mata2:{html:`<img class="ap-fig" src="${R}ap-junco.webp" alt="" style="left:-75px;top:-190px;width:150px">`},
    mata3:{html:`<img class="ap-fig" src="${R}ap-paja.webp" alt="" style="left:-70px;top:-116px;width:140px;transform:scaleX(-1)">`} };
  CRIAS.forEach((c,i)=>{ act['cria'+i]={capa:'arbol', html:`<img class="ap-fig ap-cria" src="${R}cria-pide.webp" alt="" style="left:-36px;top:-106px;width:72px;--d:${(-i*.37).toFixed(2)}s">`}; });
  const NIDO=[905,412], RAMA=396;     // centro del nido y línea de la rama donde se posa Tatarendy
  const crias=(extra={})=>Object.fromEntries(CRIAS.map(([dx,dy],i)=>['cria'+i, Object.assign({x:NIDO[0]+dx, y:NIDO[1]+dy-22, z:i<4?1:3}, extra)]));
  const arbol=(extra={})=>Object.assign({ceibo:{x:330,y:880,z:0}, nido:{x:NIDO[0],y:NIDO[1]+62,z:2}}, crias(extra));
  const KX=960, KY=852, TRX=1345, TRY=868, TTX=1300, TTY=834;   // Kapi en la orilla; el tronco caído; Tatarendy posada en el tronco
  return {
    id:'1g-m01', u:2.3, mundo:{w:2000,h:1000}, ref:{h:[1000,560,2000], v:[1000,560,900]},
    velos:['alba','tibia'],
    capas:[
      {id:'cielo', p:.12, html:`<div class="ap-cielo-m"></div><div class="ap-cielo-a"></div><div class="ap-sol"></div>${nube(380,170,300,.9)}${nube(1320,110,240,.8)}${nube(1700,250,200,.7)}${nube(-300,240,260,.7)}`},
      {id:'lejos', p:.3, html:`<div class="ap-agua"></div><div class="ap-reflejo"></div>`, img:[lejos(100), lejos(-1700,1), lejos(1900,1)]},
      {id:'bruma', p:.45, html:`<div class="ap-bruma b1"></div><div class="ap-bruma b2"></div>`},
      {id:'flot', p:.62, img:[
        {src:'../arte/kit/apoyos/embalsado.webp', x:1150, y:560, w:330, clase:'ap-flota'}, {src:'../arte/kit/apoyos/embalsado.webp', x:330, y:520, w:230, clase:'ap-flota f2', css:'transform:scaleX(-1)'},
        {src:R+'ap-camalote.webp', x:640, y:575, w:250, clase:'ap-flota f3'}, {src:R+'ap-camalote-2.webp', x:1560, y:535, w:120, clase:'ap-flota f2'}, {src:R+'ap-camalote-2.webp', x:120, y:610, w:150, clase:'ap-flota'}]},
      {id:'bruma2', p:.8, html:`<div class="ap-bruma b3"></div>`},
      {id:'orilla', p:1, html:`<div class="ap-suelo"></div>`, img:[orilla(0), orilla(-1998,1), orilla(1998,1)]},
      {id:'arbol', p:1}, {id:'act', p:1}, {id:'frente', p:1.18}
    ],
    actores:act,
    poses:{
      'kapi.mira':{src:K+'kapi-mira.webp', w:296, h:464, e:EK, habla:{src:K+'kapi-habla-tira.webp', w:338, h:456, n:3}},
      'kapi.habla':{src:K+'kapi-habla-tira.webp', w:338, h:456, n:3, e:EK, habla:{}},
      'kapi.uy':{src:K+'kapi-sorpresa.webp', w:256, h:457, e:EK},
      'kapi.espaldas':{src:K+'kapi-espaldas.webp', w:267, h:450, e:EK},
      'kapi.corre':{src:K+'kapi-corre.webp', w:368, h:448, e:EK},
      'tata.posada':{src:K+'tatarendy-posada.webp', w:560, h:420, n:5, e:ET, sombra:.42, habla:{src:K+'tatarendy-habla-tira.webp', n:3}},
      'tata.saluda':{src:K+'tatarendy-posada.webp', w:560, h:420, n:5, cuadro:3, e:ET, sombra:.42},
      'tata.alas':{src:K+'tatarendy-posada.webp', w:560, h:420, n:5, cuadro:4, e:ET, sombra:.42},
      'tata.vuelo':{src:K+'tatarendy-vuelo.webp', w:620, h:600, n:3, e:ET, corre:true, dur:.3, ax:.42, ay:.55, aire:true}
    },
    planos:{
      /* ACTO 1 (P1-01) · amanecer con bruma */
      1:{luz:'alba', clima:{bruma:'3', acto:'1'}, cam:[960,560,1950], camV:[1090,560,600], a:{cam:[1060,560,1800], camV:[1240,560,600], ms:9000, curva:'linear'},
         act:{tronco:{x:TRX,y:TRY}}},
      2:{luz:'alba', clima:{bruma:'3'}, cam:[1010,735,960], camV:[990,650,470], a:{cam:[1000,738,900], camV:[985,655,440], ms:2600, curva:'ease-out'},
         act:{tronco:{x:TRX,y:TRY}, kapi:{pose:'kapi.mira', x:KX, y:KY}}},
      3:{luz:'alba', clima:{bruma:'3'}, cam:[KX+10,733,680], camV:[KX,700,330],
         act:{tronco:{x:TRX,y:TRY}, kapi:{pose:'kapi.uy', x:KX, y:KY}},
         luego:[[1250, ap=>ap.poner('kapi',{pose:'kapi.habla', esp:false})], [2300, ap=>ap.poner('kapi',{esp:true})], [3200, ap=>ap.poner('kapi',{esp:false})]]},
      4:{luz:'alba', clima:{bruma:'3'}, cam:[1000,425,1500], camV:[980,400,560],
         act:{kapiF:{pose:'kapi.espaldas', x:620, y:790, esc:1.9, v:{x:900, y:985, esc:1.45}},
              tata:{pose:'tata.vuelo', x:1350, y:170, esc:.24, v:{x:1230, y:40, esc:.22, a:{x:1060, y:230, esc:.6, ms:2500, curva:'ease-out'}}, a:{x:1220, y:215, esc:.62, ms:2500, curva:'ease-out'}}}},
      5:{luz:'alba', clima:{bruma:'3'}, cam:[1140,715,1040], camV:[1150,660,640],
         act:{tronco:{x:TRX,y:TRY}, kapi:{pose:'kapi.mira', x:KX, y:KY, esp:true}, tata:{pose:'tata.alas', x:TTX, y:TTY-26, a:{y:TTY, ms:420, curva:'ease-in'}}},
         luego:[[650, ap=>ap.poner('tata',{pose:'tata.posada'})]]},
      6:{luz:'alba', clima:{bruma:'2'}, cam:[1290,700,640], camV:[1310,690,360], a:{cam:[1300,694,560], camV:[1318,686,330], ms:5600, curva:'linear'},
         act:{tronco:{x:TRX,y:TRY}, tata:{pose:'tata.saluda', x:TTX, y:TTY}, kapiF:{pose:'kapi.espaldas', x:1100, y:950, esc:1.15, a:{x:1152, ms:5600, curva:'linear'}, v:{x:1200, y:985, esc:1.25, a:null}}},
         luego:[[900, ap=>ap.poner('tata',{pose:'tata.posada'})]]},
      7:{luz:'tibia', clima:{bruma:'1'}, cam:[KX+40,733,680], camV:[KX+10,700,330],
         act:{tronco:{x:TRX,y:TRY}, kapi:{pose:'kapi.habla', x:KX, y:KY, esp:true}}},
      8:{luz:'sol', clima:{bruma:'1'}, cam:[1230,600,1650], camV:[1250,600,640], a:{cam:[1330,600,1650], camV:[1420,600,640], ms:3600, curva:'ease-in-out'},
         act:{tronco:{x:TRX,y:TRY}, kapi:{pose:'kapi.corre', x:KX, y:KY, clase:'trote', a:{x:2420, ms:2500, curva:'ease-in'}},
              tata:{pose:'tata.vuelo', x:TTX, y:TTY-120, esp:true, a:{x:2500, y:330, ms:2300, curva:'ease-in'}}}},
      /* ACTO 2 (P1-02) · mañana clara en el ceibo del nido */
      9:{luz:'manana', clima:{bruma:'0', acto:'2'}, cam:[830,500,1750], camV:[800,520,940],
         act:Object.assign(arbol({clase:'asoma'}), {
           kapi:{pose:'kapi.corre', x:-160, y:870, clase:'trote', a:{x:640, ms:2200, curva:'ease-out'}, v:{x:380, a:{x:700, ms:2200, curva:'ease-out'}}},
           tata:{pose:'tata.vuelo', x:1900, y:500, a:{x:1150, y:RAMA-70, ms:2100, curva:'ease-out'}}, mata1:{x:1120,y:905}, mata2:{x:1420,y:880}, mata3:{x:840,y:930}}),
         luego:[[2150, ap=>ap.poner('tata',{pose:'tata.alas', x:1150, y:RAMA}, 200)], [2200, ap=>ap.poner('kapi',{pose:'kapi.mira', clase:''})], [2600, ap=>ap.poner('tata',{pose:'tata.posada'})]]},
      10:{luz:'manana', clima:{bruma:'0', acto:'2'}, cam:[980,330,860], camV:[1000,340,600], a:{cam:[990,335,800], camV:[1004,342,580], ms:4200, curva:'linear'},
         act:Object.assign(arbol(), {tata:{pose:'tata.posada', x:1150, y:RAMA}})},
      /* vuelta 2: con el celular parado el encuadre baja, así el nido y la rama no quedan a medias detrás de VOZ y AYUDA */
      11:{luz:'manana', clima:{bruma:'0', acto:'2'}, cam:[760,792,860], camV:[668,832,350],
         act:Object.assign(arbol(), {kapi:{pose:'kapi.habla', x:640, y:870, esp:true, v:{x:700, y:960}}, mata1:{x:1120,y:905}, mata2:{x:1420,y:880}, mata3:{x:840,y:930}})}
    },
    css:`
.ap[data-ap="1g-m01"]{--h:440px}
/* loop de diseño, vuelta 2: el cielo baja 160 más (mismo degradado, corrido), así con la cámara alta (planos 4 y 10) no asoma el fondo del juego bajo la otra orilla */
.ap-cielo-m,.ap-cielo-a{left:-6000px;top:-6000px;width:14000px;height:6620px}
.ap-cielo-m{background:linear-gradient(180deg,#8fd0ee 0,#8fd0ee calc(100% - 1060px),#bfe6f4 calc(100% - 580px),#fff6dc calc(100% - 200px))}
.ap-cielo-a{background:linear-gradient(180deg,#b5dcef 0,#b5dcef calc(100% - 1160px),#d3e6ee calc(100% - 720px),#f6cfc0 calc(100% - 410px),#fbe0b4 calc(100% - 200px));transition:opacity 2.4s ease}
.ap-sol{left:1090px;top:340px;width:150px;height:150px;border-radius:50%;background:radial-gradient(closest-side,#fff6d2 0 62%,#fff3c455 64%,#fff3c400);transition:transform 4s ease,filter 3s ease}
.ap-nube{border-radius:999px;background:radial-gradient(60% 120% at 30% 100%,#fff 0 60%,#fff0 62%),radial-gradient(50% 150% at 62% 100%,#fff 0 60%,#fff0 62%),radial-gradient(40% 90% at 85% 100%,#fff 0 60%,#fff0 62%);animation:ap-deriva 90s linear infinite alternate}
@keyframes ap-deriva{to{translate:120px 0}}
/* vuelta 2: el agua empieza donde termina el pasto de la otra orilla (antes quedaba una franja crema que se leía como playa de arena) */
.ap-agua{left:-6000px;top:424px;width:14000px;height:6000px;background:linear-gradient(180deg,#8fd3ea 0,#5fc0e6 180px,#44b3e2 420px);transition:filter 2.4s ease}
.ap-reflejo{left:-400px;top:470px;width:2800px;height:330px;background:repeating-linear-gradient(180deg,#fff0 0 34px,#ffffff3d 34px 37px,#fff0 37px 78px);-webkit-mask:radial-gradient(60% 100% at 55% 0,#000 20%,#0000 75%);mask:radial-gradient(60% 100% at 55% 0,#000 20%,#0000 75%);animation:ap-riza 7s ease-in-out infinite alternate}
@keyframes ap-riza{to{translate:26px 3px}}
.ap-suelo{left:-6000px;top:990px;width:14000px;height:5000px;background:#b8ce6d}
/* vuelta 4: con el celular parado, la orilla pintada se funde de a poco con el suelo liso (el manchón de barro terminaba en un corte recto) */
html.retrato .ap-suelo{top:850px}
html.retrato .ap-capa[data-c="orilla"]>img{-webkit-mask:linear-gradient(#000 74%,#0000 97%);mask:linear-gradient(#000 74%,#0000 97%)}
.ap-flota{animation:ap-flota 5.5s ease-in-out infinite alternate}.ap-flota.f2{animation-duration:6.7s;animation-delay:-2s}.ap-flota.f3{animation-duration:4.8s;animation-delay:-1s}
@keyframes ap-flota{to{translate:6px 4px}}
/* bruma: capas aparte, se corren despacio y se levantan con la luz */
.ap-bruma{left:-1500px;width:5000px;height:150px;border-radius:50%;background:radial-gradient(closest-side,#fffffff0,#ffffffa8 55%,#fff0);opacity:0;transition:opacity 3s ease,translate 5s ease;animation:ap-bruma 46s linear infinite alternate}
.ap-bruma.b1{top:410px}.ap-bruma.b2{top:500px;left:-900px;width:3600px;height:120px;animation-duration:34s;animation-direction:alternate-reverse}.ap-bruma.b3{top:650px;left:-1200px;width:4400px;height:110px;animation-duration:58s}
@keyframes ap-bruma{from{transform:translateX(-140px)}to{transform:translateX(140px)}}
.ap[data-bruma="3"] .ap-bruma{opacity:.9}.ap[data-bruma="3"] .ap-bruma.b3{opacity:.55}
.ap[data-bruma="2"] .ap-bruma{opacity:.6;translate:0 -26px}.ap[data-bruma="2"] .ap-bruma.b3{opacity:.25}
.ap[data-bruma="1"] .ap-bruma{opacity:.3;translate:0 -50px}.ap[data-bruma="1"] .ap-bruma.b3{opacity:0}
/* luz: del amanecer frío a la mañana dorada */
.ap-velo.alba{background:linear-gradient(180deg,#f4c9b6 0,#dbe6ea 48%,#cfe2e8 100%)}
.ap-velo.tibia{background:linear-gradient(180deg,#ffe2a8,#ffe9bd)}
.ap[data-luz="alba"] .ap-velo.alba{opacity:.17}
.ap[data-luz="tibia"] .ap-velo.alba{opacity:.08}.ap[data-luz="tibia"] .ap-velo.tibia{opacity:.1}
.ap[data-luz="sol"] .ap-velo.tibia{opacity:.14}
.ap[data-luz="manana"] .ap-velo.tibia{opacity:.07}
.ap[data-luz="tibia"] .ap-cielo-a{opacity:.6}.ap[data-luz="sol"] .ap-cielo-a{opacity:.35}.ap[data-luz="manana"] .ap-cielo-a{opacity:0}
.ap[data-luz="sol"] .ap-sol{transform:translateY(-50px)}.ap[data-luz="manana"] .ap-sol{transform:translate(-700px,-260px) scale(.8)}
/* acto 2: el mismo estero visto desde el ceibo (la otra orilla se ve espejada) */
.ap[data-acto="2"] [data-c="lejos"]>img{translate:-520px 0}
.ap[data-acto="2"] [data-c="flot"]{translate:-260px 0}
/* vuelta 5: el tronco es una copia propia con el recorte limpio, y apoya con su sombra */
.ap-sombra-tronco{left:-178px;top:-14px;width:356px;height:42px;background:radial-gradient(closest-side,#25330f9c,#25330f52 55%,#25330f00)}
.ap-a.trote .ap-fig{animation:ap-trote .34s ease-in-out infinite alternate}
@keyframes ap-trote{from{transform:translateY(0) rotate(-1.5deg)}to{transform:translateY(-9px) rotate(1.5deg)}}
.ap-cria{transform-origin:50% 100%}
.ap-a.asoma .ap-cria{animation:ap-asoma .5s ease-in-out 4 alternate;animation-delay:var(--d)}
@keyframes ap-asoma{to{transform:translateY(-9px) scale(1.04)}}
html[data-apertura="1g-m01"] :is(#stage,#escena){overflow:visible}
`
  };
})();
