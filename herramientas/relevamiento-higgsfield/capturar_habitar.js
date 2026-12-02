// Tanda 1 integrada · capturas de Habitar lo digital en pantalla real (390×844, 844×390 y 1366×768):
// las guías de «Disfrutar y cuidarse» (Yvy) y «Compartir experiencias» (Ñasaindy), y Kapi en
// «Mi truco para calmarme» (arranque «¡uy!» y reintento «¡dale, otra vez!») y en la escalera.
//   python3 -m http.server 8791 --bind 127.0.0.1   (desde la raíz del sitio)
//   NODE_PATH=<puppeteer-core> node herramientas/relevamiento-higgsfield/capturar_habitar.js <carpeta>
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const BASE = process.env.MEDIR_BASE || 'http://127.0.0.1:8791/';
const OUT = process.argv[2] || path.join(__dirname, 'integrada-capturas', 'despues');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const TAM = [[390, 844], [844, 390], [1366, 768]];
const dormir = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const errores = [], faltan = [];
  for (const [W, H] of TAM) {
    const page = await browser.newPage(); const eti = `${W}x${H}`;
    page.on('pageerror', e => errores.push(`${eti}: ${e.message}`));
    page.on('response', r => { if (r.status() >= 400) faltan.push(`${eti}: ${r.status()} ${r.url()}`); });
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1.5, isMobile: W < 1100, hasTouch: true });
    await page.goto(BASE + 'index.html#/inicio', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => localStorage.setItem('educaplay-primaria-v2', JSON.stringify({ me: 'guacamayo', vozVersion: 1, voz: false })));
    const foto = async (n, sel) => { if (sel) await page.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel); await dormir(700); await page.screenshot({ path: path.join(OUT, `${eti}-${n}.png`) }); };
    const ir = async h => { await page.goto(BASE + 'index.html?c=' + Date.now() + h, { waitUntil: 'networkidle2' }); await dormir(1200); };
    for (const t of ['disfrute', 'compartir']) { await ir('#/acompanar/habitar/' + t); await foto('habitar-' + t, '#hab-pj'); }
    // juegos de Kapi (Aprender con autonomía · Para hacer juntos)
    const juego = async nombre => { await ir('#/acompanar/habitar/autonomia');
      await page.evaluate(n => { const b = [...document.querySelectorAll('.hab-item.j')].find(b => b.textContent.toLowerCase().includes(n)); b && b.click(); }, nombre); await dormir(900); };
    await juego('truco'); await foto('truco-uy', '.hj-pj.kapi');
    await page.evaluate(() => hjAccion('triste')); await dormir(400); await foto('truco-dale', '.hj-pj.kapi');
    await juego('escalera'); await page.evaluate(() => { hjAccion('1'); HJ.cola = []; hjAccion('1'); }); await dormir(400); await foto('escalera-dale', '.hj-pj.kapi');
    await page.close();
  }
  await browser.close();
  console.log(errores.length ? 'Errores: ' + errores.join(' | ') : 'Sin errores de JS.', faltan.length ? 'Faltan: ' + faltan.join(' | ') : 'Sin pedidos fallidos.');
})().catch(e => { console.error(e); process.exit(1); });
