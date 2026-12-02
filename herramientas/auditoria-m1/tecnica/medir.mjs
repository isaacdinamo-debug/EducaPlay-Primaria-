// Auditoría reproducible, sin modificar el juego. Ejecutar:
// NODE_PATH=/tmp/auditoria-m1-run/node_modules node herramientas/auditoria-m1/tecnica/medir.mjs
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname, dirname } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = resolve('.');
const out = resolve('herramientas/auditoria-m1/tecnica');
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.mp3':'audio/mpeg','.woff2':'font/woff2','.svg':'image/svg+xml'};
const server = createServer(async (req,res)=>{
  const path=resolve(root, '.'+decodeURIComponent(new URL(req.url,'http://local').pathname));
  if(!path.startsWith(root+'/')) {res.writeHead(403).end();return;}
  try {const b=await readFile(path);res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream','Content-Length':b.length,'Cache-Control':'no-store'}).end(b);}
  catch {res.writeHead(404).end();}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const port=server.address().port;
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--no-sandbox']});
const sizes=[[390,844],[844,390],[768,1024],[1024,768],[1366,768],[1920,1080]];
const screens=['portada','P1-01','P1-02','P1-03','P2-01','P2-02','P2-03','P2-04','P3-01','P3-02','P4-01','P4-02','P4-03','P4-04','P5-01','P5-02','fin'];
const rows=[];
for(const id of screens) for(const [width,height] of (['portada','P1-03','P3-02','P5-02'].includes(id)?sizes:[[844,390]])){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:width<850,hasTouch:width<850});
  const page=await context.newPage();
  const errors=[];const responses=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('response',r=>responses.push({url:r.url().replace(`http://127.0.0.1:${port}/`,''),status:r.status(),bytes:Number(r.headers()['content-length']||0),type:r.request().resourceType()}));
  const cdp=await context.newCDPSession(page);await cdp.send('Performance.enable');
  const start=Date.now();
  await page.goto(`http://127.0.0.1:${port}/modulos/1G-M01-tesoros-en-el-ibera.html?p=${id}`,{waitUntil:'load'});
  const loadMs=Date.now()-start;
  await page.waitForTimeout(1400);
  const dom=await page.evaluate(()=>{
    const box=e=>{const r=e.getBoundingClientRect();return {x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1)}};
    return {vertical:document.documentElement.classList.contains('vertical'),stage:box(document.querySelector('#stage')),scene:box(document.querySelector('#escena')),overlay:box(document.querySelector('#girar')),overlayVisible:getComputedStyle(document.querySelector('#girar')).display!=='none',nodes:document.querySelectorAll('*').length,images:[...document.images].filter(x=>x.complete).length,visibleActions:[...document.querySelectorAll('.accion')].filter(x=>getComputedStyle(x).display!=='none').map(x=>({text:x.textContent.trim(),box:box(x)}))};
  });
  const perf=await cdp.send('Performance.getMetrics');
  const m=Object.fromEntries(perf.metrics.filter(x=>['JSHeapUsedSize','JSHeapTotalSize','Nodes','LayoutCount','RecalcStyleCount','TaskDuration','ScriptDuration','LayoutDuration'].includes(x.name)).map(x=>[x.name,x.value]));
  const filename=`${id}-${width}x${height}.jpg`;
  await page.screenshot({path:resolve(out,'capturas',filename),type:'jpeg',quality:78});
  rows.push({id,width,height,loadMs,...dom,metrics:m,responses,errors,capture:`capturas/${filename}`});
  await context.close();
}
await browser.close();server.close();
await writeFile(resolve(out,'mediciones-browser.json'),JSON.stringify(rows,null,2));
const csv=['cuadro,ancho,alto,html_B,js_externo_B,css_externo_B,imagenes_B,audio_B,fuentes_externas_B,video_B,total_B,solicitudes'];
for(const x of rows){
  const bytes=t=>x.responses.filter(r=>r.type===t).reduce((n,r)=>n+r.bytes,0);
  csv.push([x.id,x.width,x.height,bytes('document'),bytes('script'),bytes('stylesheet'),bytes('image'),bytes('media'),bytes('font'),0,x.responses.reduce((n,r)=>n+r.bytes,0),x.responses.length].join(','));
}
await writeFile(resolve(out,'peso-por-pantalla.csv'),csv.join('\n')+'\n');
console.log(rows.map(x=>`${x.id} ${x.width}x${x.height}: overlay=${x.overlayVisible}, escena=${x.scene.w}x${x.scene.h}, carga=${x.loadMs}ms, red=${x.responses.reduce((n,r)=>n+r.bytes,0)}B, nodos=${x.nodes}, errores=${x.errors.length}`).join('\n'));
