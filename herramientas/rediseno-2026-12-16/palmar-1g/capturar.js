// Capturas de 1.º M1, M2 y M3 a 390 × 844 y 1366 × 768 para la lámina de Sol del palmar (item 207).
//   [PUERTO=8831] node herramientas/rediseno-2026-12-16/palmar-1g/capturar.js <carpeta-salida> [m1|m2|m3 ...] [pantalla ...]
// Guarda PNG con el nombre <módulo>-<pantalla>-<ancho>.png; armar_lamina.js las pasa a WebP.
const puppeteer = require('puppeteer-core');
const path = require('path'), fs = require('fs');
const levantar = require('../../auditoria-proyecto-2026-12/medir/servidor_pages.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = +process.env.PUERTO || 8831;
const SAL = path.resolve(process.argv[2] || '/tmp/palmar1g/cap');
const VISTAS = [[390, 844], [1366, 768]];
const dormir = ms => new Promise(r => setTimeout(r, ms));
const MODULOS = {
  m1: { html: '1G-M01-tesoros-en-el-ibera.html', espera: 4200,
    pantallas: ['portada','P1-01','P1-02','P1-03','P2-01','P2-02','P2-03','P2-04','P3-01','P3-02','P4-01','P4-02','P4-03','P4-04','P5-01','P5-02','fin'] },
  m2: { html: '1G-M02-una-pista-una-aventura.html', espera: 3450,
    pantallas: ['portada','P1-01','P1-03','P1-04','P2-01','P2-02','P2-03','P2-04','P3-01','P3-02','P4-01','P4-02','P4-03','P4-04','P5-01','P5-02','P5-03','P5-04','fin'] },
  // 1.º M3 es un viaje continuo: cada momento se abre con ?p= y se espera a que la escena se arme.
  m3: { html: '1G-M03-en-el-camalotal.html', porUrl: true,
    pantallas: [['portada', 3000], ['peces', 5200, 'orilla'], ['ranitas', 9000], ['patitos', 9000], ['cuadros', 9000], ['mariposas', 9000], ['niebla', 9000], ['final', 6000]] }
};
module.exports = { MODULOS };
if (require.main === module) (async () => {
  fs.mkdirSync(SAL, { recursive: true });
  const args = process.argv.slice(3), mods = args.filter(a => MODULOS[a]), pant = args.filter(a => !MODULOS[a]);
  const srv = await levantar(PUERTO);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const errores = [];
  const tareas = [];
  for (const m of (mods.length ? mods : Object.keys(MODULOS))) for (const v of VISTAS) tareas.push([m, v]);
  await Promise.all(tareas.map(async ([m, [w, h]]) => {
    const M = MODULOS[m], url = `http://localhost:${PUERTO}/modulos/${M.html}?prueba`;
    const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    page.on('pageerror', e => errores.push(m + '@' + w + ': ' + e.message));
    const foto = async id => { await page.screenshot({ path: path.join(SAL, `${m}-${id}-${w}.png`) }); process.stdout.write(m + ':' + id + '@' + w + ' '); };
    try {
      if (M.porUrl) {
        for (const [p, espera, nombre] of M.pantallas) { if (pant.length && !pant.includes(nombre || p)) continue;
          await page.goto(url + '&p=' + p, { waitUntil: 'networkidle2' }); await dormir(espera); await foto(nombre || p); }
      } else {
        await page.goto(url, { waitUntil: 'networkidle2' });
        await page.waitForFunction(() => typeof ir === 'function' && typeof PANTALLAS !== 'undefined', { timeout: 30000 });
        for (const id of M.pantallas) { if (pant.length && !pant.includes(id)) continue;
          await page.evaluate(id => ir(id, { sinVelo: true }), id); await dormir(M.espera);
          await page.evaluate(() => document.querySelectorAll('video').forEach(v => { try { v.pause(); } catch (e) {} }));
          await foto(id); }
      }
    } catch (e) { errores.push(m + '@' + w + ': ' + e.message); }
    await ctx.close();
  }));
  if (errores.length) console.log('\nERRORES\n' + [...new Set(errores)].join('\n'));
  console.log('\nlisto', SAL);
  await browser.close(); srv.close && srv.close(); process.exit(0);
})();
