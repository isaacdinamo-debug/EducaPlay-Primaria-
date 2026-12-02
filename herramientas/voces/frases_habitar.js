// Lista todo lo que se dice en Habitar lo digital (guía de la sección, saludo de cada tema,
// las situaciones paso a paso y los tres juegos por todos sus caminos), con el mismo código
// que usa el sitio: se cargan los scripts con un DOM mínimo y se anota cada llamada a speak().
//   node herramientas/voces/frases_habitar.js           → resumen y frases sin audio
//   node herramientas/voces/frases_habitar.js --json    → todas las frases, en JSON
//   node herramientas/voces/frases_habitar.js --catalogo → suma al catálogo del sitio las que falten
const fs=require('fs'), path=require('path'), vm=require('vm'), crypto=require('crypto');
const raiz=path.resolve(__dirname,'..','..');
const el=()=>({classList:{add(){},remove(){},toggle(){},contains(){return false}},dataset:{},style:{},setAttribute(){},appendChild(){},focus(){},addEventListener(){},insertAdjacentHTML(){},remove(){},scrollIntoView(){},innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[]});
const caja={};
const ctx={console,window:{matchMedia:()=>({matches:false}),addEventListener(){},scrollTo(){}},navigator:{userAgent:'Chrome'},
  document:{querySelector:s=>(s==='#hab-st'||s==='#hab-juego')?(caja[s]||(caja[s]=el())):el(),querySelectorAll:()=>[],addEventListener(){},createElement:el,body:el(),title:''},
  location:{hash:'',replace(){}},localStorage:{getItem:()=>null,setItem(){}},requestAnimationFrame(){},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){}};
vm.createContext(ctx);
let src=['arte','datos','actividades','sonido','vistas','habjuegos'].map(f=>fs.readFileSync(path.join(raiz,'js',f+'.js'),'utf8')).join('\n').replace(/'use strict';/g,'');
src+=`
const __dichos=[];
speak=(t,o)=>{ if(t) __dichos.push([o&&o.personaje,t]); };
hablaPor=()=>{};
// Guía de la sección y saludo de cada tema
orientarVoz(['acompanar','habitar']);
for(const k of Object.keys(HABITAR)) speak(habSaludo(k),{personaje:habVozId(k)});
// Situaciones: cada paso, cada respuesta y cada escalón
for(const s of Object.keys(HABITAR)) habItems(s).filter(o=>o.tipo==='esc').forEach(o=>{
  habIniciar(s,o.id,true); const e=habEsc(), n=habPasosDe(e).length;
  for(let p=1;p<n;p++){ HAB.paso=p; habPintar(true); }
  e.opc.forEach(x=>speak(x.r1,{personaje:habVozId(s)}));
  if(e.idea&&e.idea.pasos) e.idea.pasos.forEach(x=>speak(x,{personaje:habVozId(s)}));
});
// Juegos: todos los caminos
const jugar=(j,acc)=>{ hjIniciar(j,true); acc.forEach(a=>{ while(hjOcupado()) hjSiguiente(true); hjAccion(a); }); while(hjOcupado()) hjSiguiente(true); };
jugar('escalera',['1','1','2','3','4','5']);
jugar('senal',['campana','solo','solo','solo','campana','solo']);
for(const c of Object.keys(HJ_CARAS)) for(const t of HJ_TRUCOS) jugar('truco',[c,t.id,'listo']);
this.__dichos=__dichos;`;
vm.runInContext(src,ctx);
const norm=t=>t.normalize('NFC').replace(/\s+/g,' ').trim();
const vistos=new Map();
for(const [q,t] of ctx.__dichos){ const texto=norm(t), k=q+'|'+texto; if(!vistos.has(k)) vistos.set(k,{personaje:q,texto,id:crypto.createHash('sha256').update(k).digest('hex').slice(0,16)}); }
const todas=[...vistos.values()];
const ta=fs.readFileSync(path.join(raiz,'arte/voces/audios.js'),'utf8'); const audios=JSON.parse(ta.slice(ta.indexOf('{'),ta.lastIndexOf('}')+1));
for(const f of todas){ const src=audios[f.personaje+'|'+f.texto]; f.src=src&&fs.existsSync(path.join(raiz,src))?src:null; }
// Voz de cada personaje (arte/voces/reparto.json): Kapi y Tatarendy, clon de la voz del juego; la tortuga y el yabirú, elenco Higgsfield.
const VOZ={kapi:'kapi-juego',guacamayo:'guacamayo-juego',htortuga:'tortuga',hyabiru:'yabiru'};
if(process.argv.includes('--catalogo')){
  const p=path.join(raiz,'arte/voces/catalogo.json'), cat=JSON.parse(fs.readFileSync(p,'utf8')), ids=new Set(cat.map(x=>x.id)); let n=0;
  for(const f of todas) if(!ids.has(f.id)){ cat.push({id:f.id,personaje:f.personaje,texto:f.texto,zona:'habitar',voz:VOZ[f.personaje]}); n++; }
  else { const x=cat.find(x=>x.id===f.id); if(!x.zona) x.zona='habitar'; }
  fs.writeFileSync(p,JSON.stringify(cat,null,2)+'\n'); console.log(n+' frases nuevas en el catálogo.');
}
if(require.main!==module){}
else if(process.argv.includes('--json')) console.log(JSON.stringify(todas,null,1));
else { const f=todas.filter(x=>!x.src); console.log(`${todas.length} frases en Habitar; ${todas.length-f.length} con audio; ${f.length} sin audio.`); const c={}; todas.forEach(x=>c[x.personaje]=(c[x.personaje]||0)+1); console.log(c); f.forEach(x=>console.log('  '+x.personaje+' | '+x.texto)); }
module.exports={todas};
