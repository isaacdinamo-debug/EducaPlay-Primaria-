const {g,e,p,nada,exportar}=require('./taller')
const agua='#22bee3', claro='#88e2f0', costa='#395426', verde='#689e49', luz='#acd345'
const tr=(d,c,w=2.5)=>p(d,c,w,costa)
const veces=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const mata=tr('M0 0Q-4-21-19-36Q-7-34 3-18Q4-42-5-54Q10-49 12-19Q14-52 31-62Q19-25 21-12Q32-36 47-33Q34-24 28 0',verde)+p('M5-2L1-19L10-5L11-34L16-8L30-22L22-2',luz)
const totora=veces(3,i=>g(i*24,0,.8+i*.16,tr('M0 0V-78',nada,3)+e(0,-78,5,19,'#c58c32',2.7,costa),1,[ -16,1,18 ][i]))+g(-14,0,1,mata)+g(17,0,1.1,mata)+g(48,0,.73,mata)
const flor=tr('M0 0V-57',nada,3)+veces(5,i=>e(4*(i%2?1:-1),-28-7*i,6,9,'#d9bbff',1.8,'#624379',i%2?36:-36))+e(0,-59,2.7,3.3,'#ffbe47')
const camalote=e(0,3,86,5,claro)+e(-7,6,56,3,'#118eb9')+e(14,13,29,2,'#119cc6')+
 g(-26,0,.74,flor)+g(7,0,1,flor)+g(36,0,.63,flor)+veces(9,i=>g((i-4)*13,0,1,e(0,-10,12,13,i%2?verde:luz,2.8,costa)+tr('M0-12V0',nada,1.9),.75+(i%3)*.17,(i-4)*12))+veces(5,i=>e((i-2)*23,0,14,6,luz,2.4,costa))
const copa=(color,tono,contorno)=>p('M-89 5Q-124 2-106-19Q-113-39-93-40Q-95-66-64-62Q-58-91-34-80Q-20-107 2-89Q29-103 38-77Q70-83 72-58Q95-65 97-39Q119-31 106-17Q119 10 83 4Q70 19 50 8Q21 28-4 11Q-25 27-48 9Q-72 24-89 5Z',color,3,contorno)+p('M-100-13Q-84-2-73-24Q-54-15-37-35Q-49-7-17-10Q-2 1 11-21Q43-3 54-26Q74-10 87-32Q110-24 96-5Q86 4 64-1L9 10L-68 4Z',tono)
const lapacho=copa('#ffb1c0','#e47c96','#713f4b')+
 p('M-21 102Q-7 75-12 44Q-18 9-57-2L-84-16Q-69-16-56-11L-62-35L-45-8L-13 6L-25-39L-4-8L17-37L5-4Q33 0 53-31L47-11L77-21Q68-10 37 0Q-4 16 8 84L23 102Z','#94563d',3,'#542e22')+
 veces(8,i=>g([-82,-46,-18,24,49,82,5,-68][i],[-33,-55,-74,-55,-40,-25,-40,-19][i],1,veces(5,k=>g(0,0,1,e(0,-5,3.5,5.6,'#ef7898'),1,k*72))+e(0,0,3,'#fff0a4')))
const palma=tr('M-10 0L-6-140H4L11 0Z','#a56c3f',3)+veces(6,i=>tr('M-8 '+(-i*17-10)+'l14 -4',nada,2))+veces(7,i=>g(0,-137,.92,tr('M0 0C7-49 60-85 87-30L64-39L73-22L46-34L48-22L34-33Q15-28 0 0',i%2?'#589955':'#8abc53',3),.84,i*48))+e(-9,-119,8,13,'#ee9b2a',2,costa)+e(7,-116,8,15,'#ee9b2a',2,costa)
const casita=p('M-69 0V-67H66V0Z','#fff1cf',3,'#62442d')+p('M-84-63L-55-107H51L85-63Q73-50 62-61Q50-47 39-61Q22-48 12-60Q0-46-13-61Q-29-46-39-61Q-50-49-62-60Q-74-51-84-63Z','#ffc96c',3,'#62442d')+p('M-18 0V-40H17V0M-47-78L-42-90M36-93L42-78M-31-86L-33-79','#886146',3,'#62442d')
const nube=p('M0 0Q0-12 17-10Q28-34 49-18Q72-23 75-11Q94-13 94 0Z','#8bdfeb')
function horizonte(w,h){
 let v=w<700, y=Math.round(h*.61),k=v?.58:Math.min(.86,h/375)
 return p(`M0 0H${w}V${h}H0Z`,agua)+p(`M0 0H${w}V${y}H0Z`,'#fcf7e9')+
 g(w*.27,y*.23,k,nube)+g(w*.62,y*.49,k*.7,nube)+
 veces(14,i=>g(w*i/13,y,.60*k,copa('#86b582','#78ac76','#699e6c'),(.18+Math.cos(i*.96)*.13)*k))+
 veces(2,i=>g(w*i,y,i?-k:k,veces(4,j=>g(j*90,-8,1,copa(j%2?'#6caa52':'#509657','#428045',costa),.73-j*.13))+
 (i?g(115,-104,1,lapacho):g(62,0,.84,casita)+g(173,0,1,palma))+
 tr('M-1-7Q207-20 414 5Q255 11-1 38','#b0d860')+g(250,14,.6,totora)+g(198,17,.43,mata)+g(70,25,.5,mata)+e(253,18,67,2,claro),k))+
 veces(19,i=>e((i*189+8)%w,y+36+(i*47)%(h-y-43),10+(i*7)%35,1.8,i%3?claro:'#1cadce'))+
 g(10,h-16,k,totora)+g(w-61*k,h-27,k,totora)+g(w*.18,h-18,k*.96,camalote)+g(w*.73,h-35,k*1.12,camalote)+g(w*.37,y+31,k*.53,camalote)
}
const charco=p('M-112 0Q-131-7-61-11Q-54-24 9-20Q26-11 73-11Q131-10 99-1Q77 4 55 4Q43 15-8 13Q-44 13-49 7Q-108 10-112 0Z','#74ad58')+p('M-108 0Q-108-7-46-7Q-10-22 15-12Q26-7 83-7Q112-2 41 4Q25 12-54 4Q-98 5-108 0',agua)+e(-37,0,28,2,claro)+e(16,4,18,1.6,claro)
function pasto(w,h,alto){
 let v=w<=600,k=v?.58:1,y=Math.round((alto?53:45)*k)
 return p(`M0 0H${w}V${h}H0Z`,agua)+
 g(0,y,w/1366,tr('M-8 28Q78-2 187 6Q356-14 501 11Q604 4 775 16Q919-8 1095 7Q1260 12 1374 1V960H-8Z','#aad575',3),k)+
 g(0,y+17*k,w/1366,p('M0 54Q172 13 272 34T599 43Q755 46 896 26T1366 20V960H0Z','#b9db80'),k)+
 veces(v?7:16,i=>g((w-6)*i/(v?6:15),y+k*(19+6*Math.sin(i*3.9)),k*(.41+(i%4)*.1),i%5===0?g(0,0,.72,totora):mata))+
 veces(Math.ceil(h*w/6000),i=>g((i*251+i*i*37+53)%w,y+35+(i*53+Math.round(Math.sin(i*13)*18+20))%(h-y-31),k*(.4+i%4*.18),e(0,0,26,4,'#a2d071')+p('M-10 0L-17-10L-3-4L-1-16L3-5L16-10L9 0','#89bd5e')+e(27,3,7,2,'#92c164')))+
 g(0,h*.8,k,charco)+g(w,h*.56,k,charco)+g(w-30*k,h-5,k,totora)+g(-13*k,h+1,k,mata)+
 (alto?g(w*.86,h-.4*y,k*.88,charco)+g(-6,h*.48,k,mata)+g(w-15,h*.4,k,mata):'')
}
const isla=tr('M12 66Q2 55 56 48Q109 37 216 43Q309 47 283 72L251 78Q232 91 206 83L182 90L136 84Q92 96 66 82Q30 84 12 66Z','#73532a',3)+tr('M7 64Q-2 50 62 43Q152 32 257 44Q315 52 287 67Q261 74 212 74Q189 82 149 75Q100 82 74 74Q8 72 7 64Z','#b0d244',3)+g(33,59,.89,mata)+g(226,59,.8,mata)+g(164,75,.26,mata)+g(74,74,.27,mata)
let lista=[['arte/kit/apoyos/embalsado',300,91,isla,1.5]]
for(let [id,w,h,hp] of [['h',1366,303,200],['v',580,394,430],['p',1012,249,148]]){
 let dir='arte/kit/escenario/'+id+'-'
 lista.push([dir+'estero',w,h,horizonte(w,h),1,82],[dir+'pastizal',w,hp,pasto(w,hp,false),1,83],
 [dir+'agua',w,190,p('M0 0H'+w+'V190H0Z',agua)+veces(17,i=>e((i*311+51)%w,9+(i*53)%170,10+(i*7)%38,1.8,i%3?'#55d1ea':'#1bb2d6')),1,80],
 [dir+'cielo',w,120,p('M0 0H'+w+'V120H0Z','#fcf7e9'),1,84])
}
for(let [id,w,h] of [['h',1366,520],['v',390,560]])lista.push(['arte/kit/escenario/'+id+'-tablero',w,h,pasto(w,h,true),1,85])
exportar(lista)
