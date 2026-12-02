// Medidas de la auditoría de imágenes: elementos en el escenario, superposiciones y peso.
//   python3 -m http.server 8765   (desde la raíz del sitio)
//   node herramientas/auditoria-m1/imagenes/medir.mjs  → medidas.json
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const AQUI = dirname(fileURLToPath(import.meta.url));
const BASE = 'http://localhost:8765/modulos/1G-M01-tesoros-en-el-ibera.html';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9334;
const ch = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(process.env.TMPDIR || '/tmp', 'aud-img-medir')}`, '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const dormir = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pend = new Map();
const cmd = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
async function conectar() { for (let i = 0; i < 40; i++) { try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p = l.find(t => t.type === 'page'); if (p) return p.webSocketDebuggerUrl; } catch (e) {} await dormir(250); } }

// Corre dentro de la página: clasifica lo que hay en #escena y busca choques.
const SONDA = `(()=>{
  const esc=document.querySelector('#escena'), st=document.querySelector('#stage').getBoundingClientRect();
  const vis=e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>4&&r.height>4&&cs.visibility!=='hidden'&&cs.display!=='none'&&+cs.opacity>0.05&&r.right>st.left&&r.left<st.right&&r.bottom>st.top&&r.top<st.bottom};
  const tipo=e=>{const c=e.className&&e.className.baseVal!==undefined?e.className.baseVal:(e.className||'');
    if(/fondo/.test(c))return 'fondo'; if(e.classList.contains('pj'))return 'personaje:'+e.dataset.tipo; if(/pichon/.test(c))return 'pichon';
    if(/accion/.test(c))return 'boton'; if(/consigna|titulo-act/.test(c))return 'texto'; if(/globo/.test(c))return 'globo'; if(/zona|esc/.test(c))return 'escondite';
    if(/tarjeta|carta|mensaje/.test(c))return 'tarjeta'; return c.split(' ')[0]||e.tagName.toLowerCase();};
  const items=[...esc.children].filter(vis).map(e=>{const r=e.getBoundingClientRect();return {t:tipo(e),c:String(e.className.baseVal??e.className).slice(0,40),x:Math.round(r.left-st.left),y:Math.round(r.top-st.top),w:Math.round(r.width),h:Math.round(r.height)}});
  const sub=document.querySelector('footer'); const sr=sub&&document.querySelector('#sub').textContent?sub.getBoundingClientRect():null;
  const choca=(a,b)=>!(a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom);
  const tapados=[]; if(sr){ [...esc.children].filter(vis).forEach(e=>{const t=tipo(e); if(t==='fondo')return; const r=e.getBoundingClientRect(); if(choca(r,sr)) tapados.push(t);}); }
  const svgNodos=esc.querySelectorAll('svg *').length, imgs=[...esc.querySelectorAll('img,image')].length;
  const cuenta={}; items.forEach(i=>{cuenta[i.t]=(cuenta[i.t]||0)+1});
  return {cuenta, total:items.filter(i=>i.t!=='fondo').length, items, subtitulo:sr?{y:Math.round(sr.top-st.top),h:Math.round(sr.height),texto:document.querySelector('#sub').textContent.slice(0,80)}:null, tapadosPorSubtitulo:tapados, svgNodos, imgs};
})()`;
const PLAN = [['portada', 'portada', [2500]], ['P1-01', 'P1-01', [9000]], ['P1-02', 'P1-02', [16000]], ['P1-03', 'P1-03', [6000, 22000]], ['P2-01', 'P2-01', [12000]], ['P2-02', 'P2-02', [12000]], ['P2-03', 'P2-03', [10000]], ['P2-04', 'P2-04', [8000]], ['P3-01', 'P3-01', [9000]], ['P3-02', 'P3-02', [12000]], ['P4-01', 'P4-01', [10000]], ['P4-02', 'P4-02', [10000]], ['P4-03', 'P4-03', [10000]], ['P4-04', 'P4-04', [3000]], ['P5-01', 'P5-01', [22000]], ['P5-02', 'P5-02', [8000]], ['fin', 'fin', [3000]]];
(async () => {
  ws = new WebSocket(await conectar());
  ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } };
  await new Promise(r => ws.onopen = r);
  await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Network.setCacheDisabled', { cacheDisabled: true });
  await cmd('Emulation.setDeviceMetricsOverride', { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false });
  const out = {};
  for (const [n, p, ts] of PLAN) {
    await cmd('Page.navigate', { url: `${BASE}?p=${p}` }); let t0 = 0;
    for (const t of ts) { await dormir(t - t0); t0 = t;
      const r = await cmd('Runtime.evaluate', { expression: SONDA, returnByValue: true }); out[`${n}@${t / 1000}s`] = r.result.value; console.log(n, t / 1000 + 's', JSON.stringify(r.result.value.cuenta), 'tapa:', r.result.value.tapadosPorSubtitulo.join(',')); }
  }
  // peso de una carga en frío (portada) y de todo lo que pide el módulo
  await cmd('Page.navigate', { url: BASE }); await dormir(4000);
  const peso = await cmd('Runtime.evaluate', { expression: `performance.getEntriesByType('resource').map(e=>({n:e.name.split('/').pop(),kb:Math.round(e.encodedBodySize/1024)})).concat([{n:'(html)',kb:Math.round(performance.getEntriesByType('navigation')[0].encodedBodySize/1024)}])`, returnByValue: true });
  out.pesoPortada = peso.result.value;
  writeFileSync(join(AQUI, 'medidas.json'), JSON.stringify(out, null, 1));
  ws.close(); ch.kill(); process.exit(0);
})().catch(e => { console.error(e); ch.kill(); process.exit(1); });
