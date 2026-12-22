/* Motor común de los juegos de Educaplay Primaria (C-02, 9/12/2026): lo que es igual en 2G-M01 y 2G-M02: voz y cola, subtítulos, pausa, música, sonidos, íconos y avance.
   Lo arma herramientas/peso-y-motor-12-09/armar_motor.js sacando de cada juego el código que era IGUAL. Para cambiar algo de
   acá, cambiarlo acá (vale para 2G-M01, 2G-M02). Lo que un juego hace distinto sigue en su HTML.
   Se carga como script clásico antes del script principal del juego: comparte con él las mismas variables globales. */
const IMG_TAM = {"kapi_reposo": [341, 420], "kapi_anima": [279, 420], "kapi_celebra": [328, 420], "kapi_piensa": [241, 420], "kapi_saluda": [310, 420], "kapi_senala": [329, 420], "tata_posada": [285, 380], "tata_vuelo": [560, 383], "cesta": [480, 213], "btn_mapa": [111, 96], "btn_voz": [137, 96], "btn_casa": [102, 96], "btn_seguir": [92, 96], "btn_volver": [93, 96], "btn_jugar": [92, 96], "btn_cerrar": [93, 96], "btn_cuaderno": [76, 96]};
function kapiSVG(expr='neutral', brazos='abajo', w=160){
  const piel='#C98A4F', borde='#86532C', panza='#E2B27C', hocico='#A8703F', pata='#B47843';
  const h=w*190/160;
  let ojos, boca, cejas='', mejillas='';
  const ojo=(x,y,dx=0,dy=0)=>`<circle cx="${x}" cy="${y}" r="8" fill="${P.tinta}"/><circle cx="${x-2.5+dx}" cy="${y-3+dy}" r="2.8" fill="#fff"/>`;
  switch(expr){
    case 'feliz':
      ojos=ojo(58,58)+ojo(102,58);
      boca=`<path d="M68 89 Q80 106 92 89 Z" fill="#7A3A2A" stroke="${borde}" stroke-width="2" stroke-linejoin="round"/><path d="M73 97 Q80 102 87 97" fill="#E36A5A"/>`;
      mejillas=`<ellipse cx="46" cy="74" rx="8" ry="5" fill="${P.petalo}" opacity=".45"/><ellipse cx="114" cy="74" rx="8" ry="5" fill="${P.petalo}" opacity=".45"/>`;
      break;
    case 'triste':
      ojos=ojo(58,61,0,1)+ojo(102,61,0,1);
      cejas=`<path d="M47 49 L66 43" stroke="${borde}" stroke-width="4" stroke-linecap="round"/><path d="M113 49 L94 43" stroke="${borde}" stroke-width="4" stroke-linecap="round"/>`;
      boca=`<path d="M71 96 Q80 89 89 96" fill="none" stroke="#5B341C" stroke-width="3" stroke-linecap="round"/>`;
      break;
    case 'pensativo':
      ojos=ojo(60,56,3,-2)+ojo(104,56,3,-2);
      cejas=`<path d="M49 44 Q58 40 67 44" stroke="${borde}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M93 40 Q102 36 111 41" stroke="${borde}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      boca=`<path d="M73 93 L88 92" stroke="#5B341C" stroke-width="3" stroke-linecap="round"/>`;
      break;
    case 'dudoso':
      ojos=ojo(58,59)+ojo(102,57);
      cejas=`<path d="M49 48 L66 48" stroke="${borde}" stroke-width="4" stroke-linecap="round"/><path d="M93 40 Q102 34 112 40" stroke="${borde}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      boca=`<path d="M70 93 q5 -4 10 0 q5 4 10 0" fill="none" stroke="#5B341C" stroke-width="3" stroke-linecap="round"/>`;
      break;
    default:
      ojos=ojo(58,58)+ojo(102,58);
      boca=`<path d="M71 91 Q80 98 89 91" fill="none" stroke="#5B341C" stroke-width="3" stroke-linecap="round"/>`;
  }
  const brazo=(d)=>`<path d="${d}" stroke="${borde}" stroke-width="20" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${pata}" stroke-width="15" stroke-linecap="round" fill="none"/>`;
  let bI, bD;
  switch(brazos){
    case 'arriba': bI=brazo('M40 110 Q22 86 26 62'); bD=brazo('M120 110 Q138 86 134 62'); break;
    case 'senala': bI=brazo('M40 112 Q30 132 36 150'); bD=brazo('M120 108 Q146 98 160 82'); break;
    case 'menton': bI=brazo('M40 112 Q30 132 36 150'); bD=brazo('M118 112 Q118 100 100 102'); break;
    case 'cabeza': bI=brazo('M40 112 Q30 132 36 150'); bD=brazo('M120 108 Q140 76 122 40'); break;
    case 'saluda': bI=brazo('M40 112 Q30 132 36 150'); bD=brazo('M120 108 Q146 84 140 58'); break;
    case 'uno':    bI=brazo('M40 112 Q30 132 36 150'); bD=brazo('M120 108 Q144 88 140 64')+`<path d="M140 64 L141 46" stroke="${borde}" stroke-width="9" stroke-linecap="round"/><path d="M140 64 L141 47" stroke="${pata}" stroke-width="5" stroke-linecap="round"/>`; break;
    case 'tarjetas': bI=brazo('M40 112 Q50 128 66 126'); bD=brazo('M120 112 Q110 128 94 126')+
      `<g transform="rotate(-8 80 120)"><rect x="56" y="100" width="26" height="34" rx="4" fill="#FFFDF6" stroke="${P.adobe}" stroke-width="2"/><rect x="74" y="98" width="26" height="34" rx="4" fill="#FFFDF6" stroke="${P.adobe}" stroke-width="2"/><text x="87" y="122" font-size="18" font-weight="700" text-anchor="middle" fill="${P.lagunaP}" font-family="Andika Edu">6</text></g>`; break;
    default: bI=brazo('M40 112 Q30 132 36 150'); bD=brazo('M120 112 Q130 132 124 150');
  }
  return `<svg viewBox="0 0 170 192" width="${w}" height="${h}" overflow="visible">
  <ellipse cx="80" cy="186" rx="50" ry="6" fill="${P.barro}" opacity=".18"/>
  <rect x="50" y="150" width="24" height="36" rx="11" fill="${pata}" stroke="${borde}" stroke-width="3"/>
  <rect x="86" y="150" width="24" height="36" rx="11" fill="${pata}" stroke="${borde}" stroke-width="3"/>
  <ellipse cx="80" cy="124" rx="50" ry="50" fill="${piel}" stroke="${borde}" stroke-width="3.5"/>
  <ellipse cx="80" cy="134" rx="30" ry="34" fill="${panza}"/>
  <path d="M60 108 q4 6 0 12 M96 140 q4 6 0 12" stroke="${borde}" stroke-width="1.6" fill="none" opacity=".45"/>
  ${brazos==='tarjetas'?'':bI}
  <path d="M46 92 L114 152" stroke="#4A2E1A" stroke-width="7"/><path d="M46 92 L114 152" stroke="#7A5233" stroke-width="4"/>
  <rect x="100" y="138" width="36" height="32" rx="8" fill="#8A5E3B" stroke="#4A2E1A" stroke-width="3"/>
  <path d="M100 148 Q118 160 136 148 L136 146 Q136 138 128 138 L108 138 Q100 138 100 146Z" fill="#7A5233" stroke="#4A2E1A" stroke-width="2.5"/>
  <circle cx="118" cy="155" r="3" fill="${P.sol}"/>
  ${brazos==='tarjetas'?'':bD}
  <circle cx="40" cy="30" r="11" fill="${piel}" stroke="${borde}" stroke-width="3"/><circle cx="40" cy="31" r="5" fill="#8A5A33"/>
  <circle cx="120" cy="30" r="11" fill="${piel}" stroke="${borde}" stroke-width="3"/><circle cx="120" cy="31" r="5" fill="#8A5A33"/>
  <ellipse cx="80" cy="64" rx="49" ry="43" fill="${piel}" stroke="${borde}" stroke-width="3.5"/>
  <ellipse cx="80" cy="84" rx="29" ry="20" fill="${hocico}" stroke="${borde}" stroke-width="2.5"/>
  <ellipse cx="72" cy="78" rx="3.4" ry="2.6" fill="#4A2A16"/><ellipse cx="88" cy="78" rx="3.4" ry="2.6" fill="#4A2A16"/>
  ${mejillas}${cejas}${ojos}${boca}
  ${brazos==='tarjetas'?bI+bD:''}
  </svg>`;
}
const PICHON_URL = '';
function pichonSVG(estado='normal', w=58){
  // caja de 60 × 60: la ilustración (150 × 203) ocupa el alto y queda centrada
  const ih=70, iw=ih*193/400, ix=(60-iw)/2, iy=-11;
  const ojoI=[ix+iw*.53, iy+ih*.12], ojoD=[ix+iw*.87, iy+ih*.13];
  const gota=([x,y])=>`<path d="M${x} ${y+3} q-2.2 4.6 0 7 q2.2 -2.4 0 -7Z" fill="#7FA9B5" stroke="#4E7C88" stroke-width=".8"/>`;
  const brillo=(x,y,r)=>`<path d="M${x} ${y-r} L${x+r*.3} ${y-r*.3} L${x+r} ${y} L${x+r*.3} ${y+r*.3} L${x} ${y+r} L${x-r*.3} ${y+r*.3} L${x-r} ${y} L${x-r*.3} ${y-r*.3}Z" fill="#F6D27A" stroke="#C99A1A" stroke-width=".7"/>`;
  let extra='', filtro='';
  if(estado==='hambre') extra=`<ellipse class="boca" cx="${(ix+iw*.70).toFixed(1)}" cy="${(iy+ih*.285).toFixed(1)}" rx="3" ry="2.6" fill="#8A2E2E"/>`;
  if(estado==='feliz') extra=brillo(ix-2,10,4.5)+brillo(ix+iw+3,4,3.5);
  if(estado==='triste'){ extra=gota(ojoI); filtro='filter:saturate(.75)'; }
  if(estado==='llora'){ extra=gota(ojoI)+gota(ojoD); filtro='filter:saturate(.75)'; }
  if(estado==='duda') extra=`<text x="54" y="10" font-size="20" font-weight="700" fill="${P.lagunaP}" font-family="Andika Edu">?</text>`;
  return `<svg viewBox="0 0 60 60" width="${w}" height="${w}" overflow="visible">
    <ellipse cx="30" cy="58" rx="16" ry="3" fill="${P.barro}" opacity=".2"/>
    <image href="${PICHON_URL}" x="${ix.toFixed(1)}" y="${iy}" width="${iw.toFixed(1)}" height="${ih}" style="${filtro}"/>
    ${[[ix+iw*.557, iy+ih*.126],[ix+iw*.876, iy+ih*.126]].map(([x,y])=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.1" fill="#3A2214"/><circle cx="${(x-.8).toFixed(1)}" cy="${(y-.9).toFixed(1)}" r=".85" fill="#fff"/>`).join('')}
    ${extra}
  </svg>`;
}
function pindoSVG(w=30){ // fruto de pindó: ilustración oficial (25-11), con el cáliz arriba, donde se une al racimo
  return `<svg viewBox="0 0 30 39.3" width="${w}" height="${(w*1.31).toFixed(1)}" overflow="visible"><image href="${ASSET_URL.fruto}" x="0" y="0" width="30" height="39.3"/></svg>`;
}
function frondaPindo(x,top,ang,len,col){ // hoja pinnada y arqueada; folíolos en varios planos (aspecto plumoso)
  const r=ang*Math.PI/180, c=Math.cos(r), sn=Math.sin(r);
  const ex=x+c*len*.95, ey=top+sn*len*.55+len*.3, cx=x+c*len*.5, cy=top-26+sn*len*.55;
  let fol='', k=0;
  for(let t=.1;t<.97;t+=.055){ k++;
    const u=1-t, px=u*u*x+2*u*t*cx+t*t*ex, py=u*u*top+2*u*t*cy+t*t*ey, L=22*(1-t)+8;
    [[-.5,.9],[.5,.9],[-.95,.3],[.95,.3]].forEach(([a,b],j)=>{ if(j>1 && k%2) return;
      fol+=`<path d="M${px.toFixed(1)} ${py.toFixed(1)} q${(a*L*.4).toFixed(1)} ${(b*L*.45).toFixed(1)} ${(a*L*.75).toFixed(1)} ${(b*L).toFixed(1)}" stroke="${j%2?col:'#5E8E45'}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`; });
  }
  return `${fol}<path d="M${x} ${top} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="#3E5A22" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M${x} ${top} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="#8FAA5E" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
}
function racimoPindo(x,y,s=1,lado=1){ // racimo colgante: espata leñosa, pedúnculo, raquillas y muchas drupas
  let g='', frutos='';
  g+=`<path d="M0 0 q${14*lado} 6 ${24*lado} 30 q${-12*lado} -4 ${-24*lado} -20Z" fill="#8A6142" stroke="#5E3F28" stroke-width="2"/>`;
  g+=`<path d="M0 0 Q${10*lado} 18 ${8*lado} 34" stroke="#C9A24E" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  [-18,-9,0,9,18].forEach((dx,i)=>{ const L=48+((i*7)%14);
    g+=`<path d="M${8*lado} 34 Q${8*lado+dx*.6} ${34+L*.4} ${8*lado+dx} ${34+L}" stroke="#D9B45E" stroke-width="1.8" fill="none"/>`;
    for(let k=0;k<6;k++){ const tt=.25+k*.15, fx=8*lado+dx*tt+((k%2)?2.6:-2.6), fy=34+L*tt;
      frutos+=`<ellipse cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" rx="4.7" ry="5.4" fill="${(i+k)%3?'#F0952A':'#F2A93B'}" stroke="#B5621B" stroke-width="1.1"/>`; }
  });
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}${frutos}</g>`;
}
const PALMA_PROP = 1562/2164, PALMA_TRONCO = .506, PALMA_COPA = .385;
function palmera(x, base, alto=360, o={}){
  const w=alto*PALMA_PROP, src=(o.racimo||o.racimos) ? ASSET_URL.palmera : ASSET_URL.palmeraSin;
  return `<image href="${src}" x="${(x-w*PALMA_TRONCO).toFixed(1)}" y="${base-alto}" width="${w.toFixed(1)}" height="${alto}" preserveAspectRatio="none"/>`;
}
function bolsitoSVG(abierto=true, contenido=''){
  return `<svg viewBox="0 0 520 380" width="520" height="380" overflow="visible">
    <path d="M60 120 Q260 90 460 120 L430 350 Q260 380 90 350Z" fill="#8A5E3B" stroke="#4A2E1A" stroke-width="6"/>
    <path d="M90 140 Q260 120 430 140" stroke="#C9A27E" stroke-width="3" fill="none" stroke-dasharray="10 8"/>
    ${contenido}
    ${abierto?`<path d="M60 120 Q260 90 460 120 L470 40 Q260 0 50 40Z" fill="#7A5233" stroke="#4A2E1A" stroke-width="6" opacity=".95"/>`:`<path d="M60 120 Q260 90 460 120 L460 200 Q260 230 60 200Z" fill="#7A5233" stroke="#4A2E1A" stroke-width="6"/><circle cx="260" cy="205" r="14" fill="${P.sol}" stroke="#B88A14" stroke-width="3"/>`}
  </svg>`;
}
function hojaSaberSVG(n, w=150){
  const t = n===1 ? ['Contar para','saber cuántos hay'] : ['Una misma cantidad,','distintas formas'];
  const ic = n===1
    ? `<g transform="translate(48 70)">${[0,1,2].map(i=>`<circle cx="${i*20}" cy="0" r="7" fill="${P.solAgua}" stroke="${P.tierra}" stroke-width="1.6"/>`).join('')}<text x="62" y="8" font-size="22" font-weight="700" fill="${P.lagunaP}" font-family="Andika Edu">1 2 3</text></g>`
    : `<g transform="translate(38 54)"><rect x="0" y="0" width="34" height="34" rx="7" fill="#fff" stroke="${P.adobe}" stroke-width="2"/>${[[9,9],[25,9],[9,17],[25,17],[9,25],[25,25]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="3" fill="${P.tinta}"/>`).join('')}<text x="50" y="30" font-size="34" font-weight="700" fill="${P.lagunaP}" font-family="Andika Edu">6</text></g>`;
  return `<svg viewBox="0 0 200 120" width="${w}" height="${w*.6}" overflow="visible">
    <path d="M10 60 Q20 6 100 6 Q186 6 192 60 Q186 114 100 114 Q20 114 10 60Z" fill="#E9F0D8" stroke="${P.camalote}" stroke-width="4"/>
    <path d="M18 60 H186" stroke="${P.brote}" stroke-width="2"/>
    <text x="100" y="30" font-size="12.5" font-weight="700" text-anchor="middle" fill="${P.verdeTxt||'#3E6B2E'}" font-family="Andika Edu">${t[0]}</text>
    <text x="100" y="47" font-size="12.5" font-weight="700" text-anchor="middle" fill="#3E6B2E" font-family="Andika Edu">${t[1]}</text>${ic}</svg>`;
}
const IC = {
  huella:`<svg viewBox="-12 -13 24 24"><ellipse cx="0" cy="4" rx="6.3" ry="5.3"/><circle cx="-6.5" cy="-4.5" r="2.7"/><circle cx="-2.2" cy="-8.6" r="2.7"/><circle cx="2.4" cy="-8.6" r="2.7"/><circle cx="6.6" cy="-4.5" r="2.7"/></svg>`,
  parlante:`<svg viewBox="0 0 26 24"><path d="M2 8h5l7-6v20l-7-6H2z"/><path d="M18 7q3 5 0 10M21 4q6 8 0 16" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`,
  mapa:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z"/><path d="M9 2v17M15 5v17"/></svg>`,
  casa:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v11h14V10"/><path d="M10 21v-6h4v6"/></svg>`,
  play:`<svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z"/></svg>`,
  flecha:`<svg viewBox="0 0 24 24"><path d="M4 10.5h11.5l-4.5-4.5 2-2 8 8-8 8-2-2 4.5-4.5H4z"/></svg>`,
  ok:`<svg viewBox="0 0 24 24"><path d="M9 16.2l-4.2-4.2-2 2L9 20.2 22 7.2l-2-2z"/></svg>`,
  canasta:`<svg viewBox="0 0 24 24"><path d="M2 9h20l-2.5 12h-15z"/><path d="M7 9l4-6M17 9l-4-6" stroke="currentColor" stroke-width="2" fill="none"/></svg>`,
  buscar:`<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="3"/><path d="M15 15l6 6" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>`,
  quitar:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M7 12h10" stroke="#A3262A" stroke-width="3" stroke-linecap="round"/></svg>`,
  enviar:`<svg viewBox="0 0 24 24"><path d="M2 21l21-9L2 3v7l15 2-15 2z"/></svg>`,
  ayuda:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M9 9.5a3 3 0 1 1 4 2.8c-.8.4-1 1-1 1.7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17.3" r="1.5" fill="currentColor"/></svg>`,
  musica:`<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="6.5" cy="18" r="3" fill="currentColor"/><circle cx="17.5" cy="16" r="3" fill="currentColor"/></svg>`,
  volver:`<svg viewBox="0 0 24 24"><path d="M20 10.5H8.5L13 6l-2-2-8 8 8 8 2-2-4.5-4.5H20z"/></svg>`,
  hoja:`<svg viewBox="0 0 24 24"><path d="M4 20C4 10 10 4 21 3c0 11-6 17-17 17z"/><path d="M4 20L14 10" stroke="#F5EEDC" stroke-width="2"/></svg>`,
  libro:`<svg viewBox="0 0 24 24"><path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v15c-3-1-6-1-9 1-3-2-6-2-9-1z" fill="#F5EEDC" stroke="#2F5D50" stroke-width="2"/><path d="M12 6v15" stroke="#2F5D50" stroke-width="2"/></svg>`
};
const ASSET_B64 = {};
const ASSET_URL = Object.fromEntries(Object.entries(ASSET_B64).map(([k,b])=>{ try{ const bin=(()=>{ throw 0; })(), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); return [k, URL.createObjectURL(new Blob([u],{type:'image/webp'}))]; }catch(e){ return [k,''+b]; } }));
const RET_BANDA = '.franja,.yabiru';
function retAplicar(el){
  if(el._lx===undefined && el._ly===undefined) return; retEncuadre();
  let x=el._lx!==undefined?el._lx:0, y=el._ly!==undefined?el._ly:0, forzar=false;
  if(VISTA.ret){ const r=mapV(el,x,y); [x,y]=r; forzar=!!r[2]; }
  else if(el.matches(RET_BANDA)) el.style.scale='';
  if(el._lx!==undefined) el.style.left=x+'px';
  if(el._ly!==undefined || forzar){ el.style.top=y+'px'; if(el._ly===undefined) el._topV=true; }
  else if(el._topV){ el.style.top=''; el._topV=false; }
  el._mL=el.style.left; el._mT=el.style.top;
}
function retPieza(el){
  if(!el || el.nodeType!==1 || el.parentNode!==escena() || el._fijoV) return;   // _fijoV: la pantalla ya lo ubica parada
  const L=el.style.left, T=el.style.top; let cambio=false;
  if(/px$/.test(L) && L!==el._mL){ el._lx=parseFloat(L); cambio=true; }
  if(/px$/.test(T) && T!==el._mT){ el._ly=parseFloat(T); cambio=true; }
  if(cambio) retAplicar(el);
}
function retFondo(){ escena().querySelectorAll(':scope>svg.fondo').forEach(retFondo1); }
function retMutaciones(muts){
  for(const m of muts){
    if(m.type==='childList'){ m.addedNodes.forEach(n=>{ if(n.nodeType!==1) return; if(n.matches('svg.fondo')) retFondo1(n); else if(n.parentNode===escena()) retPieza(n); }); }
    else retPieza(m.target);
  }
}
function reacomodarVista(){
  const e=escena(); e.classList.add('sin-trans');
  retProcesar(); retFondo();
  [...e.children].forEach(el=>{ if(el._lx!==undefined || el._ly!==undefined) retAplicar(el); });
  if(typeof S!=='undefined' && S.alGirar) S.alGirar();
  requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.remove('sin-trans')));
}
const Pausa = { on:false, colas:[],
  esperar(){ return this.on ? new Promise(r=>this.colas.push(r)) : Promise.resolve(); },
  soltar(){ const c=this.colas; this.colas=[]; c.forEach(r=>r()); }
};
const esperar = ms => new Promise(r=>setTimeout(r, ms/VEL)).then(()=>Pausa.esperar());
const QUIEN = {
  narrador:{nombre:'Narrador', clave:'narrador'},
  kapi:{nombre:'Kapi', clave:'kapi'},
  tata:{nombre:'Tatarendy', clave:'guacamayo'},
  yrupe:{nombre:'Yrupe', clave:'garza'},
  mbyja:{nombre:'Mbyja', clave:'yarara'},
  nasaindy:{nombre:'Ñasaindy', clave:'yabiru'},
  yvytu:{nombre:'Yvytu', clave:'caraya'},
  yvy:{nombre:'Yvy', clave:'tortuga'}
};
const Voz = {
  on: !PRUEBA, hablando:false, pend:null, ultima:null, audio:null, carpeta:true, asignadas:{}, gen:0, run:0, reiniciar:null, guardia:null, reanudar:null, cola:Promise.resolve(), n:0, pendientes:[],
  esNatural: v => /natural|online|neural|premium|enhanced|mejorad/i.test(v.name),
  puntaje(v, rol){
    const n=v.name.toLowerCase(), l=(v.lang||'').toLowerCase().replace('_','-');
    if(!l.startsWith('es')) return -1;
    let s=0;
    if(this.esNatural(v)) s+=60;
    if(l==='es-ar') s+=36; else if(l==='es-py') s+=26; else if(l==='es-uy') s+=22; else if(/es-(419|us|mx|co|cl)/.test(l)) s+=10;
    if(/google/.test(n)) s+=6;
    const masc=/tom[aá]s|mario|jorge|diego|pablo|ra[uú]l|alvaro|gonzalo|lorenzo|mateo|andr[eé]s|male|hombre/.test(n);
    const fem=/elena|tania|valentina|paloma|sabina|helena|laura|m[oó]nica|dalia|paulina|catalina|francisca|female|mujer|google espa/.test(n);
    if(rol==='kapi'){ if(masc) s+=14; if(fem) s-=4; }
    if(rol==='tata'){ if(fem) s+=14; if(masc) s-=4; }
    if(rol==='narrador'){ if(/es-(419|us|mx)/.test(l)) s+=6; if(masc||fem) s-=2; }
    return s;
  },
  elegir(){
    if(!('speechSynthesis' in window)) return;
    const vs=speechSynthesis.getVoices().filter(v=>/^es/i.test(v.lang||'')); if(!vs.length) return;
    const mejor=(rol,evitar=[])=>{ const ord=[...vs].sort((a,b)=>this.puntaje(b,rol)-this.puntaje(a,rol));
      return ord.find(v=>!evitar.includes(v)) || ord[0]; };
    const k=mejor('kapi'), t=mejor('tata',[k]), n=mejor('narrador',[k,t]);
    this.asignadas={kapi:k, tata:t, narrador:n, yrupe:t, mbyja:n, nasaindy:t, yvytu:k, yvy:n};
  },
  detener(){
    this.gen++;
    if('speechSynthesis' in window) speechSynthesis.cancel();
    if(this.audio){ this.audio.onended=this.audio.onerror=null; this.audio.pause(); this.audio=null; }
    if(this.pend){ const p=this.pend; this.pend=null; p(); }
    this.hablando=false;
  }
};
/* COLA DE VOCES (10/12/2026, la regla del 1G-M01: «las voces siempre enteras»). Un toque del chico no corta la voz que
   está sonando: cada frase nueva espera su turno y suena entera. Sólo Voz.detener() corta, y queda para lo mismo que en
   1G-M01: cambiar de pantalla (ir, que antes espera el final de la frase salvo {cortar:true}: pausa → empezar de nuevo
   o salir), volver al mapa, y cuando el chico pide oír otra vez con un botón (VOZ o el parlante de la consigna).
   Para que muchos toques no armen una cola larga:
   - la misma frase (mismo personaje y texto) que ya suena o espera, o que terminó hace menos de 1,5 s, no se vuelve a
     poner en la cola;
   - o.reemplaza='tipo': lo que el chico «lee» tocando (una tarjeta, una opción, una viñeta) reemplaza a la frase del
     mismo tipo que todavía no empezó, que sale de la cola en ese momento (la que ya suena termina entera).
   o.alTurno(): se llama cuando a la frase le toca sonar (para marcar en pantalla qué se está oyendo).
   Devuelve una promesa: true si la frase sonó entera, false si fue reemplazada o se detuvo la voz. */
function enCola(quien, texto, o, cuerpo){
  const clave=quien+'|'+texto, gen=Voz.gen;
  const ya=Voz.pendientes.find(p=>p.clave===clave && p.gen===gen);
  if(ya) return ya.p;
  // la misma frase recién terminada (los toques seguidos sobre la misma tarjeta): no se repite enseguida
  if(Voz.recien && Voz.recien.clave===clave && Voz.recien.gen===gen && Date.now()-Voz.recien.t<1500) return Promise.resolve(false);
  const yo={clave, gen, tipo:o.reemplaza||null, empezo:false, fuera:false};
  let resolver; yo.p=new Promise(r=>resolver=r);
  // sale de la cola (una sola vez): al terminar, o en cuanto la reemplaza otra frase del mismo tipo
  const salir=v=>{ if(yo.fuera) return; yo.fuera=true; Voz.n--; const i=Voz.pendientes.indexOf(yo); if(i>=0) Voz.pendientes.splice(i,1); resolver(v); };
  yo.anular=()=>salir(false);
  if(o.reemplaza) Voz.pendientes.filter(p=>p.tipo===o.reemplaza && !p.empezo).forEach(p=>p.anular());
  const antes=Voz.cola; let soltar; Voz.cola=new Promise(r=>soltar=r); Voz.n++; Voz.pendientes.push(yo);
  (async()=>{
    let dicha=false;
    try{ await antes; if(gen!==Voz.gen || yo.fuera) return; yo.empezo=true; if(o.alTurno){ try{ o.alTurno(); }catch(e){} }
      await cuerpo(gen); dicha=gen===Voz.gen; if(dicha) Voz.recien={clave, gen, t:Date.now()}; }
    finally{ salir(dicha); soltar(); }
  })();
  return yo.p;
}
/** Espera a que no quede ninguna voz sonando ni en la cola (máximo ms). */
async function vozLibre(ms=20000){
  const t0=Date.now();
  while((Voz.hablando || Voz.n>0) && Date.now()-t0<ms) await new Promise(r=>setTimeout(r,80));
}
const tiempoLectura = t => Math.max(900, t.length*42 + 350);
function prosodia(texto){
  let t=normalizarVoz(texto).replace(/['‘’]?\b[sS]{3,}\b['‘’]?(\.\.\.|…|[.!])?/g,' § '); const out=[];
  const umm={t:'Ummmm,', dp:-.06, rv:.62};
  const m=t.match(/^m{2,}[.…,]*\s*/i);
  if(m){ out.push(umm); t=t.slice(m[0].length); }
  t=t.replace(/(…|\.\.\.)\s*$/,'.').replace(/(\S)\s*(…|\.\.\.)\s*(?=\S)/g,'$1, ');
  (t.match(/[¿¡]?[^.!?]+[.!?]*/g)||[t]).map(x=>x.replace(/^[,\s]+/,'').trim()).filter(x=>x && /[\p{L}\d]/u.test(x)).forEach(x=>{
    if(/^m{2,}/i.test(x)){ out.push(umm); x=x.replace(/^m{2,}[.…,]*\s*/i,''); if(!x) return; }
    const preg=/\?/.test(x), excl=/!/.test(x);
    out.push({t:x, dp: preg?.2 : excl?.15 : 0, rv: preg?.95 : excl?1.05 : 1});
  });
  const res=[]; out.forEach(p=>{ if(!p.t.includes('§')){ res.push(p); return; }
    p.t.split('§').forEach((x,i)=>{ if(i) res.push({siseo:true}); x=x.replace(/^[\s,.'’!¡]+|[\s,'’¡]+$/g,''); if(/[\p{L}\d]/u.test(x)) res.push({t:x, dp:p.dp, rv:p.rv}); }); });
  return res.length ? res : [{t:texto, dp:0, rv:1}];
}
const SUB_MAX = 46, SUB_MAX3 = 60;
const prefijo = quien => (quien && quien!=='narrador') ? QUIEN[quien].nombre+': ' : '';
/* cabe2 y cabe cuentan caracteres y deciden los TRAMOS: cada tramo es una grabación, así que no dependen de la pantalla */
const cabe2 = (pref, t) => envolver(pref+t).length<=2;
const cabe = (pref, t) => cabe2(pref,t) || envolver(pref+t, SUB_MAX3).length<=3;
/* Loop de diseño, vuelta 1 (H001, H002, H005): el subtítulo se envuelve al ancho real de la franja, sin saltos fijos, y
   se pagina midiendo: como mucho 3 líneas con el celular parado y en computadora, 2 con el celular acostado, y nunca
   más alto que la franja. Se mide con ADELANTAR a la vista (H003, H006: el botón tiene su lugar reservado), así la
   página entra con el botón y sin él. Sólo cambia en cuántas páginas se muestra un tramo: la voz es la misma. */
/* Item 275: una cuenta («17 + 6») no se parte en dos renglones ni en dos páginas: va en una caja con su puntuación, que baja
   entera al renglón siguiente y sólo se parte por dentro si es más ancha que la franja. El texto no cambia. */
const CUENTA = '[¿¡(«]*\\d+(?: [+−–=×÷-] (?:\\d+|\\?))+[^\\s<]*';
const conCuentas = t => esc(t).replace(new RegExp(CUENTA,'g'), '<span style="display:inline-block">$&</span>');
const subHTML = (quien, pref, t) => pref ? `<b style="color:${quien==='kapi'?'#86532C':'#2F5D50'}">${esc(pref.trim())}</b> ${conCuentas(t)}` : conCuentas(t);
const SubMide = { memo:new Map(),
  tope(){ return innerHeight>innerWidth*1.05 ? 3 : (innerHeight<500 ? 2 : 3); },
  /* líneas que ocupa el texto en la franja, y si entra en su alto; null si la franja no se puede medir */
  lineas(quien, t, chico){
    const s=document.getElementById('sub'); if(!s) return null;
    const k=innerWidth+'x'+innerHeight+'|'+(chico?1:0)+'|'+quien+'|'+t; if(this.memo.has(k)) return this.memo.get(k);
    const ad=(typeof Adelantar!=='undefined') ? Adelantar.montar() : null, pie=s.closest('footer');
    const html0=s.innerHTML, ch0=s.classList.contains('chico'), oc=ad ? ad.hidden : null, mide0=pie && pie.classList.contains('mide');
    let r=null;
    try{
      s.classList.toggle('chico', !!chico); s.innerHTML=subHTML(quien, prefijo(quien), t); if(ad) ad.hidden=false; if(pie) pie.classList.add('mide');
      const cs=getComputedStyle(s), lh=parseFloat(cs.lineHeight) || parseFloat(cs.fontSize)*1.3;
      const alto=s.clientHeight-(parseFloat(cs.paddingTop)||0)-(parseFloat(cs.paddingBottom)||0);
      if(alto>1 && lh>1){ const n=Math.max(1, Math.round(alto/lh)), hp=pie ? pie.clientHeight : 0;
        r={n, entra: !(hp>lh*2) || alto<=hp+2}; }
    } finally{ s.classList.toggle('chico', ch0); s.innerHTML=html0; if(ad) ad.hidden=oc; if(pie && !mide0) pie.classList.remove('mide'); }
    if(r){ if(this.memo.size>600) this.memo.clear(); this.memo.set(k, r); }
    return r;
  },
  /* ¿va con la letra chica? (más de 2 líneas con la normal) */
  chico(quien, t){ const a=this.lineas(quien,t,false); return a ? a.n>2 : envolver(prefijo(quien)+t).length>2; },
  cabe(quien, t){
    const a=this.lineas(quien,t,false); if(!a) return cabe(prefijo(quien), t);
    const tope=this.tope(); if(a.n<=Math.min(2,tope) && a.entra) return true;
    const c=this.lineas(quien,t,true); return !!c && c.n<=tope && c.entra; }
};
function partirFrase(quien, t){
  if(SubMide.cabe(quien,t)) return [t];
  /* primero se corta donde termina una oración; si no entra ninguna, en una coma; si tampoco, entre palabras */
  let mejor=-1;
  for(const re of [/[.!?…](?= )/g, /[,;:](?= )/g]){ if(mejor>=0) break;
    const cortes=[]; t.replace(re,(m,i)=>{ cortes.push(i+1); return m; });
    for(const c of cortes){ if(SubMide.cabe(quien, t.slice(0,c).trim())) mejor=c; } }
  if(mejor<0){ const pal=t.match(new RegExp(CUENTA+'|\\S+','g'))||[]; let a=''; for(const p of pal){ const b=a?a+' '+p:p; if(SubMide.cabe(quien,b)) a=b; else break; } mejor=a.length||t.indexOf(' ')+1||t.length; }
  return [t.slice(0,mejor).trim(), ...partirFrase(quien, t.slice(mejor).trim())].filter(Boolean);
}
const paginado = (quien, x) => SubMide.cabe(quien,x) ? x : {t:x, paginas:partirFrase(quien,x)};
function trozos(quien, texto){
  const pref=prefijo(quien);
  const lista=(typeof TRAMOS!=='undefined') && TRAMOS[QUIEN[quien]?.nombre||'Narrador'];
  if(lista){ const out=[]; let t=texto.trim(), n=0;
    while(t && n++<30){ const x=lista.find(x=>t.startsWith(x)); if(!x) break; out.push(x); t=t.slice(x.length).trim(); }
    if(!t && out.length) return out.map(x=>paginado(quien,x)); }
  const oraciones=texto.split(/(?<=[.!?…])\s+(?=[¿¡'‘A-ZÁÉÍÓÚÑ0-9])/);
  const out=[]; let a='';
  for(const o of oraciones){ if(!a){ a=o; continue; } if(cabe2(pref, a+' '+o)) a+=' '+o; else { out.push(a); a=o; } }
  if(a) out.push(a);
  return out.map(x=>paginado(quien,x));
}
const esc = t => t.replace(/&/g,'&amp;').replace(/</g,'&lt;');
/* el renglón no pasa de unas 46 letras (como antes, con saltos fijos) y las líneas se reparten parejas: no quedan palabras sueltas */
document.head.insertAdjacentHTML('beforeend', '<style id="estilo-sub">html #stage footer #sub{max-width:41ch!important;text-wrap:balance}html #stage footer #sub.chico{max-width:52ch!important}'
  /* celular acostado: el nombre de ADELANTAR va al lado del botón; el subtítulo le deja ese lugar y sigue centrado */
  /* la franja de la portada queda vacía hasta que suena AYUDA o VOZ, como en la entrega de los docentes (la invitación escrita de H018 se quitó: regla de Isaac, 21/12) */
  +'html.acostado #stage footer #sub{line-height:1.16}html.acostado #stage footer:has(.c-adel:not([hidden])),html.acostado #stage footer.mide{padding-inline:calc(var(--min,27px)*6 + 106px)!important}'
  /* item 275: parado, 2.º M1 y M2: SONIDO se corre lo justo para que su rótulo no pise el de PAUSAR */
  +'@media(min-width:400px){html.retrato #stage #controles .c-sonido{left:calc(14px + max(var(--boton)*1.3,84px/var(--s)))}}</style>');
function subtitulo(quien, texto){
  const s=$('#sub');
  if(!texto){ s.innerHTML=''; return; }
  s.classList.toggle('chico', SubMide.chico(quien, texto));
  s.innerHTML=subHTML(quien, prefijo(quien), texto);
}
async function dialogo(turno, lineas){
  /* item 242 (tanda 2): un diálogo es un tramo de relato: mientras dura está ADELANTAR, que saltea las voces que quedan
     (lo que pasa en la escena se sigue viendo) hasta la próxima consigna o el final del tramo (js/adelantar.js) */
  const tramo=Adelantar.abrir();
  try{
    for(const l of lineas){
      if(!vivo(turno)) return false;
      if(typeof l==='function'){ await l(); continue; }
      const [q,t,antes,despues]=l;
      await Pausa.esperar();
      if(antes) await antes();
      if(!vivo(turno)) return false;
      await decir(q,t);
      if(despues) await despues();
      // cuando el narrador pregunta, deja 2 a 3 segundos de silencio para que el chico responda
      if(!Adelantar.saltando) await esperar(l===lineas[lineas.length-1] ? 0 : (q==='narrador' && /\?\s*$/.test(t) ? 1200 : 60));
    }
    return vivo(turno);
  } finally{ Adelantar.cerrar(tramo); }
}
/* 19/12 (item 237): los efectos (acierto, error, toques, aleteos) van aparte de la música: SONIDO apaga solo la música de fondo */
const efectos = { on: !PRUEBA };
function tono(f, dur=.15, tipo='sine', vol=.18, cuando=0, desliza=0){
  if(!efectos.on) return; const a=audio(); if(!a) return; const t=a.currentTime+cuando;
  const o=a.createOscillator(), g=a.createGain(); o.type=tipo; o.frequency.setValueAtTime(f,t);
  if(desliza) o.frequency.exponentialRampToValueAtTime(desliza, t+dur);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+.02); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t+dur+.05);
}
function ruido(dur=.12, vol=.12, cuando=0, frec=900){
  if(!efectos.on) return; const a=audio(); if(!a) return; const t=a.currentTime+cuando;
  const b=a.createBuffer(1, a.sampleRate*dur, a.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length);
  const s=a.createBufferSource(); s.buffer=b; const f=a.createBiquadFilter(); f.type='bandpass'; f.frequency.value=frec; const g=a.createGain(); g.gain.value=vol;
  s.connect(f).connect(g).connect(a.destination); s.start(t);
}
const SFX = {
  pop(){ tono(660,.12,'sine',.2,0,990); },
  despop(){ tono(520,.14,'sine',.14,0,300); },
  fruto(){ tono(784,.1,'triangle',.18); tono(1175,.16,'triangle',.16,.08); },
  vuelve(){ tono(600,.18,'sine',.12,0,380); },
  aleteo(n=7){ for(let i=0;i<n;i++) aleteoUno(i*.23+Math.random()*.03, .75+Math.random()*.25); },
  logro(){ [784,988,1175,1568].forEach((f,i)=>tono(f,.32,'triangle',.16,i*.11)); },
  campanitas(){ [1319,1568,1760,2093,1760,2093].forEach((f,i)=>tono(f,.4,'sine',.12,i*.09)); },
  conteo(){ tono(880,.09,'square',.06); },
  hojas(){ ruido(.25,.12,0,2400); ruido(.2,.08,.15,2000); },
  guardar(){ ruido(.15,.12,0,500); tono(330,.2,'triangle',.12,.12); },
  susurro(){ ruido(.18,.06,0,1800); },
  salida(){ tono(500,.25,'sine',.1,0,250); }
};
const musica = {
  on: !PRUEBA, g:null, iv:null, paso:0, nivel:.2,
  iniciar(){
    const a=audio(); if(!a || this.g) return;
    this.g=a.createGain(); this.g.gain.value=this.on?this.nivel:0; this.g.connect(a.destination);
    const esc=[392,440,523,587,659,784,659,587]; // pentatónica tranquila
    this.iv=setInterval(()=>{
      if(!this.on || Pausa.on) return; const a=AC, t=a.currentTime;
      const f=esc[this.paso%esc.length]*(this.paso%16<8?1:.75); this.paso++;
      const o=a.createOscillator(), g=a.createGain(); o.type='triangle'; o.frequency.value=f/2;
      g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(.5,t+.08); g.gain.exponentialRampToValueAtTime(0.0001,t+1.4);
      o.connect(g).connect(this.g); o.start(t); o.stop(t+1.5);
      if(this.paso%4===0){ const o2=a.createOscillator(), g2=a.createGain(); o2.type='sine'; o2.frequency.value=f/4; g2.gain.setValueAtTime(.0001,t); g2.gain.exponentialRampToValueAtTime(.4,t+.1); g2.gain.exponentialRampToValueAtTime(.0001,t+2.4); o2.connect(g2).connect(this.g); o2.start(t); o2.stop(t+2.5); }
      if(this.paso%11===0){ tonoPajaro(this.g); }
    }, 700);
  },
  bajar(si){ if(this.g&&AC) this.g.gain.setTargetAtTime(this.on?(si?this.nivel*.35:this.nivel):0, AC.currentTime, .3); },
  alternar(){ this.on=!this.on; this.bajar(false); $('#btnSonido').classList.toggle('off',!this.on); $('#btnSonido').setAttribute('aria-pressed',this.on); if(this.on) SFX.pop(); }
};
function aleteoUno(cuando=0, k=1){ // un golpe de ala: soplido grave y suave que sube y se apaga
  if(!efectos.on) return; const a=audio(); if(!a) return; const t=a.currentTime+cuando, dur=.22;
  const b=a.createBuffer(1, Math.floor(a.sampleRate*dur), a.sampleRate), d=b.getChannelData(0);
  let ult=0; for(let i=0;i<d.length;i++){ ult=ult*.86+(Math.random()*2-1)*.14; d[i]=ult*3; }
  const s=a.createBufferSource(); s.buffer=b;
  const f=a.createBiquadFilter(); f.type='lowpass'; f.Q.value=.6;
  f.frequency.setValueAtTime(300,t); f.frequency.linearRampToValueAtTime(1200*k,t+.08); f.frequency.exponentialRampToValueAtTime(280,t+dur);
  const g=a.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.2*k,t+.07); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f).connect(g).connect(a.destination); s.start(t); s.stop(t+dur+.02);
}
const Estado = {
  d:{pantalla:null, hechas:[], a2:{rail:[]}, a4:{col:{}}, a5:null},
  cargar(){ try{ const s=localStorage.getItem(CLAVE); if(s) this.d=Object.assign(this.d, JSON.parse(s)); }catch(e){} return this.d; },
  guardar(){ try{ localStorage.setItem(CLAVE, JSON.stringify(this.d)); }catch(e){} },
  borrar(){ this.d={pantalla:null, hechas:[], a2:{rail:[]}, a4:{col:{}}, a5:null}; try{ localStorage.removeItem(CLAVE); }catch(e){} }
};
function crear(html, x, y, clase='obj', padre=escena()){
  const d=document.createElement('div'); d.className=clase; d.innerHTML=html; if(clase==='pichon') d.style.setProperty('--d',(-Math.random()*2.6).toFixed(2)+'s');
  if(x!=null){ d.style.left=x+'px'; d.style.top=y+'px'; } padre.appendChild(d); return d;
}
const Camara = { t:null,
  enfocar(x){ clearTimeout(this.t); if(VISTA.ret || (typeof S!=='undefined' && S.sinCamara)) return; const e=escena(); e.style.scale='1.04'; e.style.translate=`${Math.max(-26,Math.min(26,(640-x)*.05)).toFixed(1)}px 6px`; },
  soltar(){ clearTimeout(this.t); this.t=setTimeout(()=>{ const e=escena(); e.style.scale='1'; e.style.translate='0px 0px'; },900); },
  quieta(){ clearTimeout(this.t); const e=escena(); e.style.scale='1'; e.style.translate='0px 0px'; }
};
async function consignaSuena(c, texto, quien='narrador'){
  const p=c?.querySelector('.parlante'); escena().classList.add('atenua'); p?.classList.add('suena');
  await decir(quien, texto, {subtitulo:false, consigna:true});   /* item 242: una consigna nunca se saltea */
  escena().classList.remove('atenua'); p?.classList.remove('suena');
}
async function consignaVoz(texto, o={}){
  const c=consigna(texto, true, o.estilo||'', o.quien||'narrador');
  await consignaSuena(c, texto, o.quien||'narrador');
  return c;
}
async function tituloAct(texto){
  $('.titulo-act')?.remove();
  const t=crear(esc(texto), null, null, 'titulo-act');
  await decir('narrador', texto, {subtitulo:false, relato:true});   /* item 242: el título leído se puede adelantar */
  await esperar(500); t.remove();
}
async function presentar(clave, texto, el){
  const ya=Estado.d.presentados||(Estado.d.presentados=[]);
  if(ya.includes(clave)) return;
  ya.push(clave); Estado.guardar();
  el?.classList.add('resalta');
  await decir('narrador', texto, {consigna:true});
  el?.classList.remove('resalta');
}
function pausar(){
  if(Pausa.on){ reanudar(); return; }
  Pausa.on=true; $('#stage').classList.add('pausado'); $('#btnPausa').classList.add('on'); $('#btnPausa').setAttribute('aria-pressed','true');
  if('speechSynthesis' in window && Voz.hablando) speechSynthesis.pause();
  if(Voz.audio) Voz.audio.pause();
  clearTimeout(Voz.guardia); Inact.t.forEach(clearTimeout);
  /* vuelta 2 (común, como 2.º M2 en la vuelta 3): con el celular, los rótulos de la hoja de PAUSA («Empezar de nuevo», «Música»,
     «Ir a la portada») van en un renglón y con aire, sin encimarse; vale para los tres juegos de 2.º */
  if(!document.getElementById('estiloPausaCel')) document.head.insertAdjacentHTML('beforeend', '<style id="estiloPausaCel">html.retrato #stage #menuPausa .fila{column-gap:150px}html.retrato #stage #menuPausa .hojaP{padding-inline:124px}html.acostado #stage #menuPausa .hojaP{padding-inline:118px}html.acostado #stage #menuPausa .fila{gap:150px}html.acostado #stage #menuPausa .fila .b .etq{white-space:nowrap;max-width:none}</style>');
  const m=document.createElement('div'); m.className='velo-pausa'; m.id='menuPausa';
  m.innerHTML=`<div class="hojaP" role="dialog" aria-label="Juego en pausa"><div class="fila"></div></div>`;
  const hoja=m.querySelector('.hojaP'), fila=m.querySelector('.fila');
  const b=(etq,ic,fn,clase='',donde=fila)=>{ const x=document.createElement('button'); x.className='b '+clase; x.setAttribute('aria-label',etq); x.innerHTML=(ICB[ic]||ic)+`<span class="etq" aria-hidden="true">${etq}</span>`;
    x.onclick=e=>{ e.stopPropagation(); audio(); SFX.pop(); fn(x); }; donde.appendChild(x); return x; };
  hoja.prepend(b('Seguir jugando','play',()=>reanudar(),'laguna grande',hoja));
  b('Empezar de nuevo','reiniciar',x=>{   // pide dos toques, como en el prototipo 1
    if(!x.classList.contains('confirma')){ x.classList.add('confirma'); setTimeout(()=>x.classList.remove('confirma'),2500); return; }
    cerrarPausa(); const a=ACT_DE(S.id||''); if(a){ reiniciarActividad(a); ir(PRIMERA[a],{cortar:true}); } else { Estado.borrar(); ir('portada',{cortar:true}); } });
  const mus=b('Música','musica',()=>{ musica.iniciar(); musica.alternar(); mus.classList.toggle('off',!musica.on); }); mus.classList.toggle('off',!musica.on);
  b('Ir a la portada','casa',()=>{ cerrarPausa(); salir(); });   // 19/12 (item 237): antes «Salir», se confundía con «Volver al mapa»
  if(EN_MARCO) b('Volver al mapa','mapa',()=>{ cerrarPausa(); Voz.detener(); avisarSitio('aventuras'); });
  m.addEventListener('click', e=>{ if(e.target===m) reanudar(); });
  $('#stage').appendChild(m);
}
function cerrarPausa(){
  Pausa.on=false; $('#stage').classList.remove('pausado'); $('#btnPausa').classList.remove('on'); $('#btnPausa').setAttribute('aria-pressed','false');
  $('#menuPausa')?.remove();
}
function reanudar(){
  cerrarPausa();
  if('speechSynthesis' in window) speechSynthesis.resume();
  if(Voz.audio) Voz.audio.play().catch(()=>{});
  if(Voz.reanudar) Voz.reanudar();
  Inact.arrancar(); Pausa.soltar();
}
function salir(){ SFX.salida(); const a=ACT_DE(S.id||''); if(a){ Estado.d.pantalla=PRIMERA[a]; reiniciarActividad(a); } ir('portada',{cortar:true}); }
function laguna(){return ''}
function irupe(){return ''}
function florIrupe(){return ''}
function camalote(){return ''}
function pedirAyuda(){ Inact.tocar(); if(S.ayuda) S.ayuda(); else if(S.ayudaTxt) decir('narrador', S.ayudaTxt); else repetir(); }
const PALABRA = w => new RegExp('(?<![\\p{L}])'+w+'(?![\\p{L}])','giu');
function pronunciar(t){ return PRONUNCIA.reduce((a,[r,v])=>a.replace(r,v), t); }
const MANITO = `<svg viewBox="0 0 64 64"><path d="M26 6c3 0 5 2 5 5v17l3-1c2 0 4 1 4 3l3-1c2 0 4 1 4 3l3-1c3 0 5 2 5 5v12c0 8-6 14-14 14h-6c-5 0-9-3-11-7L13 39c-1-3 0-5 3-6 2 0 4 1 5 3l1 2V11c0-3 2-5 4-5z" fill="#FFFBF2" stroke="#6B4E37" stroke-width="3.5" stroke-linejoin="round"/></svg>`;
async function reingreso(o){ if(o.reingreso){ await decir('kapi','¡Seguimos donde estábamos!'); } }
