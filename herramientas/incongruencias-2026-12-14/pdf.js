// Exporta LISTADO.html a LISTADO.pdf (A4, como define su @page).
//   python3 -m http.server 8791 ; NODE_PATH=node_modules node herramientas/incongruencias-2026-12-14/pdf.js
const puppeteer = require('puppeteer-core'), path = require('path');
const BASE = process.env.MEDIR_BASE || 'http://localhost:8791/';
(async () => {
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio'] });
  const p = await b.newPage(); await p.goto(BASE + 'herramientas/incongruencias-2026-12-14/LISTADO.html', { waitUntil: 'networkidle0' });
  await p.evaluateHandle('document.fonts.ready');
  await p.pdf({ path: path.join(__dirname, 'LISTADO.pdf'), printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: '<div style="font:9px sans-serif;color:#777;width:100%;text-align:center">Historia y nombres para revisar · <span class="pageNumber"></span> de <span class="totalPages"></span></div>' });
  console.log("LISTADO.pdf listo");
  await b.close();
})();
