const {p,e,g,nada,exportar}=require('./taller')
const oscuro='#4d2919',madera='#b96f3f',luz='#da9256',sombra='#8c4729'
const rama=(d,f=madera,w=5)=>p(d,f,w,oscuro)
const hoja=g(0,0,1,rama('M0 0Q3-28 42-26Q34 8 0 0Z','#93b830',3.6)+p('M0 0L30-18L8-2Z','#4b6f1a'))
const brote=rama('M-3 0Q3-31 23-44L26-39L7 0',madera,3)+g(19,-39,1,hoja)+g(15,-32,-1,hoja,1,35)
function arbol(v){
 // Línea de apoyo y=110. El lado izquierdo y las raíces se extienden fuera del escenario.
 const fin=v?650:350, x=v?90:129
 return g(-40,fin,1,e(92,-3,112,8,'#648539'))+
 rama(`M-26 3C38 17 40 64 84 88Q109 112 200 110C317 107 432 128 559 108Q604 101 623 86Q634 87 626 98Q601 121 551 130Q538 133 566 143L594 155Q604 166 584 165L502 141Q289 130 167 155C${x} 169 ${x-28} ${fin-53} ${x+5} ${fin-18}L${x+32} ${fin-7}Q${x+34} ${fin+2} ${x-14} ${fin-5}L${x-47} ${fin-13}Q${x-58} ${fin+7} -10 ${fin-2}Z`)+
 p(`M-4 22C41 42 52 96 118 108Q141 113 189 114Q88 132 39 80L-3 52Z`,luz)+
 p(`M-2 84C72 165 -6 ${fin-89} 55 ${fin-17}L-6 ${fin-2}Z`,sombra)+
 p(`M${x-52} 205Q${x-32} 122 186 142Q296 123 481 131L175 151Q${x-32} 153 ${x-28} ${fin-101}Z`,sombra)+
 p(`M32 162Q72 235 52 ${fin-77}Q50 210 32 162M138 132Q220 115 279 127Q212 123 138 132M440 120Q528 117 592 108Q539 121 440 120M68 ${fin-68}Q75 ${fin-16} ${x+8} ${fin-10}Q70 ${fin-4} 68 ${fin-68}`,oscuro)+
 e(72,154,12,20,sombra,3,oscuro,17)+e(72,156,4,9,luz,0,oscuro,17)+
 g(575,155,.62,brote,.62,79)+g(50,65,.66,brote,.66,-6)+
 // El fuste entra en cuadro por la izquierda. La corteza se abre hacia el nido.
 p('M-4 54 Q46 121 121 116 Q47 126 -4 67Z',oscuro)+
 p('M-4 76 Q28 103 32 133 Q18 105 -4 96Z',madera)+
 p('M-5 124 Q25 166 19 204 Q10 153 -5 146Z',luz)+
 g(19,32,.87,hoja,.87,32)+g(35,39,.59,hoja,.59,-25)+g(4,38,.87,hoja,.87,71)+
 p(`M-2 ${fin-18}Q19 ${fin-27} 43 ${fin-47}Q38 ${fin-29} 15 ${fin-13}Z`,oscuro)+
 g(8,fin-8,.82,hoja,.82,-44)+g(21,fin,1,hoja)+g(x-11,fin-3,.93,hoja)+g(x-11,fin-3,.83,hoja,.83,-41)
}
const lista=[false,true].map(v=>['arte/kit/apoyos/arbol-'+(v?'v':'h'),654,v?660:360,arbol(v),1,83])
exportar(lista)
