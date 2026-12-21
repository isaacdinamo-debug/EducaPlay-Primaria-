// Regresiones de coordinación del audio; no usa servicios ni reproduce sonido.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const root=path.dirname(__dirname);
function setup({supported=true,manifest={}}={}){
 const events={},audios=[],utterances=[],notices=[],caption={textContent:''},timers=[];
 const figura=pj=>{const f={dataset:{hablapj:pj},on:false,classList:{toggle:(c,v)=>{f.on=!!v;},remove:()=>{f.on=false;}}};return f;};
 const figuras=['kapi','guacamayo','htortuga'].map(figura);
 const synth={getVoices:()=>[{lang:'en-US'},{lang:'es-AR',name:'Español'}],addEventListener(){},cancel(){},speak(u){utterances.push(u)}};
 const plays=[];let rechazo=null;class AudioMock{constructor(src){this.src=src||'';this.paused=true;this.currentTime=0;this.duration=NaN;audios.push(this);}setAttribute(){}play(){if(rechazo){const e=rechazo;rechazo=null;return Promise.reject(e);}this.paused=false;plays.push(this.src);return Promise.resolve();}pause(){this.paused=true;}remove(){}}
 const context={console,Audio:AudioMock,SpeechSynthesisUtterance:function(text){this.text=text;},window:{addEventListener:(name,fn)=>events['w:'+name]=fn,...(supported?{speechSynthesis:synth}:{})},document:{addEventListener:(name,fn)=>events[name]=fn,hidden:false,body:{appendChild(){}},querySelectorAll:sel=>sel.includes('.habla')?figuras.filter(f=>f.on):figuras},setTimeout:(fn,ms)=>{timers.push({fn,ms});return timers.length;},clearTimeout(){},$:()=>caption,toast:t=>notices.push(t),state:{voz:true,me:'garza'},P:{mod:{buddy:'guaca',stations:[{}]},i:0},AUDIOS_VOZ:manifest};
 vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(root,'js/voz-comun.js'),'utf8').replace('const VozComun','var VozComun'),context);vm.runInContext(fs.readFileSync(path.join(root,'js/sonido.js'),'utf8'),context);
 const run=code=>vm.runInContext(code,context);
 events.pointerdown=events.pointerdown||(()=>{});
 return {run,events,audios,utterances,notices,caption,context,figuras,timers,plays,rechazar:e=>{rechazo=e;}};
}
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
let t=setup();t.run("speak('Primera'); speak('Actual');");assert.equal(t.utterances.length,0);t.events.pointerdown({type:'pointerdown'});assert.deepEqual(t.utterances.map(u=>u.text),['Actual']);assert.equal(t.utterances[0].voice.lang,'es-AR');
t=setup();t.events.pointerdown({type:'pointerdown'});t.run("speak('Consigna'); speak('Festejo',{personaje:'garza',sumar:true});");assert.equal(t.utterances.length,1);t.utterances[0].onend();assert.equal(t.utterances[1].text,'Festejo');assert.match(t.caption.textContent,/Yrupe:/);
t=setup();t.events.pointerdown({type:'pointerdown'});t.run("speak('Vieja');speak('Pendiente',{sumar:true});detenerVoz();");t.utterances[0].onend();assert.equal(t.utterances.length,1);
t=setup();t.events.pointerdown({type:'pointerdown'});t.run("state.voz=false;speak('Silenciada');");assert.equal(t.utterances.length,0);t.run('repetirVoz();');assert.equal(t.utterances.length,1);assert.equal(t.context.state.voz,false);
t=setup({manifest:{'guacamayo|Hola':'arte/voces/hola.mp3'}});t.events.pointerdown({type:'pointerdown'});t.run("speak('Hola');");await tick();assert.equal(t.audios[0].src,'arte/voces/hola.mp3');assert.equal(t.utterances.length,0);const err=t.audios[0].onerror;err();err();assert.equal(t.utterances.length,1);t.run('detenerVoz();');assert.equal(t.audios[0].paused,true);
t=setup({supported:false});t.events.pointerdown({type:'pointerdown'});t.run("speak('Texto disponible');");assert.match(t.caption.textContent,/Texto disponible/);assert.equal(t.notices.length,1);
t=setup();t.events.pointerdown({type:'pointerdown'});t.run("speak('Actual');");t.context.document.hidden=true;t.events.visibilitychange();t.run("speak('Otro',{sumar:true});"); // La cola anterior ya no existe.
assert.equal(t.utterances.length,1);t.context.document.hidden=false;t.run('repetirVoz();');assert.equal(t.utterances.length,2);
// La voz arranca siempre encendida: ni el apagado viejo ni uno nuevo pasan de una sesión a otra.
const activities=fs.readFileSync(path.join(root,'js/datos.js'),'utf8'),app=fs.readFileSync(path.join(root,'js/app.js'),'utf8');
for(const [saved,expected] of [[null,true],[{voz:false},true],[{vozVersion:1,voz:false},true],[{vozVersion:1,voz:true},true],[{vozVersion:1},true]]){
 const context={localStorage:{getItem:()=>JSON.stringify(saved)},WORLDS:{}};vm.createContext(context);
 vm.runInContext("const CLAVE='test';"+activities.match(/const state = .*;/)[0]+app.slice(app.indexOf('function cargar(){'),app.indexOf('/* ============ ventanas'))+'cargar();result=state.voz;',context);assert.equal(context.result,expected);
}
// Repetir consigna no reproduce la última devolución o el festejo.
t=setup();t.events.pointerdown({type:'pointerdown'});t.context.P.consigna='Consigna original';t.context.P.last='Devolución';t.run(app.slice(app.indexOf('const ACT = {'),app.indexOf("document.addEventListener('click'"))+"ACT.speak();");assert.equal(t.utterances[0].text,'Consigna original');
// Ingreso: la orientación vieja (devolución del 18/11) no vuelve; la portada presenta a cada personaje.
const sonido=fs.readFileSync(path.join(root,'js/sonido.js'),'utf8'),vistas=fs.readFileSync(path.join(root,'js/vistas.js'),'utf8');
assert.ok(!/Para jugar, elegí Descubrir/.test(sonido));assert.ok(!/cuaderno/i.test(sonido));
t=setup();t.events.pointerdown({type:'pointerdown'});t.run("orientarVoz(['inicio']);");assert.equal(t.utterances[0].text,'¿Cómo querés entrar hoy? Si venís a jugar, tocá Descubrir.');
t=setup({manifest:{'yarara|Soy Mbyja. ¡Vamos a explorar juntos!':'arte/voces/mbyja.mp3'}});t.events.pointerdown({type:'pointerdown'});
t.run(vistas.match(/const presentacionAmigo = .*;/)[0]+"speak(presentacionAmigo('Mbyja'),{personaje:'yarara',manual:true});");await tick();assert.equal(t.audios[0].src,'arte/voces/mbyja.mp3');
// El primer toque en Tatarendy le da la palabra sin arrancar el saludo en espera.
// Si se tocan más compañeros mientras habla, termina su frase y sigue el último elegido.
t=setup();
t.run(vistas.slice(vistas.indexOf('const BIENVENIDA_AMIGOS'),vistas.indexOf('/* ---------- Selección de entrada')));
t.run("orientarVoz([])");
t.events.pointerdown({type:'pointerdown',target:{closest:s=>s.includes('.amigo-toque')}});
t.run("presentarAmigo('guacamayo'); presentarAmigo('tortuga'); presentarAmigo('kapi')");
assert.deepEqual(t.utterances.map(u=>u.text),['Soy Tatarendy. ¡Vamos a explorar juntos!']);
assert.equal(t.figuras[1].on,true);
t.utterances[0].onend();
assert.equal(t.figuras[0].on,true);
assert.equal(t.utterances[1].text,'Soy Kapi. ¡Vamos a explorar juntos!');
t.utterances[1].onend();
assert.equal(t.utterances.length,2);
// Habitar lo digital: voces nuevas con nombre, personaje que se mueve mientras habla y guía de la sección.
const hablan=t=>t.figuras.filter(f=>f.on).map(f=>f.dataset.hablapj);
t=setup();t.events.pointerdown({type:'pointerdown'});t.run("speak('Mirá estas situaciones.',{personaje:'htortuga'});");assert.match(t.caption.textContent,/^La tortuga: /);assert.deepEqual(hablan(t),['htortuga']);t.utterances[0].onend();assert.deepEqual(hablan(t),[]);
t=setup();t.events.pointerdown({type:'pointerdown'});t.run("speak('Hola',{personaje:'kapi'});detenerVoz();");assert.deepEqual(hablan(t),[]);
for(const [pj,n] of [['htortuga','La tortuga'],['hyabiru','La jabirú']]){ t=setup();t.events.pointerdown({type:'pointerdown'});t.run(`speak('Hola',{personaje:'${pj}'});`);assert.match(t.caption.textContent,new RegExp('^'+n+': ')); }
// Sin voz, el personaje igual se mueve un rato y después se queda quieto.
t=setup();t.context.state.voz=false;t.run("hablaPor('kapi','¡Quiero ese fruto!');");assert.deepEqual(hablan(t),['kapi']);assert.ok(t.timers.at(-1).ms<=7000);t.timers.at(-1).fn();assert.deepEqual(hablan(t),[]);
t=setup();t.context.HABITAR_INTRO='Intro.';t.events.pointerdown({type:'pointerdown'});t.run("orientarVoz(['acompanar','habitar']);");assert.match(t.caption.textContent,/^Kapi: Intro\. Elegí un tema/);

// Reproductor único (iOS): todas las voces pasan por el mismo elemento, que se desbloquea con el primer toque.
const M2={'kapi|Uno':'arte/voces/uno.mp3','kapi|Dos':'arte/voces/dos.mp3'};
t=setup({manifest:M2});t.run("speak('Uno',{personaje:'kapi'});");await tick();assert.equal(t.plays.length,0,'sin toque no suena');
t.events.pointerdown({type:'pointerdown'});await tick();assert.deepEqual(t.plays.slice(-1),['arte/voces/uno.mp3']);
t.run("speak('Dos',{personaje:'kapi',sumar:true});");await tick();assert.equal(t.plays.at(-1),'arte/voces/uno.mp3','la segunda espera a que termine la primera');
t.audios[0].onended();await tick();assert.equal(t.plays.at(-1),'arte/voces/dos.mp3');assert.equal(t.audios.length,1,'un solo elemento de audio');
// Autoplay bloqueado a mitad: la frase no se pierde ni se corta, espera el próximo toque y suena entera.
t=setup({manifest:M2});t.events.pointerdown({type:'pointerdown'});const n0=t.plays.length;t.rechazar(Object.assign(new Error('x'),{name:'NotAllowedError'}));t.run("speak('Uno',{personaje:'kapi'});");await tick();await tick();
assert.equal(t.plays.length,n0);assert.equal(t.utterances.length,0,'no cae a la voz del dispositivo');t.events.pointerdown({type:'pointerdown'});await tick();assert.equal(t.plays.at(-1),'arte/voces/uno.mp3');assert.equal(t.context.state.voz,true);
// Cambio de pestaña: la voz se pausa y al volver sigue (no se apaga ni se pierde).
t=setup({manifest:M2});t.events.pointerdown({type:'pointerdown'});t.run("speak('Uno',{personaje:'kapi'});");await tick();const a=t.audios[0];assert.equal(a.paused,false);
t.context.document.hidden=true;t.events.visibilitychange();assert.equal(a.paused,true);t.context.document.hidden=false;t.events.visibilitychange();assert.equal(a.paused,false);assert.equal(t.plays.at(-1),'arte/voces/uno.mp3');assert.equal(t.context.state.voz,true);
// Cambio de pantalla con la frase casi terminada: termina y después suena la nueva (no queda inconclusa).
t=setup({manifest:M2});t.events.pointerdown({type:'pointerdown'});t.run("speak('Uno',{personaje:'kapi'});");await tick();t.audios[0].duration=3;t.audios[0].currentTime=2.4;
t.run("speak('Dos',{personaje:'kapi'});");await tick();assert.equal(t.audios[0].paused,false);assert.equal(t.plays.at(-1),'arte/voces/uno.mp3');t.audios[0].onended();await tick();assert.equal(t.plays.at(-1),'arte/voces/dos.mp3');
// …y con mucho por delante, la pantalla nueva manda.
t=setup({manifest:M2});t.events.pointerdown({type:'pointerdown'});t.run("speak('Uno',{personaje:'kapi'});");await tick();t.audios[0].duration=5;t.audios[0].currentTime=1;
t.run("speak('Dos',{personaje:'kapi'});");await tick();assert.equal(t.plays.at(-1),'arte/voces/dos.mp3');
console.log('Audio: reproductor único, desbloqueo con el primer toque, autoplay bloqueado, pestaña oculta, frase casi terminada, voz siempre encendida; cola, interrupción, silencio, repetición, respaldo, subtítulos y migración verificados; Habitar: voces nuevas, personajes que hablan y guía.');
})().catch(e=>{console.error(e);process.exit(1);});
