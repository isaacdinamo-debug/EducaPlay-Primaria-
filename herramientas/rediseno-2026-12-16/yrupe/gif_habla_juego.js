// GIF de Yrupe hablando dentro del juego (P1-01, 1366 × 768), para la lámina de integración (item 235).
//   NODE_PATH=<puppeteer-core> node herramientas/rediseno-2026-12-16/yrupe/gif_habla_juego.js <salida.gif>
// Chrome sin ventana y sin sonido; espera a que Yrupe tenga .habla y toma 12 recortes cada 160 ms.
const puppeteer = require('puppeteer-core');
const path = require('path'), fs = require('fs'), os = require('os'), { execFileSync } = require('child_process');
const levantar = require('../../auditoria-proyecto-2026-12/medir/servidor_pages.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const SAL = path.resolve(process.argv[2]);
(async () => {
  const srv = await levantar(8866);
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); await p.setViewport({ width: 1366, height: 768 }); await p.setBypassServiceWorker(true);
  await p.evaluateOnNewDocument(() => localStorage.setItem('educaplay_2G-M01_modulo_visor', JSON.stringify({ pantalla: null, hechas: [], a2: { rail: [] }, a4: { col: {} }, a5: null, presentados: ['cabecera'] })));
  await p.goto('http://localhost:8866/modulos/2G-M01-cuidado-con-el-tronco-que-respira.html?p=P1-01', { waitUntil: 'networkidle2' });
  await p.waitForSelector('.pj[data-tipo=yrupe].habla', { timeout: 60000 });
  await new Promise(o => setTimeout(o, 700)); // que termine de acomodarse la escena (el primer cuadro salía corrido)
  const r = await p.evaluate(() => { const e = document.querySelector('.pj[data-tipo=yrupe]').getBoundingClientRect(); return { x: e.x, y: e.y, w: e.width, h: e.height }; });
  const clip = { x: Math.max(0, r.x - 40), y: Math.max(0, r.y - 30), width: r.w + 80, height: r.h + 50 };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'yrgif-'));
  for (let i = 0; i < 12; i++) { await p.screenshot({ path: path.join(tmp, `c${String(i).padStart(2, '0')}.png`), clip }); await new Promise(o => setTimeout(o, 160)); }
  await b.close(); srv.close();
  execFileSync('python3', ['-I', '-c', 'import sys,glob;from PIL import Image;f=[Image.open(x).convert("RGB").quantize(96) for x in sorted(glob.glob(sys.argv[1]+"/c*.png"))];f[0].save(sys.argv[2],save_all=True,append_images=f[1:],duration=160,loop=0)', tmp, SAL]);
  console.log(SAL, fs.statSync(SAL).size); process.exit(0);
})();
