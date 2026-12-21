// Pasa un juego nuevo de los docentes al motor común (14/12/2026, 2G-M03), como quedaron 2G-M01 y 2G-M02.
// Saca del script principal del juego («<script>const IMG = …») cada declaración que ya está en js/motor-juego.js,
// js/motor-juego-vertical.js o js/motor-juego-2g.js con el mismo código, y las de TOMAR_MOTOR (las del motor son
// más nuevas: voz con cola sin cortes, salir/terminar con precarga y aviso al sitio). Las demás piezas con el mismo
// nombre y código distinto quedan en el juego: es una función declarada después, así que manda la del juego.
// Agrega los <script> del motor antes del script principal. Una sola vez por juego; después, versionar.py.
//   node herramientas/peso-y-motor-12-09/portar_al_motor.js modulos/<juego>.html
// Además hace falta el <svg id="senales-ibera"> antes del motor (motor-juego.js lo completa al cargar).
const acorn=require('acorn'),fs=require('fs');
const norm = c => c.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\\/])\/\/.*$/gm, '$1').replace(/\s+/g, '');
const nom=n=>n.type==='FunctionDeclaration'?n.id.name:n.type==='VariableDeclaration'?n.declarations.map(d=>d.id.name).join(','):null;
const ruta=process.argv[2]; let html=fs.readFileSync(ruta,'utf8');
const ini=html.indexOf('<script>const IMG = '), a=ini+8, b=html.indexOf('</script>',a); let src=html.slice(a,b);
const TOMAR_MOTOR=new Set(['ASSET_URL','Voz','Camara','terminar','salir']);   // la versión del motor (más nueva) reemplaza la del juego
const motor={}; for(const f of ['js/motor-juego.js','js/motor-juego-vertical.js','js/motor-juego-2g.js']){ const s=fs.readFileSync(f,'utf8'); for(const n of acorn.parse(s,{ecmaVersion:2023}).body){ const k=nom(n); if(k) motor[k]=norm(s.slice(n.start,n.end)); } }
const quitar=[], quedan=[];
for(const n of acorn.parse(src,{ecmaVersion:2023}).body){ const k=nom(n); if(!k||!(k in motor)) continue;
  if(motor[k]===norm(src.slice(n.start,n.end)) || TOMAR_MOTOR.has(k)) quitar.push(n); else quedan.push(k); }
quitar.sort((x,y)=>y.start-x.start); for(const n of quitar){ let e=n.end; if(src[e]==='\n') e++; src=src.slice(0,n.start)+src.slice(e); }
html=html.slice(0,a)+src+html.slice(b);
const tags=`<script src="../js/voz-comun.js?v=0"></script>   <!-- 14/12: el reproductor de voces común (Repro, carga entera) lo usa el motor -->
<script src="../js/motor-juego.js?v=0"></script>
<script src="../js/motor-juego-vertical.js?v=0"></script>
<script src="../js/motor-juego-2g.js?v=0"></script>   <!-- 14/12: motor común, como 2G-M01 y 2G-M02 (lo igual salió del juego; ver LEEME) -->
`;
html=html.slice(0,ini)+tags+html.slice(ini);
fs.writeFileSync(ruta,html); console.log('quitadas',quitar.length,'quedan en el juego (distintas, la del juego manda):',quedan.join(', '));
