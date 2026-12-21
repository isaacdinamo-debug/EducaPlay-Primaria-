// Carga todo el JS con un DOM mínimo simulado, renderiza cada vista y
// comprueba que no haya errores, emojis ni imágenes que no existan.
//   node herramientas/probar_vistas.js
const fs=require('fs'), path=require('path');
const raiz=path.dirname(__dirname);
const el=()=>({classList:{add(){},remove(){},toggle(){},contains(){return false}},dataset:{},style:{},setAttribute(){},appendChild(){},focus(){},addEventListener(){},insertAdjacentHTML(){},remove(){},scrollIntoView(){},innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[]});
global.window={matchMedia:q=>({matches:q.includes('min-width: 900px')}),addEventListener(){},scrollTo(){}};
global.document={querySelector:()=>el(),querySelectorAll:()=>[],addEventListener(){},createElement:el,body:el(),title:''};
global.location={hash:'',replace(h){location.redirigido=h;}};global.localStorage={getItem:()=>null,setItem(){}};global.requestAnimationFrame=()=>{};
// 16/12 (item 203): los js de módulos (js/modulo-*.js) y las fichas de los módulos abiertos (js/modulos-abiertos.js) se toman solos
const ABIERTOS_JS=(fs.readFileSync(path.join(raiz,'js','modulos-abiertos.js'),'utf8').match(/MODULOS_ABIERTOS = \[([^\]]*)\]/)||['',''])[1].match(/\dg-\d\d/g)||[];
let src=['arte','datos','habitar-datos',...fs.readdirSync(path.join(raiz,'js')).filter(f=>/^modulo-\dg-m\d\d\.js$/.test(f)).sort().map(f=>f.slice(0,-3)),'modulos-abiertos','mddi',...ABIERTOS_JS.map(id=>'mddi-fichas/'+id),'voz-comun','sonido','vistas','habjuegos','guia_docentes_1g01','app'].filter(f=>fs.existsSync(path.join(raiz,'js',f+'.js'))).map(f=>fs.readFileSync(path.join(raiz,'js',f+'.js'),'utf8')).join('\n').replace(/'use strict';/g,'');
src+=`
state.me='garza';
const vistas={intro:()=>vIntro(),inicio:()=>vInicio(),equipo:()=>vEquipo(),elegir:()=>vElegir(),explorar:()=>vExplorar(),w1:()=>vWorld(1),w2:()=>vWorld(2),w3:()=>vWorld(3),
 hub:()=>vProyectarHub(),guias:()=>vGuias({}),guias1:()=>vGuias({g:'1'}),guias1mat:()=>vGuias({g:'1',a:'mat'}),guias2len:()=>vGuias({g:'2',a:'len'}),guias3:()=>vGuias({g:'3'}),
 buscar:()=>vSearch({q:'conteo',g:'1',a:'mat'}),buscar0:()=>vSearch({q:'zzzz'}),buscarVacio:()=>vSearch({}),
 ...Object.fromEntries(modulosAbiertos().flatMap(m=>[['guia-'+m.id,()=>vGuiaMddi(m.id,{g:String(m.grade)})],['mddi-familia-'+m.id,()=>vMddiFamily(m.id)]])),
 sinp:()=>vSinPantallasList({}),rec:()=>vRecursosAula({g:'1'}),cuad:()=>vCuadernoList({a:'len'}),qps:()=>vQuePasaSi(),verbosP:()=>vVerbos('proyectar'),verboP:()=>vVerbos('proyectar','comparar'),verbosA:()=>vVerbos('acompanar'),verboA:()=>vVerbos('acompanar','contar'),verboX:()=>vVerbos('proyectar','observar'),
 acomp:()=>vAcomp(),conocer:()=>vConocer(),cerca:()=>vEstarCerca(),habitar:()=>vHabitar(),
 ...Object.fromEntries(Object.keys(HABITAR).map(k=>['hab-'+k,()=>vHabitar(k)])),
 ...Object.fromEntries(Object.keys(FAQ).map(k=>['faq-'+k,()=>vPreguntas(k)]))};
globalThis.__r={mal:0,html:''};
const emo=/[\\u{1F300}-\\u{1FAFF}\\u2600-\\u27BF\\u2B50]/u;
for(const [k,f] of Object.entries(vistas)){ try{ const h=f(); if(!h||/undefined|\\[object|NaN/.test(h)){__r.mal++;console.log('RARO',k);} else { if(emo.test(h)) console.log('emoji en',k,h.match(emo)[0]); __r.html+=h; } }catch(e){__r.mal++;console.log('ERROR',k,e.message);} }
__r.n=Object.keys(vistas).length;
// Habitar lo digital: cada tema en los dos ciclos, cada situación paso a paso
// y los tres juegos de punta a punta, con un DOM que recuerda #hab-st y #hab-juego.
{
 const caja={}; const q0=document.querySelector;
 document.querySelector=s=>(s==='#hab-st'||s==='#hab-juego')?(caja[s]||(caja[s]=el())):q0(s);
 const mira=(k,h)=>{ __r.hab=(__r.hab||0)+1; if(!h||/undefined|\\[object|NaN/.test(h)){__r.mal++;console.log("RARO",k);} else __r.html+=h; };
 const tomar=s=>{ const h=caja[s]?caja[s].innerHTML:''; caja[s]=el(); return h; };
 try{
  // Cada tema (lista o tarjeta única) y cada propuesta jugable en foco.
  for(const s of Object.keys(HABITAR)){ Object.assign(HABUI,{sub:s,item:null}); const h=habRoot(); mira('hab-'+s,h);
   if(/En proceso|Etapa siguiente|hab-ia|WhatsApp/.test(h)){__r.mal++;console.log('HABITAR MUESTRA LO EN PROCESO',s);}
   habItems(s).forEach((o,i)=>{ HABUI.item=i; const f=habRoot(); mira('hab-'+s+'-item'+i,f); if(!/hab-barra/.test(f)){__r.mal++;console.log('SIN FOCO',s,i);} }); }
  HABUI.item=null;
  if(habItems('autonomia').length!==7){__r.mal++;console.log('Autonomía debería tener 4 situaciones y 3 juegos');}
  if(habVozId('autonomia')!=='kapi'){__r.mal++;console.log('El guía de Autonomía tiene que ser Kapi');}
  for(const s of Object.keys(HABITAR)) for(const e of HABITAR[s].escenas) for(const o of e.opc) if(!o.r1 || (o.r1+' '+o.r2).length<(o.r||'').length-2){__r.mal++;console.log('RESPUESTA MAL PARTIDA',s,e.id);}
  for(const s of ['autonomia']) for(const e of HABITAR[s].escenas){
   habIniciar(s,e.id); const n=habPasosDe(e).length;
   for(let p=0;p<n;p++){ HAB.paso=p; if(p===1){ HAB.sel=0; HAB.vistas=[0]; } if(e.idea&&e.idea.pasos) HAB.hechos=0; habPintar(false); mira('hab-'+s+'-'+e.id+'-'+p,tomar('#hab-st')); }
  }
  const jugar=(j,acciones)=>{ hjIniciar(j); mira('hj-'+j+'-0',tomar('#hab-juego')); acciones.forEach((a,n)=>{ while(hjOcupado()) hjSiguiente(false); hjAccion(a); mira('hj-'+j+'-'+(n+1),tomar('#hab-juego')); }); while(hjOcupado()) hjSiguiente(false); mira('hj-'+j+'-fin',tomar('#hab-juego')); if(HJ.fase!=='fin'){__r.mal++;console.log('NO TERMINA',j);} };
  jugar('escalera',['1','2','3','4','5']);
  jugar('senal',['solo','solo','solo','campana','solo']);
  for(const cara of Object.keys(HJ_CARAS)) for(const tr of HJ_TRUCOS) jugar('truco',[cara,tr.id,'listo']);
  // Kapi nunca dice que está triste, enojado o molesto (la carita es del chico o la chica).
  { const dichos=[]; const sp=speak; speak=(t,o)=>dichos.push([o&&o.personaje,t]); hjSiguiente=(f=>function(){ const l=HJ.cola[0]; if(l) dichos.push(l); return f.apply(this,arguments); })(hjSiguiente);
    for(const cara of Object.keys(HJ_CARAS)) jugar('truco',[cara,'yabiru','listo']); jugar('escalera',['1','2','3','4','5']); speak=sp;
    const mal=dichos.filter(([q,t])=>q==='kapi'&&/triste|enoj|molest/i.test(t)); if(mal.length){__r.mal++;console.log('KAPI TRISTE O ENOJADO',mal);} if(!dichos.length){__r.mal++;console.log('No se registraron dichos de Kapi');} }
 }catch(e){__r.mal++;console.log('ERROR habitar',e.message);}
 document.querySelector=q0;
}
// Devolución v2: ingreso, Cuaderno, Proyectar con MDDI, verbos, Estar cerca y vuelta.
const falla=(m)=>{__r.mal++;console.log('ERROR:',m);};
const ini=vInicio();
if(!(ini.indexOf('door proyectar')<ini.indexOf('door descubrir') && ini.indexOf('door descubrir')<ini.indexOf('door acompanar'))) falla('Descubrir no está al centro del ingreso');
if(/Un mismo territorio/.test(ini)) falla('sigue el texto introductorio del ingreso');
if(/data-act="cuaderno"|Cuaderno<\\/span>/.test(vExplorar()+vElegir()+vWorld(1))) falla('Descubrir todavía ofrece Cuaderno');
if(/cuaderno de campo|para tu cuaderno/i.test(vElegir()+sonidoInicio())) falla('quedan menciones al cuaderno de campo');
if((vIntro().match(/data-act="presentar"/g)||[]).length!==8) falla('los personajes de la portada no son interactivos');
const areasMddi=new Set(MDDI_MODULES.map(mddiArea));
const g1=vGuias({});
for(const k of Object.keys(AREAS)) if(!areasMddi.has(k) && g1.includes('>'+AREAS[k]+'<')) falla('Guías ofrece un área que MDDI no aborda: '+AREAS[k]);
if(/Módulos diseñados en MDDI|proyectar\\/mddi/.test(vProyectarHub()+g1)) falla('sigue el apartado independiente de MDDI');
for(const m of modulosAbiertos()){ const h=vGuiaMddi(m.id,{}); const n=(h.match(/class="act-card/g)||[]).length; if(n!==5) falla('la guía '+m.id+' no muestra cinco actividades'); }
// Módulo 1 (1G-M01): la versión de los docentes en los tres universos.
{
  const d=MODS.tesoros, gd=vGuiaMddi('1g-01',{g:'1',a:'mat',tab:'actividades'});
  if((gd.match(/role="tab"/g)||[]).length!==7) falla('la guía de los docentes no tiene siete solapas');
  if(!/Elegí cómo empezar/.test(gd) || !/Juego «Los frutos de Tatarendy»/.test(gd) || !/El bolsito de Kapi/.test(gd)) falla('la guía 1G-M01 no trae las orientaciones de los docentes');
  if(!/id="tab-actividades"[^>]*aria-selected="true"|aria-selected="true"[^>]*data-tab="actividades"/.test(gd)) falla('la guía no abre la solapa pedida');
  if(!gd.includes('href="#/proyectar/guias?g=1&a=mat"')) falla('la guía de los docentes no vuelve a Guías docentes con sus filtros');
  if(!gd.includes('href="#/proyectar/actividad/1g-01/3?g=1&a=mat"')) falla('la guía no abre la actividad 3 en el visor');
  if(!gd.includes('materiales/tarjetas-tesoros-en-el-ibera.pdf')) falla('la guía no ofrece las tarjetas para imprimir');
  const vis=vVisor('1g-01','3',{g:'1'});
  if(!vis.includes('src="modulos/1G-M01-tesoros-en-el-ibera.html?p=P3-01"')) falla('el visor no abre la actividad 3 del juego');
  if(!vVisor('1g-01','',{}).includes('src="modulos/1G-M01-tesoros-en-el-ibera.html"')) falla('el visor no abre el módulo completo');
  { const sinJuego=MDDI_MODULES.find(m=>!docentesDe(m.id)); if(sinJuego && vVisor(sinJuego.id,'1',{})!==null) falla('el visor abre módulos sin juego de los docentes'); }
  // 9/12: los módulos nuevos de los docentes (1G-M02, 2G-M01, 2G-M02) tienen guía, visor y Estar cerca propios
  for(const [mid,html,g] of modulosAbiertos().filter(m=>m.id!=='1g-01').map(m=>[m.id,(docentesDe(m.id)||{}).html,String(m.grade)])){
    const dm=docentesDe(mid); if(!dm){ falla('falta el módulo de los docentes '+mid); continue; }
    if(!(vVisor(mid,'2',{g})||'').includes('src="'+html+'?p='+dm.stations[1].p+'"')) falla('el visor de '+mid+' no abre la actividad 2');
    if(!vGuiaMddi(mid,{g}).includes(dm.title)) falla('la guía de '+mid+' no es la de los docentes');
    if(!vMddiFamily(mid).includes(dm.card.consigna)) falla('Estar cerca '+mid+' no es la de los docentes');
    if(!vModuloHTML(+g,dm,1).includes(html+'?p='+dm.stations[0].p+'&marco=descubrir"')) falla('Descubrir no abre el juego '+mid);
    if(dm.imprimibles && !fs.existsSync(path.join(raiz,dm.imprimibles.pdf))) falla('falta el PDF de '+mid); }
  state.volverA=null;
  const jd=vModuloHTML(1,d,5);
  if(!jd.includes('?p=P5-01&marco=descubrir"') || !/data-act="share"/.test(jd) || /data-act="cuaderno"/.test(jd)) falla('Descubrir no abre el juego de los docentes');
  const ec=vMddiFamily('1g-01');
  if(!ec.includes(d.card.consigna) || /En la ronda de inicio/.test(ec)) falla('Estar cerca 1G-M01 no es la de los docentes o muestra el bloque del equipo');
  if(!vEstarCerca().includes(d.card.idea)) falla('Estar cerca no lista la idea de los docentes');
  const vb=vVerbos('proyectar','contar');
  if(!vb.includes(d.apr[1].hace)) falla('el verbo contar no trae la explicación de los docentes');
  const vm=vVerbos('acompanar','',{ver:'modulo'});
  if(!/class="panel modulo-verbos"/.test(vm) || /Referencia curricular/.test(vm)) falla('Aprendizajes por módulo falla o muestra la referencia curricular a las familias');
  if(!/data-filtro="verbos"/.test(vVerbos('proyectar'))) falla('Aprendizajes en acción sin buscador');
  if(!vSearch({q:'banda numérica'}).includes('Tesoros en el Iberá')) falla('el buscador no encuentra la guía de los docentes');
  if(!vSinPantallasList({g:'1'}).includes('Juego de mesa o cartas')) falla('Sin pantallas no muestra la propuesta de los docentes');
  // el avance del juego (localStorage del módulo) marca la aventura como jugada
  const ls=global.localStorage.getItem; state.done={};
  global.localStorage.getItem=k=>k===d.claveEstado?JSON.stringify({hechas:[1,2,3,4,5]}):null;
  sincronizarModulosHTML(); global.localStorage.getItem=ls;
  if(!state.done['mddi-1g-01'] || !/Ya lo jugó/.test(vMddiFamily('1g-01'))) falla('el avance del juego de los docentes no llega a Descubrir y a Estar cerca');
  state.done={};
  // Mundo de 1.º: el mapa de los docentes; 2 y 3 abren los pilotos, 4 y 5 en proceso.
  const w1=WORLDS[1], mapa=vWorld(1);
  if(w1.nodes.length!==5 || (mapa.match(/class="paso /g)||[]).length!==5) falla('el mapa de 1.º no tiene los cinco lugares de los docentes');
  if(w1.mission!=='Kapi perdió su mapa. Ayudalo a encontrar el camino a casa: en cada aventura un amigo del estero le da un pedacito.' || !mapa.includes(w1.mission)) falla('el mapa de 1.º no trae la misión de los docentes');
  const est=w1.nodes.map(n=>nodeStatus(w1,n));
  // cambios 2/12 (1): sólo Tesoros en el Iberá se abre; los otros cuatro lugares dicen «En proceso»
  // 9/12: se abren los lugares de los módulos de la lista única (js/modulos-abiertos.js); los demás dicen «En proceso»
  const abiertoN = n => !!(n.mddi && moduloAbierto(n.mddi));
  if(est[0]!=='actual' || w1.nodes.some((n,i)=>(est[i]==='pronto')===abiertoN(n))) falla('estados del mapa de 1.º: '+est.join(','));
  if(w1.nodes.some(n=>!!nodoInfo(n).href!==abiertoN(n) || (abiertoN(n) && nodoInfo(n).href!=='#/descubrir/1/mddi/'+n.mddi))) falla('el mapa de 1.º abre algo que no está en la lista de módulos abiertos');
  if((mapa.match(/En proceso/g)||[]).length<w1.nodes.filter(n=>!abiertoN(n)).length) falla('los lugares cerrados no dicen «En proceso»');
  { const w2=WORLDS[2];
    if(gradoAbierto(2)){ const m2=vWorld(2); if(w2.name!=='Kapi y el mensaje del viento' || w2.nodes.some(n=>!!nodoInfo(n).href!==abiertoN(n)) || !m2.includes('>El ibapoy<')) falla('el mapa de 2.º no es el de los docentes (El tronco y El ibapoy)'); }
    else if(!/en-proceso/.test(vExplorar())) falla('2.º grado sin módulos abiertos no dice «En proceso» en «Elegí tu grado»'); }
  if(!openPop.toString().includes('frase del desafío') || openPop.toString().includes("location.hash=m.href")) falla('tocar el módulo 1 no muestra la frase del desafío');
  if(!['Tesoros en el Iberá','Una pista, una aventura','La laguna','La comunidad','Los senderos'].every(z=>mapa.includes('>'+z+'<'))) falla('el mapa no usa los lugares de los docentes');
  state.done={'mddi-1g-01':true};
  if(nodeStatus(w1,w1.nodes[0])!=='hecho' || w1.nodes.some(n=>!abiertoN(n) && nodeStatus(w1,n)!=='pronto')) falla('el mapa no refleja el avance de las aventuras');
  state.done={};
  if(!ZONAS.descubrir.reglas.some(([,v])=>v.toString().includes('{html:vWorld(g)'))) falla('#/descubrir/1 no muestra el mapa');   // C-09: router en tabla
}
const verbosMddi=new Set(modulosAbiertos().flatMap(m=>verbosDe(m).map(v=>v.verb)).filter(Boolean));
for(const m of vVerbos('proyectar').matchAll(/aprendizajes\\/([^"]+)"/g)) if(![...verbosMddi].some(v=>norm(v)===decodeURIComponent(m[1]))) falla('verbo ajeno a MDDI: '+m[1]);
if(verbosMddi.size<3) falla('el mapa de verbos del módulo abierto llegó incompleto');
const cerca=vEstarCerca();
if(/Ideas de los módulos MDDI|acompanar\\/tarjeta/.test(cerca) || (cerca.match(/acompanar\\/mddi\\//g)||[]).length!==MODULOS_ABIERTOS.length || !/En proceso/.test(cerca)) falla('Estar cerca no quedó con los módulos abiertos y lo demás en proceso');
// cambios 2/12 (12): Guías docentes y Aprendizajes en acción, sólo el módulo 1
{ const g=vGuias({}), v=vVerbos('proyectar')+vVerbos('proyectar',null,{ver:'modulo'});
  if((g.match(/mddi-guia-card/g)||[]).length!==MODULOS_ABIERTOS.length || !modulosAbiertos().every(m=>g.includes(docentesDe(m.id)?docentesDe(m.id).title:m.title)) || !/En proceso/.test(g) || !g.includes('Probar el módulo')) falla('Guías docentes no quedó con los módulos abiertos');
  { const cerrados=MDDI_MODULES.filter(m=>!moduloAbierto(m.id)).map(m=>m.title); if(cerrados.some(t=>(g+v+vEstarCerca()).includes(t))) falla('Proyectar o Estar cerca muestran un módulo cerrado'); }
  if(new RegExp(['2G-L03',...MDDI_MODULES.filter(m=>!moduloAbierto(m.id)).map(m=>m.code)].join('|')).test(g+v) || MDDI_MODULES.some(m=>!moduloAbierto(m.id) && (g+v).includes(m.title))) falla('Proyectar todavía muestra módulos en proceso');
  const appFijo=el(), qs0=document.querySelector; document.querySelector=s=>s==='#app'?appFijo:qs0(s);
  for(const h of ['#/descubrir/3',...MDDI_MODULES.map(m=>m.id).filter(id=>!moduloAbierto(id)).flatMap(id=>['#/descubrir/'+id[0]+'/mddi/'+id,'#/proyectar/guias/'+id,'#/proyectar/actividad/'+id+'/1','#/acompanar/mddi/'+id])]){ appFijo.innerHTML=''; location.hash=h; route(); if(!/En proceso/.test(appFijo.innerHTML||'')) falla('la ruta '+h+' no muestra «En proceso»'); }
  document.querySelector=qs0; }
const bus=vSearch({q:'conteo',g:'1',a:'mat'});
if(!bus.includes('href="#/proyectar/guias?g=1&a=mat"')) falla('la búsqueda no vuelve a Guías docentes con sus filtros');
if(!searchForm('x',{g:'1',a:'mat'}).includes('name="a" value="mat"')) falla('el buscador pierde los filtros');
// Rutas viejas: redirigen sin romper enlaces.
for(const [desde,hacia] of [['#/proyectar/mddi','#/proyectar/guias'],['#/proyectar/mddi?g=2','#/proyectar/guias?g=2'],['#/proyectar/mddi/2g-03','#/proyectar/guias/2g-03'],['#/proyectar/modulo/frutos','#/proyectar/guias'],['#/proyectar/sin-pantallas/frutos','#/proyectar/sin-pantallas'],['#/proyectar/guias/zz','#/proyectar/guias'],['#/proyectar/modulo/tesoros?tab=materiales','#/proyectar/guias/1g-01?tab=materiales'],['#/proyectar/actividad/tesoros/3','#/proyectar/actividad/1g-01/3'],['#/acompanar/tarjeta/tesoros','#/acompanar/mddi/1g-01'],['#/descubrir/1/modulo/tesoros','#/descubrir/1/mddi/1g-01'],['#/acompanar/tarjeta/frutos','#/acompanar/estar-cerca'],['#/acompanar/mddi/zz','#/acompanar/estar-cerca'],['#/acompanar/habitar/autonomia/ha1','#/acompanar/habitar/autonomia'],['#/acompanar/habitar/disfrute/hd2','#/acompanar/habitar/disfrute'],['#/acompanar/habitar/nada','#/acompanar/habitar']]){
  location.redirigido=null; location.hash=desde; route();
  if(location.redirigido!==hacia) falla('la ruta '+desde+' fue a '+location.redirigido+' y no a '+hacia);
}
// Una actividad abierta desde la guía vuelve a la guía.
location.hash='#/descubrir/1/mddi/1g-01?act=3&desde='+encodeURIComponent('#/proyectar/guias/1g-01?g=1'); route();
if(state.volverA!=='#/proyectar/guias/1g-01?g=1' || !vModuloHTML(1,MODS.tesoros,3).includes('href="#/proyectar/guias/1g-01?g=1"')) falla('la actividad abierta desde la guía no vuelve a ella');
location.hash='#/descubrir/1/mddi/1g-01?desde='+encodeURIComponent('https://otro.sitio'); route();
if(state.volverA) falla('se aceptó una vuelta externa');
state.volverA=null;
window.matchMedia=()=>({matches:false});
const introMovil=vIntro();
if(/<video/.test(introMovil)){__r.mal++;console.log('ERROR, la bienvenida móvil carga videos');}
__r.html+=introMovil;
function sonidoInicio(){ return orientarVoz.toString(); }
// lo que dibujan las actividades y las ventanas
__r.html+=FRUIT+['pichon','pasajero','lancha'].map(objeto).join('')+Object.values(MODS).filter(m=>!m.enProceso).map(m=>hallazgo(m.reward.icon)+glifo(m.icon)).join('')+COMPANEROS.map(c=>companero(c[0])).join('')
 +Object.values(MODS).flatMap(m=>m.stations).flatMap(st=>[...(st.items||[]).map(i=>dib(i.em)),...(st.bins||[]).map(b=>dib(b.em)),...(st.pairs||[]).map(p=>dib(p.a)),st.media?dib(st.media):'']).join('')
 +['reposo','saluda','senala','celebra','piensa','anima'].map(p=>kapiPose(p)).join('')
 +['volver','mapa','casa','voz','seguir','jugar','cerrar'].map(b=>boton(b)).join('')
 +COMPANEROS_VIVOS.flatMap(n=>['reposo','saluda','festeja'].map(g=>companeroVivo(n,g))).join('');
__r.emoDatos=(JSON.stringify(MODS).match(new RegExp(emo.source,'gu'))||[]);
// Los pilotos archivados se verifican en archivo/herramientas/probar_vistas_legacy.js.

`;
eval(src);
const r=globalThis.__r;
const css=['estilos.css','habitar.css'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
const rutas=new Set([...r.html.matchAll(/(?:src|href|poster|srcset)="((?:arte|kapi|materiales|modulos)\/[^"?]+)[^"]*"/g),...r.html.matchAll(/url\(((?:arte|kapi)\/[^)]+)\)/g)].map(m=>m[1]));
for(const m of css.matchAll(/url\(((?:arte|kapi|fuentes)\/[^)]+)\)/g)) rutas.add(m[1]);
const faltan=[...rutas].filter(p=>!fs.existsSync(path.join(raiz,p)));
console.log(r.n+' vistas, '+r.mal+' con problemas');
console.log(rutas.size+' archivos referenciados, faltan '+faltan.length, faltan);
console.log('emojis en los datos de módulos: '+r.emoDatos.length, r.emoDatos.join(''));
console.log('Habitar: '+r.hab+' pantallas y pasos dibujados (rutas viejas de Habitar: dentro de «Rutas viejas»).');
if(r.mal||faltan.length) process.exitCode=1;
