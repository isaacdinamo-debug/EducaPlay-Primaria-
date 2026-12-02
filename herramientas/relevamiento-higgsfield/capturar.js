// Capturas para el relevamiento Higgsfield: cada lugar del alcance en celular parado (390×844)
// y acostado (844×390). Chrome sin ventana por el protocolo de depuración (sin dependencias).
//   python3 -m http.server 8793 --bind 127.0.0.1   (desde la raíz del sitio)
//   node herramientas/relevamiento-higgsfield/capturar.js
const {spawn}=require('child_process'), fs=require('fs'), path=require('path'), os=require('os');
const BASE=process.env.BASE||'http://127.0.0.1:8793/';
const SALIDA=path.join(__dirname,'capturas');
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const VISTAS=[['v',390,844],['h',844,390]];
const ME=`localStorage.setItem('educaplay-primaria-v2', JSON.stringify({me:'guacamayo',vozVersion:1,voz:false}));`;
const J=p=>['juego', `modulos/1G-M01-tesoros-en-el-ibera.html?prueba&p=${p}`, 3200];
// [nombre, url relativa o hash, espera ms, código extra]
const PASOS=[
 ['bienvenida','index.html#/',2500],
 ['inicio','index.html#/inicio',1200],
 ['elegir-grado','index.html#/descubrir',1200],
 ['quien-sos','index.html#/descubrir/1',1500,null,`localStorage.removeItem('educaplay-primaria-v2');`],
 ['mapa-1','index.html#/descubrir/1',2000,null,ME],
 ['juego-portada','modulos/1G-M01-tesoros-en-el-ibera.html?prueba',2500],
 ...['P1-01','P1-02','P1-03','P2-01','P2-02','P2-03','P2-04','P3-01','P3-02','P4-01','P4-02','P4-03','P4-04','P5-01','P5-02','fin'].map(p=>['juego-'+p,`modulos/1G-M01-tesoros-en-el-ibera.html?prueba&p=${p}`,3500]),
 ['juego-pausa','modulos/1G-M01-tesoros-en-el-ibera.html?prueba&p=P1-03',3500,`document.querySelector('#btnPausa').click(); await espera(600);`],
 ['proyectar','index.html#/proyectar',1200],
 ['guia-1g01','index.html#/proyectar/guias/1g-01',1800],
 ['visor-1g01','index.html#/proyectar/actividad/1g-01/3',2200],
 ['aprendizajes','index.html#/proyectar/aprendizajes',1500],
 ['acompanar','index.html#/acompanar',1200],
 ['estar-cerca','index.html#/acompanar/estar-cerca',1500],
 ['habitar','index.html#/acompanar/habitar/autonomia',1800],
];
const espera=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  fs.mkdirSync(SALIDA,{recursive:true});
  const perfil=fs.mkdtempSync(path.join(os.tmpdir(),'rel-chrome-'));
  const ch=spawn(CHROME,['--headless=new','--remote-debugging-port=9344','--user-data-dir='+perfil,'--no-first-run','--hide-scrollbars','--mute-audio','about:blank'],{stdio:'ignore'});
  let ws; for(let i=0;i<40 && !ws;i++){ await espera(250); try{ const l=await (await fetch('http://127.0.0.1:9344/json')).json(); const p=l.find(x=>x.type==='page'); if(p) ws=p.webSocketDebuggerUrl; }catch(e){} }
  const sock=new WebSocket(ws); await new Promise(r=>sock.onopen=r);
  let id=0; const pend={}, errores=[];
  sock.onmessage=m=>{ const d=JSON.parse(m.data); if(d.id&&pend[d.id]){ pend[d.id](d); delete pend[d.id]; }
    if(d.method==='Runtime.exceptionThrown') errores.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text); };
  const cmd=(method,params={})=>new Promise(r=>{ const i=++id; pend[i]=r; sock.send(JSON.stringify({id:i,method,params})); });
  await cmd('Runtime.enable'); await cmd('Page.enable');
  const ev=code=>cmd('Runtime.evaluate',{expression:`(async()=>{ const espera=ms=>new Promise(r=>setTimeout(r,ms)); ${code} })()`,awaitPromise:true});
  for(const [v,w,h] of VISTAS){
    await cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1.5,mobile:true});
    await cmd('Emulation.setTouchEmulationEnabled',{enabled:true});
    for(const [nombre,url,ms,codigo,antes] of PASOS){
      await cmd('Page.navigate',{url:BASE+'index.html#/inicio'}); await espera(400);
      await ev(antes||ME);
      await cmd('Page.navigate',{url:BASE+url.replace('#','?c='+Date.now()+'#').replace(/\?c=(\d+)\?/,'?c=$1&')}); await espera(ms);
      if(codigo) await ev(codigo);
      const img=await cmd('Page.captureScreenshot',{format:'webp',quality:55});
      fs.writeFileSync(path.join(SALIDA,`${nombre}-${v}.webp`),Buffer.from(img.result.data,'base64'));
      process.stdout.write(nombre+'-'+v+' ');
    }
  }
  sock.close(); ch.kill();
  console.log('\n'+(errores.length?'Errores: '+errores.join(' | '):'Sin errores de JS.'));
})();
