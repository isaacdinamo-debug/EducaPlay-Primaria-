// Ibapoy de Misión en las alturas. Las ramas se dibujan en las coordenadas
// del motor. Al girar se recalculan tanto los apoyos como las posiciones.
/* Propuesta 14 (22/12): al terminar los desafíos 1 y 2, la cámara sube y se ve la rama siguiente con Yvytu apoyada.
   Cada llegada dice dónde se apoya: h en el diseño acostado, v (parado) en partes del ancho y del alto de la vista. */
const LLEGADAS={'P1-fin':{h:[846,292],v:[.47,.5]},'P2-fin':{h:[930,284],v:[.45,.46]}};
function apoyoLlegada(id){
  const {h,v}=LLEGADAS[id];
  return VISTA.ret?[Math.round(VISTA.W*v[0]),Math.round(VISTA.EH*v[1])]:h;
}
function ubicacion(el,x,y){
  const {W,BASE:b,EH:h}=VISTA, id=S.id;
  const tipo=el.dataset.tipo || (el.matches('.higoE')?'higo':'papel');
  if(S.llega && tipo==='yvytu') return apoyoLlegada(S.llega);
  if(tipo==='yvytu' && y<0) return [W*.81,y];
  if(x>1320) return [W+200,y];
  const pareja={yvytu:[W*.35,b-230],tata:[W*.7,b-230]};
  if(id==='portada') return {kapi:[W*.21,b],yvytu:[W*.81,b-85]}[tipo];
  if(id==='P1-01') return {kapi:[W*.21,b],yvytu:[W*.76,b-55],papel:[W-46,440],higo:[W-48,593]}[tipo];   // vuelta 3: el papelito y el higo, sobre el tronco y con aire contra el marco del tablero
  if(id.startsWith('P2')){
    const {top,f}=L2();
    return tipo==='yvytu'?[W-131,top+225*f]:[W-66,top+365*f];
  }
  if(id==='P3-02') return [W*.62,h-40];
  if(id==='P3-04') return {yvytu:[W*.63,b],tata:[W*.35,b],higo:[W-80,b-50]}[tipo];
  if(id==='P3-01'||id==='P4-01') return pareja[tipo];
  if(id.startsWith('P4')) return {yvytu:[W*.68,b-150],tata:[W*.36,b-150],higo:[W-68,410]}[tipo];
  // 21/12 (loop de diseño, H071): Kapi y Tatarendy un poco más arriba en el pasto, para que REINICIAR quede debajo de sus pies.
  if(id==='P5-05') return {kapi:[W*.42,b-44],tata:[W*.72,b-44],yvytu:[W*.24,b-330]}[tipo];
  if(tipo==='yvytu'){
    const i=x===230?0:x===268?1:x===347?2:3;
    return [W*[.3,.43,.49,.23][i],b-28-i*106];
  }
  return {tata:[W*.78,b-58],papel:[W*.21,b-346],higo:[W-66,405]}[tipo];
}

function encuadrar(){ escena().querySelectorAll(':scope>.paisaje').forEach(encuadrarPaisaje); }
function encuadrarPaisaje(marco){
  const e=escena(), cielo=marco.querySelector('.estero'), arbol=marco.querySelector('.ibapoy');
  if(!arbol) return;
  const llega=marco.dataset.llega, {ret:v,W,EH:H}=VISTA,id=llega||S.id, tema=document.documentElement.dataset.paisaje;
  const clave=[W,H,tema,id].join('-');
  if(arbol.dataset.vista===clave) return;
  arbol.dataset.vista=clave;
  const suelo=id==='portada'||id==='P1-01'||id==='P5-05';
  // Altura de la vista: 0 al pie del árbol, 1 a media copa y 2 arriba. El horizonte baja al subir.
  const nivel=suelo?0:llega||/^P[23]/.test(id)?1:2;
  e.dataset.altura=nivel;
  // El lienzo vertical toma el ancho de la vista (un celular da 390; una tablet parada, más) y no se estira.
  // Una palmera a cada lado, más bajas: los bordes ya los llenan el ibapoy y los botones.
  pintarCamalotal(cielo,v,suelo,tema,v?548:497,{horizonte:nivel&&(v?[0,470,520]:[0,404,492])[nivel],
    ancho:v?Math.max(390,Math.round(734*W/H)):0, palmeras:[[.02,.66,.78],[.985,.72,.8]]});
  const k=Math.max(1,Math.min(2,(devicePixelRatio||1)*VISTA.s));
  arbol.width=W*k; arbol.height=H*k;
  const c=arbol.getContext('2d');
  c.scale(k,k);
  c.lineCap=c.lineJoin='round';
  let az=91; for(const l of id+(v?'v':'h')) az=(az*33+l.charCodeAt(0))>>>0; az|=1;
  const r=(a=0,b=1)=>{az=Math.imul(48271,az)>>>0;return a+(b-a)*az/4294967296};
  // Cada paisaje trae su luz: madera, sombra, brillo, cuatro verdes de la copa, filo, borde, sol y aire.
  const [trazo,sombra,corteza,luz,osc,foll,verde,lima,filo,borde,sol,aire]=({
    B:['#3d2a2b','#6b3a31','#96553a','#cf8450','#0f4a44','#1c6a55','#449552','#93cb58','#f1ee8c','#0b3a37','#fff1a8','#0a556030'],
    C:['#40253a','#6c3238','#9b4d3a','#ee8d48','#1f5a43','#3f8150','#7fb347','#bdd456','#ffe790','#27402f','#ffa63d','#5b2a5e24']
  })[tema]||['#4a2c20','#7e412b','#ab643b','#e09a58','#185a46','#277650','#56a247','#9ccb4b','#e2ee7a','#103f33','#fff6c0','#0000'];
  const hojas=[foll,verde,lima,verde,foll], solX=W*(v?.76:.7);
  function forma(d,f,s,w=3){
    const p=typeof d==='string'?new Path2D(d):d;
    if(f){c.fillStyle=f;c.fill(p)}
    if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
    return p;
  }
  function local(x,y,a,k,fn,ky=k){
    c.save();c.translate(x,y);c.rotate(a);c.scale(k,ky);fn();c.restore();
  }
  // Pinta sólo dentro de una forma: vetas, escamas de hojas y sombras quedan con el corte limpio.
  function dentro(p,fn){c.save();c.clip(p);fn();c.restore()}
  function higos(n=3,k=1){
    for(let j=0;j<n;j++)local((j-(n-1)/2)*14,0,((n-1)/2-j)*.32,.8*k,()=>{
      forma('M0 0 C0 17 -19 17 -16 35 C-13 55 20 49 16 30 Q16 20 0 0Z',j%2?'#914687':'#be6693','#5d3050');
      forma('M4 22Q12 30 7 42',null,'#0002',5);
      forma('M-7 25L-10 31',null,'#ffcfe0',5);
    });
  }
  // Hoja del ibapoy: ancha, con media cara en sombra y el nervio claro.
  function hoja(x,y,a,k,f){
    local(x,y,a,k,()=>{
      forma('M0 0 Q-17 -14 0 -40 Q18 -15 0 0Z',f);
      forma('M0 0 Q-17 -14 0 -40Z','#0000001c');
      forma('M0 0 Q-17 -14 0 -40 Q18 -15 0 0Z',null,borde,2);
      forma('M0 -4 L0 -29',null,filo+'a0',1.5);
    });
  }
  // Ramito con tres hojas, como los de las piezas del kit. Puede llevar higos.
  function brote(x,y,a,k=1,conHigos=false){
    local(x,y,a,k,()=>{
      forma('M0 6Q2 -8 0 -22',null,trazo,7);forma('M0 6Q2 -8 0 -22',null,corteza,3);
      hoja(-3,-12,-1.05,1.5,foll);hoja(3,-14,.95,1.6,verde);hoja(0,-20,-.06,1.95,lima);
      if(conHigos)local(0,2,0,1,higos);
    });
  }
  // Masa de copa con borde ondulado y escamas de hojas. Devuelve los puntos del borde para colgar hojas.
  function masa(x0,x1,prof,paso,f,s,escama){
    let x=x0,y=prof(0),d=`M${x0} -30L${x0} ${y}`;
    const borde=[];
    while(x<x1-1){
      const nx=Math.min(x1,x+paso*r(.75,1.3)), ny=prof((nx-x0)/(x1-x0))*r(.84,1.1);
      d+=`Q${(x+nx)/2+r(-6,6)} ${Math.max(y,ny)+paso*r(.34,.5)} ${nx} ${ny}`;
      borde.push([(x+nx)/2,Math.max(y,ny)+paso*.2]);
      x=nx;y=ny;
    }
    const p=forma(d+`L${x1} -30Z`,f,s,4);
    dentro(p,()=>{
      for(let fila=0,ty=6;ty<prof(0)+paso;ty+=19,fila++)
        for(let tx=x0+(fila%2)*15;tx<x1;tx+=30)
          forma(`M${tx+r(-4,4)} ${ty+r(-3,3)}q11 12 23 0`,null,escama,2.5);
    });
    return borde;
  }
  // Copa del ibapoy en una esquina. La del lado del tronco baja más.
  function copa(lado,ancho,alto){
    c.save();
    if(lado>0){c.translate(W,0);c.scale(-1,1)}
    const cae=q=>t=>Math.max(8,alto*q*Math.pow(1-t,1.25)+10*Math.sin(t*9));
    const fondo=masa(-30,ancho,cae(1),64,osc,borde,foll+'99');
    const medio=masa(-30,ancho*.86,cae(.74),52,foll,null,verde+'80');
    const claro=masa(-30,ancho*.64,cae(.46),44,verde,null,lima+'70');
    // Luz que se cuela entre las hojas.
    for(let j=0;j<9;j++){
      const t=r(0,.6),x=t*ancho,y=r(4,cae(.4)(t));
      forma(`M${x} ${y}q${r(10,20)} ${-r(7,12)} ${r(26,44)} 0q${-r(10,18)} ${r(5,9)} ${-r(26,40)} 0Z`,filo+'5c');
    }
    for(const [x,y] of fondo)if(r()<.7)hoja(x+r(-8,8),y+r(-6,4),r(2.6,3.7),r(1.05,1.5),r()<.5?osc:foll);
    for(const [x,y] of medio)if(r()<.8)hoja(x+r(-8,8),y+r(-4,10),r(2.5,3.8),r(1,1.4),hojas[~~r(0,5)]);
    for(const [x,y] of claro)hoja(x,y+r(0,8),r(2.4,3.9),r(.9,1.4),r()<.5?lima:verde);
    for(let j=0,n=Math.round(ancho/118);j<n;j++){
      const t=(j+.35)/n,x=t*ancho*.94;
      brote(x,cae(.9)(t)-4,3.14+.3*Math.sin(j*1.7+1),1-.3*t,j===1||j===3);
    }
    c.restore();
  }
  // Raíz aérea que cuelga de la copa, del lado del tronco.
  function liana(x,largo,vaiven){
    const p=`M${x} -10C${x+vaiven} ${largo*.3} ${x-vaiven} ${largo*.62} ${x+vaiven*.4} ${largo}`;
    forma(p,null,trazo,7);forma(p,null,corteza,3.5);forma(p,null,luz+'99',1.2);
    for(let j=1;j<4;j++){
      const t=j/4,y=largo*t,lx=x+vaiven*(.9*Math.sin(t*3.1)-.2*t);
      hoja(lx,y,j%2?1.9:-1.9,.78,hojas[j]);
    }
  }
  // Copas vecinas, vistas desde arriba, en las esquinas de abajo.
  function vecinas(){
    const alto=(nivel===1?104:66)*(v?1.25:1);
    for(const lado of [0,1])local(lado?W:0,H,0,1,()=>{
      const m=lado?-1:1, ancho=(v?.44:.3)*W*(lado?.84:1);
      for(const [q,f,s,dx,esc] of [[1,osc,borde,0,foll+'70'],[.68,foll,null,-26,verde+'66'],[.4,verde,null,-40,lima+'80']]){
        let x=dx,d=`M${m*x} 40`;
        const cima=t=>-alto*q*Math.pow(1-t,.8)*(1-.22*Math.sin(t*7+lado));
        d+=`L${m*x} ${cima(0)}`;
        while(x<ancho*q){
          const nx=x+r(46,84),y0=cima(Math.max(0,x)/ancho),y1=cima(Math.min(1,nx/ancho));
          d+=`Q${m*(x+nx)/2} ${Math.min(y0,y1)-r(16,30)*q} ${m*nx} ${y1}`;
          x=nx;
        }
        const p=forma(d+`L${m*x} 40Z`,f,s,4);
        dentro(p,()=>{
          for(let fila=0,ty=-alto*q-20;ty<30;ty+=19,fila++)
            for(let tx=(fila%2)*15-40;tx<ancho*q+40;tx+=30)forma(`M${m*tx} ${ty}q${m*11} -12 ${m*23} 0`,null,esc,2.5);
        });
      }
      for(let j=0;j<5;j++)hoja(m*r(10,ancho*.5),-r(6,alto*.42),r(-1,1),r(.9,1.4),r()<.5?lima:verde);
    });
  }
  const izq=id.startsWith('P5')||id==='P3-01', ramas=[];
  const centro=!v && id.startsWith('P2');
  const tronco=centro?644:izq?28:W-28;
  const pie=suelo?H-(v?126:32):H+95;
  // Vetas cortas de corteza, como las del tronco del kit.
  function vetas(n,x0,x1,y0,y1,vertical){
    for(let j=0;j<n;j++){
      const x=r(x0,x1),y=r(y0,y1),l=r(16,34);
      forma(vertical?`M${x} ${y}q${r(4,9)} ${-l*.5} ${r(-2,3)} ${-l}`:`M${x} ${y}q${l*.5} ${-r(2,4)} ${l} ${r(-1,1)}`,null,j%3?sombra:luz+'b0',2.2);
    }
  }
  // Rama con cuello en el tronco, lomo plano para apoyar, punta afinada y un ramito de hojas.
  function rama(x,y,origen=tronco,o={}){
    const lado=Math.sign(x-origen)||1, a=Math.abs(x-origen)+(o.mas??82), b=a-70, g=o.g||1;
    ramas.push([Math.min(origen,origen+lado*a),Math.max(origen,origen+lado*a),y+16*g]);
    c.save();c.translate(origen,y);c.scale(lado,1);
    if(o.higos)local(Math.min(150,b*.5),19*g,0,.82,()=>{forma('M0 -6L0 6',null,trazo,5);local(0,4,0,1,()=>higos(2))});
    if(!o.sinBrote && b>150){
      const t=b-r(40,70);
      forma(`M${t-8} 6Q${t+6} -22 ${t+34} -32`,null,trazo,11*g);
      forma(`M${t-8} 6Q${t+6} -22 ${t+34} -32`,null,corteza,6*g);
      brote(t+36,-34,.62,.58);
    }
    if(!o.sinBrote){
      // La punta se abre en un ramito que sube, con sus hojas.
      forma(`M${a-22} ${8*g}Q${a+8} ${4*g} ${a+24} ${-14*g}`,null,trazo,10*g);
      forma(`M${a-22} ${8*g}Q${a+8} ${4*g} ${a+24} ${-14*g}`,null,corteza,5*g);
      brote(a+25,-15*g,.9,.62*Math.min(1.15,g+.2));
      hoja(a-2,13*g,2.2,.95*g,foll);
    }
    const p=forma(`M0 ${84*g} C50 ${22*g} ${b*.5} ${27*g} ${b*.78} ${20*g} S${a-16} ${15*g} ${a} ${9*g} Q${a+5} ${4*g} ${a} ${1*g} Q${a-10} -1 ${b} 0 C${b*.52} 1 55 -9 0 ${-22*g} Z`,corteza);
    dentro(p,()=>{
      forma(`M0 ${90*g} C50 ${27*g} ${b*.5} ${30*g} ${a} ${15*g} L${a} ${40*g} L0 ${110*g}Z`,sombra);
      forma(`M0 ${-24*g} C55 -11 ${b*.52} -1 ${a} -1 L${a} ${5*g} C${b*.5} ${7*g} 60 ${1*g} 0 ${-8*g}Z`,luz);
      vetas(Math.floor(b/70),70,b,9*g,14*g);
      // El cuello queda a la sombra del tronco.
      const cuello=c.createLinearGradient(0,0,70,0);cuello.addColorStop(0,trazo+'88');cuello.addColorStop(1,trazo+'00');
      c.fillStyle=cuello;c.fillRect(0,-30,70,130);
    });
    forma(p,null,trazo,5);
    if(b>260)local(b*.36,11*g,0,g,()=>{forma('M-9 0q9 -8 18 0q-9 8 -18 0Z',sombra,trazo,2);forma('M-4 0q4 -3 8 0',null,luz,1.5)});
    c.restore();
  }
  // Ramita fina que sube desde una rama y sostiene el papel.
  function ramita(x,y,alto){
    const p=`M${x+16} ${y+alto}C${x+18} ${y+alto*.5} ${x-4} ${y+alto*.42} ${x} ${y}`;
    forma(p,null,trazo,12);forma(p,null,corteza,7);forma(p,null,luz,2);
    hoja(x+12,y+alto*.6,1.5,.9,lima);hoja(x+3,y+alto*.36,-1.3,.8,verde);
  }
  function fuste(x,base,ancho,follaje){
    const cara=Math.sign(solX-x)||1;
    if(suelo&&follaje){
      // Sombra de contacto sobre el pasto.
      c.save();c.translate(x,base-4);c.scale(1,.16);
      const g=c.createRadialGradient(0,0,20,0,0,215);g.addColorStop(0,'#18391fb0');g.addColorStop(1,'#18391f00');
      c.fillStyle=g;c.fillRect(-220,-220,440,440);c.restore();
    }
    local(x,base,0,ancho,()=>{
      const top=-base-110;
      const p=forma(`M-153 0 Q-79 -22 -74 -103 Q-39 ${top*.55} -79 ${top} H67 Q44 ${top*.62} 80 -135 Q77 -49 140 0 Q74 -3 27 -24 L12 3 Q-23 -11 -29 -20 Q-91 7 -153 0Z`,corteza);
      dentro(p,()=>{
        // Una cara en sombra y otra con luz, con el borde ondulado de la corteza.
        local(0,0,0,-cara,()=>{
          forma(`M-170 12 L-22 12 Q-52 -70 -30 ${top*.2} Q-8 ${top*.4} -30 ${top*.62} Q-48 ${top*.82} -26 ${top} L-170 ${top}Z`,sombra);
          forma(`M-170 12 L-64 12 Q-58 ${top*.5} -66 ${top} L-170 ${top}Z`,trazo+'55');
          forma(`M34 -40 Q50 ${top*.3} 30 ${top*.55} Q18 ${top*.8} 36 ${top} L58 ${top} Q40 ${top*.8} 52 ${top*.55} Q70 ${top*.3} 58 -60Z`,luz);
          forma(`M-14 -30 Q-2 ${top*.3} -16 ${top*.5}`,null,sombra,5);
          forma(`M12 ${top*.36} Q22 ${top*.6} 6 ${top*.9}`,null,sombra,4);
        },1);
        vetas(22,-62,62,top*.96,-60,true);
        // Nudo de la corteza.
        const ny=top*.47+r(-20,20), nx=-cara*8;
        forma(`M${nx} ${ny-17}q-12 17 0 34q12 -17 0 -34Z`,sombra,trazo,2.5);forma(`M${nx} ${ny-8}q-5 8 0 16`,null,luz,2);
        // La copa le da sombra al tronco.
        const g=c.createLinearGradient(0,top+110,0,top+330);g.addColorStop(0,borde+'b0');g.addColorStop(1,borde+'00');
        c.fillStyle=g;c.fillRect(-160,top,330,460);
      });
      forma(p,null,trazo,6);
      if(follaje){
        for(let i=0;i<3;i++)brote(i%2?46:-50,top*(.25+i*.3),i%2?1.1:-1.2,.8,i!==1);
        if(suelo){brote(izq?96:-98,-6,izq?.8:-.8,1);brote(izq?-84:82,-2,izq?-.9:.9,.7)}
      }
    },1);
  }
  const actor=t=>e.querySelector(':scope>.pj[data-tipo='+t+']');
  function punto(tipo,x,y){
    const p=actor(tipo);
    return v?ubicacion(p,x,y):[x,y];
  }
  if(nivel)vecinas();
  // El tallo vecino da nacimiento a la rama de Tatarendy en el último tramo.
  if(id.startsWith('P5')&&!suelo)fuste(W+8,H+95,.62,false);
  const yv=actor('yvytu'), tata=llega?null:actor('tata');
  const papel=llega?null:e.querySelector('.papelMsg');
  let apoyoY=null;
  if(llega){
    // La rama de llegada, y otra más corta y más baja: el ibapoy sigue.
    const [x,y]=apoyoLlegada(id);
    rama(x,y,tronco,{higos:true});
    if(centro) rama(400,416,tronco,{g:.8});
    else if(v) rama(W*.6,y-H*.24,tronco,{g:.7});
  }else if(id.startsWith('P2')){
    for(const q of Object.values(RAMAS2)){
      const [x,y]=v?vertA2(q.x,q.cy,e):[q.x,q.cy];
      rama(x,y+28,tronco,{higos:!v});
      // Percha fina para los alguaciles que se posan arriba. Los de abajo se apoyan en el cartel.
      const fila=q.spots.slice(0,2).map(([a,b])=>v?vertA2(a,b,e):[a,b]);
      const lejos=fila.sort((a,b)=>Math.abs(b[0]-tronco)-Math.abs(a[0]-tronco))[0];
      rama(lejos[0],lejos[1]+44*(v?L2().f:1),tronco,{g:.6,mas:76});
    }
  }
  // Ramas de llegada. Se pintan antes de la entrada o el salto.
  if(yv&&!llega&&id!=='P3-01'&&!(id==='P3-04'&&!v)){
    const destino={'P1-01':[1056,238],'P2-01':[523,212],'P3-01':[565,317]};
    const [x,y]=punto('yvytu',...(destino[id]||[LX(yv),LY(yv)]));
    apoyoY=[x,y];
    if(v && (id==='P3-04'||id.startsWith('P4'))) rama(id==='P3-04'?W*.35:W*.39,y);
    else if(id==='P1-01'&&!v) rama(x-84,y,tronco,{higos:false});
    else rama(x,y,tronco,{higos:nivel>0&&Math.abs(x-tronco)>260});
  }
  if(id==='P3-01'){
    rama(v?W*.7:846,v?VISTA.BASE-230:317,tronco,{higos:true});
  }else if(tata&&!suelo&&id!=='P4-01'&&!(v&&(id==='P3-04'||id.startsWith('P4')))){
    const [x,y]=punto('tata',LX(tata),LY(tata));
    rama(x,y,id.startsWith('P5')?W+2:tronco,{g:id.startsWith('P5')?.86:1});
  }
  if(papel&&id!=='portada'){
    const [x,y]=v?ubicacion(papel):[LX(papel),LY(papel)];
    // En el primer desafío el papel queda enganchado en una ramita de la rama de Yvytu.
    if(id==='P1-01'&&!v&&apoyoY) ramita(x,y+8,apoyoY[1]-y-4);
    else rama(x,y+12,tronco,{g:.62,mas:46,sinBrote:Math.abs(x-tronco)<150});
  }
  // El higo de la energía cuelga de la rama más cercana o de la copa.
  const higo=llega?null:e.querySelector(':scope>.higoE');
  if(higo){
    const [x,y]=v?ubicacion(higo,LX(higo),LY(higo))||mapV(higo,LX(higo),LY(higo)):[LX(higo),LY(higo)];
    const cima=y-higo.firstElementChild.offsetHeight*.55;
    const desde=ramas.filter(q=>x>q[0]+8&&x<q[1]-8&&q[2]<cima+6&&q[2]>cima-260).map(q=>q[2]).sort((a,b)=>b-a)[0];
    const y0=desde??(Math.abs(x-tronco)<70?null:-10);
    if(y0!=null&&cima-y0>8&&cima-y0<(v?420:250)){
      const p=`M${x+3} ${y0}Q${x-5} ${(y0+cima)/2} ${x+1} ${cima+4}`;
      forma(p,null,trazo,7);forma(p,null,corteza,3.5);
      if(cima-y0>70)hoja(x-1,(y0+cima)/2,-1.9,.8,verde);
    }
  }
  // El borde interior del tronco tapa los arranques de las ramas.
  fuste(tronco,pie,1,true);
  // Vuelta 4: en P3-02 (computadora y celular acostado) Tatarendy queda delante del tronco y su rama corta la tapaba el
  // fuste: quedaba flotando sobre la corteza. Su rama sale de la cara del tronco, por encima, y se apoya bajo sus patas.
  if(id==='P3-02'&&!v&&tata){ const x=LX(tata),y=LY(tata); rama(x-36,y,tronco+40,{g:.78,mas:56}); }
  if(!centro){
    const lx=izq?1:-1, x0=tronco+lx*96;
    liana(x0,H*(v?.2:.34),lx*14);
    liana(x0+lx*40,H*(v?.13:.2),-lx*10);
  }
  // Marco de la copa. Al centro se despejan el progreso y las consignas.
  const ancho=v?W*.5:W*.34, alto=v?150:132;
  copa(izq?-1:1,ancho*(centro?.8:1),alto*(centro?.8:1));
  copa(izq?1:-1,ancho*.8,alto*.72);
  // La luz de cada paisaje baña el árbol: sol del lado del agua, aire del color del cielo y grano de papel.
  c.globalCompositeOperation='source-atop';
  const g=c.createRadialGradient(solX,H*.42,40,solX,H*.42,W*.62);
  g.addColorStop(0,sol+(tema==='C'?'5e':'66'));g.addColorStop(1,sol+'00');
  c.fillStyle=g;c.fillRect(0,0,W,H);
  c.fillStyle=aire;c.fillRect(0,0,W,H);
  const grano=document.createElement('canvas'),q=grano.getContext('2d');
  grano.width=grano.height=96;
  for(let j=0;j<420;j++){q.fillStyle=j%2?'#fff':'#000';q.globalAlpha=r(.03,.09);q.fillRect(~~r(0,96),~~r(0,96),r(1,2.4),r(1,2.4))}
  c.fillStyle=c.createPattern(grano,'repeat');c.fillRect(0,0,W,H);
  c.globalCompositeOperation='source-over';
}
