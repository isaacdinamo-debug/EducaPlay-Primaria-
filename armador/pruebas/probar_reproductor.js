// Reproductor gris del armador para docentes, etapa 0 (item 250). Prueba en Chrome sin interfaz y mudo (--mute-audio):
//   1. las cinco fichas de ejemplo (1.º M2 completo y una por mecánica: M01, M03, M04, M05) se juegan de punta a punta,
//      a 390 (celular, táctil) y a 1366: se equivoca a propósito en cada ronda, oye la devolución, acierta y sigue;
//   2. ninguna frase se corta salvo con ADELANTAR, que saltea sólo relato y nunca una consigna;
//   3. el personaje que suena es el único que se anima; con reducir movimiento no hay animación;
//   4. PAUSA congela, AYUDA dice la pista, la inactividad dispara su pista;
//   5. la ficha se carga arrastrando el archivo, eligiéndolo o pegando el JSON (con texto de más alrededor);
//   6. la validación dice en claro qué falta o qué está mal (y no deja jugar una ficha con errores);
//   7. a la vista: nada de texto menor a 16 px, toques de 46 px o más, sin botones rojos, sin desborde horizontal,
//      y el aviso «Voz provisoria del dispositivo: la voz final la graba Isaac» siempre visible;
//   8. la voz del dispositivo se prueba silenciada: volumen 0, y además Chrome mudo.
//   NODE_PATH=<carpeta con puppeteer-core> node armador/pruebas/probar_reproductor.js [--cuadros <carpeta>] [--sin-voz]
// Sale con 1 si algo falla.
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const AQUI = path.dirname(__dirname);
const URL0 = 'file://' + path.join(AQUI, 'reproductor-gris.html');
const args = process.argv.slice(2);
const CUADROS = args.includes('--cuadros') ? args[args.indexOf('--cuadros') + 1] : null;
if (CUADROS) fs.mkdirSync(CUADROS, { recursive: true });
const dormir = ms => new Promise(r => setTimeout(r, ms));
const VISTAS = [{ n: '390', width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, { n: '1366', width: 1366, height: 768 }];
let fallas = 0;
const ok = (cond, msg) => { if (cond) console.log('  ✔ ' + msg); else { fallas++; console.log('  ✖ ' + msg); } return cond; };

async function abrir(browser, vista, query = 'rapido', reducir = false) {
  const page = await browser.newPage();
  await page.setViewport(vista);
  if (reducir) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const errores = [];
  page.on('pageerror', e => errores.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errores.push(m.text()); });
  await page.evaluateOnNewDocument(() => {   // registra cada frase que se le pide a la voz del dispositivo
    window.__dichas = [];
    if (window.speechSynthesis) { const orig = speechSynthesis.speak.bind(speechSynthesis);
      speechSynthesis.speak = u => { window.__dichas.push({ texto: u.text, volumen: u.volume, t: performance.now() });
        u.addEventListener('end', () => { const d = window.__dichas.find(x => x.texto === u.text && !x.fin); if (d) d.fin = 'end'; });
        u.addEventListener('error', e => { const d = window.__dichas.find(x => x.texto === u.text && !x.fin); if (d) d.fin = 'error:' + e.error; });
        return orig(u); }; }
  });
  await page.goto(URL0 + (query ? '?' + query : ''), { waitUntil: 'load' });
  return { page, errores };
}
const estado = page => page.evaluate(() => window.__gris.estado());
/* toca una carta como lo haría una persona: primero la deja a la vista (en celular el pie con botones y subtítulo queda fijo abajo) */
async function tocar(page, sel) { await page.$eval(sel, e => e.scrollIntoView({ block: 'center' })); await page.click(sel); }

/* juega la ficha cargada hasta el final; en cada ronda prueba primero una equivocada y, en M05 con LISTO, también la que falta */
async function jugarHastaElFinal(page, ficha, etiqueta, opciones = {}) {
  const porId = new Map(ficha.pantallas.map(p => [p.id, p]));
  const hechos = new Set(); const hablantes = []; const t0 = Date.now();
  let ultimo = '';
  while (Date.now() - t0 < 90000) {
    const e = await estado(page);
    if (e.hablando && e.quien) hablantes.push({ quien: e.quien, anima: e.hablante });
    if (e.fase === 'terminado') return { ok: true, hablantes };
    const clave = `${e.pantalla}|${e.ronda}`;
    if ((e.fase === 'salida' || e.fase === 'portada') && !e.ocupada) {
      const b = await page.$('#bSeguirPantalla:not([hidden]):not([disabled])');
      if (b) { await b.click(); await dormir(60); continue; }
    }
    if (e.fase === 'elegir' && e.habilitado && !e.ocupada) {
      const p = porId.get(e.pantalla); const r = p.rondas[e.ronda]; const cod = p.tipo.slice(0, 3);
      const conf = (p.reglas && p.reglas.confirmar) || 'listo';
      const mala = r.items.find(it => !r.correctas.includes(it.id));
      const paso = n => `${clave}|${n}`;
      if (cod === 'M05' && conf === 'listo') {
        const marcadas = await page.$$eval('.carta.marcada', bs => bs.map(b => b.dataset.id));
        const quiero = !hechos.has(paso('mal')) ? [mala.id, r.correctas[0]] : !hechos.has(paso('falta')) ? [r.correctas[0]] : r.correctas;
        const nombre = !hechos.has(paso('mal')) ? 'mal' : !hechos.has(paso('falta')) ? 'falta' : 'bien';
        for (const id of new Set([...marcadas, ...quiero])) {
          if (marcadas.includes(id) !== quiero.includes(id)) { await tocar(page, `.carta[data-id="${id}"]`); await dormir(30); }
        }
        hechos.add(paso(nombre)); await page.click('#bListo'); await dormir(80); continue;
      }
      if (mala && !hechos.has(paso('mal'))) { hechos.add(paso('mal')); await tocar(page, `.carta[data-id="${mala.id}"]`); await dormir(80); continue; }
      if (cod === 'M05') {   // cada_una
        const yaBien = await page.$$eval('.carta.bien', bs => bs.map(b => b.dataset.id));
        const sig = r.correctas.find(id => !yaBien.includes(id));
        if (sig) { await tocar(page, `.carta[data-id="${sig}"]`); await dormir(80); continue; }
      } else { await tocar(page, `.carta[data-id="${r.correctas[0]}"]`); await dormir(80); continue; }
    }
    if (clave !== ultimo) ultimo = clave;
    await dormir(40);
  }
  return { ok: false, hablantes, estado: await estado(page) };
}

function caminoEsperado(f) {
  const out = []; if (f.portada) out.push('portada');
  let id = f.pantallas[0].id; const vistos = new Set();
  while (id && id !== 'fin' && !vistos.has(id)) { vistos.add(id); out.push(id); id = f.pantallas.find(p => p.id === id).salida.sigue; }
  out.push('fin'); return out;
}

async function revisarVista(page, vista, nombre) {
  const r = await page.evaluate(() => {
    const visibles = [...document.querySelectorAll('body *')].filter(e => { const s = getComputedStyle(e); const b = e.getBoundingClientRect();
      return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && !e.closest('[hidden]'); });
    const chicos = visibles.filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 16)
      .map(e => e.tagName + ':' + e.textContent.trim().slice(0, 30) + ':' + getComputedStyle(e).fontSize);
    const botones = visibles.filter(e => e.tagName === 'BUTTON' || e.tagName === 'SELECT');
    const bajos = botones.filter(b => { const x = b.getBoundingClientRect(); return x.height < 46 || x.width < 46; }).map(b => b.textContent.trim().slice(0, 20) + ':' + Math.round(b.getBoundingClientRect().height));
    const rojo = c => { const m = /rgba?\((\d+), (\d+), (\d+)/.exec(c); if (!m) return false; const [r, g, b] = m.slice(1).map(Number); return r > 150 && r > g + 70 && r > b + 70; };
    const rojos = botones.filter(b => { const s = getComputedStyle(b); return rojo(s.backgroundColor) || rojo(s.borderTopColor) || rojo(s.color); }).map(b => b.textContent.trim());
    const aviso = document.getElementById('avisoVoz'); const ab = aviso.getBoundingClientRect();
    return { chicos, bajos, rojos, desborde: document.scrollingElement.scrollWidth - innerWidth,
      aviso: aviso.textContent.includes('Voz provisoria del dispositivo: la voz final la graba Isaac') && ab.height > 0 && ab.top >= 0 && ab.bottom <= innerHeight };
  });
  ok(!r.chicos.length, `${vista.n} · ${nombre}: nada de texto menor a 16 px${r.chicos.length ? ' → ' + r.chicos.slice(0, 4).join(' | ') : ''}`);
  ok(!r.bajos.length, `${vista.n} · ${nombre}: botones de 46 px o más${r.bajos.length ? ' → ' + r.bajos.join(' | ') : ''}`);
  ok(!r.rojos.length, `${vista.n} · ${nombre}: ningún botón rojo${r.rojos.length ? ' → ' + r.rojos.join(' | ') : ''}`);
  ok(r.desborde <= 0, `${vista.n} · ${nombre}: sin desborde horizontal (${r.desborde})`);
  ok(r.aviso, `${vista.n} · ${nombre}: aviso de voz provisoria a la vista`);
}
async function cuadro(page, nombre) { if (CUADROS) await page.screenshot({ path: path.join(CUADROS, nombre + '.png') }); }

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--allow-file-access-from-files'] });
  const EJ = JSON.parse(fs.readFileSync(path.join(AQUI, 'ejemplos', '1G-M02_ficha_v01_ejemplo.json'), 'utf8'));
  const ejemplos = ['1G-M02_ficha_v01_ejemplo', 'ejemplo-M01', 'ejemplo-M03', 'ejemplo-M04', 'ejemplo-M05'];

  for (const vista of VISTAS) {
    console.log(`\n=== ${vista.n} px ===`);
    // 1. de punta a punta, las cinco fichas de ejemplo
    for (const nombre of ejemplos) {
      const ficha = JSON.parse(fs.readFileSync(path.join(AQUI, 'ejemplos', nombre + '.json'), 'utf8'));
      const { page, errores } = await abrir(browser, vista);
      if (nombre === ejemplos[0]) { await revisarVista(page, vista, 'carga'); await cuadro(page, `${vista.n}-carga`); }
      await page.click(`[data-ejemplo="${nombre}"]`);
      if (nombre === ejemplos[0]) {   // cuadros de cada mecánica, de paso
        await page.waitForFunction(() => window.__gris.estado().fase === 'salida', { timeout: 20000 });
        await cuadro(page, `${vista.n}-portada`);
      }
      const r = await jugarHastaElFinal(page, ficha, nombre);
      const e = await estado(page);
      const log = await page.evaluate(() => window.__gris.log);
      ok(r.ok, `${nombre}: se juega hasta el final${r.ok ? '' : ' → quedó en ' + JSON.stringify(r.estado)}`);
      ok(JSON.stringify(e.visitas) === JSON.stringify(caminoEsperado(ficha)), `${nombre}: recorre ${caminoEsperado(ficha).length} pantallas en el orden de la ficha`);
      const cortadas = log.filter(x => !['reloj', 'entera', 'leida'].includes(x.fin));
      ok(!cortadas.length, `${nombre}: ${log.length} frases, todas enteras${cortadas.length ? ' → ' + JSON.stringify(cortadas.slice(0, 3)) : ''}`);
      // cada devolución de error y de acierto de la ficha sonó
      const dichas = new Set(log.map(x => x.texto));
      const esperadas = [];
      for (const p of ficha.pantallas) for (const rr of (p.rondas || [])) {
        const conf = (p.reglas && p.reglas.confirmar) || 'listo';
        const mala = rr.items.find(it => !rr.correctas.includes(it.id));
        if (p.tipo.startsWith('M05') && conf === 'listo') { esperadas.push(...(mala.error || rr.error || p.error).map(x => x.texto), ...rr.falta.map(x => x.texto), ...rr.acierto.map(x => x.texto)); }
        else { esperadas.push(...(mala.error || rr.error || p.error).map(x => x.texto)); if (rr.acierto) esperadas.push(...rr.acierto.map(x => x.texto)); }
      }
      const faltan = esperadas.filter(t => !dichas.has(t));
      ok(!faltan.length, `${nombre}: sonaron las ${esperadas.length} devoluciones probadas (error, falta y acierto)${faltan.length ? ' → faltan ' + faltan.slice(0, 2).join(' | ') : ''}`);
      const malHablante = r.hablantes.filter(h => h.quien === 'narrador' ? h.anima.length : (h.anima.length > 1 || (h.anima.length === 1 && h.anima[0] !== h.quien)));
      ok(!malHablante.length, `${nombre}: sólo se anima el personaje que suena (${r.hablantes.length} muestras)${malHablante.length ? ' → ' + JSON.stringify(malHablante[0]) : ''}`);
      ok(!errores.length && !(await page.evaluate(() => window.__gris.fallas.length)), `${nombre}: sin errores de la página${errores.length ? ' → ' + errores[0] : ''}`);
      if (nombre === ejemplos[0]) await cuadro(page, `${vista.n}-final`);
      await page.close();
    }

    // 2. cuadros y medidas de cada mecánica en juego
    {
      const { page } = await abrir(browser, vista, 'rapido&escala=0.3');
      await page.click('[data-ejemplo="1G-M02_ficha_v01_ejemplo"]');
      for (const [p, nombre] of [['P1-01', 'M01'], ['P1-03', 'boceto-M06'], ['P2-03', 'M03'], ['P3-02', 'M04'], ['P4-02', 'M05']]) {
        await page.evaluate(id => window.__gris.irA(id), p);
        if (nombre === 'M01') { await page.waitForFunction(() => { const e = window.__gris.estado(); return e.quien === 'kapi'; }, { timeout: 20000 }); }
        else await page.waitForFunction(() => ['elegir', 'salida'].includes(window.__gris.estado().fase), { timeout: 20000 });
        await revisarVista(page, vista, nombre); await cuadro(page, `${vista.n}-${nombre}`);
      }
      await page.close();
      const { page: p5 } = await abrir(browser, vista);
      await p5.click('[data-ejemplo="ejemplo-M05"]');
      await p5.evaluate(() => window.__gris.irA('P3-02'));
      await p5.waitForFunction(() => window.__gris.estado().fase === 'elegir', { timeout: 20000 });
      await tocar(p5, '.carta[data-id="num6"]'); await tocar(p5, '.carta[data-id="puntos6"]');
      await revisarVista(p5, vista, 'M05 con LISTO'); await cuadro(p5, `${vista.n}-M05-listo`);
      await p5.close();
    }

    // 3. ADELANTAR, PAUSA, AYUDA, inactividad
    {
      const { page, errores } = await abrir(browser, vista);
      await page.click('[data-ejemplo="ejemplo-M01"]');
      await page.evaluate(() => window.__gris.irA('P1-01'));
      await page.waitForFunction(() => window.__gris.estado().adelantar, { timeout: 10000 });
      const antes = await estado(page);
      await page.click('#bPausa'); await dormir(700);
      const enPausa = await estado(page);
      ok(enPausa.fase === 'pausa' && enPausa.sub === antes.sub, `${vista.n}: PAUSA congela la frase que suena`);
      await page.click('#bSeguir');
      await page.waitForFunction(() => window.__gris.estado().adelantar, { timeout: 10000 });
      await page.click('#bAdelantar');
      await page.waitForFunction(() => window.__gris.estado().fase === 'salida', { timeout: 10000 });
      const log = await page.evaluate(() => window.__gris.log.filter(x => x.pantalla === 'P1-01'));
      const adel = log.filter(x => x.fin === 'adelantada'), salt = log.filter(x => x.fin === 'salteada');
      ok(adel.length === 1 && adel.every(x => x.relato) && salt.length > 0 && salt.every(x => x.relato), `${vista.n}: ADELANTAR corta una frase de relato y saltea ${salt.length} más, todas de relato`);
      // consigna: nunca se saltea
      await page.evaluate(() => window.__gris.irA('P1-04'));
      await page.waitForFunction(() => window.__gris.estado().adelantar, { timeout: 10000 });
      await page.click('#bAdelantar');
      await page.waitForFunction(() => window.__gris.estado().fase === 'salida', { timeout: 10000 });
      await page.click('#bSeguirPantalla');
      await page.waitForFunction(() => window.__gris.estado().fase === 'terminado', { timeout: 10000 });
      // en M03, AYUDA e inactividad
      const { page: p3 } = await abrir(browser, vista);
      await p3.click('[data-ejemplo="ejemplo-M03"]');
      await p3.waitForFunction(() => { const e = window.__gris.estado(); return e.fase === 'elegir' && !e.ocupada; }, { timeout: 15000 });
      ok(!(await estado(p3)).adelantar, `${vista.n}: mientras suena la consigna no hay ADELANTAR`);
      await p3.click('#bAyuda');
      await p3.waitForFunction(() => window.__gris.log.some(x => x.texto.startsWith('Mirá la forma y las partes de la huella')), { timeout: 10000 });
      ok(true, `${vista.n}: AYUDA dice la pista de la ficha`);
      await p3.waitForFunction(() => window.__gris.estado().pistas > 0, { timeout: 10000 }).catch(() => {});
      const ep = await estado(p3);
      ok(ep.pistas > 0, `${vista.n}: a los 20 s sin tocar (escala de prueba) suena la pista por inactividad`);
      ok(!errores.length, `${vista.n}: ADELANTAR y PAUSA sin errores de la página`);
      await page.close(); await p3.close();
    }

    // 4. reducir movimiento: el que habla no se anima, se marca quieto
    {
      const { page } = await abrir(browser, vista, 'rapido', true);
      await page.click('[data-ejemplo="ejemplo-M01"]');
      await page.evaluate(() => window.__gris.irA('P1-01'));
      await page.waitForFunction(() => document.querySelector('.pj.habla'), { timeout: 15000 });
      const anim = await page.$eval('.pj.habla .circ', c => getComputedStyle(c).animationName);
      ok(anim === 'none', `${vista.n}: con reducir movimiento el que habla no se mueve (animación: ${anim})`);
      await page.close();
    }
  }

  // 5. cargar: arrastrar, elegir el archivo, pegar
  console.log('\n=== cargar la ficha ===');
  {
    const { page } = await abrir(browser, VISTAS[1]);
    const texto = fs.readFileSync(path.join(AQUI, 'ejemplos', 'ejemplo-M03.json'), 'utf8');
    await page.evaluate(t => { const dt = new DataTransfer(); dt.items.add(new File([t], 'ficha.json', { type: 'application/json' }));
      const ev = n => new DragEvent(n, { dataTransfer: dt, bubbles: true, cancelable: true });
      document.getElementById('zona').dispatchEvent(ev('dragenter')); document.getElementById('zona').dispatchEvent(ev('drop')); }, texto);
    await page.waitForFunction(() => window.__gris.estado().pantalla === 'P2-03', { timeout: 5000 }).catch(() => {});
    ok((await estado(page)).pantalla === 'P2-03', 'arrastrar y soltar el archivo carga la ficha y la juega');
    await page.click('#bCargar');
    const inp = await page.$('#archivo'); await inp.uploadFile(path.join(AQUI, 'ejemplos', 'ejemplo-M04.json'));
    await page.waitForFunction(() => window.__gris.estado().pantalla === 'P3-01', { timeout: 5000 }).catch(() => {});
    ok((await estado(page)).pantalla === 'P3-01', '«Abrir ficha…» con el archivo la carga y la juega');
    await page.click('#bCargar');
    const conTexto = 'Acá tenés tu ficha:\n\n```json\n' + fs.readFileSync(path.join(AQUI, 'ejemplos', 'ejemplo-M05.json'), 'utf8') + '\n```\n¿Querés que cambie algo?';
    await page.$eval('#pegado', (t, v) => { t.value = v; }, conTexto);
    await page.click('#bRevisar');
    await page.waitForFunction(() => window.__gris.estado().pantalla === 'P3-01', { timeout: 5000 }).catch(() => {});
    ok((await estado(page)).pantalla === 'P3-01' && (await page.evaluate(() => window.__gris.ultima.limpiado)), 'pegar el JSON con texto de la IA alrededor: se limpia y se juega');
    await page.close();
  }

  // 6. validación: qué falta o qué está mal
  console.log('\n=== validación ===');
  {
    const { page } = await abrir(browser, VISTAS[1]);
    const base = JSON.parse(fs.readFileSync(path.join(AQUI, 'ejemplos', 'ejemplo-M03.json'), 'utf8'));
    const casos = [
      ['sin correctas', f => { delete f.pantallas[0].rondas[0].correctas; }, /falta «correctas»/],
      ['correcta que no existe', f => { f.pantallas[0].rondas[0].correctas = ['z']; }, /«correctas» nombra «z», que no es un ítem/],
      ['dos correctas en M03', f => { f.pantallas[0].rondas[0].correctas = ['a', 'b']; }, /M03 tiene una sola correcta/],
      ['sigue a una pantalla que no existe', f => { f.pantallas[0].salida.sigue = 'P9-99'; }, /lleva a «P9-99», que no existe/],
      ['frase sin quién', f => { f.pantallas[0].consigna = ['De estas tres…']; }, /no dice quién la dice/],
      ['personaje desconocido', f => { f.pantallas[0].consigna[0].quien = 'yacare'; }, /«yacare» no está en «personajes»/],
      ['formato equivocado', f => { f.formato = 'ficha'; }, /«formato» tiene que decir exactamente/],
      ['tipo sin código', f => { f.pantallas[0].tipo = 'Elegir la respuesta'; }, /«tipo» tiene que empezar con el código/],
      ['código fuera del catálogo', f => { f.pantallas[0].tipo = 'M77 · Volar'; }, /M77 no está en el catálogo/],
      ['falta la devolución de una incorrecta', f => { delete f.pantallas[0].rondas[0].items[0].error; }, /falta la devolución si elige «Garza»/],
      ['falta se_ve', f => { delete f.pantallas[0].se_ve; }, /falta «se_ve»/],
      ['falta la ayuda', f => { f.pantallas[0].pistas = {}; }, /falta «pistas.ayuda»/],
      ['dibujo como imagen', f => { f.pantallas[0].rondas[0].items[0].dibujo = 'garza.png'; }, /no un archivo ni un enlace/],
      ['cinco opciones en M03', f => { const it = f.pantallas[0].rondas[0].items; it.push({ id: 'd', texto: 'D', error: it[0].error }, { id: 'e', texto: 'E', error: it[0].error }); }, /M03 lleva de 2 a 4 opciones; tiene 5/],
      ['M04 sin escuchar', f => { f.pantallas[0].tipo = 'M04 · Escuchar y elegir'; }, /falta «escuchar/],
      ['M05 con LISTO sin falta', f => { f.pantallas[0].tipo = 'M05 · Marcar todas las que van'; }, /falta «falta/],
      ['ids repetidos', f => { f.pantallas[1].id = 'P2-03'; }, /el id está repetido/],
    ];
    for (const [nombre, cambiar, espera] of casos) {
      const f = JSON.parse(JSON.stringify(base)); cambiar(f);
      const v = await page.evaluate(f => window.__gris.validar(f), f);
      ok(v.errores.some(m => espera.test(m)), `${nombre} → «${(v.errores.find(m => espera.test(m)) || v.errores[0] || 'sin error').slice(0, 110)}»`);
    }
    const avisos = [
      ['mecánica que todavía no se juega', f => { f.pantallas[0].tipo = 'M07 · Memotest'; }, /pantalla de boceto/],
      ['nombre distinto del catálogo', f => { f.pantallas[0].tipo = 'M03 · Elegir'; }, /no es el del catálogo/],
      ['campo que no existe', f => { f.pantallas[0].consignas = []; }, /«consignas» no es de la ficha v1.*¿quisiste poner «consigna»\?/],
    ];
    for (const [nombre, cambiar, espera] of avisos) {
      const f = JSON.parse(JSON.stringify(base)); cambiar(f);
      const v = await page.evaluate(f => window.__gris.validar(f), f);
      ok(!v.errores.length && v.avisos.some(m => espera.test(m)), `aviso, deja jugar: ${nombre} → «${(v.avisos.find(m => espera.test(m)) || v.errores[0] || '').slice(0, 110)}»`);
    }
    for (const n of ejemplos) { const v = await page.evaluate(f => window.__gris.validar(f), JSON.parse(fs.readFileSync(path.join(AQUI, 'ejemplos', n + '.json'), 'utf8')));
      ok(!v.errores.length, `${n}: sin errores (${v.avisos.length} avisos)`); }
    // JSON roto: renglón y letra
    const roto = fs.readFileSync(path.join(AQUI, 'ejemplos', 'ejemplo-M03.json'), 'utf8').replace('"version": 1,', '"version": 1,,');
    await page.$eval('#pegado', (t, v) => { t.value = v; }, roto); await page.click('#bRevisar');
    const msg = await page.$eval('#revision', r => r.textContent);
    ok(/no es un JSON válido en el renglón \d+/.test(msg), `JSON roto → «${msg.match(/El texto no es[^»]*»/)?.[0]?.slice(0, 120)}»`);
    // ficha con errores: se listan y no se juega
    const conErr = JSON.parse(JSON.stringify(base)); delete conErr.pantallas[0].rondas[0].correctas; conErr.pantallas[0].salida.sigue = 'P9';
    await page.$eval('#pegado', (t, v) => { t.value = v; }, JSON.stringify(conErr)); await page.click('#bRevisar');
    const lis = await page.$$eval('#revision li.err', l => l.length);
    ok(lis >= 2 && !(await page.$eval('#juego', j => !j.hidden)), `ficha con errores: muestra ${lis} cosas para arreglar y no la juega`);
    await revisarVista(page, VISTAS[1], 'validación'); await cuadro(page, '1366-validacion');
    await page.close();
    const { page: p390 } = await abrir(browser, VISTAS[0]);   // cambiar a celular recarga la página: se abre otra
    await p390.$eval('#pegado', (t, v) => { t.value = v; }, JSON.stringify(conErr)); await p390.click('#bRevisar');
    await revisarVista(p390, VISTAS[0], 'validación'); await cuadro(p390, '390-validacion');
    await p390.close();
  }

  // 7. voz del dispositivo, silenciada (volumen 0 y Chrome mudo), a velocidad real
  if (!args.includes('--sin-voz')) {
    console.log('\n=== voz del dispositivo, silenciada ===');
    const { page, errores } = await abrir(browser, VISTAS[1], 'silencio');
    const voces = await page.evaluate(() => new Promise(r => { const v = speechSynthesis.getVoices(); if (v.length) return r(v.length); speechSynthesis.onvoiceschanged = () => r(speechSynthesis.getVoices().length); setTimeout(() => r(speechSynthesis.getVoices().length), 1500); }));
    console.log(`  voces del dispositivo en Chrome sin interfaz: ${voces}`);
    await page.click('[data-ejemplo="ejemplo-M01"]');
    await page.evaluate(() => window.__gris.irA('P1-04'));
    await page.waitForFunction(() => window.__gris.estado().fase === 'salida', { timeout: 90000 });
    const log = await page.evaluate(() => window.__gris.log.filter(x => x.pantalla === 'P1-04'));
    const dichas = await page.evaluate(() => window.__dichas);
    ok(dichas.length >= 5 && dichas.every(d => d.volumen === 0), `la voz del dispositivo recibió ${dichas.length} frases, todas con volumen 0`);
    ok(log.length === 5 && log.every(x => x.modo === 'voz' || x.modo === 'reloj'), `las 5 frases de P1-04 pasaron por la voz (${log.map(x => x.modo + '/' + x.fin).join(', ')})`);
    ok(log.every(x => x.fin !== 'adelantada' && x.fin !== 'cambio de pantalla'), 'ninguna frase se cortó: cada una terminó entera (o por su tiempo, si el dispositivo no avisa)');
    ok(!errores.length, 'voz del dispositivo sin errores de la página');
    await page.close();
  }

  await browser.close();
  console.log(fallas ? `\n✖ ${fallas} pruebas fallaron` : '\n✔ todo en verde');
  process.exit(fallas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
