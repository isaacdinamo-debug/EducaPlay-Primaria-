// Arma la lámina autónoma del PULIDO de 2.º M03 (item 207): antes (rearmado, commit 64a35c6) y después (pulido, escenario C
// «Sol del palmar») de cada momento a 390 × 844 y 1366 × 768, y lo que queda provisorio. Todo va incorporado en un solo HTML.
//   node herramientas/rediseno-2026-12-16/pulido-2g-m03/armar_lamina.js <capturas-antes> <capturas-despues> <capturas-provisorio>
// Antes y después salen de ../rearmado-2g-m03/capturar.js (en el commit del rearmado y en este); lo provisorio, de capturar_provisorio.js.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { MOMENTOS } = require('../rearmado-2g-m03/capturar.js');
const RAIZ = path.resolve(__dirname, '../../..');
const [ANTES, DESPUES, FONDOS] = process.argv.slice(2).map(p => path.resolve(p));
const webp = (png, q = 80) => 'data:image/webp;base64,' + execFileSync('cwebp', ['-quiet', '-m', '6', '-q', String(q), png, '-o', '-'], { maxBuffer: 1 << 26 }).toString('base64');
const b64 = (f, tipo) => `data:${tipo};base64,` + fs.readFileSync(path.join(RAIZ, f)).toString('base64');
const par = (dir, nombre) => [webp(path.join(dir, nombre + '-1366.png')), webp(path.join(dir, nombre + '-390.png'))];
const pantallas = MOMENTOS.map(([nombre, , titulo]) => { const [grupo, t] = titulo.includes(' · ') ? titulo.split(' · ') : ['', titulo]; return [grupo, t, par(ANTES, nombre), par(DESPUES, nombre)]; });
const suelto = f => { const u = b64(f, 'image/webp'); return [u, u]; };
const fondos = [
  ['Yvy de espaldas', [['En el juego', 'Cuando Kapi e Yvy se alejan por el pajonal (actividad 1). PROVISORIA: la dibujé con el trazo y los colores de la tortuga del taller; falta que Isaac la apruebe.', par(FONDOS, 'pv-yvy')],
    ['El dibujo', 'recursos-2g-m03/img/yvy-espaldas.webp · 256 × 392 · 6,3 KB. Se genera con pulido-2g-m03/elenco.js.', suelto('modulos/recursos-2g-m03/img/yvy-espaldas.webp')],
    ['Yvy de frente', 'La Yvy del rearmado, que sigue sin aprobar. No se tocó.', suelto('modulos/recursos-2g-m03/img/yvy.webp')]]],
  ['Tatarendy en vuelo', [['En el juego', 'Cuando llega a su tronco (final de la actividad 2). PROVISORIA: es un cuadro del vuelo que ya usa el piloto de 1.º M1, no un dibujo nuevo del kit.', par(FONDOS, 'pv-tata')],
    ['El dibujo', 'recursos-2g-m03/img/tata-vuelo.webp · 224 × 220 · 8,0 KB.', suelto('modulos/recursos-2g-m03/img/tata-vuelo.webp')],
    ['Tatarendy posada', 'La pose del piloto que usa el resto del juego.', suelto('modulos/recursos-1g-m01/img/tata-c-saluda.webp')]]]];
const peso = JSON.parse(fs.readFileSync(path.join(__dirname, 'pesos.json'), 'utf8'));
const mb = kb => (kb / 1000).toFixed(2).replace('.', ',');
const html = `<!doctype html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Adivina adivinador · 2.º M03 · Pulido</title>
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
.grid.fondos{grid-template-columns:2fr 1fr 1fr;row-gap:24px;align-items:start}.fondos figure:not(:first-child) .abrir{background:#bfe6cf;padding:12%}
.v .grid.fondos{max-width:1100px;grid-template-columns:1fr 1fr 1fr}
.fondos p{margin-top:9px;font-size:14px}
#nota{padding:17px 0;color:#3c6561;max-width:92ch}
footer{border-top:1px solid var(--linea);padding:15px 0 26px;font-size:14px;color:#3c6561}
footer li{margin:4px 0}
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
<div><p class="tipo">2.º grado · Lengua · M03 · Pulido con el kit (207) · Escenario C, Sol del palmar</p><h1>Adivina adivinador</h1></div>
<div class="peso"><b>${mb(peso.despues.total)} MB, antes ${mb(peso.antes.total)}</b>Precarga del módulo · ${peso.despues.archivos} archivos</div>
</div></header>
<main class="wrap">
<nav class="flex" aria-label="Modo de revisión">
<div class="pest"><button class="btn" id="recorrido">Antes y después</button><button class="btn" id="paisajes">Provisorio</button></div>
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
<footer><ul>
<li><b>Parado, la escena ocupa la pantalla.</b> El estero se pinta con el lienzo vertical del kit, de arriba hasta el pie, y la escena se amplía entre 1,5 y 2 veces sobre el foco de cada pantalla (en la actividad 5, 1,2 para que entren las dos listas). Las piezas conservan sus coordenadas: al girar el celular no se reinicia nada.</li>
<li><b>La enredadera</b> ya no es un telón: son guías de mburucuyá que cuelgan de una rama, en dos planos, con huecos por donde se ve el estero, hojas de tres lóbulos, zarcillos, frutos verdes y flores con su corona.</li>
<li><b>Las decisiones están en la escena.</b> El versito y sus dos respuestas son carteles de papel atados a la enredadera; las listas de Mbyja son tablitas en dos escaleras de liana que cuelgan del ombú y dejan a la vista el tronco y a Mbyja.</li>
<li><b>Escenario C, Sol del palmar</b> (decisión de Isaac), fijo en el módulo. El suelo de C pasó de dorado a pastizal húmedo con el mismo arreglo de 2.º M1 (<code>js/escenario-camalotal.js</code> del commit a39dba5): solo cambia el valor de C en la paleta de la vegetación, en el borde del pasto y en el degradé del agua.</li>
<li><b>Provisorio</b> (pestaña aparte): Yvy de espaldas y Tatarendy en vuelo. Siguen sin aprobar Yvy, la garza y los redibujos de integración.</li>
<li>La precarga quedó en ${mb(peso.despues.total)} MB (antes ${mb(peso.antes.total)}): ${peso.antes.archivos} → ${peso.despues.archivos} archivos. Las capturas se tomaron con el juego en modo de prueba y se comprimieron solo para esta lámina.</li>
</ul></footer>
</main>
<dialog id="detalle" aria-label="Captura ampliada">
<div class="flex"><span id="pieFoto"></span><button id="otra">Comparar</button><button id="cerrar">Cerrar</button></div>
<img id="foto" alt="">
</dialog>
<script>
const pantallas=${JSON.stringify(pantallas)};
const fondos=${JSON.stringify(fondos)};
const $=id=>document.getElementById(id);
let modo='recorrido', vert=matchMedia('(max-width:820px)').matches, i=0, abierta=null;
const lista=()=>modo==='recorrido'?pantallas:fondos;
function figura(rotulo,texto,src,alt,k){
  return '<figure><figcaption><b>'+rotulo+'</b>'+(modo==='recorrido'?texto:'')+'</figcaption><button class="abrir" data-k="'+k+'" aria-label="Ampliar: '+alt+'"><img alt="'+alt+'" src="'+src+'"></button>'+(modo==='recorrido'?'':'<p>'+texto+'</p>')+'</figure>';
}
function pintar(){
  const L=lista(); i=Math.max(0,Math.min(L.length-1,i)); const v=vert?1:0, p=L[i];
  document.body.className=vert?'v':'';
  [['recorrido',modo==='recorrido'],['paisajes',modo==='paisajes'],['horizontal',!vert],['vertical',vert]].forEach(([id,on])=>$(id).setAttribute('aria-pressed',on));
  $('indice').innerHTML=L.map((q,n)=>'<option value="'+n+'"'+(n===i?' selected':'')+'>'+(n+1)+'. '+(modo==='recorrido'?(q[0]?q[0]+' · ':'')+q[1]:q[0])+'</option>').join('');
  $('anterior').disabled=i===0; $('siguiente').disabled=i===L.length-1;
  if(modo==='recorrido'){
    $('paso').textContent=(p[0]||'Juego')+' · '+(i+1)+' de '+L.length; $('titulo').textContent=p[1];
    $('pares').className='grid';
    $('pares').innerHTML=figura('Antes','Rearmado con el kit, fondo neutro',p[2][v],'Antes: '+p[1],0)+figura('Después','Pulido, Sol del palmar',p[3][v],'Después: '+p[1],1);
    $('nota').textContent='Tocá una captura para ampliarla. Con las flechas del teclado pasás de pantalla.';
  } else {
    $('paso').textContent='Provisorio hasta que Isaac lo apruebe · '+(i+1)+' de '+L.length; $('titulo').textContent=p[0];
    $('pares').className='grid fondos';
    $('pares').innerHTML=p[1].map((f,k)=>figura(f[0],f[1],f[2][v],p[0]+', '+f[0],k)).join('');
    $('nota').textContent='Las dos poses están en uso en el juego, pero no forman parte del kit: quedan a revisión.';
  }
}
function fotos(){ const v=vert?1:0, p=lista()[i]; return modo==='recorrido'?[['Antes',p[2][v]],['Después',p[3][v]]]:p[1].map(f=>[f[0],f[2][v]]); }
function abrir(k){ abierta=k; const F=fotos(); $('foto').src=F[k][1]; $('pieFoto').textContent=F[k][0]+' · '+(modo==='recorrido'?lista()[i][1]:lista()[i][0]); if(!$('detalle').open) $('detalle').showModal(); }
$('pares').addEventListener('click',e=>{ const b=e.target.closest('.abrir'); if(b) abrir(+b.dataset.k); });
$('otra').onclick=()=>abrir((abierta+1)%fotos().length);
$('cerrar').onclick=()=>$('detalle').close();
$('foto').onclick=()=>abrir((abierta+1)%fotos().length);
$('recorrido').onclick=()=>{modo='recorrido';i=0;pintar()}; $('paisajes').onclick=()=>{modo='paisajes';i=0;pintar()};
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
