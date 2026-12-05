// F-06 (auditoría 12/2026): imprime a PDF (A4, como «Guardar como PDF») la guía 1G-M01 y las tarjetas, y revisa
// que ninguna página termine en un título, que las cabeceras de las tarjetas conserven su color y que no se
// impriman botones de voz. Deja los PDF en herramientas/auditoria-proyecto-2026-12/despues/impresion/.
//   node herramientas/probar_impresion.js
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const levantar = require('./auditoria-proyecto-2026-12/medir/servidor_pages.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = 8799, BASE = `http://localhost:${PUERTO}/EducaPlay-Primaria-/`;
const OUT = path.join(__dirname, 'auditoria-proyecto-2026-12/despues/impresion'); fs.mkdirSync(OUT, { recursive: true });
const dormir = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FALLA') + ' ' + t); if (!c) fallas++; };
const norm = t => t.replace(/\s+/g, ' ').trim().toLowerCase();

(async () => {
  const srv = await levantar(PUERTO);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--disable-audio-output'] });
  for (const [nombre, url] of [['guia-1g01', 'index.html#/proyectar/guias/1g-01'], ['tarjetas', 'materiales/tarjetas-tesoros-en-el-ibera.html']]) {
    const page = await browser.newPage(); await page.setViewport({ width: 1100, height: 900 });
    await page.goto(BASE + url, { waitUntil: 'networkidle0' }); await dormir(1500);
    await page.emulateMediaType('print');
    const info = await page.evaluate(() => {
      const vis = el => { const s = getComputedStyle(el); return s.display !== 'none' && s.visibility !== 'hidden' && el.getClientRects().length; };
      const voz = [...document.querySelectorAll('.btn-oir,.voz-controles,[data-act="say"],[data-act="repetirVoz"],[data-act="detenerVoz"]')].filter(vis).length;
      const titulos = [...document.querySelectorAll('h1,h2,h3,h4,.momento,.carta-cab')].filter(vis).map(h => h.textContent);
      const cab = document.querySelector('.carta-cab, .ficha header, .banner-mod, .ghead, h1');
      const cs = cab && getComputedStyle(cab);
      return { voz, titulos, ajuste: getComputedStyle(document.documentElement).printColorAdjust, fondoCab: cs && cs.backgroundColor };
    });
    const pdf = path.join(OUT, nombre + '.pdf');
    await page.pdf({ path: pdf, format: 'A4', printBackground: false, preferCSSPageSize: true });
    const paginas = +execFileSync('pdfinfo', [pdf]).toString().match(/Pages:\s+(\d+)/)[1];
    const titulos = new Set(info.titulos.map(norm).filter(Boolean));
    const malas = [];
    for (let i = 1; i <= paginas; i++) {
      const txt = execFileSync('pdftotext', ['-layout', '-f', String(i), '-l', String(i), pdf, '-']).toString().split('\n').map(l => l.trim()).filter(Boolean);
      // las dos últimas líneas con texto (la última puede ser una letra o un número suelto)
      for (const ultima of txt.slice(-2).map(norm)) {
        if (i < paginas && ultima.length > 3 && [...titulos].some(t => t === ultima || (t.length > 12 && t.startsWith(ultima)))) malas.push(i + ': «' + ultima + '»');
      }
    }
    const texto = execFileSync('pdftotext', [pdf, '-']).toString();
    console.log(`${nombre}: ${paginas} páginas`);
    ok(!malas.length, `${nombre}: ninguna página termina en un título` + (malas.length ? ' (' + malas.join(' · ') + ')' : ''));
    ok(info.voz === 0 && !/Repetir voz|Detener voz/.test(texto), `${nombre}: sin botones de voz impresos`);
    ok(info.ajuste === 'exact', `${nombre}: print-color-adjust exact (cabecera ${info.fondoCab})`);
    await page.close();
  }
  await browser.close(); srv.close();
  console.log(fallas ? `${fallas} falla(s)` : 'Impresión: guía y tarjetas verificadas (falta la prueba en papel A4 de Isaac).');
  process.exitCode = fallas ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
