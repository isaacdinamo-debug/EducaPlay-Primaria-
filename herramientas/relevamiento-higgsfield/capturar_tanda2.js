// Monta la tanda 2 (arte/tanda2/) sobre las pantallas reales, sin tocar el código del sitio: carga cada
// pantalla y cambia en vivo las piezas por la variante 1 o 2 (0 = lo de hoy), acostado (844×390) y parado (390×844).
//   python3 -m http.server 8794 --bind 127.0.0.1   (desde la raíz del sitio)
//   NODE_PATH=<carpeta con puppeteer-core> node herramientas/relevamiento-higgsfield/capturar_tanda2.js [pantalla ...]
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const BASE = process.env.BASE || 'http://127.0.0.1:8794/';
const OUT = path.join(__dirname, 'tanda2-capturas');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const VISTAS = [['h', 844, 390], ['v', 390, 844]];
const dormir = ms => new Promise(r => setTimeout(r, ms));
const SPRITE = fs.readFileSync(path.join(__dirname, '../../arte/tanda2/R14-v2-sprite.svg'), 'utf8');

// Se corre dentro de la página: cambia cada pieza por la de la variante v (se repite para lo que el juego dibuje después).
function montar(v, T, sprite) {
  const V = '-v' + v;
  const r14 = v === 2;   // R14: sólo la v2 trae los 10 íconos (la v1 vino incompleta)
  if (r14 && !document.getElementById('t2-sprite')) { const d = document.createElement('div'); d.id = 't2-sprite'; d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; d.innerHTML = sprite; document.body.appendChild(d); }
  const css = document.createElement('style');
  css.textContent = `
   .panel.t2{background:url(${T}R13${V}.webp) center/100% 100% no-repeat!important;border:0!important;box-shadow:none!important;border-radius:0!important}
   .hj-arbol::before{background:url(${T}R22${V}.webp) center bottom/contain no-repeat!important;border:0!important;border-radius:0!important;height:170px!important;width:52%!important;top:-14px!important}
   .hj-fruto{background:url(modulos/recursos-1g-m01/img/fruto.webp) center/contain no-repeat!important;border:0!important;border-radius:0!important;width:34px!important;height:44px!important;top:${v === 2 ? 22 : 34}px!important;right:${v === 2 ? 14 : 19}%!important}
   .hj-fruto::after{display:none!important}
   .hj-estero{background:url(${T}R23${V}.webp) center bottom/cover no-repeat!important}
   .hj-agua{opacity:0!important}
   .hj-camalote::after{background:url(${T}R24${V}-camalote.webp) center/contain no-repeat!important;border:0!important;height:34px!important;border-radius:0!important}
   .hj-camalote.orilla::after{background:url(${T}R24${V}-piedra.webp) center/contain no-repeat!important;border:0!important;height:34px!important}
   .hj-flores{background:url(${T}R24${V}-flor.webp) center/contain no-repeat!important;box-shadow:none!important;border-radius:0!important;width:26px!important;height:40px!important;bottom:26px!important}
   .t2-ico{width:100%!important;height:100%!important}
   ${r14 ? `#controles .b.t2,#acciones .b.t2,.b.t2{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important}
   #controles .b.t2::before,#controles .b.t2::after,.b.t2::before,.b.t2::after{display:none!important}` : ''}`;
  document.head.appendChild(css);
  const ESC = { tr: 'tronco', h1: 'helecho', h2: 'helecho', a1: 'arbusto', a2: 'arbusto', pj: 'paja' };
  const TRUCO = [['respir', 'kapi'], ['estir', 'yabiru'], ['quiet', 'yacare']];
  const ICO = [[/pausa/i, 'pausa'], [/escuchar|voz|oír/i, 'oir'], [/listo|ok/i, 'listo'], [/seguir|continuar|jugar$|reanudar|adelante/i, 'adelante'],
               [/volver|atrás|aventuras/i, 'atras'], [/otra vez|reiniciar/i, 'otra-vez'], [/casa|salir/i, 'casa'], [/m[uú]sica|sonido/i, 'musica'], [/subt/i, 'subtitulos']];
  function cambiar() {
    // R10 · los 4 escondites, del mismo alto
    document.querySelectorAll('.zona:not([data-t2])').forEach(z => {
      const n = ESC[z.dataset.id]; if (!n) return; z.dataset.t2 = 1;
      z.style.width = '140px'; z.style.height = '112px';
      z.querySelector('.cub').innerHTML = `<img src="${T}R10${V}-${n}.webp" alt="" draggable="false" style="width:100%;height:100%;object-fit:contain;object-position:50% 100%">`;
    });
    // R11 · el pedacito de mapa
    document.querySelectorAll('svg[viewBox="0 0 200 160"]:not([data-t2])').forEach(s => { s.dataset.t2 = 1; s.innerHTML = `<image href="${T}R11${V}.webp" x="-10" y="-8" width="220" height="176"/>`; });
    // R12 · la medalla
    document.querySelectorAll('svg[viewBox="0 0 240 300"]:not([data-t2])').forEach(s => { s.dataset.t2 = 1; s.innerHTML = `<image href="${T}R12${V}.webp" x="5" y="0" width="230" height="290"/>`; });
    // R13 · la hoja de papel de los repasos
    document.querySelectorAll('.panel:not(.t2)').forEach(p => p.classList.add('t2'));
    // R16 · Kapi «¡uy!» animado (tira de 12 cuadros)
    if (/p=P1-01/.test(location.search)) document.querySelectorAll('.pj[data-tipo=kapi] .in').forEach(d => { if (d.querySelector('.t2-tira')) return;
      const h = (d.firstElementChild && d.firstElementChild.offsetHeight) || d.offsetHeight || 300, w = Math.round(h * 186 / 250);
      d.innerHTML = `<div class="t2-tira" style="height:${h}px;width:${w}px;margin:0 auto;background:url(${T}R16${V}-tira.webp) 0 0/${w * 12}px ${h}px;background-position-x:-${w * 5}px"></div>`; });
    // R17 · el mapa de 1.º
    document.querySelectorAll('image[href*="mapa-kapi"]').forEach(i => i.setAttribute('href', `${T}R17${V}.webp`));
    // R19 · banner del módulo en la guía
    const sh = document.querySelector('.sheethead'); if (sh && !document.querySelector('.t2-banner')) sh.insertAdjacentHTML('beforebegin', `<img class="t2-banner" src="${T}R19${V}.webp" alt="" style="display:block;width:100%;aspect-ratio:3/1;object-fit:cover;border-radius:18px;margin:6px 0 12px">`);
    // R25 · los tres trucos
    document.querySelectorAll('.hj-truco:not([data-t2])').forEach(b => { const t = b.textContent.toLowerCase(); const m = TRUCO.find(([k]) => t.includes(k)); if (!m) return; b.dataset.t2 = 1;
      const ic = b.querySelector('.hj-truco-ico'); if (ic) ic.outerHTML = `<img src="${T}R25${V}-${m[1]}.webp" alt="" style="width:92px;height:92px;object-fit:contain">`; });
    // R14 · botones semilla (+ R15 huellas)
    if (r14) {
      document.querySelectorAll('button.b:not(.t2), #pausa button:not(.t2), .hoja-pausa button:not(.t2)').forEach(b => {
        const s = b.querySelector('svg'); if (!s || b.classList.contains('kapi')) return;
        const clave = (b.id === 'btnPausa' ? 'pausa' : b.id === 'btnVoz' ? 'escuchar' : '') + ' ' + (b.getAttribute('aria-label') || '') + ' ' + b.textContent;
        const m = ICO.find(([re]) => re.test(clave)); if (!m) return;
        const fondo = getComputedStyle(b).backgroundColor;
        b.classList.add('t2'); b.style.setProperty('--semilla', fondo && fondo !== 'rgba(0, 0, 0, 0)' ? fondo : '#e9d796');
        s.outerHTML = `<svg class="t2-ico" aria-hidden="true"><use href="#i-${m[1]}"/></svg>`;
      });
      document.querySelectorAll('#huellas svg:not(.t2-huella)').forEach(s => { const r = s.getBoundingClientRect(), op = getComputedStyle(s).opacity; s.outerHTML = `<svg class="t2-huella" aria-hidden="true" style="--semilla:#e9d796;width:${Math.round(r.width * 1.25)}px;height:${Math.round(r.height * 1.25)}px;opacity:${op}"><use href="#i-huella"/></svg>`; });
    }
  }
  cambiar(); setInterval(cambiar, 150);
}

const J = p => `modulos/1G-M01-tesoros-en-el-ibera.html?prueba&p=${p}&subs=0`;
// [nombre, url, espera ms, acción previa]
const PASOS = [
  ['P1-01', 'modulos/1G-M01-tesoros-en-el-ibera.html?p=P1-01&subs=0', 3000], ['P1-03', J('P1-03'), 4200], ['pausa', J('P1-03'), 3500, async ev => { await ev(() => document.querySelector('#btnPausa').click()); await dormir(700); }],
  ['P4-01', J('P4-01'), 4500], ['P5-02', J('P5-02'), 1500, async ev => { await dormir(2500);   // el pedacito se ve recién cuando Tatarendy lo suelta: se lo muestra ya, donde termina
      await ev(() => setInterval(() => document.querySelectorAll('.mapa-frag').forEach(f => { f.style.transition = 'none'; f.style.opacity = '1'; f.style.transform = 'translate(-50%,-50%) scale(1)'; }), 100)); }], ['fin', J('fin'), 4500],
  ['mapa', 'index.html#/descubrir/1', 2200], ['guia', 'index.html#/proyectar/guias/1g-01', 1800],
  ['escalera', 'index.html#/acompanar/habitar/autonomia', 900, async ev => { await ev(() => { const b = [...document.querySelectorAll('.hab-item.j')].find(b => b.textContent.toLowerCase().includes('escalera')); b && b.click(); }); await dormir(900); }, '.hj-arbol'],
  ['senal', 'index.html#/acompanar/habitar/autonomia', 900, async ev => { await ev(() => { const b = [...document.querySelectorAll('.hab-item.j')].find(b => /se[ñn]al/.test(b.textContent.toLowerCase())); b && b.click(); }); await dormir(900); }, '.hj-estero'],
  ['truco', 'index.html#/acompanar/habitar/autonomia', 900, async ev => { await ev(() => { const b = [...document.querySelectorAll('.hab-item.j')].find(b => b.textContent.toLowerCase().includes('truco')); b && b.click(); }); await dormir(700);
      await ev(() => { try { hjAccion('triste'); } catch (e) {} }); await dormir(400); await ev(() => { const b = [...document.querySelectorAll('button')].find(b => /truco/i.test(b.textContent) && !b.classList.contains('hab-item')); b && b.click(); }); await dormir(700); }, '.hj-trucos'],
];
const SOLO = process.argv.slice(2);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const errores = [], faltan = [];
  for (const [o, W, H] of VISTAS) {
    const page = await browser.newPage();
    page.on('pageerror', e => errores.push(`${o}: ${e.message}`));
    page.on('response', r => { if (r.status() >= 400) faltan.push(`${o}: ${r.status()} ${r.url()}`); });
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true });
    const ev = (f, ...a) => page.evaluate(f, ...a);
    await page.goto(BASE + 'index.html#/inicio', { waitUntil: 'domcontentloaded' });
    await ev(() => localStorage.setItem('educaplay-primaria-v2', JSON.stringify({ me: 'guacamayo', vozVersion: 1, voz: false })));
    for (const [nombre, url, ms, accion, centrar] of PASOS) {
      if (SOLO.length && !SOLO.includes(nombre)) continue;
      for (const v of [0, 1, 2]) {
        const u = BASE + url.replace(/^([^?#]*)(\?[^#]*)?/, (m, a, q) => a + (q ? q + '&' : '?') + 'c=' + Date.now());
        await page.goto(u, { waitUntil: 'networkidle2' });
        const T = url.startsWith('modulos') ? '../arte/tanda2/' : 'arte/tanda2/';
        if (accion) await accion(ev);
        if (v) await ev(montar, v, T, SPRITE);
        await dormir(ms);
        if (centrar) { await ev(s => document.querySelector(s)?.scrollIntoView({ block: 'center' }), centrar); await dormir(500); }
        await page.screenshot({ path: path.join(OUT, `${nombre}-${o}-v${v}.webp`), type: 'webp', quality: 62 });
        process.stdout.write(`${nombre}-${o}-v${v} `);
      }
    }
    await page.close();
  }
  await browser.close();
  console.log('\n' + (errores.length ? 'Errores: ' + [...new Set(errores)].join(' | ') : 'Sin errores de JS.'), faltan.length ? 'Faltan: ' + [...new Set(faltan)].join(' | ') : 'Sin pedidos fallidos.');
})().catch(e => { console.error(e); process.exit(1); });
