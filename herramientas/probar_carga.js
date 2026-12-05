// F-04 (auditoría 12/2026): con 3G el aviso «Cargando…» aparece antes de 400 ms al entrar a Habitar; sin red aparece
// «Reintentar» y, al volver la red, abre. Uso: node herramientas/probar_carga.js
const puppeteer=require('puppeteer-core');const levantar=require('./auditoria-proyecto-2026-12/medir/servidor_pages.js');
const dormir=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const srv=await levantar(8798);const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--mute-audio', '--disable-audio-output']});
const B='http://localhost:8798/EducaPlay-Primaria-/index.html';
let ctx=await b.createBrowserContext();let p=await ctx.newPage();await p.setBypassServiceWorker(true);await p.setViewport({width:390,height:844});const err=[];p.on('pageerror',e=>err.push(e.message));
await p.goto(B+'#/acompanar',{waitUntil:'networkidle2'});await dormir(800);
const cdp=await p.target().createCDPSession();await cdp.send('Network.enable');await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:300,downloadThroughput:0.75e6/8,uploadThroughput:0.25e6/8});
const t=await p.evaluate(()=>new Promise(ok=>{const t0=performance.now();location.hash='#/acompanar/habitar';const iv=setInterval(()=>{if(document.getElementById('cargando')){clearInterval(iv);ok(Math.round(performance.now()-t0));}},10);setTimeout(()=>{clearInterval(iv);ok(null)},5000);}));
console.log('3G: aviso a los',t,'ms');if(!(t&&t<400)){console.error('FALLA: el aviso tardó o no apareció');process.exitCode=1;}
await p.waitForFunction(()=>typeof hjIniciar==='function' && !document.getElementById('cargando'),{timeout:60000});console.log('3G: Habitar abrió, aviso quitado');
await ctx.close();
ctx=await b.createBrowserContext();p=await ctx.newPage();await p.setBypassServiceWorker(true);await p.setViewport({width:390,height:844});p.on('pageerror',e=>err.push(e.message));
await p.goto(B+'#/acompanar',{waitUntil:'networkidle2'});await dormir(800);await p.setOfflineMode(true);
await p.evaluate(()=>{location.hash='#/acompanar/habitar'});await dormir(2500);
const r=await p.evaluate(()=>{const a=document.getElementById('cargando');return a&&a.innerText.replace(/\n/g,' ')});console.log('sin red:',r);

await p.setOfflineMode(false);await p.click('[data-act=reintentar]');
await p.waitForFunction(()=>typeof hjIniciar==='function' && location.hash==='#/acompanar/habitar' && !document.getElementById('cargando') && document.querySelector('h1'),{timeout:30000});console.log('con red de nuevo: Reintentar abrió Habitar. errores JS:',err.length);
await b.close();srv.close();})().catch(e=>{console.error(e);process.exit(1)});
