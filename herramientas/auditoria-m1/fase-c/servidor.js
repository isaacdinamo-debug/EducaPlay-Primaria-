// Servidor de prueba que comprime el texto como lo hace Netlify (brotli; si el navegador no lo acepta, gzip).
// Las imágenes, voces, videos y fuentes ya vienen comprimidos y se mandan tal cual.
//   node herramientas/auditoria-m1/fase-c/servidor.js [puerto]   (por defecto 8792, desde cualquier carpeta)
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const RAIZ = process.env.RAIZ ? path.resolve(process.env.RAIZ) : path.resolve(__dirname, '../../..'), PUERTO = +process.argv[2] || 8792;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.webm': 'video/webm', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.pdf': 'application/pdf' };
const TEXTO = new Set(['.html', '.js', '.css', '.json', '.svg']);
const memo = new Map();
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(RAIZ, p); if (!f.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
  fs.stat(f, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404); return res.end('no'); }
    // como Netlify: siempre se revalida, pero con ETag, así que lo repetido vuelve como 304 (sin cuerpo)
    const etag = '"' + st.size.toString(16) + '-' + Math.round(st.mtimeMs).toString(16) + '"';
    const ext = path.extname(f).toLowerCase(), h = { 'Content-Type': TIPOS[ext] || 'application/octet-stream', 'Cache-Control': 'public, max-age=0, must-revalidate', ETag: etag, 'Last-Modified': st.mtime.toUTCString(), 'Accept-Ranges': 'bytes' };
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, h); return res.end(); }
    const rango = req.headers.range && /bytes=(\d*)-(\d*)/.exec(req.headers.range);
    if (rango && !TEXTO.has(ext)) { const i = rango[1] ? +rango[1] : 0, j = rango[2] ? Math.min(+rango[2], st.size - 1) : st.size - 1;
      res.writeHead(206, { ...h, 'Content-Range': `bytes ${i}-${j}/${st.size}`, 'Content-Length': j - i + 1 }); return fs.createReadStream(f, { start: i, end: j }).pipe(res); }
    const acepta = req.headers['accept-encoding'] || '';
    if (TEXTO.has(ext) && /br|gzip/.test(acepta)) {
      const br = /br/.test(acepta), k = f + st.mtimeMs + br;
      let cuerpo = memo.get(k);
      if (!cuerpo) { const d = fs.readFileSync(f); cuerpo = br ? zlib.brotliCompressSync(d, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }) : zlib.gzipSync(d, { level: 9 }); memo.set(k, cuerpo); }
      res.writeHead(200, { ...h, 'Content-Encoding': br ? 'br' : 'gzip', 'Content-Length': cuerpo.length, Vary: 'Accept-Encoding' }); return res.end(cuerpo);
    }
    res.writeHead(200, { ...h, 'Content-Length': st.size }); fs.createReadStream(f).pipe(res);
  });
}).listen(PUERTO, () => console.log('sirviendo', RAIZ, 'en http://localhost:' + PUERTO + '/ (texto comprimido con brotli)'));
