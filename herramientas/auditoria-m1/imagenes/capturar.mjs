// Capturas de la auditoría de imágenes (Chrome headless vía DevTools, sin dependencias).
//   python3 -m http.server 8765   (desde la raíz del sitio)
//   node herramientas/auditoria-m1/imagenes/capturar.mjs
// Abre cada pantalla con ?p=… y saca fotos a distintos tiempos, en apaisado y en vertical.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const OUT = join(AQUI, 'capturas'); mkdirSync(OUT, { recursive: true });
const BASE = 'http://localhost:8765/';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9333;
const perfil = join(process.env.TMPDIR || '/tmp', 'aud-img-chrome');
const ch = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${perfil}`, '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const dormir = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pend = new Map();
async function conectar() {
  for (let i = 0; i < 40; i++) { try { const r = await fetch(`http://127.0.0.1:${PORT}/json/list`); const l = await r.json(); const p = l.find(t => t.type === 'page'); if (p) return p.webSocketDebuggerUrl; } catch (e) {} await dormir(250); }
  throw new Error('sin chrome');
}
const cmd = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
async function vista(w, h, mobile) { await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile, screenOrientation: w > h ? { type: 'landscapePrimary', angle: 90 } : { type: 'portraitPrimary', angle: 0 } }); }
async function ir(url) { await cmd('Page.navigate', { url }); await dormir(400); }
async function foto(nombre) { const r = await cmd('Page.captureScreenshot', { format: 'webp', quality: 72 }); writeFileSync(join(OUT, nombre + '.webp'), Buffer.from(r.data, 'base64')); console.log('foto', nombre); }
async function js(expr) { const r = await cmd('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); return r.result?.value; }

// [nombre, ?p, [ms...], mazo]
const PLAN = [
  ['00-portada', 'portada', [2500]],
  ['10-p1-01', 'P1-01', [3000, 9000]],
  ['11-p1-02', 'P1-02', [3000, 9000, 16000]],
  ['13-p1-03', 'P1-03', [4000, 12000, 22000]],
  ['21-p2-01', 'P2-01', [4000, 12000]],
  ['22-p2-02', 'P2-02', [4000, 12000]],
  ['23-p2-03', 'P2-03', [4000, 10000]],
  ['24-p2-04', 'P2-04', [3000, 8000]],
  ['30-p3-01', 'P3-01', [3000, 9000, 15000]],
  ['31-p3-02', 'P3-02', [4000, 12000]],
  ['32-p3-02-m2', 'P3-02', [4000, 12000], 2],
  ['40-p4-01', 'P4-01', [3000, 10000]],
  ['41-p4-02', 'P4-02', [3000, 10000]],
  ['42-p4-03', 'P4-03', [3000, 10000]],
  ['43-p4-04', 'P4-04', [3000, 8000]],
  ['50-p5-01', 'P5-01', [4000, 12000, 22000]],
  ['51-p5-02', 'P5-02', [3000, 8000, 14000]],
  ['60-fin', 'fin', [3000]],
];
const VISTAS = [['d', 1366, 768, false], ['c', 844, 390, true]];

(async () => {
  ws = new WebSocket(await conectar());
  ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } };
  await new Promise(r => ws.onopen = r);
  await cmd('Page.enable'); await cmd('Runtime.enable');
  const soloEsto = process.argv[2];
  for (const [vk, w, h, mob] of VISTAS) {
    await vista(w, h, mob);
    for (const [n, p, tiempos, mazo] of PLAN) {
      if (soloEsto && !n.includes(soloEsto)) continue;
      if (vk === 'c' && tiempos.length > 2) tiempos.splice(1, tiempos.length - 2);
      await ir(`${BASE}modulos/1G-M01-tesoros-en-el-ibera.html?p=${p}${mazo ? '&mazo=' + mazo : ''}`);
      let t0 = 0;
      for (const t of tiempos) { await dormir(t - t0); t0 = t; await foto(`${vk}-${n}-${Math.round(t / 1000)}s`); }
    }
  }
  // vertical (celular parado): portada y una actividad
  await vista(390, 844, true);
  await ir(`${BASE}modulos/1G-M01-tesoros-en-el-ibera.html`); await dormir(2500); await foto('v-portada');
  await ir(`${BASE}modulos/1G-M01-tesoros-en-el-ibera.html?p=P1-03`); await dormir(5000); await foto('v-p1-03');
  // sitio
  await vista(1366, 768, false);
  for (const [n, h] of [['s-descubrir-1', '#/descubrir/1'], ['s-mddi-1g-01', '#/descubrir/1/mddi/1g-01'], ['s-equipo', '#/equipo']]) { await ir(BASE + 'index.html' + h); await dormir(3500); await foto(n); }
  await vista(390, 844, true);
  for (const [n, h] of [['sv-descubrir-1', '#/descubrir/1'], ['sv-mddi-1g-01', '#/descubrir/1/mddi/1g-01']]) { await ir(BASE + 'index.html' + h); await dormir(3500); await foto(n); }
  // medidas del DOM en P1-03 (apaisado): cuántos elementos hay en el escenario
  ws.close(); ch.kill(); process.exit(0);
})().catch(e => { console.error(e); ch.kill(); process.exit(1); });
