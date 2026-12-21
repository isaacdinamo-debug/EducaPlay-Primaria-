// Capturas de las dos poses provisorias en juego (pulido de 2.º M03, item 207): Yvy de espaldas al irse por el pajonal (P1-04)
// y Tatarendy en vuelo cuando llega a su tronco (P2-04). Las demás capturas salen de ../rearmado-2g-m03/capturar.js.
//   [PUERTO=8825] node herramientas/rediseno-2026-12-16/pulido-2g-m03/capturar_provisorio.js <carpeta-salida>
const puppeteer = require('puppeteer-core'), path = require('path'), fs = require('fs');
const levantar = require('../../auditoria-proyecto-2026-12/medir/servidor_pages.js');
const PUERTO = +process.env.PUERTO || 8825, SAL = path.resolve(process.argv[2] || '/tmp/p2g03/prov');
const MOMENTOS = [
  ['pv-yvy', 'P1-04', '.pj[data-tipo=yvy].de-espaldas', '.pj.de-espaldas{transition:none!important;top:500px!important;scale:.8!important;opacity:1!important}'],
  ['pv-tata', 'P2-04', '.pj.llega3', '.pj.llega3{animation-play-state:paused!important;animation-delay:-.62s!important}.vuelo3{animation:none!important}']];
(async () => {
  fs.mkdirSync(SAL, { recursive: true });
  const srv = await levantar(PUERTO);
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio'] });
  for (const [nombre, id, sel, css] of MOMENTOS) for (const [w, h] of [[390, 844], [1366, 768]]) {
    const p = await b.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    await p.evaluateOnNewDocument(() => localStorage.setItem('educaplay_2G-M03_modulo', JSON.stringify({ pantalla: null, hechas: [], claves: [], presentados: ['cabecera'] })));
    await p.goto(`http://localhost:${PUERTO}/modulos/2G-M03-adivina-adivinador.html?prueba&p=${id}`, { waitUntil: 'networkidle2' });
    await p.waitForFunction(() => typeof ir === 'function' && document.querySelector('#escena')?.childElementCount > 0);
    await p.addStyleTag({ content: css });
    await p.evaluate(id => { ir(id, { sinVelo: true, cortar: true }); }, id);
    await p.waitForSelector('#escena ' + sel, { timeout: 30000 });
    await p.screenshot({ path: path.join(SAL, `${nombre}-${w}.png`) }); await p.close(); process.stdout.write(nombre + '@' + w + ' ');
  }
  await b.close(); srv.close && srv.close(); process.exit(0);
})();
