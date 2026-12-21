// Paridad visual de la integración del rediseño (item 207): captura cada pantalla de los seis juegos con el azar fijo y
// las animaciones congeladas, y guarda la huella exacta de cada lienzo (los escenarios de pintarCamalotal y el ibapoy).
//   RAIZ=<copia del repo> [PUERTO=8961] node herramientas/rediseno-2026-12-16/integracion-207/paridad.js <carpeta-salida> [1g-m01 ...]
// Se corre una vez por cada rama (el «antes», con RAIZ en una copia de esa rama) y otra sobre la integración (el «después»);
// comparar.py compara las dos carpetas.
const puppeteer = require('puppeteer-core');
const path = require('path'), fs = require('fs');
const levantar = require('../../auditoria-proyecto-2026-12/medir/servidor_pages.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = +process.env.PUERTO || 8961;
const SAL = path.resolve(process.argv[2] || '/tmp/paridad-207');
const VISTAS = [[390, 844], [1366, 768]];
const JUEGOS = {
  '1g-m01': '1G-M01-tesoros-en-el-ibera.html',
  '1g-m02': '1G-M02-una-pista-una-aventura.html',
  '1g-m03': '1G-M03-en-el-camalotal.html',
  '2g-m01': '2G-M01-cuidado-con-el-tronco-que-respira.html',
  '2g-m02': '2G-M02-mision-en-las-alturas.html',
  '2g-m03': '2G-M03-adivina-adivinador.html'
};
const M3 = [['portada', 3000], ['peces', 5200], ['ranitas', 9000], ['patitos', 9000], ['cuadros', 9000], ['mariposas', 9000], ['niebla', 9000], ['final', 6000]];
const dormir = ms => new Promise(r => setTimeout(r, ms));
// Azar fijo: el mismo orden de tarjetas antes y después.
const azarFijo = () => { let s = 12345; Math.random = () => { s = Math.imul(48271, s) >>> 0; return s / 4294967296; }; };
async function congelar(page) {
  return page.evaluate(async () => {
    document.querySelectorAll('video,audio').forEach(v => { try { v.pause(); v.currentTime = 0; } catch (e) {} });
    for (const a of document.getAnimations()) {
      try { const t = a.effect && a.effect.getComputedTiming(); if (t && isFinite(t.endTime)) a.finish(); else { a.pause(); a.currentTime = 0; } } catch (e) { try { a.pause(); a.currentTime = 0; } catch (e2) {} }
    }
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    // Huella de cada lienzo visible: exacta, sin depender del momento de la captura.
    const dig = async d => { const b = new TextEncoder().encode(d); const h = await crypto.subtle.digest('SHA-256', b); return [...new Uint8Array(h)].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join(''); };
    const out = [];
    for (const c of document.querySelectorAll('canvas')) {
      if (!c.width || !c.height) continue;
      let ruta = []; for (let n = c; n && n !== document.body; n = n.parentElement) ruta.unshift(n.tagName.toLowerCase() + (n.id ? '#' + n.id : '') + (n.classList.length ? '.' + [...n.classList].join('.') : ''));
      try { out.push(ruta.join('>') + ' ' + c.width + 'x' + c.height + ' ' + await dig(c.toDataURL())); } catch (e) { out.push(ruta.join('>') + ' ilegible'); }
    }
    return out;
  });
}
(async () => {
  fs.mkdirSync(SAL, { recursive: true });
  const pedidos = process.argv.slice(3), juegos = Object.keys(JUEGOS).filter(j => !pedidos.length || pedidos.includes(j));
  const srv = await levantar(PUERTO);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required', '--disable-gpu', '--disable-accelerated-2d-canvas', '--disable-gpu-rasterization'] });
  const errores = [], huellas = {};
  const tareas = [];
  for (const j of juegos) {
    let ids;
    if (j === '1g-m03') ids = M3;
    else {
      const p = await browser.newPage(); await p.goto(`http://localhost:${PUERTO}/modulos/${JUEGOS[j]}?prueba`, { waitUntil: 'networkidle2' });
      await p.waitForFunction(() => typeof PANTALLAS !== 'undefined' && Object.keys(PANTALLAS).length, { timeout: 30000 });
      ids = (await p.evaluate(() => Object.keys(PANTALLAS))).map(id => [id, 4500]); await p.close();
    }
    for (const v of VISTAS) for (const id of ids) tareas.push([j, id, v]);
  }
  const una = async ([j, [id, espera], [w, h]]) => {
    const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: w < 1100, hasTouch: w < 1100 });
    await page.evaluateOnNewDocument(azarFijo);
    page.on('pageerror', e => errores.push(`${j}:${id}@${w}: ${e.message}`));
    try {
      await page.goto(`http://localhost:${PUERTO}/modulos/${JUEGOS[j]}?prueba&p=${id}`, { waitUntil: 'networkidle2' });
      await dormir(espera);
      huellas[`${j}-${id}-${w}`] = await congelar(page);
      await page.screenshot({ path: path.join(SAL, `${j}-${id}-${w}.png`) });
      process.stdout.write('.');
    } catch (e) { errores.push(`${j}:${id}@${w}: ${e.message}`); }
    await ctx.close();
  };
  let i = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (i < tareas.length) await una(tareas[i++]); }));
  fs.writeFileSync(path.join(SAL, 'lienzos.json'), JSON.stringify(Object.fromEntries(Object.entries(huellas).sort()), null, 1));
  if (errores.length) console.log('\nERRORES\n' + [...new Set(errores)].join('\n'));
  console.log('\n' + tareas.length + ' capturas en', SAL);
  await browser.close(); srv.close(); process.exit(0);
})();
