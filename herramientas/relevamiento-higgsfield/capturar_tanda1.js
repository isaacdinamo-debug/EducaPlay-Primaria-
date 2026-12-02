// Monta la tanda 1 (arte/tanda1/) sobre las pantallas reales, sin tocar el código del sitio:
// carga cada pantalla y cambia en vivo el fondo y las piezas por la variante 1 o 2 (0 = lo de hoy).
//   python3 -m http.server 8793 --bind 127.0.0.1   (desde la raíz del sitio)
//   node herramientas/relevamiento-higgsfield/capturar_tanda1.js
const {spawn}=require('child_process'), fs=require('fs'), path=require('path'), os=require('os');
const BASE=process.env.BASE||'http://127.0.0.1:8793/';
const SALIDA=path.join(__dirname,'tanda1-capturas');
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const VISTAS=[['v',390,844],['h',844,390]];
const ME=`localStorage.setItem('educaplay-primaria-v2', JSON.stringify({me:'guacamayo',vozVersion:1,voz:false}));`;
const J=p=>`modulos/1G-M01-tesoros-en-el-ibera.html?prueba&p=${p}`;
// [nombre, url, espera, pose de Kapi que se prueba (o null)]
const PASOS=[
 ['P1-01',J('P1-01'),4200,'R06'], ['P1-03',J('P1-03'),3800,null], ['P2-01',J('P2-01'),3800,null],
 ['P2-02',J('P2-02'),3800,null], ['P3-02',J('P3-02'),3800,'R07'], ['P5-02',J('P5-02'),3800,null],
 ['habitar-disfrute','index.html#/acompanar/habitar/disfrute',1800,null,true],
 ['habitar-compartir','index.html#/acompanar/habitar/compartir',1800,null,true],
];
const CAMBIO=(v,pose,juego)=>`
const T='${juego?'../':''}arte/tanda1/', V='-v${v}.webp';
const PIEZA=[['cria.webp','R05'],['eea505aa745362b9','R08'],['1b126e7867e431e8','R08'],['palmera-sin','R09'],['habitar/tortuga.webp','R21-tortuga'],['habitar/yabiru.webp','R21-yabiru']];
function cambiar(){
  document.querySelectorAll('#escena>svg.fondo:not([data-t])').forEach(s=>{
    const vert=s.classList.contains('fondo-v'), ocaso=s.querySelector('rect')?.getAttribute('fill')==='#F4D6C2';
    const f=(ocaso?(vert?'R03-v':'R03-h'):(vert?'R02':'R01'))+V, W=vert?640:1280, H=vert?1200:560;
    s.setAttribute('preserveAspectRatio','xMidYMid slice');
    s.innerHTML='<image href="'+T+f+'" width="'+W+'" height="'+H+'" preserveAspectRatio="xMidYMid slice"/>'; s.dataset.t=1; });
  document.querySelectorAll('svg[viewBox="0 0 460 44"]:not([data-t])').forEach(s=>{
    s.innerHTML='<image href="'+T+'R04'+V+'" x="-10" y="-22" width="480" height="63" preserveAspectRatio="none"/>'; s.dataset.t=1; });
  document.querySelectorAll('img,image').forEach(e=>{
    const a=e.tagName.toLowerCase()==='img'?'src':'href', u=e.getAttribute(a)||e.getAttribute('xlink:href')||'';
    if(u.includes('tanda1')) return;
    for(const [k,r] of PIEZA) if(u.includes(k)){ e.setAttribute(a,T+r+V); if(e.style){ e.style.objectFit='contain'; e.style.webkitMaskImage='none'; e.style.maskImage='none'; } }
  });
  ${pose?`document.querySelectorAll('.pj[data-tipo=kapi] .in').forEach(d=>{ if(d.querySelector('img.t1')) return;
    const viejo=d.firstElementChild, hh=(viejo&&viejo.offsetHeight)||d.offsetHeight||420;
    d.innerHTML='<img class="t1" src="'+T+'${pose}'+V+'" style="height:'+hh+'px;width:auto;display:block;margin:0 auto">'; });`:''}
}
cambiar(); setInterval(cambiar,120);`;
const espera=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  fs.mkdirSync(SALIDA,{recursive:true});
  const perfil=fs.mkdtempSync(path.join(os.tmpdir(),'t1-chrome-'));
  const ch=spawn(CHROME,['--headless=new','--remote-debugging-port=9345','--user-data-dir='+perfil,'--no-first-run','--hide-scrollbars','--mute-audio','about:blank'],{stdio:'ignore'});
  let ws; for(let i=0;i<40 && !ws;i++){ await espera(250); try{ const l=await (await fetch('http://127.0.0.1:9345/json')).json(); const p=l.find(x=>x.type==='page'); if(p) ws=p.webSocketDebuggerUrl; }catch(e){} }
  const sock=new WebSocket(ws); await new Promise(r=>sock.onopen=r);
  let id=0; const pend={}, errores=[];
  sock.onmessage=m=>{ const d=JSON.parse(m.data); if(d.id&&pend[d.id]){ pend[d.id](d); delete pend[d.id]; }
    if(d.method==='Runtime.exceptionThrown') errores.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text); };
  const cmd=(method,params={})=>new Promise(r=>{ const i=++id; pend[i]=r; sock.send(JSON.stringify({id:i,method,params})); });
  await cmd('Runtime.enable'); await cmd('Page.enable');
  const ev=code=>cmd('Runtime.evaluate',{expression:`(async()=>{ ${code} })()`,awaitPromise:true});
  for(const [o,w,h] of VISTAS){
    await cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1.5,mobile:true});
    await cmd('Emulation.setTouchEmulationEnabled',{enabled:true});
    for(const [nombre,url,ms,pose,bajar] of PASOS) for(const v of [0,1,2]){
      await cmd('Page.navigate',{url:BASE+'index.html#/inicio'}); await espera(400);
      await ev(ME);
      const u=BASE+url.replace('#','?c='+Date.now()+'#').replace(/\?c=(\d+)\?/,'?c=$1&');
      await cmd('Page.navigate',{url:u.includes('?c=')?u:u+(u.includes('?')?'&':'?')+'c='+Date.now()});
      if(v){ await espera(300); await ev(CAMBIO(v,pose,url.startsWith('modulos'))); }
      await espera(ms);
      if(bajar){ await ev(`document.querySelector('#hab-pj')?.scrollIntoView({block:'center'})`); await espera(500); }
      const img=await cmd('Page.captureScreenshot',{format:'webp',quality:60});
      fs.writeFileSync(path.join(SALIDA,`${nombre}-${o}-v${v}.webp`),Buffer.from(img.result.data,'base64'));
      process.stdout.write(`${nombre}-${o}-v${v} `);
    }
  }
  sock.close(); ch.kill();
  console.log('\n'+(errores.length?'Errores: '+errores.join(' | '):'Sin errores de JS.'));
})();
