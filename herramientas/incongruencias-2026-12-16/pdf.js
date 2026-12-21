// Exporta LISTADO.html y DUDAS-DISENO.html a PDF (A4, como define su @page).
//   node herramientas/incongruencias-2026-12-16/pdf.js
const puppeteer = require('puppeteer-core'), path = require('path');
const levantar = require('../auditoria-proyecto-2026-12/medir/servidor_pages.js');
const PUERTO = 8835, BASE = `http://localhost:${PUERTO}/herramientas/incongruencias-2026-12-16/`;
const PIE = { 'LISTADO': 'Historia, actividades y nombres para revisar', 'DUDAS-DISENO': 'Dudas de diseño para Isaac' };
(async () => {
  const srv = await levantar(PUERTO);
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio'] });
  for (const n of Object.keys(PIE)) {
    const p = await b.newPage(); await p.goto(BASE + n + '.html', { waitUntil: 'networkidle0' });
    await p.evaluateHandle('document.fonts.ready');
    await p.pdf({ path: path.join(__dirname, n + '.pdf'), printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: '<span></span>',
      footerTemplate: `<div style="font:9px sans-serif;color:#777;width:100%;text-align:center">${PIE[n]} · <span class="pageNumber"></span> de <span class="totalPages"></span></div>` });
    console.log(n + '.pdf listo'); await p.close();
  }
  await b.close(); srv.close();
})();
