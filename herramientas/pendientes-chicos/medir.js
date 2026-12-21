// Pendientes chicos (20/12/2026): captura y mide cada pantalla de los seis juegos en las vistas pedidas.
// Por defecto, celular acostado (844×390): texto visible menor a 16 px de pantalla, también el de las etiquetas
// con aria-hidden (se ven igual). Chromium headless con --mute-audio: nada suena por los parlantes.
//   NODE_PATH=<puppeteer-core> [VISTAS=844x390,390x844,1366x768] [SIN_FOTO=1] [TRAS_ADELANTAR=1] [DE_NUEVO=1] node herramientas/pendientes-chicos/medir.js <raíz> <salida> [filtro]
const puppeteer = require('puppeteer-core');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const [RAIZ, SALIDA, FILTRO] = process.argv.slice(2);
const PUERTO = +process.env.PUERTO || 8960 + Math.floor(Math.random() * 30), BASE = `http://127.0.0.1:${PUERTO}/`;
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const VISTAS = (process.env.VISTAS || '844x390').split(',').map(v => v.split('x').map(Number));
const dormir = ms => new Promise(r => setTimeout(r, ms));
const SERVIDOR = path.join(__dirname, '..', 'auditoria-m1', 'fase-c', 'servidor.js');
const src = fs.readFileSync(path.join(__dirname, '..', 'estetica-244', 'capturar.js'), 'utf8');
const JUEGOS = eval('(' + src.match(/const JUEGOS = (\{[\s\S]*?\n\});/)[1] + ')');
function medir() {
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (r.width < 2 || r.height < 2 || s.visibility === 'hidden' || s.display === 'none' || +s.opacity < .05) return null;
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return null;
    for (let p = e.parentElement; p; p = p.parentElement) { const ps = getComputedStyle(p); if (ps.display === 'none' || ps.visibility === 'hidden' || +ps.opacity < .05) return null; }
    return r; };
  const cual = e => { const u = x => x.tagName.toLowerCase() + (x.id ? '#' + x.id : '') + (typeof x.className === 'string' && x.className ? '.' + x.className.trim().split(/\s+/).slice(0, 3).join('.') : ''); return (e.parentElement ? u(e.parentElement) + '>' : '') + u(e); };
  const memo = new WeakMap();
  const escala = e => { if (!e || e === document.documentElement) return 1; if (memo.has(e)) return memo.get(e); const s = getComputedStyle(e); let k = 1;
    const m = s.transform.match(/matrix(3d)?\(([^)]+)\)/); if (m) { const v = m[2].split(',').map(Number); k *= Math.hypot(v[0], v[1]); }
    if (s.scale && s.scale !== 'none') k *= parseFloat(s.scale); if (s.zoom && +s.zoom) k *= +s.zoom;
    k *= escala(e.parentElement); memo.set(e, k); return k; };
  const chico = {};
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { const t = n.nodeValue.trim(); if (t.length < 1) continue; const e = n.parentElement; if (!e || /^(SCRIPT|STYLE|TITLE|NOSCRIPT|TEMPLATE)$/.test(e.tagName) || e.closest('svg,.sr,.sr-only,.visually-hidden')) continue;
    const r = vis(e); if (!r) continue; const s = getComputedStyle(e); if (s.clip === 'rect(0px, 0px, 0px, 0px)' || s.clipPath === 'inset(50%)' || (r.width <= 2 && r.height <= 2)) continue;
    /* escala real en pantalla: se multiplican scale, transform y zoom de cada ancestro (el alto dibujado no sirve: una
       consigna girada medio grado parece más alta de lo que es) */
    const px = parseFloat(s.fontSize) * escala(e);
    if (px < 15.95) chico[cual(e) + ' ' + px.toFixed(1)] = t.slice(0, 40); }
  return { chico, desborde: document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1 };
}
(async () => {
  fs.mkdirSync(SALIDA, { recursive: true });
  const srv = spawn(process.execPath, [SERVIDOR, String(PUERTO)], { env: { ...process.env, RAIZ }, stdio: 'ignore' });
  await dormir(800);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const ARCH = path.join(SALIDA, 'medidas.json');   /* se guarda pantalla por pantalla: si se corta, sigue desde ahí */
  const res = fs.existsSync(ARCH) && !process.env.DE_NUEVO ? JSON.parse(fs.readFileSync(ARCH, 'utf8')) : {};
  for (const [j, [html, ps]] of Object.entries(JUEGOS)) for (const p of ps) {
    const nombre = j + '-' + p; if (FILTRO && !new RegExp(FILTRO).test(nombre)) continue;
    for (const [W, H] of VISTAS) {
      if (res[`${nombre}-${W}x${H}`] && !res[`${nombre}-${W}x${H}`].error && (!process.env.TRAS_ADELANTAR || res[`${nombre}-${W}x${H}+adel`])) continue;
      const page = await browser.newPage(); const errores = []; page.on('pageerror', e => errores.push(String(e).slice(0, 160)));
      const cel = Math.min(W, H) < 700;
      await page.setViewport({ width: W, height: H, hasTouch: cel, isMobile: cel, deviceScaleFactor: cel ? 2 : 1 });
      try { await page.goto(BASE + 'modulos/' + html + '?prueba&p=' + p, { waitUntil: 'load', timeout: 60000 }); await dormir(+process.env.ESPERA || 3200);
        const m = await page.evaluate(medir); if (errores.length) m.errores = errores; res[`${nombre}-${W}x${H}`] = m;
        if (!process.env.SIN_FOTO) await page.screenshot({ path: path.join(SALIDA, `${nombre}-${W}x${H}.jpg`), type: 'jpeg', quality: 80 });
        /* TRAS_ADELANTAR=1: además, la misma pantalla después de tocar ADELANTAR (la consigna y lo que se toca ya están a la vista) */
        if (process.env.TRAS_ADELANTAR) { for (let i = 0; i < 3; i++) { await page.evaluate(() => { const b = document.querySelector('.c-adel:not([hidden])'); if (b && b.getBoundingClientRect().width > 2) b.click(); }); await dormir(2200); }
          await dormir(3500); res[`${nombre}-${W}x${H}+adel`] = await page.evaluate(medir);
          if (!process.env.SIN_FOTO) await page.screenshot({ path: path.join(SALIDA, `${nombre}-${W}x${H}+adel.jpg`), type: 'jpeg', quality: 80 }); }
      } catch (e) { res[`${nombre}-${W}x${H}`] = { error: String(e).slice(0, 160) }; }
      await page.close();
      fs.writeFileSync(ARCH, JSON.stringify(res, null, 1));
    }
  }
  const total = Object.values(res).reduce((a, v) => a + Object.keys(v.chico || {}).length, 0);
  console.log('textos menores a 16 px:', total, '· pantallas con alguno:', Object.values(res).filter(v => v.chico && Object.keys(v.chico).length).length, 'de', Object.keys(res).length,
    '· errores:', Object.values(res).filter(v => v.error || v.errores).length);
  await browser.close(); srv.kill();
})();
