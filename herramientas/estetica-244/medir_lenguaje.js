// Item 244: mide el lenguaje visual de cada pantalla (sitio y seis juegos) a 390×844 y 1366×768:
// texto visible menor a 16 px, botones con área de toque menor a 46 px, botones rojizos, títulos sin Grandstander.
// Chromium headless con --mute-audio.  NODE_PATH=<puppeteer-core> node herramientas/estetica-244/medir_lenguaje.js <raíz> <salida.json> [filtro]
const puppeteer = require('puppeteer-core');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const [RAIZ, SALIDA, FILTRO] = process.argv.slice(2);
const PUERTO = 8800 + Math.floor(Math.random() * 150), BASE = `http://127.0.0.1:${PUERTO}/`;
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dormir = ms => new Promise(r => setTimeout(r, ms));
const SERVIDOR = path.join(__dirname, '..', 'auditoria-m1', 'fase-c', 'servidor.js');
const src = fs.readFileSync(path.join(__dirname, 'capturar.js'), 'utf8');
const JUEGOS = eval('(' + src.match(/const JUEGOS = (\{[\s\S]*?\n\});/)[1] + ')');
const SITIO = eval('(' + src.match(/const SITIO = (\{.*?\});/)[1] + ')');
function medir() {
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (r.width < 2 || r.height < 2 || s.visibility === 'hidden' || s.display === 'none' || +s.opacity < .05) return null;
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return null;
    for (let p = e.parentElement; p; p = p.parentElement) { const ps = getComputedStyle(p); if (ps.display === 'none' || ps.visibility === 'hidden' || +ps.opacity < .05) return null; }
    return r; };
  const cual = e => (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '') || e.tagName.toLowerCase();
  const chico = {}, toque = {}, rojo = {}, titulo = {};
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { const t = n.nodeValue.trim(); if (t.length < 2) continue; const e = n.parentElement; if (!e || /^(SCRIPT|STYLE|TITLE|NOSCRIPT|TEMPLATE)$/.test(e.tagName) || e.closest('svg,[aria-hidden="true"],.sr,.sr-only,.visually-hidden')) continue;
    const r = vis(e); if (!r) continue; const s = getComputedStyle(e); if (s.clip === 'rect(0px, 0px, 0px, 0px)' || s.clipPath === 'inset(50%)') continue;
    const esc = e.offsetHeight ? r.height / e.offsetHeight : 1; const px = parseFloat(s.fontSize) * (esc > .2 && esc < 5 ? esc : 1); if (px < 15.95) chico[cual(e) + ' ' + px.toFixed(1)] = t.slice(0, 30); }
  for (const e of document.querySelectorAll('button,a[href],[role="button"],input,select,summary,[tabindex="0"]')) { const r = vis(e); if (!r || e.disabled) continue;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, mio = (x, y) => { const h = document.elementFromPoint(x, y); return !h || x < 0 || y < 0 || x > innerWidth || y > innerHeight || h === e || e.contains(h); };
    /* el área de toque puede ser mayor que el dibujo (::after con inset negativo): se prueba a 22,5 px del centro */
    const ancho = r.width >= 45.5 || (mio(cx - 22.5, cy) && mio(cx + 22.5, cy)), alto = r.height >= 45.5 || (mio(cx, cy - 22.5) && mio(cx, cy + 22.5));
    if (!(ancho && alto)) toque[cual(e) + ' ' + Math.round(r.width) + '×' + Math.round(r.height)] = (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 24);
    const s = getComputedStyle(e); for (const c of [s.backgroundColor, s.borderTopColor, s.color]) { const m = c.match(/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/); if (!m || m[4] === '0') continue; const [R, G, B] = [+m[1], +m[2], +m[3]];
      if (R > 150 && R - G > 70 && R - B > 60 && G < 120) rojo[cual(e) + ' ' + c] = 1; } }
  for (const e of document.querySelectorAll('h1,h2,h3,.titulo,[class*="titulo"]')) { const r = vis(e); if (!r || !e.textContent.trim()) continue; const f = getComputedStyle(e).fontFamily; if (!/^"?Grandstander/.test(f)) titulo[cual(e) + ' ' + f.slice(0, 24)] = e.textContent.trim().slice(0, 24); }
  return { chico, toque, rojo, titulo };
}
(async () => {
  const srv = spawn(process.execPath, [SERVIDOR, String(PUERTO)], { env: { ...process.env, RAIZ }, stdio: 'ignore' });
  await dormir(800);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const lista = [], res = {};
  for (const [k, h] of Object.entries(SITIO)) lista.push(['sitio-' + k, 'index.html' + h, 2000]);
  for (const [j, [html, ps]] of Object.entries(JUEGOS)) for (const p of ps) lista.push([j + '-' + p, 'modulos/' + html + '?prueba&p=' + p, 2600]);
  for (const [nombre, url, espera] of lista) {
    if (FILTRO && !new RegExp(FILTRO).test(nombre)) continue;
    for (const [W, H] of [[390, 844], [1366, 768]]) {
      const page = await browser.newPage();
      await page.setViewport({ width: W, height: H, hasTouch: W < 700, isMobile: W < 700 });
      try { await page.goto(BASE + url, { waitUntil: 'load', timeout: 60000 }); await dormir(espera); res[nombre + '-' + W] = await page.evaluate(medir); } catch (e) { res[nombre + '-' + W] = { error: String(e).slice(0, 120) }; }
      await page.close();
    }
  }
  fs.writeFileSync(SALIDA, JSON.stringify(res, null, 1));
  const tot = { chico: 0, toque: 0, rojo: 0, titulo: 0 };
  for (const [k, v] of Object.entries(res)) for (const c in tot) { const n = Object.keys(v[c] || {}).length; tot[c] += n; }
  console.log(JSON.stringify(tot));
  await browser.close(); srv.kill();
})();
