// Arma la lámina autónoma del pulido 2 de 2.º M01 (item 207): antes (pulido 1, commit a39dba5) y después de cada momento
// a 390 × 844, 768 × 1024, 1024 × 768 y 1366 × 768. Todo en base64: se abre con doble clic, sin servidor.
//   node herramientas/rediseno-2026-12-16/pulido2-2g-m01/armar_lamina.js <capturas-antes> <capturas-despues>
// Las carpetas salen de capturar.js (el «antes», corrido sobre una copia del commit anterior).
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { MOMENTOS } = require('./capturar.js');
const RAIZ = path.resolve(__dirname, '../../..');
const [ANTES, DESPUES] = process.argv.slice(2).map(p => path.resolve(p));
const ANCHOS = [1366, 1024, 768, 390];
const webp = (png, q = 74) => 'data:image/webp;base64,' + execFileSync('cwebp', ['-quiet', '-m', '6', '-q', String(q), png, '-o', '-'], { maxBuffer: 1 << 26 }).toString('base64');
const b64 = (f, tipo) => `data:${tipo};base64,` + fs.readFileSync(path.join(RAIZ, f)).toString('base64');
const juego = (dir, nombre) => ANCHOS.map(a => webp(path.join(dir, nombre + '-' + a + '.png')));
const GENERAL = 'Escenario: las palmeras de apoyo son dos y más afuera; parado, el horizonte sube (menos cielo vacío) y en tablet el lienzo toma el ancho real y no se estira.';
// Qué se pulió en cada momento (se lee debajo de las capturas).
const NOTAS = {
  '01-portada': 'El rótulo del grado y el subtítulo pasan a 16 px en celular. ' + GENERAL,
  '06-P1-02-yvytu': 'Yvytu a su escala del kit (92 unidades con Kapi en 100; antes 77): el timbó es más bajo y la rama sale a media altura. ' + GENERAL,
  '09-P2-02': 'Parado, Kapi e Yrupe dejan el borde: están de pie en el pasto, a los lados de la última fila de tarjetas, y las palmeras ya no los pisan. Apaisado, la fila de abajo no roza el nombre de ESCUCHAR LA HISTORIA. Los postes de la derecha eran blancos por un cruce de nombres de clase: ahora son de madera.',
  '10-P2-02-orden': 'Mismo arreglo que la pantalla anterior, con la aventura colgada.',
  '11-P3-01': 'Los nombres de los tres pasan de 10 a 16 px en celular. ' + GENERAL,
  '12-P3-02': 'Los nombres de los tres pasan de 10 a 16 px en celular. ' + GENERAL,
  '13-P4-01': 'En celular los carteles son más altos; los rótulos pasan de 11 a 16 px y los textos de 14 a 17 (el ícono del rótulo queda solo en el cartel grande). El poste derecho de cada cartel ya es de madera.',
  '14-P4-02': 'Apaisado, las tarjetas del pasto tienen un paso de 110 (antes 100) y giran menos: ya no se pisan. En celular, carteles más altos con rótulos y textos de 11 a 16 px; si un cartel recibe cuatro escenas o más, las filas van de 90 (antes 80) y ya no se pisan.',
  '14b-P4-02-medio': 'A medio ordenar: las tarjetas que quedan en el pasto conservan su lugar sin tocarse.',
  '15-P4-02-partes': 'Cada escena en su cartel; en celular los textos son más grandes.',
  '16-P4-03': 'La cinta del collar y los tres pasos pasan a 16 px en celular; parado, Kapi se corre para no quedar debajo de la cinta.',
  '17-P5-01': 'El retrato de Yvytu la encuadra en su rama (casi el doble de grande); los nombres pasan de 11 a 16 px en celular.',
  '18-P5-02': 'La cartelera única pasó a ser un claro: arriba, los tres carteles plantados (parado, tres tablas en un mástil); las doce frases, las mismas, en tres grupos: colgadas de una soga, clavadas en un tablón y sueltas en el pasto. Abajo, Kapi junto a la foto del amigo. La letra es la mayor que entra en cada encuadre y en celular nunca baja de 16 px (antes 11,4): parado, el rótulo de cada cartel va en el mismo renglón que su frase y los papeles se acomodan más juntos, sin rozar PAUSAR, VOZ ni CONTAR. La frase tocada se agranda.',
  '19-P5-02-armada': 'Cada frase elegida queda escrita en su cartel y marcada en su papel.',
  '20-P5-03-yvytu': 'Yvytu a su escala del kit en el timbó bajo; viñetas y sus rótulos a 16 px en celular.',
  '21-P5-03-tata': 'Viñetas a 16 px en celular. ' + GENERAL,
  '22-P5-03-yvy': 'Viñetas a 16 px en celular. ' + GENERAL,
  '24-fin': 'El papel picado ya no tiene piezas rojas: lila de camalote, miel, verde, celeste y naranja. Parado, Kapi entra entero en el cuadro; el texto pasa a 16 px.'
};
const pantallas = MOMENTOS.map(([nombre, , titulo]) => { const [grupo, t] = titulo.includes(' · ') ? titulo.split(' · ') : ['', titulo]; return [grupo, t, juego(ANTES, nombre), juego(DESPUES, nombre), NOTAS[nombre] || GENERAL]; });
const peso = JSON.parse(fs.readFileSync(path.join(__dirname, 'pesos.json'), 'utf8'));
const mb = kb => (kb / 1000).toFixed(2).replace('.', ',');
const html = `<!doctype html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>¡Cuidado con el tronco que respira! · 2.º M01 · Pulido 2</title>
<style>
@font-face{font-family:Grandstander;src:url(${b64('modulos/recursos-1g-m01/fuentes/grandstander-700.woff2', 'font/woff2')});font-weight:700}
@font-face{font-family:Andika;src:url(${b64('fuentes/andika-700.woff2', 'font/woff2')});font-weight:700}
*{box-sizing:border-box}
:root{--tinta:#103f40;--osc:#12665e;--miel:#ffcc4c;--lago:#c9ede5;--papel:#fffcf3;--linea:#c1d7d1}
body{margin:0;color:var(--tinta);background:var(--papel);font:16px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif}
button,select{font:inherit;cursor:pointer;color:inherit}
button{background:none;border:0;padding:0}
button:focus-visible,select:focus-visible{outline:3px solid #d27123;outline-offset:3px}
button:disabled{opacity:.3;cursor:default}
h1,h2,p,figure{margin:0}
h1,h2,.tipo,.ico,.btn,figcaption b,.peso b{font-family:Grandstander,sans-serif;font-weight:700;line-height:1.08}
h1{font-size:clamp(28px,3vw,50px);letter-spacing:-.01em;text-wrap:balance}
h2{font-size:clamp(22px,2.1vw,34px)}
header{background:linear-gradient(115deg,#e0f6eb,#b7eced 74%,#94dfd6);border-bottom:1px solid var(--linea)}
.wrap{width:min(95%,1610px);margin:auto}
.flex{display:flex;align-items:center;gap:18px;flex-wrap:wrap}
header .wrap{padding:16px 0;gap:21px}
header img{width:104px;filter:drop-shadow(0 4px 0 #13817320)}
.tipo{font-size:14px;letter-spacing:.08em;text-transform:uppercase}
header .tipo{margin-bottom:6px}
.peso{margin-left:auto;font-size:14px;text-align:right}
.peso b{font-size:24px;display:block}
nav{justify-content:space-between;padding:21px 0;border-bottom:1px solid var(--linea)}
.pest{display:flex;gap:4px;background:#e5eee8;padding:4px;border-radius:16px}
.btn{font-size:17px;padding:10px 18px;border-radius:12px;min-height:43px}
.btn[aria-pressed=true]{background:var(--osc);color:white}
.btn[aria-pressed=false]:hover,.ico:hover:not(:disabled){background:var(--lago)}
.herramientas{justify-content:space-between;padding:19px 0;gap:12px}
.herramientas .tipo{color:var(--osc);margin-bottom:5px}
.ico{font-size:24px;display:grid;place-items:center;width:45px;height:45px;border-radius:14px;border:2px solid var(--tinta);box-shadow:0 3px var(--tinta);background:var(--miel)}
.salto{gap:12px;flex-wrap:nowrap}
select{border-radius:12px;border:1px solid #8db3a8;background:white;padding:10px;max-width:min(340px,55vw)}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}
figure{min-width:0}
figcaption{display:flex;align-items:center;gap:9px;font-size:14px;margin:0 0 9px;flex-wrap:wrap}
figcaption b{font-size:16px;background:#e4e8de;padding:6px 12px 4px;border-radius:20px}
figure+figure b,.fondos b{background:var(--lago)}
.abrir{display:block;width:100%;border-radius:15px;overflow:hidden;box-shadow:0 0 0 1px #32575060,0 6px 13px -7px #143a3a42;cursor:zoom-in;background:#addddc}
.abrir:hover{box-shadow:0 0 0 3px var(--osc)}
.abrir img{display:block;width:100%;height:auto}
.v .grid{max-width:814px;margin:auto}.t .grid{max-width:1240px;margin:auto}
#nota{padding:17px 0;color:#3c6561;max-width:92ch}
footer{border-top:1px solid var(--linea);padding:15px 0 26px;font-size:14px;color:#3c6561}
footer li{margin:4px 0}footer h2{font-size:20px;margin:14px 0 4px}
.una{grid-template-columns:1fr}.v .grid.una{max-width:1580px}
dialog{border:0;padding:0;max-width:100vw;max-height:100dvh;background:none;overflow:auto}
dialog::backdrop{background:#062c2def}
dialog[open]{width:100%;height:100%;display:grid;grid-template-rows:auto 1fr;align-items:center}
dialog img{display:block;max-height:calc(100dvh - 74px);max-width:98vw;margin:auto}
dialog .flex{position:sticky;top:0;left:0;background:#073433;color:white;gap:12px;padding:8px 2vw;min-height:58px;max-width:100vw;flex-wrap:nowrap}
#pieFoto{margin-right:auto}
dialog button{padding:8px 14px;border-radius:20px;background:var(--lago);color:var(--tinta)}
#cerrar{background:var(--miel)}
[hidden]{display:none!important}
@media(max-width:820px){
header .wrap{gap:12px;padding:14px 0}header img{width:70px}.peso{display:none}
nav{padding:14px 0;gap:12px!important}.pest,.salto{width:100%}.btn{flex:1;font-size:15px;padding:9px 7px}
select{flex:1;min-width:0;max-width:none;width:10px}.grid{grid-template-columns:1fr}.v .grid,.grid.fondos,.v .grid.fondos{grid-template-columns:1fr 1fr;gap:12px}
figcaption{font-size:12px;gap:5px}.tipo{font-size:12px}.abrir{border-radius:9px}
}
</style>
</head>
<body>
<header><div class="wrap flex">
<img alt="" src="${b64('arte/kit/personajes/kapi-habla.webp', 'image/webp')}">
<div><p class="tipo">2.º grado · Lengua · M01 · Pulido 2 (207) · Sol del palmar</p><h1>¡Cuidado con el tronco que respira!</h1></div>
<div class="peso"><b>${mb(peso.despues.total)} MB, antes ${mb(peso.antes.total)}</b>Precarga del módulo · ${peso.despues.archivos} archivos</div>
</div></header>
<main class="wrap">
<nav class="flex" aria-label="Tamaño de pantalla">
<p class="tipo">Antes: pulido 1 · Después: pulido 2</p>
<div class="pest">${ANCHOS.map((a, n) => `<button class="btn" data-v="${n}">${a} × ${{ 1366: 768, 1024: 768, 768: 1024, 390: 844 }[a]}</button>`).join('')}</div>
</nav>
<section class="flex herramientas">
<div aria-live="polite"><p class="tipo" id="paso"></p><h2 id="titulo"></h2></div>
<div class="flex salto">
<button class="ico" aria-label="Anterior" id="anterior">←</button>
<select id="indice" aria-label="Ir a una pantalla"></select>
<button class="ico" aria-label="Siguiente" id="siguiente">→</button>
</div></section>
<div class="grid" id="pares"></div>
<p id="nota"></p>
<footer><h2>Provisorio hasta que Isaac lo apruebe</h2><ul>
<li><b>Timbó bajo de Yvytu</b> (nuevo en este pulido): el mismo timbó del pulido 1 con el tronco más corto, para que Yvytu quede a su escala del kit. Yvytu es la del kit, sin tocar.</li>
<li><b>Retrato de Yvytu</b> (nuevo): el mismo dibujo encuadrado en la rama, para la tarjeta de P5-01 y la foto de P5-02.</li>
<li><b>Mobiliario de P5-02</b> (nuevo): carteles con patas, mástil de tres tablas, soga con broches, tablón, foto con estaca y matas; hechos con estilos y SVG en el trazo del kit, no son arte del kit.</li>
<li><b>Papel picado sin rojo</b> (nuevo): el rojo pasó a lila de camalote.</li>
<li><b>Yrupe (la garza), Yvy (la tortuga) y los redibujos de integración de 1.º M1</b>: sin cambios; siguen sin aprobar.</li>
<li><b>Del pulido 1, sin cambios y todavía provisorios</b>: Ñasaindy en vuelo, pozo de barro, mapa, papel del aviso, soga de P2-02, carteles de P4 y hojitas de la brisa.</li>
</ul><h2>Peso y alcance</h2><ul>
<li>La precarga del módulo pasó de ${mb(peso.antes.total)} a ${mb(peso.despues.total)} MB con los mismos ${peso.despues.archivos} archivos; no se agregó ninguna imagen. El juego pesa ${peso.despues.html} KB (antes ${peso.antes.html}).</li>
<li>No cambiaron textos, consignas, voces, respuestas ni el orden de los momentos.</li>
<li>Los colores de Sol del palmar no se tocaron. El lienzo compartido (js/escenario-camalotal.js) recibe un sexto parámetro opcional (ancho, horizonte y palmeras de apoyo): sin él pinta igual que antes; solo lo usa este módulo.</li>
<li>En un celular de 390 px todos los textos que se leen quedan en 16 px o más (P5-02 de 11,4 a 16; carteles de P4 de 11 a 16; nombres, rótulos y pasos a 16). Lo único menor es el cartelito «¡Alerta en el estero!» dibujado dentro de una tarjeta, que es parte de la imagen y se escucha con su parlante. En tablet parado, las frases de P5-02 van de 21 a 24 px.</li>
<li>Las capturas se tomaron con el juego en modo de prueba y se comprimieron solo para esta lámina.</li>
</ul></footer>
</main>
<dialog id="detalle" aria-label="Captura ampliada">
<div class="flex"><span id="pieFoto"></span><button id="otra">Comparar</button><button id="cerrar">Cerrar</button></div>
<img id="foto" alt="">
</dialog>
<script>
const pantallas=${JSON.stringify(pantallas)};
const $=id=>document.getElementById(id);
let v=matchMedia('(max-width:820px)').matches?3:0, i=0, abierta=null;
function figura(rotulo,texto,src,alt,k){
  return '<figure><figcaption><b>'+rotulo+'</b>'+texto+'</figcaption><button class="abrir" data-k="'+k+'" aria-label="Ampliar: '+alt+'"><img alt="'+alt+'" src="'+src+'"></button></figure>';
}
function pintar(){
  const L=pantallas; i=Math.max(0,Math.min(L.length-1,i)); const p=L[i];
  document.body.className=v===3?'v':v===2?'t':'';
  document.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===v));
  $('indice').innerHTML=L.map((q,n)=>'<option value="'+n+'"'+(n===i?' selected':'')+'>'+(n+1)+'. '+(q[0]?q[0]+' · ':'')+q[1]+'</option>').join('');
  $('anterior').disabled=i===0; $('siguiente').disabled=i===L.length-1;
  $('paso').textContent=(p[0]||'Juego')+' · '+(i+1)+' de '+L.length; $('titulo').textContent=p[1];
  $('pares').innerHTML=figura('Antes','Pulido 1',p[2][v],'Antes: '+p[1],0)+figura('Después','Pulido 2',p[3][v],'Después: '+p[1],1);
  $('nota').textContent=p[4]+' Tocá una captura para ampliarla.';
}
function fotos(){ const p=pantallas[i]; return [['Antes',p[2][v]],['Después',p[3][v]]]; }
function abrir(k){ abierta=k; const F=fotos(); $('foto').src=F[k][1]; $('pieFoto').textContent=F[k][0]+' · '+pantallas[i][1]; if(!$('detalle').open) $('detalle').showModal(); }
$('pares').addEventListener('click',e=>{ const b=e.target.closest('.abrir'); if(b) abrir(+b.dataset.k); });
$('otra').onclick=()=>abrir((abierta+1)%2);
$('cerrar').onclick=()=>$('detalle').close();
$('foto').onclick=()=>abrir((abierta+1)%2);
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{v=+b.dataset.v;pintar()});
$('anterior').onclick=()=>{i--;pintar()}; $('siguiente').onclick=()=>{i++;pintar()};
$('indice').onchange=e=>{i=+e.target.value;pintar()};
addEventListener('keydown',e=>{ if(e.target.tagName==='SELECT') return; const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0; if(!d) return;
  if($('detalle').open) abrir((abierta+d+2)%2); else { i+=d; pintar(); } });
pintar();
</script>
</body>
</html>
`;
const sal = path.join(__dirname, 'index.html');
fs.writeFileSync(sal, html);
console.log(sal, (fs.statSync(sal).size / 1e6).toFixed(2) + ' MB', pantallas.length + ' momentos');
