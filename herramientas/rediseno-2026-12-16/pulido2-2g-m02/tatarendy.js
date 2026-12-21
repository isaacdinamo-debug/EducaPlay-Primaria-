// Tatarendy, la guacamaya roja: pieza PROVISORIA del kit (item 207, pulido 2 de 2.º M02).
//   node herramientas/rediseno-2026-12-16/pulido2-2g-m02/tatarendy.js [carpeta-de-prueba]
// Dibuja los cuadros en SVG con el trazo del kit (contorno marrón grueso, color plano, ojo grande con brillo)
// y exporta dos tiras a arte/kit/personajes/:
//   tatarendy-posada.webp  5 cuadros de 480 × 400: quieta, habla, parpadea, alas arriba, alas abiertas
//   tatarendy-vuelo.webp   3 cuadros de 640 × 480: alas arriba, alas al medio, alas abajo
// Escala: posada mide 348 px de la coronilla a las patas = 75 unidades del kit (Kapi de pie, 464 px = 100).
// En vuelo el cuerpo conserva ese tamaño. Con una carpeta de prueba deja además los PNG sueltos.
const puppeteer = require('puppeteer-core');
const { execFileSync } = require('child_process');
const path = require('path'), fs = require('fs'), os = require('os');
const RAIZ = path.resolve(__dirname, '../../..');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PRUEBA = process.argv[2] ? path.resolve(process.argv[2]) : null;

const C = { linea: '#4a2b1c', rojo: '#d9442f', rojo2: '#bd3527', amarillo: '#f4c046', amarillo2: '#e2a332', azul: '#3f7cb6', azul2: '#2f6298',
  cara: '#f8eedb', pico: '#f1e0b6', pico2: '#dcc390', pico3: '#3d2b28', pata: '#ea967c', lengua: '#e8796b', iris: '#3a2116' };
const G = 6.5;      // grosor del contorno, como el de Kapi a esta escala
const g = G * .62;  // líneas interiores
const n = v => Math.round(v * 10) / 10;

/* Pluma: pétalo que nace en (x,y) y apunta según el ángulo (0 = arriba, positivo = hacia atrás). */
function pluma(x, y, ang, largo, ancho) {
  return `<path transform="translate(${n(x)} ${n(y)}) rotate(${n(ang)})" d="M0,6C${-ancho},${n(-largo * .25)} ${-ancho},${n(-largo * .86)} 0,${n(-largo)}C${ancho},${n(-largo * .86)} ${ancho},${n(-largo * .25)} 0,6Z"/>`;
}
/* Abanico de plumas a lo largo del brazo del ala. El borde de ataque queda a la izquierda. */
function abanico(L, cuantas, largo, ancho, a0, a1) {
  let s = '';
  for (let i = cuantas - 1; i >= 0; i--) { const t = i / (cuantas - 1), k = 1 - t;      // se dibuja de atrás hacia la punta
    s += pluma(-L * .10 * k + 4, -L * .30 * k, a0 + (a1 - a0) * t, largo * (1 - .42 * t * t), ancho); }
  return s;
}
/* Ala abierta: nace en (0,0) y apunta hacia arriba. Tres capas: plumas azules, amarillas y el hombro rojo.
   Cada capa lleva un solo contorno por fuera; adentro, las plumas se separan con una línea de su tono. */
function capa(plumas, color, tono, grosor) {
  return `<g fill="${C.linea}" stroke="${C.linea}" stroke-width="${grosor * 2}">${plumas}</g><g fill="${color}" stroke="${tono}" stroke-width="${g * .8}">${plumas}</g>`;
}
function ala(L = 230) {
  return capa(abanico(L, 8, L * .72, 21, -6, 84), C.azul, C.azul2, G)
    + capa(abanico(L, 7, L * .44, 19, -4, 86), C.amarillo, C.amarillo2, g)
    + capa(abanico(L, 5, L * .24, 20, -2, 88) + `<path d="M-24,10C-44,-20 -40,-56 -22,-74L10,-66L22,8Z"/>`, C.rojo, C.rojo, g);
}
const girar = (svg, x, y, grados, sx = 1, sy = 1) => `<g transform="translate(${x} ${y}) rotate(${grados}) scale(${sx} ${sy})">${svg}</g>`;

/* Cabeza de perfil mirando a la izquierda, centrada en (0,0): la comparten la posada y el vuelo. */
function cabeza(o = {}) {
  const abre = o.habla ? 15 : 0;
  const ojo = o.cierra
    ? `<circle cx="10" cy="2" r="25" fill="${C.cara}"/><path d="M-12,4Q10,24 32,4" fill="none" stroke="${C.linea}" stroke-width="${G}"/>`
    : `<circle cx="10" cy="2" r="25" fill="#fff" stroke="${C.linea}" stroke-width="${g}"/><circle cx="7" cy="4" r="18.5" fill="${C.iris}"/>`
      + `<circle cx="0" cy="-4" r="6.6" fill="#fff"/><circle cx="14" cy="12" r="2.8" fill="#fff"/>`;
  return `<path d="M-52,-36C-34,-62 14,-64 38,-40C58,-18 54,22 34,40C12,58 -30,56 -50,36Z" fill="${C.cara}" stroke="${C.linea}" stroke-width="${g}"/>`
    + `<path d="M-14,-36Q8,-48 30,-36" fill="none" stroke="${C.linea}" stroke-width="${g}"/>`
    + ojo
    // pico de abajo: baja al hablar y deja ver la lengua
    + `<g transform="rotate(${-abre} -40 30)">`
    + (abre ? `<path d="M-74,26C-70,48 -50,60 -30,48L-34,28Z" fill="${C.pico3}"/><path d="M-66,34C-58,28 -44,30 -38,40C-46,50 -60,46 -66,34Z" fill="${C.lengua}"/>` : '')
    + `<path d="M-76,22C-78,50 -56,70 -32,58C-22,52 -20,38 -26,24Z" fill="${C.pico3}" stroke="${C.linea}" stroke-width="${g}"/></g>`
    // pico de arriba, grande y curvo
    + `<path d="M-42,-44C-84,-52 -112,-18 -106,22C-104,40 -98,54 -88,62C-90,40 -78,26 -56,24C-36,22 -24,6 -28,-18C-30,-30 -34,-40 -42,-44Z" fill="${C.pico}" stroke="${C.linea}" stroke-width="${G}"/>`
    + `<path d="M-100,10C-100,30 -96,44 -90,52C-90,36 -80,24 -62,20C-76,18 -92,16 -100,10Z" fill="${C.pico2}"/>`
    + `<circle cx="-50" cy="-22" r="3.4" fill="${C.linea}"/>`;
}
const CRANEO = 'M-88,-6C-90,-56 -52,-82 -6,-82C44,-82 80,-48 80,0C80,44 50,76 4,78C-42,80 -86,48 -88,-6Z';

function pata(x, y) { // pata vista de tres cuartos, apoyada en y
  return `<g transform="translate(${x} ${y})"><path d="M-9,-40L-9,-12L9,-12L9,-40Z" fill="${C.pata}" stroke="${C.linea}" stroke-width="${g}"/>`
    + `<path d="M-40,-3C-40,-13 -30,-16 -20,-13C-16,-22 -2,-22 2,-13C8,-20 22,-16 24,-7C30,-6 32,2 26,5L-30,5C-38,6 -40,1 -40,-3Z" fill="${C.pata}" stroke="${C.linea}" stroke-width="${G}" stroke-linejoin="round"/>`
    + `<path d="M-19,-12L-17,-3M3,-12L5,-3" fill="none" stroke="${C.linea}" stroke-width="${g}"/></g>`;
}

/* Posada: origen en el centro de las patas, sobre la línea de apoyo. */
function posada(o = {}) {
  const cuerpo = 'M-56,-214C-78,-150 -52,-70 14,-56C70,-46 110,-80 110,-134C110,-196 74,-240 36,-252Z';
  const cola = `<path d="M92,-106L182,-44C192,-36 186,-22 174,-26L72,-76Z" fill="${C.azul}" stroke="${C.linea}" stroke-width="${G}"/>`
    + `<path d="M70,-92L170,-20C180,-10 172,4 160,-2L48,-60Z" fill="${C.rojo}" stroke="${C.linea}" stroke-width="${G}"/>`
    + `<path d="M84,-70L150,-22" fill="none" stroke="${C.rojo2}" stroke-width="${g}"/>`;
  const muslos = 'M-44,-78C-52,-56 -40,-40 -26,-40C-12,-40 -4,-54 -8,-76ZM14,-74C8,-54 20,-38 34,-38C48,-38 56,-52 52,-72Z';
  // silueta única de cuerpo, muslos y cabeza: el contorno va por fuera y no corta el cuello
  const masa = `<path d="${cuerpo}"/><path d="${muslos}"/><path d="${CRANEO}" transform="translate(-22 -266)"/>`;
  const plegada = `<path d="M34,-150L112,-170C132,-138 146,-98 152,-66C138,-60 122,-68 110,-78C106,-68 92,-72 82,-84C76,-76 62,-82 54,-98Z" fill="${C.azul}" stroke="${C.linea}" stroke-width="${G}"/>`
    + `<path d="M84,-88L100,-128M110,-80L122,-124" fill="none" stroke="${C.azul2}" stroke-width="${g}"/>`
    + `<path d="M20,-166C22,-134 40,-106 60,-98C70,-102 74,-110 74,-116C86,-108 100,-112 102,-122C112,-118 122,-124 122,-136C120,-152 114,-168 106,-178Z" fill="${C.amarillo}" stroke="${C.linea}" stroke-width="${g}"/>`
    + `<path d="M22,-208C60,-226 100,-200 112,-158C110,-146 100,-142 92,-148C90,-136 76,-134 68,-144C64,-132 48,-132 42,-144C32,-142 24,-152 22,-164C16,-180 16,-196 22,-208Z" fill="${C.rojo}" stroke="${C.linea}" stroke-width="${G}"/>`;
  const lejana = `<path d="M-58,-190C-76,-160 -74,-120 -56,-98L-44,-112Z" fill="${C.rojo}" stroke="${C.linea}" stroke-width="${G}"/><path d="M-66,-124C-64,-112 -60,-104 -56,-98L-46,-110Z" fill="${C.amarillo}"/>`;
  let detras = lejana, delante = plegada;
  if (o.alas === 'arriba') { detras = girar(ala(188), -34, -190, -34, -1, 1); delante = girar(ala(204), 66, -188, 38); }
  if (o.alas === 'abiertas') { detras = girar(ala(182), -34, -176, -76, -1, 1); delante = girar(ala(198), 66, -174, 80); }
  return cola + detras + pata(-30, -4) + pata(34, -2)
    + `<g fill="${C.rojo}" stroke="${C.linea}" stroke-width="${G * 2}" stroke-linejoin="round">${masa}</g><g fill="${C.rojo}">${masa}</g>`
    + `<path d="M-40,-92C-10,-66 50,-62 92,-96C84,-66 52,-52 14,-56C-12,-60 -30,-74 -40,-92Z" fill="${C.rojo2}"/>`
    + `<path d="M-66,-196Q-40,-176 -8,-180" fill="none" stroke="${C.rojo2}" stroke-width="${g}"/>`
    + delante
    + `<g transform="translate(-22 -266)">${cabeza(o)}</g>`;
}

/* Vuelo hacia la izquierda, con el cuerpo algo levantado: origen en el hombro.
   fase 1 = alas arriba, 0 = al medio (de canto), -1 = abajo. El cuerpo sube cuando las alas bajan. */
function vuelo(fase) {
  const sy = fase > 0 ? 1 : fase === 0 ? .42 : -.9, giro = fase > 0 ? 14 : fase === 0 ? 40 : 30, sube = fase * 8;
  const cuerpo = 'M-104,6C-106,58 -44,94 34,86C104,80 150,50 168,26C140,-22 84,-44 18,-46C-44,-48 -96,-30 -104,6Z';
  const masa = `<path d="${cuerpo}"/><path d="${CRANEO}" transform="translate(-112 -22)"/>`;
  const cola = `<path d="M124,-2L286,-8C302,-6 302,12 286,14L122,34Z" fill="${C.azul}" stroke="${C.linea}" stroke-width="${G}"/>`
    + `<path d="M126,30L292,58C308,62 304,80 288,78L118,66Z" fill="${C.azul}" stroke="${C.linea}" stroke-width="${G}"/>`
    + `<path d="M124,8L316,20C334,22 334,42 316,44L118,58Z" fill="${C.rojo}" stroke="${C.linea}" stroke-width="${G}"/>`
    + `<path d="M160,33L300,32" fill="none" stroke="${C.rojo2}" stroke-width="${g}"/>`;
  const patas = `<path d="M44,74C36,92 46,106 62,102C66,112 82,112 86,100C98,102 106,90 98,78Z" fill="${C.pata}" stroke="${C.linea}" stroke-width="${G}"/><path d="M62,102L64,90M86,100L84,88" fill="none" stroke="${C.linea}" stroke-width="${g}"/>`;
  return `<g transform="translate(0 ${sube}) rotate(-9)">${cola}`
    + `<g opacity="1">${girar(ala(244), 30, -30, giro + (fase < 0 ? -34 : 22), 1, sy * .94)}</g>`
    + patas
    + `<g fill="${C.rojo}" stroke="${C.linea}" stroke-width="${G * 2}">${masa}</g><g fill="${C.rojo}">${masa}</g>`
    + `<path d="M-78,56C-24,86 76,84 160,36C138,70 86,86 34,88C-14,90 -56,78 -78,56Z" fill="${C.rojo2}"/>`
    + girar(ala(268), -4, -18, giro - (fase < 0 ? 0 : 6), 1, sy)
    + `<g transform="translate(-112 -22) rotate(9)">${cabeza({})}</g></g>`;
}

const POSADA = { ancho: 560, alto: 420, cuadros: [['quieta', {}], ['habla', { habla: 1 }], ['parpadea', { cierra: 1 }], ['alas-arriba', { alas: 'arriba' }], ['alas-abiertas', { alas: 'abiertas' }]], x: 280, y: 412 };
const VUELO = { ancho: 620, alto: 600, cuadros: [['arriba', 1], ['medio', 0], ['abajo', -1]], x: 250, y: 326 };
const svg = (w, h, cuerpo) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" stroke-linecap="round" stroke-linejoin="round">${cuerpo}</svg>`;
const tira = (T, dib) => svg(T.ancho * T.cuadros.length, T.alto, T.cuadros.map(([, o], i) => `<g transform="translate(${T.ancho * i + T.x} ${T.y})">${dib(o)}</g>`).join(''));

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tata-'));
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio'] });
  const page = await browser.newPage();
  for (const [nombre, T, dib] of [['tatarendy-posada', POSADA, posada], ['tatarendy-vuelo', VUELO, vuelo]]) {
    const w = T.ancho * T.cuadros.length;
    await page.setViewport({ width: w, height: T.alto, deviceScaleFactor: 1 });
    await page.setContent(`<body style="margin:0;background:transparent">${tira(T, dib)}</body>`);
    const png = path.join(PRUEBA || tmp, nombre + '.png');
    if (PRUEBA) fs.mkdirSync(PRUEBA, { recursive: true });
    await page.screenshot({ path: png, omitBackground: true });
    const destino = path.join(RAIZ, 'arte/kit/personajes', nombre + '.webp');
    execFileSync('cwebp', ['-quiet', '-lossless', '-z', '9', '-exact', png, '-o', destino]);
    console.log(nombre, w + '×' + T.alto, fs.statSync(destino).size, 'bytes');
  }
  await browser.close();
})();
