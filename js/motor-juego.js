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
  const soltar=()=>{ if(Voz.audio===a){ a.onended=a.onerror=a.ontimeupdate=a.onplaying=null; } };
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
