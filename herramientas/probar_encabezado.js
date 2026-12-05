// D-03 (auditoría 12/2026): en 390×844 el encabezado de Descubrir es una sola fila (≤ 96 px), con ≤ 4 controles y un
// solo botón de voz, y ningún texto de la pantalla aparece dos veces. Uso: node herramientas/probar_encabezado.js
const puppeteer=require('puppeteer-core');const levantar=require('./auditoria-proyecto-2026-12/medir/servidor_pages.js');
(async()=>{const srv=await levantar(8798);const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--mute-audio', '--disable-audio-output']});
const p=await b.newPage();await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await p.evaluateOnNewDocument(()=>{try{if(!localStorage.getItem('educaplay-primaria-v2'))localStorage.setItem('educaplay-primaria-v2',JSON.stringify({me:'garza'}))}catch(e){}});
let mal=0;
for(const r of ['#/descubrir','#/descubrir/1','#/descubrir/2','#/descubrir/1/mddi/1g-02']){await p.goto('http://localhost:8798/EducaPlay-Primaria-/index.html'+r,{waitUntil:'networkidle2'});await new Promise(x=>setTimeout(x,1500));
const m=await p.evaluate(()=>{const k=document.querySelector('.kbar');const r=k.getBoundingClientRect();const ctrls=k.querySelectorAll('a,button').length;
const lineas=document.body.innerText.split('\n').map(l=>l.trim()).filter(l=>l.length>14);const rep=lineas.filter((l,i)=>lineas.indexOf(l)!==i);
const voz=document.querySelectorAll('[data-act="say"],[data-act="vozNino"],[data-act="voz"],[data-act="repetirVoz"],[data-act="detenerVoz"]').length;return {alto:Math.round(r.height),ctrls,rep,voz}});
console.log(r.padEnd(26),JSON.stringify(m));if(m.alto>96||m.ctrls>4||m.rep.length||m.voz>1)mal++;}
process.exitCode=mal?1:0;console.log(mal?'FALLA':'ok: una fila ≤96 px, ≤4 controles, un botón de voz, sin textos repetidos');
await b.close();srv.close();})();
