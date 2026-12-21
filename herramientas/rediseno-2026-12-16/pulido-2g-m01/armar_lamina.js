// Arma la lámina autónoma del pulido de 2.º M01 (item 207): antes (rearmado, fondo neutro) y después (pulido, Sol del palmar)
// de cada momento a 390 × 844 y 1366 × 768; el suelo del palmar antes y después de pasarlo a pastizal; y la lupa de los dibujos propios.
//   node herramientas/rediseno-2026-12-16/pulido-2g-m01/armar_lamina.js <capturas-antes> <capturas-despues> <palmar-antes> <lupa-antes.png> <lupa-despues.png>
// Las carpetas salen de capturar.js (el «antes» y el palmar viejo, con RAIZ en una copia del commit del rearmado).
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { MOMENTOS } = require('./capturar.js');
const RAIZ = path.resolve(__dirname, '../../..');
const [ANTES, DESPUES, PALMAR, LUPA0, LUPA1] = process.argv.slice(2).map(p => path.resolve(p));
const webp = (png, q = 80) => 'data:image/webp;base64,' + execFileSync('cwebp', ['-quiet', '-m', '6', '-q', String(q), png, '-o', '-'], { maxBuffer: 1 << 26 }).toString('base64');
const b64 = (f, tipo) => `data:${tipo};base64,` + fs.readFileSync(path.join(RAIZ, f)).toString('base64');
const par = (dir, nombre) => [webp(path.join(dir, nombre + '-1366.png')), webp(path.join(dir, nombre + '-390.png'))];
// Qué se pulió en cada momento (se lee debajo de las capturas).
const NOTAS = {
  '01-portada': 'El título va sobre una placa clara: se lee igual con cualquier cielo. Yrupe queda apenas más baja que Kapi (94 y 100 unidades del kit).',
  '02b-P1-02-jabiru': 'Ñasaindy redibujada: alas con plumas, patas negras con dedos, cola y vientre con sombra. Las alas se mueven por grupos.',
  '04-P1-02-tronco': 'El tronco es el del kit; cambia el estero: pastizal húmedo con la luz del palmar.',
  '05-P1-02-pozo': 'El pozo de barro tiene borde con luz y sombra, barro de forma orgánica, burbujas, matas que lo anclan al pastizal y salpicaduras apoyadas en el suelo.',
  '06-P1-02-yvytu': 'Timbó con tronco sombreado, nudo, raíces redondeadas, matas a los dos lados y chauchas en forma de oreja. La rama de Yvytu nace del tronco.',
  '09-P2-02': 'La bandeja y el riel ya no son paneles: nueve lugares cuelgan de una soga con broches entre dos postes y las tarjetas están sobre el pasto del claro. Kapi e Yrupe están de pie en la orilla. Los lugares se mecen con la brisa y cruzan hojitas.',
  '10-P2-02-orden': 'Las tarjetas colgadas se mecen junto con su lugar; las que sobran quedan en el pasto.',
  '12-P3-02': 'Yrupe a escala con Kapi. En vertical Kapi mide un tercio más y queda de pie en el pasto, debajo de ELEGIR.',
  '13-P4-01': 'Las tres partes son carteles de madera plantados en el claro, con mata al pie de cada poste. El corazón pasó de rojo a miel, como la estrella y el rayo.',
  '14-P4-02': 'Los carteles reciben las escenas con una chinche; las tarjetas esperan sobre el pasto. Kapi e Yrupe, de pie a los costados (en vertical, al pie y más grandes).',
  '15-P4-02-partes': 'Cada escena queda clavada en su cartel.',
  '17-P5-01': 'Yvytu se ve entera en su timbó: la rama ya no se corta contra el borde de la tarjeta.',
  '18-P5-02': 'Los tres lugares y las doce frases están en una cartelera de madera plantada en la orilla; las frases son papeles clavados. Los rótulos se mecen apenas.',
  '19-P5-02-armada': 'La frase elegida queda en su papel, arriba.',
  '24-fin': 'Kapi e Yrupe a la misma escala que en el resto del juego.'
};
const pantallas = MOMENTOS.map(([nombre, , titulo]) => { const [grupo, t] = titulo.includes(' · ') ? titulo.split(' · ') : ['', titulo]; return [grupo, t, par(ANTES, nombre), par(DESPUES, nombre), NOTAS[nombre] || 'Mismo armado; cambia el escenario a Sol del palmar y la escala de Yrupe donde aparece.']; });
const ESCENAS_FONDO = [['01-portada', 'Portada'], ['06-P1-02-yvytu', 'Yvytu se asoma bajo la lluvia'], ['12-P3-02', 'Los tres relatos']];
const fondos = ESCENAS_FONDO.map(([nombre, t]) => [t, [['Palmar del rearmado', 'Suelo dorado y vegetación ocre: se leía arena.', par(PALMAR, nombre)], ['Palmar del pulido', 'Pastizal húmedo, embalsado y camalotes verdes; la luz cálida queda en el cielo, el agua y los troncos.', par(DESPUES, nombre)]]]);
const lupa = [webp(LUPA0, 88), webp(LUPA1, 88)];
const peso = JSON.parse(fs.readFileSync(path.join(__dirname, 'pesos.json'), 'utf8'));
const mb = kb => (kb / 1000).toFixed(2).replace('.', ',');
const html = `<!doctype html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>¡Cuidado con el tronco que respira! · 2.º M01 · Pulido con el kit</title>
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
.v .grid{max-width:814px;margin:auto}
.grid.fondos{grid-template-columns:repeat(4,1fr);row-gap:24px}
.v .grid.fondos{max-width:1580px}
.fondos p{margin-top:9px;font-size:14px}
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
<div><p class="tipo">2.º grado · Lengua · M01 · Pulido con el kit (207) · Sol del palmar</p><h1>¡Cuidado con el tronco que respira!</h1></div>
<div class="peso"><b>${mb(peso.despues.total)} MB, antes ${mb(peso.antes.total)}</b>Precarga del módulo · ${peso.despues.archivos} archivos</div>
</div></header>
<main class="wrap">
<nav class="flex" aria-label="Modo de revisión">
<div class="pest"><button class="btn" id="recorrido">Antes y después</button><button class="btn" id="paisajes">Suelo del palmar</button><button class="btn" id="lupa">Con lupa</button></div>
<div class="pest"><button class="btn" id="horizontal">1366 × 768</button><button class="btn" id="vertical">390 × 844</button></div>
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
<li><b>Yrupe, la garza</b>: es el dibujo del rearmado, sin poses nuevas. Solo cambió su tamaño (94 unidades frente a las 100 de Kapi).</li>
<li><b>Yvy, la tortuga</b>: sin cambios; sigue sin aprobar.</li>
<li><b>Ñasaindy en vuelo</b>: pose dibujada para este juego (SVG propio), redibujada en el pulido.</li>
<li><b>Timbó de Yvytu, pozo de barro, mapa y papel del aviso</b>: dibujos propios en el trazo del kit. Yvytu es la del kit, sin tocar.</li>
<li><b>Soga con broches, carteles de madera, cartelera y hojitas de la brisa</b>: mobiliario nuevo de las pantallas de tarjetas, hecho con estilos y SVG; no es arte del kit.</li>
<li><b>Suelo y vegetación de Sol del palmar</b>: paleta nueva dentro de la dirección C, en js/escenario-camalotal.js.</li>
</ul><h2>Peso y alcance</h2><ul>
<li>La precarga del módulo pasó de ${mb(peso.antes.total)} a ${mb(peso.despues.total)} MB con los mismos ${peso.despues.archivos} archivos; no se agregó ninguna imagen. El juego pesa ${peso.despues.html} KB (antes ${peso.antes.html}).</li>
<li>No cambiaron textos, consignas, voces, respuestas ni el orden de los momentos.</li>
<li>El «antes» es el rearmado con fondo neutro; el «después» usa Sol del palmar, el escenario que eligió Isaac. Las capturas se tomaron con el juego en modo de prueba y se comprimieron solo para esta lámina.</li>
</ul></footer>
</main>
<dialog id="detalle" aria-label="Captura ampliada">
<div class="flex"><span id="pieFoto"></span><button id="otra">Comparar</button><button id="cerrar">Cerrar</button></div>
<img id="foto" alt="">
</dialog>
<script>
const pantallas=${JSON.stringify(pantallas)};
const fondos=${JSON.stringify(fondos)};
const lupa=${JSON.stringify(lupa)};
const $=id=>document.getElementById(id);
let modo='recorrido', vert=matchMedia('(max-width:820px)').matches, i=0, abierta=null;
const lista=()=>modo==='recorrido'?pantallas:modo==='lupa'?[0]:fondos;
function figura(rotulo,texto,src,alt,k){
  return '<figure><figcaption><b>'+rotulo+'</b>'+(modo==='recorrido'?texto:'')+'</figcaption><button class="abrir" data-k="'+k+'" aria-label="Ampliar: '+alt+'"><img alt="'+alt+'" src="'+src+'"></button>'+(modo==='recorrido'?'':'<p>'+texto+'</p>')+'</figure>';
}
function pintar(){
  const L=lista(); i=Math.max(0,Math.min(L.length-1,i)); const v=vert?1:0, p=L[i];
  document.body.className=vert?'v':'';
  [['recorrido',modo==='recorrido'],['paisajes',modo==='paisajes'],['lupa',modo==='lupa'],['horizontal',!vert],['vertical',vert]].forEach(([id,on])=>$(id).setAttribute('aria-pressed',on));
  $('indice').innerHTML=L.map((q,n)=>'<option value="'+n+'"'+(n===i?' selected':'')+'>'+(n+1)+'. '+(modo==='recorrido'?(q[0]?q[0]+' · ':'')+q[1]:modo==='lupa'?'Timbó, jabirú y pozo':q[0])+'</option>').join('');
  $('anterior').disabled=i===0; $('siguiente').disabled=i===L.length-1;
  if(modo==='recorrido'){
    $('paso').textContent=(p[0]||'Juego')+' · '+(i+1)+' de '+L.length; $('titulo').textContent=p[1];
    $('pares').className='grid';
    $('pares').innerHTML=figura('Antes','Rearmado, fondo neutro',p[2][v],'Antes: '+p[1],0)+figura('Después','Pulido, Sol del palmar',p[3][v],'Después: '+p[1],1);
    $('nota').textContent=p[4]+' Tocá una captura para ampliarla.';
  } else if(modo==='lupa'){
    $('paso').textContent='Dibujos propios · provisorios'; $('titulo').textContent='Timbó, jabirú y pozo, con lupa';
    $('pares').className='grid una';
    $('pares').innerHTML='<figure><figcaption><b>Antes</b>Rearmado</figcaption><button class="abrir" data-k="0" aria-label="Ampliar: antes"><img alt="Antes: timbó, jabirú y pozo del rearmado, junto al tronco, el árbol y los vecinos del kit" src="'+lupa[0]+'"></button></figure><figure><figcaption><b>Después</b>Pulido</figcaption><button class="abrir" data-k="1" aria-label="Ampliar: después"><img alt="Después: timbó, jabirú y pozo del pulido, junto al tronco, el árbol y los vecinos del kit" src="'+lupa[1]+'"></button></figure>';
    $('nota').textContent='Arriba, el timbó con Yvytu y Ñasaindy en vuelo; abajo, el pozo, junto al tronco, el árbol, Ñasaindy de pie e Yrupe, para comparar el trazo.';
  } else {
    $('paso').textContent='Sol del palmar · '+(i+1)+' de '+L.length; $('titulo').textContent=p[0];
    $('pares').className='grid';
    $('pares').innerHTML=p[1].map((f,k)=>figura(f[0],f[1],f[2][v],p[0]+', fondo '+f[0],k)).join('');
    $('nota').textContent='El juego queda en Sol del palmar (data-paisaje="C" en la etiqueta html). El mecanismo para cambiar de paisaje sigue en el código.';
  }
}
function fotos(){ const v=vert?1:0, p=lista()[i]; return modo==='recorrido'?[['Antes',p[2][v]],['Después',p[3][v]]]:modo==='lupa'?[['Antes',lupa[0]],['Después',lupa[1]]]:p[1].map(f=>[f[0],f[2][v]]); }
function abrir(k){ abierta=k; const F=fotos(); $('foto').src=F[k][1]; $('pieFoto').textContent=F[k][0]+' · '+(modo==='recorrido'?lista()[i][1]:modo==='lupa'?'Con lupa':lista()[i][0]); if(!$('detalle').open) $('detalle').showModal(); }
$('pares').addEventListener('click',e=>{ const b=e.target.closest('.abrir'); if(b) abrir(+b.dataset.k); });
$('otra').onclick=()=>abrir((abierta+1)%fotos().length);
$('cerrar').onclick=()=>$('detalle').close();
$('foto').onclick=()=>abrir((abierta+1)%fotos().length);
$('recorrido').onclick=()=>{modo='recorrido';i=0;pintar()}; $('paisajes').onclick=()=>{modo='paisajes';i=0;pintar()}; $('lupa').onclick=()=>{modo='lupa';i=0;pintar()};
$('horizontal').onclick=()=>{vert=false;pintar()}; $('vertical').onclick=()=>{vert=true;pintar()};
$('anterior').onclick=()=>{i--;pintar()}; $('siguiente').onclick=()=>{i++;pintar()};
$('indice').onchange=e=>{i=+e.target.value;pintar()};
addEventListener('keydown',e=>{ if(e.target.tagName==='SELECT') return; const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0; if(!d) return;
  if($('detalle').open) abrir((abierta+d+fotos().length)%fotos().length); else { i+=d; pintar(); } });
pintar();
</script>
</body>
</html>
`;
const sal = path.join(__dirname, 'index.html');
fs.writeFileSync(sal, html);
console.log(sal, (fs.statSync(sal).size / 1e6).toFixed(2) + ' MB', pantallas.length + ' momentos');
