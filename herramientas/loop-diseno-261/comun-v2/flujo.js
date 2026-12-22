// la apertura corriendo de verdad (voces reales, navegador mudo): un cuadro por segundo.  BASE=… node flujo.js <dir> <WxH> <juego> <maxSeg>
const puppeteer = require('puppeteer-core'), fs = require('fs');
const BASE = process.env.BASE, CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const H = {'1g-m01':'1G-M01-tesoros-en-el-ibera.html','1g-m02':'1G-M02-una-pista-una-aventura.html','1g-m03':'1G-M03-en-el-camalotal.html','2g-m01':'2G-M01-cuidado-con-el-tronco-que-respira.html','2g-m02':'2G-M02-mision-en-las-alturas.html','2g-m03':'2G-M03-adivina-adivinador.html'};
const dormir = ms => new Promise(r => setTimeout(r, ms));
(async () => { const [dir, tam, j, maxSeg] = process.argv.slice(2); const [W, Hh] = tam.split('x').map(Number); fs.mkdirSync(dir, { recursive: true });
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); await p.setViewport({ width: W, height: Hh, deviceScaleFactor: 1, isMobile: W < 700, hasTouch: W < 700 });
  p.on('pageerror', e => console.log('PAGEERROR', j, e.message));
  await p.goto(BASE + 'modulos/' + H[j], { waitUntil: 'load' }); await dormir(1500);
  await p.evaluate(() => { const c = [...document.querySelectorAll('button')].find(x => /COMENZAR|EMPEZAR|JUGAR/.test(x.textContent) && x.offsetParent && !x.disabled); if (c) c.click(); });
  const t0 = Date.now(); let i = 0, visto = false, fin = 0, senal = 0; const log = [];
  while ((Date.now() - t0) / 1000 < +maxSeg) {
    const t = Date.now() - t0;
    const e = await p.evaluate(() => { let a = null; try { a = Apertura.actual; } catch (e) {} const st = document.getElementById('stage');
      const c = [...document.querySelectorAll('button')].find(x => /CONTINUAR/.test(x.textContent) && x.offsetParent && !x.disabled);
      return { ap: a ? a.def.id + ':' + a.n : '', cielo: st ? st.classList.contains('cielo-alto') + ' ' + st.style.getPropertyValue('--cielo-alto') : '', cont: !!c, cap: !!document.querySelector('#escena .captura'), pant: (document.getElementById('escena') || {dataset:{}}).dataset.pantalla || '' }; });
    await p.screenshot({ path: `${dir}/${j}-${W}-plano-${i}.png`, clip: { x: 0, y: 0, width: W, height: Math.min(Hh, 330) } }); log.push([i, t, e.ap, e.cielo, e.pant]); i++;
    if (e.ap) visto = true;
    if (e.cap) { if (!senal) senal = Date.now(); if (Date.now() - senal > 1200) { senal = 0; await p.evaluate(() => document.querySelector('#escena .captura')?.click()); } } else senal = 0;
    if (e.cont && e.ap) { if (!fin) fin = Date.now(); if (Date.now() - fin > 1500) { fin = 0; await p.evaluate(() => { [...document.querySelectorAll('button')].find(x => /CONTINUAR/.test(x.textContent) && x.offsetParent).click(); }); } }
    if (visto && !e.ap) { if (!fin) fin = Date.now(); if (Date.now() - fin > 2500) break; }
    const falta = 1000 - (Date.now() - t0 - t); if (falta > 0) await dormir(falta);
  }
  fs.writeFileSync(`${dir}/${j}-${W}-flujo.json`, JSON.stringify(log)); let ant = '';
  for (const l of log) { const k = l.slice(2).join(' | '); if (k !== ant) console.log(l[0], (l[1] / 1000).toFixed(0) + 's', k); ant = k; }
  await Promise.race([b.close(), dormir(4000)]); try { b.process().kill('SIGKILL'); } catch (e) {} process.exit(0); })();
