// R-01 (auditoría 12/2026): con el user agent de un iPhone (Safari y Chrome de iOS) no se pide ningún .webm en la
// bienvenida, en «¿Quién sos hoy?» ni en el festejo al elegir compañero, y se ven los pósters (imágenes quietas).
//   node herramientas/probar_safari.js
const puppeteer = require('puppeteer-core');
const levantar = require('./auditoria-proyecto-2026-12/medir/servidor_pages.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = 8785, BASE = `http://localhost:${PUERTO}/EducaPlay-Primaria-/index.html`;
const UAS = { 'iPhone Safari': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  'iPhone Chrome': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1' };
const dormir = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
(async () => {
  const srv = await levantar(PUERTO);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--disable-audio-output', '--autoplay-policy=no-user-gesture-required'] });
  for (const [nombre, ua] of Object.entries(UAS)) for (const [w, h] of [[390, 844], [1024, 1366]]) {
    const ctx = await browser.createBrowserContext(); const p = await ctx.newPage();
    await p.setUserAgent(ua); await p.setViewport({ width: w, height: h, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const webm = []; p.on('request', r => { if (/\.webm(\?|$)/.test(r.url())) webm.push(r.url().split('/').pop()); });
    await p.goto(BASE + '#/', { waitUntil: 'networkidle2' }); await dormir(2500);
    const posters = await p.evaluate(() => document.querySelectorAll('.bienvenida-amigo img, .bienvenida-amigo video[poster]').length);
    await p.goto(BASE + '#/descubrir', { waitUntil: 'networkidle2' }); await dormir(2000);
    const quietos = await p.evaluate(() => document.querySelectorAll('.comp .comp-vivo img').length);
    await p.tap('.comp'); await dormir(2500);   // festejo/saludo del compañero elegido
    console.log(`${webm.length ? 'FALLA' : 'ok   '} ${nombre} ${w}×${h}: ${webm.length} pedidos .webm${webm.length ? ' (' + [...new Set(webm)].slice(0, 4).join(', ') + ')' : ''}; personajes quietos en la bienvenida ${posters}, compañeros quietos ${quietos}`);
    if (webm.length || !quietos) fallas++;
    await ctx.close();
  }
  await browser.close(); srv.close(); process.exitCode = fallas ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
