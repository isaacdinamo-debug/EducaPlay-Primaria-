// Poses PROVISORIAS del pulido de 2.º M03 (item 207). Quedan a revisar por Isaac antes de pasar al kit.
//   node herramientas/rediseno-2026-12-16/pulido-2g-m03/elenco.js
// · yvy-espaldas: Yvy vista de atrás, con el mismo trazo y los mismos colores de la tortuga del taller (integracion-2/vecinos.js).
// · tata-vuelo: un cuadro (alas arriba) del vuelo de Tatarendy que ya usa el piloto (recursos-1g-m01/img/tata-vuela.webp).
const path=require('path'), {execFileSync}=require('child_process')
const {p,e,g,tinta,nada,exportar,raiz}=require('../integracion-2/taller')
const d=(a,f=nada,w=3.4)=>p(a,f,w)
const par=(x,f)=>f+g(x,0,-1,f,1)
const verde='#8bb95c', caparazon='#567339', placa='#6f9149', luz='#86a85a'
const patas=par(128,d('M27 117L25 176Q6 192 27 193Q60 196 60 185L63 155',verde))
const brazos=par(128,d('M43 93Q22 98 6 133Q-2 153 18 147Q26 144 39 120',verde))
const cola=d('M58 172Q64 190 70 172Z',verde)
const cabeza=d('M12 56Q10 5 63 3Q114 5 116 56Q119 92 65 97Q13 94 12 56Z',verde)+p('M30 30Q46 12 70 12Q50 18 40 34Z','#a3cc72')
// el caparazón tapa el cuello y el cuerpo; placas en panal, más claras en el centro
const placas=d('M64 84L84 96V120L64 132L44 120V96Z',placa,2.6)+d('M64 132L84 144V164L64 174L44 164V144Z',placa,2.6)+
 par(128,d('M44 96L24 104L17 128L44 120M44 120L20 150L44 164M44 144L17 128',nada,2.6)+d('M44 96L50 78M24 104L20 92',nada,2.6))+
 d('M64 84V74M64 174V178',nada,2.6)+p('M52 96Q64 88 76 96Q64 93 52 96',luz)+p('M52 144Q64 137 76 144Q64 141 52 144',luz)
const espaldas=patas+cola+brazos+cabeza+e(64,125,58,53,caparazon,4)+placas
// Los dos van a baja calidad a propósito: la precarga del módulo no puede crecer (3,08 MB).
exportar([['modulos/recursos-2g-m03/img/yvy-espaldas',128,196,espaldas,2,62]]).then(()=>{
 const tmp=path.join(require('os').tmpdir(),'tata-vuelo.png'), sal=path.join(raiz,'modulos/recursos-2g-m03/img/tata-vuelo.webp')
 execFileSync('python3',['-c',`
from PIL import Image
a=Image.open('${path.join(raiz,'modulos/recursos-1g-m01/img/tata-vuela.webp')}').convert('RGBA'); w=a.width//8
a.crop((0,0,w,a.height)).resize((224,220),Image.LANCZOS).save('${tmp}')`])
 execFileSync('cwebp',['-quiet','-m','6','-q','52',tmp,'-o',sal])
 console.log('tata-vuelo.webp',require('fs').statSync(sal).size)
})
