// Item 243: abre una pantalla (Chromium headless con --mute-audio, nada suena), corre unas acciones y saca capturas.
//   NODE_PATH=<puppeteer-core> node herramientas/animacion-243/ver.js <juego.html> <pantalla> <salida-prefijo> <WxH> '<js acción>' [capturas] [cada ms] [reducido]
const puppeteer = require('puppeteer-core'); const { spawn } = require('child_process'); const path = require('path');
const [HTML, PANT, OUT, VISTA, ACCION, N = '3', CADA = '250', RED] = process.argv.slice(2);
const [W, H] = VISTA.split('x').map(Number);
const RAIZ = path.resolve(__dirname, '..', '..'), PUERTO = 9000 + Math.floor(Math.random() * 300);
const dormir = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const srv = spawn(process.execPath, [path.join(RAIZ, 'herramientas/auditoria-m1/fase-c/servidor.js'), String(PUERTO)], { env: { ...process.env, RAIZ }, stdio: 'ignore' });
  await dormir(700);
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); await p.setViewport({ width: W, height: H, hasTouch: W < 700, isMobile: W < 700 });
  if (RED) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  p.on('pageerror', e => console.log('ERROR', e.message));
  await p.goto(`http://127.0.0.1:${PUERTO}/modulos/${HTML}?p=${PANT}`, { waitUntil: 'load' });
  await dormir(2500);
  if (ACCION) console.log(await p.evaluate(ACCION).catch(e => 'acción: ' + e.message));
  for (let i = 0; i < +N; i++) { await dormir(+CADA); await p.screenshot({ path: `${OUT}-${i}.png` }); }
  await b.close(); srv.kill();
})();
