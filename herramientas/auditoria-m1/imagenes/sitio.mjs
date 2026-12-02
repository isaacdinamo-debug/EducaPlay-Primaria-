// Capturas del sitio (Descubrir 1 y el juego dentro del marco) con un compañero ya elegido.
import { spawn } from 'node:child_process'; import { writeFileSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const AQUI = dirname(fileURLToPath(import.meta.url)), OUT = join(AQUI, 'capturas'), PORT = 9335, BASE = 'http://localhost:8765/index.html';
const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(process.env.TMPDIR || '/tmp', 'aud-img-sitio')}`, '--mute-audio', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const dormir = ms => new Promise(r => setTimeout(r, ms)); let ws, id = 0; const pend = new Map();
const cmd = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
async function con() { for (let i = 0; i < 40; i++) { try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p = l.find(t => t.type === 'page'); if (p) return p.webSocketDebuggerUrl; } catch (e) {} await dormir(250); } }
const foto = async n => { const r = await cmd('Page.captureScreenshot', { format: 'webp', quality: 72 }); writeFileSync(join(OUT, n + '.webp'), Buffer.from(r.data, 'base64')); console.log(n); };
(async () => {
  ws = new WebSocket(await con()); ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } };
  await new Promise(r => ws.onopen = r); await cmd('Page.enable'); await cmd('Runtime.enable');
  await cmd('Page.navigate', { url: BASE }); await dormir(1500);
  await cmd('Runtime.evaluate', { expression: `localStorage.setItem('educaplay-primaria-v2', JSON.stringify({done:{},col:[],voz:false,vozVersion:1,me:'garza'}))` });
  for (const [vk, w, h, mob] of [['s', 1366, 768, false], ['sc', 844, 390, true], ['sv', 390, 844, true]]) {
    await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: mob });
    for (const [n, hs] of [['descubrir-1', '#/descubrir/1'], ['juego-1g-01', '#/descubrir/1/mddi/1g-01']]) { await cmd('Page.navigate', { url: 'about:blank' }); await cmd('Page.navigate', { url: BASE + hs }); await dormir(5000); await foto(`${vk}2-${n}`); }
  }
  ws.close(); ch.kill(); process.exit(0);
})().catch(e => { console.error(e); ch.kill(); process.exit(1); });
