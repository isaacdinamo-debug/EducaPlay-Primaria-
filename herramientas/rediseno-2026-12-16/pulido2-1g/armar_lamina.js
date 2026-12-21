// Arma la lámina autónoma del pulido 2 de 1.º M1, M2 y M3 (item 207): antes (d4d77b2) y después
// de las pantallas tocadas a 390, 768, 1024 y 1366 px. Todo va en base64: se abre con doble clic, sin servidor.
//   node herramientas/rediseno-2026-12-16/pulido2-1g/armar_lamina.js <capturas-antes> <capturas-despues>
// Las carpetas salen de capturar.js (el «antes», en una copia del commit anterior). datos.json trae pesos y pruebas.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const RAIZ = path.resolve(__dirname, '../../..');
const [ANTES, DESPUES] = process.argv.slice(2).map(p => path.resolve(p));
const D = JSON.parse(fs.readFileSync(path.join(__dirname, 'datos.json'), 'utf8'));
const webp = png => 'data:image/webp;base64,' + execFileSync('cwebp', ['-quiet', '-m', '6', '-q', '72', png, '-o', '-'], { maxBuffer: 1 << 26 }).toString('base64');
const b64 = (f, tipo) => `data:${tipo};base64,` + fs.readFileSync(path.join(RAIZ, f)).toString('base64');
const P = 'provisorio';
const MODULOS = [
  ['m1', '1.º M1 · Tesoros en el Iberá', 'Matemática', 'El lienzo se pinta con la proporción de la pantalla: ya no se estira ni se recorta en tablet. Los primeros planos son más livianos (una palmera grande y otra chica por lado). En vertical el monte baja y el palmar llena el cielo.', [
    ['portada', 'Portada', 'Las letras de la bajada y del chip quedan en 16 px reales o más.'],
    ['P1-02', 'Actividad 1 · El nido', 'Bordes más livianos en 1366; en tablet el palmar llena el cuadro sin estirarse.'],
    ['P1-03', 'Actividad 1 · Tablero de frutos', 'Las crías ya no se pisan: la fila de atrás se posa 11 px más arriba, en el borde de atrás del nido, y la de adelante baja 4. probar_fase_b.js pasa en los siete tamaños.'],
    ['P2-01', 'Actividad 2 · El ceibo', 'El ceibo queda libre de palmeras a los costados en pantalla ancha.'],
    ['P5-01', 'Actividad 5 · El nido de la guacamaya', 'En vertical Tatarendy se posa un poco más a la izquierda (x 430 en vez de 496): en 360 × 640 el botón LISTO lo tapaba.'],
    ['fin', 'Final', 'La frase final no baja de 16 px reales.']]],
  ['m2', '1.º M2 · Una pista, una aventura', 'Lengua', 'Mismo lienzo con la proporción de la pantalla y primeros planos livianos. En tablet apaisada el paisaje termina donde termina la escena (antes asomaba una franja de pasto debajo de los subtítulos).', [
    ['portada', 'Portada', 'El chip y la bajada, legibles en celular.'],
    ['P2-02', 'Actividad 2 · Memoria de huellas', 'En vertical las tarjetas crecen hasta llenar el lugar libre, y su texto queda en 16 px reales.'],
    ['P2-03', 'Actividad 2 · ¿Cuál es la huella?', 'En vertical las tarjetas son más altas para que el nombre entre a 16 px reales.'],
    ['P3-02', 'Actividad 3 · Armar la palmera', 'Las fichas de isla, orilla y camalote pasan del agua celeste y la arena a la paleta de C: agua #3f8f97, brillo #ffd27a, pastizal #dbe36c con borde #5fa348.', P],
    ['P5-01', 'Actividad 5 · La isla de las palmeras', 'Mismo armado; el lienzo ya no se estira.'],
    ['P5-02', 'Actividad 5 · Los candidatos', 'En vertical las tres tarjetas crecen y su texto pasa a 16 px reales o más.']]],
  ['m3', '1.º M3 · El viaje de Itá', 'Matemática', 'El lienzo se pinta con la proporción de la capa (antes se estiraba hasta un 61 % en tablet) y, en tablet apaisada, el cielo sigue hasta arriba en lugar de las franjas verdes. En vertical, las escenas de agua suman palmeras sobre los embalsados de los costados.', [
    ['portada', 'Portada', 'JUGAR y los demás nombres de botón, en 16 px reales o más.'],
    ['orilla', 'La orilla', 'Sin franjas en 1024 × 768; bordes más livianos en 1366.'],
    ['ranitas', 'Las ranitas', 'En vertical el palmar sube y ocupa el cielo.', P],
    ['cuadros', 'Los cuadros y la suma', 'En vertical los tres cuadros se apilan agrandados (antes quedaban en fila, con letras de 7 px); el que se está escribiendo queda solo y más grande.'],
    ['niebla', 'La niebla', 'Mismo armado sobre el lienzo nuevo.'],
    ['final', 'Final', 'Libreta y cartel legibles en celular.']]]
];
let n = 0;
const TAM = { 390: '390 × 844', 768: '768 × 1024', 1024: '1024 × 768', 1366: '1366 × 768' };
const fig = (dir, m, id, w, rot) => { n++; return `<figure class="v${w}"><figcaption><b>${rot}</b> ${TAM[w]}</figcaption><button class="abrir"><img loading="lazy" src="${webp(path.join(dir, `${m}-${id}-${w}.png`))}" alt="${rot}, ${w} px"></button></figure>`; };
const secciones = MODULOS.map(([m, titulo, area, bajada, pant]) => `<section id="${m}"><div class="wrap"><p class="tipo">${area}</p><h2>${titulo}</h2><p class="bajada">${bajada}</p>
${pant.map(([id, t, nota, prov]) => `<article><h3>${t}${prov ? ' <span class="prov">Provisorio</span>' : ''}</h3><p>${nota}</p><p class="fila">Antes · d4d77b2</p><div class="par">${[390, 768, 1024, 1366].map(w => fig(ANTES, m, id, w, 'Antes')).join('')}</div><p class="fila">Después · pulido 2</p><div class="par">${[390, 768, 1024, 1366].map(w => fig(DESPUES, m, id, w, 'Después')).join('')}</div></article>`).join('\n')}</div></section>`).join('\n');
const kb = b => (b / 1000).toFixed(0), signo = d => (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d / 1000).toFixed(1).replace('.', ',') + ' KB';
const html = `<!doctype html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pulido 2 de 1.º M1, M2 y M3 · antes y después</title>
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
.par{display:grid;grid-template-columns:462fr 750fr 1333fr 1779fr;gap:12px;align-items:start}
.fila{font-family:Grandstander,sans-serif;font-weight:700;margin:12px 0 6px}
figcaption{font-size:13px;margin-bottom:6px;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
figcaption b{font-size:14px;background:#e4e8de;padding:5px 10px 3px;border-radius:20px}
.fila+.par figcaption b{background:#e4e8de}article .fila:nth-of-type(3)+.par figcaption b{background:#ffd98a}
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
@media(max-width:900px){.par{grid-template-columns:1fr 1fr}}
</style>
</head>
<body>
<header><div class="wrap"><p class="tipo">Item 207 · pulido 2 de 1.º · ${D.fecha}</p><h1>Pulido 2 de 1.º M1, M2 y M3 · Sol del palmar</h1>
<p>Bordes más livianos en pantalla ancha, escena que llena la pantalla en vertical y en tablet (sin estirar ni recortar el lienzo), fichas de agua de 1.º M2 en la paleta de C, crías separadas en 1.º M1 y letras de 16 px reales como mínimo. Textos, consignas y orden, sin cambios.</p></div></header>
<nav><div class="wrap"><a href="#resumen">Resumen</a><a href="#m1">1.º M1</a><a href="#m2">1.º M2</a><a href="#m3">1.º M3</a></div></nav>
<section id="resumen"><div class="wrap"><h2>Qué cambió y cómo se probó</h2>
<div class="cols">
<div><h3>Escenario</h3><ul>${D.escenario.map(t => `<li>${t}</li>`).join('')}</ul></div>
<div><h3>Provisorio, hasta que Isaac lo apruebe</h3><ul>${D.provisorio.map(t => `<li>${t}</li>`).join('')}</ul></div>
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
