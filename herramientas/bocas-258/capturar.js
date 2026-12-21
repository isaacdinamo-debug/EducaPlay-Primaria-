// Item 258: abre una pantalla (Chromium headless con --mute-audio: nada suena) y saca una tanda de cuadros para armar un WebP animado.
//   NODE_PATH=<puppeteer-core> RAIZ=<copia a servir> node herramientas/bocas-258/capturar.js <juego.html> <consulta> <carpeta> <WxH> <espera ms> <cuadros> <cada ms> ['<js antes de capturar>'] [x,y,w,h]
// <consulta> es lo que va después de «?» (p. ej. p=P5-02). Los cuadros salen como <carpeta>/c-000.png…
const puppeteer = require('puppeteer-core'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const [HTML, Q, OUT, VISTA, ESPERA = '0', N = '12', CADA = '150', ACCION = '', CLIP = ''] = process.argv.slice(2);
const [W, H] = VISTA.split('x').map(Number);
const RAIZ = process.env.RAIZ || path.resolve(__dirname, '..', '..'), PUERTO = +(process.env.PUERTO || 9300 + Math.floor(Math.random() * 300));
const dormir = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const srv = spawn(process.execPath, [path.join(path.resolve(__dirname, '..', '..'), 'herramientas/auditoria-m1/fase-c/servidor.js'), String(PUERTO)], { env: { ...process.env, RAIZ }, stdio: 'ignore' });
  await dormir(700); fs.mkdirSync(OUT, { recursive: true });
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const p = await b.newPage(); await p.setViewport({ width: W, height: H, hasTouch: W < 900, isMobile: W < 900 });
    p.on('pageerror', e => console.log('ERROR', e.message));
    await p.goto(`http://127.0.0.1:${PUERTO}/modulos/${HTML}?${Q}`, { waitUntil: 'load' });
    await dormir(+ESPERA);
    if (ACCION) console.log(await p.evaluate(ACCION).catch(e => 'acción: ' + e.message));
    const clip = CLIP ? (([x, y, width, height]) => ({ x, y, width, height }))(CLIP.split(',').map(Number)) : undefined;
    let t = Date.now();
    for (let i = 0; i < +N; i++) { await p.screenshot({ path: path.join(OUT, `c-${String(i).padStart(3, '0')}.png`), clip }); t += +CADA; await dormir(Math.max(0, t - Date.now())); }
  } finally { await b.close(); srv.kill(); }
})();
