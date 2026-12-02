// Tanda 2 integrada · capturas en pantalla real, a velocidad real, de los momentos donde se ve cada pieza:
//   juego (acostado 844×390 y parado 390×844): P1-01 Kapi busca el mapa (R16) · P1-03 escondites y botones semilla
//   (R10, R14, R15) · la pausa (R14) · P4-01 la hoja de repaso (R13) · P5-02 el pedacito de mapa (R11) · fin, la medalla (R12)
//   sitio (390×844, 844×390 y 1366×768): mapa de 1.º (R17), guía docente y visor (R19), Habitar: escalera (R22),
//   señal secreta (R23, R24) y trucos (R25).
//   python3 -m http.server 8791 --bind 127.0.0.1   (desde la raíz del sitio; otro puerto para «antes»)
//   NODE_PATH=<puppeteer-core> node herramientas/relevamiento-higgsfield/capturar_integrada2.js <carpeta> <sufijo> [base]
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || path.join(__dirname, 'integrada2-capturas');
const SUF = process.argv[3] || 'despues';
const BASE = process.argv[4] || 'http://127.0.0.1:8791/';
const SOLO = (process.env.SOLO || '').split(',').filter(Boolean);
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dormir = ms => new Promise(r => setTimeout(r, ms));
const quiero = n => !SOLO.length || SOLO.some(s => n.startsWith(s));
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const errores = [], faltan = [];
  const nueva = async (W, H, eti) => { const page = await browser.newPage();
    page.on('pageerror', e => errores.push(`${eti}: ${e.message}`));
    page.on('response', r => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) faltan.push(`${eti}: ${r.status()} ${r.url()}`); });
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1.5, isMobile: W < 1100, hasTouch: true }); return page; };
  const foto = (page, n) => page.screenshot({ path: path.join(OUT, `${n}-${SUF}.webp`), type: 'webp', quality: 62 });
  // ---- juego ----
  for (const [o, W, H] of [['h', 844, 390], ['v', 390, 844]]) {
    const page = await nueva(W, H, 'juego-' + o), ev = (f, ...a) => page.evaluate(f, ...a);
    const abrir = async (p, prueba) => { await page.goto(BASE + `modulos/1G-M01-tesoros-en-el-ibera.html?p=${p}&subs=0${prueba ? '&prueba' : ''}&c=${Date.now()}`, { waitUntil: 'networkidle2' });
      await page.waitForFunction(p => typeof S !== 'undefined' && S.id === p, { timeout: 60000, polling: 100 }, p); };
    if (quiero('juego-P1-01')) { await abrir('P1-01'); await dormir(2600); await foto(page, `juego-P1-01-${o}`); }
    if (quiero('juego-P1-03')) { await abrir('P1-03'); await page.waitForFunction(() => Inact.lista != null, { timeout: 90000, polling: 100 }).catch(() => {}); await dormir(900); await foto(page, `juego-P1-03-${o}`);
      await ev(() => document.querySelector('#btnPausa').click()); await dormir(700); await foto(page, `juego-pausa-${o}`); }
    if (quiero('juego-P4-01')) { await abrir('P4-01', true); await dormir(3500); await foto(page, `juego-P4-01-${o}`); }
    if (quiero('juego-P4-02')) { await abrir('P4-02', true); await dormir(4000); await foto(page, `juego-P4-02-${o}`); }
    if (quiero('juego-P5-02')) { await abrir('P5-02'); await page.waitForFunction(() => { const f = document.querySelector('.mapa-frag'); return f && /scale\(1\)/.test(f.style.transform); }, { timeout: 30000, polling: 100 }).catch(() => {}); await dormir(1700); /* ya en el aire hacia Kapi: se espera a que llegue */ await foto(page, `juego-P5-02-${o}`); }
    if (quiero('juego-fin')) { await abrir('fin', true); await dormir(3000); await foto(page, `juego-fin-${o}`); }
    await page.close();
  }
  // ---- sitio ----
  for (const [W, H] of [[390, 844], [844, 390], [1366, 768]]) {
    const eti = `${W}x${H}`, page = await nueva(W, H, eti);
    await page.goto(BASE + 'index.html#/inicio', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => localStorage.setItem('educaplay-primaria-v2', JSON.stringify({ me: 'guacamayo', vozVersion: 1, voz: false })));
    const ir = async h => { await page.goto(BASE + 'index.html?c=' + Date.now() + h, { waitUntil: 'networkidle2' }); await dormir(1200); };
    const centrar = async sel => { await page.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel); await dormir(600); };
    if (quiero('mapa')) { await ir('#/descubrir/1'); await dormir(800); await foto(page, `mapa-${eti}`); }
    if (quiero('grado')) { await ir('#/descubrir'); await foto(page, `grado-${eti}`); }
    if (quiero('guia')) { await ir('#/proyectar/guias/1g-01'); await foto(page, `guia-${eti}`); }
    if (quiero('visor')) { await ir('#/proyectar/actividad/1g-01/3'); await dormir(1500); await foto(page, `visor-${eti}`); }
    const juego = async nombre => { await ir('#/acompanar/habitar/autonomia');
      await page.evaluate(n => { const re = new RegExp(n); const b = [...document.querySelectorAll('.hab-item.j')].find(b => re.test(b.textContent.toLowerCase())); b && b.click(); }, nombre.source); await dormir(900); };
    if (quiero('hab-escalera')) { await juego(/escalera/); await page.evaluate(() => { hjAccion('2'); }); await dormir(500); await centrar('.hj-arbol'); await foto(page, `hab-escalera-${eti}`); }
    if (quiero('hab-senal')) { await juego(/se[ñn]al/); await centrar('.hj-estero'); await foto(page, `hab-senal-${eti}`); }
    if (quiero('hab-truco')) { await juego(/truco/); await page.evaluate(() => hjAccion('triste')); await dormir(500);
      await page.evaluate(() => { HJ.cola = []; HJ.fase = 1; try { hjPintar(); } catch (e) {} }); await dormir(400);
      await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => /seguir/i.test(b.textContent)); b && b.click(); }); await dormir(500);
      await centrar('.hj-trucos'); await foto(page, `hab-truco-${eti}`); }
    await page.close();
  }
  await browser.close();
  console.log(errores.length ? 'Errores: ' + [...new Set(errores)].join(' | ') : 'Sin errores de JS.', faltan.length ? 'Faltan: ' + [...new Set(faltan)].join(' | ') : 'Sin pedidos fallidos.');
})().catch(e => { console.error(e); process.exit(1); });
