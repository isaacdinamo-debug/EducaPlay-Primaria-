// Capturas de las pantallas de 2G-M02 a 390 × 844 y 1366 × 768 (item 207, pulido 2: Tatarendy del kit, poses y tablet).
//   RAIZ=<copia del sitio> node herramientas/rediseno-2026-12-16/pulido2-2g-m02/capturar.js <carpeta-salida> [P1-01 ...]
//   El antes se saca de una copia del commit 6158c7f (git archive) con RAIZ; PAISAJE=C lo pinta con el Sol del palmar.
//   Guarda PNG; armar_lamina.py las pasa a WebP.
const puppeteer = require('puppeteer-core');
const { spawn } = require('child_process');
const path = require('path'), fs = require('fs');
const AQUI = path.resolve(__dirname, '../../..');
const RAIZ = path.resolve(process.env.RAIZ || AQUI);
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = +process.env.PUERTO || 8817;
const SAL = path.resolve(process.argv[2] || '/tmp/t207/cap');
// pantalla, espera en ms (el modo ?prueba corre 12 veces más rápido) y preparación del avance guardado
const TODAS = { portada: 2500, 'P1-01i': 1100, 'P1-01': 6500, 'P2-01': 4500, 'P2-02': 6500, 'P3-01': 5500, 'P3-02': 6500, 'P3-04': 5500, 'P4-01': 900, 'P4-02': 6500, 'P4-04': 6500,
  'P5-01': 4500, 'P5-02': 6500, 'P5-03': 6500, 'P5-04': 6500, 'P5-05': 5200 };
// Avance guardado con el que se abre cada pantalla, para verla a mitad de la jugada (igual antes y después).
const AVANCE = {
  'P1-01': { a1: { intro: true, pares: [[0, 0, 0, 1], [1, 1, 2, 1]] } },
  'P2-02': { a2: { col: { a63: 'r10', a67: 'r12', a65: 'r10' } } },
  'P3-02': { a3: { ok: {}, ayuda: false, orden: ['t3', 't1', 't4', 't2'] } },
  'P4-04': { a4: { r1: { apoyo: 'a12', aj: 'r1' } } },
  'P5-04': { a5: { p4: { s1: [3], s2: [] } } }
};
const PANT = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(TODAS);
const VISTAS = (process.env.VISTAS || '390x844,768x1024,820x1180,1024x768,1366x768').split(',').map(v => v.split('x').map(Number));
const dormir = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(SAL, { recursive: true });
  const srv = spawn(process.execPath, [path.join(AQUI, 'herramientas/auditoria-m1/fase-c/servidor.js'), String(PUERTO)], { env: { ...process.env, RAIZ }, stdio: 'ignore' });
  await dormir(700);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  for (const [w, h] of VISTAS) {
    for (const id of PANT) {
      const page = await browser.newPage(); await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: w < 1100, hasTouch: w < 1100 });
      const errores = []; page.on('pageerror', e => errores.push(e.message));
      if (process.env.PAISAJE) await page.evaluateOnNewDocument(p => document.addEventListener('DOMContentLoaded', () => { document.documentElement.dataset.paisaje = p; }), process.env.PAISAJE);
      const real = id.replace(/i$/, '');
      // la entrada de Yvytu no se acelera en el modo de prueba: se la deja llegar para la foto
      if (id === 'P1-01i') await page.evaluateOnNewDocument(() => document.addEventListener('DOMContentLoaded', () => { const e = document.createElement('style'); e.textContent = '#escena .pj{transition-duration:.05s!important}#escena .pj>.in{animation-duration:.05s!important}'; document.head.append(e); }));
      // cada pantalla abre con su avance o sin ninguno: no hereda el de la captura anterior
      await page.evaluateOnNewDocument(d => { try { d ? localStorage.setItem('educaplay_2G-M02_modulo_visor', d) : localStorage.removeItem('educaplay_2G-M02_modulo_visor'); } catch (e) {} }, AVANCE[id] ? JSON.stringify(AVANCE[id]) : '');
      await page.goto(`http://127.0.0.1:${PUERTO}/modulos/2G-M02-mision-en-las-alturas.html?prueba&p=${real}`, { waitUntil: 'load' });
      await dormir(TODAS[id] || 6000);
      await page.screenshot({ path: path.join(SAL, `${id}-${w}.png`) });
      process.stdout.write(id + '@' + w + ' ');
      if (errores.length) console.log('\nERRORES', id, w, errores.slice(0, 5).join(' | '));
      await page.close();
    }
  }
  console.log('\nlisto', SAL);
  await browser.close(); srv.kill(); process.exit(0);
})();
