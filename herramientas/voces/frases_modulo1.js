// Lista los tramos que dice el juego 1G-M01 (modulos/1G-M01-tesoros-en-el-ibera.html) y cuáles
// no tienen grabación en AUDIOS_VOZ. El juego parte cada frase en tramos de subtítulo y busca
// un audio por tramo ('personaje|tramo'); acá se usan sus mismas funciones para partir.
//   node herramientas/voces/frases_modulo1.js          → resumen y faltantes
//   node herramientas/voces/frases_modulo1.js --json   → todos los tramos, en JSON
const fs=require('fs'), path=require('path'), vm=require('vm');
const raiz=path.resolve(__dirname,'..','..');
const html=fs.readFileSync(path.join(raiz,'modulos/1G-M01-tesoros-en-el-ibera.html'),'utf8');
const js=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
function trozo(nombre){ const i=js.indexOf(nombre); if(i<0) throw new Error('No encuentro '+nombre); let j=js.indexOf('\n',i);
  if(/^function|^const QUIEN/.test(nombre)){ let d=0,k=js.indexOf('{',i); for(;k<js.length;k++){ if(js[k]==='{')d++; else if(js[k]==='}'){ d--; if(!d) break; } } j=k+1; }
  return js.slice(i,j); }
const ctx={}; vm.createContext(ctx);
const _cod=(['const QUIEN','const normalizarVoz','const limpiarTexto','const SUB_MAX','const prefijo','function envolver','const cabe =','function partirFrase','function trozos'].map(trozo).join(';\n')+
  ';\nthis.f={QUIEN,limpiarTexto,trozos};');
if(process.env.VER) console.log(_cod);
vm.runInContext(_cod,ctx);
const {QUIEN,limpiarTexto,trozos}=ctx.f;
const audios={}; for(const m of html.matchAll(/(?:const AUDIOS_VOZ=|Object\.assign\(AUDIOS_VOZ,)(\{.*?\})\)?;/g)) Object.assign(audios,JSON.parse(m[1]));
{ const extra=path.join(raiz,"modulos/recursos-1g-m01/voces/audios.js"); if(fs.existsSync(extra)){ const t=fs.readFileSync(extra,"utf8"); const m=JSON.parse(t.slice(t.indexOf("{"),t.lastIndexOf("}")+1)); for(const [k,v] of Object.entries(m)) if(fs.existsSync(path.join(raiz,"modulos",v))) audios[k]=v; } }
const S=`'((?:[^'\\\\]|\\\\.)*)'`;
const frases=[]; const suma=(q,t,origen)=>{ if(!t||!QUIEN[q]) return; frases.push({q,t:limpiarTexto(t.replace(/\\'/g,"'")),origen}); };
const linea=i=>js.slice(0,i).split('\n').length;
for(const m of js.matchAll(new RegExp(`decir\\('(\\w+)',\\s*${S}`,'g'))) suma(m[1],m[2],'decir:'+linea(m.index));
for(const m of js.matchAll(new RegExp(`decir\\('(\\w+)',[^;]*?\\?\\s*${S}\\s*:\\s*${S}`,'g'))){ suma(m[1],m[2],'decir?:'+linea(m.index)); suma(m[1],m[3],'decir:'+linea(m.index)); }
for(const m of js.matchAll(new RegExp(`\\['(narrador|kapi|tata)',\\s*${S}`,'g'))) suma(m[1],m[2],'dialogo:'+linea(m.index));
for(const m of js.matchAll(new RegExp(`(?:tituloAct|consignaVoz)\\(${S}`,'g'))) suma('narrador',m[1],'consigna:'+linea(m.index));
for(const m of js.matchAll(new RegExp(`consignaVoz\\(${S},\\s*\\{[^}]*quien:'(\\w+)'`,'g'))) suma(m[2],m[1],'consigna:'+linea(m.index));
for(const m of js.matchAll(new RegExp(`presentar\\('\\w+',\\s*${S}`,'g'))) suma('narrador',m[1],'presentar:'+linea(m.index));
for(const m of js.matchAll(new RegExp(`(?:ayudaTxt\\s*=|const CONS\\s*=)\\s*${S}`,'g'))) suma('narrador',m[1],'ayuda:'+linea(m.index));
for(const m of js.matchAll(/const TITULOS\s*=\s*\{([^}]*)\}/g)) for(const t of m[1].matchAll(new RegExp(S,'g'))) suma('narrador',t[1],'titulo:'+linea(m.index));
// Frases que el juego arma al vuelo: el conteo de Kapi (CONTEO) y «¡Parece que vi un fruto …!» (ZONAS_A1).
{ const c=js.match(/const CONTEO = \[([^\]]*)\]/); if(c) for(const t of c[1].matchAll(new RegExp(S,'g'))) if(t[1]) suma('kapi',t[1],'conteo:'+linea(c.index));
  const z=js.match(/const ZONAS_A1 *= *\[([\s\S]*?)\];/); const lug=new Set(); if(z) for(const t of z[1].matchAll(/lugar:'([^']*)'/g)) lug.add(t[1]);
  const tr=js.match(/k==='tr' \? '([^']*)'/); if(tr) suma('kapi',tr[1],'pista:'+linea(tr.index));
  for(const l of lug) suma('kapi','¡Parece que vi un fruto '+l+'!','pista:'+linea(z.index)); }
const vistos=new Map();
for(const f of frases) for(const p of trozos(f.q,f.t)){ const clave=QUIEN[f.q].clave+'|'+p; if(!vistos.has(clave)) vistos.set(clave,{personaje:QUIEN[f.q].clave,texto:p,frase:f.t,origen:f.origen,src:audios[clave]||null}); }
const todos=[...vistos.values()], faltan=todos.filter(x=>!x.src);
if(require.main!==module){} else if(process.argv.includes("--json")) console.log(JSON.stringify(todos,null,1));
else { console.log(`${todos.length} tramos literales; ${todos.length-faltan.length} con audio; ${faltan.length} sin audio.`); faltan.forEach(x=>console.log(`  ${x.personaje} | ${x.texto}   [${x.origen}]`)); }
module.exports={todos,faltan};
