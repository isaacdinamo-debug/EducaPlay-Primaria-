// Inventario reproducible de parlamentos. No genera ni compra audios.
const fs=require('fs'),vm=require('vm'),path=require('path'),crypto=require('crypto');
const root=path.dirname(__dirname);
const context={window:{matchMedia:()=>({matches:false}),addEventListener(){}},navigator:{userAgent:'Chrome'},document:{addEventListener(){}}};
vm.createContext(context);
vm.runInContext(['arte','datos','actividades','sonido'].map(n=>fs.readFileSync(path.join(root,'js',n+'.js'),'utf8')).join('\n')+'\nglobalThis.inventory={MODS,WORLDS,COMPANEROS,PERSONAJES_1,FESTEJOS_VOZ,STN,GUIA_MODULO};',context);
const {MODS,WORLDS,COMPANEROS,PERSONAJES_1,FESTEJOS_VOZ,STN,GUIA_MODULO}=context.inventory;
const lines=new Map();
function add(personaje,texto){
 if(!texto) return;
 texto=texto.normalize('NFC').replace(/\s+/g,' ').trim();
 const key=personaje+'|'+texto;
 lines.set(key,{id:crypto.createHash('sha256').update(key).digest('hex').slice(0,16),personaje,texto});
}
function literals(source){
 // Sólo literales completos presentes en llamadas ctx.say; los mensajes
 // calculados se inventarían abajo desde los datos que los alimentan.
 for(const call of source.matchAll(/ctx\.say\(([^;\n]+)/g)){
  for(const match of call[1].matchAll(/'((?:[^'\\]|\\.)*)'/g)){
   const value=match[1].replace(/\\'/g,"'");
   if(value.length>18 && /[.!?…]$/.test(value) && !/[<>#{}]/.test(value)) yieldText.push(value);
  }
 }
}
let yieldText=[];
for(const m of Object.values(MODS)){
 const actor=GUIA_MODULO[m.buddy];
 for(const st of m.stations){
  yieldText=[];literals(STN[st.type].toString());yieldText.forEach(t=>add(actor,t));
  for(const key of ['intro','hint','ok','ask']) add(actor,st[key]);
  if(st.hint) add(actor,'Una pista: '+st.hint);
  for(const item of st.items||[]){if(item.t){add(actor,item.t);add(actor,item.t+' … ¿Y después?');}}
  for(const pair of st.pairs||[]) add(actor,pair.b);
  if(st.ans!==undefined) add(actor,'¡Eso! Subieron '+st.ans+' pasajeros.');
 }
 add(actor,'¡Aventura completada! Encontraste '+m.reward.name+'.');
 add(actor,m.card.voz);
}
for(const [id,name] of COMPANEROS){
 add(id,'Soy '+name+'. ¡Vamos a explorar juntos!');
 add(id,FESTEJOS_VOZ[id]);
 for(const button of ['Seguir','Terminar']) add(id,'¡Lo lograste! Tocá '+button+' cuando quieras continuar.');
}
for(const actor of ['kapi','ita']){
 add(actor,FESTEJOS_VOZ[actor]);
 for(const button of ['Seguir','Terminar']) add(actor,'¡Lo lograste! Tocá '+button+' cuando quieras continuar.');
}
for(const t of [
 '¡Hola! Soy Kapi. Tocá Comenzar para entrar a Educa Primaria. Podés silenciar la voz cuando quieras.',
 '¿Cómo querés entrar hoy? Si venís a jugar, tocá Descubrir.',
 '¿Quién sos hoy? Elegí un compañero para explorar. Podés cambiarlo después.',
 'Este mundo se está preparando. Podés elegir otro mundo.',
 '¿Quién sos hoy? Tocá un dibujo para elegir a tu compañero.',
 'Elegí tu mundo. Cada grado tiene su propio universo, su mapa y sus personajes.'
]) add('kapi',t);
for(const w of Object.values(WORLDS).filter(w=>w.ready)){
 const actor=w.avatar==='guacamayo'?'guacamayo':'kapi';
 add(actor,w.mission);add(actor,w.mission+' Tocá un lugar del mapa para conocer su aventura.');
 for(const n of w.nodes){
  if(n.soon) add(n.guia||w.avatar,n.title+'. '+n.blurb+' Volvé pronto.');
  else{const m=MODS[n.mod];add(n.guia||w.avatar,m.title+'. '+m.blurb+' Tocá Entrar para jugar.');add(n.guia||w.avatar,m.title+'. '+m.blurb);}
 }
}
// Portada: cada personaje se presenta al tocarlo (mismo texto que js/vistas.js).
for(const [id,name] of [['arandu','Arandu'],['tortuga','Yvy'],['garza','Yrupe'],['kapi','Kapi'],['yarara','Mbyja'],['caraya','Yvytu'],['yabiru','Ñasaindy'],['guacamayo','Tatarendy']])
 add(id,'Soy '+name+'. ¡Vamos a explorar juntos!');
// Pilotos 1G-M02 y 1G-M03: guion de MDDI (mismo texto y personaje que usa speak()).
{
 const ctx2={...context,localStorage:undefined,esc:x=>x,ico:()=>'',kapiPose:()=>'',companeroVivo:()=>''};
 vm.createContext(ctx2);
 vm.runInContext(['mddi_ninos_02','mddi_ninos_03'].map(n=>fs.readFileSync(path.join(root,'js',n+'.js'),'utf8')).join('\n')+'\nglobalThis.pil={M02,M02_VOZ,M03,M03_VOZ};',ctx2);
 const {M02,M02_VOZ,M03,M03_VOZ}=ctx2.pil;
 const lineas=(G,V)=>Object.values(G).forEach(v=>{ if(Array.isArray(v)&&v[0]&&v[0].q) v.forEach(l=>add(V[l.q],l.t)); });
 lineas(M02,M02_VOZ); lineas(M03,M03_VOZ);
 Object.values(M02.a1_pistas).forEach(t=>add('guacamayo',t)); add('narrador',M02.a1_si); add('narrador',M02.a1_no+' '+M02.a1_otra);
 add('guacamayo',M02.a2_ok); add('guacamayo',M02.a2_no);
 Object.values(M02.a3_pistas).forEach(t=>add('yvoty',t)); add('yvoty',M02.a3_ok);
 for(const k of ['B','C']) add('yvoty',M02.a3_pregunta[k]+' '+M02.a3_no);
 M02.a4_tarjetas.forEach(t=>{add('narrador',t);add('guacamayo',M02.a4_elegiste(t));}); add('guacamayo',M02.a4_ok);
 add('kapi',M02.a5_otro); add('kapi',M02.a5_revisar);
 M02.pista.forEach((t,i)=>add(i===1?'arandu':'kapi',t));
 const unaVoz={narr:[M03.a1_consigna,M03.a2_consigna,M03.a3_consigna,M03.a3_acuerdo,M03.a4_consigna,M03.a4_2_consigna,M03.a5_1,M03.a5_2,M03.a5_3_consigna],
  ita:[M03.a1_casi,M03.a1_poquito,M03.a1_espera,M03.a4_patos,M03.a5_1_no,M03.a5_2_ok],
  tata:[M03.a1_grupos,M03.a1_otro,M03.a2_burbujas,M03.a2_no,M03.a3_no,M03.a3_espera,M03.a3_ok,M03.a3_listo,M03.a3_tata,M03.a3_raro,M03.a4_ayuda,M03.a4_no,M03.a4_2_no,M03.a5_1_ok,M03.a5_2_no,M03.a5_3_no],
  kapi:[M03.a1_juntos,M03.a1_contando,M03.signo,M03.a5_2_espera]};
 for(const [q,ts] of Object.entries(unaVoz)) ts.forEach(t=>add(M03_VOZ[q],t));
 Object.values(M03_LEE_DE(ctx2)).forEach(t=>add('guacamayo',t));
}
function M03_LEE_DE(c){ return vm.runInContext('M03_LEE',c); }
const catalogPath=path.join(root,'arte/voces/catalogo.json');
const previous=fs.existsSync(catalogPath)?JSON.parse(fs.readFileSync(catalogPath)):[];
const byKey=new Map(previous.map(x=>[x.id,x]));
const result=[...lines.values()].map(x=>({...byKey.get(x.id),...x,...(/^\$\d+$/.test(x.texto)?{texto_locucion:x.texto.slice(1)+' pesos'}:{})}));
// Las líneas que ya no se inventarían (guion de 1G-M01, textos retirados) se conservan:
// sus audios pueden seguir en uso y su procedencia queda registrada.
const ids=new Set(result.map(x=>x.id));
for(const x of previous) if(!ids.has(x.id)) result.push(x);
fs.writeFileSync(catalogPath,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({parlamentos:result.length,caracteres:result.reduce((n,x)=>n+x.texto.length,0),porPersonaje:result.reduce((n,x)=>(n[x.personaje]=(n[x.personaje]||0)+1,n),{})},null,2));
