// Arma la lámina autónoma del PULIDO 2 de 2.º M03 (item 207): antes (commit 5e2f904) y después de cada momento a 390 × 844,
// 768 × 1024, 1024 × 768 y 1366 × 768, con las mediciones de revisar.js. Todo va incorporado en un solo HTML (doble clic, sin servidor).
//   node herramientas/rediseno-2026-12-16/pulido2-2g-m03/armar_lamina.js <capturas-antes> <capturas-despues> <revision-antes.json> <revision-despues.json>
// Las capturas de antes salen de ../rearmado-2g-m03/capturar.js (VISTAS=390x844,768x1024,820x1180,1024x768,1366x768) en 5e2f904;
// las de después y las dos revisiones, de revisar.js.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { MOMENTOS } = require('../rearmado-2g-m03/capturar.js');
const RAIZ = path.resolve(__dirname, '../../..');
const [ANTES, DESPUES, RA, RD] = process.argv.slice(2).map(p => path.resolve(p));
const ra = JSON.parse(fs.readFileSync(RA, 'utf8')), rd = JSON.parse(fs.readFileSync(RD, 'utf8'));
const ANCHOS = [[390, 844, 'Celular parado'], [768, 1024, 'Tableta parada'], [1024, 768, 'Tableta acostada'], [1366, 768, 'Computadora']];
const webp = (png, w) => 'data:image/webp;base64,' + execFileSync('cwebp', ['-quiet', '-m', '6', '-q', w > 1000 ? '72' : '78', png, '-o', '-'], { maxBuffer: 1 << 26 }).toString('base64');
const b64 = (f, tipo) => `data:${tipo};base64,` + fs.readFileSync(path.join(RAIZ, f)).toString('base64');
const IMG = {}; for (const [w] of ANCHOS) IMG[w] = MOMENTOS.map(([n]) => [webp(path.join(ANTES, `${n}-${w}.png`), w), webp(path.join(DESPUES, `${n}-${w}.png`), w)]);
const peso = JSON.parse(fs.readFileSync(path.join(__dirname, 'pesos.json'), 'utf8'));
const n2 = v => String(v).replace('.', ',');
const K = (r, n, v) => (r[`${n}@${v}`] || {}).K;
const filaK = MOMENTOS.map(([n, id, t]) => { const c = v => { const a = K(ra, n, v), d = K(rd, n, v); return `<td${d > a + .01 ? ' class="sube"' : ''}>${n2(a)} → ${n2(d)}</td>`; }; return `<tr><th>${t}</th>${c('390x844')}${c('768x1024')}${c('820x1180')}</tr>`; }).join('');
const cuenta = (r, v, f) => Object.keys(r).filter(k => k.endsWith('@' + v)).reduce((s, k) => s + f(r[k]), 0);
const chicos = (r, v) => cuenta(r, v, x => x.chicos.length), cortes = (r, v) => Object.keys(r).filter(k => k.endsWith('@' + v) && !k.startsWith('02-') && !k.startsWith('09-') && r[k].fuera.length).length;
const html = `<!doctype html>
<html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Adivina adivinador · 2.º M03 · Pulido 2</title>
<style>
@font-face{font-family:Grandstander;src:url(${b64('modulos/recursos-1g-m01/fuentes/grandstander-700.woff2', 'font/woff2')});font-weight:700}
*{box-sizing:border-box}
:root{--tinta:#103f40;--osc:#12665e;--miel:#ffcc4c;--lago:#c9ede5;--papel:#fffcf3;--linea:#c1d7d1}
body{margin:0;color:var(--tinta);background:var(--papel);font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
h1,h2,h3,p,figure,ul{margin:0}
h1,h2,h3,.tipo,.btn,figcaption b,th{font-family:Grandstander,sans-serif;font-weight:700;line-height:1.1}
h1{font-size:clamp(28px,3vw,46px)}h2{font-size:clamp(21px,2vw,30px);margin:34px 0 12px}h3{font-size:19px}
header{background:linear-gradient(115deg,#e0f6eb,#b7eced 74%,#94dfd6);border-bottom:1px solid var(--linea)}
.wrap{width:min(94%,1500px);margin:auto}
header .wrap{display:flex;align-items:center;gap:20px;padding:16px 0}
header img{width:92px}
.tipo{font-size:13px;letter-spacing:.08em;text-transform:uppercase;margin-bottom:6px}
.resumen{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}
.caja{border:1px solid var(--linea);border-radius:14px;padding:14px 16px;background:#fff}
.caja h3{margin-bottom:6px}.caja p,.caja li{font-size:15px}.caja ul{padding-left:18px}
.prov{background:#fff4d6;border-color:#e2b84a}
.prov b.sello{display:inline-block;background:var(--miel);border:2px solid var(--tinta);border-radius:8px;padding:1px 8px;font-family:Grandstander;font-size:13px;letter-spacing:.06em;margin-right:6px}
.tabla{overflow:auto;border:1px solid var(--linea);border-radius:14px;background:#fff}
table{border-collapse:collapse;width:100%;font-size:14px}
th,td{padding:6px 10px;text-align:left;border-bottom:1px solid #e3ece8;white-space:nowrap}
thead th{background:var(--lago);position:sticky;top:0}tbody th{font-family:inherit;font-weight:400}
td.sube{background:#e3f6d9;font-weight:700}
nav{position:sticky;top:0;z-index:5;background:var(--papel);display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 0;border-bottom:1px solid var(--linea)}
.pest{display:flex;gap:4px;background:#e5eee8;padding:4px;border-radius:14px;flex-wrap:wrap}
.btn{font-size:15px;padding:8px 14px;border-radius:10px;border:0;background:none;color:inherit;cursor:pointer}
.btn[aria-pressed=true]{background:var(--osc);color:#fff}
.btn:focus-visible,select:focus-visible{outline:3px solid #d27123;outline-offset:2px}
select{font:inherit;border-radius:10px;border:1px solid #8db3a8;background:#fff;padding:8px;max-width:min(360px,70vw)}
.par{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:10px 0 30px;scroll-margin-top:70px}
.par h3{grid-column:1/-1;margin-top:8px}
.v .par{max-width:900px}
figcaption{margin-bottom:6px;font-size:13px}figcaption b{background:#e4e8de;padding:4px 10px 3px;border-radius:20px;font-size:14px}
figure+figure figcaption b{background:var(--lago)}
figure img{display:block;width:100%;height:auto;border-radius:12px;box-shadow:0 0 0 1px #32575060;cursor:zoom-in;background:#addddc}
dialog{border:0;padding:0;background:none;max-width:100vw;max-height:100vh}dialog::backdrop{background:#062c2def}
dialog img{display:block;max-width:98vw;max-height:96vh;cursor:zoom-out}
footer{border-top:1px solid var(--linea);margin-top:20px;padding:14px 0 30px;font-size:14px;color:#3c6561}
@media(max-width:700px){.par{grid-template-columns:1fr 1fr;gap:8px}header img{width:64px}}
</style></head><body>
<header><div class="wrap"><img alt="" src="${b64('arte/kit/personajes/kapi-habla.webp', 'image/webp')}">
<div><p class="tipo">2.º grado · Lengua · M03 · Pulido 2 con el kit (207) · Escenario C, Sol del palmar</p><h1>Adivina adivinador</h1>
<p>Antes: commit 5e2f904. Después: este pulido. Capturas del juego en modo de prueba a 390 × 844, 768 × 1024, 1024 × 768 y 1366 × 768.</p></div></div></header>
<main class="wrap">
<h2>Qué cambió</h2>
<div class="resumen">
<div class="caja"><h3>Tabletas paradas</h3><p>La escena ya no queda en 1,5: se amplía todo lo que deja el alto (hasta ${n2(K(rd, '01-portada', '820x1180'))} en 820 × 1180 y ${n2(K(rd, '01-portada', '768x1024'))} en 768 × 1024). Los carteles van sobre el cielo de la escena, debajo de los botones, y el título de la portada ya no queda detrás de PAUSAR y SONIDO.</p></div>
<div class="caja"><h3>Actividad 2 y actividad 5, parado</h3><p>A2 pasa de 1,5 a 1,8: los seis escondites se juntan en dos filas de profundidad (orilla y pasto), el tronco de la derecha ya no se corta y el yacaré sale donde se asomaba. A5 pasa de 1,2 a 1,7: el ombú, Kapi, Yvy y Mbyja se ven más grandes entre las dos listas.</p></div>
<div class="caja"><h3>Textos de 16 px en el celular</h3><p>En 390 × 844 quedaban ${chicos(ra, '390x844')} textos por debajo de 16 px (rótulos de las listas a 12, palabras del tronco a 8, nombres de las respuestas a 10, carteles de las claves a 9–13). Ahora quedan ${chicos(rd, '390x844')}. Las palabras que riman se apilan de a dos debajo de sus luciérnagas, y las tres respuestas de «¿Quién soy?» ocupan el ancho con el nombre legible.</p></div>
<div class="caja"><h3>Todos en cuadro</h3><p>Momentos con un personaje o un escondite cortado por el borde, parado: ${cortes(ra, '390x844') + cortes(ra, '768x1024') + cortes(ra, '820x1180')} antes, ${cortes(rd, '390x844') + cortes(rd, '768x1024') + cortes(rd, '820x1180')} ahora (Morotí en P1-03 y P1-04, el tronco de A2, Tatarendy y su percha en A4, Yvy y Tatarendy en A5). No se cuentan las entradas y salidas caminando.</p></div>
<div class="caja"><h3>Tableta acostada (1024 × 768)</h3><p>Los rótulos de los botones (PAUSAR, SONIDO, VOZ, AYUDA, CONTINUAR, ESCUCHAR DE NUEVO), las palabras de las luciérnagas y los carteles de las frutas ya no bajan de 16 px de pantalla: antes quedaban en 11–14 px. En 1366 no cambian.</p></div>
<div class="caja"><h3>Palmeras en 1366</h3><p>Acostado queda una palmera baja por borde en lugar de dos altas: no cargan los costados ni quedan detrás de PAUSAR, SONIDO y VOZ. Es una opción nueva y optativa del lienzo compartido (<code>opciones.palmeras</code>); 1.º M3 no cambia y los colores de C no se tocaron.</p></div>
<div class="caja prov"><h3>Provisorio y a aprobar</h3><ul>
<li><b class="sello">PROVISORIO</b>No dibujé personajes, poses ni piezas nuevas en este pulido.</li>
<li><b class="sello">A APROBAR</b>Composición nueva, con piezas del kit a su escala: los escondites de A2 en dos filas, las palabras del tronco apiladas de a dos, las respuestas de «¿Quién soy?» a lo ancho y una palmera por borde en acostado.</li>
<li>Siguen provisorios y sin tocar: Yvy de espaldas, Tatarendy en vuelo (<code>tata-vuelo.webp</code>), Yvy, la garza y los redibujos de integración de 1.º M1.</li></ul></div>
<div class="caja"><h3>Lo que no quedó</h3><ul>
<li>Celular bajo (360 × 640): el texto corrido sube de 12 a 14 px, no a 16; las opciones de A5 siguen en 13 px y los nombres de «¿Quién soy?» en 9 px. No entra más sin rehacer esas dos pantallas.</li>
<li>Tableta acostada (1024 × 768): el juego mantiene su cuadro de 1280 × 640 con franjas arriba y abajo (no se estira). Las opciones de A5 quedan en 15,6 px.</li>
<li>En 820 × 1180 el yacaré de P2-03 roza el borde 4 px mientras se hunde y se va (es su salida, ya casi transparente).</li>
<li>A4 parado sigue en 1,5 (el tronco ocupa todo el ancho).</li></ul></div>
<div class="caja"><h3>Peso y pruebas</h3><p>Precarga del módulo: ${n2((peso.antes.total / 1000).toFixed(2))} MB → ${n2((peso.despues.total / 1000).toFixed(2))} MB, ${peso.despues.archivos} archivos (sin imágenes nuevas). Código propio dentro del presupuesto de 450 KB. ${peso.pruebas}</p></div>
</div>
<h2>Aumento de la escena parada, por pantalla</h2>
<div class="tabla"><table><thead><tr><th>Pantalla</th><th>390 × 844</th><th>768 × 1024</th><th>820 × 1180</th></tr></thead><tbody>${filaK}</tbody></table></div>
<h2>Antes y después</h2>
<nav aria-label="Tamaño de pantalla"><div class="pest">${ANCHOS.map(([w, h, t]) => `<button class="btn" data-w="${w}">${t} · ${w} × ${h}</button>`).join('')}</div>
<select id="indice" aria-label="Ir a una pantalla">${MOMENTOS.map(([n, , t], i) => `<option value="${i}">${i + 1}. ${t}</option>`).join('')}</select></nav>
<div id="pares"></div>
<footer>Las capturas se comprimieron solo para esta lámina. Mediciones: <code>herramientas/rediseno-2026-12-16/pulido2-2g-m03/revisar.js</code>.</footer>
</main>
<dialog id="lupa"><img alt=""></dialog>
<script>
const IMG=${JSON.stringify(IMG)}, TIT=${JSON.stringify(MOMENTOS.map(m => m[2]))};
const pares=document.getElementById('pares'), lupa=document.getElementById('lupa');
function ver(w){ document.querySelectorAll('.btn').forEach(b=>b.setAttribute('aria-pressed', b.dataset.w==w)); pares.className=w<1000?'v':'';
  pares.innerHTML=TIT.map((t,i)=>'<section class="par" id="m'+i+'"><h3>'+(i+1)+'. '+t+'</h3><figure><figcaption><b>Antes</b></figcaption><img loading="lazy" alt="Antes: '+t+'" src="'+IMG[w][i][0]+'"></figure><figure><figcaption><b>Después</b></figcaption><img loading="lazy" alt="Después: '+t+'" src="'+IMG[w][i][1]+'"></figure></section>').join(''); }
document.querySelectorAll('.btn').forEach(b=>b.onclick=()=>ver(+b.dataset.w));
document.getElementById('indice').onchange=e=>document.getElementById('m'+e.target.value).scrollIntoView();
pares.onclick=e=>{ if(e.target.tagName==='IMG'){ lupa.firstChild.src=e.target.src; lupa.showModal(); } }; lupa.onclick=()=>lupa.close();
ver(390);
</script></body></html>`;
fs.writeFileSync(path.join(__dirname, 'index.html'), html);
console.log('lámina:', path.join(__dirname, 'index.html'), (html.length / 1048576).toFixed(1) + ' MB');
