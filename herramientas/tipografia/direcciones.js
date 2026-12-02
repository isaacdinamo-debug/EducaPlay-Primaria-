/* Direcciones tipográficas para el juego 1G-M01 (propuestas, no integradas).
   Cada dirección es CSS que se inyecta en el juego real (dentro de un iframe del mismo origen)
   más una marca de la palabra clave de la consigna y un parlante pegado al globo.
   La usan PROPUESTAS.html (en vivo) y capturar.js (capturas). */
(function(){
const AQUI = new URL('.', document.currentScript ? document.currentScript.src : location.href).href;
const F = n => new URL('fuentes/'+n, AQUI).href;
const ANDIKA_EDU = new URL('../../modulos/recursos-1g-m01/fuentes/andika-edu-700.woff2', AQUI).href;
const BALOO_SITIO = new URL('../../fuentes/baloo-2-latin-800-normal.woff2', AQUI).href;
const face = (fam, w, url) => `@font-face{font-family:"${fam}";font-weight:${w};font-display:swap;src:url("${url}") format("woff2")}`;

/* Palabra o número clave de cada consigna del módulo (la palabra que dice qué hacer). */
const CLAVES = /\b(iguales|tantos|grupo|número|cada)\b/;

/* Ícono de parlante (trazo propio, sin texto). */
const PARLANTE = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 12h5l7-6v20l-7-6H5z" fill="currentColor"/><path d="M21 11.5q3 4.5 0 9M24.5 8q6 8 0 16" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>';

/* Base común a todas las direcciones: tamaños pensados para el celular.
   El escenario apaisado es de 1280 px y en un celular acostado se ve a ~0,66; parado, a ~0,42.
   Hoy la consigna (30 px) queda en ~20 px acostado y ~13 px parado: chica para quien empieza a leer. */
const BASE = `
html[data-tipo][data-tipo] .consigna{font-size:34px;line-height:1.25;gap:14px;padding:10px 26px 10px 12px;max-width:1060px}
html[data-tipo][data-tipo].retrato .consigna{font-size:46px;max-width:640px;top:150px;padding:12px 24px 12px 12px;text-wrap:balance}
html[data-tipo][data-tipo] .consigna>span{text-wrap:balance}
html[data-tipo][data-tipo] .parl-int{flex:none;display:grid;place-items:center;width:58px;height:58px;padding:0;border-radius:50%;cursor:pointer}
html[data-tipo][data-tipo].retrato .parl-int{width:70px;height:70px}
html[data-tipo][data-tipo] .parl-int svg{width:60%;height:60%}
html[data-tipo][data-tipo] .b .etq{font-size:16px;padding:3px 10px}
html[data-tipo][data-tipo].retrato .b .etq{font-size:17px}
html[data-tipo][data-tipo] .b.grande .etq{font-size:18px}
html[data-tipo][data-tipo].retrato .titulo-act{font-size:52px;top:150px}
html[data-tipo][data-tipo] #sub{font-size:26px}
html[data-tipo][data-tipo]:not(.retrato) .serie{top:150px!important}
html[data-tipo][data-tipo].retrato .fin{padding-top:200px!important}
html[data-tipo][data-tipo].retrato .fin h2{font-size:50px!important;white-space:normal;text-align:center}
html[data-tipo][data-tipo].retrato #sub{font-size:34px}
`;

const DIRECCIONES = {
hoy: {
  nombre:'Hoy', lema:'Andika Edu en todo, globo crema liso',
  fuentes:[], css:'', kb:0, kbNota:'Andika Edu 400 + 700: 33,9 KB (ya cargadas).'
},

A: {
  nombre:'A · Cartel de madera',
  lema:'Andika Edu para leer, Baloo 2 (la del sitio) para nombrar',
  fuentes:[face('Baloo Sitio',800,BALOO_SITIO)],
  kb:15.7, kbNota:'+0 KB dentro del sitio (Baloo 2 800 ya está en la caché del sitio); +15,7 KB si el juego se abre solo.',
  pares:[['Consigna','#3A2314','#D9B47C'],['Palabra clave','#7A1E14','#D9B47C'],['Nombre de botón','#513322','#EFD9AE'],['Número elegido','#F5EEDC','#2F5D50']],
  css:`
html[data-tipo] .consigna{background:
   repeating-linear-gradient(90deg,transparent 0 46px,#8a5a2e0f 46px 48px,transparent 48px 97px,#8a5a2e14 97px 99px),
   linear-gradient(180deg,#ECCF98,#D9B47C);
  color:#3A2314;font-weight:700;border:3px solid #513322;border-radius:14px 18px 14px 20px;
  box-shadow:inset 0 3px 0 #ffffff55,inset 0 -3px 0 #8a5a2e33,0 5px 0 #986139,0 8px 0 #513322,0 14px 10px -4px #49332340}
html[data-tipo] .consigna::before,html[data-tipo] .consigna::after{content:"";position:absolute;top:50%;width:11px;height:11px;margin-top:-6px;border-radius:50%;
  background:radial-gradient(circle at 35% 35%,#d9cbb3,#6b5a48 70%);box-shadow:0 1px 0 #ffffff80}
html[data-tipo] .consigna::before{left:10px} html[data-tipo] .consigna::after{right:10px}
html[data-tipo] .consigna{padding-left:30px!important;padding-right:34px!important}
html[data-tipo] .consigna .clave{color:#7A1E14;font-weight:700;text-decoration:underline;text-decoration-thickness:5px;text-underline-offset:7px;text-decoration-color:#F6D27A}
html[data-tipo] .parl-int{background:radial-gradient(circle at 40% 35%,#FBE3A0,#F6D27A 60%,#E0B451);color:#513322;border:3px solid #513322;box-shadow:0 4px 0 #986139}
html[data-tipo] .titulo-act,html[data-tipo] .fin h2,html[data-tipo] .cartel-fin{font-family:"Baloo Sitio","Andika Edu",sans-serif;font-weight:800;letter-spacing:.01em;
  color:#FFF6E0;background:transparent;border:0;box-shadow:none;
  text-shadow:3px 0 0 #513322,-3px 0 0 #513322,0 3px 0 #513322,0 -3px 0 #513322,2px 2px 0 #513322,-2px 2px 0 #513322,2px -2px 0 #513322,-2px -2px 0 #513322,0 7px 0 #513322}
html[data-tipo] .fin h2{font-size:64px}
html[data-tipo] .fin p{font-weight:700;background:#EFD9AE;border:3px solid #513322;border-radius:12px;color:#3A2314}
html[data-tipo] .b .etq{font-family:"Baloo Sitio","Andika Edu",sans-serif;font-weight:800;letter-spacing:.04em;line-height:1.25;color:#513322;
  background:linear-gradient(#F4E2BD,#E6C893);border:2px solid #513322;border-radius:8px 10px 8px 11px;box-shadow:0 2px 0 #986139}
html[data-tipo] .num{font-family:"Andika Edu",sans-serif;font-weight:700;font-size:52px;background:linear-gradient(#F4E2BD,#E2C28C);border:3px solid #513322;border-radius:12px 14px 12px 15px;box-shadow:0 5px 0 #986139}
html[data-tipo] .num.sel{background:#2F5D50;color:#F5EEDC;border-color:#1c3a32}
html[data-tipo] .num.cuenta{background:#F6D27A;color:#2B2A26}
html[data-tipo] footer{border:3px solid #513322;background:#FBF3E2}
html[data-tipo] #sub{font-weight:700;color:#3A2314}
`},

B: {
  nombre:'B · Nube del estero',
  lema:'Fredoka para títulos, botones, números y la palabra clave; Andika Edu para la frase',
  fuentes:[face('Fredoka',600,F('fredoka-600.woff2')),face('Fredoka',700,F('fredoka-700.woff2'))],
  kb:29.5, kbNota:'+29,5 KB (Fredoka 600 y 700, español).',
  pares:[['Consigna','#2B2A26','#FFFFFF'],['Palabra clave','#2F5D50','#FFFFFF'],['Nombre de botón','#2F5D50','#FFFFFF'],['Título','#2F5D50','#FFFFFF']],
  css:`
html[data-tipo] .consigna{background:transparent;border:0;box-shadow:none;color:#2B2A26;isolation:isolate}
html[data-tipo] .consigna::before{content:"";position:absolute;inset:-6px -4px -4px;z-index:-1;border-radius:46px;
  background:
    radial-gradient(circle at 16% 18%,#fff 0 34px,transparent 35px),
    radial-gradient(circle at 34% 6%,#fff 0 42px,transparent 43px),
    radial-gradient(circle at 58% 8%,#fff 0 38px,transparent 39px),
    radial-gradient(circle at 80% 16%,#fff 0 32px,transparent 33px),
    radial-gradient(circle at 26% 96%,#fff 0 30px,transparent 31px),
    radial-gradient(circle at 70% 96%,#fff 0 34px,transparent 35px),
    linear-gradient(#fff,#fff);
  background-clip:border-box;
  filter:drop-shadow(3px 0 0 #8FB3BF) drop-shadow(-3px 0 0 #8FB3BF) drop-shadow(0 3px 0 #8FB3BF) drop-shadow(0 -3px 0 #8FB3BF) drop-shadow(0 7px 0 #8FB3BF66)}
html[data-tipo] .consigna::after{content:"";position:absolute;left:-30px;bottom:-4px;width:22px;height:22px;border-radius:50%;background:#fff;
  box-shadow:0 0 0 3px #8FB3BF,-22px 16px 0 -4px #fff,-22px 16px 0 -1px #8FB3BF}
html[data-tipo] .consigna .clave{font-family:"Fredoka",sans-serif;font-weight:700;font-size:1.12em;color:#2F5D50;letter-spacing:.01em}
html[data-tipo] .parl-int{background:#2F5D50;color:#fff;border:0;box-shadow:0 4px 0 #1c3a32}
html[data-tipo] .titulo-act,html[data-tipo] .fin h2,html[data-tipo] .cartel-fin{font-family:"Fredoka",sans-serif;font-weight:700;color:#2F5D50;background:#fff;border:3px solid #8FB3BF;border-radius:999px;box-shadow:0 6px 0 #8FB3BF66;padding-inline:40px}
html[data-tipo] .fin h2{font-size:60px}
html[data-tipo] .fin p{font-family:"Andika Edu",sans-serif;background:#fff;border-radius:999px;padding:4px 22px}
html[data-tipo] .b .etq{font-family:"Fredoka",sans-serif;font-weight:600;letter-spacing:.04em;color:#2F5D50;background:#fff;border:2px solid #2F5D50}
html[data-tipo] .num{font-family:"Fredoka",sans-serif;font-weight:700;font-size:50px;background:#fff;border:3px solid #8FB3BF;border-radius:50%;box-shadow:0 5px 0 #8FB3BF88}
html[data-tipo] .num.sel{background:#2F5D50;color:#fff;border-color:#1c3a32}
html[data-tipo] .num.cuenta{background:#F6D27A;color:#2B2A26}
html[data-tipo] .tarjeta text{font-family:"Fredoka",sans-serif;font-weight:700}
html[data-tipo] footer{border-color:#8FB3BF;border-radius:999px;background:#fff}
html[data-tipo] #quien{font-family:"Fredoka",sans-serif;font-weight:600}
`},

C: {
  nombre:'C · Hoja de camalote',
  lema:'Lexend con «a» y «g» de un piso (ss01) en todo; resaltador en la palabra clave',
  fuentes:[face('Lexend Edu',500,F('lexend-500.woff2')),face('Lexend Edu',700,F('lexend-700.woff2'))],
  kb:24.2, kbNota:'+24,2 KB (Lexend 500 y 700). Si reemplaza a Andika Edu en todo el juego: −9,7 KB netos.',
  pares:[['Consigna','#22301A','#E3EDCB'],['Palabra clave','#22301A','#F6D27A'],['Título','#2E4A1F','#E3EDCB'],['Nombre de botón','#F5EEDC','#3E6B2E']],
  css:`
html[data-tipo] body, html[data-tipo] #escena{font-feature-settings:"ss01"}
html[data-tipo] .consigna,html[data-tipo] #sub,html[data-tipo] .fin p{font-family:"Lexend Edu",sans-serif;font-feature-settings:"ss01";font-weight:500}
html[data-tipo] .consigna{font-size:32px;letter-spacing:.005em;color:#22301A;background:linear-gradient(170deg,#EEF4DD,#DCE8C0);border:3px solid #4F7F3A;
  border-radius:999px 26px 999px 26px;box-shadow:0 5px 0 #3E6B2E66;padding-left:14px!important;padding-right:40px!important}
html[data-tipo].retrato .consigna{font-size:42px}
html[data-tipo] .consigna::after{content:"";position:absolute;right:-26px;top:50%;width:34px;height:6px;margin-top:-3px;border-radius:3px;background:#4F7F3A;rotate:-18deg}
html[data-tipo] .consigna .clave{font-weight:700;background:linear-gradient(transparent 52%,#F6D27A 52% 92%,transparent 92%);padding:0 .12em;margin:0 -.06em;border-radius:3px}
html[data-tipo] .parl-int{background:#4F7F3A;color:#F5EEDC;border:3px solid #2E4A1F;border-radius:60% 12% 60% 12%}
html[data-tipo] .titulo-act,html[data-tipo] .fin h2,html[data-tipo] .cartel-fin{font-family:"Lexend Edu",sans-serif;font-feature-settings:"ss01";font-weight:700;letter-spacing:-.01em;color:#2E4A1F;
  background:linear-gradient(170deg,#EEF4DD,#DCE8C0);border:3px solid #4F7F3A;border-radius:999px 30px 999px 30px;box-shadow:0 6px 0 #3E6B2E55}
html[data-tipo] .fin p{background:#EEF4DD;color:#22301A;border-radius:999px 12px}
html[data-tipo] .b .etq{font-family:"Lexend Edu",sans-serif;font-feature-settings:"ss01";font-weight:700;letter-spacing:.03em;color:#F5EEDC;background:#3E6B2E;border:2px solid #2E4A1F}
html[data-tipo] .num{font-family:"Lexend Edu",sans-serif;font-weight:700;font-size:46px;background:#EEF4DD;border:3px solid #4F7F3A;border-radius:50% 14% 50% 14%;box-shadow:0 5px 0 #3E6B2E55}
html[data-tipo] .num.sel{background:#2F5D50;color:#F5EEDC;border-color:#1c3a32}
html[data-tipo] .num.cuenta{background:#F6D27A;color:#22301A}
html[data-tipo] .tarjeta text{font-family:"Lexend Edu",sans-serif;font-weight:700}
html[data-tipo] footer{border-color:#4F7F3A;background:#F4F8EA}
`},

D: {
  nombre:'D · Cuaderno de Tatarendy',
  lema:'Playpen Sans (letra de mano escolar) en papel con cinta; números en Andika Edu',
  fuentes:[face('Playpen',500,F('playpen-500.woff2')),face('Playpen',700,F('playpen-700.woff2'))],
  kb:50.4, kbNota:'+50,4 KB (Playpen 500 y 700, sin las alternancias de mano). Con un solo peso: +25 KB.',
  pares:[['Consigna','#2B2A26','#FFFDF6'],['Círculo de la clave','#C8312D','#FFFDF6'],['Título','#A3262A','#FFFDF6'],['Nombre de botón','#2B2A26','#FFFDF6']],
  css:`
html[data-tipo] .consigna,html[data-tipo] #sub,html[data-tipo] .fin p{font-family:"Playpen",sans-serif;font-weight:500}
html[data-tipo] .consigna{color:#2B2A26;border:0;border-radius:4px;padding-left:52px!important;
  background:linear-gradient(90deg,transparent 0 40px,#E36A5A 40px 43px,transparent 43px),#FFFDF6;
  box-shadow:0 1px 0 #d9c4a0,0 6px 12px -4px #6b4e3766,0 2px 0 #ece0c8}
html[data-tipo]:not(.retrato) .consigna{transform:translateX(-50%) rotate(-1deg)}
html[data-tipo] .consigna::before{content:"";position:absolute;left:-18px;top:-10px;width:90px;height:26px;rotate:-24deg;background:#E9D9AEcc;border-left:2px dashed #fff8;border-right:2px dashed #fff8}
html[data-tipo] .consigna .clave{font-weight:700;padding:.05em .3em;margin:-.05em -.1em;
  background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 50' preserveAspectRatio='none'%3E%3Cpath d='M10 30C6 12 50 4 86 7c30 3 32 26 4 34-26 8-78 6-82-12 0-8 12-16 30-19' fill='none' stroke='%23C8312D' stroke-width='3.2' stroke-linecap='round'/%3E%3C/svg%3E") center/100% 100% no-repeat}
html[data-tipo] .parl-int{background:#F6D27A;color:#2B2A26;border:3px dashed #6B4E37}
html[data-tipo] .titulo-act,html[data-tipo] .fin h2,html[data-tipo] .cartel-fin{font-family:"Playpen",sans-serif;font-weight:700;color:#A3262A;background:#FFFDF6;border:0;border-radius:4px;
  box-shadow:0 6px 12px -4px #6b4e3766;text-decoration:underline wavy #F4B860;text-decoration-thickness:4px;text-underline-offset:12px}
html[data-tipo] .b .etq{font-family:"Playpen",sans-serif;font-weight:700;letter-spacing:.03em;color:#2B2A26;background:#FFFDF6;border:2px solid #6B4E37;border-radius:4px;rotate:-2deg}
html[data-tipo] .num{font-family:"Andika Edu",sans-serif;font-weight:700;font-size:50px;background:#FFFDF6;border:0;border-radius:4px;box-shadow:0 1px 0 #d9c4a0,0 6px 10px -4px #6b4e3766}
html[data-tipo] .num:nth-child(odd){rotate:-2deg} html[data-tipo] .num:nth-child(even){rotate:1.5deg}
html[data-tipo] .num.sel{background:#2F5D50;color:#F5EEDC}
html[data-tipo] .num.cuenta{background:#F6D27A;color:#2B2A26}
html[data-tipo] footer{border:0;border-radius:4px;background:#FFFDF6;box-shadow:0 6px 12px -4px #6b4e3766}
`}
};

/* Aplica una dirección a la ventana del juego (iframe del mismo origen). */
function aplicar(win, clave){
  const d = win.document, dir = DIRECCIONES[clave];
  d.getElementById('tipo-propuesta')?.remove();
  if(!dir || clave==='hoy'){ d.documentElement.removeAttribute('data-tipo'); return; }
  d.documentElement.setAttribute('data-tipo', clave);
  const st = d.createElement('style'); st.id='tipo-propuesta';
  st.textContent = dir.fuentes.join('\n') + BASE + dir.css;
  d.body.appendChild(st);
  const marcar = () => d.querySelectorAll('.consigna:not([data-marcada])').forEach(c=>{
    c.dataset.marcada='1';
    const s=c.querySelector(':scope>span'); if(s) s.innerHTML=s.innerHTML.replace(CLAVES,'<b class="clave">$1</b>');
    const p=d.createElement('button'); p.className='parl-int'; p.setAttribute('aria-label','Escuchar la consigna'); p.innerHTML=PARLANTE;
    p.onclick=e=>{ e.stopPropagation(); d.getElementById('btnVoz')?.click(); };
    c.prepend(p); c.classList.remove('sinBoton');
  });
  marcar();
  if(!win.__obsTipo){ win.__obsTipo = new win.MutationObserver(()=>{ if(d.documentElement.hasAttribute('data-tipo')) marcar(); });
    win.__obsTipo.observe(d.getElementById('escena'), {childList:true, subtree:true}); }
}

/* Lleva el juego a una pantalla concreta y la deja quieta (modo ?prueba: sin voz, tiempos cortos). */
const espera = ms => new Promise(r=>setTimeout(r,ms));
async function hastaQue(f, max=8000){ const t=Date.now(); while(Date.now()-t<max){ try{ if(f()) return true; }catch(e){} await espera(120); } return false; }
async function preparar(win, pantalla){
  const d = win.document;
  await hastaQue(()=>typeof win.eval('ir')==='function' && d.getElementById('escena'));
  const ir = win.eval('ir');
  ir(pantalla==='P5-01n' ? 'P5-01' : pantalla, {cortar:true});
  if(pantalla==='P1-01'){
    await hastaQue(()=>d.querySelector('.b[data-boton="CONTINUAR"]'));
    const t=d.createElement('div'); t.className='titulo-act'; t.textContent='Juntando frutos'; d.getElementById('escena').appendChild(t);
    d.getElementById('sub').textContent='Es una mañana en los Esteros del Iberá. ¡Ahí está Kapi!';
  } else if(pantalla==='P5-01n'){
    await hastaQue(()=>d.querySelector('.consigna') && d.querySelector('.b[data-boton="LISTO"]'));
    await espera(500);
    const pich=[...d.querySelectorAll('#escena .pichon')].slice(0,4);
    for(const p of pich){ p.dispatchEvent(new win.MouseEvent('click',{bubbles:true})); p.dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true})); p.dispatchEvent(new win.PointerEvent('pointerup',{bubbles:true})); await espera(350); }
    await espera(800);
    d.querySelector('.b[data-boton="LISTO"]')?.click();
    await hastaQue(()=>d.querySelectorAll('.num').length===10 && /número/.test(d.querySelector('.consigna')?.textContent||''));
    await espera(600);
    d.querySelectorAll('.num')[3]?.click();
  } else if(pantalla==='fin'){
    await hastaQue(()=>d.querySelector('.b[data-boton="REINICIAR"]'));
  } else {
    await hastaQue(()=>d.querySelector('.consigna'));
  }
  await espera(1200);
}

window.TIPO = {DIRECCIONES, aplicar, preparar, CLAVES};
})();
