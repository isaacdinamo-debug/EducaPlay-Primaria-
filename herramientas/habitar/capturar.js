// Capturas de Habitar lo digital en celular vertical (390×844), celular horizontal (844×390)
// y escritorio (1366×768), con Chrome sin ventana por el protocolo de depuración (sin dependencias).
// También avisa si alguna pantalla tiene scroll horizontal o errores de consola.
//   python3 -m http.server 8766 --bind 127.0.0.1   (desde la raíz del sitio, en otra terminal)
//   node herramientas/habitar/capturar.js [carpeta]   → por defecto herramientas/habitar/capturas-despues
const {spawn}=require('child_process'), fs=require('fs'), path=require('path'), os=require('os');
const URL_BASE=process.env.URL_HABITAR||'http://127.0.0.1:8766/index.html';
const SALIDA=path.resolve(process.argv[2]||path.join(__dirname,'capturas-despues'));
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const VISTAS=[['celular_vertical',390,844,2,true],['celular_horizontal',844,390,2,true],['escritorio',1366,768,1,false]];
// Cada paso: nombre y código que deja la pantalla en ese estado (se corre en la página).
const ir=`location.hash='#/acompanar'; await espera(300); location.hash='#/acompanar/habitar/autonomia'; await espera(500);`;
const item=i=>`${ir} document.querySelectorAll('.hab-item')[${i}].click(); await espera(400);`;
const PASOS=[
 ['01_inicio',`${ir}`],
 ['02_lista',`${ir} document.querySelector('.hab-jugar').scrollIntoView(); await espera(200);`],
 ['03_situacion_escena',`${item(0)}`],
 ['04_situacion_respuesta',`${item(0)} document.querySelector('[data-act=habIr][data-d="1"]').click(); document.querySelectorAll('.hab-tile')[1].click(); await espera(300); document.querySelector('.hab-res').scrollIntoView({block:'end'}); await espera(200);`],
 ['05_situacion_escalera',`${item(0)} for(let i=0;i<3;i++){ if(i===1) document.querySelector('.hab-tile').click(); document.querySelector('[data-act=habIr][data-d="1"]').click(); } document.querySelector('.esc-b[data-n="2"]').click(); await espera(300); document.querySelector('.hab-escalera').scrollIntoView({block:'center'}); await espera(200);`],
 ['06_situacion_fin',`${item(0)} for(let i=0;i<4;i++){ if(i===1) document.querySelector('.hab-tile').click(); document.querySelector('[data-act=habIr][data-d="1"]').click(); } await espera(300);`],
 ['07_escalera_inicio',`${item(4)}`],
 ['08_escalera_medio',`${item(4)} hjAccion('1'); hjAccion('2'); await espera(300); document.querySelector('.hj-arbol').scrollIntoView({block:'end'}); await espera(200);`],
 ['09_senal_campanita',`${item(5)} hjAccion('solo'); hjAccion('solo'); hjAccion('campana'); await espera(300); document.querySelector('.hj-estero').scrollIntoView({block:'end'}); await espera(200);`],
 ['10_truco_caritas',`${item(6)} document.querySelector('.hj-caras').scrollIntoView({block:'end'}); await espera(200);`],
 ['11_truco_triste',`${item(6)} hjAccion('triste'); await espera(300); document.querySelector('.hj-trucos').scrollIntoView({block:'end'}); await espera(200);`],
 ['12_truco_fin',`${item(6)} hjAccion('enojado'); hjAccion('carpincho'); hjAccion('listo'); while(hjOcupado()) hjSiguiente(false); await espera(300); document.querySelector('.hj-cierre').scrollIntoView({block:'end'}); await espera(200);`],
 ['13_disfrute',`location.hash='#/acompanar'; await espera(300); location.hash='#/acompanar/habitar/disfrute'; await espera(500); document.querySelector('.hab-pronto').scrollIntoView({block:'center'}); await espera(200);`],
 ['14_segundo_ciclo',`${ir} document.querySelector('.hab-sc').open=true; document.querySelector('.hab-sc').scrollIntoView(); await espera(200);`],
];
const espera=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  fs.mkdirSync(SALIDA,{recursive:true});
  const perfil=fs.mkdtempSync(path.join(os.tmpdir(),'hab-chrome-'));
  const ch=spawn(CHROME,['--headless=new','--mute-audio','--remote-debugging-port=9333','--user-data-dir='+perfil,'--no-first-run','--hide-scrollbars','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:'ignore'});
  let ws; for(let i=0;i<40 && !ws;i++){ await espera(250); try{ const l=await (await fetch('http://127.0.0.1:9333/json')).json(); const p=l.find(x=>x.type==='page'); if(p) ws=p.webSocketDebuggerUrl; }catch(e){} }
  const sock=new WebSocket(ws); await new Promise(r=>sock.onopen=r);
  let id=0; const pend={}, errores=[];
  sock.onmessage=m=>{ const d=JSON.parse(m.data); if(d.id&&pend[d.id]){ pend[d.id](d); delete pend[d.id]; }
    if(d.method==='Runtime.exceptionThrown') errores.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text);
    if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error') errores.push(d.params.args.map(a=>a.value).join(' ')); };
  const cmd=(method,params={})=>new Promise(r=>{ const i=++id; pend[i]=r; sock.send(JSON.stringify({id:i,method,params})); });
  await cmd('Runtime.enable'); await cmd('Page.enable');
  const informe=[];
  for(const [vista,w,h,dpr,movil] of VISTAS){
    await cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:dpr,mobile:movil});
    await cmd('Emulation.setTouchEmulationEnabled',{enabled:movil});
    await cmd('Page.navigate',{url:URL_BASE+'?c='+Date.now()+'#/acompanar/habitar'}); await espera(1500);
    for(const [nombre,codigo] of PASOS){
      const r=await cmd('Runtime.evaluate',{expression:`(async()=>{ const espera=ms=>new Promise(r=>setTimeout(r,ms)); window.scrollTo(0,0); ${codigo} return document.documentElement.scrollWidth-innerWidth; })()`,awaitPromise:true,returnByValue:true});
      const sobra=r.result.result?.value; if(r.result.exceptionDetails) errores.push(nombre+': '+(r.result.exceptionDetails.exception?.description||'error'));
      const img=await cmd('Page.captureScreenshot',{format:'jpeg',quality:82});
      fs.writeFileSync(path.join(SALIDA,`${vista}_${nombre}.jpg`),Buffer.from(img.result.data,'base64'));
      informe.push(`${vista}_${nombre}: ${sobra>0?'SCROLL HORIZONTAL '+sobra+'px':'sin desborde'}`);
    }
  }
  sock.close(); ch.kill();
  console.log(informe.join('\n')); console.log(errores.length?'Errores: '+errores.join(' | '):'Sin errores de consola.');
})();
