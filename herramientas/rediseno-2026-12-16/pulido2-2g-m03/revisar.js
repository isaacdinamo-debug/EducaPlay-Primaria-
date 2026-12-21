// Revisión del pulido 2 de 2.º M03 (item 207): captura cada momento del juego y mide, en la misma pasada,
//   · el tamaño real (px de pantalla) de cada texto visible, y avisa los que quedan por debajo del mínimo;
//   · si algún personaje o forma tocable queda cortado por el borde de la pantalla;
//   · el aumento (--K) de la escena parada.
// Usa los momentos de ../rearmado-2g-m03/capturar.js.
//   [VISTAS=390x844,...] [PUERTO=8826] [MIN=16] node herramientas/rediseno-2026-12-16/pulido2-2g-m03/revisar.js <carpeta-salida> [momento ...]
const puppeteer = require('puppeteer-core'), path = require('path'), fs = require('fs');
const levantar = require('../../auditoria-proyecto-2026-12/medir/servidor_pages.js');
const { MOMENTOS } = require('../rearmado-2g-m03/capturar.js');
const PUERTO = +process.env.PUERTO || 8826, SAL = path.resolve(process.argv[2] || '/tmp/p2b/despues');
const VISTAS = (process.env.VISTAS || '390x844,360x640,768x1024,820x1180,1024x768,1366x768').split(',').map(v => v.split('x').map(Number));
const MIN = +process.env.MIN || 16;
const dormir = ms => new Promise(r => setTimeout(r, ms));
const medir = MIN => {
  const W = innerWidth, H = innerHeight, razon = {};
  const razonDe = f => { if (!razon[f]) { const s = document.body.appendChild(document.createElement('span')); s.style.cssText = `position:fixed;left:0;top:0;font:400 100px ${f};line-height:normal;visibility:hidden;zoom:1`; s.textContent = 'x'; const r = document.createRange(); r.selectNodeContents(s); razon[f] = r.getClientRects()[0].height / 100; s.remove(); } return razon[f]; };
  const visible = el => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
  const textos = [], tw = document.createTreeWalker(document.querySelector('#stage'), NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) { const t = n.nodeValue.trim(); if (!t) continue; const p = n.parentElement; if (!visible(p) || p.closest('svg,.sr,.solo-lector,.pregunta')) continue;
    const r = document.createRange(); r.selectNodeContents(n); const c = r.getClientRects()[0]; if (!c || c.width < 1 || c.right < 0 || c.left > W || c.bottom < 0 || c.top > H) continue;
    const px = c.height / razonDe(getComputedStyle(p).fontFamily); textos.push({ t: t.slice(0, 28), px: +px.toFixed(1), en: (p.className && String(p.className).split(' ')[0]) || p.tagName.toLowerCase(), padre: (p.parentElement?.className || '').toString().split(' ')[0] }); }
  const fuera = [];
  document.querySelectorAll('#escena .pj, #escena .forma, #escena .percha3').forEach(el => { if (!visible(el)) return;
    const d = [...el.querySelectorAll('img,svg')].filter(visible); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    d.forEach(i => { const r = i.getBoundingClientRect(); if (r.width < 2) return; x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); });
    if (x0 > 1e8) return; const st = document.querySelector('#stage').getBoundingClientRect(), a = Math.max(0, st.left), b = Math.min(W, st.right);
    const corte = Math.max(a - x0, x1 - b, 0); if (corte > 3) fuera.push({ quien: el.dataset.tipo || el.dataset.k || el.className, corte: Math.round(corte), ancho: Math.round(x1 - x0), x: [Math.round(x0), Math.round(x1)] }); });
  const st = document.querySelector('#stage');
  return { K: +getComputedStyle(st).getPropertyValue('--K') || 1, chicos: textos.filter(t => t.px < MIN - .25), fuera, n: textos.length };
};
(async () => {
  fs.mkdirSync(SAL, { recursive: true });
  const pedidos = process.argv.slice(3), lista = MOMENTOS.filter(m => !pedidos.length || pedidos.some(p => m[0].includes(p)));
  const srv = await levantar(PUERTO);
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const tareas = []; for (const m of lista) for (const v of VISTAS) tareas.push([m, v]);
  const errores = [], res = {};
  const una = async ([[nombre, id, , estado, pasos], [w, h]]) => {
    const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    page.on('pageerror', e => errores.push(nombre + '@' + w + ': ' + e.message));
    const d = Object.assign({ pantalla: null, hechas: [], a2: null, a3: null, a4: null, a5: null, claves: [], presentados: ['cabecera'] }, estado || {});
    await page.evaluateOnNewDocument(d => { try { localStorage.setItem('educaplay_2G-M03_modulo', JSON.stringify(d)); } catch (e) {} }, d);
    try {
      await page.goto(`http://localhost:${PUERTO}/modulos/2G-M03-adivina-adivinador.html?prueba&p=${id}`, { waitUntil: 'networkidle2' });
      await page.waitForFunction(() => typeof ir === 'function' && document.querySelector('#escena')?.childElementCount > 0, { timeout: 30000 });
      if (pasos) await pasos(page, id); else { await dormir(3200); await page.evaluate(() => typeof vozLibre === 'function' && Promise.race([vozLibre(), new Promise(r => setTimeout(r, 6000))])); await dormir(600); }
      await page.screenshot({ path: path.join(SAL, `${nombre}-${w}.png`) });
      res[`${nombre}@${w}x${h}`] = await page.evaluate(medir, MIN);
      process.stdout.write('.');
    } catch (e) { errores.push(nombre + '@' + w + ': ' + e.message); }
    await ctx.close();
  };
  let i = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (i < tareas.length) await una(tareas[i++]); }));
  fs.writeFileSync(path.join(SAL, 'revision.json'), JSON.stringify(res, null, 1));
  const claves = Object.keys(res).sort();
  console.log('\n== aumento parado (K) por momento =='); for (const [w, h] of VISTAS.filter(v => v[1] >= v[0])) console.log(`${w}x${h}: ` + lista.map(m => (res[`${m[0]}@${w}x${h}`] || {}).K).join(' '));
  console.log('== fuera de cuadro =='); claves.forEach(k => res[k].fuera.length && console.log(k, JSON.stringify(res[k].fuera)));
  console.log(`== textos de menos de ${MIN} px ==`); const porVista = {};
  claves.forEach(k => res[k].chicos.forEach(c => { const v = k.split('@')[1], id = `${c.padre}>${c.en}`; ((porVista[v] = porVista[v] || {})[id] = porVista[v][id] || { px: c.px, ej: c.t, n: 0, en: new Set() }); const o = porVista[v][id]; o.n++; o.px = Math.min(o.px, c.px); o.en.add(k.split('@')[0].slice(0, 2)); }));
  for (const v in porVista) { console.log(v); Object.entries(porVista[v]).sort((a, b) => a[1].px - b[1].px).forEach(([id, o]) => console.log(`  ${o.px} px  ${id}  «${o.ej}»  ×${o.n}  [${[...o.en].join(',')}]`)); }
  if (errores.length) console.log('ERRORES\n' + [...new Set(errores)].join('\n'));
  await browser.close(); srv.close && srv.close(); process.exit(0);
})();
