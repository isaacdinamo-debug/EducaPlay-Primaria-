'use strict';
/* Apertura de 1.º M2 · Una pista, una aventura (item 256): «El morral perdido», P1-01.
   Un solo lugar (el timbó a la izquierda, el juncal con su charco a la derecha) con tres climas: mañana calma, ventarrón
   y calma otra vez; cierra en una vista desde el aire. El viento no es otro fondo: son capas (nubes que entran, un velo
   que baja la luz, la copa del timbó que se mece, el pajonal que se acuesta), así el árbol es el mismo antes y después.
   Guion y tabla de planos: aperturas-cortometraje-2026-12-19/1g-m02.html. El mundo mide 2000 × 1000. */
const AP_1G_M02 = (()=>{
  const R='recursos-1g-m02/img/', K='../arte/kit/personajes/', EK=100/456, ET=75/348;
  const lejos=(x,esp)=>({src:R+'ap-lejos.webp', x, y:124, w:1800, css:esp?'transform:scaleX(-1)':''});
  const orilla=(x,esp)=>({src:R+'ap-orilla.webp', x, y:520, w:2000, css:esp?'transform:scaleX(-1)':''});
  const nube=(x,y,w,o=1)=>`<div class="ap-nube" style="left:${x}px;top:${y}px;width:${w}px;height:${w*.3}px;opacity:${o}"></div>`;
  const mata=(src,x,y,w,d)=>`<img class="ap-mata" src="${R}${src}" alt="" style="left:${x-w/2}px;top:${y-w*1.05}px;width:${w}px;--d:${d}s">`;
  const hojas=Array.from({length:14},(_,i)=>`<i class="ap-hoja h${i%4}" style="top:${120+(i*137)%620}px;--d:${(-(i*.61)%3).toFixed(2)}s;--t:${(2.1+(i%5)*.33).toFixed(2)}s"></i>`).join('');
  const RAMA=[1042,548], KY=884;     // de dónde cuelga el morral; la línea del suelo
  const KX1=930, KX2=1500, KX3=1120, TX=850;   // Kapi junto a la rama, Kapi frente al juncal, Kapi después del viento, Tatarendy posada
  const DEST=[1650,846];
  const morral=(extra={})=>({morral:Object.assign({x:RAMA[0], y:RAMA[1], z:900}, extra)});
  const quieto={pose:'kapi.sin', x:KX2, y:KY};
  const correa=(d,q)=>`<g class="${q}" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${MORRAL_C.linea}" stroke-width="12"/><path d="${d}" stroke="${MORRAL_C.cuerpo}" stroke-width="6.5"/></g>`;
  const MORRAL=()=>`<svg class="ap-fig ap-morral" viewBox="-64 0 128 262" width="128" height="262" overflow="visible" style="left:-64px;top:-4px">
    ${correa('M-37 184 C-30 130 -14 60 -9 14 Q-6 1 1 1 Q8 1 11 14 C16 60 32 130 39 184','colgada')}${correa('M6 188 Q24 164 46 184 Q70 208 100 200 Q126 192 150 212 Q166 224 184 214','cola')}
    <g transform="translate(-51 151) scale(.8)">${morralCuerpo()}</g></svg>`;
  return {
    id:'1g-m02', u:2.3, mundo:{w:2000,h:1000}, ref:{h:[1000,560,2000], v:[1000,560,900]},
    velos:['nublado','lila'],
    capas:[
      {id:'cielo', p:.12, html:`<div class="ap-cielo-m"></div><div class="ap-cielo-v"></div><div class="ap-franja"></div><div class="ap-sol"></div>${nube(250,150,280,.95)}${nube(1450,210,230,.9)}${nube(-420,260,240,.8)}`},
      {id:'nubes', p:.16, img:[{src:R+'ap-nubes.webp', x:-700, y:-250, w:3400, clase:'ap-tormenta'}]},
      {id:'lejos', p:.3, html:`<div class="ap-agua"></div><div class="ap-reflejo"></div><div class="ap-picada"></div>`, img:[lejos(100), lejos(-1700,1), lejos(1900,1)]},
      {id:'flot', p:.62, img:[{src:'../arte/kit/apoyos/embalsado.webp', x:1180, y:575, w:300, clase:'ap-flota'}, {src:R+'ap-camalote.webp', x:1560, y:590, w:230, clase:'ap-flota f2'}, {src:'../arte/kit/apoyos/embalsado.webp', x:200, y:540, w:210, clase:'ap-flota f3', css:'transform:scaleX(-1)'}]},
      {id:'orilla', p:1, html:`<div class="ap-suelo"></div>${mata('ap-paja.webp',1330,900,170,0)}${mata('ap-paja.webp',240,930,150,-.4)}`, img:[orilla(0), orilla(-1998,1), orilla(1998,1)]},
      {id:'arbol', p:1, html:`<div class="ap-timbo"><img src="${R}ap-timbo.webp" alt="" style="left:179px;top:192px;width:990px"><img class="ap-copa" src="${R}ap-timbo-copa.webp" alt="" style="left:95px;top:112px;width:1180px"></div>`},
      {id:'act', p:1, html:`${mata('ap-junco.webp',1770,930,170,-.2)}${mata('ap-junco.webp',1560,905,130,-.7)}`},
      {id:'hojas', p:1.1, html:`<div class="ap-hojas">${hojas}</div>`},
      {id:'aire', p:1, clase:'ap-aire', html:`<div class="ap-aire-f"></div>`, img:[{src:R+'ap-aerea.webp', x:-300, y:-250, w:2600}]},
      {id:'vuelo', p:1}
    ],
    actores:{ kapi:{quien:'kapi'}, kapiA:{quien:'kapi', capa:'vuelo'}, tata:{quien:'tata'}, tataA:{quien:'tata', capa:'vuelo'},
      /* propuesta 5 (item 274): el morral marrón y redondo, con la correa larga, que después se encuentra en P1-03. El cuerpo es
         el del juego (morralCuerpo). Colgado, la correa pasa por la rama como una bandolera; en el aire flamea junta: es la cola larga. */
      morral:{capa:'arbol', get html(){ return MORRAL(); }},
      destello:{html:`<div class="ap-fig ap-destello"></div>`} },
    poses:{
      'kapi.corre':{src:R+'kapi-morral-corre.webp', w:368, h:448, e:EK},
      'kapi.mira':{src:R+'kapi-morral-mira.webp', w:296, h:464, e:EK, habla:{src:R+'kapi-morral-habla-tira.webp', w:338, h:456, n:3}},
      'kapi.sin':{src:K+'kapi-sin-morral.webp', w:296, h:464, e:EK, habla:{src:K+'kapi-sin-morral-habla-tira.webp', w:338, h:456, n:3}},
      'kapi.sinhabla':{src:K+'kapi-sin-morral-habla-tira.webp', w:338, h:456, n:3, e:EK, habla:{}},
      'kapi.sinuy':{src:K+'kapi-sin-morral-sorpresa.webp', w:256, h:457, e:EK},
      'kapi.sincorre':{src:K+'kapi-sin-morral-corre.webp', w:368, h:448, e:EK},
      'tata.posada':{src:K+'tatarendy-posada.webp', w:560, h:420, n:5, e:ET, sombra:.42, habla:{src:K+'tatarendy-habla-tira.webp', n:3}},
      'tata.alas':{src:K+'tatarendy-posada.webp', w:560, h:420, n:5, cuadro:4, e:ET, sombra:.42},
      'tata.frena':{src:K+'tatarendy-posada.webp', w:560, h:420, n:5, cuadro:3, e:ET, sombra:.42},
      'tata.vuelo':{src:K+'tatarendy-vuelo.webp', w:620, h:600, n:3, e:ET, corre:true, dur:.3, ax:.42, ay:.55, aire:true,
        habla:{src:K+'tatarendy-vuelo-habla-tira.webp', w:558, h:487, n:6, ax:.419, ay:.598, durh:.6}}
    },
    planos:{
      /* la mañana calma */
      1:{luz:'calma', clima:{viento:'0', aire:'0'}, cam:[760,560,1750], camV:[330,600,640], a:{cam:[1000,560,1750], camV:[900,600,640], ms:6000, curva:'linear'},
         act:{kapi:{pose:'kapi.corre', x:-140, y:KY, clase:'trote', a:{x:KX1, ms:5900, curva:'linear'}, v:{x:150, a:{x:KX1, ms:5900, curva:'linear'}}}}},
      2:{luz:'calma', clima:{viento:'0'}, cam:[DEST[0]+20,800,620], camV:[DEST[0],780,360], a:{cam:[DEST[0]+10,810,560], camV:[DEST[0],790,330], ms:1800, curva:'ease-out'},
         act:{destello:{x:DEST[0], y:DEST[1], clase:'nace'}}},
      3:{luz:'calma', clima:{viento:'0'}, cam:[KX1+30,690,360], camV:[KX1+10,690,270],
         act:{kapi:{pose:'kapi.mira', x:KX1, y:KY}}},
      4:{luz:'calma', clima:{viento:'0'}, cam:[1000,655,600], camV:[1000,650,350],
         act:Object.assign(morral({clase:'cuelga'}), {kapi:{pose:'kapi.sin', x:KX1-20, y:KY, esp:true}})},
      5:{luz:'calma', clima:{viento:'0'}, cam:[1280,640,1250], camV:[1260,640,640],
         act:Object.assign(morral(), {destello:{x:DEST[0], y:DEST[1]}, kapi:{pose:'kapi.sincorre', x:KX1+40, y:KY, clase:'trote', a:{x:KX2, ms:2000, curva:'ease-out'}}}),
         luego:[[2050, ap=>ap.poner('kapi',{pose:'kapi.sin', clase:''})]]},
      6:{suave:900, luz:'nube', clima:{viento:'1'}, cam:[1280,640,1250], camV:[1260,640,640],
         act:Object.assign(morral(), {destello:{x:DEST[0], y:DEST[1]}, kapi:quieto})},
      /* el ventarrón: sin lluvia ni rayos */
      7:{luz:'viento', clima:{viento:'2'}, cam:[1010,530,1900], camV:[1260,560,660],
         act:Object.assign(morral(), {destello:{x:DEST[0], y:DEST[1], clase:'apaga'}, kapi:Object.assign({}, quieto, {gira:-5})})},
      8:{luz:'viento', clima:{viento:'3'}, cam:[1000,570,640], camV:[1005,580,380],
         act:morral({clase:'corre'})},
      9:{luz:'viento', clima:{viento:'3'}, cam:[1010,530,1900], camV:[900,540,660], a:{cam:[900,520,1900], camV:[640,520,660], ms:3000, curva:'ease-in-out'},
         act:Object.assign(morral({clase:'vuela', y:RAMA[1]+190, a:{x:-500, y:150, gira:-400, ms:2700, curva:'ease-in'}}), {kapi:Object.assign({}, quieto, {gira:-5})}),
         luego:[[2300, ap=>ap.poner('kapi',{esp:true, gira:0})]]},
      10:{luz:'viento', clima:{viento:'2'}, cam:[KX2-15,690,360], camV:[KX2-5,690,270],
         act:{kapi:{pose:'kapi.sinuy', x:KX2, y:KY}}},
      11:{luz:'abre', clima:{viento:'1'}, cam:[1150,110,1250], camV:[1150,180,640], a:{cam:[1100,190,1250], camV:[1120,260,640], ms:4000, curva:'ease-in-out'},
         act:{tata:{pose:'tata.vuelo', x:1980, y:-330, esc:.5, a:{x:1180, y:250, esc:1, ms:3900, curva:'ease-in'}, v:{x:1420, y:-330, esc:.5, a:{x:1150, y:300, esc:1, ms:3900, curva:'ease-in'}}}}},
      /* la calma otra vez */
      12:{luz:'lila', clima:{viento:'0'}, cam:[930,650,1150], camV:[980,640,640],
         act:{kapi:{pose:'kapi.sin', x:KX3, y:KY, esp:true}, tata:{pose:'tata.vuelo', x:TX+260, y:420, a:{x:TX, y:KY-90, ms:1500, curva:'ease-out'}}},
         luego:[[1500, ap=>ap.poner('tata',{pose:'tata.frena', x:TX, y:KY}, 260)], [2300, ap=>ap.poner('tata',{pose:'tata.posada'})]]},
      13:{suave:300, luz:'lila', clima:{viento:'0'}, cam:[930,650,1150], camV:[980,640,640],
         act:{kapi:{pose:'kapi.sin', x:KX3, y:KY, esp:true}, tata:{pose:'tata.posada', x:TX, y:KY, esp:true}}},
      14:{luz:'lila', clima:{viento:'0'}, cam:[KX3-20,712,480], camV:[KX3-10,700,330], a:{cam:[KX3-15,708,420], camV:[KX3-10,698,300], ms:4800, curva:'ease-in-out'},
         act:{kapi:{pose:'kapi.sinhabla', x:KX3, y:KY}}},
      15:{luz:'clara', clima:{viento:'0'}, cam:[985,700,820], camV:[985,680,560],
         act:{kapi:{pose:'kapi.sin', x:KX3, y:KY, esp:true}, tata:{pose:'tata.posada', x:TX, y:KY, esp:true}},
         luego:[[900, ap=>ap.poner('tata',{pose:'tata.alas'})], [2200, ap=>ap.poner('tata',{pose:'tata.posada'})]]},
      16:{luz:'clara', clima:{viento:'0'}, cam:[985,660,1000], camV:[985,640,640], a:{cam:[985,300,1100], camV:[985,260,660], ms:2700, curva:'ease-in-out'},
         act:{kapi:{pose:'kapi.sin', x:KX3, y:KY, esp:true}, tata:{pose:'tata.vuelo', x:TX, y:KY-90, esp:true, a:{x:TX+110, y:60, ms:2600, curva:'ease-in'}}}},
      /* desde el aire (loop de diseño, vuelta 4: Tatarendy vuela a y 425, antes 330; con el celular acostado quedaba pegada al borde de arriba, junto a la barra de avance, con las alas cortadas) */
      17:{luz:'clara', clima:{viento:'0', aire:'1'}, cam:[1000,560,1900], camV:[1010,481,660], a:{cam:[1010,585,1700], camV:[1020,481,640], ms:9000, curva:'linear'},
         act:{tataA:{pose:'tata.vuelo', x:1180, y:425, esc:1.25, clase:'planea', v:{x:1060, y:250, esc:.8}}, kapiA:{pose:'kapi.sin', x:760, y:905, esc:.3, v:{x:960, y:900, esc:.24}}}}
    },
    css:`
.ap[data-ap="1g-m02"]{--h:440px}
.ap-cielo-m,.ap-cielo-v{left:-6000px;top:-6000px;width:14000px;height:6460px}
.ap-cielo-m{background:linear-gradient(180deg,#86cdee 0,#86cdee calc(100% - 900px),#bfe6f4 calc(100% - 380px),#fff8e2 calc(100% - 30px))}
.ap-cielo-v{background:linear-gradient(180deg,#6f7896 0,#6f7896 calc(100% - 900px),#8c8fa8 calc(100% - 420px),#c9c3b4 calc(100% - 150px),#f3dc8c calc(100% - 40px));opacity:0;transition:opacity 2.6s ease}
.ap-franja{left:-6000px;top:330px;width:14000px;height:130px;background:linear-gradient(180deg,#f7e08a00,#f9e28ecc 60%,#fdeeb0);opacity:0;transition:opacity 2.6s ease}
.ap-sol{left:520px;top:120px;width:130px;height:130px;border-radius:50%;background:radial-gradient(closest-side,#fff9dc 0 62%,#fff6c455 64%,#fff3c400);transition:opacity 2s ease}
.ap-nube{border-radius:999px;background:radial-gradient(60% 120% at 30% 100%,#fff 0 60%,#fff0 62%),radial-gradient(50% 150% at 62% 100%,#fff 0 60%,#fff0 62%),radial-gradient(40% 90% at 85% 100%,#fff 0 60%,#fff0 62%);animation:ap-deriva 90s linear infinite alternate;transition:opacity 2s ease}
@keyframes ap-deriva{to{translate:-120px 0}}
.ap-tormenta{-webkit-mask:linear-gradient(90deg,#0000,#000 14%,#000 82%,#0000),linear-gradient(180deg,#0000 0,#000 34%);mask:linear-gradient(90deg,#0000,#000 14%,#000 82%,#0000),linear-gradient(180deg,#0000 0,#000 34%);-webkit-mask-composite:source-in;mask-composite:intersect;opacity:0;translate:1500px 0;transition:opacity 2.4s ease,translate 5s ease-out;animation:ap-corre-nube 9s linear infinite alternate}
@keyframes ap-corre-nube{to{transform:translateX(-170px)}}
/* el agua empieza un poco arriba del horizonte: con la cámara corrida, la lámina de lejos deja ver un hueco entre cielo y agua */
.ap-agua{left:-6000px;top:436px;width:14000px;height:6000px;background:linear-gradient(180deg,#8fd3ea 0,#5fc0e6 180px,#44b3e2 420px)}
.ap-reflejo,.ap-picada{left:-400px;top:470px;width:2800px;height:300px}
.ap-reflejo{background:repeating-linear-gradient(180deg,#fff0 0 34px,#ffffff3d 34px 37px,#fff0 37px 78px);-webkit-mask:radial-gradient(60% 100% at 45% 0,#000 20%,#0000 75%);mask:radial-gradient(60% 100% at 45% 0,#000 20%,#0000 75%);animation:ap-riza 7s ease-in-out infinite alternate}
.ap-picada{background:repeating-linear-gradient(176deg,#fff0 0 13px,#ffffff66 13px 16px,#fff0 16px 31px);-webkit-mask:repeating-linear-gradient(90deg,#000 0 70px,#0000 70px 190px);mask:repeating-linear-gradient(90deg,#000 0 70px,#0000 70px 190px);opacity:0;transition:opacity 2s ease;animation:ap-pica 1.1s linear infinite}
@keyframes ap-riza{to{translate:26px 3px}}
@keyframes ap-pica{to{translate:-190px 0}}
.ap-suelo{left:-6000px;top:990px;width:14000px;height:5000px;background:#b8ce6d}
.ap-flota{animation:ap-flota 5.5s ease-in-out infinite alternate}.ap-flota.f2{animation-duration:6.7s;animation-delay:-2s}.ap-flota.f3{animation-duration:4.8s;animation-delay:-1s}
@keyframes ap-flota{to{translate:6px 4px}}
.ap-timbo{left:0;top:0;width:0;height:0}.ap-timbo img{position:absolute}
.ap-copa{transform-origin:42% 100%}
.ap-mata{transform-origin:50% 100%}
/* el viento sopla hacia la izquierda: la copa se mece, el pajonal y los juncos se acuestan */
.ap[data-viento="1"] .ap-copa{animation:ap-mece 2.6s ease-in-out infinite alternate;--m:-1.2deg}
.ap[data-viento="2"] .ap-copa{animation:ap-mece 1.2s ease-in-out infinite alternate;--m:-3deg}
.ap[data-viento="3"] .ap-copa{animation:ap-mece .7s ease-in-out infinite alternate;--m:-4.6deg}
@keyframes ap-mece{from{transform:skewX(calc(var(--m) * -.3)) rotate(calc(var(--m) * .15))}to{transform:skewX(calc(var(--m) * -2.2)) rotate(var(--m))}}
.ap[data-viento="1"] .ap-mata{animation:ap-acuesta 1.8s ease-in-out infinite alternate;animation-delay:var(--d);--m:6deg}
.ap[data-viento="2"] .ap-mata{animation:ap-acuesta .9s ease-in-out infinite alternate;animation-delay:var(--d);--m:16deg}
.ap[data-viento="3"] .ap-mata{animation:ap-acuesta .55s ease-in-out infinite alternate;animation-delay:var(--d);--m:24deg}
@keyframes ap-acuesta{from{transform:skewX(calc(var(--m) * .45))}to{transform:skewX(var(--m))}}
.ap-hojas{left:0;top:0;width:2000px;height:1000px;opacity:0;transition:opacity .8s ease}
.ap-hoja{position:absolute;left:2500px;width:34px;height:17px;border-radius:100% 0 100% 0;background:#7fa650;box-shadow:inset 0 0 0 2px #3e5a22;animation:ap-vuela var(--t) linear infinite;animation-delay:var(--d)}
.ap-hoja.h1{background:#b9db80}.ap-hoja.h2{background:#c8b26a;width:26px;height:13px}.ap-hoja.h3{background:#5e8e45;width:40px;height:20px}
@keyframes ap-vuela{from{transform:translate(0,0) rotate(0)}to{transform:translate(-3300px,110px) rotate(-720deg)}}
.ap[data-viento="1"] .ap-hojas{opacity:1}.ap[data-viento="1"] .ap-hoja:nth-child(n+5){display:none}
.ap[data-viento="2"] .ap-hojas{opacity:1}.ap[data-viento="2"] .ap-hoja:nth-child(n+10){display:none}
.ap[data-viento="3"] .ap-hojas{opacity:1}
/* el morral cuelga de la rama por la bandolera */
.ap-morral{transform-origin:50% 2%}.ap-morral .cola,.ap-a.vuela .ap-morral .colgada{display:none}.ap-a.vuela .ap-morral .cola{display:inline}
/* al volar gira sobre sí mismo y no sobre la rama */
.ap-a.vuela .ap-morral{translate:0 -190px;transform-origin:50% 74%}
.ap-a.cuelga .ap-morral{animation:ap-cuelga .7s ease-out both}
@keyframes ap-cuelga{from{transform:translate(-70px,60px) rotate(18deg);opacity:0}60%{transform:rotate(-7deg);opacity:1}to{transform:none}}
.ap[data-viento="1"] .ap-morral{animation:ap-hamaca 1.7s ease-in-out infinite alternate;--m:7deg}
.ap[data-viento="2"] .ap-morral{animation:ap-hamaca 1s ease-in-out infinite alternate;--m:16deg}
.ap[data-viento="3"] .ap-morral{animation:ap-hamaca .6s ease-in-out infinite alternate;--m:27deg}
@keyframes ap-hamaca{from{transform:rotate(calc(var(--m) * -.25))}to{transform:rotate(var(--m))}}
.ap-a.corre{animation:ap-punta 4.2s ease-in both}
@keyframes ap-punta{to{translate:96px -34px}}
.ap-destello{left:-34px;top:-34px;width:68px;height:68px;background:radial-gradient(closest-side,#fff 0 12%,#fff6a8cc 30%,#fff6a800 70%),conic-gradient(from 0deg,#fff0 0 40deg,#fffbd0 45deg,#fff0 50deg 130deg,#fffbd0 135deg,#fff0 140deg 220deg,#fffbd0 225deg,#fff0 230deg 310deg,#fffbd0 315deg,#fff0 320deg);border-radius:50%;animation:ap-titila 1.1s ease-in-out infinite alternate}
@keyframes ap-titila{from{transform:scale(.55) rotate(0);opacity:.55}to{transform:scale(1.15) rotate(40deg);opacity:1}}
.ap-a.nace{animation:ap-nace 1.5s ease-out both}@keyframes ap-nace{0%,55%{opacity:0}100%{opacity:1}}
.ap-a.apaga{animation:ap-apaga 1.6s ease-in both}@keyframes ap-apaga{to{opacity:0}}
.ap-a.aire>.ap-sombra{display:none}
.ap-a.trote .ap-fig{animation:ap-trote .34s ease-in-out infinite alternate}
@keyframes ap-trote{from{transform:translateY(0) rotate(-1.5deg)}to{transform:translateY(-9px) rotate(1.5deg)}}
.ap-a.planea>.ap-gira{animation:ap-planea 3.4s ease-in-out infinite alternate}
@keyframes ap-planea{from{translate:0 -10px}to{translate:26px 12px}}
/* luz */
.ap-velo.nublado{background:linear-gradient(180deg,#39405e,#4a5068 60%,#5a5a58)}
.ap-velo.lila{background:linear-gradient(180deg,#c9b9e6,#e3d7f0)}
.ap[data-luz="nube"] .ap-velo.nublado{opacity:.16}.ap[data-luz="nube"] .ap-cielo-v{opacity:.35}.ap[data-luz="nube"] .ap-sol{opacity:.3}.ap[data-luz="nube"] .ap-tormenta{opacity:.7;translate:900px 0}
.ap[data-luz="viento"] .ap-velo.nublado{opacity:.36}.ap[data-luz="viento"] .ap-cielo-v{opacity:1}.ap[data-luz="viento"] .ap-franja{opacity:1}.ap[data-luz="viento"] .ap-sol{opacity:0}.ap[data-luz="viento"] .ap-nube{opacity:0!important}.ap[data-luz="viento"] .ap-tormenta{opacity:1;translate:0 0}.ap[data-luz="viento"] .ap-picada{opacity:1}
.ap[data-luz="abre"] .ap-velo.nublado{opacity:.2}.ap[data-luz="abre"] .ap-cielo-v{opacity:.5}.ap[data-luz="abre"] .ap-franja{opacity:.6}.ap[data-luz="abre"] .ap-tormenta{opacity:.9;translate:-1500px 0}.ap[data-luz="abre"] .ap-sol{opacity:.8}
.ap[data-luz="lila"] .ap-velo.lila{opacity:.2}.ap[data-luz="lila"] .ap-tormenta{-webkit-mask:linear-gradient(90deg,#0000,#000 14%,#000 82%,#0000),linear-gradient(180deg,#0000 0,#000 34%);mask:linear-gradient(90deg,#0000,#000 14%,#000 82%,#0000),linear-gradient(180deg,#0000 0,#000 34%);-webkit-mask-composite:source-in;mask-composite:intersect;opacity:0;translate:-2600px 0}
.ap[data-luz="clara"] .ap-velo.lila{opacity:.05}.ap[data-luz="clara"] .ap-tormenta{-webkit-mask:linear-gradient(90deg,#0000,#000 14%,#000 82%,#0000),linear-gradient(180deg,#0000 0,#000 34%);mask:linear-gradient(90deg,#0000,#000 14%,#000 82%,#0000),linear-gradient(180deg,#0000 0,#000 34%);-webkit-mask-composite:source-in;mask-composite:intersect;opacity:0;translate:-2600px 0}
/* la vista desde el aire tapa todo lo demás */
.ap-aire{opacity:0;visibility:hidden}.ap[data-aire="1"] .ap-aire{opacity:1;visibility:visible}
.ap-aire-f{left:-6000px;top:-6000px;width:14000px;height:14000px;background:linear-gradient(180deg,#cfeaf5 0 42%,#a9c766 42% 100%)}
.ap[data-aire="1"] :is([data-c="hojas"],[data-c="act"]){visibility:hidden}
/* 29/12: en los celulares más chicos, el Kapi que se ve desde el aire quedaba detrás de REINICIAR: se para un poco más arriba en el pasto */
@media (orientation:portrait) and (max-height:700px){.ap-a[data-id="kapiA"]{translate:0 -124px}}
@media (orientation:portrait) and (max-height:700px){.ap-a[data-id="tataA"]{margin-top:66px}}   /* y Tatarendy vuela un poco más abajo: el ala no queda detrás de PARA CASA */
html[data-apertura="1g-m02"] :is(#stage,#escena){overflow:visible}
/* item 274: con el celular acostado, la escena sigue a los costados pero termina donde empieza la franja, que así llega a los bordes (como en P1-03) */
html[data-apertura="1g-m02"]:not(.retrato):not(.alta) #escena{clip-path:inset(-3000px -3000px 0 -3000px)}
`
  };
})();
