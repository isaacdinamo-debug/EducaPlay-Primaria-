// Exporta el guion para locutores del módulo 1 (juego 1G-M01) y de la portada, por personaje,
// y la lista de sustitución (herramientas/voces/frases_modulo1_portada.json): cada frase con
// su id, texto y archivo. Para pasar a las grabaciones reales se reemplaza cada archivo por la
// grabación de esa frase, con el mismo nombre (ver herramientas/voces/LEEME.md).
//   node herramientas/voces/exportar_guion.js
const fs=require('fs'), path=require('path');
const raiz=path.resolve(__dirname,'..','..');
const {todos}=require('./frases_modulo1.js');
const NOMBRE={htortuga:'La tortuga (Habitar)',hyabiru:'El yabirú (Habitar)',narrador:'Narrador',kapi:'Kapi',guacamayo:'Tatarendy',garza:'Yrupe',arandu:'Arandu',tortuga:'Yvy',yarara:'Mbyja',caraya:'Yvytu',yabiru:'Ñasaindy'};
const ORDEN=['narrador','kapi','guacamayo','arandu','garza','tortuga','yarara','caraya','yabiru','htortuga','hyabiru'];
const existe=r=>!!r && fs.existsSync(path.join(raiz,r));

// Juego 1G-M01: los tramos que dice el código hoy (los mismos que busca el juego, uno por audio),
// incluidos los que arma al vuelo (conteo, lugares). Las grabaciones de textos viejos no van.
const nuevas=JSON.parse(fs.readFileSync(path.join(raiz,'modulos/recursos-1g-m01/voces/catalogo.json'),'utf8'));
const juego=[]; const vistos=new Set();
for(const t of todos){
  // Si la frase partida en tramos tiene grabación entera, el juego toca esa: se graba la frase entera (una toma).
  const entera=t.texto!==t.frase && nuevas.find(x=>x.personaje===t.personaje&&x.texto===t.frase&&x.src&&fs.existsSync(path.join(raiz,'modulos',x.src)));
  if(entera){ const k=t.personaje+'|'+t.frase; if(vistos.has(k)) continue; vistos.add(k);
    juego.push({ambito:'juego 1G-M01',personaje:t.personaje,texto:t.frase,id:entera.id,archivo:'modulos/'+entera.src,nueva:true,entera:true}); continue; }
  const k=t.personaje+'|'+t.texto; vistos.add(k);
  const n=nuevas.find(x=>x.personaje===t.personaje&&x.texto===t.texto);
  const src=t.src || (n&&n.src);
  juego.push({ambito:'juego 1G-M01',personaje:t.personaje,texto:t.texto,id:path.basename(src||(n?n.id:''),'.mp3')||null,archivo:src?'modulos/'+src:(n?'modulos/recursos-1g-m01/voces/'+n.id+'.mp3':null),nueva:!!n});
}

// Portada y camino de Descubrir a 1.º (js/sonido.js y js/vistas.js): catálogo del sitio.
const cat=JSON.parse(fs.readFileSync(path.join(raiz,'arte/voces/catalogo.json'),'utf8'));
const ZONAS={portada:'portada',inicio:'portada',descubrir:'Descubrir',['descubrir-1']:'Descubrir · 1.º grado'};
const sitio=cat.filter(x=>ZONAS[x.zona]).map(x=>({ambito:ZONAS[x.zona],personaje:x.personaje,texto:x.texto,id:x.id,archivo:x.src||('arte/voces/'+x.id+'.mp3'),nueva:x.status!=='reused'&&x.generado_en==='2026-11-30',locucion:x.texto_locucion||null,reusado_de:x.reusado_de||null}));

// Habitar lo digital (Acompañar): todo lo que dice la sección, con el mismo código del sitio.
const {todas:frasesHab}=require('./frases_habitar.js');
const habitar=frasesHab.map(f=>({ambito:'Habitar lo digital',personaje:f.personaje,texto:f.texto,id:f.id,archivo:f.src||('arte/voces/'+f.id+'.mp3'),nueva:true,locucion:(cat.find(x=>x.id===f.id)||{}).texto_locucion||null}));
const filas=[...sitio,...juego,...habitar].map(f=>({...f,existe:existe(f.archivo)}));
fs.writeFileSync(path.join(__dirname,'frases_modulo1_portada.json'),JSON.stringify(filas,null,1)+'\n');

const md=[];
md.push('# Guion para locutores · Módulo 1 (Tesoros en el Iberá), portada y Habitar lo digital','');
md.push('Español rioplatense. Una línea por audio: el juego reproduce cada tramo por separado (así se cortan los subtítulos), por eso algunas frases aparecen partidas. Grabar cada tramo como toma propia y entregarla con el nombre de la columna **Archivo** (MP3 mono). Para cambiarlas en el sitio, ver `herramientas/voces/LEEME.md`.','');
md.push('Nombres: se escriben como en el demo de los docentes. Tatarendy (guacamayo rojo), Yrupe (garza; la grabación provisoria, reusada del demo, dice «Yrupé», aguda), Arandu, Kapi, Mbyja, Yvytu, Yvy, Ñasaindy. La pronunciación con acento guaraní (agudas: Tatarendý, Yrupé, Arandú) queda para la decisión de grafías pendiente.','');
md.push(`Total: ${filas.length} audios (${sitio.length} de portada y Descubrir, ${juego.length} del juego, ${habitar.length} de Habitar lo digital).`,'');
md.push('En Habitar lo digital, Kapi guía a las personas adultas por las situaciones y juega con los chicos; la tortuga (Disfrutar y cuidarse) y el yabirú (Compartir experiencias) son otros personajes, distintos de Yvy y Ñasaindy. Una frase marcada «sin archivo» todavía suena con la voz del dispositivo.','');
for(const p of ORDEN){
  const fs_=filas.filter(f=>f.personaje===p); if(!fs_.length) continue;
  md.push(`## ${NOMBRE[p]||p} · ${fs_.length} ${fs_.length===1?'audio':'audios'}`,'','| # | Dónde | Texto | Archivo |','|---|---|---|---|');
  fs_.forEach((f,i)=>md.push(`| ${i+1} | ${f.ambito} | ${f.texto.replace(/\|/g,'\\|')} | \`${f.archivo}\`${f.existe?'':' (sin archivo)'} |`));
  md.push('');
}
fs.writeFileSync(path.join(__dirname,'GUION_LOCUTORES.md'),md.join('\n'));
console.log(`${filas.length} audios en el guion; ${filas.filter(f=>!f.existe).length} sin archivo todavía.`);
