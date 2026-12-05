// D-11 (auditoría 12/2026): con una zona segura simulada de 44 px a los costados (844×390), ningún botón de las barras
// queda a menos de 44 px del borde, y los grados de #/descubrir salen en Andika Edu. Uso: node herramientas/probar_zona_segura.js
const puppeteer=require('puppeteer-core');const levantar=require('./auditoria-proyecto-2026-12/medir/servidor_pages.js');
(async()=>{const srv=await levantar(8789);const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--mute-audio', '--disable-audio-output']});
const p=await b.newPage();await p.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('educaplay-primaria-v2',JSON.stringify({me:'garza'}))}catch(e){}});
const cdp=await p.target().createCDPSession();let sim='env simulado';
try{await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:44,right:44,top:0,bottom:21}});}catch(e){sim='sin CDP ('+e.message.slice(0,60)+'): variable CSS';await p.evaluateOnNewDocument(()=>{});}
for(const r of ['#/descubrir','#/descubrir/1','#/proyectar','#/descubrir/1/mddi/1g-01']){await p.goto('http://localhost:8789/EducaPlay-Primaria-/index.html'+r,{waitUntil:'networkidle2'});await new Promise(x=>setTimeout(x,1500));
const m=await p.evaluate(()=>{const g=[...document.querySelectorAll('.gnum')].map(e=>getComputedStyle(e).fontFamily.split(',')[0]+':'+document.fonts.check('700 20px "Andika Edu"'));
const cerca=[...document.querySelectorAll('.kbar a,.kbar button,.znav a,.znav button,.znav input')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.left<44||innerWidth-r.right<44)}).map(e=>(e.className||e.tagName)+' '+Math.round(e.getBoundingClientRect().left));return {g,cerca}});
console.log(r,sim,JSON.stringify(m));if(m.cerca.length||m.g.some(x=>!/Andika/.test(x)))process.exitCode=1;}
await b.close();srv.close();})();
