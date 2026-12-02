// Propuestas de botones «Entrar» y de la escalera de Kapi, capturadas en pantalla real.
// Las propuestas no tocan el sitio: se inyectan (CSS de propuestas/ + un decorador JS) al abrir cada pantalla.
//   python3 -m http.server 8797 --bind 127.0.0.1        (desde la raíz del sitio)
//   NODE_PATH=<puppeteer-core> node herramientas/botones-escalera/capturar.js
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const BASE = process.env.MEDIR_BASE || 'http://127.0.0.1:8797/';
const OUT = path.join(__dirname, 'capturas-propuestas');
const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const TAM = [[390, 844], [844, 390]];
const d = ms => new Promise(r => setTimeout(r, ms));
const css = n => fs.readFileSync(path.join(__dirname, 'propuestas', n), 'utf8');
const PROP = {
  antes: { css: '' },
  A: { css: css('comun.css') + css('boton-a.css'), botones: true },
  B: { css: css('comun.css') + css('boton-b.css'), botones: true },
  C: { css: css('comun.css') + css('boton-c.css'), botones: true },
  E1: { css: css('escalera.css'), escalera: 'v1' },
  E2: { css: css('escalera.css'), escalera: 'v2' },
};
// Lo que haría el cambio de marcado al integrar: un <span class="p-ico"> en el botón y, en la escalera,
// el ícono ilustrado, los rótulos cortados donde corresponde y escalones más altos.
function decorador(cfg) {
  const ROT = ['Esperar<br>un poquito', 'Preguntar', 'Pedir<br>una pista', 'Mostrar<br>una parte', 'Hacerlo<br>juntos'];
  const NOM = ['esperar', 'preguntar', 'pista', 'mostrar', 'juntos'];
  const decorar = () => {
    if (cfg.botones) document.querySelectorAll('#app :is(.gcard .gir,.door .door-go,.pop-btns .btn-accion,.tcard .tcard-ir):not([data-p])').forEach(b => {
      b.dataset.p = 1; const s = document.createElement('span'); s.className = 'p-ico'; s.setAttribute('aria-hidden', 'true'); b.prepend(s); });
    if (cfg.escalera) document.querySelectorAll('#app .hj-esc-b:not([data-p])').forEach(b => {
      b.dataset.p = 1; const n = +b.dataset.a; const col = b.parentElement;
      const alto = matchMedia('(max-height:500px) and (orientation:landscape)').matches ? 62 + n * 17 : 76 + n * 24;
      col.style.setProperty('--h', alto + 'px');
      b.innerHTML = `<img class="p-esc" src="herramientas/botones-escalera/iconos/${cfg.escalera}-${NOM[n - 1]}.webp" alt=""><span>${ROT[n - 1]}</span>`;
    });
    if (cfg.escalera) document.querySelectorAll('#app .hj-col.suelo').forEach(c => c.style.setProperty('--h', '40px'));
  };
  const css = () => { if (cfg.css && !document.getElementById('p-css')) { const s = document.createElement('style'); s.id = 'p-css'; s.textContent = cfg.css; document.head.appendChild(s); } };
  document.addEventListener('DOMContentLoaded', () => { css(); decorar(); new MutationObserver(decorar).observe(document.body, { childList: true, subtree: true }); });
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CH, headless: 'new', args: ['--mute-audio'] });
  const errores = [];
  const SOLO = (process.env.SOLO || '').split(',').filter(Boolean);
  let medidas = {}; try { medidas = JSON.parse(fs.readFileSync(path.join(__dirname, 'medidas.json'))); } catch (e) {}
  for (const [nom, cfg] of Object.entries(PROP)) if (!SOLO.length || SOLO.includes(nom)) for (const [W, H] of TAM) {
    const eti = `${W}x${H}`;
    const page = await browser.newPage();
    page.on('pageerror', e => errores.push(`${nom} ${eti}: ${e.message}`));
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true });
    await page.evaluateOnNewDocument(decorador, { css: cfg.css, botones: !!cfg.botones, escalera: cfg.escalera || '' });
    await page.goto(BASE + 'index.html#/inicio', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => localStorage.setItem('educaplay-primaria-v2', JSON.stringify({ me: 'guacamayo', vozVersion: 1, voz: false })));
    const ir = async h => { await page.goto(BASE + 'index.html?c=' + Date.now() + h, { waitUntil: 'networkidle2' }); await d(1300); };
    const foto = async (n, sel, block = 'center') => { if (sel) await page.evaluate((s, b) => document.querySelector(s)?.scrollIntoView({ block: b }), sel, block); await d(500);
      await page.screenshot({ path: path.join(OUT, `${n}-${nom}-${eti}.png`) }); };
    if (nom === 'antes' || cfg.botones) {
      await ir('#/descubrir'); await foto('descubrir', '.gcard.g1', W > H ? 'start' : 'center');
      if (W < H) for (const st of ['normal', 's-hover', 's-active', 's-focus']) {
        await page.evaluate(st => { const b = document.querySelector('.gcard.g1 .gir'); b.classList.remove('s-hover', 's-active', 's-focus'); if (st !== 'normal') b.classList.add(st); }, st);
        await d(700);
        const r = await page.evaluate(() => { const r = document.querySelector('.gcard.g1 .gir').getBoundingClientRect(); return { x: r.x + scrollX - 22, y: r.y + scrollY - 22, width: r.width + 44, height: r.height + 44 }; });
        await page.screenshot({ path: path.join(OUT, `estado-${st}-${nom}.png`), clip: r });
        await page.evaluate(() => document.querySelector('.gcard.g1 .gir').classList.remove('s-hover', 's-active', 's-focus'));
      }
      await ir('#/inicio'); await foto('inicio', '.door.descubrir .door-go');
      await ir('#/descubrir/1'); await page.evaluate(() => { window.nodeStatus = () => 'hecho'; const w = WORLDS[1]; openPop(w.nodes[0].id); }); await d(900);
      await page.screenshot({ path: path.join(OUT, `mapa-${nom}-${eti}.png`) });
      await ir('#/proyectar'); await foto('proyectar', '.tcard', 'start');
    }
    if (nom === 'antes' || cfg.escalera) {
      await ir('#/acompanar/habitar/autonomia');
      await page.evaluate(() => { const b = [...document.querySelectorAll('.hab-item.j')].find(b => b.textContent.toLowerCase().includes('escalera')); b && b.click(); }); await d(900);
      await page.evaluate(() => { hjAccion('2'); HJ.cola = []; }); await d(900);
      await page.evaluate(() => { HJ.cola = []; HJ.actual = null; hjPintar && hjPintar(); }); await d(600);
      medidas[`${nom} ${eti}`] = await page.evaluate(() => {
        const k = document.querySelector('.hj-col .hj-pj.mini img'), b = k && k.closest('.hj-col').querySelector('.hj-esc-b');
        const corta = [...document.querySelectorAll('.hj-esc-b span')].filter(s => s.scrollWidth > s.clientWidth + 1 || s.getBoundingClientRect().bottom > s.closest('button').getBoundingClientRect().bottom + 1).map(s => s.textContent);
        const anchos = [...document.querySelectorAll('.hj-esc-b')].map(b => Math.round(b.getBoundingClientRect().width));
        return { kapiAireSobreEscalon: k && b ? Math.round(b.getBoundingClientRect().top - k.getBoundingClientRect().bottom) : null, rotulosCortados: corta, anchoEscalones: anchos,
          desborde: document.documentElement.scrollWidth > innerWidth };
      });
      await foto("escalera", ".hj-esc", "center");
    }
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(__dirname, 'medidas.json'), JSON.stringify(medidas, null, 1));
  console.log(JSON.stringify(medidas, null, 1));
  console.log(errores.length ? 'Errores: ' + errores.join(' | ') : 'Sin errores de JS.');
})().catch(e => { console.error(e); process.exit(1); });
