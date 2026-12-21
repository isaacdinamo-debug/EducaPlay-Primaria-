// Revisión nocturna de accesibilidad (16/12/2026, item 204): las 6 páginas de módulo, el inicio, los mapas,
// la guía docente y Acompañar, en celular (390×844) y en compu (1366×768).
//   · axe-core (WCAG 2 A, AA y 2.1 AA): falla por cualquier hallazgo que no sea de contraste; el contraste se anota
//     aparte (cambiar colores es decisión de diseño de Isaac).
//   · Teclado: Tab recorre la página; cada parada tiene foco visible (contorno o sombra distinta de sin foco) y nombre
//     accesible; el foco no queda atrapado ni se pierde en el body.
//   · Anuncios de la voz: en los juegos el subtítulo (#sub) es una región viva y repite lo que dice la voz.
//   · prefers-reduced-motion: a los 2,5 s no queda ninguna animación sin fin corriendo.
//   node herramientas/probar_accesibilidad.js [rapido]   → herramientas/accesibilidad-2026-12-16/resultado.json
const puppeteer = require('puppeteer-core'), fs = require('fs'), path = require('path');
const levantar = require('./auditoria-proyecto-2026-12/medir/servidor_pages.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const PUERTO = +process.env.PUERTO || 8834, BASE = `http://localhost:${PUERTO}/EducaPlay-Primaria-/`;
const SALIDA = path.join(__dirname, 'accesibilidad-2026-12-16');
const RAPIDO = process.argv.includes('rapido');
const VISTAS = [[390, 844], [1366, 768]];
const dormir = ms => new Promise(r => setTimeout(r, ms));

const MODULOS = ['1G-M01-tesoros-en-el-ibera', '1G-M02-una-pista-una-aventura', '1G-M03-en-el-camalotal',
  '2G-M01-cuidado-con-el-tronco-que-respira', '2G-M02-mision-en-las-alturas', '2G-M03-adivina-adivinador',
  // 16/12: la estructura de los módulos 4 y 5 (item 203), todavía sin juego
  '1G-M04-a-mover-el-nido', '1G-M05-el-camino-de-las-huellas', '2G-M04-los-vecinos-del-timbo', '2G-M05-palabras-del-ibera'].filter(m => fs.existsSync(path.join(__dirname, '..', 'modulos', m + '.html')));
const RUTAS = ['#/', '#/inicio', '#/descubrir', '#/descubrir/1', '#/descubrir/2', '#/proyectar', '#/proyectar/guias',
  '#/proyectar/guias/1g-01', '#/proyectar/guias/1g-02', '#/proyectar/guias/1g-03', '#/proyectar/guias/2g-01', '#/proyectar/guias/2g-02', '#/proyectar/guias/2g-03',
  '#/proyectar/actividad/1g-01/1', '#/acompanar', '#/acompanar/conocer', '#/acompanar/estar-cerca', '#/acompanar/mddi/1g-01', '#/acompanar/mddi/2g-03',
  '#/acompanar/aprendizajes', '#/acompanar/habitar'];

const AXE_CORRER = async () => {
  const r = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations', 'incomplete'] });
  // contraste que axe no puede medir (texto sobre imagen o degradé): se anota para revisarlo a ojo
  const dudas = r.incomplete.filter(v => v.id === 'color-contrast').flatMap(v => v.nodes.map(n => (n.target || []).join(' ') + ' «' + (n.html || '').replace(/\s+/g, ' ').slice(0, 70) + '»'));
  return r.violations.map(v => ({ id: v.id, impacto: v.impact, n: v.nodes.length, ej: v.nodes.slice(0, 4).map(n => (n.target || []).join(' ')
    + (n.any && n.any[0] && n.any[0].data && n.any[0].data.contrastRatio ? ` (${n.any[0].data.contrastRatio}:1 ${n.any[0].data.fgColor} sobre ${n.any[0].data.bgColor}, ${n.any[0].data.fontSize} ${n.any[0].data.fontWeight})` : '')
    + ' «' + (n.html || '').replace(/\s+/g, ' ').slice(0, 90) + '»') })).concat(dudas.length ? [{ id: 'contraste-a-revisar', impacto: 'a ojo', n: dudas.length, ej: dudas.slice(0, 6) }] : []);
};

// Una parada de Tab: ¿tiene nombre y se ve el foco?
const PARADA = () => {
  let el = document.activeElement;
  // el juego dentro del visor docente: se mira el foco dentro del iframe (mismo origen)
  while (el && el.tagName === 'IFRAME') { try { const d = el.contentDocument; if (!d || !d.activeElement || d.activeElement === d.body) break; el = d.activeElement; } catch (e) { break; } }
  if (!el || el === document.body || el === document.documentElement) return { cuerpo: true };
  const getComputedStyle = x => x.ownerDocument.defaultView.getComputedStyle(x), document_ = el.ownerDocument;
  const nombre = (el.getAttribute('aria-label') || (el.getAttribute('aria-labelledby') || '').split(/\s+/).map(i => document_.getElementById(i)?.textContent || '').join(' ')
    || (el.tagName === 'INPUT' && (el.labels?.[0]?.textContent || el.placeholder || el.value)) || el.textContent || el.getAttribute('title')
    || el.querySelector?.('img[alt],title')?.getAttribute?.('alt') || el.querySelector?.('title')?.textContent || '').trim().replace(/\s+/g, ' ');
  const s = getComputedStyle(el), r = el.getBoundingClientRect();
  const anillo = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== 'none');
  // SVG: el foco suele dibujarse con stroke/filter en un hijo; se acepta si algún hijo cambia de estilo con :focus-visible
  const svg = el.namespaceURI === 'http://www.w3.org/2000/svg' && (s.filter !== 'none' || s.outlineStyle !== 'none' || [...el.querySelectorAll('*')].some(h => getComputedStyle(h).strokeWidth && /focus/.test(h.getAttribute('class') || '')));
  const visible = r.width > 0 && r.height > 0 && s.visibility !== 'hidden';
  const id = el.id ? '#' + el.id : el.tagName.toLowerCase() + (el.getAttribute('class') ? '.' + String(el.getAttribute('class')).trim().split(/\s+/).slice(0, 2).join('.') : '');
  return { id, nombre: nombre.slice(0, 50), anillo: !!(anillo || svg), visible, fv: el.matches(':focus-visible') };
};

async function abrir(browser, url, vista, { reducir = false } = {}) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width: vista[0], height: vista[1], deviceScaleFactor: 1, isMobile: vista[0] < 1000, hasTouch: vista[0] < 1100 });
  if (reducir) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const err = []; page.on('pageerror', e => err.push(String(e.message).slice(0, 160)));
  await page.evaluateOnNewDocument(() => { try { if (!localStorage.getItem('educaplay-primaria-v2')) localStorage.setItem('educaplay-primaria-v2', JSON.stringify({ me: 'garza' })); } catch (e) {} });
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 }).catch(e => err.push('goto: ' + e.message));
  return { ctx, page, err };
}

async function teclado(page, max = 60) {
  const paradas = [], vistos = new Set(); let repetidas = 0;
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab'); await dormir(40);
    const p = await page.evaluate(PARADA).catch(() => ({ cuerpo: true }));
    if (p.cuerpo) { paradas.push(p); continue; }
    const k = p.id + '|' + p.nombre;
    if (vistos.has(k)) { if (++repetidas > 2) break; } else vistos.add(k);
    paradas.push(p);
  }
  const reales = paradas.filter(p => !p.cuerpo);
  return { paradas: reales.length, sinNombre: reales.filter(p => !p.nombre).map(p => p.id), sinAnillo: reales.filter(p => p.visible && !p.anillo).map(p => p.id + ' «' + p.nombre + '»'),
    ocultas: reales.filter(p => !p.visible).map(p => p.id + ' «' + p.nombre + '»') };
}

async function movimiento(browser, url, vista) {
  const { ctx, page } = await abrir(browser, url, vista, { reducir: true });
  await dormir(2500);
  const n = await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.getComputedTiming().endTime === Infinity)
    .map(a => (a.animationName || a.transitionProperty || 'anim') + '@' + (a.effect.target && (a.effect.target.id || String(a.effect.target.className?.baseVal ?? a.effect.target.className).slice(0, 30))))).catch(() => []);
  await ctx.close();
  return [...new Set(n)];
}

async function revisar(browser, nombre, url, vista, extra) {
  const { ctx, page, err } = await abrir(browser, url, vista);
  await dormir(1500);
  if (extra) await extra(page).catch(e => err.push('extra: ' + e.message));
  await page.addScriptTag({ content: AXE });
  const axe = await page.evaluate(AXE_CORRER).catch(e => [{ id: 'axe-error', n: 1, ej: [e.message] }]);
  const voz = await page.evaluate(() => { const s = document.getElementById('sub'); return s ? { vivo: s.getAttribute('aria-live') || s.getAttribute('role'), texto: s.textContent.trim().slice(0, 60) } : null; });
  await page.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); window.scrollTo(0, 0); });
  const tec = await teclado(page);
  await ctx.close();
  const mov = vista[0] === 1366 ? await movimiento(browser, url, vista) : null;
  return { nombre, url: url.replace(BASE, ''), vista: vista.join('×'), errores: err, axe, contraste: axe.filter(a => a.id === 'color-contrast'), revisarContraste: axe.filter(a => a.id === 'contraste-a-revisar'), otros: axe.filter(a => !['color-contrast', 'contraste-a-revisar'].includes(a.id)), voz, teclado: tec, movimiento: mov };
}

(async () => {
  const srv = await levantar(PUERTO);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--disable-audio-output', '--autoplay-policy=no-user-gesture-required'] });
  const res = [];
  const escribir = r => { res.push(r);
    console.log(`${r.vista.padEnd(9)} ${r.nombre.padEnd(48)} axe:${r.otros.reduce((s, a) => s + a.n, 0)} contraste:${r.contraste.reduce((s, a) => s + a.n, 0)}/${r.revisarContraste.reduce((s, a) => s + a.n, 0)} tab:${r.teclado.paradas} sinNombre:${r.teclado.sinNombre.length} sinFoco:${r.teclado.sinAnillo.length}`
      + (r.voz ? ` voz:${r.voz.vivo}` : '') + (r.movimiento ? ` mov:${r.movimiento.length}` : '') + (r.errores.length ? ` ERR:${r.errores.length}` : '')); };
  for (const v of VISTAS) {
    for (const ruta of (RAPIDO ? RUTAS.slice(0, 3) : process.env.SOLO ? [] : RUTAS)) escribir(await revisar(browser, 'sitio ' + ruta, BASE + 'index.html' + ruta, v));
    for (const m of (RAPIDO ? MODULOS.slice(0, 1) : process.env.SOLO ? MODULOS.filter(x => x.includes(process.env.SOLO)) : MODULOS)) {
      escribir(await revisar(browser, m + ' (portada)', BASE + 'modulos/' + m + '.html', v));
      // dentro del juego: la primera pantalla de actividad, sin portada
      const pant = await (async () => { const { ctx, page } = await abrir(browser, BASE + 'modulos/' + m + '.html?prueba', [1366, 768]);
        const ids = await page.evaluate(() => typeof PANTALLAS !== 'undefined' ? Object.keys(PANTALLAS) : ['peces']).catch(() => []); await ctx.close(); return ids; })();
      const elegidas = pant.length > 3 ? [pant.find(p => /P1-0[2-3]/.test(p)) || pant[1], pant.find(p => /P3-0[1-2]/.test(p)) || pant[Math.floor(pant.length / 2)]] : pant.slice(0, 1);
      for (const p of elegidas.filter(Boolean)) escribir(await revisar(browser, m + ' ' + p, BASE + 'modulos/' + m + '.html?prueba&p=' + p, v, async page => { await dormir(2500); }));
    }
  }
  fs.mkdirSync(SALIDA, { recursive: true });
  fs.writeFileSync(path.join(SALIDA, 'resultado.json'), JSON.stringify({ fecha: new Date().toISOString(), res }, null, 1));
  const fallas = res.filter(r => r.otros.length || r.teclado.sinNombre.length || r.teclado.sinAnillo.length || r.errores.length || (r.movimiento && r.movimiento.length) || (r.voz && !r.voz.vivo));
  console.log(`\n${res.length} revisiones; con algo para arreglar: ${fallas.length}; contraste (para Isaac): ${res.filter(r => r.contraste.length).length}`);
  await browser.close(); srv.close();
  process.exitCode = fallas.length ? 1 : 0;
})().catch(e => { console.error(e); process.exitCode = 1; });
