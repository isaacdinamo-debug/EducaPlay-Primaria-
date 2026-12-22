// lista de pedidos con tiempos, por juego y tamaño:  BASE=… node pedidos.js <juego> <W> <H>
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE, CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const H = {'1g-m01':'1G-M01-tesoros-en-el-ibera.html','1g-m02':'1G-M02-una-pista-una-aventura.html','1g-m03':'1G-M03-en-el-camalotal.html','2g-m01':'2G-M01-cuidado-con-el-tronco-que-respira.html','2g-m02':'2G-M02-mision-en-las-alturas.html','2g-m03':'2G-M03-adivina-adivinador.html'};
const dormir = ms => new Promise(r => setTimeout(r, ms));
(async () => { const [j, W, Hh] = process.argv.slice(2);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--incognito'] });
  const page = await browser.newPage(); await page.setViewport({ width: +W, height: +Hh, isMobile: W < 700, hasTouch: W < 700 });
  const cdp = await page.createCDPSession(); await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true }); await cdp.send('Network.setBypassServiceWorker', { bypass: true });
  const ped = new Map(); const t0 = Date.now();
  cdp.on('Network.requestWillBeSent', e => ped.set(e.requestId, { url: e.request.url, ini: Date.now() - t0, bytes: 0, fin: null, quien: e.initiator.type, pri: e.request.initialPriority }));
  cdp.on('Network.loadingFinished', e => { const p = ped.get(e.requestId); if (p) { p.bytes = e.encodedDataLength; p.fin = Date.now() - t0; } });
  await page.goto(BASE + 'modulos/' + H[j], { waitUntil: 'domcontentloaded' });
  let tB = null; for (let i = 0; i < 200 && tB === null; i++) { const hay = await page.evaluate(() => [...document.querySelectorAll('button,[role=button]')].some(b => { const r = b.getBoundingClientRect(), s = getComputedStyle(b); return r.width > 30 && s.visibility !== 'hidden' && +s.opacity > .5 && !b.disabled; })).catch(() => false); if (hay) tB = Date.now() - t0; else await dormir(50); }
  await dormir(6000); let tot = 0;
  console.log('boton a', tB, 'ms');
  for (const p of [...ped.values()].sort((a, b) => a.ini - b.ini)) { if (p.url.startsWith('data:')) continue; tot += p.bytes; console.log(String(p.ini).padStart(5), String(p.fin).padStart(5), (p.bytes / 1000).toFixed(1).padStart(6), (tot / 1000).toFixed(0).padStart(5), p.pri.padEnd(8), p.quien.padEnd(7), p.url.replace(BASE, '').split('?')[0]); }
  await browser.close(); })();
