// Mide, en cada momento y encuadre, lo que importa para el pulido 2: tamaño real de los textos, piezas que se pisan o salen de cuadro.
//   [VISTAS=390x844,…] [PUERTO=8826] node herramientas/rediseno-2026-12-16/pulido2-2g-m01/medir.js [momento ...]
const puppeteer = require('puppeteer-core');
const levantar = require('../../auditoria-proyecto-2026-12/medir/servidor_pages.js');
const { MOMENTOS, TODAS } = require('./capturar.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PUERTO = +process.env.PUERTO || 8826;
const VISTAS = process.env.VISTAS ? process.env.VISTAS.split(',').map(v => v.split('x').map(Number)) : TODAS;
const dormir = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const pedidos = process.argv.slice(2), lista = MOMENTOS.filter(m => !pedidos.length || pedidos.some(p => m[0].includes(p)));
  const srv = await levantar(PUERTO);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const tareas = []; for (const m of lista) for (const v of VISTAS) tareas.push([m, v]);
  const filas = [];
  const una = async ([[nombre, id, , estado, pasos], [w, h]]) => {
    const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    const d = Object.assign({ pantalla: null, hechas: [], a2: { rail: [] }, a4: { col: {} }, a5: null, presentados: ['cabecera', 'ESCUCHAR', 'LISTO2', 'LISTO4', 'CONTAR', 'REINICIAR'] }, estado || {});
    await page.evaluateOnNewDocument(d => { try { localStorage.setItem('educaplay_2G-M01_modulo_visor', JSON.stringify(d)); } catch (e) {} }, d);
    try {
      await page.goto(`http://localhost:${PUERTO}/modulos/2G-M01-cuidado-con-el-tronco-que-respira.html?prueba&p=${id}`, { waitUntil: 'networkidle2' });
      await page.waitForFunction(() => typeof ir === 'function' && document.querySelector('#escena')?.childElementCount > 0, { timeout: 30000 });
      if (pasos) await pasos(page); else await dormir(id === 'P1-01' ? 5200 : 4200);
      await page.evaluate(() => typeof vozLibre === 'function' && Promise.race([vozLibre(), new Promise(r => setTimeout(r, 6000))]));
      await dormir(500);
      const r = await page.evaluate(() => {
        const st = document.querySelector('#stage').getBoundingClientRect(), esc = document.querySelector('#escena').getBoundingClientRect();
        const visible = n => { const c = getComputedStyle(n); if (c.visibility === 'hidden' || c.display === 'none' || +c.opacity < .1) return false; const r = n.getBoundingClientRect(); return r.width > 2 && r.height > 2; };
        // textos: tamaño real = font-size × escala acumulada (alto real / alto de diseño)
        const textos = [];
        const w = document.createTreeWalker(document.querySelector('#stage'), NodeFilter.SHOW_TEXT);
        for (let n; (n = w.nextNode());) { const t = n.textContent.trim(); if (!t) continue; const p = n.parentElement; if (!visible(p) || p.closest('[aria-hidden=true],.sr,script,style')) continue;
          let k = 1; for (let e = p; e && e !== document.documentElement; e = e.parentElement) { const c = getComputedStyle(e); if (c.scale && c.scale !== 'none') k *= parseFloat(c.scale); if (c.transform && c.transform !== 'none') { const m = new DOMMatrix(c.transform); k *= Math.hypot(m.a, m.b); } if (c.zoom && c.zoom !== '1') k *= parseFloat(c.zoom) || 1; }
          textos.push([+(parseFloat(getComputedStyle(p).fontSize) * k).toFixed(1), t.slice(0, 34), p.className && String(p.className).slice(0, 18)]); }
        textos.sort((a, b) => a[0] - b[0]);
        const process_min = T => { const v = new Set(), o = []; for (const t of T) { const k = t[0] + '|' + t[2]; if (t[0] >= 16 || v.has(k)) continue; v.add(k); o.push(t); } return o.slice(0, 14); };   // textos de menos de 16 px reales, uno por tamaño y clase
        // cajas que se tocan
        const sel = '.opcion,.caja5,.carta,.casillero,.columna,.tarjeton,.avatar5,.b,#huellas,.consigna,.vineta';
        const cajas = [...document.querySelectorAll(sel)].filter(visible).map(n => { const r = n.getBoundingClientRect(); return { n, r, t: (n.dataset.boton || n.className.toString().split(' ')[0]) + (n.dataset.j ? '#' + n.dataset.j : n.dataset.id ? '#' + n.dataset.id : '') }; });
        const pisa = [], fuera = [];
        for (let i = 0; i < cajas.length; i++) { const a = cajas[i];
          if (a.r.left < st.left - 1 || a.r.right > st.right + 1 || a.r.top < esc.top - 1 || a.r.bottom > esc.bottom + 1) fuera.push(a.t);
          for (let j = i + 1; j < cajas.length; j++) { const b = cajas[j]; if (a.n.contains(b.n) || b.n.contains(a.n)) continue;
            const ox = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), oy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
            if (ox > 1.5 && oy > 1.5) pisa.push(`${a.t}×${b.t} ${ox.toFixed(0)}×${oy.toFixed(0)}`); } }
        // etiquetas de botones contra las demás cajas
        const etqs = [...document.querySelectorAll('.b .etq')].filter(visible).map(n => ({ n, r: n.getBoundingClientRect(), t: 'etq:' + n.textContent.trim() }));
        for (const e of etqs) for (const b of cajas) { if (b.n.contains(e.n)) continue; const ox = Math.min(e.r.right, b.r.right) - Math.max(e.r.left, b.r.left), oy = Math.min(e.r.bottom, b.r.bottom) - Math.max(e.r.top, b.r.top); if (ox > 1.5 && oy > 1.5) pisa.push(`${e.t}×${b.t} ${ox.toFixed(0)}×${oy.toFixed(0)}`); }
        const pjs = [...document.querySelectorAll('#escena .pj')].filter(visible).map(n => { const r = n.getBoundingClientRect(); return `${n.dataset.tipo}[${Math.round(r.left - st.left)}..${Math.round(r.right - st.left)} × ${Math.round(r.top - st.top)}..${Math.round(r.bottom - st.top)}]`; });
        return { stage: [st.left, st.top, st.width, st.height].map(Math.round).join(','), escena: Math.round(esc.height), min: process_min(textos), pisa, fuera, pjs };
      });
      filas.push([nombre, w, r]);
    } catch (e) { filas.push([nombre, w, { error: e.message }]); }
    await ctx.close();
  };
  let i = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (i < tareas.length) await una(tareas[i++]); }));
  filas.sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1]);
  for (const [n, w, r] of filas) console.log(`${n}@${w}`, JSON.stringify(r));
  await browser.close(); srv.close && srv.close(); process.exit(0);
})();
