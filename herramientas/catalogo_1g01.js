// Suma al catálogo de voces (arte/voces/catalogo.json) todas las líneas del guion de 1G-M01.
// Las voces son de referencia: se reemplazan por la grabación con voces regionales
// sustituyendo cada MP3 por el mismo nombre (ver arte/voces/guion-1g01.csv).
//   node herramientas/catalogo_1g01.js && python3 herramientas/generar_voces.py
const fs=require('fs'), path=require('path'), crypto=require('crypto'), vm=require('vm');
const raiz=path.dirname(__dirname), dir=path.join(raiz,'arte/voces');
const ctx={window:{matchMedia:()=>({matches:false})},document:{},esc:s=>s,ico:()=>'',localStorage:{getItem:()=>null}};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(raiz,'js/juego_1g01.js'),'utf8')+';this.J1G=J1G;this.J1_VOZ=J1_VOZ;',ctx);
const locucion=t=>t.replace(/\b6\b/g,'seis').replace(/\b7\b/g,'siete');
const catalogo=JSON.parse(fs.readFileSync(path.join(dir,'catalogo.json'),'utf8'));
const claves=new Set(catalogo.map(x=>x.personaje+'|'+x.texto));
const filas=[['clave','personaje','archivo','texto']];
let nuevos=0;
for(const [clave,l] of Object.entries(ctx.J1G)){
  const personaje=ctx.J1_VOZ[l.q], texto=l.t.normalize('NFC').replace(/\s+/g,' ').trim();
  const id=crypto.createHash('sha1').update(personaje+'|'+texto).digest('hex').slice(0,16);
  if(!claves.has(personaje+'|'+texto)){
    const item={id,personaje,texto,modulo:'1g-01',clave};
    if(locucion(texto)!==texto) item.texto_locucion=locucion(texto);
    catalogo.push(item); claves.add(personaje+'|'+texto); nuevos++;
  }
  const item=catalogo.find(x=>x.personaje===personaje&&x.texto===texto);
  filas.push([clave,personaje,`arte/voces/${item.id}.mp3`,'"'+texto.replace(/"/g,'""')+'"']);
}
fs.writeFileSync(path.join(dir,'catalogo.json'),JSON.stringify(catalogo,null,2)+'\n');
fs.writeFileSync(path.join(dir,'guion-1g01.csv'),filas.map(f=>f.join(',')).join('\n')+'\n');
console.log(`${Object.keys(ctx.J1G).length} líneas del guion; ${nuevos} nuevas en el catálogo.`);
