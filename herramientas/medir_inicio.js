// Peso del inicio en frío (15/12/2026, item 199): abre el sitio sin caché ni service worker, servido SIN compresión HTTP
// (como el peor caso de un servidor estático), y suma los bytes de cada pedido hasta que la primera pantalla queda quieta.
// Meta: ≤ 500 KB en celular (390×844) y escritorio (1366×768).
//   node herramientas/medir_inicio.js [ruta, por defecto «#/»]   → imprime el total y los pedidos más pesados
const puppeteer = require('puppeteer-core'), http = require('http'), fs = require('fs'), path = require('path');
const RAIZ = path.dirname(__dirname), PUERTO = +(process.env.PUERTO || 8789), RUTA = process.argv.slice(2).find(a => a !== '-v') || '#/';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(RAIZ, p); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise(ok => srv.listen(PUERTO, ok));
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio'] });
  const res = {}; let fallo = 0;
  for (const [nombre, vp] of [['celular 390×844', { width: 390, height: 844, isMobile: true, hasTouch: true }], ['escritorio 1366×768', { width: 1366, height: 768 }]]) {
    const ctx = await b.createBrowserContext(), p = await ctx.newPage(); await p.setViewport(vp);
    const c = await p.createCDPSession(); await c.send('Network.enable'); await c.send('Network.setCacheDisabled', { cacheDisabled: true });
    const url = {}, bytes = {};
    c.on('Network.requestWillBeSent', e => { url[e.requestId] = e.request.url; });
    c.on('Network.loadingFinished', e => { bytes[e.requestId] = e.encodedDataLength; });
    await p.goto(`http://127.0.0.1:${PUERTO}/${RUTA}`, { waitUntil: 'networkidle0', timeout: 120000 });
    await new Promise(r => setTimeout(r, 2500));
    const lista = Object.entries(bytes).map(([id, n]) => [url[id].replace(/^http:\/\/127\.0\.0\.1:\d+\//, '').replace(/\?v=\w+$/, ''), n]).filter(([u]) => !u.startsWith('data:')).sort((a, b) => b[1] - a[1]);
    const tot = lista.reduce((s, x) => s + x[1], 0); res[nombre] = { kb: Math.round(tot / 1024), pedidos: lista.length, mayores: lista.slice(0, 25).map(([u, n]) => `${(n / 1024).toFixed(1)} KB ${u}`) };
    console.log(`${tot / 1024 <= 500 ? 'ok   ' : 'FALLA'} inicio ${RUTA} en frío sin compresión, ${nombre}: ${(tot / 1024).toFixed(0)} KB en ${lista.length} pedidos (meta 500 KB)`);
    if (process.argv.includes('-v')) lista.forEach(([u, n]) => console.log(`      ${(n / 1024).toFixed(1).padStart(7)} KB  ${u}`));
    if (tot / 1024 > 500) fallo++;
    await ctx.close();
  }
  await b.close(); srv.close(); process.exit(fallo ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
