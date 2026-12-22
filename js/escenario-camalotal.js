// Escenario de 1.º M3, a partir de los dibujos de escenarios-ibera.
// Pintar sólo al cambiar el encuadre, la dirección o al dejar la orilla.
// La línea de costa cae entre los pies de Kapi y el lomo de Itá.
// ajustes es un único objeto optativo que decide cada módulo; sin él (o con una clave en 0, null o ausente) el dibujo es el de siempre.
//   ancho, alto: tamaño del lienzo en unidades de dibujo, para pintarlo con la proporción de la pantalla (sin estirar ni recortar)
//   horizonte, pie: altura de la línea del monte y de los pies de los personajes
//   nitidez: píxeles por unidad (1 a 2)
//   despejado: primeros planos livianos (una palmera grande por lado, otra chica más atrás, menos pasto en las esquinas)
//   islas: palmeras sobre los embalsados de los costados, para las escenas de agua
//   soloAgua: con la costa alta (tableros) los camalotes de la orilla no se dibujan flotando sobre el pasto
//   escalaPalmeras: achica las palmeras del marco (islas y apoyo despejado); 1.º M3 en vertical las baja para que manden los personajes
//   palmeras: lista [lugar 0-1, alto, escala] que reemplaza las palmeras de apoyo de C ([] = ninguna)
function pintarCamalotal(marco, vertical, orilla, direccion, costa, ajustes) {
 const aj=ajustes||{}, q=aj.nitidez||1, despejado=!!aj.despejado
 const V=vertical, W=aj.ancho||(V?390:1366), H=aj.alto||(V?734:640), alto=H, pie=aj.pie||(V?640:624)
 const tema=['A','B','C'].indexOf(direccion), neutro=tema<0
 const A=tema<=0,B=tema===1,C=tema===2
 const PI=Math.PI,sen=Math.sin,cos=Math.cos
 let azar=10287+tema*382+(V?117:0)
 function r(a=0,b=1){azar=Math.imul(48271,azar)>>>0;return a+(b-a)*azar/4294967296}
 const uno=a=>a[~~r(0,a.length)], color=(a,b,c)=>A?a:B?b:c
 const crear=(w,h)=>{let c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c}
 let fondo=crear(W*q,H*q),c=fondo.getContext('2d')
 c.scale(q,q)
 marco.replaceChildren(fondo)
 const trazo=(f,s,w)=>{if(f){c.fillStyle=f;c.fill()}if(s){c.lineCap=c.lineJoin='round';c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
 function forma(d,f,s,w=1){const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineCap=c.lineJoin='round';c.lineWidth=w;c.stroke(p)}}
 function oval(x,y,a,b,f,s,w=1,t=0){c.beginPath();c.ellipse(x,y,a,b,t,0,2*PI);trazo(f,s,w)}
 function caja(x,y,a,b,f){c.fillStyle=f;c.fillRect(x,y,a,b)}
 function linea(x,y,X,Y,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);trazo(null,col,w)}
 function curva(x,y,u,v,X,Y,col,w=1){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,X,Y);trazo(null,col,w)}
 function local(x,y,s,fn,t=0,sy=s){c.save();c.translate(x,y);c.rotate(t);c.scale(s,sy);fn();c.restore()}
 function alfa(a,fn){c.save();c.globalAlpha*=a;fn();c.restore()}
 function tonos(g,cols){cols.forEach((k,i)=>g.addColorStop(i/(cols.length-1),k));return g}
 const grad=(a,b,...cols)=>tonos(c.createLinearGradient(0,a,0,b),cols)
 function luz(x,y,radio,col){let g=c.createRadialGradient(x,y,0,x,y,radio);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');caja(x-radio,y-radio,2*radio,2*radio,g)}
 // Sólo se mueven recortes pequeños. El paisaje y la luz quedan inmóviles.
 function capa(nombre,x,y,w,h,fn,d=6,delay=-2){
   const base=c, el=crear(w*q,h*q);c=el.getContext('2d');c.scale(q,q);c.translate(-x,-y);fn();c=base
   el.className="aire-"+nombre;el.style.cssText='left:'+100*x/W+'%;top:'+100*y/H+'%;width:'+100*el.width/q/W+'%;height:'+100*el.height/q/H+'%;animation-duration:'+d+'s;animation-delay:'+delay+'s'
   marco.append(el)
 }
 const tinta=color('#194737','#123834','#27402f'),osc=color('#155f50','#0c4943','#1f5a43'),foll=color('#388851','#21705a','#3f8150'),verde=color('#72b84b','#59a353','#7fb347'),lima=color('#badf59','#a8d65a','#d3dc5a'),filo=color('#ffee92','#ffed83','#ffe790')
 const corteza=color('#653d2d','#583632','#482737'), madera=color('#a85f37','#935037','#924436'),caramelo=color('#df9051','#ce7749','#ec8441')
 const horizonte=aj.horizonte||(V?375:284), suelo=orilla?costa:H
 const solX=W*(V?.76:color(.707,.63,.724))
 const solY=horizonte-(V?color(65,45,32):color(115,63,40))
 const cielo=neutro?['#93ddee','#d8f7f8','#fff8db']:color(['#3baede','#8edff1','#fffbce'],['#26989f','#7edcc8','#ffefac'],['#a178ae','#fc8d70','#ffcf68'])
 function nube(x,y,s,sy=s){
   local(x,y,s,()=>{
    const p='M-154 0 Q-150 -8 -121 -10 Q-111 -36 -78 -28 C-70 -59 -50 -66 -28 -59 C-7 -134 85 -114 87 -52 Q124 -55 132 -24 Q150 -31 161 -13 Q194 -10 198 -4 Q181 2 111 1 Q45 10 -24 5Z'
    forma(p,grad(-108,7,color('#fffef3','#fff9de','#fff0b2'),color('#fffcef','#fff6c6','#ffbe71'),color('#c2eef0','#a0e5d7','#ec8470')))
    forma('M-102 -12Q-76 -28 -54 -19Q-27 -62 14 -32Q49 -65 84 -37Q104 -21 126 -17Q40 -21 -15 -8Z',color('#d6f3ef','#c6f0d4','#ffda8990'))
    linea(-139,10,-77,10,'#fff8d99c',4);linea(100,10,146,10,'#fff8d9bb',3)
   },0,sy)
 }
 function cieloAbierto(){
   caja(0,0,W,H,'#fffbef');caja(0,0,W,horizonte+5,grad(0,horizonte,...cielo))
   luz(solX,solY,V?151:295,color('#fff9baee','#fff5c9ed','#ffdf6ef5'))
   for(let i=0;i<17;i++){
    const x=r(-20,W),y=r(40,horizonte-20)
    oval(x,y,r(24,135),r(1,3),'#fffce12a',null,1,-.025)
   }
   const rad=V?(C?36:24):(C?70:42)
   oval(solX,solY,rad*1.4,rad*1.4,'#fffbb832')
   oval(solX,solY,rad,rad,'#fffdd4')
   for(let i=0;i<4;i++){
    let s=(V?.49:1)*r(.56,1.00),x=W*([.12,.875,.36,.63][i]),y=horizonte*(i<2?.79:.48)
    if(C)y-=40
    if(i===2)capa('nube',x-168*s,y-118*s,380*s,141*s,()=>alfa(.77,()=>nube(x,y,s)),39,-12)
    /* vuelta 2 (común, V4-C1): con el celular parado la nube baja de la izquierda quedaba chica y redonda detrás de la palmera y
       se leía como un segundo sol; ahí va más larga y chata */
    else if(V&&i===0) alfa(B?.5:.88,()=>nube(x,y,s*1.15,s*.5))
    else alfa(B?.5:.88,()=>nube(x,y,s))
   }
   {
    const x=V?W*.27:W*.39,y=horizonte-(V?47:76),s=V?.52:.86
    capa('ave',x-13,y-29,125,59,()=>local(x,y,s,()=>{
     for(const [a,b,z] of [[0,0,1],[36,-16,.74],[62,-5,.59]])local(a,b,z,()=>{
      forma('M-9 -4Q-1 -4 2 0Q7 -7 17 -7Q8 -4 3 4L0 4Q-5 -2 -9 -4',color('#347984','#356b68','#7c4a54'))
     })
    }),29,-7)
   }
 }
 // Una línea irregular de monte bajo, con claros y copas superpuestas.
 function monte(y,altura,pal){
  for(let x=-46;x<W+70;){
   let h=altura*r(.4,1.15)*(.78+.29*sen(x/79)+.14*sen(x/33)),w=r(18,48)
   oval(x,y,w,h,pal)
   for(let j=0;j<8;j++){let a=j*PI/8;oval(x+w*cos(a)*.85,y-h*sen(a)*.85,w*.26,h*r(.18,.36),pal)}
   x+=r(16,38)
  }
 }
 function abanico(x,y,s,col,claro){
  local(x,y,s,()=>{
    forma('M-5 0 Q3 -72 -2 -125 L4 -125 Q10 -82 5 0Z',col)
    for(let i=-5;i<=5;i++)local(0,-120,r(.65,1.07),()=>{
      linea(0,0,0,-42,col,2.7)
      c.beginPath();c.moveTo(0,-20)
      for(let j=-6;j<=6;j++){let a=j*.108,l=(j%2?43:54)+r(-3,4);c.lineTo(sen(a)*l,-cos(a)*l)}
      c.closePath();trazo(i%2?col:claro)
    },i*.456)
  })
 }
 // Hoja pinnada con nervio curvo y raquis que se arquea hacia el suelo.
 function pluma(x,y,s,t,f,claro,borde){
  local(x,y,s,()=>{
   // Folíolos colgantes de dos largos sobre un raquis arqueado.
   for(let k of [-1,1]){
    c.beginPath();c.moveTo(0,0)
    for(let j=0;j<19;j++){
     let u=j/19,a=149*u,b=-146*u+173*u*u,l=(.32+.68*sen(u*PI)**.65)*(k===1?52:28)*(1-.3*u)
     let dx=(.26+u)*l,dy=(k+u*.6)*l
     c.quadraticCurveTo(a+dx*.8,b+dy*.3,a+dx,b+dy)
     c.quadraticCurveTo(a+dx*.7+6,b+dy*.27,a+8+dx*.25,b+dy*.24-3+u*7)
    }
    c.quadraticCurveTo(155,28,161,55);c.quadraticCurveTo(81,-76,0,0);c.closePath()
    trazo(borde?grad(-53,36,k===1?claro:lima,k===1?f:claro,k===1?osc:f):f,borde,1.7)
   }
   curva(0,0,81,-81,159,47,claro,5);curva(0,0,81,-81,159,47,borde||f,1.85)
   if(borde)for(let i=1;i<18;i++){
    let u=i/19,a=149*u,b=-146*u+173*u*u,l=(.32+.68*sen(u*PI)**.65)*43*(1-.3*u)
    curva(a+1,b,a+l*(.26+u)*.72+2,b+l*.39,a+l*(.26+u),b+l*(1+u*.38),'#f8fc9a6d',2)
   }
  },t,Math.abs(s))
 }
 function palmera(x,y,h,s,t=0,silueta=null,frutos=false){
  local(x,y,s,()=>{
   if(!silueta)sombra(0,0,.96);const alto=h/s, eje=v=>t*sen(v*PI)+t*v,tronco=silueta||corteza
   c.beginPath();c.moveTo(-25,0)
   for(let i=0;i<=24;i++)c.lineTo(eje(i/24)-(i?14:25),-alto*i/24)
   for(let i=24;i>=0;i--)c.lineTo(eje(i/24)+(i?14:25),-alto*i/24)
   c.closePath();trazo(silueta||tonos(c.createLinearGradient(-13,0,18,0),[corteza,madera,caramelo]),silueta?null:tinta,4)
   if(!silueta){
    // La corteza continúa en las raíces, sin una línea plana sobre el suelo.
    forma('M-15 -27 Q-18 -6 -36 -1 Q-28 5 -13 0 L-18 6 Q-5 6 0 1 Q8 6 22 5 L16 1 Q29 4 38 0 Q19 -6 15 -27',madera,tinta,3.2)
    forma('M-12 -17 Q-16 -4 -27 -2 Q-10 0 -8 -9 L-4 -5 L-11 1 Q2 -2 4 -14 Q9 -4 21 -1 Q8 -10 8 -18Z',corteza)
    curva(10,-19,14,-4,27,-2,caramelo,2.5)
    for(let i=10;i<alto-8;i+=r(12,21)){
     let a=eje(i/alto)
     curva(a-14,-i,a-3,-i+7,a+14,-i-2,corteza,3)
     curva(a-6,-i-2,a+5,-i,a+13,-i-5,'#ffda82ad',2)
     if(i>alto-90)forma('M'+(a-13)+' '+(-i)+'l-15 -25 27 11 26 -10 -12 22 -16 6Z',madera,corteza,2.7)
     else linea(a-10,-i-1,a-6,-i-9,'#47262b70',2)
    }
   }
   local(t,-alto,1,()=>{
    for(let i=0;i<10;i++){
     let lado=i%2?1:-1,ang=[.67,.99,-.85,-1.25,-.42,-.63,.26,.19,-.08,-.16][i],z=r(.68,1.1)
     pluma(0,0,lado*z,lado*ang,silueta||[osc,foll,foll,verde,osc][i%5],silueta||[foll,verde,lima,verde,verde][i%5],silueta?null:tinta)
    }
    if(!silueta){
     if(frutos)for(let side of [-1,1]){
      curva(0,0,35*side,2,29*side,47,madera,7)
      for(let i=0;i<22;i++){
       let xx=side*(31+sen(i*2.4)*r(9,22)),yy=33+i*2.4
       oval(xx,yy,7,8,i%2?'#ffb22d':'#f18427',corteza,1.9)
       oval(xx+2,yy-3,2,2,'#ffe28a')
      }
     }
     pluma(0,0,-.67,-1.35,foll,verde,tinta)
     pluma(0,0,.68,1.12,osc,verde,tinta)
    }
   })
  })
 }

// Copas y ramas · timbó de porte ancho, sauces de orilla y ceibo en flor.
 function hoja(x,y,s,t,f,lum,cont=tinta){
  local(x,y,s,()=>{
   forma('M0 0 Q-23 -18 -4 -43 Q19 -29 0 0Z',f,cont,1.7)
   forma('M0 -2 Q-11 -18 -4 -41 Q-3 -17 0 -2Z',lum)
   curva(0,-1,-8,-21,-4,-37,cont,1.3)
  },t)
 }
 function copa(x,y,a,b,pal,lejos=false){
  local(x,y,a/100,()=>{
   let n=lejos?18:32,arco=[]
   for(let j=0;j<n;j++){
    let t=2*PI*j/n,rad=r(.84,1.04)
    arco.push([rad*100*cos(t),rad*65*sen(t)])
   }
   c.beginPath();c.moveTo(...arco[0])
   for(let j=0;j<n;j++){
    let [x1,y1]=arco[j],[x2,y2]=arco[(j+1)%n],k=r(1.08,1.37)
    c.quadraticCurveTo((x1+x2)*k/2,(y1+y2)*k/2,x2,y2)
   }
   c.closePath();trazo(grad(-65,44,pal[2],pal[1],pal[0]),lejos?null:tinta,3.2)
   c.save();c.clip()
   for(let i=0;i<(lejos?27:64);i++){
    let u=r(-110,110),v=r(-70,45),k=v<-22?2:v>20?0:1
    oval(u,v,r(7,24),r(6,16),pal[k],null,1,r(-.4,.4))
   }
   for(let i=0;i<(lejos?26:74);i++){
    let u=r(-110,110),v=r(-67,54),k=v<-38?3:v<-4?2:1
    alfa(r(.4,.86),()=>{oval(u,v,r(2,8),r(1,4),pal[k],null,1,r(-1,1));oval(u+7,v+2,5,2.4,pal[k],null,1,-.8)})
   }
   c.restore()
  },0,b/65)
 }
 function ceibo(x,y,s,a=0){
  local(x,y,s,()=>{
   curva(-3,8,4,-27,0,-70,tinta,3)
   for(let i=0;i<7;i++)local(0,-i*9,(i%2?-1:1)*(1-i*.06),()=>{
    forma('M0 0 Q39 -1 29 -27 Q11 -29 6 -11 L-3 -6Z','#fb4b32','#872b26',2.3)
    forma('M3 -4 Q15 -5 26 -22 Q27 -7 8 -3Z','#b32226')
    curva(12,-15,20,-25,26,-24,'#ff9460',3)
    linea(12,-4,25,-6,'#ffcc60',1.8)
   },0,1-i*.06)
   hoja(0,4,.89,-1.6,foll,lima);hoja(0,2,1,1.21,verde,lima)
  },a)
 }
 function rama(x,y,s,flor){
  local(x,y,s,()=>{
   oval(0,4,101,12,'#182e293f')
   let d='M-25 0 C14 -150 -50 -163 -205 -225 Q-233 -235 -260 -286 L-223 -255 L-189 -246 L-202 -305 Q-178 -251 -155 -235 Q-82 -205 -42 -186 Q-65 -232 -53 -312 L-29 -223 Q-7 -177 1 -189 C46 -223 103 -225 130 -294 Q124 -251 120 -247 L203 -286 Q175 -245 130 -232 Q-2 -184 27 -64 Q38 -14 92 0 Q78 7 42 -2 Q44 5 49 9 Q33 12 11 2 Q-32 17 -52 10 Q-39 5 -30 -2 Q-71 12 -86 7 Q-53 0 -25 0Z'
   forma(d,grad(-275,10,corteza,madera,corteza),tinta,5)
   forma('M-39 2 Q4 -44 -16 -140 Q-25 -183 -142 -219 Q3 -180 -5 -141 Q19 -62 -9 -13Z',madera)
   forma('M75 -3 Q20 -10 10 -94 Q-8 -194 112 -225 Q22 -189 22 -101 Q27 -32 75 -3',caramelo)
   forma('M-155 -234Q-36 -186 -23 -174L-2 -149 Q-42 -188 -155 -234',caramelo)
   curva(-14,-34,-18,-7,-46,1,corteza,3)
   curva(-1,-49,5,-8,30,3,corteza,4)
   curva(1,-45,10,-7,28,0,caramelo,2.5)
   for(let i=0;i<12;i++){let a=r(-18,16),v=r(-134,-24);curva(a,v,a+r(-6,6),v+6,a-2,v+21,'#45292cb0',r(1.4,4))}
   oval(-7,-93,9,17,corteza,tinta,2,.22);oval(-6,-93,4,10,tinta)
   for(let i=0;i<6;i++)hoja(14,-121,r(.4,.99),r(0,1.7),verde,lima)
   let p1=[osc,foll,verde,lima],p2=[tinta,osc,foll,verde]
   for(let [a,b,w,h] of [[-126,-319,141,76],[15,-358,136,77],[128,-311,117,68],[-231,-291,108,62],[222,-265,94,55],[-55,-311,107,71],[-151,-261,75,42],[58,-273,86,48],[161,-259,54,28]]){
    copa(a,b,w,h,b<-303?p1:p2)
    if(flor&&b<-259){ceibo(a+w*.5,b-h*.52,.76,.84);if(a<0)ceibo(a-w*.6,b-h*.43,.54,-.61)}
   }
   for(let i=0;i<6;i++){
    const a=208+i*14,b=-234-i*3
    hoja(a,b,.81,2.8-i*.12,foll,verde)
    if(flor&&i%3===0)ceibo(a,b,.72,1.03)
   }
  },0,Math.abs(s))
 }
 function sauce(x,y,s,p){
  local(x,y,s,()=>{
   forma('M-16 0 Q20 -100 -84 -134 Q-29 -126 -8 -101 L-2 -154 10 -95 Q22 -116 73 -133 Q6 -96 15 0Z',p[0])
   for(let i=0;i<7;i++){
    let a=(i-3)*31,b=-146+Math.abs(i-3)*12
    copa(a,b,46,43,p,true)
    for(let j=0;j<12;j++){
     let u=a+r(-34,34),l=r(23,91)
     curva(u,b,u+17,b+l*.6,u+3,b+l,uno(p),r(2,6))
    }
   }
  })
 }
 function ribera(){
  const h=horizonte,lejos=color('#76bdaa','#69bb99','#da7960'),medio=color('#429782','#359281','#ac5656'),orilla=color('#277768','#216f69','#854455')
  let p=[orilla,medio,lejos,color('#bbe086','#a2ce74','#ffa253')]
  monte(h-7,V?19:27,lejos)
  for(let i=0;i<(V?7:15);i++){
   let x=r(0,W),s=r(.16,.57)*(V?.59:1)*(C?1.54:1)
   if(Math.abs(x-solX)<(V?46:106)||x>W*.27&&x<W*.46)continue
   // H025: con el horizonte alto (tableros de 1.º M1) la palmera lejana se acorta para que la copa entre en el cielo; antes quedaba el tronco solo, colgado del borde
   if(i%3)abanico(x,h,s,medio,medio);else palmera(x,h,Math.min(s*218,h-s*64-8),s*.55,-21,medio)
  }
  monte(h-3,V?13:22,medio)
  for(let lado of [0,1])local(lado?W:0,h,lado?-1:1,()=>{
   const s=V?.44:1
   local(0,0,s,()=>{
    for(let i=0;i<6;i++){
     let x=i*51
     copa(x,-14,65,33,p,true)
     if(i===3||i===0)sauce(x,-8,r(.42,.78),p)
    }
    oval(55,-3,321,12,orilla)
    oval(165,-2,198,5,verde)
    if(B||lado)for(let i=0;i<4;i++)abanico(r(70,198),-7,r(.32,.59),orilla,medio)
   })
  },0,1)
  caja(0,h,W,suelo-h+25,grad(h,suelo,color('#aff3df','#98e1c1','#ffd27a'),color(neutro?'#88dbde':'#52ccdd','#3bbbac','#e3987a'),color(neutro?'#4cbbcb':'#188fac','#136978','#3f8f97')))
  // El espejo usa la misma línea de monte, con cortes horizontales que siguen el agua.
  const tira=crear(W*q,h*q)
  tira.getContext('2d').drawImage(fondo,0,0)
  alfa(.45,()=>{for(let i=0;i<(V?71:102);i+=2){
   c.globalAlpha=.51*(1-i/(V?71:102));c.drawImage(tira,0,(h-3-i*1.75)*q,W*q,3*q,r(-1,1)*(i*.13),h+i,W,2)
  }})
  for(let j=0;j<155;j++){
   let y=h+r(1,Math.max(5,suelo-h)),x=r(0,W)
   oval(x,y,r(2,V?19:42),r(.44,1.9),uno(['#fffacc59','#fff9eb48','#1e646830','#ffffff36']))
  }
  let L=V?70:119
  luz(solX,h+22,L,C?'#ffdb61ae':'#fff49e7e')
  for(let i=0;i<44;i++){
   let y=r(0,Math.max(5,suelo-h)),w=r(3,L*.55)
   oval(solX+r(-.5,.5)*(L+y*.3),h+y,w,r(.47,2.8),uno(['#fffbca99','#fffac866','#fffee5bd']))
  }
  for(let j=0;j<4;j++){
   let x=solX+r(-L,L)*.62,y=h+r(18,suelo-h-11)
   capa('brillo',x-31,y-11,62,22,()=>{
    local(x,y,r(.6,1.18),()=>forma('M0 -9 Q0 0 24 0 Q0 0 0 9 Q0 0 -24 0 Q0 0 0 -9','#fffee0'))
   },r(2.4,4),-j*1.2)
  }
 }

// Pirí, pajonal y aguapé.
 function pastos(x,y,s,piri=false,ink=true){
  local(x,y,s,()=>{
   for(let j=0;j<11;j++){
    let a=r(-27,27),b=a*2.15+r(-22,22),h=r(37,96),d=r(-9,9)
    c.beginPath();c.moveTo(a-5,0);c.quadraticCurveTo(a+d,-h*.8,b,-h);c.quadraticCurveTo(a+d+10,-h*.65,a+5,0);c.closePath()
    trazo(uno([foll,verde,lima,osc]),ink?tinta:null,1.9)
    curva(a,-4,a+d,-h*.7,b,-h,filo,1)
   }
   if(ink){
    oval(0,1,39,5,'#153f2d52')
    forma('M-32 -4 Q-26 -13 -29 -18 L-17 -6 Q-6 -17 2 -13 L-3 -5 Q9 -1 17 -9 L28 -7 L38 -10 Q21 4 13 0 Q-1 6 -10 2 L-27 5 L-40 1Z',foll)
    forma('M-36 2 Q-17 -5 -10 -3 L4 -9 L-2 -2 Q18 0 30 -5 Q21 4 8 2 L2 5 L-15 1Z',verde)
    curva(-26,2,-19,-2,-10,0,lima,2.7)
   }
   if(piri)for(let i=-1;i<=1;i++){
    let a=i*34+r(-10,10),b=-r(103,152)
    curva(0,-3,a*.25,b*.5,a,b,tinta,5)
    curva(1,-3,a*.25+1,b*.5,a+1,b,verde,2.7)
    for(let j=0;j<10;j++){
     let d=r(-28,28),v=r(-13,20)
     curva(a,b,a+d*.6,b-13,a+d,b+v,j%2?foll:verde,3)
     oval(a+d,b+v,2,5,j%2?lima:filo,null,1,-d/22)
    }
   }
  })
 }
 function paja(x,y,s){
  local(x,y,s,()=>{
   for(let i=-3;i<=3;i++){
    let a=i*14+r(-7,7),b=-r(42,117)
    curva(0,0,a/2,b*.8,a,b,corteza,3.4)
    curva(1,0,a/2+1,b*.8,a+1,b,lima,1.7)
    local(a,b,1,()=>{
     forma('M-1 6Q-14 -12 1 -46Q12 -5 0 6',C?'#ffb54e':'#f4c962',corteza,1.8)
     curva(0,4,-6,-9,1,-44,filo,3)
     for(let j=0;j<7;j++)linea(0,-j*4,6,-j*4-7,'#af7029',1.45)
    },a*.012)
   }
   pastos(0,0,.74)
  })
 }
 function aguape(x,y,s,flor){
  local(x,y,s,()=>{
   for(let i=-2;i<=2;i++)local(0,0,r(.78,1.12),()=>{
    forma('M0 0Q-15 -2 -6 -19L-4 -23C-39 -24 -21 -61 -4 -50C13 -69 33 -30 4 -23L3 -19Q15 -5 0 0Z',i%2?verde:foll,tinta,2.3)
    forma('M-2 -26Q-28 -36 -9 -50Q-22 -39 -2 -26M-1 -27Q-2 -42 12 -49Q3 -39 -1 -27M-1 -4Q-6 -6 -3 -16',lima)
    curva(-2,-26,-5,-34,-4,-49,osc,1.6)
   },i*.61)
   if(flor){
    linea(0,-19,4,-79,tinta,6);linea(1,-19,5,-79,lima,3)
    for(let j=0;j<6;j++)local(4+(j%2?5:-6),-55-6*j,1-j*.071,()=>{
     for(let k=0;k<5;k++){let a=k*1.256;oval(7*sen(a),-7*cos(a),5.2,7.7,j%2?'#b498ff':'#d6b1ff','#573674',1.5,a)}
     oval(0,-7,3.8,5,'#6d49c0');oval(0,-8,1.8,2.7,'#fff678')
    },j%2?.57:-.53)
   }
  })
 }
 function camalotal(x,y,s){
  oval(x,y+3,87*s,7*s,'#1235497d')
  capa('onda',x-116*s,y-6*s,232*s,26*s,()=>{
   oval(x,y+3*s,91*s,9*s,null,'#fffbd8b3',2*s)
   linea(x-56*s,y+17*s,x-24*s,y+17*s,'#e8fff5',2*s)
  },5.4,-s*4)
  capa('flota',x-113*s,y-112*s,226*s,125*s,()=>{
   local(x,y,s,()=>{
    for(let i=-2;i<=2;i++)aguape(i*27,-3,i===0?.98:r(.49,.72),i===0||i===-2)
    aguape(-18,3,.47);aguape(30,4,.44)
   })
  },5+s,-s*8)
 }
 function embalsado(x,y,s,conSauce=false){
  local(x,y,s,()=>{
   oval(0,4,157,11,'#18374166')
   curva(-142,9,0,19,157,5,'#fff7c4c4',3)
   forma('M-157 -2 Q-116 -10 -104 -20 Q-73 -33 -44 -30 Q-7 -42 42 -27 Q95 -27 119 -14 L152 -5 Q151 7 96 4 Q51 10 4 5 Q-169 10 -157 -2',osc,tinta,3)
   if(conSauce)sauce(-49,-17,.81,[osc,foll,verde,lima])
   for(let i=-4;i<=4;i++)pastos(i*26,-12,r(.29,.59),i===3||i===-2,false)
   forma('M-153 -4 Q-124 -19 -97 -16 Q-30 -26 34 -17 Q123 -16 151 -3 Q43 6 31 -1 Q-42 3 -153 -4',verde)
   for(let i=0;i<54;i++){
    let u=r(-122,122)
    oval(u,r(-14,0),r(2,9),r(.7,2.6),uno([lima,foll,filo]),null,1,r(-.35,.35))
   }
   aguape(94,3,.47,true);aguape(115,4,.33)
  })
 }
 function agua(){
   // Las plantas altas quedan fuera del espacio de conteo.
   const s=V?.39:.85
   if(aj.islas){
     // Palmeras sobre los embalsados de los costados: enmarcan el cielo cuando no hay orilla.
     const k=aj.escalaPalmeras||1
     palmera((V?7:78)+50*s,horizonte+25*s,350*s*k,s*.98*k,14)
     palmera(W-(V?12:95)-58*s,horizonte+19*s,400*s*k,s*1.05*k,-13)
   }
   embalsado(V?7:78,horizonte+36*s,s,false)
   embalsado(W-(V?12:95),horizonte+29*s,s*.94,!neutro&&!aj.islas)
   if(orilla){
     // Con la costa alta (tableros) el camalote no entra en el agua: no se dibuja flotando sobre el pasto.
     if(!aj.soloAgua||horizonte+124*s<suelo)camalotal(W*.13,horizonte+112*s,.7*s)
     if(!aj.soloAgua||horizonte+156*s<suelo)camalotal(W*.86,horizonte+142*s,.82*s)
   }
 }
 function borde(){
  let luzP=color('#d6ed72','#d0e67b','#dbe36c'),sombra=color('#67af42','#45a34e','#5fa348')
  let D=x=>suelo+sen(x/W*PI*3)*10+sen(x/W*PI*7)*4
  c.beginPath();c.moveTo(-10,alto);c.lineTo(-10,D(-10))   // el contorno cierra fuera del lienzo: arrancando en 0 quedaba una línea oscura en el borde izquierdo
  for(let x=0;x<=W+9;x+=7)c.lineTo(x,D(x)+r(-2,2))
  c.lineTo(W+10,alto);c.closePath()
  trazo(grad(suelo-12,alto,sombra,luzP,luzP,verde),tinta,V?2:3)
  c.save();c.clip()
  for(let j=0;j<(V?45:98);j++){
   let x=r(0,W),y=r(suelo,alto)
   oval(x,y,r(11,120),r(1,13),uno(['#fffcab29','#effb8f45','#13593314','#fdf7863a']),null,1,r(-.07,.07))
  }
  for(let x=0;x<W;x+=r(1,7)){
    let y=D(x)+r(0,7)
    linea(x,y,x+r(2,19),y-1,luzP,r(1,3))
  }
  for(let j=0;j<W*.17;j++){
   const x=r(0,W),y=r(suelo+6,alto)
   if(Math.abs(y-pie)<27&&r()<.82)continue
   let k=uno([sombra,verde,lima,filo])
   alfa(.65,()=>{oval(x,y,r(2,7),r(1,2),k,null,1,-.15)
    if(j%3===0){linea(x,y,x-4,y-r(4,12),k,2.2);linea(x+1,y,x+6,y-r(4,12),k,2.2)}
   })
  }
  c.restore()
  for(let j=0;j<(V?7:16);j++){
   let x=r(0,W)
   if(x>W*.19&&x<W*.81)continue
   pastos(x,D(x)+6,r(.14,.46)*(V?.54:1),j%3===0)
  }
 }
 function apoyo(){
   const s=V?.45:1
   if(B){
     rama(V?-24:15,suelo+38,s*1.29,true)
     rama(W+(V?34:8),suelo+16,-s*1.06,true)
   }else if(C){
     if(aj.palmeras){
       for(let [k,a,b] of aj.palmeras)palmera(k*W,suelo+23,s*363*a,b*s,k>.5?-12:12)
     }else if(despejado){
       // Una palmera grande por lado, medio fuera de cuadro, y otra chica más atrás, cerca de la orilla: el palmar sigue, los bordes respiran.
       const u=V?.4:1
       for(let [d,a,b,y,der] of [[92,.37,.42,5,0],[118,.42,.47,6,1],[-9,.8,.9,23,0],[-12,.94,.98,23,1]]){
         palmera(der?W-d*u:d*u,suelo+y*(V?.6:1),s*363*a*(aj.escalaPalmeras||1),b*s*(aj.escalaPalmeras||1),der?-12:12)
       }
     }else for(let [k,a,b] of [[.015,.84,1],[.092,.65,.76],[.916,.64,.69],[.99,1,1]]){
       palmera(k*W,suelo+23,s*363*a,b*s,k>.5?-12:12)
     }
   }else if(!neutro){
     rama(W+(V?32:9),suelo+22,-s*.76,true)
     abanico(V?15:62,suelo+19,s*1.29,osc,verde)
   }
 }
 function primerosPlanos(){
  for(let lado of [0,1]){
   let x=lado?W:0,k=lado?-1:1,s=(V?.48:1)*(despejado?.74:1)
   for(let i=0;i<(despejado?3:5);i++){
    let a=x+k*s*i*22,b=suelo+22+r(0,22)
    pastos(a,b,r(.59,1.36)*s,i%3===0);sombra(a,b,.46*s)
   }
   for(let j=0;j<(despejado?2:3);j++){
    let xx=x+k*j*41*s,yy=alto-20+r(-16,14)

    if(C||j%2)paja(xx,yy,s*r(.49,.85))
    else pastos(xx,yy,s*r(.59,1.18),true);sombra(xx,yy,.48*s)
   }
   let xx=x+k*(V?43:71),yy=alto-1
   ramo(xx+k*54*s,yy,s*.89);capa('viento',xx-s*128,yy-s*178,s*256,s*190,()=>{
    pastos(xx,yy,s*.96,!lado&&!C)
    paja(xx+k*41*s,yy,s*(V?.61:1.02))
    for(let i=0;i<11;i++)hoja(xx+r(-66,66)*s,yy+6,s*r(1,2.1),r(-1.18,1.18),uno([tinta,osc,foll]),verde)
   },r(5,8),-lado*3)
  }
 }
 function sombra(x,y,s){
  oval(x,y,96*s,9*s,'#19362130')
  oval(x,y,52*s,5*s,'#1837194b')
  for(let i=0;i<11;i++){
   let a=x+r(-49,49)*s,b=y+r(-3,7)*s
   oval(a,b,r(5,14)*s,2.7*s,uno([verde,foll,lima]),null,1,r(-.26,.26))
  }
 }
 function mancha(x,y,s){
  local(x,y,s,()=>{
   for(let i=0;i<9;i++){
    let a=r(-35,95),b=r(-30,14)
    oval(a,b,36,7,'#29492e1c',null,1,-.15)
    for(let j=0;j<9;j++)oval(a+r(-38,38),b+r(-10,10),r(2,12),r(1.4,3.8),uno(['#143b212e','#fffe902e','#ffffa173']),null,1,r(-.7,.2))
   }
  },0,Math.abs(s))
 }
 function claros(){
  let s=V?.47:1
  for(let lado of [0,1]){
   const dir=lado?-1:1,x=lado?W:0
   for(let i=0;i<7;i++)mancha(x+r(12,220)*dir*s,r(Math.min(suelo+67,pie),pie+24),dir*s)
   {
    let f=grad(suelo,alto,'#1a5a2d00',B?'#073b3644':'#36652d22')
    forma('M'+x+' '+(suelo+28)+'q'+(dir*183*s)+' -12 '+(dir*193*s)+' 24 q'+(-dir*43*s)+' 68 '+(dir*67*s)+' 82 Q'+(x+dir*100*s)+' '+(alto-22)+' '+x+' '+alto+'Z',f)
   }
  }
 }
 function ramo(x,y,s){
   local(x,y,s,()=>{
    for(let j=0;j<7;j++){
     let a=r(-40,40),b=r(-51,-14)
     curva(0,0,4,b,a,b,tinta,2.5)
     hoja(a/2,b*.59,.54,a*.063,verde,lima)
     for(let k=0;k<5;k++){let t=k*1.257;oval(a+sen(t)*6,b-cos(t)*6,4,6,'#fff7c9','#976931',1.1,t)}
     oval(a,b,4.3,4.3,'#ffad18',corteza,1.4)
    }
   })
 }
 function alero(){
  if(!B)return
  for(let lado of [0,1])local(lado?W:0,0,(lado?-1:1)*(V?.45:1),()=>{
   const p=[tinta,osc,foll,verde]
   copa(119,-42,170,119,p)
   copa(280,-19,96,49,p)
   forma('M-12 118 Q40 28 182 13 Q230 8 300 -28 L232 -32 Q138 -7 78 2 Q29 11 -14 51',corteza,tinta,4)
   curva(0,87,82,8,154,13,caramelo,4)
   for(let i=0;i<12;i++){
    let u=i*23+17,v=42-u*.2
    hoja(u,v,1.29,r(1.81,3.99),i%2?osc:foll,verde)
    if(i===11||i===7)ceibo(u,v,.86,2.28)
   }
  },0,V?.45:1)
 }
 function solFiltrado(){
  if(B){
   local(solX,horizonte-230,V?.52:1,()=>{
    for(let i=0;i<7;i++){
     let a=r(-100,170),b=r(13,54)
     c.beginPath();c.moveTo(a,-180);c.lineTo(a+b,-180);c.lineTo(a+b-285,615);c.lineTo(a-340,615);c.closePath()
     trazo(grad(-180,600,'#fffbdd00','#fffbdd21','#fffbdd00'))
    }
   })
   luz(solX,solY,V?124:233,'#fff59877')
  }
  if(C)luz(solX,solY,V?155:285,'#ffdb724d')
 }
 function textura(){
  const n=crear(128,128),ctx=n.getContext('2d'),im=ctx.createImageData(128,128)
  for(let i=0;i<im.data.length;i+=4){let v=r()<.5?255:32;im.data.set([v,v,v*.82,r(1,12)],i)}
  ctx.putImageData(im,0,0)
  caja(0,0,W,alto,c.createPattern(n,'repeat'))
 }
 cieloAbierto()
 ribera()
 agua()
 if(orilla){
   borde()
   claros()
   apoyo()
   primerosPlanos()
 }
 alero()
 solFiltrado()
 textura()
}
