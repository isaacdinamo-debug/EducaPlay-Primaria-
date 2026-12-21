// D-12 (auditoría 12/2026): ningún :hover del sitio ni del juego fuera de @media (hover:hover), para que en una
// tablet o un celular nada quede «levantado» después de tocar (los de «reducir movimiento» sólo lo anulan). Uso: node herramientas/probar_hover.js
const puppeteer = require('puppeteer-core');
const levantar = require('./auditoria-proyecto-2026-12/medir/servidor_pages.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
(async () => {
  const srv = await levantar(8788); const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio'] }); let total = 0;
  for (const u of ['index.html#/', 'modulos/1G-M01-tesoros-en-el-ibera.html?prueba', 'materiales/tarjetas-tesoros-en-el-ibera.html']) {
    const p = await b.newPage(); await p.goto('http://localhost:8788/EducaPlay-Primaria-/' + u, { waitUntil: 'networkidle2' });
    const sueltos = await p.evaluate(() => { const r = [];
      const ver = (reglas, dentro) => { for (const x of reglas) { if (x.cssRules && x.media) ver(x.cssRules, dentro || /hover:\s*hover|prefers-reduced-motion/.test(x.media.mediaText)); else if (x.cssRules && !x.selectorText) ver(x.cssRules, dentro); else if (x.selectorText && /:hover/.test(x.selectorText) && !dentro) r.push(x.selectorText.slice(0, 80)); } };
      for (const h of document.styleSheets) { try { ver(h.cssRules, false); } catch (e) {} } return r; });
    console.log(u, sueltos.length ? sueltos : 'ok'); total += sueltos.length; await p.close();
  }
  await b.close(); srv.close(); process.exitCode = total ? 1 : 0;
})();
