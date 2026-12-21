// node capturar.js <clave> <url-rel> <WxH> <maxSeg> <continuar: cuántos CONTINUAR tocar> [finSel]
// Saca cuadros de la apertura corriendo en el juego real (voces reales, navegador mudo) y anota el instante de cada uno.
const puppeteer=require('puppeteer-core'), fs=require('fs');
const [,, clave, rel, tam, maxSeg, nCont='0', finSel='']=process.argv;
(async()=>{ const [w,h]=tam.split('x').map(Number), dir=`/tmp/ap256/cap/${clave}-${w}`; fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir,{recursive:true});
  const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
  const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:1,isMobile:w<600,hasTouch:w<600});
  p.on('pageerror',e=>console.log('PAGEERROR',e.message));
  await p.goto('http://127.0.0.1:8856/'+rel,{waitUntil:'load'}); const t0=Date.now(); let i=0, toques=0, fin=0, senal=0; const ts=[];
  while((Date.now()-t0)/1000<+maxSeg){
    const t=Date.now()-t0; await p.screenshot({path:`${dir}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:80}); ts.push(t); i++;
    const est=await p.evaluate((finSel)=>{ const c=[...document.querySelectorAll('button')].find(x=>/CONTINUAR|ESCUCHAR/.test(x.textContent) && x.offsetParent && !x.disabled);
      return { cont:!!c, ap:!!document.querySelector('.ap'), plano:(document.querySelector('.ap')||{dataset:{}}).dataset.plano||'', fin: finSel ? !!document.querySelector(finSel) : false }; }, finSel);
    ts[ts.length-1]=[t, est.plano];
    // 2.º M1: las señales del relato esperan un toque (la «captura» ocupa toda la escena); se toca 1,2 s después de verla
    const cap=await p.evaluate(()=>!!document.querySelector('#escena .captura'));
    if(cap){ if(!senal) senal=Date.now(); if(Date.now()-senal>1200){ senal=0; await p.evaluate(()=>document.querySelector('#escena .captura')?.click()); } } else senal=0;
    if(est.cont){ if(toques<+nCont){ if(!fin) fin=Date.now(); if(Date.now()-fin>1500){ toques++; fin=0; await p.evaluate(()=>{ [...document.querySelectorAll('button')].find(x=>/CONTINUAR/.test(x.textContent) && x.offsetParent).click(); }); } }
      else { if(!fin) fin=Date.now(); if(Date.now()-fin>1800) break; } }
    if(!est.ap && i>20){ if(!fin) fin=Date.now(); if(Date.now()-fin>1500) break; }
    const falta=180-(Date.now()-t0-t); if(falta>0) await new Promise(r=>setTimeout(r,falta));
  }
  fs.writeFileSync(`${dir}/tiempos.json`, JSON.stringify(ts)); console.log(clave, w, i, 'cuadros', ((Date.now()-t0)/1000).toFixed(1), 's'); await Promise.race([b.close(), new Promise(r=>setTimeout(r,4000))]); try{ b.process().kill('SIGKILL'); }catch(e){} process.exit(0); })();
