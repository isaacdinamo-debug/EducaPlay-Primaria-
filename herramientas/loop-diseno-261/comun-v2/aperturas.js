// cuadros de cada plano de las seis aperturas:  BASE=… node aperturas.js <dir salida> <WxH> [juego…]
const puppeteer = require('puppeteer-core'), fs = require('fs');
const BASE = process.env.BASE, CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const H = {'1g-m01':'1G-M01-tesoros-en-el-ibera.html','1g-m02':'1G-M02-una-pista-una-aventura.html','1g-m03':'1G-M03-en-el-camalotal.html','2g-m01':'2G-M01-cuidado-con-el-tronco-que-respira.html','2g-m02':'2G-M02-mision-en-las-alturas.html','2g-m03':'2G-M03-adivina-adivinador.html'};
const dormir = ms => new Promise(r => setTimeout(r, ms));
(async () => { const [dir, tam, ...js] = process.argv.slice(2); const [W, Hh] = tam.split('x').map(Number); fs.mkdirSync(dir, { recursive: true });
  for (const j of (js.length ? js : Object.keys(H))) {
    const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
    const p = await b.newPage(); await p.setViewport({ width: W, height: Hh, deviceScaleFactor: 1, isMobile: W < 700, hasTouch: W < 700 });
    p.on('pageerror', e => console.log('PAGEERROR', j, e.message));
    await p.goto(BASE + 'modulos/' + H[j], { waitUntil: 'load' }); await dormir(1500);
    await p.screenshot({ path: `${dir}/${j}-${W}-portada.png` });
    let hay = false;
    for (let i = 0; i < 80 && !hay; i++) {
      hay = await p.evaluate(() => { try { return !!(Apertura.actual && Apertura.actual.n != null); } catch (e) { return false; } });
      if (!hay) { if (i % 6 === 0) await p.evaluate(() => { const c = [...document.querySelectorAll('button')].find(x => /COMENZAR|EMPEZAR|JUGAR/.test(x.textContent) && x.offsetParent && !x.disabled); if (c) c.click(); }); await dormir(250); } }
    if (!hay) { console.log(j, 'sin apertura'); await b.close(); continue; }
    const planos = await p.evaluate(() => Object.keys(Apertura.actual.def.planos));
    const info = { planos, alta: await p.evaluate(() => document.documentElement.className + ' | extra=' + (document.getElementById('stage') || document.body).style.getPropertyValue('--extra')) };
    for (const n of planos) {
      const ok = await p.evaluate(n => { try { if (!Apertura.actual) return false; Apertura.actual.plano(isNaN(n) ? n : +n, { suave: 0 }); return true; } catch (e) { return String(e); } }, n);
      if (ok !== true) { console.log(j, 'plano', n, ok); break; }
      await dormir(700); await p.screenshot({ path: `${dir}/${j}-${W}-plano-${n}.png` });
    }
    console.log(j, W, JSON.stringify(info));
    await Promise.race([b.close(), dormir(4000)]); try { b.process().kill('SIGKILL'); } catch (e) {}
  }
  process.exit(0); })();
