// Muchos toques seguidos en 2G-M01 y 2G-M02 con las voces de verdad (10/12/2026, cola de voces de motor-juego-2g.js).
// El chico toca rápido tarjetas, viñetas, lugares vacíos y AYUDA mientras alguien habla. Falla si:
//   - alguna voz se corta (Voz.detener o una grabación que empezó y no terminó),
//   - la misma frase suena dos veces seguidas por la ráfaga de toques,
//   - la cola pasa de 4 frases esperando.
//   NODE_PATH=<carpeta con puppeteer-core> node herramientas/probar_toques_2g.js
const puppeteer = require('puppeteer-core'), { spawn } = require('child_process'), path = require('path');
const RAIZ = path.dirname(__dirname), PUERTO = +(process.env.PUERTO || 8812), BASE = `http://127.0.0.1:${PUERTO}/`;
const dormir = ms => new Promise(r => setTimeout(r, ms));
const CASOS = [
  { juego: '2G-M01-cuidado-con-el-tronco-que-respira', p: 'P2-02', rafagas: [
    ['8 tarjetas distintas', `[...document.querySelectorAll('.carta')].slice(0,8)`, 1],
    ['la misma tarjeta 6 veces', `Array(6).fill(document.querySelector('.carta'))`, 1],
    ['un lugar vacío 6 veces (sin tarjeta elegida)', `(()=>{ const c=document.querySelector('.carta.elegida'); c&&c.click(); return Array(6).fill([...document.querySelectorAll('.casillero')].pop()); })()`, 1],
    ['AYUDA 6 veces', `Array(6).fill(document.getElementById('ayuda'))`, 1]] },
  { juego: '2G-M02-mision-en-las-alturas', p: 'P3-02', rafagas: [
    ['las 3 viñetas', `[...document.querySelectorAll('.vin3')]`, 1],
    ['6 tarjetas distintas', `[...document.querySelectorAll('.tarjeta3:not(.fija)')].slice(0,6)`, 1],
    ['la misma tarjeta 6 veces (elegir y soltar)', `Array(6).fill(document.querySelector('.tarjeta3:not(.fija)'))`, 1],
    ['AYUDA 6 veces', `Array(6).fill(document.getElementById('ayuda'))`, 1]] },
];
(async () => {
  const srv = spawn(process.execPath, [path.join(__dirname, 'auditoria-m1', 'fase-c', 'servidor.js'), String(PUERTO)], { env: { ...process.env, RAIZ }, stdio: 'ignore' });
  await dormir(700);
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio'] });
  let fallas = 0;
  for (const c of CASOS) {
    const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.setViewport({ width: 1366, height: 768 });
    await pg.evaluateOnNewDocument(() => {
      window.__tramos = []; window.__det = 0; window.__maxCola = 0; window.__cortes = [];
      const P = HTMLMediaElement.prototype, play = P.play;
      P.play = function () { if (!this.__i) { this.__i = 1; this.addEventListener('play', () => { this.playbackRate = 2.5; });
        let fin = true; this.addEventListener('playing', () => { if (!fin && this.__src !== this.currentSrc) window.__cortes.push(this.__src); fin = false; this.__src = this.currentSrc; });
        this.addEventListener('ended', () => { fin = true; }); this.addEventListener('emptied', () => { if (!fin) window.__cortes.push(this.__src); fin = true; }); } return play.apply(this, arguments); };
      addEventListener('DOMContentLoaded', () => {
        const dt = window.decirTramo; window.decirTramo = function (q, t) { window.__tramos.push(q + '|' + t); return dt.apply(this, arguments); };
        const vd = Voz.detener.bind(Voz); Voz.detener = () => { window.__det++; return vd(); };
        setInterval(() => { window.__maxCola = Math.max(window.__maxCola, Voz.n || 0); }, 30);
      });
    });
    await pg.goto(BASE + `modulos/${c.juego}.html?p=${c.p}`, { waitUntil: 'load' });
    await dormir(1500); await pg.mouse.click(4, 4);
    await pg.waitForFunction(p => S.id === p && document.querySelector('#ayuda'), { timeout: 60000 }, c.p).catch(() => {});
    await pg.waitForFunction(() => !Voz.hablando && !(Voz.n > 0), { timeout: 120000, polling: 200 });
    await dormir(800);
    console.log(c.juego.slice(0, 6), c.p);
    for (const [nombre, expr] of c.rafagas) {
      const r = await pg.evaluate(async (expr) => {
        window.__tramos = []; window.__det = 0; window.__maxCola = 0; window.__cortes = [];
        const els = eval(expr).filter(Boolean);
        for (const e of els) { if (S.bloqueo) break; e.click(); await new Promise(r => setTimeout(r, 120)); }
        const t0 = Date.now(); while ((Voz.hablando || Voz.n > 0) && Date.now() - t0 < 120000) await new Promise(r => setTimeout(r, 100));
        await new Promise(r => setTimeout(r, 400));
        const seguidas = window.__tramos.filter((t, i, a) => i && a[i - 1] === t);
        return { toques: els.length, tramos: window.__tramos, maxCola: window.__maxCola, detener: window.__det, cortes: window.__cortes, seguidas, id: S.id };
      }, expr);
      const mal = []; if (r.detener) mal.push(`Voz.detener ${r.detener} veces`); if (r.cortes.length) mal.push(`${r.cortes.length} grabaciones cortadas`);
      if (r.seguidas.length) mal.push(`repetidas seguidas: ${r.seguidas.join(' / ')}`); if (r.maxCola > 4) mal.push(`cola de ${r.maxCola}`);
      if (mal.length) fallas++;
      console.log(`  ${mal.length ? 'FALLA' : 'ok   '} ${nombre}: ${r.toques} toques → ${r.tramos.length} frases dichas, cola máxima ${r.maxCola}` + (mal.length ? ' · ' + mal.join(' · ') : ''));
      console.log('        ' + r.tramos.map(t => t.replace(/^[^|]*\|/, '').slice(0, 48)).join(' │ '));
      // vuelve a dejar la pantalla como estaba (suelta la tarjeta elegida)
      await pg.evaluate(() => { const e = document.querySelector('.carta.elegida, .tarjeta3.elegida'); if (e) e.click(); });
      await pg.waitForFunction(() => !Voz.hablando && !(Voz.n > 0), { timeout: 60000, polling: 200 }).catch(() => {});
    }
    if (errs.length) { fallas++; console.log('  errores: ' + errs.join(' / ')); }
    await pg.close();
  }
  await Promise.race([b.close(), dormir(10000)]); srv.kill();
  console.log(fallas ? `${fallas} ráfagas con problemas` : 'Ninguna voz se cortó, ninguna frase se repitió seguida y la cola no pasó de 4.');
  process.exit(fallas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
