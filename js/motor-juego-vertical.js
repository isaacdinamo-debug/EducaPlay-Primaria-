/* Motor común de los juegos de Educaplay Primaria (C-02, 9/12/2026): lo que es igual en 1G-M02, 2G-M01 y 2G-M02: diseño vertical propio (ajustar, retEncuadre, mapV), escenario y poses de Kapi.
   Lo arma herramientas/peso-y-motor-12-09/armar_motor.js sacando de cada juego el código que era IGUAL. Para cambiar algo de
   acá, cambiarlo acá (vale para 1G-M02, 2G-M01, 2G-M02). Lo que un juego hace distinto sigue en su HTML.
   Se carga como script clásico antes del script principal del juego: comparte con él las mismas variables globales. */
function tataSVG(expr='neutral', pose='posada', w=150, papel=false){
  const rojo='#C8312D', borde='#86201D', azul='#3B6EA8', azulB='#27507F', ama='#F2C230', amaB='#B88A14', verde='#4F9A5A';
  const h=w*170/150;
  let ojo;
  if(expr==='feliz') ojo=`<path d="M58 52 Q66 44 74 52" stroke="${P.tinta}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  else if(expr==='pensativa') ojo=`<circle cx="67" cy="51" r="7" fill="${P.tinta}"/><circle cx="68" cy="47" r="2.4" fill="#fff"/><path d="M56 41 Q65 36 74 40" stroke="${borde}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  else if(expr==='preocupada') ojo=`<circle cx="66" cy="54" r="7" fill="${P.tinta}"/><circle cx="64" cy="51" r="2.4" fill="#fff"/><path d="M57 45 L74 41" stroke="${borde}" stroke-width="3" stroke-linecap="round"/>`;
  else ojo=`<circle cx="66" cy="52" r="7.5" fill="${P.tinta}"/><circle cx="63.5" cy="49" r="2.6" fill="#fff"/>`;
  const pico = papel
    ? `<path d="M48 58 Q32 58 34 80 Q40 74 49 72 Z" fill="#F1EADB" stroke="${P.barro}" stroke-width="2.4"/><path d="M47 71 Q41 80 49 83 Q53 77 52 71Z" fill="${P.tinta}"/>
       <g transform="rotate(-14 34 82)"><rect x="12" y="72" width="34" height="24" rx="3" fill="#F7E9C6" stroke="${P.adobe}" stroke-width="2"/><path d="M17 80 h22 M17 87 h16" stroke="${P.adobe}" stroke-width="2" stroke-dasharray="3 3"/></g>`
    : (expr==='feliz'
      ? `<path d="M48 58 Q30 56 33 78 Q40 72 49 70 Z" fill="#F1EADB" stroke="${P.barro}" stroke-width="2.4"/><path d="M48 73 Q40 86 51 88 Q55 80 53 73Z" fill="${P.tinta}"/>`
      : `<path d="M48 58 Q32 58 34 80 Q40 74 49 72 Z" fill="#F1EADB" stroke="${P.barro}" stroke-width="2.4"/><path d="M47 71 Q41 80 49 83 Q53 77 52 71Z" fill="${P.tinta}"/>`);
  const cabeza=`<circle cx="74" cy="54" r="31" fill="${rojo}" stroke="${borde}" stroke-width="3"/>
    <ellipse cx="64" cy="56" rx="15" ry="17" fill="#F7EEE4" stroke="#E2CDBB" stroke-width="1.5"/>
    <path d="M56 64 q4 2 8 0 M58 69 q4 2 8 0" stroke="#E2B4A6" stroke-width="1.4" fill="none"/>${ojo}${pico}`;
  if(pose==='vuelo'){
    return `<svg viewBox="-40 -10 230 180" width="${w*1.45}" height="${h}" overflow="visible">
    <g class="ala alaI"><path d="M70 92 Q20 60 -30 40 Q-10 70 10 84 Q-20 80 -26 96 Q20 112 70 108Z" fill="${azul}" stroke="${azulB}" stroke-width="3"/>
      <path d="M70 94 Q34 74 6 66 Q20 88 70 106Z" fill="${ama}" stroke="${amaB}" stroke-width="2.4"/><path d="M70 98 Q50 86 34 84 Q48 100 70 106Z" fill="${rojo}"/></g>
    <path d="M86 124 L104 168 L114 164 L98 122Z" fill="${rojo}" stroke="${borde}" stroke-width="2.5"/><path d="M96 124 L124 160 L130 152 L104 120Z" fill="${azul}" stroke="${azulB}" stroke-width="2.5"/>
    <ellipse cx="88" cy="100" rx="30" ry="34" fill="${rojo}" stroke="${borde}" stroke-width="3"/>
    <g class="ala alaD"><path d="M100 92 Q150 58 200 36 Q182 68 160 82 Q190 78 196 94 Q150 112 100 108Z" fill="${azul}" stroke="${azulB}" stroke-width="3"/>
      <path d="M100 94 Q136 72 166 64 Q152 88 100 106Z" fill="${ama}" stroke="${amaB}" stroke-width="2.4"/><path d="M100 98 Q120 86 136 84 Q122 100 100 106Z" fill="${verde}"/></g>
    ${cabeza}</svg>`;
  }
  return `<svg viewBox="0 0 150 170" width="${w}" height="${h}" overflow="visible">
    <ellipse cx="80" cy="166" rx="34" ry="5" fill="${P.barro}" opacity=".18"/>
    <path d="M78 128 L64 170 L74 170 L84 130Z" fill="${rojo}" stroke="${borde}" stroke-width="2.5"/>
    <path d="M86 128 L88 172 L98 168 L94 128Z" fill="${azul}" stroke="${azulB}" stroke-width="2.5"/>
    <ellipse cx="82" cy="102" rx="34" ry="42" fill="${rojo}" stroke="${borde}" stroke-width="3"/>
    <ellipse cx="74" cy="110" rx="18" ry="24" fill="#D9473D" opacity=".7"/>
    <path d="M96 70 Q124 98 112 146 Q96 132 92 104Z" fill="${ama}" stroke="${amaB}" stroke-width="2.5"/>
    <path d="M104 104 Q116 124 112 146 Q100 136 98 118Z" fill="${azul}" stroke="${azulB}" stroke-width="2.5"/>
    <path d="M100 90 Q110 98 108 108 Q100 104 98 96Z" fill="${verde}"/>
    <path d="M70 142 l-4 18 M86 144 l2 18" stroke="#7D7268" stroke-width="5" stroke-linecap="round"/>
    ${cabeza}</svg>`;
}
function ingaSVG(w=40){ // fruto de ingá: vaina verde
  return `<svg viewBox="0 0 44 24" width="${w}" height="${w*24/44}" overflow="visible">
    <path d="M3 14 Q6 4 22 5 Q38 5 41 12 Q38 20 22 19 Q6 20 3 14Z" fill="#7FA650" stroke="${P.camalote}" stroke-width="2.2"/>
    <path d="M10 12 h24" stroke="${P.camalote}" stroke-width="1.6" stroke-dasharray="4 3"/>
    <path d="M41 12 q3 -1 4 -4" stroke="#6B4E37" stroke-width="2" fill="none"/></svg>`;
}
const FONDOS = {
  alba:  ['#BFD7E0','#E8E4DF','#F2C9C0','#F6D27A'],
  dia:   ['#A9CBD8','#BFD7E0','#E8E4DF','#F2E6C8'],
  calma: ['#D3DDE0','#E6E2D3','#EDE6D6','#EFE5CC'],
  ocaso: ['#7E6B9E','#C98BA4','#F4B860','#E8833A']
};
function juncos(x,y,s=1){
  let g=''; [-30,-18,-6,6,18,28].forEach((dx,i)=>{const h=70+(i%3)*22; g+=`<path d="M${dx} 0 Q${dx+(i%2?6:-6)} ${-h/2} ${dx+(i%2?3:-2)} ${-h}" stroke="${i%2?P.embalsado:P.camalote}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    if(i%2===0) g+=`<rect x="${dx-5}" y="${-h-2}" width="9" height="24" rx="4.5" fill="${P.tierra}" stroke="#6B4E37" stroke-width="1.5"/>`;});
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
function pasto(x,y){
  let g=''; for(let i=-4;i<=4;i++) g+=`<path d="M${i*7} 0 q${i*2} -18 ${i*4} -${28+((i+4)%3)*8}" stroke="${i%2?P.embalsado:P.camalote}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y})">${g}</g>`;
}
function ceibo(x,base,o={}){ // árbol frondoso con flores de ceibo
  const tr='#8A6142', tb='#5E3F28';
  let flores=''; const fl=o.flores!==false;
  if(fl) [[-150,-250],[-60,-300],[60,-290],[150,-240],[-110,-190],[110,-180],[0,-330],[-190,-160],[190,-170]].forEach(([dx,dy])=>{flores+=`<path d="M${x+dx} ${base+dy} q6 -12 14 -4 q-4 10 -14 4Z" fill="${P.ceibo}" stroke="#86201D" stroke-width="1.5"/><path d="M${x+dx+8} ${base+dy+2} q8 -6 12 2" fill="${P.petalo}"/>`;});
  return `<g>
    <path d="M${x-26} ${base} Q${x-18} ${base-120} ${x-8} ${base-200} L${x+12} ${base-200} Q${x+20} ${base-120} ${x+30} ${base}Z" fill="${tr}" stroke="${tb}" stroke-width="3.5"/>
    <path d="M${x-6} ${base-170} Q${x-80} ${base-200} ${x-150} ${base-170}" stroke="${tb}" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M${x-6} ${base-170} Q${x-80} ${base-200} ${x-150} ${base-170}" stroke="${tr}" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M${x+8} ${base-160} Q${x+90} ${base-190} ${x+160} ${base-160}" stroke="${tb}" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M${x+8} ${base-160} Q${x+90} ${base-190} ${x+160} ${base-160}" stroke="${tr}" stroke-width="12" fill="none" stroke-linecap="round"/>
    <g stroke="#3E5A22" stroke-width="3">
      <ellipse cx="${x}" cy="${base-290}" rx="170" ry="80" fill="${P.embalsado}"/>
      <ellipse cx="${x-150}" cy="${base-230}" rx="90" ry="60" fill="${P.camalote}"/>
      <ellipse cx="${x+150}" cy="${base-230}" rx="90" ry="60" fill="#5E8E45"/>
      <ellipse cx="${x-60}" cy="${base-340}" rx="90" ry="50" fill="#7E9E4C"/>
      <ellipse cx="${x+70}" cy="${base-330}" rx="90" ry="54" fill="${P.camalote}"/>
    </g>
    <path d="M${x-120} ${base-300} q20 -14 40 0 M${x+40} ${base-360} q20 -14 40 0 M${x+120} ${base-250} q20 -14 40 0" stroke="${P.brote}" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${flores}</g>`;
}
function nidoGrandeSVG(){
  let ramitas=''; for(let i=0;i<26;i++){ const x=-150+i*12, y=10+((i*37)%30); ramitas+=`<path d="M${x} ${y} q${20} ${-8+(i%3)*6} ${44} ${(i%2?6:-4)}" stroke="${i%3?'#8A6142':'#6B4E37'}" stroke-width="3" fill="none" stroke-linecap="round"/>`; }
  return `<svg viewBox="-170 -30 340 110" width="340" height="110" overflow="visible">
    <ellipse cx="0" cy="74" rx="150" ry="8" fill="${P.barro}" opacity=".18"/>
    <path d="M-160 0 Q-150 70 0 74 Q150 70 160 0 Z" fill="#B5884A" stroke="#6B4E37" stroke-width="4"/>${ramitas}
    <ellipse cx="0" cy="0" rx="160" ry="22" fill="#9C7A57" stroke="#6B4E37" stroke-width="4"/>
    <ellipse cx="0" cy="2" rx="140" ry="13" fill="#7A5A3C"/></svg>`;
}
function canastaSVG(w=230){
  const h=w*.5;
  return `<svg viewBox="0 0 230 115" width="${w}" height="${h}" overflow="visible">
    <ellipse cx="115" cy="110" rx="100" ry="7" fill="${P.barro}" opacity=".2"/>
    <path d="M14 30 L36 104 Q115 116 194 104 L216 30Z" fill="#B5884A" stroke="#6B4E37" stroke-width="4" stroke-linejoin="round"/>
    <g stroke="#8A6142" stroke-width="2.6" fill="none" opacity=".8"><path d="M22 52 Q115 66 208 52 M28 74 Q115 88 202 74 M34 94 Q115 106 196 94"/>
    <path d="M60 32 L70 106 M95 32 L100 110 M135 32 L130 110 M170 32 L160 106"/></g>
    <ellipse cx="115" cy="30" rx="104" ry="14" fill="#C9A27E" stroke="#6B4E37" stroke-width="4"/>
    <ellipse cx="115" cy="30" rx="92" ry="8" fill="#8A6142"/></svg>`;
}
function mapaFragSVG(w=200){
  return `<svg viewBox="0 0 200 160" width="${w}" height="${w*.8}" overflow="visible">
    <path d="M10 18 L120 6 L134 30 L190 22 L182 140 L96 152 L84 128 L16 146Z" fill="#F7E9C6" stroke="${P.adobe}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M30 120 Q60 90 90 104 T150 70" stroke="${P.ceiboM}" stroke-width="4" fill="none" stroke-dasharray="8 7" stroke-linecap="round"/>
    <ellipse cx="150" cy="58" rx="24" ry="12" fill="#7FA9B5" stroke="#31505A" stroke-width="2"/>
    <path d="M40 40 l8 -14 l8 14 M54 44 l6 -10 l6 10" stroke="${P.camalote}" stroke-width="3" fill="none"/>
    <circle cx="30" cy="120" r="7" fill="${P.ceiboM}"/></svg>`;
}
const VEL = PRUEBA ? 12 : 1;
const VISTA = {ret:false, W:1280, H:640, EH:560, FR:80, KB:1, X0:0, s:1};
function LX(el){ retProcesar(); return el._lx!==undefined ? el._lx : (parseFloat(el.style.left)||0); }
function LY(el){ retProcesar(); return el._ly!==undefined ? el._ly : (parseFloat(el.style.top)||0); }
function retEncuadre(){
  const V=VISTA; if(!V.ret){ V.KB=1; V.X0=0; V.BASE=560; return; }
  const an=Math.min(1280, (typeof S!=='undefined' && S.ancho) || 780), cx=(typeof S!=='undefined' && S.cx) || 640;
  V.KB=+(V.W/an).toFixed(4); V.X0=Math.max(0, Math.min(1280-an, cx-an/2));
  V.PIE=V.bot+60; V.BASE=V.EH-V.PIE;   // abajo, el pie: AYUDA y el botón de acción, sobre el mismo suelo
}
const TOPV = ()=>VISTA.bot+230;
function grillaV(el, i, n, cols, w, h, gap=20, top=TOPV(), hasta=VISTA.BASE-200){
  const filas=Math.ceil(n/cols), alto=filas*h+(filas-1)*gap, ancho=cols*w+(cols-1)*gap;
  const f=Math.min(1.3, (hasta-top)/alto, (VISTA.W-40)/ancho);   // parado, un poco más grandes si entran
  const enFila = Math.min(cols, n - Math.floor(i/cols)*cols), c=i%cols, r=Math.floor(i/cols);
  const x0 = VISTA.W/2 - (enFila*w+(enFila-1)*gap)*f/2;
  el.style.transformOrigin='0 0'; el.style.scale = Math.abs(f-1)>.01 ? f.toFixed(3) : ''; el._escalaV=true;   // retAplicar la deshace al acostar
  return [Math.round(x0 + c*(w+gap)*f), Math.round(top + r*(h+gap)*f)];
}
function relativoV(ref, x, y){ const [rx,ry]=mapV(ref, LX(ref), LY(ref)); return [Math.round(rx + (x-LX(ref))), Math.round(ry + (y-LY(ref)))]; }
function retProcesar(){ if(window.RET_MO) retMutaciones(RET_MO.takeRecords()); }
/* 18/12 (item 234): lo que necesita la tablet acostada. El escenario baja lo que sobra arriba (--extra) y esa franja sigue
   el cielo de la escena: toma el color del borde de arriba del lienzo pintado y lo oscurece apenas hacia arriba, con nubes
   de Sol del palmar (la misma forma y colores del escenario) (sólo si la
   escena tiene su lienzo; 1G-M02 pinta el paisaje detrás, a pantalla completa). Los
   botones de arriba (PAUSAR, SONIDO, VOZ y las huellas) quedan en el borde de la pantalla; AYUDA, sobre el suelo. */
function altaEstilo(){ if(document.getElementById('estiloAlta')) return; const e=document.createElement('style'); e.id='estiloAlta';
  e.textContent=`html.alta #stage{height:calc(640px + var(--extra))!important}
html.alta #stage.cielo-alto{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1280' height='300' viewBox='0 0 1280 300'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%23fff0b2'/%3E%3Cstop offset='.55' stop-color='%23ffbe71'/%3E%3Cstop offset='1' stop-color='%23ec8470'/%3E%3C/linearGradient%3E%3Cpath id='n' d='M-102 -12Q-76 -28 -54 -19Q-27 -62 14 -32Q49 -65 84 -37Q104 -21 126 -17Q40 -21 -15 -8Z' fill='url%28%23g%29' opacity='.8'/%3E%3C/defs%3E%3Cuse href='%23n' transform='translate%28170 210%29 scale%281.15%29'/%3E%3Cuse href='%23n' transform='translate%28520 120%29 scale%280.8%29'/%3E%3Cuse href='%23n' transform='translate%28930 230%29 scale%281.3%29'/%3E%3Cuse href='%23n' transform='translate%281160 90%29 scale%280.7%29'/%3E%3Cuse href='%23n' transform='translate%28760 40%29 scale%280.6%29'/%3E%3C/svg%3E") 50% calc(var(--extra) - 330px)/1280px 300px no-repeat,linear-gradient(color-mix(in srgb,var(--cielo-alto,#a178ae) 62%,#3d3370),var(--cielo-alto,#a178ae) var(--extra),var(--papel,#F5EEDC) var(--extra))}
html.alta #stage>#escena{top:var(--extra)!important}
html.alta #stage.cielo-alto>#escena::before{content:"";position:absolute;left:0;right:0;top:0;height:110px;z-index:1;pointer-events:none;background:linear-gradient(var(--cielo-alto,#a178ae),color-mix(in srgb,var(--cielo-alto,#a178ae) 60%,transparent) 35%,transparent)}
/* vuelta 2 (común, V4-2G01-04): la escena arranca en una fracción de píxel (85,19 a 1366 × 768) y el borde de su recorte y el lienzo
   caían en filas distintas: quedaba una línea oscura de 1 px contra la franja. El recorte de arriba y el degradé suben 1 px, sobre
   la franja del mismo color (los costados y abajo se siguen recortando igual). Durante la apertura manda js/apertura.js. */
html.alta:not([data-apertura]) #stage.cielo-alto>#escena{overflow:visible;clip-path:inset(-1px 0 0 0)}
html.alta:not([data-apertura]) #stage.cielo-alto>#escena::before{top:-1px;height:111px}
html.alta #stage>#controles{top:0!important;height:calc(560px + var(--extra))!important}
html.alta #stage>footer{top:calc(560px + var(--extra))!important}
html.alta #stage .b .etq{font-size:max(16px,calc(16.5px / var(--s,1)))}
html.alta #stage #huellas{scale:max(1,calc(1.33 / var(--s,1)));transform-origin:50% 0}
html.alta #stage .consigna .parlante{scale:max(1,calc(1 / var(--s,1)))}`;
  document.head.appendChild(e); }
/* Loop de diseño, vuelta 1 (H015): con el celular acostado el escenario (2:1) no llena el ancho y quedaban bandas verde
   oscuro a los lados. El marco sigue ahora el paisaje: cada banda toma los colores del borde del lienzo pintado (cielo,
   agua y suelo, promediados) y, a la altura de la franja de subtítulos, el papel de la franja. Si la escena no tiene
   lienzo, el marco queda como estaba. Se vuelve a medir sólo cuando cambia la pantalla, el lienzo o el tamaño. */
const Marco = { clave:'', cv:null, t:[] };
function marcoQuitar(){ Marco.t.forEach(clearTimeout); Marco.t=[]; if(Marco.clave){ Marco.clave=''; Marco.cv=null; document.documentElement.classList.remove('marco-paisaje'); } }
function marcoPintar(st, es, cv){
  const D=document.documentElement, pie=st.querySelector('footer');
  try{
    /* de noche (2.º M3) el lienzo va oscurecido con un filtro: ahí el marco queda como estaba, oscuro */
    for(let p=cv.parentElement; p && p!==es; p=p.parentElement){ const e=getComputedStyle(p); if((e.filter && e.filter!=='none') || +e.opacity<.95){ D.classList.remove('marco-paisaje'); return; } }
    const rc=cv.getBoundingClientRect(), rp=pie ? pie.getBoundingClientRect() : null, H=innerHeight;
    const abajo=rp ? Math.min(rc.bottom, rp.top) : rc.bottom, frac=Math.max(.2, Math.min(1, (abajo-rc.top)/rc.height));
    const ctx=cv.getContext('2d'), N=9, b=Math.max(4, Math.round(cv.width*.014)), alto=Math.round(cv.height*frac);
    const lado=x0=>{ const out=[];
      for(let i=0;i<N;i++){ const y=Math.min(alto-b, Math.round(i*(alto-b)/(N-1))), d=ctx.getImageData(x0, Math.max(0,y), b, b).data; let R=0,G=0,B=0,A=0;
        for(let k=0;k<d.length;k+=4){ R+=d[k]; G+=d[k+1]; B+=d[k+2]; A+=d[k+3]; } const n=d.length/4; if(A/n<200) return null;
        out.push(`rgb(${Math.round(R/n)},${Math.round(G/n)},${Math.round(B/n)}) ${((rc.top+(abajo-rc.top)*i/(N-1))/H*100).toFixed(1)}%`); }
      const papel=getComputedStyle(pie||st).backgroundColor, corte=(abajo/H*100).toFixed(1)+'%';
      return `linear-gradient(${out.join(',')}${rp ? ','+papel+' '+corte+','+papel+' 100%' : ''})`; };
    const izq=lado(0), der=lado(cv.width-b);
    if(!izq || !der){ D.classList.remove('marco-paisaje'); return; }
    /* vuelta 2 (común): sobre ese degradé, el borde del lienzo en espejo, así el paisaje sigue a los lados (palmeras, agua y
       suelo) en vez de franjas borrosas. Si el lienzo no se puede copiar (doble clic), queda el degradé solo. */
    let ei='', ed='';
    try{ const W=innerWidth, bi=rc.left, bd=W-rc.right, sx=cv.width/rc.width, hh=Math.round(abajo-rc.top);
      /* 22/12 (item 274): también lo que se dibuja delante y llega al borde (plantas de adelante, el ibapoy): si no, quedaba cortado recto en la unión */
      const sy=cv.height/rc.height, delante=[...es.querySelectorAll('canvas')].filter(c=>c!==cv && c.width>=120 && !c.closest('.ap')).map(c=>({c, r:c.getBoundingClientRect(), o:+getComputedStyle(c).opacity}))
        .filter(({r, o})=>o>.05 && r.height>40 && ((r.left<=rc.left+1 && r.right>rc.left+2) || (r.right>=rc.right-1 && r.left<rc.right-2)));
      const espejo=(x0, w)=>{ const c=document.createElement('canvas'); c.width=w; c.height=alto; const g=c.getContext('2d');
        g.translate(w,0); g.scale(-1,1); g.drawImage(cv, x0, 0, w, alto, 0, 0, w, alto);
        delante.forEach(({c, r, o})=>{ const a=r.height*c.width/c.height; g.globalAlpha=o; g.drawImage(c, ((r.left+r.right-a)/2-rc.left)*sx-x0, (r.top-rc.top)*sy, a*sx, r.height*sy); });
        return c.toDataURL('image/jpeg', .82); };
      if(bi>1 && bd>1 && hh>0){ const wi=Math.min(cv.width, Math.ceil(bi*sx)+1), wd=Math.min(cv.width, Math.ceil(bd*sx)+1);
        ei=`url(${espejo(0, wi)}) 0 ${rc.top.toFixed(1)}px/${bi.toFixed(1)}px ${hh}px no-repeat,`;
        ed=`url(${espejo(cv.width-wd, wd)}) 100% ${rc.top.toFixed(1)}px/${bd.toFixed(1)}px ${hh}px no-repeat,`; } }catch(e){ ei=ed=''; }
    D.style.setProperty('--marco-ei', ei||' '); D.style.setProperty('--marco-ed', ed||' ');
    D.style.setProperty('--marco-izq', izq); D.style.setProperty('--marco-der', der); D.classList.add('marco-paisaje');
  }catch(e){ D.classList.remove('marco-paisaje'); }
}
function marcoPaisaje(st, es){
  const D=document.documentElement, r=st.getBoundingClientRect();
  if(D.classList.contains('retrato') || D.classList.contains('vertical') || r.left<10){ marcoQuitar(); return; }
  if(!document.getElementById('estiloMarco')) document.head.insertAdjacentHTML('beforeend', '<style id="estiloMarco">html.marco-paisaje body{background:var(--marco-ei) var(--marco-ed) var(--marco-izq) 0 0/50.5% 100% no-repeat,var(--marco-der) 100% 0/50.5% 100% no-repeat!important}:where(html.marco-paisaje #stage.pausado){--marco-velo:#2b2a2673}html.marco-paisaje #stage{box-shadow:0 0 0 400px var(--marco-velo,#0000);border-radius:0}</style>');   /* 22/12 (item 274): la sombra y las esquinas del escenario caían sobre los costados y marcaban la unión; en la pausa, los costados se oscurecen como la escena (2.º M3 lo hace solo) */
  const tope=es.getBoundingClientRect().top, cv=[...es.querySelectorAll('canvas')].find(c=>c.width>=600 && Math.abs(c.getBoundingClientRect().top-tope)<6);
  const clave=(es.dataset.pantalla||'')+'|'+innerWidth+'x'+innerHeight+'|'+(cv ? cv.width+'x'+cv.height+'|'+es.querySelectorAll('canvas.ibapoy').length : '');
  if(clave===Marco.clave && cv===Marco.cv) return;
  Marco.t.forEach(clearTimeout); Marco.t=[]; Marco.clave=clave; Marco.cv=cv||null;
  if(!cv){ D.classList.remove('marco-paisaje'); return; }
  Marco.t=[0, 400, 1700].map(ms=>setTimeout(()=>{ if(Marco.cv===cv && cv.isConnected) marcoPintar(st, es, cv); }, ms));   /* el lienzo se pinta cuando cargan sus imágenes */
}
function cieloAlto(){ const st=document.getElementById('stage'), es=document.getElementById('escena'); if(!st || !es) return;
  marcoPaisaje(st, es); if(!document.documentElement.classList.contains('alta')) return;
  let col=''; const tope=es.getBoundingClientRect().top;
  try{ const cv=[...es.querySelectorAll('canvas')].find(c=>c.width>=600 && Math.abs(c.getBoundingClientRect().top-tope)<6);
    if(cv){ const d=cv.getContext('2d').getImageData(Math.floor(cv.width/2),0,1,1).data; if(d[3]>200) col=`rgb(${d[0]},${d[1]},${d[2]})`; } }catch(e){}
  if(col) st.style.setProperty('--cielo-alto', col); else st.style.removeProperty('--cielo-alto'); st.classList.toggle('cielo-alto', !!col); }
/* Loop de diseño, vuelta 1 (H014): también la computadora de 16:9 (1366 × 768, 1920 × 1080) llena el alto, sin las bandas de
   arriba y abajo: es el mismo caso que la tablet, con menos cielo de más. El celular acostado (menos de 922 px de ancho,
   donde el escenario queda a menos de 0,72) sigue como estaba. */
function tabletAcostada(w,h){ return w>h*1.05 && (w/h<1.6 || (w/h<2 && w>=922)) ? Math.max(0, Math.round(h*1280/w - 640)) : 0; }
if(typeof MutationObserver!=='undefined') addEventListener('DOMContentLoaded',()=>{ const e=document.getElementById('escena'); if(e){ let t=0; new MutationObserver(()=>{ cancelAnimationFrame(t); t=requestAnimationFrame(cieloAlto); }).observe(e,{childList:true,subtree:true}); } });
function ajustar(){
  const w=innerWidth, h=innerHeight, ret = h > w*1.05, antes=VISTA.ret+'|'+VISTA.W+'|'+VISTA.EH;
  const st=$('#stage'), D=document.documentElement;
  VISTA.ret=ret; D.classList.toggle('retrato', ret);
  if(ret){
    const W=Math.round(Math.min(960, Math.max(720, 1250*w/h))), s=w/W, H=Math.round(h/s);
    const FR=Math.round(Math.max(96, Math.min(150, h*.13))/s);   // la franja de subtítulos: 96 a 150 px reales
    Object.assign(VISTA, {W, H, FR, EH:H-FR, s, KB:+(W/1280).toFixed(4), X0:0});
    VISTA.bot=Math.max(64, Math.round(54/s)); VISTA.acc=Math.max(92, Math.round(80/s));   // C5: los botones, de 54 y 80 px reales
    VISTA.Y0=Math.round(Math.max(VISTA.bot*2+40, 150)); retEncuadre();
    D.style.setProperty('--boton', VISTA.bot+'px'); D.style.setProperty('--accion', VISTA.acc+'px');
    st.style.width=W+'px'; st.style.height=H+'px';
    st.style.setProperty('--W', W+'px'); st.style.setProperty('--EH', VISTA.EH+'px'); st.style.setProperty('--FR', FR+'px');
    st.style.transform=`translate(-50%,-50%) scale(${s})`;
  } else {
    /* 18/12 (item 234): tablet acostada (4:3, 16:10). El escenario toma todo el ancho y el cielo sigue hacia arriba hasta
       el borde (como 1G-M01 y 1G-M03), sin franjas; los nombres de los botones no bajan de 16 px reales. */
    const extra = tabletAcostada(w,h);
    const s = extra ? w/1280 : Math.min(w/1280, h/640);
    Object.assign(VISTA, {W:1280, H:640, FR:80, EH:560, s, KB:1, X0:0, BASE:560, PIE:0});
    D.style.removeProperty('--boton'); D.style.removeProperty('--accion');
    st.style.width=''; st.style.height=extra ? (640+extra)+'px' : ''; st.style.transform=`translate(-50%,-50%) scale(${s})`;
    st.style.setProperty('--extra', extra+'px');
  }
  altaEstilo(); D.classList.toggle('alta', !ret && parseFloat(st.style.getPropertyValue('--extra'))>0); requestAnimationFrame(cieloAlto);
  D.classList.toggle('acostado', !ret && VISTA.s<.72);   // 20/12: celular acostado (el escenario queda a menos de 0,72): cada juego agranda ahí lo que baja de 16 px
  st.style.transformOrigin='50% 50%';
  D.style.setProperty('--s', VISTA.s.toFixed(4)); st.style.setProperty('--s', VISTA.s.toFixed(4));
  if(antes!==VISTA.ret+'|'+VISTA.W+'|'+VISTA.EH) reacomodarVista();
}
const normalizarVoz = t => t.normalize('NFC').replace(/\s+/g,' ').trim();
function poseKapi(e){
  const b=e.brazos, x=e.expr;
  if(b==='arriba') return 'celebra';
  if(b==='senala'||b==='uno') return 'senala';
  if(b==='saluda') return 'saluda';
  if(b==='menton'||b==='cabeza') return 'piensa';
  if(b==='tarjetas') return 'anima';
  if(x==='pensativo'||x==='dudoso'||x==='triste') return 'piensa';
  if(x==='feliz') return 'anima';
  return 'reposo';
}
const POS_BTN = { CONTINUAR:[1105,505], LISTO:[640,505], VOLVER:[175,505] };
function mover(el, x, y){ el.style.left=x+'px'; el.style.top=y+'px'; }
function terminar(n){ setTimeout(precargarModulo, 500); if(!Estado.d.hechas.includes(n)) Estado.d.hechas.push(n); Estado.guardar(); huellas(n+1); avisarSitio('avance',{actividad:n, hechas:Estado.d.hechas.slice()}); }
