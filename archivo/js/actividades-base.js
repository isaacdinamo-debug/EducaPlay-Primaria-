/* Utilidades y actividades de los módulos, sin cambios de lógica respecto
   del prototipo original. */
/* ============ utilidades ============ */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const rnd = n => Math.floor(Math.random()*n);
const shuffle = a => { a=[...a]; for(let i=a.length-1;i>0;i--){ const j=rnd(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const norm = s => (s||'').toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const esc = s => String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const state = { done:{}, col:[], voz:true, me:null, seenUnlocked:{}, seenScenery:{}, avatar:{} };
const P = { mod:null, i:0, timers:[], finished:false };

function later(fn, ms){ const t=setTimeout(fn,ms); P.timers.push(t); return t; }
function clearTimers(){ P.timers.forEach(clearTimeout); P.timers=[]; detenerVoz(); }
function toast(msg){
  let t=$('#toast'); if(!t) return;
  t.textContent=msg; t.classList.add('on');
  clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.remove('on'),2600);
}

// Las estaciones de demostración están en archivo/js/actividades-demo.js.
