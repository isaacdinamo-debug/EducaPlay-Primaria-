// Capturas de 1.º M1, M2 y M3 para la lámina del pulido 2 (item 207): celular, tres tablets y pantalla ancha.
//   [PUERTO=8947] [RAIZ=<copia del repo>] node herramientas/rediseno-2026-12-16/pulido2-1g/capturar.js <carpeta-salida> [m1|m2|m3 ...] [pantalla ...] [390x844 ...]
// Guarda PNG con el nombre <módulo>-<pantalla>-<ancho>.png (los anchos no se repiten). RAIZ sirve otra copia del repo (el «antes»).
const puppeteer = require('puppeteer-core');
const path = require('path'), fs = require('fs'), http = require('http');
const { MODULOS } = require('../palmar-1g/capturar.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = +process.env.PUERTO || 8947;
const RAIZ = path.resolve(process.env.RAIZ || path.join(__dirname, '../../..'));
const SAL = path.resolve(process.argv[2] || '/tmp/pulido2/cap');
const TODAS = [[390, 844], [768, 1024], [820, 1180], [1024, 768], [1366, 768]];
const dormir = ms => new Promise(r => setTimeout(r, ms));
const TIPOS = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', avif: 'image/avif', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', mp3: 'audio/mpeg', woff2: 'font/woff2', webm: 'video/webm', mp4: 'video/mp4' };
const servidor = () => new Promise(ok => { const s = http.createServer((q, r) => {
  const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(RAIZ)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TIPOS[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); });
}).listen(PUERTO, () => ok(s)); });
module.exports = { TODAS, MODULOS };
if (require.main === module) (async () => {
  fs.mkdirSync(SAL, { recursive: true });
  const args = process.argv.slice(3), mods = args.filter(a => MODULOS[a]), tam = args.filter(a => /^\d+x\d+$/.test(a)).map(a => a.split('x').map(Number)), pant = args.filter(a => !MODULOS[a] && !/^\d+x\d+$/.test(a));
  const srv = await servidor();
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const errores = [], tareas = [];
  for (const m of (mods.length ? mods : Object.keys(MODULOS))) for (const v of (tam.length ? tam : TODAS)) tareas.push([m, v]);
  const una = async ([m, [w, h]]) => {
    const M = MODULOS[m], url = `http://localhost:${PUERTO}/modulos/${M.html}?prueba`;
    const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    page.on('pageerror', e => errores.push(m + '@' + w + ': ' + e.message));
    const foto = async id => { await page.screenshot({ path: path.join(SAL, `${m}-${id}-${w}.png`) }); process.stdout.write(m + ':' + id + '@' + w + ' '); };
    try {
      if (M.porUrl) {
        for (const [p, espera, nombre] of M.pantallas) { if (pant.length && !pant.includes(nombre || p)) continue;
          await page.goto(url + '&p=' + p, { waitUntil: 'networkidle2' }); await dormir(espera); await foto(nombre || p); }
      } else {
        await page.goto(url, { waitUntil: 'networkidle2' });
        await page.waitForFunction(() => typeof ir === 'function' && typeof PANTALLAS !== 'undefined', { timeout: 30000 });
        for (const id of M.pantallas) { if (pant.length && !pant.includes(id)) continue;
          await page.evaluate(id => ir(id, { sinVelo: true }), id); await dormir(M.espera);
          await page.evaluate(() => document.querySelectorAll('video').forEach(v => { try { v.pause(); } catch (e) {} }));
          await foto(id); }
      }
    } catch (e) { errores.push(m + '@' + w + ': ' + e.message); }
    await ctx.close();
  };
  // de a seis páginas: con más, las esperas fijas quedan cortas
  const cola = tareas.slice(); await Promise.all(Array.from({ length: 6 }, async () => { while (cola.length) await una(cola.shift()); }));
  if (errores.length) console.log('\nERRORES\n' + [...new Set(errores)].join('\n'));
  console.log('\nlisto', SAL);
  await browser.close(); srv.close(); process.exit(0);
})();
