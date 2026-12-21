// Rehace los PDF para imprimir de 1G-M02 y 2G-M01 desde su HTML (9/12: los títulos pasaron de Baloo 2, que el sitio ya
// no tiene, a Playpen Sans, la letra de la tipografía D). Mismo A4 y márgenes que define cada HTML (@page).
//   python3 -m http.server 8791 ; NODE_PATH=node_modules node herramientas/modulos-docentes-12-09/pdf_materiales.js
// 9/12 (peso): después de rehacerlos, pasar herramientas/peso-y-motor-12-09/aligerar_pdf.py (≤ 1,5 MB, ilustraciones en JPEG).
const puppeteer = require('puppeteer-core'), path = require('path');
const BASE = process.env.MEDIR_BASE || 'http://localhost:8791/';
(async () => {
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio'] });
  for (const f of ['tarjetas-una-pista-una-aventura', 'cuadernillo-cuidado-con-el-tronco-que-respira']) {
    const p = await b.newPage(); await p.goto(BASE + 'materiales/' + f + '.html', { waitUntil: 'networkidle0' });
    await p.evaluateHandle('document.fonts.ready');
    await p.pdf({ path: path.resolve(__dirname, '..', '..', 'materiales', f + '.pdf'), printBackground: true, preferCSSPageSize: true });
    console.log('listo', f + '.pdf'); await p.close();
  }
  await b.close();
})();
