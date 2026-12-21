// Yrupe, la garza de 2.º M1: tres propuestas de rediseño (item 235, etapa 1, sólo lámina).
//   node herramientas/rediseno-2026-12-16/yrupe/garza.js <carpeta-salida>
// Dibuja cada propuesta en SVG con el trazo del kit (contorno marrón #4a2b1c, color plano con un tono de sombra,
// ojo grande con brillo) y exporta una tira por propuesta (se dibuja en cuadros de 440 × 500 y se exporta a 3/4):
//   quieta, habla-a, habla-b, paso-a, paso-b, picotea, festeja (7 cuadros de 330 × 375 en la tira)
// Escala: Kapi de pie mide 464 px = 100 unidades. Yrupe mide 436 px de la coronilla a los dedos (94 unidades),
// el alto que tiene hoy en el juego al lado de Kapi. Los dedos apoyan en el borde inferior del dibujo (y = 492).
// Deja: <salida>/<prop>.png (tira), <prop>-<cuadro>.png, <prop>.webp (tira sin pérdida) y <prop>-quieta-recorte.png.
const puppeteer = require('puppeteer-core');
const { execFileSync } = require('child_process');
const path = require('path'), fs = require('fs');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const SAL = path.resolve(process.argv[2] || '/tmp/yrupe');

const L = '#4a2b1c';           // contorno del kit
const G = 6.5, g = 4;          // contorno y líneas interiores, como Tatarendy a esta escala
const n = v => Math.round(v * 10) / 10;
const P = (x, y) => `${n(x)},${n(y)}`;
const rot = ([x, y], a) => { const r = a * Math.PI / 180; return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)]; };
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];

/* ---------- Propuestas: proporciones, color y carácter ---------- */
const PROPS = {
  // A · Ardea alba esbelta: cuello largo, pico largo, ojos tranquilos con párpado y sonrisa, plumas nupciales en el lomo.
  a: { nombre: 'A', blanco: '#fffaf0', sombra: '#e6dac3', ala: '#fffaf0', alaSombra: '#e6dac3', pico: '#f4b73a', pico2: '#d98f26', loro: '#dfe08a',
    pata: '#3e3934', cuelloW: 34, cabeza: [50, 37], picoL: 112, ojo: 'sereno', cuerpo: 'esbelto', plumas: true, gorro: false,
    H: [-30, -396], S0: [-60, -262], B: [6, -224], cadera: [[-8, -186], [26, -184]] },
  // B · Ardea alba compacta: cuerpo redondo, cabeza grande ladeada, ojos enormes, pico más corto, pechera esponjosa.
  b: { nombre: 'B', blanco: '#fffdf6', sombra: '#e8dcc4', ala: '#fffdf6', alaSombra: '#e8dcc4', pico: '#f7bf3c', pico2: '#de952a', loro: '#e4e290',
    pata: '#3e3934', cuelloW: 44, cabeza: [60, 52], picoL: 80, ojo: 'grande', cuerpo: 'redondo', plumas: false, gorro: false, pechera: true,
    H: [-22, -380], S0: [-54, -272], B: [4, -222], cadera: [[-12, -180], [24, -178]] },
  // C · Ardea cocoi (garza mora): lomo gris, gorro negro con dos plumas largas, cuello blanco con rayado, flanco negro.
  c: { nombre: 'C', blanco: '#fffaf2', sombra: '#e3d9c8', ala: '#9fadbb', alaSombra: '#7f8e9e', pico: '#f2b13a', pico2: '#d48a26', loro: '#e2c75a',
    pata: '#54493f', cuelloW: 38, cabeza: [52, 40], picoL: 106, ojo: 'guardiana', cuerpo: 'firme', plumas: false, gorro: true,
    H: [-30, -392], S0: [-60, -264], B: [6, -224], cadera: [[-8, -184], [26, -182]] },
};

/* ---------- Cuerpo (coordenadas locales: centro del cuerpo; pecho a la izquierda, cola a la derecha) ---------- */
const CUERPOS = {
  esbelto: 'M-74,-6C-76,-50 -34,-66 10,-60C62,-54 104,-28 136,10C106,32 62,46 8,46C-42,48 -72,28 -74,-6Z',
  redondo: 'M-88,-4C-90,-62 -40,-84 14,-80C72,-76 112,-40 122,6C112,40 70,62 14,62C-46,62 -86,42 -88,-4Z',
  firme: 'M-78,-6C-80,-54 -36,-70 10,-64C64,-58 108,-30 138,10C108,34 64,50 8,50C-44,52 -76,30 -78,-6Z',
};
const SOMBRA_CUERPO = {
  esbelto: 'M-70,12C-40,38 40,40 120,18L140,60L-90,60Z',
  redondo: 'M-84,18C-50,52 50,56 118,24L140,80L-100,80Z',
  firme: 'M-74,14C-40,40 40,44 122,18L140,64L-96,64Z',
};
/* Ala plegada: cubre el lomo (recortada por el cuerpo), borde de secundarias festoneado y primarias que cruzan la cola. */
function alaPlegada(p, k, clip) {
  const f = k === 'redondo' ? 1.15 : 1, so = p.alaSombra;
  const prim = `M${P(60, -24)}C${P(100, -14)} ${P(140, 8)} ${P(170, 34)}C${P(150, 42)} ${P(110, 34)} ${P(70, 16)}Z`
    + `M${P(52, -12)}C${P(92, 4)} ${P(128, 28)} ${P(152, 54)}C${P(130, 56)} ${P(92, 42)} ${P(58, 22)}Z`;
  const ala = `M${P(-58 * f, -90)}L${P(170, -90)}L${P(118, -4)}C${P(122, 10)} ${P(114, 20)} ${P(100, 22)}`
    + `C${P(98, 36 * f)} ${P(80, 42 * f)} ${P(70, 32 * f)}C${P(64, 46 * f)} ${P(44, 48 * f)} ${P(38, 36 * f)}C${P(30, 48 * f)} ${P(10, 48 * f)} ${P(6, 34 * f)}`
    + `C${P(-6, 44 * f)} ${P(-26, 40 * f)} ${P(-28, 24 * f)}C${P(-50, 18)} ${P(-62 * f, -10)} ${P(-58 * f, -90)}Z`;
  return `<g fill="${so}" stroke="${L}" stroke-width="${G}"><path d="${prim}"/></g>`
    + `<g clip-path="url(#${clip})"><path d="${ala}" fill="${p.ala}" stroke="${L}" stroke-width="${G}"/>`
    + `<path d="M${P(-34, 4 * f)}C${P(10, 16 * f)} ${P(60, 14 * f)} ${P(104, 2)}" fill="none" stroke="${so}" stroke-width="${g * 1.3}"/>`
    + `<path d="M${P(-20, -34 * f)}C${P(20, -40 * f)} ${P(60, -32 * f)} ${P(96, -12)}" fill="none" stroke="${so}" stroke-width="${g}"/></g>`;
}
/* Plumas nupciales (A): hebras finas que nacen del lomo y caen por detrás de la cola. */
function plumasNupciales() {
  const hebra = d => `<path d="${d}" fill="none" stroke="${L}" stroke-width="${3.5 + G}"/><path d="${d}" fill="none" stroke="#fffaf0" stroke-width="3.5"/>`;
  return hebra('M50,-40C110,-44 160,-10 172,44') + hebra('M40,-36C100,-30 140,4 150,58') + hebra('M60,-44C124,-56 176,-26 192,30');
}
/* Ala abierta para festejar: abanico de plumas blancas (o grises en la garza mora), nace en (0,0) y apunta arriba. */
function pluma(x, y, a, largo, ancho) {
  return `<path transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})" d="M0,6C${-ancho},${n(-largo * .25)} ${-ancho},${n(-largo * .86)} 0,${n(-largo)}C${ancho},${n(-largo * .86)} ${ancho},${n(-largo * .25)} 0,6Z"/>`;
}
function abanico(Lr, cuantas, largo, ancho, a0, a1) {
  let s = '';
  for (let i = cuantas - 1; i >= 0; i--) { const t = i / (cuantas - 1), k = 1 - t;
    s += pluma(-Lr * .10 * k + 4, -Lr * .30 * k, a0 + (a1 - a0) * t, largo * (1 - .38 * t * t), ancho); }
  return s;
}
function capa(plumas, color, tono, grosor) {
  return `<g fill="${L}" stroke="${L}" stroke-width="${grosor * 2}">${plumas}</g><g fill="${color}" stroke="${tono}" stroke-width="${g * .8}">${plumas}</g>`;
}
function alaAbierta(p, Lr = 190) {
  const prim = p.gorro ? '#4b4f57' : p.ala, primT = p.gorro ? '#3a3d44' : p.alaSombra;   // la garza mora tiene las primarias oscuras
  return capa(abanico(Lr, 8, Lr * .70, 22, -8, 80), prim, primT, G)
    + capa(abanico(Lr, 6, Lr * .42, 20, -4, 84) + `<path d="M-24,10C-44,-20 -40,-56 -22,-74L10,-66L22,8Z"/>`, p.ala, p.alaSombra, g);
}
const girar = (svg, x, y, a, sx = 1, sy = 1) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)}) scale(${sx} ${sy})">${svg}</g>`;

/* ---------- Patas: cadera → talón (articulación hacia atrás) → pie; dedos apoyados en y = 0 ---------- */
function pata(p, cad, pose, lejos) {
  const col = lejos ? sombrear(p.pata) : p.pata;
  const [hx, hy] = cad;
  let J, F, dedos;
  if (pose === 'alzada') {          // paso: el talón sube y adelanta, los dedos cuelgan recogidos
    J = [hx - 30, hy + 62]; F = [hx - 14, hy + 140];
    dedos = [[F[0] - 14, F[1] + 22], [F[0] - 4, F[1] + 26], [F[0] + 10, F[1] + 14]];
  } else if (pose === 'atras') {    // paso: pierna de apoyo inclinada hacia atrás
    J = [hx + 14, hy + 84]; F = [hx + 4, -5];
    dedos = [[F[0] - 40, -4], [F[0] - 24, 2], [F[0] + 18, -4]];
  } else {
    J = [hx + 6, hy + 86]; F = [hx - 4, -5];
    dedos = [[F[0] - 42, -4], [F[0] - 26, 2], [F[0] + 18, -4]];
  }
  const tibia = `M${P(hx, hy - 24)}L${P(...J)}`, tarso = `M${P(...J)}L${P(...F)}`;
  const d = dedos.map(e => `M${P(...F)}L${P(...e)}`).join('');
  return `<g stroke-linecap="round" stroke-linejoin="round" fill="none">`
    + `<path d="${tibia}${tarso}" stroke="${L}" stroke-width="${8 + 2 * G * .8}"/><path d="${d}" stroke="${L}" stroke-width="${6 + 2 * G * .7}"/>`
    + `<circle cx="${n(J[0])}" cy="${n(J[1])}" r="${7 + G * .8}" fill="${L}" stroke="none"/>`
    + `<path d="${tibia}" stroke="${col}" stroke-width="11"/><path d="${tarso}" stroke="${col}" stroke-width="8"/><path d="${d}" stroke="${col}" stroke-width="6"/>`
    + `<circle cx="${n(J[0])}" cy="${n(J[1])}" r="7" fill="${col}" stroke="none"/></g>`;
}
function sombrear(hex) { const v = parseInt(hex.slice(1), 16); const c = [v >> 16, v >> 8 & 255, v & 255].map(x => Math.round(x * .78)); return '#' + c.map(x => x.toString(16).padStart(2, '0')).join(''); }

/* ---------- Cabeza: mira a la izquierda, centrada en (0,0) ---------- */
function cabeza(p, o) {
  const [rx, ry] = p.cabeza, abre = o.abre || 0;
  let s = '';
  // pico: la mandíbula de abajo gira sobre la comisura; la de arriba es la daga larga
  const base = -rx * .62, Lp = p.picoL;
  const comisura = [base + 6, ry * .22];
  const abajo = `M${P(base, ry * .12)}L${P(base - Lp * .94, ry * .2 + 2)}C${P(base - Lp * .6, ry * .42)} ${P(base - Lp * .2, ry * .5)} ${P(base + 4, ry * .44)}Z`;
  s += `<g transform="rotate(${-abre} ${n(comisura[0])} ${n(comisura[1])})"><path d="${abajo}" fill="${p.pico2}" stroke="${L}" stroke-width="${g * 1.2}"/></g>`;
  if (abre > 4) s += `<path d="M${P(base, ry * .14)}L${P(base - Lp * .5, ry * .2)}L${P(base, ry * .32)}Z" fill="#c4574a"/>`;
  const arriba = `M${P(base + 8, -ry * .38)}C${P(base - Lp * .4, -ry * .34)} ${P(base - Lp * .8, -ry * .08)} ${P(base - Lp, ry * .14)}`
    + `C${P(base - Lp * .6, ry * .2)} ${P(base - Lp * .2, ry * .24)} ${P(base + 8, ry * .2)}Z`;
  const cara = `<path d="M${P(-rx, -ry * .1)}C${P(-rx, -ry * 1.05)} ${P(rx * .7, -ry * 1.15)} ${P(rx, -ry * .1)}C${P(rx * 1.1, ry * .7)} ${P(-rx * .4, ry * 1.05)} ${P(-rx, -ry * .1)}Z"`;
  s += `${cara} fill="${p.blanco}"/>`;
  // loros (piel entre el ojo y el pico) y sombra de la mejilla
  s += `<path d="M${P(base + 4, -ry * .3)}Q${P(base + 22, -ry * .36)} ${P(-rx * .38, -ry * .22)}Q${P(base + 22, ry * .02)} ${P(base + 4, ry * .1)}Z" fill="${p.loro}"/>`;
  s += `<path d="M${P(-rx * .6, ry * .62)}C${P(0, ry * .9)} ${P(rx * .7, ry * .5)} ${P(rx * .95, ry * .1)}C${P(rx * .9, ry * .7)} ${P(-rx * .2, ry * 1.02)} ${P(-rx * .6, ry * .62)}Z" fill="${p.sombra}"/>`;
  if (p.gorro) {   // garza mora: gorro negro de la frente a la nuca y dos plumas largas que caen hacia atrás
    s += `<path d="M${P(rx * .55, -ry * .5)}C${P(rx * 1.3, -ry * .4)} ${P(rx * 2.2, -ry * .1)} ${P(rx * 2.7, ry * .55)}C${P(rx * 2.0, ry * .1)} ${P(rx * 1.4, -ry * .05)} ${P(rx * .8, -ry * .02)}Z" fill="#2f2b2c" stroke="${L}" stroke-width="${g}"/>`;
    s += `<path d="M${P(rx * .55, -ry * .4)}C${P(rx * 1.2, -ry * .2)} ${P(rx * 1.8, ry * .2)} ${P(rx * 2.1, ry * .95)}C${P(rx * 1.6, ry * .4)} ${P(rx * 1.2, ry * .2)} ${P(rx * .7, ry * .08)}Z" fill="#2f2b2c" stroke="${L}" stroke-width="${g}"/>`;
    s += `<path d="M${P(-rx * .78, -ry * .5)}C${P(-rx * .5, -ry * 1.08)} ${P(rx * .6, -ry * 1.1)} ${P(rx * .98, -ry * .26)}C${P(rx * .5, -ry * .44)} ${P(0, -ry * .46)} ${P(-rx * .78, -ry * .5)}Z" fill="#2f2b2c"/>`;
  }
  s += `${cara} fill="none" stroke="${L}" stroke-width="${G}"/>`;
  s += `<path d="${arriba}" fill="${p.pico}" stroke="${L}" stroke-width="${G}"/>`;
  s += `<path d="M${P(base - 6, -ry * .06)}C${P(base - Lp * .4, -ry * .02)} ${P(base - Lp * .7, ry * .06)} ${P(base - Lp * .92, ry * .14)}" fill="none" stroke="${p.pico2}" stroke-width="${g}"/>`;
  s += `<circle cx="${n(base - 14)}" cy="${n(-ry * .12)}" r="2.6" fill="${L}"/>`;
  // comisura que sube hacia el ojo: la sonrisa
  s += `<path d="M${P(base + 2, ry * .18)}Q${P(base + 14, ry * .26)} ${P(base + 20, ry * .06)}" fill="none" stroke="${L}" stroke-width="${g}"/>`;
  s += ojo(p, o, rx, ry);
  return s;
}
function ojo(p, o, rx, ry) {
  const cx = -rx * .2, cy = -ry * .3;
  const feliz = (r, dy = 0) => `<path d="M${P(cx - r, cy + dy)}Q${P(cx, cy - r * 1.1 + dy)} ${P(cx + r, cy + dy)}" fill="none" stroke="${L}" stroke-width="${G * .9}"/>`;
  const cerrado = (r) => `<path d="M${P(cx - r, cy)}Q${P(cx, cy + r * .9)} ${P(cx + r, cy)}" fill="none" stroke="${L}" stroke-width="${G * .9}"/>`;
  if (p.ojo === 'grande') {
    const r = 21;
    if (o.ojo === 'feliz') return feliz(r * .8);
    if (o.ojo === 'cierra') return cerrado(r * .8);
    return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${r}" fill="#fff" stroke="${L}" stroke-width="${g}"/><circle cx="${n(cx - 3)}" cy="${n(cy + 2)}" r="${r * .7}" fill="#3a2116"/>`
      + `<circle cx="${n(cx - 9)}" cy="${n(cy - 5)}" r="5.6" fill="#fff"/><circle cx="${n(cx + 3)}" cy="${n(cy + 9)}" r="2.6" fill="#fff"/>`;
  }
  const r = p.ojo === 'sereno' ? 15 : 16;
  if (o.ojo === 'feliz') return feliz(r);
  if (o.ojo === 'cierra') return cerrado(r);
  let s = `<circle cx="${n(cx)}" cy="${n(cy)}" r="${r}" fill="#fff" stroke="${L}" stroke-width="${g}"/>`
    + `<circle cx="${n(cx - 2.5)}" cy="${n(cy + 1.5)}" r="${r * .7}" fill="#3a2116"/>`
    + `<circle cx="${n(cx - 6)}" cy="${n(cy - 3)}" r="${r * .26}" fill="#fff"/><circle cx="${n(cx + 1.5)}" cy="${n(cy + 5.5)}" r="1.8" fill="#fff"/>`;
  if (p.ojo === 'sereno')   // mejilla que sube: ojos que sonríen tranquilos
    s += `<path d="M${P(cx - r * .9, cy + r + 5)}Q${P(cx, cy + r * .5)} ${P(cx + r * .9, cy + r + 5)}" fill="none" stroke="${L}" stroke-width="${g * .8}"/>`;
  if (p.ojo === 'guardiana') // ceja de plumas: el borde del gorro sube sobre el ojo
    s += `<path d="M${P(cx - r - 4, cy - r - 2)}Q${P(cx, cy - r - 12)} ${P(cx + r + 6, cy - r - 4)}" fill="none" stroke="#2f2b2c" stroke-width="${G}"/>`;
  return s;
}

/* ---------- Poses ---------- */
const POSES = [
  ['quieta', {}],
  ['habla-a', { abre: 18, dH: [-2, -6], aH: 8, dB: [0, -2] }],
  ['habla-b', { abre: 8, dH: [-8, 2], aH: -3, dB: [0, 1] }],
  ['paso-a', { patas: ['alzada', 'atras'], dH: [-22, 10], aH: -5, dB: [-4, -4], rB: 4 }],
  ['paso-b', { patas: ['atras', 'alzada'], dH: [-16, 6], aH: -3, dB: [2, -2], rB: 2 }],
  ['picotea', { pico: 1, abre: 10, rB: 10, dB: [-6, 4] }],
  ['festeja', { alas: 1, abre: 16, aH: 26, dH: [8, -18], ojo: 'feliz', dB: [0, -4] }],
];

function garza(p, o) {
  const id = p.nombre + (o._i || 0);
  const B = add(p.B, o.dB || [0, 0]), rB = -16 + (o.rB || 0);
  const forma = CUERPOS[p.cuerpo];
  let H = add(p.H, o.dH || [0, 0]), aH = o.aH || 0;
  let S0 = add(p.S0, o.dB || [0, 0]);
  let c1 = add(S0, [-64, -46]), c2 = add(H, [60, 44]);
  if (p.cuerpo === 'redondo') { c1 = add(S0, [-50, -30]); c2 = add(H, [50, 34]); }
  if (o.pico) {   // cuello estirado hacia adelante y abajo, a la altura de la espalda de Kapi
    H = [p.cuerpo === 'redondo' ? -112 : -96, -258]; aH = -16; c1 = add(S0, [-40, -44]); c2 = add(H, [62, -8]);
  }
  const cuello = `M${P(...S0)}C${P(...c1)} ${P(...c2)} ${P(...H)}`;
  const [rx, ry] = p.cabeza;
  const cabezaPath = `M${-rx},${n(-ry * .1)}C${-rx},${n(-ry * 1.05)} ${n(rx * .7)},${n(-ry * 1.15)} ${rx},${n(-ry * .1)}C${n(rx * 1.1)},${n(ry * .7)} ${n(-rx * .4)},${n(ry * 1.05)} ${-rx},${n(-ry * .1)}Z`;
  const tH = `translate(${n(H[0])} ${n(H[1])}) rotate(${n(aH)})`, tB = `translate(${n(B[0])} ${n(B[1])}) rotate(${rB})`;
  const patas = o.patas || ['quieta', 'quieta'];
  let s = `<defs><clipPath id="cu${id}"><path transform="${tB}" d="${forma}"/></clipPath><clipPath id="cl${id}"><path d="${forma}"/></clipPath></defs>`;
  // ala lejana (festeja) y plumas nupciales detrás del cuerpo
  if (o.alas) s += girar(alaAbierta(p, 150), B[0] - 30, B[1] - 36, -44, -1, 1);
  if (p.plumas) s += `<g transform="${tB}">${plumasNupciales()}</g>`;
  s += pata(p, add(p.cadera[1], o.dB ? [o.dB[0], 0] : [0, 0]), patas[1], true);
  s += pata(p, add(p.cadera[0], o.dB ? [o.dB[0], 0] : [0, 0]), patas[0], false);
  // silueta única: cuerpo, cuello y cabeza con un solo contorno por fuera
  s += `<g stroke="${L}" fill="${L}" stroke-linejoin="round"><path transform="${tB}" d="${forma}" stroke-width="${G * 2}"/>`
    + `<path d="${cuello}" fill="none" stroke-width="${p.cuelloW + G * 2}" stroke-linecap="round"/><path transform="${tH}" d="${cabezaPath}" stroke-width="${G * 2}"/></g>`;
  s += `<path transform="${tB}" d="${forma}" fill="${p.blanco}"/>`;
  s += `<path transform="${tB}" d="${SOMBRA_CUERPO[p.cuerpo]}" fill="${p.sombra}" clip-path="url(#cu${id})"/>`;
  if (p.gorro) s += `<path transform="${tB}" d="M-40,30C-10,48 30,52 70,40L60,60L-40,60Z" fill="#2f2b2c" clip-path="url(#cu${id})"/>`;   // flanco negro de la garza mora
  s += `<path d="${cuello}" fill="none" stroke="${p.blanco}" stroke-width="${p.cuelloW}" stroke-linecap="round"/>`;
  if (p.gorro) {   // rayado negro del frente del cuello
    for (let i = 0; i < 6; i++) { const t = .2 + i * .11, q = bez(S0, c1, c2, H, t), d = bezD(S0, c1, c2, H, t), nn = [-d[1], d[0]];
      const m = Math.hypot(...nn); const off = p.cuelloW * .3; const c = [q[0] - nn[0] / m * off, q[1] - nn[1] / m * off];
      s += `<path d="M${P(c[0] + d[0] / Math.hypot(...d) * 5, c[1] + d[1] / Math.hypot(...d) * 5)}L${P(c[0] - d[0] / Math.hypot(...d) * 5, c[1] - d[1] / Math.hypot(...d) * 5)}" stroke="#2f2b2c" stroke-width="5" stroke-linecap="round"/>`; }
  }
  if (!o.alas) s += `<g transform="${tB}">${alaPlegada(p, p.cuerpo, 'cl' + id)}</g>`;
  if (p.gorro) s += `<path transform="${tB}" d="M-70,20C-50,44 -10,52 20,50L20,70L-80,70Z" fill="#2f2b2c" clip-path="url(#cu${id})"/>`;
  if (p.pechera) {   // pechera esponjosa donde el cuello entra al cuerpo
    const [x, y] = bez(S0, c1, c2, H, .16);
    s += `<path transform="translate(${n(x)} ${n(y)})" d="M-24,-26C-34,-10 -34,8 -26,18C-24,30 -12,34 -6,26C0,38 14,36 16,26C26,30 34,20 28,8C34,-6 20,-24 6,-26C-4,-34 -18,-34 -24,-26Z" fill="${p.blanco}" stroke="${L}" stroke-width="${g}"/>`
      + `<path transform="translate(${n(x)} ${n(y)})" d="M-14,4Q-8,12 0,6M6,14Q12,20 18,12" fill="none" stroke="${p.sombra}" stroke-width="${g}"/>`;
  }
  s += `<g transform="${tH}">${cabeza(p, o)}</g>`;
  if (o.alas) s += girar(alaAbierta(p, 162), B[0] + 34, B[1] - 40, 46);
  return s;
}
function bez(a, b, c, d, t) { const u = 1 - t; return [0, 1].map(i => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]); }
function bezD(a, b, c, d, t) { const u = 1 - t; return [0, 1].map(i => 3 * u * u * (b[i] - a[i]) + 6 * u * t * (c[i] - b[i]) + 3 * t * t * (d[i] - c[i])); }

const W = 440, H = 500, OX = 230, OY = 492;
const K = +process.env.ESCALA || .75;   // la tira se exporta a 3/4: Yrupe mide 327 px (Tatarendy posada, 348)
const svg = (w, h, cuerpo, k = 1) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w * k}" height="${h * k}" viewBox="0 0 ${w} ${h}" stroke-linecap="round" stroke-linejoin="round">${cuerpo}</svg>`;
const tira = (p, k = 1) => svg(W * POSES.length, H, POSES.map(([, o], i) => `<g transform="translate(${W * i + OX} ${OY})">${garza(p, Object.assign({ _i: i }, o))}</g>`).join(''), k);
module.exports = { PROPS, POSES, garza, W, H, OX, OY };

if (require.main === module) (async () => {
  fs.mkdirSync(SAL, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  const page = await browser.newPage();
  const medidas = {};
  for (const [k, p] of Object.entries(PROPS)) {
    const w = W * POSES.length;
    await page.setViewport({ width: w, height: H, deviceScaleFactor: 1 });
    await page.setContent(`<body style="margin:0;background:transparent">${tira(p)}</body>`);
    fs.writeFileSync(path.join(SAL, `yrupe-${k}.svg`), tira(p));
    for (let i = 0; i < POSES.length; i++)   // cuadros grandes para la lámina
      await page.screenshot({ path: path.join(SAL, `yrupe-${k}-${POSES[i][0]}.png`), omitBackground: true, clip: { x: W * i, y: 0, width: W, height: H } });
    await page.setViewport({ width: Math.round(w * K), height: Math.round(H * K), deviceScaleFactor: 1 });
    await page.setContent(`<body style="margin:0;background:transparent">${tira(p, K)}</body>`);
    const png = path.join(SAL, `yrupe-${k}.png`);
    await page.screenshot({ path: png, omitBackground: true });
    const dest = path.join(SAL, `yrupe-${k}.webp`);
    // paleta de 64 colores sin tramado (el dibujo es plano) y WebP sin pérdida: así queda en el rango de Tatarendy
    const q = png.replace('.png', '-64.png');
    execFileSync('python3', ['-I', '-c', 'import sys;from PIL import Image;im=Image.open(sys.argv[1]);im.quantize(colors=64,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).convert("RGBA").save(sys.argv[2])', png, q]);
    execFileSync('cwebp', ['-quiet', '-lossless', '-z', '9', q, '-o', dest]);
    const svgz = require('zlib').gzipSync(fs.readFileSync(path.join(SAL, `yrupe-${k}.svg`)), { level: 9 }).length;
    medidas[k] = { webp: fs.statSync(dest).size, ancho: Math.round(w * K), alto: Math.round(H * K), cuadro: [Math.round(W * K), Math.round(H * K)],
      svg: fs.statSync(path.join(SAL, `yrupe-${k}.svg`)).size, svgz, cuadros: POSES.map(c => c[0]) };
    console.log(k, medidas[k]);
  }
  fs.writeFileSync(path.join(SAL, 'medidas.json'), JSON.stringify(medidas, null, 1));
  await browser.close();
})();
