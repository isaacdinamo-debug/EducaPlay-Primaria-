// Chrome local: red tipo 4G (1,6 Mb/s, 150 ms RTT), CPU x4. Sin Lighthouse externo.
// NODE_PATH=/tmp/auditoria-m1-run/node_modules node herramientas/auditoria-m1/tecnica/medir-rendimiento.mjs
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { createRequire } from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=resolve('.'),out=resolve('herramientas/auditoria-m1/tecnica');
const mime={'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.mp3':'audio/mpeg'};
const server=createServer(async(req,res)=>{const p=resolve(root,'.'+new URL(req.url,'http://local').pathname);if(!p.startsWith(root+'/'))return res.writeHead(403).end();try{const b=await readFile(p);res.writeHead(200,{'Content-Type':mime[extname(p)]||'application/octet-stream','Content-Length':b.length,'Cache-Control':'no-store'}).end(b)}catch{res.writeHead(404).end()}});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--no-sandbox']});
const results=[];
for(const [id,width,height] of [['portada',844,390],['P1-03',844,390],['P1-03',390,844]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const page=await context.newPage();
  await page.addInitScript(()=>{window.audit={longTasks:[]};new PerformanceObserver(list=>list.getEntries().forEach(e=>window.audit.longTasks.push({start:e.startTime,duration:e.duration}))).observe({type:'longtask',buffered:true})});
  const cdp=await context.newCDPSession(page);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:100000});
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  await cdp.send('Performance.enable');
  const started=Date.now();
  await page.goto(`http://127.0.0.1:${server.address().port}/modulos/1G-M01-tesoros-en-el-ibera.html?p=${id}`,{waitUntil:'load'});
  const loadMs=Date.now()-started;
  await page.waitForTimeout(7000); // ventana de observación: carga diferida de imágenes y voz
  const data=await page.evaluate(()=>({navigation:performance.getEntriesByType('navigation')[0].toJSON(),resources:performance.getEntriesByType('resource').map(r=>({name:r.name.split('/').at(-1),type:r.initiatorType,duration:r.duration,encoded:r.encodedBodySize,decoded:r.decodedBodySize})),longTasks:window.audit.longTasks,overlay:getComputedStyle(document.querySelector('#girar')).display!=='none',actionVisible:[...document.querySelectorAll('.accion')].some(e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&getComputedStyle(e).visibility!=='hidden'}),sceneChildren:document.querySelector('#escena').childElementCount}));
  const metrics=Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.filter(x=>['JSHeapUsedSize','TaskDuration','ScriptDuration','LayoutDuration','LayoutCount','RecalcStyleCount'].includes(x.name)).map(x=>[x.name,x.value]));
  results.push({id,width,height,loadMs,observationMs:7000,data,metrics});
  await context.close();
}
await browser.close();server.close();
await writeFile(resolve(out,'rendimiento-4g.json'),JSON.stringify(results,null,2));
console.log(results.map(x=>`${x.id} ${x.width}x${x.height}: load ${x.loadMs}ms, responseEnd ${x.data.navigation.responseEnd.toFixed(0)}ms, DOM ${x.data.navigation.domContentLoadedEventEnd.toFixed(0)}ms, long tasks ${x.data.longTasks.length}, bloqueado=${x.data.overlay}, accion=${x.data.actionVisible}`).join('\n'));
