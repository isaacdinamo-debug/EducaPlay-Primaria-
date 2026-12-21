// Arma la lámina autónoma de Sol del palmar en 1.º M1, M2 y M3 (item 207): antes (fondo neutro) y después (dirección C)
// de las pantallas principales a 390 × 844 y 1366 × 768. Todo va en base64: se abre con doble clic, sin servidor.
//   node herramientas/rediseno-2026-12-16/palmar-1g/armar_lamina.js <capturas-antes> <capturas-despues>
// Las carpetas salen de capturar.js (el «antes», en una copia del commit anterior). datos.json trae pesos y pruebas.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const RAIZ = path.resolve(__dirname, '../../..');
const [ANTES, DESPUES] = process.argv.slice(2).map(p => path.resolve(p));
const D = JSON.parse(fs.readFileSync(path.join(__dirname, 'datos.json'), 'utf8'));
const webp = png => 'data:image/webp;base64,' + execFileSync('cwebp', ['-quiet', '-m', '6', '-q', '78', png, '-o', '-'], { maxBuffer: 1 << 26 }).toString('base64');
const b64 = (f, tipo) => `data:${tipo};base64,` + fs.readFileSync(path.join(RAIZ, f)).toString('base64');
const P = 'provisorio';
const MODULOS = [
  ['m1', '1.º M1 · Tesoros en el Iberá', 'Matemática', 'Usaba las capas WebP neutras del kit (cielo crema, estero, agua celeste, pastizal). Ahora pinta el lienzo de Sol del palmar; la costa queda a la misma altura que antes, así nadie cambió de lugar.', [
    ['portada', 'Portada', 'El título conserva su filete claro y la bajada su placa: se leen sobre el cielo cálido.'],
    ['P1-02', 'Actividad 1 · El nido', 'La rama, el nido y los vecinos son los del kit, sin cambios. Las palmeras del palmar enmarcan los costados.'],
    ['P1-03', 'Actividad 1 · Tablero de frutos', 'En los tableros la costa sube: queda una franja de laguna arriba y el resto es pastizal húmedo para apoyar las piezas. Los camalotes sólo se dibujan si entran en el agua.'],
    ['P2-01', 'Actividad 2 · El ceibo', 'El reflejo del embalsado donde se posa Tatarendy pasó de celeste a la luz cálida del agua.', P],
    ['P3-02', 'Actividad 3 · Tarjetas', 'Las tarjetas claras son el único foco sobre el agua.'],
    ['P4-01', 'Actividad 4 · Libreta', 'Mismo armado; cambia el escenario.'],
    ['fin', 'Final', 'El ocaso ya lo trae el escenario: se quitó el velo naranja que se sumaba encima.']]],
  ['m2', '1.º M2 · El morral perdido', 'Lengua', 'Usaba las mismas capas WebP neutras. Ahora pinta el lienzo y sus tres escenas propias (pastizal visto desde arriba, palmar y cámara que sube) toman la paleta de C.', [
    ['portada', 'Portada', 'Título con filete claro y bajada en placa.'],
    ['P1-01', 'Actividad 1 · Tatarendy cuenta', 'El árbol y el arbusto del kit se apoyan en el pastizal del palmar.'],
    ['P1-03', 'Actividad 1 · El pastizal desde arriba', 'Vista propia del juego: el pasto tomó el verde del palmar y las lagunas el verde agua de la orilla (antes, celeste).', P],
    ['P2-02', 'Actividad 2 · Memoria de huellas', 'Las tarjetas de madera se leen contra el agua cálida.'],
    ['P3-02', 'Actividad 3 · Yvoty', 'Tres personajes apoyados, con su sombra de contacto.'],
    ['P5-01', 'Actividad 5 · La isla de las palmeras', 'Se quitó el velo celeste de arriba; cuando la cámara sube por la palmera, el paisaje baja con la escena.', P],
    ['P5-03', 'Actividad 5 · Los dos caminos', 'Escena propia: el cielo crema pasó al degradé del palmar y el suelo al pastizal de C, sin WebP.', P],
    ['fin', 'Final', 'Título y bajada sobre placa clara.']]],
  ['m3', '1.º M3 · El viaje de Itá', 'Matemática', 'Ya pintaba el lienzo, con el valor «neutro». Ahora el valor de fábrica es C, con el suelo de estero de 2.º M1.', [
    ['portada', 'Portada', 'El título mantiene el filete claro.'],
    ['orilla', 'La orilla', 'Kapi parado en pastizal húmedo, con camalotes en el agua y palmeras a los costados: no se lee arena.'],
    ['ranitas', 'Las ranitas', 'El camalote y las ranitas siguen siendo el foco; el sol queda atrás, a la derecha.'],
    ['patitos', 'Los patitos', 'Mismo armado.'],
    ['cuadros', 'Los cuadros y la suma', 'Los cuadros y los signos van sobre papel claro.'],
    ['niebla', 'La niebla', 'La niebla desatura el mismo paisaje.'],
    ['final', 'Final', 'Cartel y libreta sobre papel claro.']]]
];
let n = 0;
const fig = (dir, m, id, w, rot) => { n++; return `<figure class="v${w}"><figcaption><b>${rot}</b> ${w === 390 ? '390 × 844' : '1366 × 768'}</figcaption><button class="abrir"><img loading="lazy" src="${webp(path.join(dir, `${m}-${id}-${w}.png`))}" alt="${rot}, ${w} px"></button></figure>`; };
const secciones = MODULOS.map(([m, titulo, area, bajada, pant]) => `<section id="${m}"><div class="wrap"><p class="tipo">${area}</p><h2>${titulo}</h2><p class="bajada">${bajada}</p>
${pant.map(([id, t, nota, prov]) => `<article><h3>${t}${prov ? ' <span class="prov">Provisorio</span>' : ''}</h3><p>${nota}</p><div class="par">${fig(ANTES, m, id, 1366, 'Antes · neutro')}${fig(DESPUES, m, id, 1366, 'Después · Sol del palmar')}${fig(ANTES, m, id, 390, 'Antes')}${fig(DESPUES, m, id, 390, 'Después')}</div></article>`).join('\n')}</div></section>`).join('\n');
const kb = b => (b / 1000).toFixed(0), signo = d => (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d / 1000).toFixed(1).replace('.', ',') + ' KB';
const html = `<!doctype html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sol del palmar en 1.º M1, M2 y M3 · antes y después</title>
<style>
@font-face{font-family:Grandstander;src:url(${b64('modulos/recursos-1g-m01/fuentes/grandstander-700.woff2', 'font/woff2')});font-weight:700}
*{box-sizing:border-box}
:root{--tinta:#103f40;--osc:#12665e;--miel:#ffcc4c;--papel:#fffcf3;--linea:#c9d9cf}
body{margin:0;color:var(--tinta);background:var(--papel);font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
h1,h2,h3,p,figure,ul{margin:0}
h1,h2,h3,.tipo,figcaption b,.prov,nav a,th{font-family:Grandstander,sans-serif;font-weight:700;line-height:1.1}
h1{font-size:clamp(28px,3.2vw,48px);text-wrap:balance}
h2{font-size:clamp(24px,2.3vw,34px)}
h3{font-size:20px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.wrap{width:min(94%,1560px);margin:auto}
header{background:linear-gradient(#a178ae,#fc8d70 58%,#ffcf68);color:#fffbef;padding:34px 0 30px}
header h1{text-shadow:0 2px 0 #5b3a5a}
header p:not(.tipo){max-width:75ch;margin-top:10px;font-size:18px;color:#3a2338;background:#fffbefd9;border-radius:14px;padding:10px 14px}
.tipo{font-size:14px;letter-spacing:.08em;text-transform:uppercase;color:var(--osc)}
header .tipo{color:#fffbef}
nav{position:sticky;top:0;z-index:5;background:var(--papel);border-bottom:1px solid var(--linea)}
nav .wrap{display:flex;gap:8px;padding:10px 0;flex-wrap:wrap}
nav a{color:var(--tinta);text-decoration:none;padding:9px 14px 7px;border-radius:12px;background:#e5efe6}
nav a:hover,nav a:focus-visible{background:var(--miel);outline:none}
section{scroll-margin-top:56px;padding:34px 0;border-bottom:1px solid var(--linea)}
.bajada{max-width:85ch;margin:8px 0 6px}
article{margin-top:26px}
article>p{max-width:95ch;margin:4px 0 10px}
.par{display:grid;grid-template-columns:1366fr 1366fr 474fr 474fr;gap:12px;align-items:start}
figcaption{font-size:13px;margin-bottom:6px;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
figcaption b{font-size:14px;background:#e4e8de;padding:5px 10px 3px;border-radius:20px}
figure:nth-child(even) figcaption b{background:#ffd98a}
.abrir{display:block;width:100%;padding:0;border:0;background:none;border-radius:12px;overflow:hidden;box-shadow:0 0 0 1px #32575060,0 6px 13px -7px #143a3a42;cursor:zoom-in}
.abrir:focus-visible{outline:3px solid #d27123;outline-offset:3px}
.abrir img{display:block;width:100%;height:auto}
.prov{font-size:13px;letter-spacing:.06em;text-transform:uppercase;background:#ffcc4c;color:#3b2a00;padding:5px 9px 3px;border-radius:8px}
.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:26px;margin-top:16px}
li{margin:5px 0}
ul{padding-left:20px}
table{border-collapse:collapse;width:100%;font-size:15px;margin-top:8px}
th,td{text-align:left;padding:7px 10px;border-bottom:1px solid var(--linea);vertical-align:top}
th{font-size:14px}
.ok{color:#17693a;font-weight:700}.mal{color:#8a4b00;font-weight:700}
dialog{border:0;padding:0;background:#102a2bf2;max-width:100vw;max-height:100vh;width:100vw;height:100vh}
dialog img{width:100%;height:100%;object-fit:contain;cursor:zoom-out}
@media(max-width:900px){.par{grid-template-columns:1fr 1fr}.par .v390{max-width:260px}}
</style>
</head>
<body>
<header><div class="wrap"><p class="tipo">Item 207 · rediseño de 1.º · ${D.fecha}</p><h1>Sol del palmar en 1.º M1, M2 y M3</h1>
<p>El escenario de toda Primaria es la dirección C. Se terminan los fondos neutros: en los tres módulos de 1.º lo que se ve es el palmar al atardecer, con el suelo leído como estero (pastizal húmedo, embalsado, agua y camalotes). Textos, consignas y orden, sin cambios.</p></div></header>
<nav><div class="wrap"><a href="#resumen">Resumen</a><a href="#m1">1.º M1</a><a href="#m2">1.º M2</a><a href="#m3">1.º M3</a></div></nav>
<section id="resumen"><div class="wrap"><h2>Qué cambió y cómo se probó</h2>
<div class="cols">
<div><h3>Escenario</h3><ul>
<li>El suelo de C usa exactamente el arreglo de 2.º M1 (a39dba5): paleta de plantas, borde y degradé del agua. Cielo, sol, nubes y siluetas, sin tocar.</li>
<li>1.º M3 ya pintaba el lienzo: sólo cambió el valor de fábrica, de neutro a C.</li>
<li>1.º M1 y M2 usaban capas WebP neutras del kit, sin versión C. Pasaron al mismo lienzo que 1.º M3 y 2.º M1: no se agrega ninguna imagen y la precarga baja.</li>
<li>El mecanismo <code>data-paisaje</code> sigue en el código (neutro, A, B, C); el valor de fábrica es C.</li>
<li>La costa cae a la misma altura que tenía en cada pantalla: ningún personaje ni pieza cambió de lugar ni de escala.</li>
<li>Nubes, aves, brillos, camalotes y pastos se mueven apenas; con «reducir movimiento» quedan quietos.</li></ul></div>
<div><h3>Provisorio, hasta que Isaac lo apruebe</h3><ul>
<li>No se dibujó ningún personaje ni pieza nueva.</li>
<li>1.º M2 · el pastizal visto desde arriba: verde del palmar y lagunas verde agua.</li>
<li>1.º M2 · el palmar de «Los dos caminos»: cielo y suelo con la paleta de C.</li>
<li>1.º M2 · la cámara que sube por la palmera: el paisaje baja con la escena y arriba sigue el violeta del cielo.</li>
<li>1.º M1 · el reflejo del embalsado de apoyo: de celeste a luz cálida.</li>
<li>Los redibujos de integración de 1.º M1 siguen sin aprobar y no se tocaron.</li></ul></div>
<div><h3>Precarga</h3><table><tr><th>Módulo</th><th>Antes</th><th>Después</th><th>Diferencia</th></tr>
${D.pesos.map(([m, a, d]) => `<tr><td>${m}</td><td>${kb(a)} KB</td><td>${kb(d)} KB</td><td>${signo(d - a)}</td></tr>`).join('')}</table>
<p style="margin-top:8px;font-size:14px">${D.notaPesos}</p></div>
<div><h3>Pruebas</h3><table><tr><th>Prueba</th><th>Resultado</th></tr>
${D.pruebas.map(([p, ok, r]) => `<tr><td>${p}</td><td><span class="${ok ? 'ok' : 'mal'}">${ok ? 'En verde' : 'Con fallas'}</span> · ${r}</td></tr>`).join('')}</table></div>
</div></div></section>
${secciones}
<dialog id="lupa"><img alt=""></dialog>
<script>
const lupa=document.getElementById('lupa'),grande=lupa.querySelector('img');
document.addEventListener('click',e=>{const b=e.target.closest('.abrir');if(b){const i=b.querySelector('img');grande.src=i.src;grande.alt=i.alt;lupa.showModal()}else if(e.target.closest('dialog'))lupa.close()});
</script>
</body>
</html>`;
const sal = path.join(__dirname, 'index.html');
fs.writeFileSync(sal, html);
console.log(sal, (fs.statSync(sal).size / 1e6).toFixed(2) + ' MB', n + ' capturas');
