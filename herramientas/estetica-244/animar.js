// Item 244: graba cuadros de las pantallas con movimiento (el ambiente del estero y el paso de una pantalla a otra) para la lámina.
// Chromium headless con --mute-audio.  NODE_PATH=<puppeteer-core> node herramientas/estetica-244/animar.js <raíz> <salida>
// Deja <salida>/<escena>-<ancho>/c000.jpg… y tiempos.json; los arma en WebP animado armar_lamina.py.
const puppeteer = require('puppeteer-core');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const [RAIZ, SALIDA] = process.argv.slice(2);
const PUERTO = 8800 + Math.floor(Math.random() * 150), BASE = `http://127.0.0.1:${PUERTO}/`;
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dormir = ms => new Promise(r => setTimeout(r, ms));
const SERVIDOR = path.join(__dirname, '..', 'auditoria-m1', 'fase-c', 'servidor.js');
(async () => {
  const srv = spawn(process.execPath, [SERVIDOR, String(PUERTO)], { env: { ...process.env, RAIZ }, stdio: 'ignore' });
  await dormir(800);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  async function grabar(nombre, W, H, pasos) {
    const dir = path.join(SALIDA, `${nombre}-${W}`); fs.mkdirSync(dir, { recursive: true });
    const page = await browser.newPage(); await page.setViewport({ width: W, height: H, hasTouch: W < 700, isMobile: W < 700 });
    const tiempos = []; let n = 0; const t0 = Date.now();
    const foto = async () => { const f = `c${String(n++).padStart(3, '0')}.jpg`; await page.screenshot({ path: path.join(dir, f), type: 'jpeg', quality: 80 }); tiempos.push([f, Date.now() - t0]); };
    /* los cuadros se sacan de a uno mientras dura cada espera (en paralelo con la navegación la captura no avanza) */
    const durante = async ms => { const fin = Date.now() + ms; while (Date.now() < fin) { await foto(); await dormir(50); } };
    await pasos(page, durante);
    fs.writeFileSync(path.join(dir, 'tiempos.json'), JSON.stringify(tiempos));
    await page.close(); console.log(nombre, W, n, 'cuadros');
  }
  for (const [W, H] of [[390, 844], [1366, 768]]) {
    // el ambiente de la bienvenida: nubes, brillo del agua y pastos
    await grabar('bienvenida', W, H, async (p, d) => { await p.goto(BASE + 'index.html#/', { waitUntil: 'load' }); await d(6500); });
    // de la bienvenida al mapa de 1.º, tocando como un chico
    await grabar('recorrido', W, H, async (p, d) => {
      await p.goto(BASE + 'index.html#/', { waitUntil: 'load' }); await d(1800);
      const toca = async sel => { const e = await p.$(sel); if (e) await e.click().catch(() => {}); };
      await toca('.intro-go'); await d(1800);
      await toca('.door.descubrir'); await d(1800);
      await toca('.comp[data-me="garza"]'); await d(1900);
      await toca('.gcard.g1'); await d(2600);
    });
  }
  await browser.close(); srv.kill();
})();
