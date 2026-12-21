// Capturas de 2.º M1 con cada propuesta de Yrupe en el lugar de la actual (item 235, etapa 1).
//   node herramientas/rediseno-2026-12-16/yrupe/capturar.js <carpeta-de-garza.js> <carpeta-salida>
// No toca el juego: intercepta el pedido de recursos-2g-m01/img/yrupe.webp y sirve la pose quieta de la propuesta,
// recortada al dibujo (el juego le da al dibujo el alto que pide, como a la Yrupe de hoy).
const puppeteer = require('puppeteer-core');
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const levantar = require('../../auditoria-proyecto-2026-12/medir/servidor_pages.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = +process.env.PUERTO || 8841;
const DIB = path.resolve(process.argv[2]), SAL = path.resolve(process.argv[3]);
const VISTAS = [[1366, 768], [390, 844]];
const PANTALLAS = ['portada', 'P1-01', 'P4-03'];
const dormir = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  fs.mkdirSync(SAL, { recursive: true });
  // EXTRA=n:/ruta/recorte.png,h:/ruta/recorte.png captura sólo esas versiones (recorte ya centrado en las patas)
  const extra = (process.env.EXTRA || '').split(',').filter(Boolean).map(e => e.split(':'));
  const cuerpo = extra.length ? {} : { antes: null };
  for (const [k, png] of extra) {
    const w = path.join(SAL, `recorte-${k}.webp`);
    execFileSync('cwebp', ['-quiet', '-lossless', '-z', '9', png, '-o', w]);
    cuerpo[k] = fs.readFileSync(w);
  }
  for (const k of extra.length ? [] : ['a', 'b', 'c']) {
    const rec = path.join(SAL, `recorte-${k}.png`), w = path.join(SAL, `recorte-${k}.webp`);
    // recorte simétrico alrededor de las patas (x = 230 en el cuadro de 440): el juego centra la imagen en x
    execFileSync('python3', ['-I', '-c', 'import sys;from PIL import Image;im=Image.open(sys.argv[1]);a,b,c,d=im.getbbox();m=max(230-a,c-230);im.crop((230-m,b,230+m,d)).save(sys.argv[2])', path.join(DIB, `yrupe-${k}-quieta.png`), rec]);
    execFileSync('cwebp', ['-quiet', '-lossless', '-z', '9', rec, '-o', w]);
    cuerpo[k] = fs.readFileSync(w);
  }
  const srv = await levantar(PUERTO);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const tareas = [];
  for (const k of Object.keys(cuerpo)) for (const p of PANTALLAS) for (const v of VISTAS) tareas.push([k, p, v]);
  const errores = [];
  const una = async ([k, id, [w, h]]) => {
    const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    await page.setBypassServiceWorker(true); await page.setRequestInterception(true);
    page.on('request', r => { if (cuerpo[k] && r.url().includes('recursos-2g-m01/img/yrupe.webp')) r.respond({ status: 200, contentType: 'image/webp', body: cuerpo[k] }); else r.continue(); });
    const d = { pantalla: null, hechas: [], a2: { rail: [] }, a4: { col: {} }, a5: null, presentados: ['cabecera', 'ESCUCHAR', 'LISTO2', 'LISTO4', 'CONTAR', 'REINICIAR'] };
    await page.evaluateOnNewDocument(d => { try { localStorage.setItem('educaplay_2G-M01_modulo_visor', JSON.stringify(d)); } catch (e) {} }, d);
    try {
      await page.goto(`http://localhost:${PUERTO}/modulos/2G-M01-cuidado-con-el-tronco-que-respira.html?prueba&p=${id}`, { waitUntil: 'networkidle2' });
      await page.waitForFunction(() => typeof ir === 'function' && document.querySelector('#escena')?.childElementCount > 0, { timeout: 30000 });
      if (id === 'P1-01') { await page.waitForFunction(() => document.querySelector('.pj[data-tipo=kapi]'), { timeout: 30000 }); await dormir(3600); }
      else await dormir(3800);
      await page.evaluate(nueva => { document.querySelectorAll('.pj').forEach(p => p.classList.remove('habla', 'susto'));
        // la sombra de contacto es la del juego (.pj>.in::before); parado, la garza más ancha da un paso adentro
        if (nueva) { const st = document.createElement('style'); st.textContent = 'html.retrato #escena>.pj[data-tipo=yrupe]{translate:-34px 0}'; document.head.appendChild(st); }
      }, !!cuerpo[k]);
      await dormir(500);
      await page.screenshot({ path: path.join(SAL, `${k}-${id}-${w}.png`) });
      process.stdout.write(`${k}-${id}-${w} `);
    } catch (e) { errores.push(`${k}-${id}-${w}: ${e.message}`); }
    await ctx.close();
  };
  let i = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (i < tareas.length) await una(tareas[i++]); }));
  if (errores.length) console.log('\nERRORES\n' + errores.join('\n'));
  console.log('\nlisto', SAL);
  await browser.close(); srv.close(); process.exit(0);
})();
