'use strict';
/* Apertura de 2.º M1 · ¡Cuidado con el tronco que respira! (item 256): «Kapi te cuenta lo que le pasó».
   Tres actos en tres pantallas, como en los docentes (P1-01, P1-02 y P1-03), con sus botones y sus cuatro señales:
   · AP_2G_M01.casa: la casa de Yrupe al ocaso. El fondo es el «Sol del palmar» del juego, sin cambios (el lienzo del
     juego va adentro de la capa «fondo»); la cámara sólo se acerca. Planos 1 a 6 (la llegada) y 17 a 22 (el papel).
   · AP_2G_M01.recuerdo: el relato de Kapi, de día y con otro clima para que se entienda que es un recuerdo. Un mundo
     largo con cuatro lugares: la laguna en calma (x 0), el pajonal con la tormenta (x 10000), el pozo de barro
     (x 22000) y el matorral con el ceibo (x 26000). Planos 7 a 16. La lluvia, el viento, el relámpago y la bruma van
     en CSS.
   Guion, tabla de planos y decisiones: aperturas-cortometraje-2026-12-19/2g-m01.html. Horizonte: y = 440. */
const AP_2G_M01 = (()=>{
  const R='recursos-2g-m01/img/', K='../arte/kit/personajes/';
  const BARRO='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22400%22 viewBox=%220 0 100 100%22 preserveAspectRatio=%22none%22%3E%3Cg fill=%22%236b3d22%22%3E%3Cpath d=%22M39.5 67.1Q41.7 69.0 39.9 71.1Q38.0 73.1 35.2 75.3Q32.4 77.5 28.8 75.9Q25.1 74.3 21.3 73.0Q17.5 71.8 18.1 69.1Q18.7 66.5 21.9 65.1Q25.1 63.8 28.7 62.4Q32.3 61.1 34.8 63.1Q37.4 65.2 39.5 67.1ZM80.6 73.2Q80.6 76.0 78.7 77.7Q76.8 79.4 74.6 80.4Q72.3 81.3 69.3 81.6Q66.2 81.8 63.0 80.3Q59.9 78.8 61.7 76.5Q63.6 74.1 65.2 72.5Q66.8 70.9 69.8 69.7Q72.9 68.6 76.7 69.5Q80.6 70.4 80.6 73.2ZM64.7 86.3Q67.7 88.0 65.0 89.8Q62.3 91.6 58.0 93.6Q53.7 95.5 48.7 93.7Q43.7 91.9 37.2 91.2Q30.8 90.5 33.4 88.3Q35.9 86.2 39.6 85.0Q43.2 83.8 47.8 83.6Q52.3 83.4 57.0 84.0Q61.6 84.6 64.7 86.3ZM21.5 52.9Q22.9 54.0 21.5 55.1Q20.1 56.1 19.0 57.1Q17.9 58.1 16.1 57.9Q14.3 57.7 13.5 56.5Q12.6 55.3 12.4 53.9Q12.2 52.6 13.6 52.0Q15.1 51.4 16.4 51.2Q17.7 51.0 18.9 51.4Q20.2 51.9 21.5 52.9ZM87.5 59.1Q88.4 60.0 87.7 61.0Q86.9 62.1 85.8 62.5Q84.6 63.0 83.3 63.0Q81.9 63.1 81.1 62.1Q80.3 61.1 80.5 60.0Q80.7 59.0 81.2 57.8Q81.7 56.6 83.2 56.4Q84.8 56.3 85.7 57.2Q86.6 58.1 87.5 59.1ZM28.7 7.5Q29.3 9.0 28.4 10.3Q27.4 11.6 25.5 12.7Q23.5 13.8 20.8 13.3Q18.1 12.9 17.1 11.6Q16.2 10.2 14.9 8.7Q13.7 7.3 16.5 6.8Q19.2 6.3 21.2 5.8Q23.2 5.2 25.6 5.6Q28.1 6.1 28.7 7.5ZM61.3 60.9Q61.2 62.0 61.1 63.0Q61.0 63.9 59.8 64.1Q58.5 64.2 57.2 64.5Q55.8 64.8 54.7 64.0Q53.7 63.2 53.9 62.1Q54.1 60.9 54.8 59.9Q55.6 58.9 57.1 59.1Q58.6 59.4 60.0 59.6Q61.4 59.9 61.3 60.9ZM92.8 82.6Q93.3 84.0 92.6 85.3Q92.0 86.7 90.4 87.3Q88.8 87.8 86.9 88.0Q85.0 88.1 83.6 86.9Q82.1 85.7 82.8 84.2Q83.4 82.7 84.3 81.4Q85.3 80.2 87.0 80.6Q88.7 81.0 90.5 81.1Q92.3 81.1 92.8 82.6Z%22/%3E%3Ccircle cx=%2242%22 cy=%2274%22 r=%221.5%22/%3E%3Ccircle cx=%2212%22 cy=%2264%22 r=%221.3%22/%3E%3Ccircle cx=%2279%22 cy=%2250%22 r=%221.4%22/%3E%3Ccircle cx=%2234%22 cy=%2214%22 r=%221.2%22/%3E%3Ccircle cx=%2263%22 cy=%2293%22 r=%221.6%22/%3E%3Ccircle cx=%2290%22 cy=%2272%22 r=%221.1%22/%3E%3C/g%3E%3Cpath fill=%22%238d5733%22 d=%22M33.1 66.4Q34.7 67.4 33.8 68.8Q32.9 70.2 29.9 70.5Q27.0 70.7 25.4 69.7Q23.7 68.6 23.6 67.4Q23.5 66.1 25.3 65.2Q27.1 64.2 29.3 64.9Q31.5 65.5 33.1 66.4ZM73.0 73.5Q73.9 74.4 72.9 75.3Q71.9 76.2 70.3 76.4Q68.7 76.6 67.4 76.0Q66.2 75.4 65.6 74.2Q65.0 73.1 66.8 72.7Q68.6 72.2 70.3 72.4Q72.0 72.5 73.0 73.5ZM54.8 85.4Q55.8 86.4 54.9 87.4Q54.0 88.4 50.5 88.3Q47.1 88.2 44.4 87.8Q41.7 87.4 41.6 86.4Q41.5 85.4 44.0 84.6Q46.5 83.8 50.2 84.1Q53.9 84.4 54.8 85.4Z%22/%3E%3C/svg%3E';
  const kapiPoses=(e)=>({
    'kapi.mira':{src:K+'kapi-mira.webp', w:296, h:464, e, habla:{src:K+'kapi-habla-tira.webp', w:338, h:456, n:3}},
    'kapi.habla':{src:K+'kapi-habla.webp', w:338, h:456, e, habla:{src:K+'kapi-habla-tira.webp', n:3}},
    'kapi.corre':{src:K+'kapi-corre.webp', w:368, h:448, e},
    'kapi.sorpresa':{src:K+'kapi-sorpresa.webp', w:256, h:457, e},
    'kapi.sentado':{src:K+'kapi-sentado.webp', w:351, h:430, e, ay:.93},
    'kapi.espaldas':{src:K+'kapi-espaldas.webp', w:267, h:450, e} });
  const cssComun=`
/* Kapi embarrado: las mismas manchas del juego, recortadas con el dibujo de la pose que tenga puesta */
.ap-vestido{position:absolute;left:0;top:0;width:100%;height:100%;display:none;opacity:.95;pointer-events:none}
.ap-a.barro>.ap-gira>.ap-fig>.ap-vestido{display:block}
.ap-a.trota>.ap-gira>.ap-fig{animation:ap-trota1 .32s ease-in-out infinite alternate}
@keyframes ap-trota1{to{transform:translateY(-10px) rotate(2deg)}}
.ap-a.respira>.ap-gira>.ap-fig{animation:ap-respira 2.6s ease-in-out infinite alternate}
@keyframes ap-respira{to{transform:scale(1.012,1.03)}}
.ap-a.brinco>.ap-gira{animation:ap-brinco .55s ease-out 1}
@keyframes ap-brinco{0%,100%{translate:0 0}40%{translate:0 -70px}}
.ap-a.agita>.ap-gira>.ap-fig{animation:ap-agita .36s ease-in-out infinite alternate}
@keyframes ap-agita{from{transform:rotate(-3deg)}to{transform:rotate(3deg) translateY(-4px)}}
`;
  /* ------------------------------------------------------------------ la casa de Yrupe (actos 1 y 3) */
  const EKC=.279, EYR=.299;
  const casa=(pieV=1180, altoV=1680, aco=false)=>{
    const KX=875, KY=978, YX=1420, YY=952, KXV=830, YXV=1170, EV=.8;
    const k=(pose,o={},ov={})=>Object.assign({pose, x:KX, y:KY, clase:'barro', v:Object.assign({x:KXV, y:pieV, esc:EV}, ov)}, o);
    const y=(pose,o={},ov={})=>Object.assign({pose, x:YX, y:YY, v:Object.assign({x:YXV, y:pieV-22, esc:EV}, ov)}, o);
    const luces=Array.from({length:16},(_,i)=>`<i class="${i>7?'tarde':''}" style="left:${150+(i*397)%1700}px;top:${640+(i*173)%300}px;animation-delay:${-(i*.7)}s"></i>`).join('');
    const MY=[YX-110,826,860], MYV=[YXV-110,pieV-130,560], MK=[KX+20,826,800], MKV=[KXV,pieV-120,480], CJ=[1090,690,1500], CJV=[1000,560,900];
    /* la cámara no sale del lienzo del juego: 2000 × 875 apaisado; 900 × altoV con el celular parado */
    const med=(a,b,c)=>Math.max(a, Math.min(b, c));
    const H=c=>[med(c[2]/2, c[0], 2000-c[2]/2), med(122.5+c[2]*.21875, c[1], 997.5-c[2]*.21875), c[2]];
    const Vv=c=>[med(550+c[2]/2, c[0], 1450-c[2]/2), med(560-altoV/2+c[2]*altoV/1800, c[1], 560+altoV/2-c[2]*altoV/1800), c[2]];
    /* Loop de diseño, vuelta 2 (H04) · celular acostado: la botonera ocupa el cuarto de arriba. Los planos medios y los primeros planos
       se abren un poco y la cámara sube, para que las cabezas y el papel queden debajo de los botones y de las huellas. */
    const ACO={3:[0,-22,1.1], 4:[0,-34,1.16], 5:[0,-22,1.1], 6:[0,-34,1.2], 18:[0,-24,1.08], 19:[10,-40,1.3], 20:[-70,-40,1.16], 21:[-20,-30,1.12]};
    const abrir=(c,m)=>c && [c[0]+m[0], c[1]+m[1], Math.round(c[2]*m[2])];
    const ajustar=P=>{ if(aco) for(const n in ACO){ const p=P[n]; p.cam=abrir(p.cam, ACO[n]); if(p.a && p.a.cam) p.a.cam=abrir(p.a.cam, ACO[n]); }
      for(const n in P){ const p=P[n]; if(p.cam) p.cam=H(p.cam); if(p.camV) p.camV=Vv(p.camV); if(p.a){ if(p.a.cam) p.a.cam=H(p.a.cam); if(p.a.camV) p.a.camV=Vv(p.a.camV); } } return P; };
    return {
      id:'2g-m01', vestido:BARRO, u:2.3, mundo:{w:2000,h:1000}, ref:{h:[1000,560,2000], v:[1000,560,900]},
      velos:['tarde2'],
      capas:[ {id:'fondo', p:1, html:`<div class="ap-lienzo"></div>`}, {id:'act', p:1}, {id:'luces', p:1, html:`<div class="ap-luciernagas">${luces}</div>`} ],
      actores:{ kapi:{quien:'kapi'}, yrupe:{quien:'yrupe'}, pegado:{html:`<div class="ap-fig ap-pegado"><span></span></div>`}, gotas:{html:`<div class="ap-fig ap-gotas"><i></i><i></i><i></i><i></i><i></i><i></i></div>`} },
      poses:Object.assign(kapiPoses(EKC), {
        'yrupe.quieta':{src:R+'yrupe-tira.webp', w:354, h:406, n:7, e:EYR, pico:'16.667%', sombra:.5},
        'yrupe.picotea':{src:R+'yrupe-tira.webp', w:354, h:406, n:7, cuadro:5, e:EYR, mudo:true, sombra:.5} }),
      planos:ajustar({
        /* 1 · plano general de establecimiento: Yrupe, quieta, mira el agua; la cámara avanza muy despacio */
        1:{luz:'ocaso', cam:[1000,560,2000], camV:[1000,560,900], a:{cam:[1010,566,1920], camV:[1000,565,880], ms:9000, curva:'linear'}, act:{yrupe:y('yrupe.quieta')}},
        /* 2 · el mismo plano: Kapi entra corriendo, embarrado; frena y mira a Yrupe, que da un respingo */
        2:{luz:'ocaso', cam:[1010,566,1920], camV:[1000,565,880],
           act:{yrupe:y('yrupe.quieta'), kapi:k('kapi.corre', {x:-200, clase:'barro trota', a:{x:KX, ms:2100, curva:'ease-out'}}, {x:420, a:{x:KXV, ms:2100, curva:'ease-out'}})},
           luego:[[2150, ap=>{ ap.poner('kapi',{pose:'kapi.mira', clase:'barro'}); ap.poner('yrupe',{clase:'respingo'}); }]]},
        /* 3 y 5 · plano medio de Yrupe, con Kapi de escorzo */
        3:{luz:'ocaso', cam:MY, camV:MYV, act:{yrupe:y('yrupe.quieta'), kapi:k('kapi.mira')}},
        /* 4 · plano medio de Kapi: agita los brazos y saltan gotas de barro */
        4:{luz:'ocaso', cam:MK, camV:MKV, act:{yrupe:y('yrupe.quieta'), kapi:k('kapi.habla', {clase:'barro agita', esp:true}), gotas:{x:KX, y:KY-150, clase:'salpica', z:990, v:{x:KXV, y:pieV-120}}}},
        5:{luz:'ocaso', cam:MY, camV:MYV, a:{cam:[MY[0],MY[1],MY[2]-40], camV:MYV, ms:2400, curva:'linear'}, act:{yrupe:y('yrupe.quieta', {clase:'inclina'}), kapi:k('kapi.mira')}},
        /* 6 · primer plano de Kapi: toma aire; el plano queda vivo mientras espera el toque en ESCUCHAR.
           Vuelta 3 (H02): apaisado, la cámara se abre (560 → 780) para que las orejas queden debajo de la botonera y el dibujo no se agrande de más */
        6:{luz:'ocaso', cam:[KX+6,760,780], camV:[KXV,pieV-150,360], act:{yrupe:y('yrupe.quieta'), kapi:k('kapi.mira', {clase:'barro respira'})}},
        /* 17 · plano conjunto: pasó el tiempo del relato (el sol más bajo, más luciérnagas) */
        17:{luz:'ocaso2', cam:CJ, camV:CJV, act:{yrupe:y('yrupe.quieta'), kapi:k('kapi.mira')}},
        /* 18 · plano medio desde atrás de Kapi: tiene un papel pegado en la espalda; Yrupe se acerca */
        18:{luz:'ocaso2', cam:[KX+110,820,900], camV:[KXV+70,pieV-130,520],
            act:{kapi:k('kapi.espaldas'), pegado:{x:KX-2, y:KY-150, z:985, v:{x:KXV-2, y:pieV-120, esc:EV}},
                 yrupe:y('yrupe.quieta', {clase:'camina', a:{x:KX+215, y:KY-10, ms:1500, curva:'linear'}}, {a:{x:KXV+170, y:pieV-8, ms:1500, curva:'linear'}})},
            luego:[[1550, ap=>ap.poner('yrupe',{clase:''})]]},
        /* 19 · inserto: Yrupe lo despega con la punta del pico */
        19:{luz:'ocaso2', cam:[KX+70,810,560], camV:[KXV+50,pieV-130,380],
            act:{kapi:k('kapi.espaldas'), pegado:{x:KX-2, y:KY-150, z:985, v:{x:KXV-2, y:pieV-120, esc:EV}}, yrupe:y('yrupe.picotea', {x:KX+215, y:KY-10}, {x:KXV+170, y:pieV-8})}},
        /* 20 · plano medio de Kapi, con el papel arriba (el papel grande es el del juego, encima de la escena) */
        20:{luz:'ocaso2', cam:[KX+213,800,820], camV:[KXV+50,pieV-140,520], act:{kapi:k('kapi.habla', {clase:'barro brinco', esp:true}), yrupe:y('yrupe.quieta', {x:KX+215, y:KY-10}, {x:KXV+170, y:pieV-8})}},
        /* 21 · plano medio de Yrupe */
        21:{luz:'ocaso2', cam:[KX+289,810,760], camV:[KXV+110,pieV-135,480], act:{kapi:k('kapi.mira'), yrupe:y('yrupe.quieta', {x:KX+215, y:KY-10}, {x:KXV+170, y:pieV-8})}},
        /* 22 · plano conjunto: la cámara se abre; Kapi, feliz */
        22:{luz:'ocaso2', cam:[KX+213,800,1000], camV:[KXV+70,pieV-135,520], a:{cam:CJ, camV:CJV, ms:1600, curva:'ease-out'}, act:{kapi:k('kapi.habla', {clase:'barro brinco', esp:true}), yrupe:y('yrupe.quieta', {x:KX+215, y:KY-10}, {x:KXV+170, y:pieV-8})}}
      }),
      css:cssComun+`
/* el lienzo del juego (el estero «Sol del palmar») va adentro de la capa del fondo, en el cuadro de referencia */
.ap[data-ap="2g-m01"] .ap-lienzo>.estero{position:absolute!important;inset:0!important;width:auto!important;height:auto!important;left:0!important;top:0!important;margin:0!important;zoom:1!important}
.ap[data-ap="2g-m01"] .ap-a[data-habla]>.ap-gira>.ap-fig.pico{animation-duration:.5s}
.ap-a.respingo>.ap-gira{animation:ap-respingo .8s ease-out 1}
@keyframes ap-respingo{0%,100%{translate:0 0;rotate:0deg}35%{translate:0 -60px;rotate:-6deg}}
.ap-a.inclina>.ap-gira>.ap-fig{animation:ap-inclina 1.6s ease-in-out infinite alternate}
@keyframes ap-inclina{to{transform:rotate(-5deg)}}
.ap-a.camina>.ap-gira>.ap-fig{animation:ap-pasos .6s steps(1,end) infinite}
@keyframes ap-pasos{0%{background-position-x:50%}50%{background-position-x:66.667%}}
/* luciérnagas: las primeras al llegar Kapi; más cuando termina el relato */
.ap-luciernagas i{position:absolute;width:9px;height:9px;border-radius:50%;background:#fff7a8;box-shadow:0 0 10px 4px #fff39a99;opacity:0;animation:ap-luciernaga 4.2s ease-in-out infinite}
.ap-luciernagas i.tarde{display:none}.ap[data-luz="ocaso2"] .ap-luciernagas i.tarde{display:block}
@keyframes ap-luciernaga{0%,100%{opacity:0;translate:0 0}40%{opacity:.95}60%{opacity:.8;translate:22px -26px}}
.ap-velo.tarde2{background:linear-gradient(180deg,#3b2a6c,#b6567a 45%,#f39a4c 62%,#1c2f4a)}
.ap[data-luz="ocaso2"] .ap-velo.tarde2{opacity:.16;mix-blend-mode:multiply}
/* el papel pegado en la espalda (el juego pone su dibujo) y las gotas de barro que saltan */
.ap-pegado{left:-34px;top:-20px;width:68px;height:40px;rotate:-14deg;filter:drop-shadow(0 0 8px #ffe9a0)}
.ap-pegado svg{width:100%;height:100%;display:block;overflow:visible}.ap-pegado span{position:absolute;inset:0;background:#fff2c3;border:3px solid #744328}.ap-pegado svg+span{display:none}
.ap-a[data-id="pegado"]>.ap-sombra,.ap-a[data-id="gotas"]>.ap-sombra{display:none}
.ap-gotas{left:0;top:0;width:0;height:0}
.ap-gotas i{position:absolute;left:-6px;top:-6px;width:12px;height:12px;border-radius:50%;background:#6b3d22;opacity:0}
.ap-a.salpica .ap-gotas i{animation:ap-gota1 .9s ease-out infinite}
.ap-gotas i:nth-child(1){--gx:-120px;--gy:-60px}.ap-gotas i:nth-child(2){--gx:-80px;--gy:-120px;animation-delay:.15s!important}.ap-gotas i:nth-child(3){--gx:-30px;--gy:-150px;animation-delay:.3s!important}.ap-gotas i:nth-child(4){--gx:40px;--gy:-150px;animation-delay:.1s!important}.ap-gotas i:nth-child(5){--gx:90px;--gy:-110px;animation-delay:.4s!important}.ap-gotas i:nth-child(6){--gx:130px;--gy:-50px;animation-delay:.25s!important}
@keyframes ap-gota1{0%{opacity:1;transform:translate(0,0) scale(.6)}60%{opacity:1;transform:translate(var(--gx),var(--gy)) scale(1)}100%{opacity:0;transform:translate(calc(var(--gx) * 1.2),calc(var(--gy) * .4)) scale(.7)}}
`
    };
  };
  /* ------------------------------------------------------------------ el recuerdo de Kapi (acto 2) */
  const EK2=.24, EYV=.6/2.3;
  const Z1=0, Z2=10000, Z3=22000, Z4=26000;
  const placa=(f,x,y,esp)=>({src:R+f, x, y, w:2000, css:esp?'transform:scaleX(-1)':''});
  const fila=(f,x0,n,y)=>Array.from({length:n},(_,i)=>placa(f, x0+i*1998, y, i%2));
  const mata=(f,x,y,w,esp,clase)=>({src:R+f, x, y, w, clase:'ap-mece1 '+(clase||''), css:esp?'scale:-1 1':''});
  const lej=(x,esp)=>({src:R+'ap-lejos.webp', x, y:176, w:1400, css:esp?'transform:scaleX(-1)':''});
  const bajas=(x0,n,y)=>Array.from({length:n},(_,i)=>({src:R+(i%3===1?'ap-junco.webp':'ap-paja.webp'), x:x0+i*330+(i%2)*60, y:y+(i%3)*46, w:230+(i%2)*40, css:i%2?'scale:-1 1':''}));   // quietas: son muchas
  const Y1=962, Y2=800, PX=Z3+960, PY=905, MX=Z4+1050, MY2=770;       // líneas de pies, el pozo y el matorral
  const kp=(pose,x,y,o={})=>Object.assign({pose, x, y, esp:o.der}, o);   /* 28/12: kapi-corre ya mira a la derecha, hacia donde va; no se espeja */
  const gotas=Array.from({length:10},(_,i)=>`<i style="left:${(i*97)%1000}px;animation-delay:${-(i*.37)}s"></i>`).join('');
  const recuerdo={
    id:'2g-m01r', vestido:BARRO, u:2.3, mundo:{w:2000,h:1000}, ref:{h:[1000,560,2000], v:[1000,560,900]},
    velos:['frio','rayo','lluvia','ocaso'],
    capas:[
      {id:'cielo', p:.1, html:`<div class="ap-cielo-r"></div><div class="ap-cielo-r c-tormenta"></div><div class="ap-cielo-r c-lluvia"></div><div class="ap-cielo-r c-abre"></div><div class="ap-cielo-r c-escampa"></div><div class="ap-nubarron"></div><div class="ap-rayos-r"></div>`},
      {id:'lejos', p:.3, html:`<div class="ap-agua-r"></div><div class="ap-bajo-r"></div>`,
        img:[{src:R+'ap-laguna.webp', x:-1000, y:318, w:2000, css:'transform:scaleX(-1)'}, {src:R+'ap-laguna.webp', x:998, y:318, w:2000},
             lej(3000), lej(4398,1), lej(5796), lej(7194,1), lej(8592), lej(9990,1)]},
      {id:'flot', p:.7, img:[{src:R+'ap-camalote.webp', x:980, y:590, w:230, clase:'ap-flota1'}, {src:R+'ap-camalote.webp', x:1560, y:650, w:170, clase:'ap-flota1 f2', css:'scale:-1 1'}, {src:R+'ap-camalote.webp', x:420, y:560, w:150, clase:'ap-flota1 f2'}]},
      {id:'suelo', p:1, html:`<div class="ap-suelo-r" style="left:-5000px;width:11500px;top:1205px"></div><div class="ap-suelo-r" style="left:6600px;width:26000px;top:965px"></div>`,
        img:[...fila('ap-pajonal.webp', Z1-1998, 4, 640), ...fila('ap-pajonal.webp', Z2-1998, 5, 400), ...fila('ap-pajonal.webp', Z3-1998, 3, 400), ...fila('ap-pajonal.webp', Z4-1998, 3, 400),
             {src:R+'ap-pozo.webp', x:Z3+300, y:644, w:1400, clase:'ap-placa-pozo'},
             mata('ap-junco.webp', Z1+120, 800, 210), mata('ap-junco.webp', Z1+1700, 790, 190, 1), mata('ap-paja.webp', Z1+2250, 830, 170), mata('ap-junco.webp', Z1+2900, 800, 200), mata('ap-paja.webp', Z1+3400, 840, 160, 1),
             {src:R+'ap-matorral.webp', x:MX-650, y:MY2-618, w:1300, clase:'ap-matorral'},
             ...bajas(Z1-300, 12, 1290), ...bajas(Z2-200, 24, 1050), ...bajas(Z3+100, 6, 1080), ...bajas(Z4-300, 6, 1050)]},
      {id:'act', p:1},
      {id:'aire', p:1.04, html:`<div class="ap-bruma-r" style="left:${Z4+200}px"></div><div class="ap-bruma-r b2" style="left:${Z4+900}px"></div><div class="ap-goteo" style="left:${MX-500}px;top:${MY2-560}px">${gotas}</div>`},
      {id:'frente', p:1.16, img:[mata('ap-junco.webp', Z1-250, 870, 330, 0, 'osc'), mata('ap-paja.webp', Z2+2700, 840, 260, 0, 'osc'), mata('ap-junco.webp', Z2+5600, 820, 300, 1, 'osc'), mata('ap-paja.webp', Z3+2450, 850, 280, 1, 'osc')]}
    ],
    actores:{ kapi:{quien:'kapi'}, yvytu:{},
      nasa:{html:`<div class="ap-fig ap-nasa"><span></span></div>`}, nube:{html:`<img class="ap-fig ap-nube-s" src="../arte/kit/objetos/nube-gotas.webp" alt="">`},
      tronco:{html:`<img class="ap-fig ap-tronco" src="../arte/kit/apoyos/tronco.webp" alt="">`}, mbyja:{html:`<img class="ap-fig ap-mbyja" src="recursos-1g-m01/img/vecino-yarara.webp" alt="">`},
      pastoA:{html:`<img class="ap-fig ap-mece1" src="${R}ap-paja.webp" alt="" style="left:-250px;top:-150px;width:170px"><img class="ap-fig ap-mece1 f2" src="${R}ap-junco.webp" alt="" style="left:90px;top:-190px;width:170px">`},
      pastoD:{html:`<img class="ap-fig ap-mece1 f2" src="${R}ap-paja.webp" alt="" style="left:-190px;top:-96px;width:150px;scale:-1 1"><img class="ap-fig ap-mece1" src="${R}ap-paja.webp" alt="" style="left:40px;top:-104px;width:160px">`},
      pozo:{html:`<div class="ap-fig ap-pozo-s"></div>`}, salpica:{html:`<div class="ap-fig ap-corona"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>`},
      p1:{}, p2:{}, p3:{}, p4:{}, p5:{}, p6:{} },
    poses:Object.assign(kapiPoses(EK2), {
      'yvytu.sola':{src:K+'yvytu-saluda-habla-tira.webp', w:333, h:333, n:2367/333,   /* item 258: el primer cuadro de la tira que ya usa el juego (el mismo dibujo; un archivo menos) */
         e:EYV, ax:.36, ay:.93, mudo:true} }),
    planos:{
      /* 7 · la laguna en calma: Ñasaindy cruza con el aviso y lo suelta (lo mueve el juego) */
      7:{luz:'plata', clima:{cielo:'plata', lluvia:0, viento:0}, cam:[Z1+1000,560,2000], camV:[Z1+900,600,900],
         act:{kapi:kp('kapi.mira', Z1+520, Y1, {esc:.85, v:{x:Z1+640}})}},
      /* 8 · travelling por el borde de la laguna: Kapi arranca al trote; se levanta brisa */
      8:{luz:'plata', clima:{cielo:'plata', lluvia:0, viento:1}, cam:[Z1+1050,640,1500], camV:[Z1+950,640,900], a:{cam:[Z1+2900,640,1500], camV:[Z1+2900,640,900], ms:5700, curva:'cubic-bezier(.3,0,.7,1)'},
         act:{kapi:kp('kapi.corre', Z1+640, Y1, {clase:'trota', a:{x:Z1+2640, ms:5700, curva:'cubic-bezier(.3,0,.7,1)'}})}},
      /* 9 · contrapicado suave sobre el pajonal: entra la tormenta. Señal 1: la nube (vuelta 4: más abierto y la nube más baja, entera; Kapi ya no pisa el borde) */
      9:{luz:'tormenta', clima:{cielo:'tormenta', lluvia:0, viento:2}, cam:[Z2+1050,420,1900], camV:[Z2+1000,420,900],
         act:{kapi:kp('kapi.sorpresa', Z2+700, Y2, {v:{x:Z2+820}}), nube:{x:Z2+1330, y:240, z:5, clase:'entra', v:{x:Z2+1140, y:60}}}},
      /* 10 · travelling bajo la lluvia, del pajonal al claro */
      10:{luz:'lluvia', clima:{cielo:'lluvia', lluvia:2, viento:2}, cam:[Z2+1050,560,1600], camV:[Z2+1000,560,900], a:{cam:[Z2+2900,570,1500], camV:[Z2+2950,570,900], ms:3600, curva:'cubic-bezier(.3,0,.6,1)'},
         act:{kapi:kp('kapi.corre', Z2+700, Y2, {clase:'trota', a:{x:Z2+2700, ms:3600, curva:'cubic-bezier(.3,0,.6,1)'}}),
              pastoA:{x:Z2+3200, y:Y2-22, z:760}, tronco:{x:Z2+3200, y:Y2+4, z:790}, pastoD:{x:Z2+3200, y:Y2+26, z:830}}},
      /* 11 · plano medio en el claro: el «tronco» entre los pastos. Señal 2: el tronco */
      11:{luz:'lluvia', clima:{cielo:'lluvia', lluvia:2, viento:1}, cam:[Z2+2940,640,1150], camV:[Z2+3000,640,760],
         act:{kapi:kp('kapi.habla', Z2+2700, Y2, {der:true, v:{x:Z2+2800}}), pastoA:{x:Z2+3200, y:Y2-22, z:760}, tronco:{x:Z2+3200, y:Y2+4, z:790}, pastoD:{x:Z2+3200, y:Y2+26, z:830}}},
      /* 12 · golpe de zoom y relámpago: el tronco «respira» y se alza: era Mbyja (lo mueve el juego) */
      12:{luz:'lluvia', clima:{cielo:'lluvia', lluvia:2, viento:1, rayo:1}, cam:[Z2+2950,650,1040], camV:[Z2+3000,650,720], a:{cam:[Z2+2960,655,920], camV:[Z2+3000,655,660], ms:420, curva:'cubic-bezier(.2,.9,.3,1)'},
         act:{kapi:kp('kapi.mira', Z2+2700, Y2, {v:{x:Z2+2800}}), pastoA:{x:Z2+3200, y:Y2-22, z:760}, tronco:{x:Z2+3200, y:Y2+4, z:790, clase:'respira2'}, pastoD:{x:Z2+3200, y:Y2+26, z:830}}},
      /* 13 · travelling rápido: Kapi sale disparado; Mbyja queda atrás; la lluvia afloja */
      13:{luz:'lluvia', clima:{cielo:'lluvia', lluvia:1, viento:1, rayo:0}, cam:[Z2+3000,600,1500], camV:[Z2+3000,600,900], a:{cam:[Z2+6300,600,1500], camV:[Z2+6300,600,900], ms:5600, curva:'cubic-bezier(.35,0,.5,1)'},
         act:{kapi:kp('kapi.corre', Z2+2700, Y2, {clase:'trota', v:{x:Z2+2800}, a:{x:Z2+6900, ms:5600, curva:'cubic-bezier(.3,0,.6,1)'}}),
              pastoA:{x:Z2+3200, y:Y2-22, z:760}, mbyja:{x:Z2+3200, y:Y2+6, z:790}, pastoD:{x:Z2+3200, y:Y2+26, z:830}}},
      /* 14 · plano bajo, a ras del barro. Señal 3: el pozo. Después Kapi llega, resbala y cae sentado (lo mueve el juego) */
      14:{luz:'abre', clima:{cielo:'abre', lluvia:1, viento:1}, cam:[PX,760,1250], camV:[PX,720,860],
         act:{pozo:{x:PX, y:PY, z:5}}},
      /* 15 · travelling que frena en un plano conjunto: el matorral con el ceibo. Señal 4: quien se asoma */
      15:{luz:'escampa', clima:{cielo:'escampa', lluvia:0, viento:1, bruma:1}, cam:[Z4+250,560,1500], camV:[Z4+420,560,900], a:{cam:[MX-240,560,1500], camV:[MX-170,560,900], ms:4200, curva:'cubic-bezier(.3,0,.3,1)'},
         act:{kapi:kp('kapi.corre', Z4-150, Y2, {clase:'barro trota', a:{x:MX-560, ms:4200, curva:'cubic-bezier(.3,0,.3,1)'}, v:{a:{x:MX-400, ms:4200, curva:'cubic-bezier(.3,0,.3,1)'}}})},
         luego:[[4250, ap=>{ ap.poner('kapi',{pose:'kapi.mira', clase:'barro', esp:false}); ap.poner('yvytu',{pose:'yvytu.sola', x:MX-212, y:MY2-86, z:5, clase:'asoma', esc:.9}); ap.raiz.dataset.matorral='1'; }]]},
      /* 16 · plano conjunto de los dos: Yvytu salta del matorral y cae al lado de Kapi (lo mueve el juego) */
      16:{luz:'escampa', clima:{cielo:'escampa', lluvia:0, viento:1, bruma:1, matorral:0}, cam:[MX-300,600,1250], camV:[MX-240,590,820],
         act:{kapi:kp('kapi.sorpresa', MX-560, Y2, {clase:'barro', v:{x:MX-400}}), yvytu:{pose:'yvytu.sola', x:MX-212, y:MY2-86, z:5, clase:'asoma', esc:.9}}}
    },
    css:cssComun+`
html[data-apertura="2g-m01r"] #escena>.estero{visibility:hidden}
/* cielos del recuerdo: plata (calma), tormenta (pizarra y violeta, con una franja amarilla abajo), lluvia, se abre y escampa */
.ap-cielo-r{left:-9000px;top:-6000px;width:50000px;height:6460px;background:linear-gradient(180deg,#b9c7d2 0,#b9c7d2 calc(100% - 900px),#d3dde3 calc(100% - 380px),#eef2f1 100%);transition:opacity 1.8s ease}
.ap-cielo-r:not(:first-child){opacity:0}
.ap-cielo-r.c-tormenta{background:linear-gradient(180deg,#4a4660 0,#4a4660 calc(100% - 900px),#6a6485 calc(100% - 420px),#9a93a8 calc(100% - 150px),#f1dc7a calc(100% - 40px),#f6e89a 100%)}
.ap-cielo-r.c-lluvia{background:linear-gradient(180deg,#5d6f86 0,#5d6f86 calc(100% - 900px),#7f93a8 calc(100% - 300px),#a9bbc8 100%)}
.ap-cielo-r.c-abre{background:linear-gradient(180deg,#8fa3a6 0,#8fa3a6 calc(100% - 900px),#b7c9c0 calc(100% - 300px),#dfe9d2 100%)}
.ap-cielo-r.c-escampa{background:linear-gradient(180deg,#9fb6c9 0,#9fb6c9 calc(100% - 900px),#e9c9a8 calc(100% - 380px),#ffc98a calc(100% - 120px),#ffdfa0 100%)}
.ap[data-cielo="tormenta"] .c-tormenta,.ap[data-cielo="lluvia"] .c-lluvia,.ap[data-cielo="abre"] .c-abre,.ap[data-cielo="escampa"] .c-escampa{opacity:1}
/* el nubarrón que entra por la derecha */
.ap-nubarron{left:1500px;top:-260px;width:1900px;height:620px;opacity:0;translate:700px 0;transition:opacity 1.6s ease,translate 5s ease-out;
  background:radial-gradient(closest-side,#3a3650 70%,#3a365000) 0 40%/46% 70% no-repeat,radial-gradient(closest-side,#45405e 70%,#45405e00) 30% 10%/50% 80% no-repeat,radial-gradient(closest-side,#35314a 70%,#35314a00) 70% 30%/52% 86% no-repeat,radial-gradient(closest-side,#4f4a69 70%,#4f4a6900) 100% 60%/44% 66% no-repeat,radial-gradient(closest-side,#5a5574 70%,#5a557400) 45% 90%/60% 50% no-repeat}
.ap[data-cielo="tormenta"] .ap-nubarron{opacity:1;translate:0 0}.ap[data-cielo="lluvia"] .ap-nubarron{opacity:.55;translate:-300px 0}
/* rayos naranjas entre las nubes, cuando escampa */
.ap-rayos-r{left:1500px;top:-300px;width:2400px;height:900px;opacity:0;transition:opacity 2s;background:repeating-conic-gradient(from 150deg at 60% 0,#ffd58a00 0 6deg,#ffd58a8c 9deg 12deg,#ffd58a00 15deg 24deg);-webkit-mask:linear-gradient(180deg,#000,#0000 85%);mask:linear-gradient(180deg,#000,#0000 85%)}
.ap[data-cielo="escampa"] .ap-rayos-r{opacity:.8}
.ap-agua-r{left:-9000px;top:436px;width:12010px;height:6000px;background:linear-gradient(180deg,#eef3f3 0,#d5e3e8 46px,#b9d0da 170px,#9cbfd0 360px,#8bb3c8 560px)}
.ap-bajo-r{left:3000px;top:446px;width:40000px;height:6000px;background:linear-gradient(180deg,#a9c98a 0,#b5d07c 300px,#b8ce6d 900px)}
.ap-suelo-r{position:absolute;height:5000px;background:#b8ce6d}
.ap[data-ap="2g-m01r"] .ap-capa[data-c="lejos"] img{transition:filter 1.8s ease}
.ap[data-ap="2g-m01r"]:is([data-cielo="tormenta"],[data-cielo="lluvia"]) .ap-capa[data-c="lejos"] img{filter:brightness(.72) saturate(.7)}
/* la luz de cada tramo, sobre todo el cuadro */
.ap-velo.frio{background:linear-gradient(180deg,#2c3f66,#3d5a78);mix-blend-mode:multiply}
.ap[data-luz="plata"] .ap-velo.frio{opacity:.1}.ap[data-luz="tormenta"] .ap-velo.frio{opacity:.34}.ap[data-luz="lluvia"] .ap-velo.frio{opacity:.4}.ap[data-luz="abre"] .ap-velo.frio{opacity:.2}
.ap-velo.ocaso{background:linear-gradient(180deg,#b98ac9,#f5a184 45%,#fbc36a);--ap-luz:2.4s}
/* Loop de diseño, vuelta 3 (H01): la vuelta al presente tiñe el cuadro de ocaso sin borrarlo; Kapi sigue a la vista mientras termina la frase */
.ap[data-luz="ocaso"] .ap-velo.ocaso{opacity:.42;mix-blend-mode:multiply}
.ap-velo.rayo{background:#f4f8ff}
.ap[data-rayo="1"] .ap-velo.rayo{animation:ap-rayo 1s ease-out 1}
@keyframes ap-rayo{0%,100%{opacity:0}6%{opacity:.85}14%{opacity:.15}22%{opacity:.7}}
.ap-velo.lluvia{background:repeating-linear-gradient(104deg,#fff0 0 27px,#e3faffa8 28px 30px,#fff0 31px 67px);-webkit-mask:repeating-linear-gradient(180deg,#000 0 22px,#0000 23px 68px);mask:repeating-linear-gradient(180deg,#000 0 22px,#0000 23px 68px);animation:ap-llueve .55s linear infinite}
.ap[data-lluvia="2"] .ap-velo.lluvia{opacity:.62}.ap[data-lluvia="1"] .ap-velo.lluvia{opacity:.28}
@keyframes ap-llueve{to{-webkit-mask-position:-17px 68px;mask-position:-17px 68px}}
/* viento en las matas; camalotes que flotan */
.ap-mece1{transform-origin:50% 100%;animation:ap-mece1 3.4s ease-in-out infinite alternate}.ap-mece1.f2{animation-duration:4.1s;animation-delay:-1.3s}
.ap[data-viento="0"] .ap-mece1{animation-play-state:paused}.ap[data-viento="2"] .ap-mece1{animation-name:ap-rafaga1;animation-duration:1.3s}
@keyframes ap-mece1{from{rotate:-1.5deg}to{rotate:2deg}}
@keyframes ap-rafaga1{from{rotate:-7deg}to{rotate:-2deg}}
.ap-mece1.osc{filter:brightness(.75) saturate(.9)}
.ap-flota1{animation:ap-flota1 6.5s ease-in-out infinite alternate}.ap-flota1.f2{animation-duration:7.7s;animation-delay:-2s}
@keyframes ap-flota1{to{translate:4px 3px}}
.ap-placa-pozo{-webkit-mask:linear-gradient(90deg,#0000,#000 9%,#000 91%,#0000);mask:linear-gradient(90deg,#0000,#000 9%,#000 91%,#0000)}
.ap[data-matorral="1"] .ap-matorral{transform-origin:50% 100%;animation:ap-sacude1 .5s ease-in-out infinite alternate}
@keyframes ap-sacude1{from{rotate:-.5deg}to{rotate:.6deg;scale:1.006 1}}
/* bruma baja y gotas que caen de las hojas, cuando escampa */
.ap-bruma-r{top:680px;width:1300px;height:150px;opacity:0;transition:opacity 2s;background:radial-gradient(closest-side,#fffdf070,#fffdf030 50%,#fffdf000);animation:ap-bruma-r 24s ease-in-out infinite alternate}
.ap-bruma-r.b2{top:730px;animation-duration:31s;animation-direction:alternate-reverse}
.ap[data-bruma="1"] .ap-bruma-r{opacity:1}
@keyframes ap-bruma-r{from{translate:-80px 0}to{translate:80px 0}}
.ap-goteo{width:1000px;height:560px;opacity:0}.ap[data-bruma="1"] .ap-goteo{opacity:1}
.ap-goteo i{position:absolute;top:0;width:6px;height:11px;border-radius:50% 50% 50% 50%/65% 65% 35% 35%;background:#d9f1ff;opacity:0;animation:ap-gotea 3.7s ease-in infinite}
@keyframes ap-gotea{0%{translate:0 120px;opacity:0}10%{opacity:.9}90%{opacity:.9}100%{translate:0 540px;opacity:0}}
/* piezas sueltas */
.ap[data-ap="2g-m01r"] .ap-a:is([data-id="nasa"],[data-id="nube"],[data-id="pozo"],[data-id="salpica"],[data-id^="p"])>.ap-sombra{display:none}
.ap-nasa{left:-165px;top:-86px;width:330px}.ap-nasa svg{width:330px;height:auto;display:block;overflow:visible}
.ap-nasa span{position:absolute;left:0;top:40px;width:330px;height:50px;border-radius:50%;background:#e9e2d0;border:3px solid #352315}.ap-nasa svg+span{display:none}
.ap-nube-s{left:-210px;top:-188px;width:420px;filter:saturate(1.3) brightness(.64)}
.ap-a.entra{animation:ap-entra 1.2s ease-out 1 both}
@keyframes ap-entra{from{opacity:0;translate:260px 0}to{opacity:1;translate:0 0}}
.ap-tronco{left:-175px;top:-150px;width:350px;filter:brightness(.82) saturate(.8)}
.ap-a.respira2 .ap-tronco{animation:ap-respira2 .5s ease-in-out infinite alternate;transform-origin:50% 100%}
@keyframes ap-respira2{to{transform:scale(1.03,1.1)}}
.ap-mbyja{left:-115px;top:-205px;width:230px;transform-origin:50% 100%}
.ap-a.alza .ap-mbyja{animation:ap-alza .55s cubic-bezier(.2,1.4,.4,1) 1 both}
@keyframes ap-alza{from{transform:scale(1.2,.25)}to{transform:none}}
.ap[data-ap="2g-m01r"] .ap-a[data-id^="pasto"]>.ap-sombra{display:none}
.ap-pozo-s{left:-330px;top:-70px;width:660px;height:140px;border-radius:50%}
.ap-corona{left:0;top:0;width:0;height:0}
.ap-corona i{position:absolute;left:-9px;top:-9px;width:18px;height:18px;border-radius:50%;background:#6b4e37;opacity:0}
.ap-a.salta .ap-corona i{animation:ap-gota1 1s ease-out 1 both}
${Array.from({length:9},(_,i)=>`.ap-corona i:nth-child(${i+1}){--gx:${(i-4)*62}px;--gy:${-170+Math.abs(i-4)*26}px;animation-delay:${(i%3)*.05}s!important}`).join('')}
@keyframes ap-gota1{0%{opacity:1;transform:translate(0,0) scale(.6)}60%{opacity:1;transform:translate(var(--gx),var(--gy)) scale(1)}100%{opacity:0;transform:translate(calc(var(--gx) * 1.2),calc(var(--gy) * .4)) scale(.7)}}
.ap-pedazo{left:-22px;top:-13px;width:44px}.ap-pedazo svg{width:100%;height:auto;display:block;overflow:visible}
.ap-pedazo span{display:block;width:44px;height:26px;background:#fff2c3;border:3px solid #744328}.ap-pedazo svg+span{display:none}
.ap-a.planea{transition:left var(--ms) ease-out,top var(--ms) cubic-bezier(.3,0,.7,1)}
.ap-a.planea>.ap-gira{animation:ap-planea1 .9s ease-in-out infinite alternate}
@keyframes ap-planea1{from{translate:-14px 0;rotate:-18deg}to{translate:14px 0;rotate:16deg}}
.ap-a.asoma>.ap-gira>.ap-fig{clip-path:inset(0 0 52% 0);animation:ap-asoma1 1.2s ease-in-out infinite alternate}
@keyframes ap-asoma1{from{translate:0 26px}to{translate:0 0}}
.ap-a.salto{transition:left var(--ms) cubic-bezier(.3,0,.5,1),top var(--ms) cubic-bezier(.36,-.9,.75,.85)}
`
  };
  for(let i=1;i<=6;i++) recuerdo.actores['p'+i]={html:`<div class="ap-fig ap-pedazo"><span></span></div>`};
  return {casa, recuerdo, lugares:{Z1, Z2, Z3, Z4, Y1, Y2, PX, PY, MX, MY2}};
})();
