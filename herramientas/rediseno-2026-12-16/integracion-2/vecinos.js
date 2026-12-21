const {p,e,g,ojo,tinta,nada,blanco,exportar}=require('./taller')
const d=(a,f=nada,w=3.4)=>p(a,f,w)
const par=(x,f)=>f+g(x,0,-1,f,1)
const crema='#ffedba',dorado='#ffbf4b',verde='#8bb95c'
const ojos=par(128,ojo(42,52,.78)+p('M28 33Q36 20 48 30Q36 27 28 33',tinta))
const extremidades=color=>par(128,d('M27 117L25 176Q6 192 27 193Q60 196 60 185L63 155',color)+p('M24 192Q24 183 30 181L27 193M34 192Q34 184 40 182L37 193',tinta))
const arandu=g(115,112,1,d('M-8 24C8 58 25 35 17 20Q14 11 9 19Q10 37-2 23',dorado)+e(13,23,6,5,tinta)+e(8,37,4,5,tinta))+
 extremidades(dorado)+e(64,123,43,45,dorado,3.4)+e(64,134,26,35,crema)+
 par(128,d('M33 94Q17 99 7 140C4 158 22 158 26 148L35 114',dorado)+e(20,123,4,5,tinta)+e(14,137,3,3,tinta)+e(40,158,4,4,tinta)+
 e(22,22,18,18,dorado,3.5)+e(23,23,11,11,'#97562d'))+
 d('M12 49C12 22 37 9 65 9Q115 9 118 54Q122 98 65 98Q6 98 12 49Z',dorado)+
 par(128,e(44,56,18,21,crema)+e(23,53,4,4,tinta)+e(26,66,3,3,tinta)+e(45,19,5,4,tinta)+e(56,28,3,4,tinta))+
 e(64,20,4,5,tinta)+e(64,76,35,19,crema)+ojos+
 p('M54 67Q64 63 74 67Q64 83 54 67',tinta)+d('M64 73V79Q54 86 49 77M64 79Q73 86 79 77',nada,2.4)
const tortuga=e(64,125,58,53,'#567339',4)+par(128,d('M23 95L27 117L9 134M28 117L41 121'))+
 extremidades(verde)+e(64,131,39,44,'#f4dc8d',3.4)+d('M33 112Q63 124 95 112M29 137Q61 146 99 137M39 159Q66 166 89 159',nada,2)+
 par(128,d('M43 93Q22 98 6 133Q-2 153 18 147Q26 144 39 120',verde))+
 d('M12 56Q10 5 63 3Q114 5 116 56Q119 92 65 97Q13 94 12 56Z',verde)+ojos+
 p('M49 72Q65 83 79 72Q66 90 49 72',tinta)
const cafe='#b98354',arena='#edc993'
const rombo=p('M-13 0L0-10L13 0L0 10Z','#704127')
const vibora=e(86,121,81,31,cafe,4)+e(86,105,65,26,arena,3.6)+e(86,98,65,23,cafe,3.6)+
 g(34,129,.85,rombo)+g(86,136,1,rombo)+g(135,129,.85,rombo)+g(41,100,.75,rombo)+g(121,102,.75,rombo)+
 d('M58 103C51 84 70 74 62 50L106 47Q88 82 107 103',cafe)+p('M61 102Q59 77 67 64H86Q78 85 86 106Z',arena)+g(93,82,.5,rombo)+
 d('M34 44Q35 4 83 3Q128 4 129 45Q124 75 82 74Q37 74 34 44Z',cafe)+
 e(82,54,39,18,'#f8dca9')+g(26,-9,.88,ojos)+e(77,51,2,2,tinta)+e(88,51,2,2,tinta)+p('M65 56Q80 64 100 56Q82 72 65 56',tinta)
function ave(y){
 const pluma=y?'#302b2b':blanco
 return par(126,d('M52 133L49 190L36 193M49 190L58 193',nada,5))+
 d('M40 104L48 46Q24 41 30 18Q35-1 58 4Q84 8 73 32Q64 49 66 71L82 88Z',pluma)+
 (y?d('M44 60Q59 67 68 54L72 70L42 84Z','#d02a2a',2.5):d('M61 5Q79 1 91 12L77 11L85 23L72 20',blanco,2.4))+
 d('M42 69Q62 76 72 66C109 91 81 108 105 131L91 127Q97 139 84 136Q79 152 71 142Q63 158 54 143Q21 142 31 99L42 69',blanco)+
 d('M70 90Q63 121 98 130M42 76Q22 86 20 121Q23 130 30 120L40 97',blanco)+
 d(y?'M37 26L3 67Q23 59 50 37Z':'M37 22L3 46L49 36Z',y?'#433934':'#ffaf32',3)+
 ojo(52,23,.58,-2,0)+p('M40 11Q49 4 59 12Q48 8 40 11',tinta)
}
// Otros juegos piden los mismos dibujos a otro tamaño (rearmado-2g-m01/elenco.js).
module.exports={ave,tortuga,vibora,arandu}
if(require.main===module) exportar(Object.entries({garza:[110,196,ave(false)],tortuga:[128,196,tortuga],arandu:[140,196,arandu],yabiru:[110,196,ave(true)],yarara:[172,155,vibora]}).map(([id,dibujo])=>['modulos/recursos-1g-m01/img/vecino-'+id,...dibujo,1.1,84]))
