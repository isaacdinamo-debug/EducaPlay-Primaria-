// Tanda 1 integrada · capturas del juego del módulo 1 en pantalla real, a velocidad real, acostado (844×390)
// y parado (390×844), en los momentos donde se ve cada pieza nueva:
//   P1-01 Kapi «¡uy!» · P1-03 la rama y, al tocar LISTO con frutos de menos, Kapi «¡dale, otra vez!» y las
//   crías que piden · P2-01 el árbol de los nidos · P2-02 la palmera con los frutos · P3-01 las crías que
//   piden · P5-02 el ocaso. El fondo del estero se ve en todas.
//   python3 -m http.server 8791 --bind 127.0.0.1   (desde la raíz del sitio)
//   NODE_PATH=<puppeteer-core> node herramientas/relevamiento-higgsfield/capturar_juego.js <carpeta> [base]
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || path.join(__dirname, 'integrada-capturas', 'despues');
const BASE = process.argv[3] || process.env.MEDIR_BASE || 'http://127.0.0.1:8791/';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const VISTAS = [['h', 844, 390], ['v', 390, 844]];
const dormir = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const errores = [], faltan = [];
  for (const [o, W, H] of VISTAS) {
    const page = await browser.newPage();
    page.on('pageerror', e => errores.push(`${o}: ${e.message}`));
    page.on('response', r => { if (r.status() >= 400) faltan.push(`${o}: ${r.status()} ${r.url()}`); });
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true });
    const ev = (f, ...a) => page.evaluate(f, ...a);
    const abrir = async p => { await page.goto(BASE + `modulos/1G-M01-tesoros-en-el-ibera.html?p=${p}&subs=0&c=${Date.now()}`, { waitUntil: 'networkidle2' });
      await page.waitForFunction(p => typeof S !== 'undefined' && S.id === p, { timeout: 60000, polling: 100 }, p); };
    // las poses fijas de Kapi duran ≈ 1,1 s antes de volver a la animación de hablar: se espera a que aparezcan
    const pose = async () => { await page.waitForFunction(() => { const i = document.querySelector('.pj[data-tipo=kapi] img.kstill'); return i && i.complete && i.naturalWidth; }, { timeout: 8000, polling: 30 }).catch(() => {}); await dormir(200); };
    const foto = n => page.screenshot({ path: path.join(OUT, `${n}-${o}.png`) });
    const toca = (sel, i = 0) => ev((sel, i) => { const e = document.querySelectorAll(sel)[i]; if (!e) return false; e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); e.dispatchEvent(new MouseEvent('click', { bubbles: true })); return true; }, sel, i);
    const boton = async q => { await page.waitForFunction(q => { const b = document.querySelector(`#acciones [data-boton="${q}"]`); return b && !b.disabled && b.style.display !== 'none' && !Voz.hablando; }, { timeout: 90000, polling: 100 }, q);
      await ev(q => document.querySelector(`#acciones [data-boton="${q}"]`).click(), q); };

    await abrir('portada'); await dormir(2500); await foto('portada');
    await abrir('P1-01'); await pose(); await foto('P1-01-uy');
    await abrir('P1-03'); await page.waitForFunction(() => Inact.lista != null, { timeout: 90000, polling: 100 }); await dormir(600); await foto('P1-03');
    for (const z of ['tr', 'tr', 'h1']) { await toca(`.zona[data-id="${z}"]`); await dormir(900); }
    await boton('LISTO'); await page.waitForFunction(() => S.pichones.some(p => p.classList.contains('pide')), { timeout: 30000, polling: 50 }); await pose(); await foto('P1-03-faltan');
    // al girar el aparato el juego recoloca las piezas: tienen que seguir apoyadas
    await page.setViewport({ width: H, height: W, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true }); await dormir(1500); await foto('P1-03-girado');
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true }); await dormir(800);
    await abrir('P2-01'); await dormir(4200); await foto('P2-01');
    await abrir('P2-02'); await page.waitForFunction(() => document.querySelector('.consigna'), { timeout: 60000 }); await dormir(1500); await foto('P2-02');
    await abrir('P3-01'); await dormir(3000); await foto('P3-01');
    await abrir('P4-02'); await dormir(7000); await foto('P4-02');
    await abrir('P5-01'); await page.waitForFunction(() => document.querySelectorAll('.pichon').length >= 10 && [...document.querySelectorAll('.pichon')].every(p => getComputedStyle(p).opacity > .9), { timeout: 30000, polling: 100 }).catch(() => {}); await dormir(800); await foto('P5-01');
    await abrir('P5-02'); await dormir(3500); await foto('P5-02');
    await page.close();
  }
  await browser.close();
  console.log(errores.length ? 'Errores: ' + errores.join(' | ') : 'Sin errores de JS.', faltan.length ? 'Faltan: ' + faltan.join(' | ') : 'Sin pedidos fallidos.');
})().catch(e => { console.error(e); process.exit(1); });
