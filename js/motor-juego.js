/* Motor común de los juegos de Educaplay Primaria (C-02, 9/12/2026): lo que es igual en los cuatro juegos (1G-M01, 1G-M02, 2G-M01 y 2G-M02).
   Lo arma herramientas/peso-y-motor-12-09/armar_motor.js sacando de cada juego el código que era IGUAL. Para cambiar algo de
   acá, cambiarlo acá (vale para 1G-M01, 1G-M02, 2G-M01, 2G-M02). Lo que un juego hace distinto sigue en su HTML.
   Se carga como script clásico antes del script principal del juego: comparte con él las mismas variables globales. */
const P = {
  papel:'#F5EEDC', arena:'#D9C4A0', adobe:'#9C7A57', barro:'#6B4E37', tinta:'#2B2A26',
  ceibo:'#C8312D', ceiboM:'#A3262A', petalo:'#E36A5A', tierra:'#A6532E', rosado:'#F2B8A8',
  camalote:'#4F7F3A', embalsado:'#6E8B3D', brote:'#A9BE7B', paja:'#B5884A', junco:'#C8B26A',
  cieloM:'#BFD7E0', lagunaC:'#7FA9B5', aguaO:'#31505A', lagunaP:'#2F5D50', bruma:'#E6E2D3',
  brumaAlba:'#E8E4DF', cieloRos:'#F2C9C0', lila:'#B9A9C9', sol:'#F6D27A', aguaGris:'#8FA3AE',
  ambar:'#F4B860', solAgua:'#E8833A', lapacho:'#C95A8E', violeta:'#7E6B9E', aguaDor:'#C9A27E'
};
function fronda(x,top,ang,len,col,bor='#3E5A22'){
  const r=ang*Math.PI/180, c=Math.cos(r), sn=Math.sin(r);
  const ex=x+c*len, ey=top+12+sn*len*.4+Math.abs(c)*len*.38, cx=x+c*len*.5, cy=top-34+sn*len*.3;
  let fol='';
  for(let t=.12;t<.98;t+=.075){ const u=1-t, px=u*u*x+2*u*t*cx+t*t*ex, py=u*u*top+2*u*t*cy+t*t*ey, L=26*(1-t)+9;
    fol+=`<path d="M${px.toFixed(1)} ${py.toFixed(1)} q${(-L*.25).toFixed(1)} ${(L*.5).toFixed(1)} ${(-L*.42).toFixed(1)} ${L.toFixed(1)}" stroke="${col}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M${px.toFixed(1)} ${py.toFixed(1)} q${(L*.25).toFixed(1)} ${(L*.5).toFixed(1)} ${(L*.42).toFixed(1)} ${L.toFixed(1)}" stroke="${col}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;}
  return `${fol}<path d="M${x} ${top} Q${cx} ${cy} ${ex} ${ey}" stroke="${bor}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${x} ${top} Q${cx} ${cy} ${ex} ${ey}" stroke="#8FAA5E" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
}
function arbusto(x,y,s=1,col=P.camalote){
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-26" rx="58" ry="34" fill="${col}" stroke="#3E5A22" stroke-width="3"/>
    <ellipse cx="-30" cy="-12" rx="34" ry="24" fill="${P.embalsado}" stroke="#3E5A22" stroke-width="3"/><ellipse cx="32" cy="-12" rx="36" ry="24" fill="#5E8E45" stroke="#3E5A22" stroke-width="3"/>
    <path d="M-20 -40 q8 -6 16 0 M10 -30 q8 -6 16 0" stroke="#A9BE7B" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
}
function tronco(x,y,w=150){
  return `<g transform="translate(${x} ${y})"><rect x="${-w/2}" y="-40" width="${w}" height="40" rx="20" fill="#9C7A57" stroke="#6B4E37" stroke-width="3.5"/>
    <ellipse cx="${w/2-18}" cy="-20" rx="16" ry="19" fill="#C9A27E" stroke="#6B4E37" stroke-width="3"/><ellipse cx="${w/2-18}" cy="-20" rx="8" ry="10" fill="none" stroke="#9C7A57" stroke-width="2"/>
    <path d="M${-w/2+20} -28 h${w*.4} M${-w/2+40} -14 h${w*.35}" stroke="#6B4E37" stroke-width="2" opacity=".5"/>
    <path d="M${-w/2+16} -40 q6 -14 18 -10" stroke="#6E8B3D" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
}
function nido(x,y,w=90){
  return `<g transform="translate(${x} ${y})"><path d="M${-w/2} -8 Q0 ${w*.32} ${w/2} -8 Z" fill="#B5884A" stroke="#6B4E37" stroke-width="3"/>
    <path d="M${-w/2+8} -2 Q0 ${w*.18} ${w/2-8} -2 M${-w/2+14} 6 Q0 ${w*.22} ${w/2-14} 6" stroke="#6B4E37" stroke-width="2" fill="none" opacity=".7"/>
    <path d="M${-w/2-4} -8 Q0 -2 ${w/2+4} -8" stroke="#8A6142" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
}
const QS = new URLSearchParams(location.search);
const PRUEBA = QS.has('prueba');
const $ = (s,r=document)=>r.querySelector(s);
const escena = ()=>$('#escena');
let TURNO = 0;
const vivo = t => t===TURNO;
const limpiarTexto = t => normalizarVoz(t.replace(/\((sin texto|Sin texto)\)/g,'').replace(/^—/,''));
const paraHablar = t => t.replace(/\bM{1,}m+\b[.…]*/g,'mmmmm,').replace(/(\S)\s*(…|\.\.\.)\s*(?=\S)/g,'$1, ').replace(/(…|\.\.\.)\s*$/,'.').replace(/,\s*([¿¡])/g,', $1').replace(/,\s*,/g,',');
let AC=null;
function audio(){ if(!AC){ try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } if(AC && AC.state==='suspended') AC.resume(); return AC; }
function tonoPajaro(dest){ const a=AC, t=a.currentTime+.2; for(let i=0;i<3;i++){ const o=a.createOscillator(), g=a.createGain(); o.type='sine'; o.frequency.setValueAtTime(2400,t+i*.12); o.frequency.exponentialRampToValueAtTime(3200,t+i*.12+.08); g.gain.setValueAtTime(.0001,t+i*.12); g.gain.exponentialRampToValueAtTime(.25,t+i*.12+.02); g.gain.exponentialRampToValueAtTime(.0001,t+i*.12+.1); o.connect(g).connect(dest); o.start(t+i*.12); o.stop(t+i*.12+.12);} }
const soltarB=()=>document.querySelectorAll('.b.apreta').forEach(b=>{ b.classList.remove('apreta'); void b.offsetWidth; b.classList.add('suelta'); setTimeout(()=>b.classList.remove('suelta'),400); });
function aviso(t){ const x=$('#toast'); x.textContent=t; x.classList.add('on'); setTimeout(()=>x.classList.remove('on'),2600); }
function velo(on){ $('#velo').classList.toggle('on',on); return esperar(520*VEL>520?520:520); }
let S = {};
const ACT_DE = id => id.startsWith('P') ? +id[1] : 0;
const PRIMERA = {1:'P1-01',2:'P2-01',3:'P3-01',4:'P4-01',5:'P5-01'};
function repetir(){ if(S.repetir) S.repetir(); else if(Voz.ultima) decir(Voz.ultima.quien, Voz.ultima.texto, Voz.ultima.o||{}); }
const SW_OK = 'serviceWorker' in navigator && /^https?:$/.test(location.protocol);
let precargaPedida=false;
function precargarModulo(){ if(!SW_OK || precargaPedida) return; precargaPedida=true;
  navigator.serviceWorker.ready.then(r=>{ (r.active||navigator.serviceWorker.controller)?.postMessage({tipo:'precargar', lista:JUEGO.precarga}); }).catch(()=>{}); }
const PANTALLAS = {};
const EN_MARCO = QS.get('marco')==='descubrir' && window.parent!==window;
function avisarSitio(tipo, extra={}){ if(!EN_MARCO) return; try{ window.parent.postMessage(Object.assign({educaplay:1, modulo:JUEGO.codigo, tipo}, extra), /^https?:$/.test(location.protocol) ? location.origin : '*'); }catch(e){} }
/* ---------- VOZ GRABADA (10/12/2026, regla de Isaac: «las voces siempre activas, enteras y siempre las nuestras») ----------
   Igual en los cuatro juegos (antes sólo 1G-M01 lo tenía; 2G-M01 y 2G-M02 pasaban a la voz del dispositivo si la
   grabación no arrancaba en 2,5 s). Necesita ../js/voz-comun.js cargado antes.
   - REPRODUCTOR ÚNICO (Repro): Safari/iOS sólo deja sonar un elemento de audio que ya sonó dentro de un toque: todas
     las voces pasan por un solo elemento, que se desbloquea con el primer toque. Dentro del sitio se usa el del sitio
     (window.EducaVoz, js/sonido.js), ya desbloqueado por el toque del mapa.
   - CARGA ENTERA (cargarVoz): cada grabación se baja completa antes de sonar, así nunca se corta a la mitad. Con red
     lenta la frase empieza más tarde, con su subtítulo ya en la franja (lo pone quien llama, antes de sonarGrabada).
     Se la espera mientras sigan llegando datos: se abandona sólo si pasan ESPERA_VOZ sin recibir nada (red caída a la
     mitad) o ESPERA_VOZ_MAX en total. En 3G con el celular lento ninguna frase pasó de 1,8 s; con 32 kbit/s y las imágenes
     bajando a la vez, la primera frase de 1G-M02 tardó más de 30 s y llegó entera.
   - VOZ DEL DISPOSITIVO SÓLO SI EL ARCHIVO DE VERDAD NO SE PUEDE CARGAR: error (404, archivo roto, el navegador no
     lo decodifica), sin red y sin caché, o la descarga trabada. Ningún reloj corto la cambia.
   - Si el navegador pide un toque para sonar, la frase lo espera y suena entera («Tocá la pantalla para escuchar»). */
const ESPERA_VOZ = 15000, ESPERA_VOZ_MAX = 90000;   // sin recibir nada durante 15 s, o 90 s en total
const Repro = (()=>{
  const propio=VozComun.reproductor({soloNoPermitido:true});
  const sitio=()=>{ try{ return (window.parent!==window && window.parent.EducaVoz) || null; }catch(e){ return null; } };
  const el=()=>{ const s=sitio(); return s ? s.el : propio.el; };
  return { el, sitio, desbloquear(){ const s=sitio(); if(s){ s.desbloquear(); return; } propio.desbloquear(); } };
})();
['pointerdown','touchend','click','keydown'].forEach(t=>addEventListener(t, ()=>Repro.desbloquear(), {capture:true}));
const VozCache = new Map();
/* url → promesa de la ruta lista para sonar (blob entero por http; la misma ruta con doble clic), o null si no se puede cargar */
function cargarVoz(url){
  if(!url) return Promise.resolve(null);
  if(VozCache.has(url)) return VozCache.get(url);
  let p;
  if(/^https?:$/.test(location.protocol) && typeof fetch==='function' && typeof URL!=='undefined' && URL.createObjectURL){
    const ctl=typeof AbortController!=='undefined' ? new AbortController() : null;
    let quieto=null; const vigilar=()=>{ clearTimeout(quieto); quieto=setTimeout(()=>{ if(ctl) ctl.abort(); }, ESPERA_VOZ); };
    const tope=setTimeout(()=>{ if(ctl) ctl.abort(); }, ESPERA_VOZ_MAX);
    vigilar();
    p=fetch(url, ctl ? {signal:ctl.signal} : {}).then(r=>{
        if(!r.ok) throw new Error(r.status);
        if(!r.body || !r.body.getReader) return r.blob();
        // lee de a pedazos: cada pedazo que llega vuelve a dar ESPERA_VOZ (red lenta pero viva: se espera)
        const lector=r.body.getReader(), partes=[], tipo=r.headers.get('content-type')||'audio/mpeg';
        const leer=()=>lector.read().then(({done, value})=>{ if(done) return new Blob(partes, {type:tipo}); partes.push(value); vigilar(); return leer(); });
        return leer(); })
      .then(b=>{ if(!b.size) throw new Error('vacío'); return URL.createObjectURL(b); })
      .catch(()=>{ VozCache.delete(url); return null; })
      .finally(()=>{ clearTimeout(quieto); clearTimeout(tope); });
  } else p=Promise.resolve(url);
  p.then(src=>{ if(src) p.listo=src; });
  VozCache.set(url,p); return p;
}
/* Suena la grabación url entera por el reproductor único. h:
     vale()        la frase sigue siendo la actual (no se cambió de pantalla ni se detuvo la voz)
     alSonar()     empezó a sonar de verdad (no antes: mientras carga sólo está el subtítulo)
     alTerminar()  terminó entera
     aRespaldo()   el archivo no se puede cargar ni sonar: quien llama dice la frase con la voz del dispositivo
     alAvanzar(a)  (opcional) en cada timeupdate, para mover el subtítulo
     conPausa      (opcional) si está en pausa o la pestaña oculta cuando llega el archivo, espera para empezar
   Si otra frase todavía suena por el reproductor (juegos sin cola de voces), ésta espera a que termine: no la pisa.
   Devuelve {a, reiniciar(), parar()}. */
let vozDueña=null;
function sonarGrabada(url, h){
  const a=Repro.el();
  let listo=false, sonando=false;
  const vale=()=>!listo && h.vale();
  const yo={vale};
  const soltar=()=>{ if(Voz.audio===a){ a.onended=a.onerror=a.ontimeupdate=a.onplaying=a.onpause=null; } };
  const respaldo=()=>{ if(!vale()) return; listo=true; soltar(); if(Voz.audio===a){ try{ a.pause(); }catch(e){} }
    if(window.__respaldos) window.__respaldos.push(url); h.aRespaldo(); };
  const tocar=src=>{
    if(!vale()) return;
    if(vozDueña && vozDueña!==yo && vozDueña.vale()){ setTimeout(()=>tocar(src), 100); return; }
    if(h.conPausa && ((typeof Pausa!=='undefined' && Pausa.on) || document.hidden)){
      ((typeof Pausa!=='undefined' && Pausa.on) ? Pausa.esperar() : new Promise(r=>document.addEventListener('visibilitychange', r, {once:true}))).then(()=>tocar(src)); return; }
    Repro.sitio()?.detenerSitio?.();   // dentro del sitio, el sitio deja de hablar: el reproductor es del juego
    Voz.audio=a; sonando=true; vozDueña=yo;
    a.onended=()=>{ if(!vale()) return; listo=true; soltar(); h.alTerminar(); };
    a.onplaying=()=>{ a.onplaying=null; if(vale() && h.alSonar) h.alSonar(); };
    a.onerror=respaldo;
    // item 242: una pausa que no pidió el juego (llamada, auriculares, tecla de pausa, bloqueo) ya no congela la partida
    a.onpause=()=>{ if(!vale() || Voz.audio!==a || a.ended || (typeof Pausa!=='undefined' && Pausa.on)) return;
      retomarVoz(a, ()=>vale() && Voz.audio===a, ()=>{ if(!vale()) return; listo=true; soltar(); h.alTerminar(); }); };
    a.ontimeupdate=h.alAvanzar ? ()=>{ if(vale()) h.alAvanzar(a); } : null;
    a.src=src;
    const p=a.play();
    if(p && p.catch) p.catch(e=>{
      if(!vale() || Voz.audio!==a) return;
      if(e && e.name==='NotAllowedError'){ aviso('Tocá la pantalla para escuchar.');
        const seguir=()=>{ ['pointerup','touchend','click','keydown'].forEach(t=>removeEventListener(t, seguir, true)); if(vale() && Voz.audio===a) a.play().catch(respaldo); };
        ['pointerup','touchend','click','keydown'].forEach(t=>addEventListener(t, seguir, true)); }
      else if(!(e && e.name==='AbortError')) respaldo();
    });
  };
  const ya=VozCache.get(url);
  if(ya && ya.listo) tocar(ya.listo); else cargarVoz(url).then(src=>src ? tocar(src) : respaldo());
  return { a,
    reiniciar(){ if(!vale() || !sonando) return; try{ a.currentTime=0; a.play().catch(respaldo); }catch(e){} },
    parar(){ const v=!listo; listo=true; if(v && Voz.audio===a){ soltar(); try{ a.pause(); }catch(e){} } } };
}

/* RETOMAR SOLO (item 242, auditoría profunda del 18/12: «si algo pausa el sonido desde afuera, el juego queda congelado»).
   Si la grabación se pausa sin que el juego lo pida (entra una llamada, se desconectan los auriculares, la tecla de pausa
   del teclado o de los auriculares, el celular se bloquea o se cambia de pestaña), la frase sigue desde donde quedó: enseguida
   si la pantalla está a la vista, al volver a la pestaña o con el primer toque. Mientras el juego está en PAUSAR no se toca:
   lo retoma «Seguir jugando». Si después de 8 s a la vista no hubo forma de que vuelva a sonar, la frase se da por
   terminada (su subtítulo ya se vio) y el juego sigue: nunca queda trabado esperando una voz que no va a terminar. */
const RETOMAR_TOPE = 8000;
function retomarVoz(a, sigue, terminar){
  if(a.__retomando) return; a.__retomando=true;
  const pausado=()=>typeof Pausa!=='undefined' && Pausa.on;
  let tope=null, avisado=false; const T=['pointerup','touchend','click','keydown'];
  const quitar=()=>{ a.__retomando=false; clearTimeout(tope); clearTimeout(t1);
    document.removeEventListener('visibilitychange', intentar); T.forEach(t=>removeEventListener(t, intentar, true)); };
  const intentar=()=>{
    if(!sigue() || !a.paused || a.ended){ quitar(); return; }
    if(pausado() || document.hidden) return;
    if(AC && AC.state!=='running' && AC.state!=='closed') try{ AC.resume(); }catch(e){}
    let p; try{ p=a.play(); }catch(e){ p=null; }
    if(p && p.then) p.then(()=>{ if(!a.paused) quitar(); }, ()=>{ if(!avisado){ avisado=true; aviso('Tocá la pantalla para escuchar.'); } });
  };
  document.addEventListener('visibilitychange', intentar); T.forEach(t=>addEventListener(t, intentar, true));
  const t1=setTimeout(intentar, 300);
  let visto=0;   // se cuenta sólo el tiempo con la pantalla a la vista y fuera de PAUSAR
  const vigilar=()=>{ if(!sigue() || !a.paused || a.ended){ quitar(); return; }
    if(!document.hidden && !pausado()) visto+=1000;
    if(visto>=RETOMAR_TOPE){ quitar(); terminar(); return; }
    tope=setTimeout(vigilar, 1000); };
  tope=setTimeout(vigilar, 1000);
}
/* ADELANTAR (item 242, tanda 2; js/adelantar.js): cómo se termina ya la frase de relato que está sonando, sin tocar la
   cola (Voz.gen no cambia: la consigna que espera detrás suena igual). Vale para los juegos con Voz.pend. */
if(typeof Adelantar!=='undefined') Adelantar.cortar=()=>{
  try{ if('speechSynthesis' in window) speechSynthesis.cancel(); }catch(e){}
  if(typeof Voz==='undefined') return;
  if('run' in Voz) Voz.run++;
  if(Voz.pend){ const p=Voz.pend; Voz.pend=null; p(); }
};
/* Los efectos de Web Audio (y las voces incrustadas de la versión de doble clic) también vuelven solos si el sistema los
   suspendió: al volver a la pestaña o con el primer toque, salvo que el juego esté en PAUSAR. */
function retomarAudio(){ if(AC && AC.state!=='running' && AC.state!=='closed' && !document.hidden && !(typeof Pausa!=='undefined' && Pausa.on)) try{ AC.resume(); }catch(e){} }
document.addEventListener('visibilitychange', retomarAudio);
['pointerup','touchend','keydown'].forEach(t=>addEventListener(t, retomarAudio, true));

/* AIRE ENTRE VOCES (item 242: «las frases van pegadas: 0,07 s entre un personaje y el otro»). Cuando cambia el que habla,
   la frase nueva espera 0,4 s desde que terminó la anterior, para que el chico alcance a mirar quién empieza. El mismo
   personaje sigue sin pausa extra. Cada juego llama a aireVoz(quien) antes de una frase y a vozDicha(quien) al terminarla. */
const AIRE_VOZ = 400, VozAire = {quien:null, t:0};
function aireVoz(quien){
  const falta = VozAire.quien && VozAire.quien!==quien ? AIRE_VOZ-(Date.now()-VozAire.t) : 0;
  return falta>0 ? new Promise(r=>setTimeout(r, falta/((typeof VEL!=='undefined' && VEL>0) ? VEL : 1))) : Promise.resolve();
}
function vozDicha(quien){ VozAire.quien=quien; VozAire.t=Date.now(); }

/* SEÑAL INMEDIATA AL TOCAR LISTO (item 242: «la devolución llega hasta 4 s tarde porque espera a la frase anterior»).
   En el mismo toque, antes de que hable nadie: un aro amarillo del kit que se abre desde el botón y un segundo tono corto
   (se suma al del botón: «tin-tin», distinto del toque común). El aro va en una capa propia, así se ve aunque el juego
   quite el botón enseguida. Con «reducir movimiento» el aro aparece quieto y se quita a los 0,7 s. */
function senalListo(b){
  try{ const r=b.getBoundingClientRect(); if(!r.width) return;
    const d=Math.max(r.width, r.height), x=document.createElement('div'); x.className='senal-listo'; x.setAttribute('aria-hidden','true');
    x.style.cssText=`left:${r.left+r.width/2-d/2}px;top:${r.top+r.height/2-d/2}px;width:${d}px;height:${d}px`;
    document.body.appendChild(x); setTimeout(()=>x.remove(), 700);
  }catch(e){}
  try{ if(typeof tono==='function') tono(990,.1,'sine',.14,.08); }catch(e){}
}
addEventListener('click', e=>{
  const b=e.target && e.target.closest && e.target.closest('button[data-boton="LISTO"], button[aria-label="LISTO"]');
  if(!b || b.disabled || (typeof Pausa!=='undefined' && Pausa.on)) return;
  senalListo(b);
}, true);
document.head.insertAdjacentHTML('beforeend', '<style id="senal-listo">.senal-listo{position:fixed;z-index:9999;pointer-events:none;border-radius:50%;border:7px solid #ffce54;box-shadow:0 0 0 2px #153f40,inset 0 0 0 2px #153f40;animation:senalListo .55s ease-out forwards}@keyframes senalListo{from{transform:scale(1);opacity:1}to{transform:scale(1.6);opacity:0}}@media(prefers-reduced-motion:reduce){.senal-listo{animation:none!important}}</style>');

/* Las cuatro botoneras conservan sus referencias <use>, incluso en file://.
   El viewBox cuadrado centra el trazo en las cajas de los controles. */
const senalesIbera = {
  'adelante':'<path fill="#106760" d="M12 10Q12 5 17 8L39 21Q44 24 39 27L17 40Q12 43 12 37Z"/><path stroke="white" d="M17 15v11"/>',
  'atras':'<path d="M20 12L6 25l14 13v-8q15-1 21 8 1-19-21-18Z" fill="#ffce54"/><path fill="#b7db77" d="M28 20q0-12 12-13-1 12-12 13Z"/>',
  'oir':'<path fill="#90dcd6" d="M5 18h8l12-10v32L13 30H5Z"/><path d="M13 18v12m19-13q6 7 0 14m6-20q11 13 0 26"/>',
  'musica':'<g transform="rotate(-8 24 24)"><path fill="#dcd3ff" d="M5 9h9v30H5zm29 0h9v30h-9z"/><path fill="#ffce54" d="M14 14l5-3 5 3 5-3 5 3v20l-5 3-5-3-5 3-5-3Z"/><path d="M19 12v24m5-21v18m5-21v24M9 17v1m0 6v1m29-7h4m-4 6h4m-4 6h4"/></g>',
  'mapa':'<path fill="#b7db77" d="M4 11l13-5 14 5 12-5v31l-12 5-14-5-13 5Z"/><path d="M17 6v9m0 16v6m14-26v9m0 14v8M9 30q9-17 22-4" stroke-dasharray="2 5"/><path d="M29 30q5-10 10 0z" fill="#ffce54"/><path d="M29 23v.1m5-3v.1m5 3v.1"/>',
  'ayuda':'<path fill="#ffce54" d="M10 34C-2 17 17 2 31 8s15 29-7 31l-12 5z"/><path d="M19 19c0-9 16-6 10 1l-5 5v1m0 5v.2"/>',
  'pausa':'<rect x="10" y="10" width="10" height="30" rx="5" fill="#ffce54"/><rect x="28" y="10" width="10" height="30" rx="5" fill="#ffce54"/><path fill="#b7db77" d="M15 10Q6 11 5 3q9-1 10 7Z"/>',
  'listo':'<path fill="#b7db77" d="M4 23l7-6 9 9L38 7l6 7-24 27Z"/><path fill="#90dcd6" d="M19 18Q9 15 12 5q10 4 7 13Z"/>',
  'otra-vez':'<path d="M9 19a16 16 0 1 1 1 13M4 9l4 12 13-5" fill="none"/>',
  'casa':'<path d="M5 22L24 5l19 17h-5v19H11V22Z" fill="#b7db77"/><path d="M20 41V27h8v14" fill="#ffce54"/>',
  'subtitulos':'<rect x="4" y="9" width="40" height="30" rx="6" fill="#90dcd6"/><path d="M11 30h9m6 0h10m-21-7h17"/>'
};
document.querySelector('#senales-ibera').insertAdjacentHTML('beforeend',
  Object.entries(senalesIbera).map(([nombre,dibujo]) =>
    `<symbol id="i-${nombre}" viewBox="0 0 48 48"><g stroke="#153f40" stroke-width="3.2" fill="none" stroke-linejoin="round" stroke-linecap="round">${dibujo}</g></symbol>`
  ).join(''));

/* Compañeros sobre el pastizal en los diálogos, detrás de los protagonistas.
   El grupo desaparece junto con la escena antes de habilitar los objetos. */
function orillaConAmigos(ids, lugar){
  return `<div class="vecinos ${lugar}" aria-hidden="true">${ids.map(id =>
    `<span><img src="../arte/ibera/${id}.webp" alt=""></span>`).join('')}</div>`;
}

/* Teclado y pulsador en los cuatro juegos (D-06; auditoría A del 14/12/2026: 1G-M02, 2G-M01 y 2G-M02 no se jugaban
   con teclado). Cada pieza tocable de la escena (role=button que no sea un <button>, más lo que el juego sume en
   Teclado.sel) entra en el orden de Tab; Enter o Espacio hacen lo mismo que un toque (pointerdown, pointerup y
   click, como un dedo): sirve igual para las piezas que responden al click, al pointerdown o a arrastrar y soltar.
   Si la pieza ya atiende sus teclas (y llama a preventDefault), no se repite. aria-pressed refleja lo elegido. */
const Teclado = { sel:'#escena [role="button"]:not(button)', marca:'.tarjeta, .num, .carta, .celda' };
function prepararTeclado(){
  document.querySelectorAll(Teclado.sel).forEach(el=>{
    if(!el.hasAttribute('tabindex')) el.setAttribute('tabindex','0');
    if(el.matches(Teclado.marca)){ const v=String(el.matches('.sel, .elegida')); if(el.getAttribute('aria-pressed')!==v) el.setAttribute('aria-pressed', v); }
  });
}
new MutationObserver(prepararTeclado).observe(document.documentElement, {childList:true, subtree:true, attributes:true, attributeFilter:['class']});
addEventListener('keydown', e=>{
  if(e.defaultPrevented || e.repeat || (e.key!=='Enter' && e.key!==' ' && e.key!=='Spacebar')) return;
  const el=e.target && e.target.closest && e.target.closest(Teclado.sel); if(!el || el.tagName==='BUTTON') return;
  e.preventDefault();
  const r=el.getBoundingClientRect(), o={bubbles:true, cancelable:true, isPrimary:true, pointerId:1, pointerType:'mouse', clientX:r.left+r.width/2, clientY:r.top+r.height/2};
  el.dispatchEvent(new PointerEvent('pointerdown', o));
  el.dispatchEvent(new PointerEvent('pointerup', o));
  el.click();
});
/* Foco visible para las piezas que entran por teclado (los botones ya lo tienen en cada juego). */
document.head.insertAdjacentHTML('beforeend', '<style id="foco-teclado">:where(#escena [role="button"][tabindex="0"]):focus{outline:none}:where(#escena [role="button"][tabindex="0"]):focus-visible{outline:5px solid #246e78;outline-offset:5px;border-radius:14px;box-shadow:0 0 0 9px #fffaf0cc}</style>');
