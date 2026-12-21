// Se mantienen los rostros originales de Isaac y se trazan las piezas de unión por separado.
// Leer desde la revisión de referencia evita encadenar compresiones WebP.
const {g,p,e,nada,exportar,raiz}=require('./taller')
const {execFileSync}=require('child_process')
const carpeta='arte/kit/personajes/', lista=[]
const color='#3e2314',b=(d,f=nada,w=5)=>p(d,f,w,color)
function original(nombre,w,h,corte){
 const webp=execFileSync('git',['show','ec8da51:'+carpeta+nombre+'.webp'],{cwd:raiz})
 return `<defs><clipPath id="${nombre}"><path d="${corte}"/></clipPath></defs><image width="${w}" height="${h}" clip-path="url(#${nombre})" href="data:image/webp;base64,${webp.toString('base64')}"/>`
}
const pieza=(n,w,h,svg,s=1)=>lista.push([carpeta+n,w,h,svg,s,91])
const rana=original('rana',287,341,'M0 0H287V249L238 279L178 288L161 303L111 281L41 273L0 231Z')
const verd='#82a239'
const pata=b('M25 243Q35 271 68 283C13 286 16 314 41 309Q40 326 64 314Q64 335 106 302',verd)+
 p('M41 311Q42 300 56 298Q45 305 45 312M62 316Q64 304 78 302Q67 309 66 316',color)+
 b('M102 207Q74 263 107 303Q107 331 129 321Q153 334 152 315Q179 314 141 292Q120 269 131 208',verd)+
 p('M131 323Q128 313 119 310Q124 317 125 323M154 316Q150 306 138 303L150 318',color)
pieza('rana',287,329,rana+p('M38 241H125L134 276L94 299L43 274M226 242L250 249L230 282L207 300L194 266',verd)+
 b('M254 245Q248 266 218 282C272 286 266 318 232 304Q236 323 211 315Q204 332 172 307',verd)+
 b('M211 210Q232 248 213 290Q246 310 220 311Q215 327 197 315Q169 328 172 304L185 288Q201 254 198 208',verd)+
 p('M196 318L202 302L201 318M221 315L213 301L216 315',color)+pata)
pieza('pata',364,247,original('pata',371,300,'M0 0H371V201L329 229L310 247H73L61 205L0 192Z')+
 b('M67 210Q63 230 75 249','#f2cf9f')+b('M337 210Q326 239 309 248','#915532'))
const pato=original('patito',291,256,'M0 0H291V165L240 175L218 214H78L61 179H0Z')+
 b('M62 175Q55 197 77 215','#ffda83')+b('M244 172Q241 196 219 216','#ffc744')
pieza('patito',252,214,g(-13,0,1,pato))
pieza('patitos',437,214,g(-14,0,1,pato)+g(220,43,.8,pato.replaceAll('patito','cria2')))
const pez=original('pez',373,234,'M0 100L46 59L88 50L137 46L159 0L216 0L240 57L230 71L269 84L373 0V205L297 148L272 145L257 194L226 192L195 174L191 215L145 209L122 185L57 180L0 151Z')
pieza('pez',373,211,pez)
const insecto=original('alguacil',337,318,'M0 0H337V236H243L184 158L178 134L141 124L89 145H0Z')
pieza('alguacil',364,257,g(0,68,1,insecto,1,-11)+b('M166 158L123 187L103 254H91M187 165L153 201L145 254H135M201 163L207 224L198 254',nada,5.5))
pieza('mariposa',310,238,original('mariposa',310,294,'M0 0H310V228H226L190 203L173 186L131 186L111 208L90 230H0Z')+b('M142 173L132 232L120 234M167 173L181 232L193 234',nada,6))
// Itá comparte lomo y hocico en las dos poses.
const ita=original('ita-nada',680,229,'M0 0H680V116L635 151L550 162L511 173L396 179H64L17 150L0 134Z')+
 p('M46 161Q75 178 178 158H412L491 180H83Z','#c9d582')+
 b('M263 141Q240 141 213 170Q181 172 174 185H271Q297 174 297 151','#789843')+
 b('M420 147Q458 132 500 172L521 184H429Q407 179 409 166','#789843')+
 p('M187 179L202 173L193 181M205 179L219 174L213 181M488 178L479 171L496 179',color)
pieza('ita-nada',680,179,ita)
pieza('ita-asoma',252,101,g(-431,0,1,ita))
pieza('ita-kapi',680,379,g(0,200,1,ita)+g(206,0,.78,original('kapi-sentado',351,430,'M0 0H351V430H0Z')))
// El tramo de rama continúa detrás de la cola hasta salir del borde de la escena.
const yvytu=original('yvytu-saluda',500,490,'M0 0H500V351H464V427H500V490H0Z')
pieza('yvytu-saluda',1160,490,b('M456 370C676 369 751 300 901 326L1170 286V369Q896 349 745 389L454 412Z','#a16a46',8)+
 p('M487 395Q623 371 727 365Q599 392 487 395M711 358Q848 316 991 338Q830 335 711 358',color)+
 b('M656 350L741 240L693 344','#a16a46',7)+b('M717 274Q658 255 669 177Q733 195 717 274M722 265Q733 205 814 211Q797 274 722 265','#8ea532',7)+yvytu,.68)
exportar(lista)
