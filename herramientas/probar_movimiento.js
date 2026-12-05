// D-05 (auditoría 12/2026): con «reducir movimiento» emulado, a los 2 s de P1-03, P2-01 y P5-01 no queda ninguna
// animación corriendo en el juego. Uso: node herramientas/probar_movimiento.js
const puppeteer=require('puppeteer-core');const levantar=require('./auditoria-proyecto-2026-12/medir/servidor_pages.js');
(async()=>{const srv=await levantar(8793);const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--mute-audio', '--disable-audio-output','--autoplay-policy=no-user-gesture-required']});let mal=0;
for(const pant of ['P1-03','P2-01','P5-01']){const p=await b.newPage();await p.setViewport({width:1366,height:768});await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);const err=[];p.on('pageerror',e=>err.push(e.message));
await p.goto('http://localhost:8793/EducaPlay-Primaria-/modulos/1G-M01-tesoros-en-el-ibera.html?prueba&p='+pant,{waitUntil:'networkidle2'});await p.waitForFunction(x=>typeof S!=='undefined'&&S.id===x,{timeout:30000},pant);await new Promise(r=>setTimeout(r,2000));
const n=await p.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').map(a=>(a.animationName||a.transitionProperty||'anim')+'@'+(a.effect&&a.effect.target&&(a.effect.target.className.baseVal??a.effect.target.className))));
console.log(pant,'animaciones corriendo:',n.length,n.slice(0,6).join(' | '),'errores',err.length);if(n.length||err.length)mal++;await p.close();}
console.log(mal?'FALLA':'ok');process.exitCode=mal?1:0;await b.close();srv.close();})();
