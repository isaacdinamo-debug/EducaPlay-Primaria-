// Mide, en cada pantalla de 1.º M1, M2 y M3 y en los cinco tamaños, las letras que quedan chicas (tamaño real en px de pantalla)
// y lo que se sale del cuadro. Es la prueba del pulido 2 (item 207).
//   [PUERTO=8948] node herramientas/rediseno-2026-12-16/pulido2-1g/medir.js [m1|m2|m3 ...] [390x844 ...] [--min=16]
const puppeteer = require('puppeteer-core');
const path = require('path'), fs = require('fs'), http = require('http');
const { MODULOS, TODAS } = require('./capturar.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = +process.env.PUERTO || 8948, RAIZ = path.resolve(process.env.RAIZ || path.join(__dirname, '../../..'));
const dormir = ms => new Promise(r => setTimeout(r, ms));
const TIPOS = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', avif: 'image/avif', png: 'image/png', svg: 'image/svg+xml', mp3: 'audio/mpeg', woff2: 'font/woff2', webm: 'video/webm', mp4: 'video/mp4' };
const servidor = () => new Promise(ok => { const s = http.createServer((q, r) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TIPOS[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }).listen(PUERTO, () => ok(s)); });
function medir(min) {
  const sal = { chicas: [], fuera: [], lienzo: null };
  const vis = el => { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .05) return false; } return true; };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), vistos = new Set();
  while (w.nextNode()) { const t = w.currentNode, el = t.parentElement; if (!t.textContent.trim() || !el || vistos.has(el) || el.closest('script,style,svg,.sr,[aria-hidden=true]')) continue; vistos.add(el);
    if (!vis(el)) continue; const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    if (r.right < 0 || r.left > innerWidth || r.bottom < 0 || r.top > innerHeight) continue;
    let k = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.transform !== 'none') { const m = new DOMMatrix(cs.transform); k *= Math.hypot(m.a, m.b); } if (cs.scale && cs.scale !== 'none') k *= parseFloat(cs.scale); if (cs.zoom && +cs.zoom) k *= +cs.zoom; }
    const px = parseFloat(getComputedStyle(el).fontSize) * k;
    if (px < min - .05) sal.chicas.push(`${px.toFixed(1)} px «${t.textContent.trim().slice(0, 28)}» ${el.tagName.toLowerCase()}.${(el.className.baseVal ?? el.className).toString().split(' ')[0]}`);
    if (r.left < -2 || r.right > innerWidth + 2 || r.top < -2 || r.bottom > innerHeight + 2) sal.fuera.push(`texto «${t.textContent.trim().slice(0, 24)}» ${Math.round(r.left)},${Math.round(r.top)}–${Math.round(r.right)},${Math.round(r.bottom)}`); }
  document.querySelectorAll('button, .b, .pj, .tarjeta, .carta, .cuadro, .ficha, .op').forEach(el => { if (!vis(el)) return; const r = el.getBoundingClientRect(); if (r.width < 4) return;
    if (el.matches('.pj') && (el.matches('.camina,.vuela,.planea') || el.getAnimations({ subtree: false }).some(a => a.playState === 'running'))) return;
    if (el.matches('button,.b,.tarjeta,.carta,.cuadro,.ficha,.op') && (r.left < -2 || r.right > innerWidth + 2 || r.top < -2 || r.bottom > innerHeight + 2)) sal.fuera.push(`${el.tagName.toLowerCase()}.${(el.className.baseVal ?? el.className).toString().split(' ')[0]} «${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 18)}» ${Math.round(r.left)},${Math.round(r.top)}–${Math.round(r.right)},${Math.round(r.bottom)}`); });
  const cv = document.querySelector('#paisaje-kit canvas, #estero canvas, #cielo canvas');
  if (cv) { const r = cv.getBoundingClientRect(), a = (r.width / r.height) / (cv.width / cv.height); sal.lienzo = { estira: +(Math.abs(a - 1) * 100).toFixed(1), fuera: +(Math.max(0, -r.left, r.right - innerWidth, 0) / r.width * 100).toFixed(1), hueco: [Math.round(r.left), Math.round(r.top), Math.round(innerWidth - r.right)] }; }
  return sal;
}
(async () => {
  const args = process.argv.slice(2), mods = args.filter(a => MODULOS[a]), tam = args.filter(a => /^\d+x\d+$/.test(a)).map(a => a.split('x').map(Number));
  const min = +(args.find(a => a.startsWith('--min=')) || '--min=16').slice(6);
  const srv = await servidor(), browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const tareas = []; for (const m of (mods.length ? mods : Object.keys(MODULOS))) for (const v of (tam.length ? tam : TODAS)) tareas.push([m, v]);
  const R = {}; let malas = 0;
  const una = async ([m, [w, h]]) => { const M = MODULOS[m], url = `http://localhost:${PUERTO}/modulos/${M.html}?prueba`;
    const ctx = await browser.createBrowserContext(), page = await ctx.newPage(); await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    const anota = async id => { const r = await page.evaluate(medir, min); R[`${m} ${w}x${h} ${id}`] = r; };
    try { if (M.porUrl) for (const [p, espera, nombre] of M.pantallas) { await page.goto(url + '&p=' + p, { waitUntil: 'networkidle2' }); await dormir(espera); await anota(nombre || p); }
      else { await page.goto(url, { waitUntil: 'networkidle2' }); await page.waitForFunction(() => typeof ir === 'function' && typeof PANTALLAS !== 'undefined', { timeout: 30000 });
        for (const id of M.pantallas) { await page.evaluate(id => ir(id, { sinVelo: true }), id); await dormir(M.espera); await anota(id); } }
    } catch (e) { R[`${m} ${w}x${h} ERROR`] = { chicas: [e.message], fuera: [], lienzo: null }; }
    await ctx.close(); };
  const cola = tareas.slice(); await Promise.all(Array.from({ length: 6 }, async () => { while (cola.length) await una(cola.shift()); }));
  // resumen: por módulo y tamaño, las letras chicas distintas y los máximos del lienzo
  const res = {};
  for (const [k, r] of Object.entries(R)) { const [m, t, id] = k.split(' '), g = res[m + ' ' + t] ||= { chicas: new Map(), fuera: new Set(), estira: 0, recorte: 0 };
    r.chicas.forEach(c => { const cl = c.replace(/«.*»/, '').replace(/^[\d.]+ px/, '').trim(), px = parseFloat(c); const v = g.chicas.get(cl); if (!v || px < v.px) g.chicas.set(cl, { px, ej: c, n: (v ? v.n : 0) + 1, id }); else v.n++; });
    r.fuera.forEach(f => g.fuera.add(id + ': ' + f)); if (r.lienzo) { g.estira = Math.max(g.estira, r.lienzo.estira); g.recorte = Math.max(g.recorte, r.lienzo.fuera); } }
  for (const [k, g] of Object.entries(res).sort()) { const ch = [...g.chicas.values()]; malas += ch.length + g.fuera.size + (g.estira > 1 ? 1 : 0);
    console.log(`\n${k} · lienzo: estira ${g.estira} %, recorta ${g.recorte} % · letras < ${min} px: ${ch.length} · fuera de cuadro: ${g.fuera.size}`);
    ch.sort((a, b) => a.px - b.px).forEach(c => console.log(`   ${c.ej}  (${c.n} veces; p. ej. ${c.id})`)); g.fuera.forEach(f => console.log('   FUERA ' + f)); }
  console.log(malas ? `\n${malas} avisos` : '\nTodo legible, en cuadro y sin estirar.');
  await browser.close(); srv.close(); process.exit(0);
})();
