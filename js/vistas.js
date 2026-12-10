'use strict';
/* ======================================================================
   Vistas de las tres zonas
   ======================================================================
   Descubrir (chicos) usa el sistema de Kapi tal cual. Proyectar (docentes)
   y Acompañar (familias) usan la misma base con un acento propio y un
   registro más sobrio. Los números entre paréntesis (P…, D…) remiten al
   documento de arquitectura. */

/* ============ helpers de vista ============ */
const chipArea = (a,g) => `<span class="chip area ${a}"><i aria-hidden="true"></i>${AREAS[a]}${g?` · ${ordinal(g)} grado`:''}</span>`;
const chipDato = (icono, texto) => `<span class="chip dato">${ico(icono)}${texto}</span>`;
const modsOfGrade = g => Object.values(MODS).filter(m=>m.grade===g);
const CUR = { g:null };
const SELLO_DEMO = `<span class="sello-demo">${ico('lapiz')}Contenido de demostración</span>`;
const qs = o => { const p=Object.entries(o).filter(([k,v])=>v).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&'); return p?'?'+p:''; };
const li = arr => `<ul>${arr.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const crumbs = list => `<nav class="crumbs" aria-label="Estás en">${list.map((c,i)=>(c[1]?`<a href="${c[1]}">${c[0]}</a>`:`<span aria-current="page">${c[0]}</span>`)+(i<list.length-1?'<span aria-hidden="true">›</span>':'')).join('')}</nav>`;
const SALTO = `<a class="salto" href="#main" data-act="saltar">Saltar al contenido</a>`;

/* Pie institucional con el escudo y nombre oficial de la provincia. */
const pie = () => `<footer class="pie no-print">
  <div class="pie-in"><div class="pie-inst"><img class="pie-gob" src="arte/marca/corrientes-horizontal.webp" alt="Gobierno de Corrientes" width="1990" height="726"><span class="pie-logo">Ministerio de Educación</span><span class="pie-logo">Subsecretaría de Contenidos Audiovisuales</span></div></div></footer>`;

/* ---------- Bienvenida: el paisaje de los Esteros a pantalla completa ---------- */
function vIntro(){
  const animar = !SIN_MOVIMIENTO && VIDEO_SIN_FONDO && window.matchMedia('(min-width: 900px)').matches;
  const amigos = BIENVENIDA_AMIGOS;
  const figura = (id, i) => {
    if(id==='guacamayo') return `<img class="tataendy-vuelo" src="arte/bienvenida/tataendy-vuelo-v2.webp" alt="" width="1536" height="1024" draggable="false">`;
    const poster = `arte/bienvenida/${id}.webp`;
    if(!animar) return `<img src="${poster}" alt="" draggable="false">`;
    // Fase C (auditoría M1): el video (≈ 3 MB entre todos) se pide recién si el chico se queda en la bienvenida;
    // mientras tanto se ve la imagen quieta del mismo personaje (poster).
    return `<video data-src="arte/bienvenida/loops-web/${id}.webm" poster="${poster}" data-loop-offset="${(i*.83).toFixed(2)}" preload="none" loop muted playsinline aria-hidden="true"></video>`;
  };
  return `<section class="intro intro-ibera">${SALTO}
   <picture class="bienvenida-paisaje" aria-hidden="true"><source media="(min-aspect-ratio: 21/10)" type="image/avif" srcset="arte/bienvenida/estero-panoramico-v2.avif"><source media="(min-aspect-ratio: 21/10)" srcset="arte/bienvenida/estero-panoramico-v2.webp"><source media="(max-aspect-ratio: 4/5)" type="image/avif" srcset="arte/bienvenida/estero-vertical-v3.avif"><source media="(max-aspect-ratio: 4/5)" srcset="arte/bienvenida/estero-vertical-v3.webp"><source type="image/avif" srcset="arte/bienvenida/estero-horizontal-v2.avif"><img src="arte/bienvenida/estero-horizontal-v2.webp" alt="" fetchpriority="high" width="1672" height="941"></picture>
   <header class="intro-inst"><picture class="intro-gob"><source media="(max-width: 700px)" srcset="arte/marca/corrientes-vertical.webp"><img src="arte/marca/corrientes-horizontal.webp" alt="Gobierno de Corrientes" width="1990" height="726"></picture>${controlesVoz()}</header>
   <main class="intro-c" id="main" tabindex="-1">
     <div class="bienvenida-cabecera">
       <h1 class="intro-marca">
         <span class="intro-logo"><img class="intro-wm" src="arte/marca/educaplay-negro.png" alt="Educaplay" width="770" height="197"></span>
         <span class="intro-prim"><img class="intro-primaria" src="arte/marca/primaria.webp" alt="Primaria" width="748" height="316"></span>
       </h1>
       <p class="sr">Un lugar para explorar, aprender y descubrir junto a los animales del Iberá.</p>
       <div class="bienvenida-entrada"><a class="intro-go" href="#/inicio"><span class="intro-go-ico" aria-hidden="true"><svg viewBox="0 0 28 32"><path d="M5 3Q3 2 3 5v22q0 3 3 1l19-11q2-1 0-3Z"/></svg></span><span>Comenzar</span><svg class="intro-go-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg></a></div>
     </div>
     <div class="bienvenida-amigos" role="group" aria-label="Conocé a los compañeros del Iberá">
       ${amigos.map(([id,nombre,quien],i)=>`<figure class="bienvenida-amigo amigo-${id}"><div class="bienvenida-figura" aria-hidden="true">${figura(id,i)}</div><figcaption>${nombre}</figcaption><button class="amigo-toque" data-act="presentar" data-quien="${id}" aria-label="Escuchar a ${nombre}, ${quien}"></button></figure>`).join('')}
     </div>
   </main></section>`;
}

/* Los personajes de la portada se presentan al tocarlos: dicen su nombre
   y el rótulo escrito se resalta mientras habla (devolución del 18/11). */
const BIENVENIDA_AMIGOS = [
  ['arandu','Arandu','el yaguareté'],['tortuga','Yvy','la tortuga'],['garza','Yrupe','la garza'],
  ['kapi','Kapi','el carpincho'],['yarara','Mbyja','la yarará'],['caraya','Yvytu','la mona carayá'],
  ['yabiru','Ñasaindy','la jabirú'],['guacamayo','Tatarendy','la guacamaya roja']
];
const presentacionAmigo = nombre => 'Soy '+nombre+'. ¡Vamos a explorar juntos!';
function presentarAmigo(id){
  const a=BIENVENIDA_AMIGOS.find(x=>x[0]===id); if(!a) return;
  document.querySelectorAll('.bienvenida-amigo.presenta').forEach(f=>f.classList.remove('presenta'));
  const fig=document.querySelector('.amigo-'+id); if(!fig) return;
  void fig.offsetWidth; fig.classList.add('presenta');
  clearTimeout(presentarAmigo.reloj);
  presentarAmigo.reloj=setTimeout(()=>fig.classList.remove('presenta'),3200);
  speak(presentacionAmigo(a[1]),{personaje:id,manual:true});
}

/* Cada compañero comienza en un momento distinto de su loop cerrado. */
function iniciarBienvenida(){
  const intro=document.querySelector('.intro-ibera'); if(!intro) return;
  // Fase C: los loops arrancan a los 2,5 s si todavía estamos en la bienvenida y con la pestaña a la vista
  clearTimeout(iniciarBienvenida.reloj);
  iniciarBienvenida.reloj=setTimeout(()=>{ if(!intro.isConnected || document.hidden) return; animarBienvenida(intro); }, 2500);
}
function animarBienvenida(intro){
  intro.querySelectorAll('video[data-loop-offset]').forEach(video=>{
    if(video.dataset.src && !video.getAttribute('src')){ video.src=video.dataset.src; video.preload='auto'; video.play().catch(()=>{}); }

    const iniciar=()=>{
      if(Number.isFinite(video.duration) && video.duration>0){
        video.currentTime=Number(video.dataset.loopOffset)%video.duration;
      }
    };
    if(video.readyState>=1) iniciar();
    else video.addEventListener('loadedmetadata',iniciar,{once:true});
  });
}

/* ---------- Selección de entrada: Descubrir al centro (P40, devolución 18/11) ---------- */
function vInicio(){
  return `<div class="inicio">${SALTO}<main class="home" id="main" tabindex="-1">
   <div class="home-cabeza"><a class="home-marca" href="#/" aria-label="Educaplay Primaria, volver a la bienvenida">${marca()}</a>
   <h1>¿Cómo querés entrar hoy?</h1>${panelVoz()}</div>
   <div class="doors">
    <a class="door proyectar" href="#/proyectar"><span class="door-foto" aria-hidden="true" style="background-image:url(arte/aula.webp);background-image:image-set(url(arte/aula.avif) type('image/avif'),url(arte/aula.webp) type('image/webp'))"></span>
      <span class="door-w">${ico('docente')}Para docentes</span><h2 class="door-t">Proyectar</h2>
      <p class="door-d">Mediaciones y recursos para enseñar a partir de cada experiencia.</p><span class="btn btn-zona door-go">Entrar ${ico('flecha')}</span></a>
    <a class="door descubrir" href="#/descubrir">
      <span class="door-w">${ico('ninos')}Para niñas y niños</span><h2 class="door-t">Descubrir</h2>
      <p class="door-d">Entrá a los mundos de aprendizaje.</p>
      <span class="descubrir-grupo" aria-hidden="true"><picture><source type="image/avif" srcset="arte/descubrir-grupo.avif"><img src="arte/descubrir-grupo.webp" alt="" width="1122" height="1402" draggable="false"></picture></span>
      <span class="btn btn-accion btn-big door-go">Entrar ${ico('flecha')}</span></a>
    <a class="door acompanar" href="#/acompanar"><span class="door-foto" aria-hidden="true" style="background-image:url(arte/galeria.webp);background-image:image-set(url(arte/galeria.avif) type('image/avif'),url(arte/galeria.webp) type('image/webp'))"></span>
      <span class="door-w">${ico('cerca')}Para familias y otros adultos</span><h2 class="door-t">Acompañar</h2>
      <p class="door-d">Recursos para acompañar el aprendizaje.</p><span class="btn btn-zona door-go">Entrar ${ico('flecha')}</span></a>
   </div></main>${pie()}</div>`;
}

/* ---------- Página interna para el equipo (no figura en la navegación) ---------- */
const TOURS = [
  {t:'Recorrido niño · 1.º grado, módulo 1',steps:[['Bienvenida','#/'],['Selección de entrada','#/inicio'],['Elegí tu grado','#/descubrir'],['Kapi y el camino a casa: el mapa','#/descubrir/1'],['Módulo 1: Tesoros en el Iberá (juego de los docentes)','#/descubrir/1/mddi/1g-01'],['Actividad 3 directa','#/descubrir/1/mddi/1g-01?act=3'],['Versión anterior de EducaPlay, para comparar','#/descubrir/1/mddi/1g-01?version=educaplay'],['2.º grado: Kapi y el mensaje del viento','#/descubrir/2']]},
  {t:'Recorrido niño · 1.º grado, módulo 2',steps:[['Bienvenida','#/'],['Selección de entrada','#/inicio'],['Elegí tu grado','#/descubrir'],['Kapi y el camino a casa: el mapa','#/descubrir/1'],['Módulo 2: Una pista, una aventura','#/descubrir/1/mddi/1g-02'],['Actividad 3 directa','#/descubrir/1/mddi/1g-02?act=3']]},
  {t:'Recorrido niño · 2.º grado, módulo 1',steps:[['Bienvenida','#/'],['Selección de entrada','#/inicio'],['Elegí tu grado','#/descubrir'],['Kapi y el mensaje del viento: el mapa','#/descubrir/2'],['Módulo 1: ¡Cuidado con el tronco que respira!','#/descubrir/2/mddi/2g-01'],['Actividad 2 directa','#/descubrir/2/mddi/2g-01?act=2']]},
  {t:'Recorrido niño · 2.º grado, módulo 2',steps:[['Bienvenida','#/'],['Selección de entrada','#/inicio'],['Elegí tu grado','#/descubrir'],['2.º grado: las aventuras','#/descubrir/2'],['Módulo 2: Misión en las alturas (juego de los docentes)','#/descubrir/2/mddi/2g-02'],['Actividad 1 directa: Sumas que dan 10','#/descubrir/2/mddi/2g-02?act=1'],['Actividad 3 directa: Distintos caminos','#/descubrir/2/mddi/2g-02?act=3'],['Actividad 5 directa: La copa del ibapoy','#/descubrir/2/mddi/2g-02?act=5']]},
  {t:'Recorrido docente · 1.º grado, módulo 1',steps:[['Proyectar','#/proyectar'],['Guías docentes','#/proyectar/guias'],['1.º grado · Matemática','#/proyectar/guias?g=1&a=mat'],['Guía docente: Tesoros en el Iberá','#/proyectar/guias/1g-01?g=1&a=mat'],['Guía: Inicio','#/proyectar/guias/1g-01?g=1&a=mat&tab=inicio'],['Guía: las 5 actividades','#/proyectar/guias/1g-01?g=1&a=mat&tab=actividades'],['Guía: Materiales para imprimir','#/proyectar/guias/1g-01?g=1&a=mat&tab=materiales'],['Probar la actividad 3','#/proyectar/actividad/1g-01/3?g=1&a=mat'],['Sin pantallas','#/proyectar/sin-pantallas?g=1&a=mat'],['Aprendizajes en acción','#/proyectar/aprendizajes'],['Aprendizajes por módulo','#/proyectar/aprendizajes?ver=modulo'],['Verbo: contar','#/proyectar/aprendizajes/contar'],['Buscador: conteo','#/proyectar/buscar?q=conteo&g=1&a=mat'],['Qué pasa si…','#/proyectar/que-pasa-si']]},
  {t:'Recorrido docente · 1.º grado, módulo 2',steps:[['Proyectar','#/proyectar'],['Guías docentes','#/proyectar/guias'],['1.º grado · Lengua','#/proyectar/guias?g=1&a=len'],['Guía docente: Una pista, una aventura','#/proyectar/guias/1g-02?g=1&a=len'],['Guía: Inicio','#/proyectar/guias/1g-02?g=1&a=len&tab=inicio'],['Guía: las 5 actividades','#/proyectar/guias/1g-02?g=1&a=len&tab=actividades'],['Guía: Materiales para imprimir','#/proyectar/guias/1g-02?g=1&a=len&tab=materiales'],['Probar la actividad 3','#/proyectar/actividad/1g-02/3?g=1&a=len'],['Sin pantallas','#/proyectar/sin-pantallas?g=1&a=len'],['Aprendizajes en acción','#/proyectar/aprendizajes'],['Aprendizajes por módulo','#/proyectar/aprendizajes?ver=modulo'],['Verbo: describir','#/proyectar/aprendizajes/describir'],['Buscador: descripción','#/proyectar/buscar?q=descripción&g=1&a=len'],['Qué pasa si…','#/proyectar/que-pasa-si']]},
  {t:'Recorrido docente · 2.º grado, módulo 1',steps:[['Proyectar','#/proyectar'],['Guías docentes','#/proyectar/guias'],['2.º grado · Lengua','#/proyectar/guias?g=2&a=len'],['Guía docente: ¡Cuidado con el tronco que respira!','#/proyectar/guias/2g-01?g=2&a=len'],['Guía: Inicio','#/proyectar/guias/2g-01?g=2&a=len&tab=inicio'],['Guía: las 5 actividades','#/proyectar/guias/2g-01?g=2&a=len&tab=actividades'],['Guía: actividad desconectada','#/proyectar/guias/2g-01?g=2&a=len&tab=desconectada'],['Guía: Materiales para imprimir','#/proyectar/guias/2g-01?g=2&a=len&tab=materiales'],['Probar la actividad 4','#/proyectar/actividad/2g-01/4?g=2&a=len'],['Sin pantallas','#/proyectar/sin-pantallas?g=2&a=len'],['Aprendizajes en acción','#/proyectar/aprendizajes'],['Aprendizajes por módulo','#/proyectar/aprendizajes?ver=modulo'],['Verbo: escuchar','#/proyectar/aprendizajes/escuchar'],['Buscador: anécdota','#/proyectar/buscar?q=anécdota&g=2&a=len'],['Qué pasa si…','#/proyectar/que-pasa-si']]},
  {t:'Recorrido docente · 2.º grado, módulo 2',steps:[['Proyectar','#/proyectar'],['Guías docentes','#/proyectar/guias'],['2.º grado · Matemática','#/proyectar/guias?g=2&a=mat'],['Guía docente: Misión en las alturas','#/proyectar/guias/2g-02?g=2&a=mat'],['Guía: Inicio','#/proyectar/guias/2g-02?g=2&a=mat&tab=inicio'],['Guía: las 5 actividades','#/proyectar/guias/2g-02?g=2&a=mat&tab=actividades'],['Guía: Desarrollo','#/proyectar/guias/2g-02?g=2&a=mat&tab=desarrollo'],['Guía: Sin pantalla','#/proyectar/guias/2g-02?g=2&a=mat&tab=desconectada'],['Guía: Cierre y cuaderno','#/proyectar/guias/2g-02?g=2&a=mat&tab=cierre'],['Guía: Materiales para imprimir','#/proyectar/guias/2g-02?g=2&a=mat&tab=materiales'],['Tableros e higos para imprimir','materiales/tableros-mision-en-las-alturas.html'],['Probar la actividad 4','#/proyectar/actividad/2g-02/4?g=2&a=mat'],['Sin pantallas','#/proyectar/sin-pantallas?g=2&a=mat'],['Aprendizajes por módulo','#/proyectar/aprendizajes?ver=modulo'],['Verbo: relacionar','#/proyectar/aprendizajes/relacionar'],['Verbo: construir','#/proyectar/aprendizajes/construir'],['Buscador: dobles','#/proyectar/buscar?q=dobles&g=2&a=mat']]},
  {t:'Recorrido adulto · 1.º grado, módulo 1',steps:[['Acompañar','#/acompanar'],['Conocer Educaplay Primaria','#/acompanar/conocer'],['Estar cerca','#/acompanar/estar-cerca'],['Estar cerca: Tesoros en el Iberá','#/acompanar/mddi/1g-01'],['Aprendizajes en acción','#/acompanar/aprendizajes'],['Verbo: comparar','#/acompanar/aprendizajes/comparar'],['Habitar lo digital','#/acompanar/habitar'],['Preguntas que nos hacemos','#/acompanar/preguntas/resolver']]},
  {t:'Recorrido adulto · 1.º grado, módulo 2',steps:[['Acompañar','#/acompanar'],['Conocer Educaplay Primaria','#/acompanar/conocer'],['Estar cerca','#/acompanar/estar-cerca'],['Estar cerca: Una pista, una aventura','#/acompanar/mddi/1g-02'],['Aprendizajes en acción','#/acompanar/aprendizajes'],['Verbo: comparar','#/acompanar/aprendizajes/comparar'],['Habitar lo digital','#/acompanar/habitar'],['Preguntas que nos hacemos','#/acompanar/preguntas/resolver']]},
  {t:'Recorrido adulto · 2.º grado, módulo 1',steps:[['Acompañar','#/acompanar'],['Conocer Educaplay Primaria','#/acompanar/conocer'],['Estar cerca','#/acompanar/estar-cerca'],['Estar cerca: ¡Cuidado con el tronco que respira!','#/acompanar/mddi/2g-01'],['Aprendizajes en acción','#/acompanar/aprendizajes'],['Verbo: producir','#/acompanar/aprendizajes/producir'],['Habitar lo digital','#/acompanar/habitar'],['Preguntas que nos hacemos','#/acompanar/preguntas/resolver']]},
  {t:'Recorrido adulto · 2.º grado, módulo 2',steps:[['Acompañar','#/acompanar'],['Estar cerca','#/acompanar/estar-cerca'],['Estar cerca: Misión en las alturas','#/acompanar/mddi/2g-02'],['Aprendizajes en acción','#/acompanar/aprendizajes'],['Verbo: comparar','#/acompanar/aprendizajes/comparar'],['Verbo: construir','#/acompanar/aprendizajes/construir']]}
];
function vEquipo(){
  return `<main class="home" id="main" tabindex="-1"><a class="home-marca" href="#/inicio">${marca()}</a>
   <h1>Para el equipo</h1><p class="lead">Página interna: no figura en la navegación del sitio. Cada paso lleva directo a esa pantalla.</p>
   <div class="tours">${TOURS.filter(t=>!t.steps.some(s=>(s[1].match(/\dg-\d\d/g)||[]).some(id=>['1g-02','2g-01','2g-02'].includes(id) && !moduloAbierto(id)))).map(t=>`<div class="tour"><h2>${t.t}</h2><ol>${t.steps.map(s=>`<li><a href="${s[1]}">${s[0]}</a></li>`).join('')}</ol></div>`).join('')}</div>
   <div class="fila" style="margin-top:24px"><button class="btn" data-act="reiniciar">${ico('otro')}Reiniciar el avance guardado</button></div></main>`;
}

/* ---------- Barra de Descubrir ----------
   Todo lo que toca un chico mide 64 px o más.
   D-03: una sola fila y un solo botón de voz: tocarlo repite lo que dijo la pantalla (si estaba
   apagada, la prende); mantenerlo apretado la silencia o la vuelve a prender. No hay «Detener voz»:
   la voz se corta sola al cambiar de pantalla. */
const botonVozNino = () => `<button class="kb-btn kb-voz ${state.voz?'on':''}" data-act="vozNino" aria-pressed="${state.voz}" aria-label="${state.voz?'Repetir voz (mantené apretado para silenciar)':'Activar voz'}">${boton('voz')}<span>Voz</span></button>`;
function kbar(title, back, backLabel, conH1=false){
  const t = conH1 ? 'h1' : 'div';   // F-05/D-03: en el mapa el título de la barra es el h1 (una sola vez en pantalla)
  return `<header class="kbar"><a class="kb-btn" href="${back}">${boton('volver')}<span>${backLabel}</span></a>
   <${t} class="grow kb-title"><span>${title}</span></${t}>
   ${state.me?`<button class="kb-btn kb-yo" data-act="cambiarme" aria-label="Cambiar mi dibujo">${companeroVivo(state.me,'reposo')}</button>`:''}
   ${botonVozNino()}</header>`;
}
/* Si la aventura se abrió desde una guía docente, la barra vuelve a ella. */
const volverAventuras = () => state.volverA || '#/descubrir/1';
const volverAventurasTexto = () => state.volverA ? 'Volver a la guía docente' : 'Volver al mapa';
const botonVoz = () => `<button class="kb-btn kb-voz ${state.voz?'on':''}" data-act="voz" aria-pressed="${state.voz}" aria-label="${state.voz?'Silenciar voz':'Activar voz'}">${boton('voz')}<span>Voz</span></button>`;

const controlesVoz = () => `<div class="voz-controles" role="group" aria-label="Controles de voz">${botonVoz()}<button class="voz-accion" data-act="repetirVoz">Repetir voz</button><button class="voz-accion" data-act="detenerVoz">Detener voz</button></div>`;
const panelVoz = () => `<section class="guia-voz" aria-label="Guía por voz">${controlesVoz()}<p id="voz-texto"></p></section>`;

/* ---------- Elegir dibujo: sin cuentas y sin escribir ---------- */
function vElegir(){
  return `${kbar('Descubrir','#/inicio','Inicio')}<main class="pick elegir" id="main" tabindex="-1">
   <div class="titulo-oir"><h1>¿Quién sos hoy?</h1></div>
   <p class="sub">Tocá un dibujo para elegir a tu compañero.</p>
   <div class="comp-grid">${COMPANEROS.map(([k,n,q])=>`<button class="comp" data-act="elegirme" data-me="${k}" aria-label="${n}, ${q}">${companeroVivo(k,'reposo','al-foco')}<span>${n}</span><small>${q}</small></button>`).join('')}</div></main>`;
}

/* ---------- Elegí tu mundo ---------- */
function vExplorar(){
  if(!state.me) return vElegir();
  /* E-02: la tarjeta «En proceso» no baja la foto del mapa (sólo color y niebla).
     cambios 2/12: sólo 1.º se abre; 2.º se ve, dice «En proceso» y no entra (como la referencia de los docentes) */
  const listos = GRADES.filter(g=>WORLDS[g].ready), faltan = GRADES.filter(g=>!WORLDS[g].ready);
  const card = g => {
    const w=WORLDS[g];
    const art = (g===1||w.avatar==='kapi') ? kapiPose('senala') : `<img class="kapi-pose" src="arte/cuerpo/${w.avatar}.webp" alt="" draggable="false">`;
    if(!gradoAbierto(g)) return `<button type="button" class="gcard g${g} en-proceso" data-act="gradoEnProceso" aria-label="${ordinal(g)} grado: en proceso" aria-controls="aviso-grado"><span class="gart" aria-hidden="true">${art}</span><span class="gnum">${ordinal(g)}</span><span class="gname">${esc(w.name)}</span><span class="gsub">Aventuras de ${ordinal(g)} grado</span><span class="gir gir-proceso">${ico('niebla')}En proceso</span></button>`;
    return `<a class="gcard g${g}" href="#/descubrir/${g}" style="--mapa:${mapaURL(w)};--mapa-set:${mapaSet(w)}"><span class="gfoto" aria-hidden="true"></span><span class="gart" aria-hidden="true">${art}</span><span class="gnum">${ordinal(g)}</span><span class="gname">${esc(w.name)}</span><span class="gsub">Aventuras de ${ordinal(g)} grado</span><span class="btn btn-accion btn-big gir">Entrar ${ico('flecha')}</span></a>`;
  };
  return `${kbar('Descubrir','#/inicio','Inicio')}<main class="pick" id="main" tabindex="-1">
   <div class="titulo-oir"><h1>Elegí tu grado</h1></div>
   <p class="sub">Cada grado tiene cinco aventuras en el Iberá.</p>
   <div class="gradegrid">${listos.map(card).join('')}</div>
   <div class="vacio en-proceso-aviso" id="aviso-grado" role="status" hidden></div>
   <div class="pronto-fila" aria-label="Mundos que se están preparando"><span class="pronto-t">${ico('niebla')}En proceso</span>${faltan.map(g=>`<span class="pronto">${ordinal(g)}</span>`).join('')}</div></main>`;
}

function vSoonWorld(g){
  return `${kbar(ordinal(g)+' grado','#/descubrir','Mundos')}<main class="pick" id="main" tabindex="-1">
   <div class="vacio grande">${ico('niebla')}<h1 data-titulo="${ordinal(g)} grado (en proceso)">En proceso</h1><p>${WORLDS[g]&&WORLDS[g].ready?esc(WORLDS[g].name)+': este mundo está en proceso. ':''}Pronto va a tener su mapa, sus personajes y sus aventuras.</p>
   <a class="btn btn-accion btn-big" href="#/descubrir">Elegir otro mundo</a></div></main>`;
}

/* ---------- Mapa del mundo ----------
   Todos los lugares se pueden tocar desde el inicio. La niebla se despeja
   al terminar cada aventura: es recompensa, no candado (P6, P38). */
const isUnlocked = () => true;
/* Cada lugar del mapa se juega como módulo de los docentes, piloto de MDDI o módulo del sitio. */
const nodoClave = n => n.mddi ? 'mddi-'+n.mddi : n.mod;
function nodoInfo(n){
  if(n.soon) return {title:n.title||n.zone, blurb:n.blurb||'', icon:n.icon, href:null};   // 9/12: lugar de un módulo cerrado
  if(n.mddi){
    const x=mddiModule(n.mddi), d=docentesDe(n.mddi);
    return {title:d?d.title:x.title, blurb:d?d.blurb:((typeof MDDI_FRASE_NINO!=='undefined'&&MDDI_FRASE_NINO[n.mddi])||x.title), icon:d?d.icon:n.icon, href:`#/descubrir/${x.grade}/mddi/${n.mddi}`};
  }
  if(n.mod && MODS[n.mod]){ const m=MODS[n.mod]; return {title:m.title, blurb:m.blurb, icon:m.icon, href:`#/descubrir/${m.grade}/modulo/${m.id}`}; }
  return {title:n.title||n.zone, blurb:n.blurb||'', icon:n.icon, href:null};
}
function currentNode(w){
  return w.nodes.find(n=>!n.soon && !state.done[nodoClave(n)]) || w.nodes.filter(n=>!n.soon).slice(-1)[0];
}
function nodeStatus(w,n){
  if(n.soon) return 'pronto';
  if(nodoClave(n) && state.done[nodoClave(n)]) return 'hecho';
  return currentNode(w)===n ? 'actual' : 'niebla';
}
function mapView(w){
  const cur=currentNode(w);
  /* el guía se para a la izquierda del lugar, salvo que esté pegado al borde */
  const tx=cur.x>180?cur.x-108:cur.x+70, ty=cur.y+58;
  const prev=state.avatar[w.id]||{x:tx,y:ty};
  return {
    status:n=>nodeStatus(w,n),
    done:id=>!!state.done[id],
    isNew:id=>!!state.done[id] && !state.seenScenery[w.id+':'+id],
    avatar:{x:tx,y:ty,fromX:prev.x,fromY:prev.y}
  };
}
const ESTADO_TXT = {actual:'Empezá por acá', hecho:'Ya lo jugaste', niebla:'Con niebla', pronto:'En proceso'};
function vWorld(g){
  const w=WORLDS[g]; if(!w.ready || !w.nodes.some(n=>!n.soon)) return vSoonWorld(g);   // 9/12: sin módulos abiertos, «En proceso»
  CUR.g=g;
  const playable=w.nodes.filter(n=>!n.soon && nodoClave(n)), done=playable.filter(n=>state.done[nodoClave(n)]).length;
  const senda = w.nodes.map(n=>{ const st=nodeStatus(w,n); return `<li><button class="paso ${st}" data-node="${n.id}"><span class="paso-ico">${glifo(n.icon)}${st==='hecho'?`<span class="paso-tilde">${ico('tilde')}</span>`:''}</span><span class="paso-txt"><b>${n.zone}</b><small>${ESTADO_TXT[st]}</small></span></button></li>`; }).join('');
  return `${kbar(w.name,'#/descubrir','Mundos',true)}<main class="mapscreen" id="main" tabindex="-1">
   <div class="mapwrap"><div class="map" id="map">${mapSVG(w,mapView(w))}<ol class="senda" aria-label="Lugares de ${w.name}">${senda}</ol></div></div>
   <div class="mapfoot">
    <p class="mission">${w.mission}</p>
    <div class="riel" role="progressbar" aria-label="Aventuras completadas" aria-valuemin="0" aria-valuemax="${playable.length}" aria-valuenow="${done}" aria-valuetext="${done} de ${playable.length}">${playable.map((n,i)=>`<i class="${i<done?'ok':''}">${ico('huella')}</i>`).join('')}</div></div></main>`;
}
function mountMap(g){
  const w=WORLDS[g], view=mapView(w);
  const av=$('#avatar');
  if(av){ requestAnimationFrame(()=>requestAnimationFrame(()=>{ av.style.transform=`translate(${view.avatar.x}px,${view.avatar.y}px)`; })); }
  state.avatar[w.id]={x:view.avatar.x,y:view.avatar.y};
  w.nodes.forEach(n=>{ const k=nodoClave(n); if(k && state.done[k]) state.seenScenery[w.id+':'+k]=true; });
}
function openPop(id){
  const w=WORLDS[CUR.g]; if(!w) return;
  const n=w.nodes.find(x=>x.id===id); if(!n) return;
  closePop();
  const st=nodeStatus(w,n), m=nodoInfo(n);
  /* Fase A · G-4: el lugar «actual» abre el juego en un solo toque (ese toque ya cuenta como «empezar»).
     La tarjeta con «Entrar» queda para los lugares ya jugados. */
  /* cambios 2/12 (2): al tocar Tesoros en el Iberá aparece y se escucha la frase del desafío; se entra con «Entrar». */
  let inner;

  if(st==='pronto'){
    inner=`<div class="pop-ico">${glifo(n.icon)}</div><h3>${n.title}</h3><p>${n.blurb} Volvé pronto: acá va a haber una nueva aventura.</p><div class="pop-btns"><button class="btn btn-big" data-act="popclose">Entendido</button></div>`;
  } else {
    inner=`${n.guia?`<div class="pop-guia" title="${PERSONAJES_1[n.guia]}">${companeroVivo(n.guia,'reposo')}</div>`:`<div class="pop-ico">${glifo(m.icon)}</div>`}<h3>${m.title}</h3><p>${m.blurb}</p>
      <div class="pop-btns"><a class="btn btn-accion btn-big" href="${m.href}">${ico('jugar')}${st==='hecho'?'Jugar otra vez':'Entrar'}</a><button class="btn-oir" data-act="say" data-personaje="${n.guia || w.avatar}" data-text="${esc(m.title+'. '+m.blurb)}" aria-label="Escuchar">${ico('parlante')}</button></div>`;
  }
  const el=document.createElement('div');
  el.className='pop'; el.id='pop'; el.dataset.node=n.id; el.setAttribute('role','dialog'); el.setAttribute('aria-label',n.title||m.title);
  el.dataset.side = n.y>270 ? 'above' : 'below';
  el.style.left = Math.max(19, Math.min(81, n.x/10))+'%'; el.style.top = (n.y/6.4)+'%';
  el.innerHTML = `<button class="pop-x" data-act="popclose" aria-label="Cerrar">${boton('cerrar')}</button>${inner}`;
  $('#map').appendChild(el);
  gestoCompanero($('.pop-guia video',el),'saluda');
  speak(st==='pronto' ? n.zone+'. '+n.blurb+' Volvé pronto.' : m.title+'. '+m.blurb+' Tocá Entrar para jugar.',{personaje:n.guia || w.avatar});
  /* la línea de texto de la voz cambia de alto al hablar: la tarjeta se vuelve a acomodar cuando cambia el espacio libre */
  ubicarPop(el, n);
  if(window.ResizeObserver){ const ro=new ResizeObserver(()=>{ if(!el.isConnected){ ro.disconnect(); return; } ubicarPop(el, n); });
    [$('.mapwrap'), $('.guia-texto'), $('.mapfoot')].forEach(x=>x&&ro.observe(x)); }
  addEventListener('scroll', function f(){ if(!el.isConnected){ removeEventListener('scroll',f); return; } ubicarPop(el, n); }, {passive:true});
  const focusEl=$('a.btn,button.btn',el); if(focusEl) focusEl.focus({preventScroll:true});
}
function closePop(){ const p=$('#pop'); if(p){ detenerVoz(); p.remove(); } }
/* 04/12: la tarjeta del lugar se acomoda dentro del área del mapa, sin tapar la barra de arriba,
   la línea de texto de la voz, el pie con la misión ni el lugar que se tocó. Prueba arriba, abajo,
   a la derecha y a la izquierda del lugar, y se queda con el primer lado donde entra entera. */
function ubicarPop(el, n){
  const map=$('#map'), wrap=map && map.closest('.mapwrap'), nodo=map && map.querySelector(`.node[data-node="${n.id}"]`);
  if(!map || !wrap || !el.isConnected) return;
  const caja=s=>{ const e=$(s); if(!e) return null; const r=e.getBoundingClientRect(); return r.width&&r.height?r:null; };
  const pie=caja('.mapfoot');
  if(getComputedStyle(el).position==='fixed'){            // senda vertical del celular: la tarjeta va abajo, sin tapar el pie
    el.style.bottom = (pie && pie.top<innerHeight ? innerHeight-pie.top+10 : 12)+'px'; return; }
  if(!nodo) return;
  const W=wrap.getBoundingClientRect(), M=map.getBoundingClientRect();
  let N=nodo.querySelector('.tecla')?.getBoundingClientRect(); if(!N || !N.width) N=nodo.getBoundingClientRect();
  const arriba=Math.max(W.top, caja('.kbar')?.bottom||0, caja('.guia-texto')?.bottom||0, 0), abajo=Math.min(W.bottom, pie?pie.top:innerHeight, innerHeight);
  const m=10, gap=14, lim={l:Math.max(W.left,0)+m, r:Math.min(W.right,innerWidth)-m, t:arriba+m, b:abajo-m};
  el.style.transform='none'; el.style.boxSizing='border-box'; el.style.maxWidth=(lim.r-lim.l)+'px';
  el.classList.remove('compacta'); el.style.maxHeight='none'; el.style.overflow='visible';
  if(el.offsetHeight>lim.b-lim.t) el.classList.add('compacta');          // poco alto: sin el dibujo y con letra un poco menor
  if(el.offsetHeight>lim.b-lim.t){ el.style.maxHeight=(lim.b-lim.t)+'px'; el.style.overflow='auto'; }
  const w=el.offsetWidth, h=el.offsetHeight, cx=(N.left+N.right)/2, cy=(N.top+N.bottom)/2;
  const lados=[[cx-w/2, N.top-gap-h],[cx-w/2, N.bottom+gap],[N.right+gap, cy-h/2],[N.left-gap-w, cy-h/2]];
  const ajustar=([x,y])=>[Math.min(Math.max(x,lim.l),lim.r-w), Math.min(Math.max(y,lim.t),lim.b-h)];
  const tapa=([x,y])=>Math.max(0,Math.min(x+w,N.right)-Math.max(x,N.left))*Math.max(0,Math.min(y+h,N.bottom)-Math.max(y,N.top));
  let mejor=null;
  for(const c of lados){ const a=ajustar(c), entra=Math.abs(a[0]-c[0])<1 && Math.abs(a[1]-c[1])<1;
    const costo=tapa(a)*10+(entra?0:1)+Math.hypot(a[0]-c[0],a[1]-c[1])/1000;
    if(!mejor || costo<mejor.costo) mejor={a,costo}; if(entra && !tapa(a)) break; }
  el.style.left=(mejor.a[0]-M.left)+'px'; el.style.top=(mejor.a[1]-M.top)+'px';
}
window.addEventListener('resize', ()=>{ const p=$('#pop'), w=WORLDS[CUR.g], id=p&&p.dataset.node, n=w&&w.nodes&&w.nodes.find(x=>x.id===id); if(p&&n) ubicarPop(p,n); });

/* =========================================================
   Barra de Proyectar y de Acompañar: misma estructura, otro acento
   ========================================================= */
function searchForm(q, filtros={}){
  const ocultos=Object.entries(filtros).filter(([k,v])=>v).map(([k,v])=>`<input type="hidden" name="${k}" value="${esc(v)}">`).join('');
  return `<form class="psearch" data-form="search" role="search">${ocultos}<label class="sr" for="sq">Buscar contenido o concepto</label><span class="psearch-ico">${ico('buscar')}</span><input id="sq" name="q" type="search" placeholder="Buscar contenido o concepto" value="${esc(q||'')}" autocomplete="off"><button class="btn btn-zona btn-sm" type="submit">Buscar</button></form>`;
}
function topnav(zone,q,filtros){
  const tabs=[['descubrir','Descubrir'],['proyectar','Proyectar'],['acompanar','Acompañar']];
  return `${SALTO}<header class="znav no-print"><a class="znav-marca" href="#/inicio" aria-label="Educaplay Primaria, ir a la selección de entrada">${marca()}</a>
   <span class="znav-zona">${zone==='proyectar'?'Para docentes':'Para familias y otros adultos'}</span>
   ${zone==='proyectar'?searchForm(q,filtros):''}
   <nav class="ztabs" aria-label="Espacios de Educaplay Primaria">${tabs.map(([k,l])=>`<a href="#/${k}" ${k===zone?'aria-current="page"':''}>${l}</a>`).join('')}</nav></header>`;
}
const membrete = titulo => `<div class="membrete solo-print"><img src="arte/marca/corrientes-horizontal.webp" alt="Gobierno de Corrientes" width="1990" height="726"><b>Ministerio de Educación</b><span>Educaplay Primaria · ${titulo}</span></div>`;

/* =========================================================
   PROYECTAR
   ========================================================= */
function vProyectarHub(){
  const cards=[
    {href:'#/proyectar/guias', ic:'guias', t:'Guías docentes', d:'Los módulos de MDDI por grado y área, con sus orientaciones didácticas y sus cinco actividades de libre acceso. Incluye las propuestas sin pantallas, los recursos para el aula y las opciones para el cuaderno.'},
    {href:'#/proyectar/aprendizajes', ic:'aprendizajes', t:'Aprendizajes en acción', d:'El Mapa de Verbos de MDDI: qué hace cada chico o chica en cada módulo, qué puede empezar a comprender y con qué contenido se relaciona.'},
    {href:'#/proyectar/que-pasa-si', ic:'quepasa', t:'Qué pasa si…', d:'Respuestas a las dudas más frecuentes sobre el uso en el aula.'}
  ];
  return `${topnav('proyectar')}<main class="pmain" id="main" tabindex="-1">
   <header class="zhero con-arte" style="--arte:url(arte/aula.webp)"><h1>Mediaciones y recursos para enseñar</h1>
   <p>Una experiencia lúdica digital adquiere nuevos sentidos cuando se recupera, se contextualiza y se pone en diálogo con las prácticas de enseñanza. Elegí por dónde empezar.</p></header>
   <div class="cards3">${cards.map(c=>`<a class="tcard con-dib" href="${c.href}">${seccion(c.ic)}<h2>${c.t}</h2><p>${c.d}</p><span class="tcard-ir">Entrar ${ico('flecha')}</span></a>`).join('')}</div>
   <p class="rescount">${modulosAbiertos().length===1?'Guía docente cargada':'Guías docentes cargadas'}: ${listaAbiertos(true)}. Los demás están en proceso.</p></main>${pie()}`;
}

/* =========================================================
   Guías docentes: todo sale de los módulos MDDI (js/mddi.js).
   Cada módulo muestra su propuesta, sus cinco actividades de libre
   acceso, las orientaciones didácticas y su parte del Mapa de Verbos.
   Los filtros (g, a) viajan en la dirección para poder volver.
   ========================================================= */
const mddiText = value => esc(value || '').replace(/\n/g,'<br>');
const mddiModule = id => MDDI_MODULES.find(m=>m.id===id);
const MDDI_PILOTOS = ['1g-01'];
/* Los módulos abiertos salen de una lista única: js/modulos-abiertos.js (MODULOS_ABIERTOS). Los demás módulos, guías y
   propuestas para casa se muestran «En proceso» y no se abren. Un grado se abre si tiene al menos un módulo abierto. */
const moduloAbierto = id => MODULOS_ABIERTOS.includes(id);
const gradoAbierto = g => MODULOS_ABIERTOS.some(id=>id.startsWith(g+'g-'));
/* en los mapas, el lugar de un módulo que no está abierto se ve «En proceso» */
Object.values(WORLDS).forEach(w=>(w.nodes||[]).forEach((n,i)=>{ if(n.mddi && !moduloAbierto(n.mddi)){ n.soon=true; n.title=n.title||'Módulo '+(i+1); n.blurb=n.blurb||'Esta aventura está en proceso.'; } }));
const modulosAbiertos = () => (typeof MDDI_MODULES!=='undefined'?MDDI_MODULES:[]).filter(m=>moduloAbierto(m.id));
/* Lo que está listo, dicho a partir de la lista única: «el módulo 1 de 1.º grado («Tesoros en el Iberá»)», etc. */
function listaAbiertos(enlaces=false){
  const ms=modulosAbiertos(), titulo=m=>{ const d=typeof docentesDe==='function'&&docentesDe(m.id); return (d&&d.title)||m.title; };
  const uno=m=>`el módulo ${m.number} de ${ordinal(m.grade)} grado (${enlaces?`<a class="enlace" href="#/proyectar/guias/${m.id}">${esc(titulo(m))}</a>`:'«'+esc(titulo(m))+'»'})`;
  const a=ms.map(uno); return a.length<2 ? a.join('') : a.slice(0,-1).join(', ')+' y '+a[a.length-1];
}
const avisoEnProceso = (que='Los demás módulos') => `<div class="vacio en-proceso-aviso"><p>${ico('niebla')} <b>En proceso.</b> ${que} todavía se están preparando. Cuando estén listos van a aparecer acá.</p></div>`;
function vEnProceso(zone, titulo, volver, volverTxt){
  return `${zone==='descubrir'?kbar(titulo, volver, volverTxt):topnav(zone)}<main class="${zone==='acompanar'?'amain':zone==='proyectar'?'pmain':'pick'}" id="main" tabindex="-1">
   <div class="vacio grande">${ico('niebla')}<h1 data-titulo="${esc(String(titulo).replace(/^(La|El) (guía|propuesta) de /,''))} (en proceso)">En proceso</h1><p>${esc(titulo)} se está preparando. Por ahora ${modulosAbiertos().length===1?'está listo':'están listos'} ${listaAbiertos()}.</p>
   <a class="btn btn-accion btn-big" href="${volver}">${volverTxt}</a></div></main>${zone==='descubrir'?'':pie()}`;
}
/* Módulos que los equipos docentes produjeron completos (juego, guía docente y
   Estar cerca). Para ellos, lo de los docentes manda sobre la ficha de MDDI:
   ver js/guia_docentes_1g01.js. */
const MODULO_DOCENTES = {'1g-01':'tesoros', '1g-02':'pistas', '2g-01':'tronco', '2g-02':'alturas'};
const docentesDe = id => (typeof MODS!=='undefined' && MODS[MODULO_DOCENTES[id]]) || null;
/* Los verbos de un módulo: los del cuadro de los docentes, si los hay; si no, los de MDDI. */
const verbosDe = m => { const d=docentesDe(m.id); return d && d.apr ? d.apr.map(a=>({verb:a.verbo.toLowerCase(), other:(a.otro||'').toLowerCase(), does:a.hace, understands:a.comprende, curricular:a.curricular.join(' · '), experience:d.activity})) : (m.verbs||[]); };
const mddiArea = m => Object.keys(AREAS).find(k=>norm(m.area).startsWith(norm(AREAS[k]))) || 'otra';
const mddiAreaNombre = k => AREAS[k] || 'Otra área';
const mddiGrupo = (m, id) => (m.didactic||[]).find(x=>x.id===id);
const mddiCampo = (m, grupo, campo) => { const g=mddiGrupo(m,grupo); const f=g && g.fields.find(x=>x[0]===campo); return f ? f[1] : ''; };
const filtrosGuia = q => ({g:q.g, a:q.a});
const guiaHref = (id, q, extra={}) => '#/proyectar/guias/'+id+qs({...filtrosGuia(q||{}), ...extra});
const volverGuias = q => '#/proyectar/guias'+qs(filtrosGuia(q||{}));
const chipMddi = m => `<span class="chip area ${mddiArea(m)}"><i aria-hidden="true"></i>${mddiText(m.area)} · ${ordinal(m.grade)} grado</span>`;
const botonVolverGuias = q => `<a class="btn btn-sm volver-guias no-print" href="${volverGuias(q)}">${ico('volver')}Volver a Guías docentes</a>`;
/* Dentro de una página: baja hasta la sección sin tocar la ruta. */
const irA = (sec, texto) => `<button class="enlace ir-a" data-act="ir" data-sec="${sec}">${texto}</button>`;

/* Guías docentes integra Sin pantallas, Recursos para el aula y Para el
   cuaderno: son pestañas de una misma sección, con los mismos filtros. */
const GUIAS_TABS=[['guias','Por grado y área'],['sin-pantallas','Sin pantallas'],['recursos','Recursos para el aula'],['cuaderno','Para el cuaderno']];
const guiasNav = (cur, q) => `<nav class="subtabs no-print" aria-label="Secciones de Guías docentes">${GUIAS_TABS.map(([k,l])=>`<a href="#/proyectar/${k}${qs(filtrosGuia(q||{}))}" ${k===cur?'aria-current="page"':''}>${l}</a>`).join('')}</nav>`;

function filtrosMddi(q, base){
  const g=+q.g||0, a=q.a||'';
  const grados=[...new Set(modulosAbiertos().map(m=>m.grade))];
  const deGrado=modulosAbiertos().filter(m=>!g||m.grade===g);
  const areas=[...new Set(deGrado.map(mddiArea))];
  const lista=deGrado.filter(m=>!a||mddiArea(m)===a);
  const seg = (items, cur, mk) => `<div class="seg">${items.map(i=>i.off?`<span title="En proceso">${i.t}</span>`:`<a href="${base}${mk(i)}" ${String(i.v)===String(cur)?'aria-current="true"':''}>${i.t}</a>`).join('')}</div>`;
  /* Sólo se ofrecen los grados y las áreas que aborda MDDI. */
  const html = `<div class="fgroup"><h3><em>1</em> Grado</h3>${seg([{v:0,t:'Todos'},...GRADES.map(x=>({v:x,t:ordinal(x),off:!grados.includes(x)}))],g,i=>qs({g:i.v||'',a:areas.includes(a)?a:''}))}<small class="ayuda">${GRADES.filter(x=>!grados.includes(x)).map(ordinal).join(', ')}: en proceso.</small></div>
    <div class="fgroup"><h3><em>2</em> Área</h3>${seg([{v:'',t:'Todas'},...areas.map(k=>({v:k,t:mddiAreaNombre(k)}))],a,i=>qs({g,a:i.v}))}<small class="ayuda">Las demás áreas: en proceso.</small></div>`;
  return {g,a,lista,html};
}

function mddiCard(m, q){
  const d=docentesDe(m.id);
  if(d) return `<article class="mc mddi-guia-card"><div class="ic" aria-hidden="true">${glifo(d.icon)}</div><div><span class="mddi-code">Módulo ${d.numero} · ${d.codigo}</span><h3>${esc(d.title)}</h3><p>${esc(d.blurb)}</p>
    <div class="meta">${chipArea(d.area,d.grade)}${chipDato('huella',d.stations.length+' actividades')}${chipDato('reloj',d.duration)}</div></div>
    <div class="acts"><a class="btn btn-sm btn-zona" href="${guiaHref(m.id,q)}">${ico('ficha')}Guía docente</a><a class="enlace" href="${visorHref(m.id,0,q)}">Probar el módulo</a></div></article>`;
  return `<article class="mc mddi-guia-card"><div class="ic mddi-code" aria-hidden="true">${mddiText(m.code)}</div><div><h3>${mddiText(m.title)}</h3>
    <div class="meta">${chipMddi(m)}${chipDato('huella',m.activities.length+' actividades')}${docentesDe(m.id)?chipDato('jugar','Módulo de los docentes'):MDDI_PILOTOS.includes(m.id)?chipDato('jugar','Piloto jugable'):''}</div>
    <p class="mddi-summary"><b>Eje:</b> ${mddiText(m.axis)}</p>
    <ol class="mddi-mini">${m.activities.map(a=>`<li>${mddiText(a.title)}</li>`).join('')}</ol></div>
    <div class="acts"><a class="btn btn-sm btn-zona" href="${guiaHref(m.id,q)}">${ico('ficha')}Ver guía y actividades</a>${docentesDe(m.id)?`<a class="enlace" href="${visorHref(m.id,0,q)}">Probar el módulo</a>`:''}</div></article>`;
}

function vGuias(q){
  const f=filtrosMddi(q,'#/proyectar/guias');
  const trail=[['Proyectar','#/proyectar'],['Guías docentes',f.g||f.a?'#/proyectar/guias':null]];
  if(f.g) trail.push([ordinal(f.g)+' grado', f.a?'#/proyectar/guias'+qs({g:f.g}):null]);
  if(f.a) trail.push([mddiAreaNombre(f.a),null]);
  const titulo = [f.g?ordinal(f.g)+' grado':'', f.a?mddiAreaNombre(f.a):''].filter(Boolean).join(' · ');
  return `${topnav('proyectar','',filtrosGuia(q))}<main class="pmain" id="main" tabindex="-1">${crumbs(trail)}<h1 class="ph1 con-dib">${seccion('guias')}${f.g||(f.lista.length&&f.lista.every(m=>m.grade===f.lista[0].grade))?'Contenidos y módulos de '+ordinal(f.g||f.lista[0].grade)+' grado':'Guías docentes'}</h1>
    <p class="bajada">Los módulos diseñados en MDDI, con sus orientaciones didácticas y sus cinco actividades. Cada docente elige libremente la que le sirva para su clase.</p>${guiasNav('guias',q)}
    <div class="pgrid"><aside class="filters" aria-label="Filtros"><p class="ayuda">Elegí grado y área, o escribí un concepto en el buscador de la barra superior.</p>${f.html}</aside>
    <section aria-live="polite"><h2 class="h2">${titulo?`Módulos de ${titulo}`:'Todos los módulos'}</h2><p class="rescount">${f.lista.length} ${f.lista.length===1?'módulo':'módulos'}</p>
    <div class="mcards">${f.lista.length?f.lista.map(m=>mddiCard(m,q)).join(''):''}${avisoEnProceso('Los demás módulos y sus guías')}</div></section></div></main>${pie()}`;
}

/* Dos campos de MDDI con el mismo texto se muestran una sola vez (G1). */
const mismoTexto = (a, b) => !!a && !!b && norm(a).replace(/[^a-z0-9]/g,'')===norm(b).replace(/[^a-z0-9]/g,'');
function dlCampos(fields){ return `<dl class="dl">${fields.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${mddiText(v)}</dd>`).join('')}</dl>`; }
const ORIENTACIONES = ['inicio','desarrollo','desconectada','cierre','cuaderno','materiales','referencias'];

function vGuiaMddi(id, q){
  const m=mddiModule(id); if(!m) return null;
  const docentes=docentesDe(id); if(docentes) return vGuiaDocentes(m, docentes, q||{});
  const piloto=MDDI_PILOTOS.includes(m.id);
  const desde=encodeURIComponent(guiaHref(m.id,q,{sec:'g-actividades'}));
  const ficha=mddiGrupo(m,'ficha'), objetivos=mddiGrupo(m,'objetivos');
  const orient=ORIENTACIONES.map(k=>mddiGrupo(m,k)).filter(Boolean);
  const indice=[['g-propuesta','Propuesta'],['g-actividades','Las cinco actividades'],['g-orientaciones','Orientaciones didácticas'],['g-verbos','Aprendizajes en acción'],['g-familias','Para las familias']];
  return `${topnav('proyectar','',filtrosGuia(q))}<main class="pmain ficha" id="main" tabindex="-1">${membrete('Guía docente')}${crumbs([['Proyectar','#/proyectar'],['Guías docentes',volverGuias(q)],[m.title,null]])}
   <div class="sheethead"><div class="grow"><span class="chip dato">${mddiText(m.code)} · v${mddiText(m.version)}</span><h1 class="ph1">${mddiText(m.title)}</h1><div class="meta">${chipMddi(m)}${chipDato('huella',m.activities.length+' actividades')}</div></div>
    <div class="sheet-acts no-print">${botonVolverGuias(q)}<button class="btn btn-zona" data-act="print">${ico('descargar')}Guía en PDF</button></div></div>
   <p class="mddi-aviso"><b>En diseño docente.</b> Contenido tomado de MDDI para consulta y revisión.</p>
   <nav class="indice no-print" aria-label="En esta guía">${indice.map(([s,t])=>irA(s,t)).join('')}</nav>
   <section class="panel mddi-copy" id="g-propuesta"><h2>Propuesta pedagógica</h2><dl class="dl"><dt>Eje curricular</dt><dd>${mddiText(m.axis)}</dd><dt>Contenido</dt><dd>${mddiText(m.content)}</dd>
    ${ficha?ficha.fields.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${mddiText(v)}</dd>`).join(''):''}</dl>
    <h3>Propósito</h3><p>${mddiText(m.purpose)}</p><h3>Aprendizaje esperado</h3><p>${mddiText(m.expected)}</p>
    ${m.curricular&&!mismoTexto(m.curricular,mddiCampo(m,'ficha','Referencias curriculares'))?`<h3>Relación curricular</h3><p>${mddiText(m.curricular)}</p>`:''}
    ${objetivos&&!mismoTexto(objetivos.fields[0][1],m.expected)?`<h3>Objetivos de aprendizaje</h3><p>${mddiText(objetivos.fields[0][1])}</p>`:''}</section>
   <section class="panel" id="g-actividades"><h2>Las cinco actividades</h2>
    <p class="ayuda">De libre acceso: elegí la que te resulte útil para tu clase. ${piloto?'Cada una se abre directamente en Descubrir.':'El juego de este módulo está en preparación; la secuencia ya se puede consultar.'}</p>
    <ol class="mddi-steps">${m.activities.map((a,i)=>`<li><div><span class="mddi-moment">Actividad ${i+1} · ${mddiText(m.moments[i]?m.moments[i].name:'')}</span><h3>${mddiText(a.title)}</h3><p>${mddiText(a.objective)}</p>${a.instruction?`<p class="mddi-consigna"><b>Consigna en pantalla:</b> ${mddiText(a.instruction)}</p>`:''}${a.instructionExtra?`<details class="res-det"><summary>Otros textos de la actividad</summary><p>${mddiText(a.instructionExtra)}</p></details>`:''}
      ${m.moments[i]&&m.moments[i].description?`<details class="res-det"><summary>Situación de este momento</summary><p>${mddiText(m.moments[i].description)}</p></details>`:''}
      <div class="fila no-print">${piloto?`<a class="btn btn-sm btn-zona" href="#/descubrir/${m.grade}/mddi/${m.id}?act=${i+1}&desde=${desde}">${ico('jugar')}Abrir la actividad ${i+1}</a>`:`<span class="chip dato">${ico('reloj')}Juego en preparación</span>`}</div></div></li>`).join('')}</ol></section>
   <section class="panel" id="g-orientaciones"><h2>Orientaciones didácticas</h2>
    ${orient.length?orient.map((g,i)=>`<details class="orient" id="g-${g.id}" ${i===0?'open':''}><summary>${esc(g.title)}</summary>${dlCampos(g.fields)}</details>`).join('')
      :`<p class="pendiente">Las orientaciones de las actividades inicial, de desarrollo y de cierre todavía no están cargadas en MDDI para este módulo.</p>`}</section>
   <section class="panel" id="g-verbos"><h2>Aprendizajes en acción</h2><p>Los verbos de este módulo según el Mapa de Verbos de MDDI. Tocá uno para ver en qué otros módulos aparece.</p>
    ${m.verbs&&m.verbs[0]&&m.verbs[0].experience?`<p class="ayuda"><b>Actividad o experiencia:</b> ${mddiText(m.verbs[0].experience)}</p>`:''}
    <div class="stlist">${(m.verbs||[]).map(v=>`<div class="verbo-ficha"><div class="fila">${v.verb?verboLink('proyectar',v.verb):'<span class="chip dato">Verbo sin cargar en MDDI</span>'}${v.proposal?'<span class="chip dato">propuesta nueva</span>':''}${v.other?`<span class="chip dato">otro verbo considerado: ${esc(v.other)}</span>`:''}</div>
      <dl class="dl"><dt>¿Qué hace el niño o la niña?</dt><dd>${mddiText(v.does)}</dd><dt>¿Qué puede empezar a comprender, construir o hacer?</dt><dd>${mddiText(v.understands)}</dd><dt>Referencia curricular</dt><dd>${mddiText(v.curricular)}</dd></dl></div>`).join('')||'<p class="pendiente">Sin verbos cargados en MDDI.</p>'}</div></section>
   <section class="panel" id="g-familias"><div class="linkcard puente"><span class="linkcard-ico">${ico('cerca')}</span><div><b>Estar cerca: ${mddiText(m.family.title||m.title)}</b><p>${mddiText(m.family.idea)}</p></div><a class="btn" href="#/acompanar/mddi/${m.id}">Abrir en Acompañar</a></div></section>
   <div class="fila no-print">${botonVolverGuias(q)}</div></main>${pie()}`;
}

/* Las pestañas reúnen, módulo por módulo, una parte de las orientaciones. */
function listaMddi(cur, titulo, bajada, grupo, campos, q){
  const f=filtrosMddi(q,'#/proyectar/'+cur);
  return `${topnav('proyectar','',filtrosGuia(q))}<main class="pmain" id="main" tabindex="-1">${crumbs([['Proyectar','#/proyectar'],['Guías docentes',volverGuias(q)],[titulo,null]])}
   <h1 class="ph1 con-dib">${seccion(cur==='sin-pantallas'?'sinpantallas':'guias')}Guías docentes</h1><p class="bajada">${bajada}</p>${guiasNav(cur,q)}
   <div class="pgrid"><aside class="filters" aria-label="Filtros">${f.html}</aside><section aria-live="polite"><div class="mcards">${f.lista.map(m=>{
     const dd=docentesDe(m.id), res=dd?resumenDocentes(dd,grupo):null;
     const g=mddiGrupo(m,grupo), datos=res?res.campos:g?g.fields.filter(x=>campos.includes(x[0])):[];
     return `<article class="mc"><div class="ic mddi-code" aria-hidden="true">${mddiText(m.code)}</div><div><h3>${mddiText(m.title)}</h3><div class="meta">${chipMddi(m)}</div>
       ${datos.length?dlCampos(datos):'<p class="pendiente">Todavía no está cargado en MDDI.</p>'}</div>
       <div class="acts"><a class="btn btn-sm btn-zona" href="${guiaHref(m.id,q,res?{tab:res.tab}:{sec:'g-'+grupo})}">Ver en la guía</a></div></article>`; }).join('')}${avisoEnProceso()}</div></section></div></main>${pie()}`;
}
const vSinPantallasList = q => listaMddi('sin-pantallas','Sin pantallas','La actividad desconectada de cada módulo: lo digital no es el final de la experiencia.','desconectada',['Tipo de actividad','Consigna de trabajo'],q||{});
const vRecursosAula = q => listaMddi('recursos','Recursos para el aula','Materiales y preparación previa de cada módulo, según MDDI.','materiales',['Recursos digitales','Recursos analógicos'],q||{});
const vCuadernoList = q => listaMddi('cuaderno','Para el cuaderno','Qué queda registrado en el cuaderno de clase a partir de cada módulo.','cuaderno',['Consigna de qué queda registrado','Formato de registro'],q||{});

/* ---------- Buscador: recorre los módulos MDDI completos ---------- */
function mddiTextoBusqueda(m){
  const d=docentesDe(m.id);
  if(d) return {
    fuerte: norm([m.title,m.area,m.axis,m.content,d.title,d.codigo,d.kw,d.cont.join(' '),d.activity,d.eje,...d.stations.map(s=>s.title+' '+s.pantalla),...verbosDe(m).map(v=>v.verb+' '+v.other)].join(' ')),
    todo: norm(JSON.stringify(d.guia)+' '+JSON.stringify(d.apr)+' '+d.stations.map(s=>s.aim+' '+s.queHace+' '+s.consigna).join(' '))
  };
  return {
    fuerte: norm([m.title,m.area,m.axis,m.content,...m.activities.map(a=>a.title),...(m.verbs||[]).map(v=>v.verb)].join(' ')),
    todo: norm([m.purpose,m.expected,m.curricular,...m.activities.flatMap(a=>[a.objective,a.instruction]),...(m.didactic||[]).flatMap(g=>g.fields.map(f=>f[1])),...(m.verbs||[]).flatMap(v=>[v.does,v.understands,v.curricular])].join(' '))
  };
}
function search(qq){
  const toks=norm(qq).split(/\s+/).filter(t=>t.length>=3); if(!toks.length) return [];
  return modulosAbiertos().map(m=>{
    const t=mddiTextoBusqueda(m); let s=0;
    toks.forEach(k=>{ if(t.fuerte.includes(k)) s+=3; else if(t.todo.includes(k)) s+=1; });
    if(t.fuerte.includes(norm(qq).trim())) s+=6;
    return {m,s};
  }).filter(x=>x.s>0).sort((a,b)=>b.s-a.s).filter((x,i,arr)=>x.s>=arr[0].s*0.3).map(x=>x.m);
}
const SUGERENCIAS = ['conteo','descripción','suma','medir longitudes','adivinanzas','letras'];
function vSearch(q){
  const qq=q.q||''; const res=search(qq);
  const sugerencias = lista => `<div class="seg">${lista.map(t=>`<a href="#/proyectar/buscar${qs({q:t,...filtrosGuia(q)})}">${t}</a>`).join('')}</div>`;
  const body = !qq.trim() ? `<div class="vacio"><p>Escribí un concepto o contenido, por ejemplo “conteo” o “rima”, y presioná Buscar.</p>${sugerencias(SUGERENCIAS)}</div>`
   : !res.length ? `<div class="vacio"><h2>No encontramos resultados para “${esc(qq)}”</h2><p>Probá con una palabra más general o con alguna de estas búsquedas:</p>${sugerencias(SUGERENCIAS)}</div>`
   : res.map(m=>mddiCard(m,q)).join('');
  return `${topnav('proyectar',qq,filtrosGuia(q))}<main class="pmain" id="main" tabindex="-1">${crumbs([['Proyectar','#/proyectar'],['Guías docentes',volverGuias(q)],['Búsqueda',null]])}
   <div class="sheethead"><h1 class="ph1 grow">${qq.trim()?`Resultados para “${esc(qq)}”`:'Buscador por contenido o concepto'}</h1>${botonVolverGuias(q)}</div>
   <p class="rescount">${qq.trim()?`${res.length} ${res.length===1?'módulo':'módulos'}`:''}</p><div class="mcards results">${body}</div></main>${pie()}`;
}

/* ---------- Qué pasa si… (D4): FAQ docente, con respuestas de demostración ---------- */
const QUE_PASA = [
  ['…no hay conexión en el aula?','Un módulo que ya se abrió se puede terminar sin internet. Conviene abrirlo antes de la clase. Mientras tanto, la actividad desconectada de cada guía permite trabajar el mismo contenido con materiales concretos.'],
  ['…hay pocos dispositivos?','Las actividades admiten el trabajo en parejas o en pequeños grupos alrededor de una misma pantalla. Las orientaciones didácticas de cada guía sugieren cómo organizar los grupos.'],
  ['…alguien termina mucho antes que el resto?','Puede volver a jugar la aventura. Cada guía propone una actividad de cierre y opciones para el cuaderno.'],
  ['…alguien no llega a terminar?','No hace falta terminar en una sola clase. El avance queda guardado en el dispositivo y se puede retomar desde la lista de aventuras.'],
  ['…todavía no leen por su cuenta?','Todas las consignas se pueden escuchar: el botón de voz lee en voz alta cada pantalla y se puede activar o apagar en cualquier momento.'],
  ['…quiero que la familia participe?','Cada módulo tiene una idea breve para hacer en casa. Está al final de cada guía docente y en Estar cerca, dentro de Acompañar.']
];
function vQuePasaSi(){
  return `${topnav('proyectar')}<main class="pmain" id="main" tabindex="-1">${crumbs([['Proyectar','#/proyectar'],['Qué pasa si…',null]])}
   <h1 class="ph1 con-dib">${seccion('quepasa')}Qué pasa si…</h1><p class="bajada">Dudas frecuentes sobre el uso en el aula. ${SELLO_DEMO}</p>
   <div class="faq">${QUE_PASA.map(([q,a])=>`<details><summary>¿Qué pasa si ${q.slice(1)}</summary><p>${a}</p></details>`).join('')}</div></main>${pie()}`;
}

/* =========================================================
   Aprendizajes en acción: el Mapa de Verbos de MDDI (sección 13 de
   cada módulo). Sólo se muestran los verbos que trae MDDI; si los datos
   no llegan, la sección avisa que el mapa está en carga.
   ========================================================= */
const verboLink = (zone, v) => `<a class="chip verbo" href="#/${zone}/aprendizajes/${encodeURIComponent(norm(v))}">${esc(v)}</a>`;
const MDDI_VERBOS = (()=>{
  const mapa=new Map();
  modulosAbiertos().forEach(m=>verbosDe(m).forEach(v=>{
    if(!v.verb) return;
    const k=norm(v.verb); if(!mapa.has(k)) mapa.set(k,{verb:v.verb,items:[]});
    mapa.get(k).items.push({...v,m});
  }));
  return [...mapa.values()].sort((a,b)=>a.verb.localeCompare(b.verb,'es'));
})();
function vVerbos(zone, verbo, q={}){
  const doc = zone==='proyectar';
  const base = [[doc?'Proyectar':'Acompañar','#/'+zone],['Aprendizajes en acción', verbo?`#/${zone}/aprendizajes`:null]];
  const main = doc ? 'pmain' : 'amain';
  const volver = `<p class="no-print"><a class="btn btn-sm" href="#/${zone}/aprendizajes">${ico('volver')}Volver al Mapa de Verbos</a></p>`;
  if(verbo){
    const v = MDDI_VERBOS.find(x=>norm(x.verb)===norm(verbo));
    if(!v) return `${topnav(zone)}<main class="${main}" id="main" tabindex="-1">${crumbs([...base,[esc(verbo),null]])}<div class="vacio"><h1>Este verbo no figura en el Mapa de Verbos de MDDI</h1></div>${volver}</main>${pie()}`;
    return `${topnav(zone)}<main class="${main}" id="main" tabindex="-1">${crumbs([...base,[esc(v.verb),null]])}
     <header class="zhero verbo-hero"><span class="chip dato">Mapa de Verbos de MDDI</span><h1>${esc(v.verb)}</h1>
      <p>${v.items.length} ${v.items.length===1?'módulo lo pone':'módulos lo ponen'} en juego.</p></header>${volver}
     <div class="mcards">${v.items.map(a=>`<article class="mc verbo-mod"><div class="ic mddi-code" aria-hidden="true">${mddiText(a.m.code)}</div><div><h2>${mddiText(a.m.title)}</h2><div class="meta">${chipMddi(a.m)}</div>
       <dl class="dl"><dt>¿Qué hace el niño o la niña?</dt><dd>${mddiText(a.does)}</dd><dt>¿Qué puede empezar a comprender, construir o hacer?</dt><dd>${mddiText(a.understands)}</dd>${doc?`<dt>Referencia curricular</dt><dd>${mddiText(a.curricular)}</dd>${a.other?`<dt>Otro verbo considerado</dt><dd>${esc(a.other)}</dd>`:''}`:''}</dl>
       <div class="fila"><span class="ayuda">Otros verbos de este módulo:</span>${verbosDe(a.m).filter(x=>x.verb && norm(x.verb)!==norm(v.verb)).map(x=>verboLink(zone,x.verb)).join('')||'<span class="ayuda">ninguno cargado.</span>'}</div></div>
       <div class="acts">${doc?`<a class="btn btn-sm btn-zona" href="${guiaHref(a.m.id,{},docentesDe(a.m.id)?{tab:'ficha'}:{sec:'g-verbos'})}">${ico('ficha')}Ver la guía</a>`:`<a class="btn btn-sm btn-zona" href="#/acompanar/mddi/${a.m.id}">Idea para estar cerca</a>`}</div></article>`).join('')}</div>
     ${volver}</main>${pie()}`;
  }
  /* Índice: buscador y dos vistas, por verbo y por módulo (prototipo de los docentes, 27/11). */
  const ver = q.ver==='modulo' ? 'modulo' : 'verbo', filtro = q.q||'';
  const fichaVerbo = a => `<dl class="dl"><dt>¿Qué hace el niño o la niña?</dt><dd>${mddiText(a.does)}</dd><dt>¿Qué puede empezar a comprender, construir o hacer?</dt><dd>${mddiText(a.understands)}</dd>${doc?`<dt>Referencia curricular</dt><dd>${mddiText(a.curricular)}</dd>`:''}</dl>`;
  const irModulo = m => doc ? `<a class="btn btn-sm btn-zona" href="${guiaHref(m.id,{},docentesDe(m.id)?{tab:'ficha'}:{sec:'g-verbos'})}">${ico('ficha')}Ver la guía</a>` : `<a class="btn btn-sm btn-zona" href="#/acompanar/mddi/${m.id}">Idea para estar cerca</a>`;
  const areas=[...new Set(modulosAbiertos().map(mddiArea))];
  const familia = k => { const lista=MDDI_VERBOS.map(v=>({v,n:v.items.filter(a=>mddiArea(a.m)===k).length})).filter(x=>x.n);
    return `<section class="fam area-${k}"><h2>${mddiAreaNombre(k)}</h2><div class="fila">${lista.map(({v,n})=>`<a class="chip verbo" data-texto="${esc(v.items.map(a=>textoVerbo(a,doc)).join(' '))}" href="#/${zone}/aprendizajes/${encodeURIComponent(norm(v.verb))}">${esc(v.verb)}<b>${n}</b></a>`).join('')}</div></section>`; };
  const porVerbo = `<p class="ayuda">Tocá un verbo para ver los módulos que lo ponen en juego. El número indica cuántos módulos de esa área lo usan.</p>
   <div class="verbos">${areas.map(familia).join('')}</div>
   <h2 class="h2">Cada verbo en sus módulos</h2>
   <div class="mcards">${MDDI_VERBOS.map(v=>`<article class="mc verbo-res" data-texto="${esc(v.items.map(a=>textoVerbo(a,doc)).join(' '))}"><div class="ic">${verboLink(zone,v.verb)}</div><div>
     ${v.items.map(a=>`<h3>${mddiText(a.m.title)} <small class="ayuda">· ${mddiText(a.m.code)} · ${ordinal(a.m.grade)} grado · ${mddiText(a.m.area)}</small></h3>${fichaVerbo(a)}`).join('')}</div>
     <div class="acts">${v.items.map(a=>irModulo(a.m)).join('')}</div></article>`).join('')}${avisoEnProceso('Los verbos de los demás módulos')}</div>`;
  const porModulo = `<div class="mcards">${modulosAbiertos().map(m=>{ const vs=verbosDe(m).filter(x=>x.verb); return `<article class="panel modulo-verbos" data-texto="${esc(vs.map(a=>textoVerbo({...a,m},doc)).join(' ')||norm(m.title))}">
     <div class="sheethead"><div class="grow"><span class="mddi-code">${mddiText(m.code)}</span><h2>${mddiText(m.title)}</h2><div class="meta">${chipMddi(m)}</div></div>${irModulo(m)}</div>
     ${vs[0]&&vs[0].experience?`<p><b>Actividad o experiencia:</b> ${mddiText(vs[0].experience)}</p>`:''}
     <div class="stlist">${vs.map(a=>`<div class="verbo-ficha"><div class="fila">${verboLink(zone,a.verb)}${a.other?`<span class="chip dato">Otro verbo considerado: ${esc(a.other)}</span>`:''}</div>${fichaVerbo(a)}</div>`).join('')||'<p class="pendiente">Sin verbos cargados en MDDI.</p>'}</div></article>`; }).join('')}${avisoEnProceso('Los verbos de los demás módulos')}</div>`;
  return `${topnav(zone)}<main class="${main}" id="main" tabindex="-1">${crumbs(base)}
   <header class="zhero">${seccion('aprendizajes','zhero-dib')}<h1>Aprendizajes en acción</h1><p>${doc?'El verbo es una etiqueta breve y reutilizable; la explicación la contextualiza en cada módulo. Son los verbos que cargaron en MDDI los equipos docentes.':'Mientras juegan, exploran, conversan o resuelven, chicos y chicas ponen en acción conocimientos, habilidades y maneras de pensar.'}</p></header>
   ${MDDI_VERBOS.length?`<form class="vbuscar" data-form="verbos" role="search"><label for="vq">Buscar por verbo, contenido o módulo</label><div class="psearch"><span class="psearch-ico">${ico('buscar')}</span><input id="vq" name="q" type="search" value="${esc(filtro)}" placeholder="Por ejemplo: contar, describir, dobles" autocomplete="off" data-filtro="verbos" data-zona="${zone}" data-ver="${ver}"></div></form>
   <nav class="subtabs" aria-label="Cómo ver los aprendizajes"><a href="#/${zone}/aprendizajes${qs({q:filtro})}" ${ver==='verbo'?'aria-current="page"':''}>Por verbo</a><a href="#/${zone}/aprendizajes${qs({ver:'modulo',q:filtro})}" ${ver==='modulo'?'aria-current="page"':''}>Por módulo</a></nav>
   <p class="ayuda vbuscar-res" id="vres" aria-live="polite"></p>
   ${ver==='modulo'?porModulo:porVerbo}`
   :`<div class="vacio"><h2>El Mapa de Verbos de MDDI está en carga</h2><p>Cuando los módulos traigan su mapa de verbos, van a aparecer acá.</p></div>`}</main>${pie()}`;
}
/* texto donde busca el filtro: verbo, otro verbo, explicación, módulo y contenidos */
const textoVerbo = (a, doc) => norm([a.verb, a.other, a.does, a.understands, a.m.title, a.m.code, a.m.area, ordinal(a.m.grade)+' grado', a.m.content, doc?a.curricular:''].join(' '));
/* filtra en el lugar lo que se ve en Aprendizajes en acción */
function filtrarVerbos(input){
  const toks=norm(input.value).split(/\s+/).filter(Boolean);
  const cabe = el => toks.every(t=>(el.dataset.texto||'').includes(t));
  let n=0;
  $$('#main .verbo-res, #main .modulo-verbos').forEach(el=>{ const si=cabe(el); el.hidden=!si; if(si) n++; });
  $$('#main .fam .chip.verbo').forEach(el=>el.classList.toggle('apagado', toks.length>0 && !cabe(el)));
  const r=$('#vres'); if(r) r.textContent = toks.length ? (n ? `${n} ${n===1?'resultado':'resultados'} para «${input.value.trim()}».` : `No hay módulos con «${input.value.trim()}». Probá con otro verbo o con una palabra más general.`) : '';
  try{ const ver=input.dataset.ver==='modulo'?{ver:'modulo'}:{}; history.replaceState(null,'',`#/${input.dataset.zona}/aprendizajes${qs({...ver,q:input.value.trim()})}`); }catch(e){}
}

/* =========================================================
   ACOMPAÑAR
   ========================================================= */
const ahero = (icono, titulo, bajada, arte) => `<header class="zhero ${arte?'con-arte':''}" ${arte?`style="--arte:url(${arte})"`:''}>${icono?seccion(icono,'zhero-dib'):''}<h1>${titulo}</h1><p>${bajada}</p></header>`;
function vAcomp(){
  const cards=[
    {href:'#/acompanar/conocer', ic:'conocer', t:'Conocer Educaplay Primaria', d:'Qué es esta propuesta y qué mundos, personajes e historias forman parte de ella.'},
    {href:'#/acompanar/estar-cerca', ic:'cerca', t:'Estar cerca', d:'Ideas breves para hacer en casa, ligadas a cada módulo.'},
    {href:'#/acompanar/aprendizajes', ic:'aprendizajes', t:'Aprendizajes en acción', d:'Qué aprendizajes se ponen en juego mientras juegan, exploran, conversan o resuelven.'},
    {href:'#/acompanar/habitar', ic:'habitar', t:'Habitar lo digital', d:'Autonomía, bienestar y momentos compartidos: claves para tomar pequeñas decisiones con confianza.'},
    {href:'#/acompanar/preguntas', ic:'preguntas', t:'Preguntas que nos hacemos', d:'Respuestas rápidas organizadas para entender, resolver, guiar o seguir.'}
  ];
  return `${topnav('acompanar')}<main class="amain" id="main" tabindex="-1">
   ${ahero('', 'Acompañar', 'Para quienes participan de las experiencias de niñas y niños desde distintos roles y contextos.', 'arte/galeria.webp')}
   <div class="cards3">${cards.map(c=>`<a class="tcard con-dib" href="${c.href}">${seccion(c.ic)}<h2>${c.t}</h2><p>${c.d}</p><span class="tcard-ir">Entrar ${ico('flecha')}</span></a>`).join('')}</div>
   <section class="panel suave"><h2 class="h2">Lo que van a encontrar</h2>
   <ul><li>Propuestas cortas, opcionales y sin materiales especiales.</li><li>Conversación, observación y juego, no tareas escolares.</li><li>Posibles en distintos hogares y sin necesidad de internet.</li><li>Todo conectado con lo que el niño hizo en Descubrir.</li></ul></section></main>${pie()}`;
}
function vConocer(){
  return `${topnav('acompanar')}<main class="amain" id="main" tabindex="-1">${crumbs([['Acompañar','#/acompanar'],['Conocer Educaplay Primaria',null]])}
   ${ahero('conocer','Conocer Educaplay Primaria','Interesarse, escuchar y aventurarse con los niños y las niñas.')}
   <div class="video-hueco" role="img" aria-label="Lugar reservado para el video de presentación">${ico('video')}<b>Video de presentación</b><span>A incorporar</span></div>
   <article class="res-body">${CONOCER.parrafos.map(p=>`<p>${p}</p>`).join('')}</article>
   <h2 class="h2" id="mundos">Conocer los mundos</h2><p class="bajada">${CONOCER.mundosBajada}</p>
   <div class="cards3">${GRADES.map(g=>{ const w=WORLDS[g]; return w.ready && gradoAbierto(g)
      ? `<a class="tcard mundo" href="#/descubrir/${g}"><span class="tcard-foto" aria-hidden="true" style="background-image:url(arte/mapa-${w.id}.webp);background-image:${mapaSet(w)}"></span><h3>${w.name}</h3><p>${w.place} · ${ordinal(g)} grado</p><span class="chip dato">${ico('video')}Video a incorporar</span></a>`
      : `<div class="tcard soon"><span class="tcard-ico">${ico('niebla')}</span><h3>${w.ready?esc(w.name):'Universo del '+ordinal(g)+' grado'}</h3><p>${ordinal(g)} grado · En proceso.</p></div>`; }).join('')}</div>
   <div class="fila"><a class="btn btn-zona" href="#/acompanar/estar-cerca">Ver ideas para estar cerca ${ico('flecha')}</a></div></main>${pie()}`;
}
/* Estar cerca: sólo las propuestas de los módulos MDDI (sección 12). */
function vEstarCerca(){
  return `${topnav('acompanar')}<main class="amain" id="main" tabindex="-1">${crumbs([['Acompañar','#/acompanar'],['Estar cerca',null]])}
   ${ahero('cerca','Estar cerca','Acompañar también es estar cerca de lo que descubren, preguntan y disfrutan. Pequeños momentos compartidos pueden abrir nuevas oportunidades para aprender.')}
   <p class="bajada">Una idea breve para hacer en casa por cada módulo. Por ahora ${modulosAbiertos().length===1?'está lista la':'están listas las'} ${listaAbiertos().replace(/(^|, | y )el módulo/g,'$1del módulo')}; las demás están en proceso.</p>
   <div class="cards3">${modulosAbiertos().map(m=>{ const d=docentesDe(m.id), idea=d?d.card.idea:mddiText((m.family.idea||'').split('\n')[0]), tiempo=d?d.card.tiempo:mddiText(m.family.time||'');
     return `<a class="tcard ${state.done['mddi-'+m.id]?'jugado':''}" href="#/acompanar/mddi/${m.id}"><span class="mddi-code">${mddiText(m.code)} · ${ordinal(m.grade)} grado</span><h3>${mddiText(m.family.title||m.title)}</h3><p>${idea}</p><span class="fila">${tiempo?chipDato('reloj',tiempo):''}${state.done['mddi-'+m.id]?`<span class="chip jugado">${ico('tilde')}Ya lo jugó</span>`:''}</span><span class="tcard-ir">Ver la propuesta ${ico('flecha')}</span></a>`; }).join('')}<div class="tcard soon"><span class="tcard-ico">${ico('niebla')}</span><h3>Los demás módulos</h3><p>En proceso. Cuando estén listas, sus ideas para casa van a aparecer acá.</p></div></div></main>${pie()}`;
}
function vMddiFamily(id){
  const m=mddiModule(id); if(!m) return null; const f=m.family;
  const docentes=docentesDe(id); if(docentes) return vTarjetaDocentes(m, docentes);
  const otros=modulosAbiertos().filter(x=>x.grade===m.grade && x.id!==m.id);
  return `${topnav('acompanar')}<main class="amain" id="main" tabindex="-1">${membrete('Estar cerca · idea para hacer en casa')}${crumbs([['Acompañar','#/acompanar'],['Estar cerca','#/acompanar/estar-cerca'],[mddiText(f.title||m.title),null]])}
   <header class="zhero"><span class="chip dato">${mddiText(m.code)} · ${ordinal(m.grade)} grado</span><h1>${mddiText(f.title||m.title)}</h1><p>${mddiText(f.idea)}</p></header>
   <p class="mddi-aviso"><b>Idea preparada por los docentes del módulo.</b> Puede revisarse antes de su publicación.</p>
   <article class="panel mddi-copy"><h2>Una idea para hacer en casa</h2><p class="consigna">${mddiText(f.instruction)}</p><dl class="dl"><dt>Tiempo aproximado</dt><dd>${mddiText(f.time)}</dd><dt>Con quién</dt><dd>${mddiText(f.with)}</dd><dt>Materiales</dt><dd>${mddiText(f.materials)}</dd></dl><h3>Preguntas para conversar</h3><ul>${f.questions.filter(Boolean).map(q=>`<li>${mddiText(q)}</li>`).join('')}</ul><h3>Para quien acompaña</h3><p>${mddiText(f.guidance)}</p>
   ${f.seguir?`<h3>Si quieren seguir</h3><p>${mddiText(f.seguir)}</p>`:''}${f.llevar?`<h3>Para llevar a la escuela</h3><p>${mddiText(f.llevar)}</p>`:''}
   ${f.pocoTiempo||f.sinObjetos?`<h3>Otras formas</h3><dl class="dl">${f.pocoTiempo?`<dt>Si hay poco tiempo</dt><dd>${mddiText(f.pocoTiempo)}</dd>`:''}${f.sinObjetos?`<dt>Si no hay objetos</dt><dd>${mddiText(f.sinObjetos)}</dd>`:''}</dl>`:''}
   <p class="aviso">${mddiText(f.fixed||'Esta propuesta es opcional y no se evalúa. Si no pueden hacerla, no pasa nada: el niño puede seguir jugando y aprendiendo igual.')}</p></article>
   <details class="panel orient" open><summary>Cómo se relaciona con lo que hace en la escuela</summary><dl class="dl">
    ${f.retoma?`<dt>¿Qué del módulo retoma?</dt><dd>${mddiText(f.retoma)}</dd>`:''}${f.cotidiana?`<dt>¿Con qué de la vida cotidiana o la comunidad se conecta?</dt><dd>${mddiText(f.cotidiana)}</dd>`:''}
    ${f.hace?`<dt>¿Qué hace el niño o la niña?</dt><dd>${mddiText(f.hace)}</dd>`:''}${f.verbo?`<dt>Verbo del Mapa de Verbos</dt><dd>${MDDI_VERBOS.some(v=>norm(v.verb)===norm(f.verbo))?verboLink('acompanar',f.verbo):esc(f.verbo)}</dd>`:''}
    ${f.escuela?`<dt>¿Cómo aparece esto después en la escuela?</dt><dd>${mddiText(f.escuela)}</dd>`:''}</dl></details>
   <div class="fila no-print"><a class="btn" href="#/acompanar/estar-cerca">${ico('volver')}Volver a Estar cerca</a><button class="btn" data-act="say" data-text="${esc(f.instruction)}">${ico('parlante')}Escuchar</button><button class="btn" data-act="print">${ico('imprimir')}Imprimir</button></div>
   ${otros.length?`<h2 class="h2 no-print">Otras ideas de ${ordinal(m.grade)} grado</h2><div class="cards3 no-print">${otros.map(x=>`<a class="tcard" href="#/acompanar/mddi/${x.id}"><span class="mddi-code">${mddiText(x.code)}</span><h3>${mddiText(x.family.title||x.title)}</h3>${x.family.time?`<span class="fila">${chipDato('reloj',mddiText(x.family.time))}</span>`:''}</a>`).join('')}</div>`:''}</main>${pie()}`;
}
/* ---------- Habitar lo digital ----------
   Un solo foco por pantalla. Arriba, un solo selector: el tema con su personaje.
   Debajo, «Para jugar ahora» (lo que ya está listo, una sola forma de llegar a cada cosa).
   Al elegir una propuesta, la pantalla queda solo para ella. Lo que está en proceso no se muestra. */
const habKapi = k => HABITAR[k].personaje==='kapi';
const habImg = (k,pose='saluda') => habKapi(k) ? `arte/kapi/${pose}.webp` : `arte/habitar/${HABITAR[k].personaje}.webp`;
const habVozId = k => habKapi(k) ? 'kapi' : 'h'+HABITAR[k].personaje;
const habPj = (k, cls='', id='', pose) => `<figure class="hab-pj ${habKapi(k)?'es-kapi':''} ${cls}" data-hablapj="${habVozId(k)}" ${id?`id="${id}"`:''}><img src="${habImg(k,pose)}" alt="" draggable="false"></figure>`;
const HABUI = {sub:'autonomia', item:null};
const habEscDe=(g,t)=>t&&t.ids?g.escenas.filter(e=>t.ids.includes(e.id)):g.escenas;
/* Lo que se puede jugar hoy en un tema: las situaciones (para pensar entre adultos) y los juegos (para hacer juntos). */
function habItems(sub){
  const g=HABITAR[sub], out=[];
  g.temas.forEach(t=>{ if(t.esc) habEscDe(g,t).forEach(e=>out.push({tipo:'esc',capa:'a',id:e.id,t:e.title})); });
  g.temas.forEach(t=>{ if(t.juego) out.push({tipo:'juego',capa:'j',juego:t.juego,t:t.t,tema:t}); });
  return out;
}
/* Lo que dice el personaje al elegir su tema */
const habSaludo = k => habItems(k).length ? `${HABITAR[k].title}. ${HABITAR[k].sub} Elegí una situación o un juego.` : `${HABITAR[k].title}. ${HABITAR[k].sub} Estas propuestas se están preparando. ¡Volvé pronto!`;
function habTabs(){
  return `<div class="hab-tabs" role="tablist" aria-label="Elegir tema">${Object.entries(HABITAR).map(([s,g])=>`<button type="button" class="hab-tab ${g.personaje}" role="tab" data-act="habSub" data-s="${s}" aria-selected="${s===HABUI.sub}"><span class="hab-tab-pj"><img src="${habImg(s)}" alt="" draggable="false"></span><span class="hab-tab-t"><b>${g.title}</b><small>${g.sub}</small></span></button>`).join('')}</div>`;
}
function habPropuestas(){
  const k=HABUI.sub, items=habItems(k);
  if(!items.length) return `<div class="hab-escenario hab-pronto">${habPj(k,'grande','hab-pj')}<div class="hab-globo"><p>${habSaludo(k)}</p><button type="button" class="btn btn-sm" data-act="say" data-personaje="${habVozId(k)}" data-text="${esc(habSaludo(k))}">${ico('parlante')}Escuchar</button></div></div>`;
  const boton=(o,i)=>`<button type="button" class="btn hab-item ${o.capa}" data-act="habItem" data-i="${i}"><i aria-hidden="true">${ico(o.tipo==='juego'?'jugar':'chat')}</i><span>${o.t}</span></button>`;
  const grupo=(capa,titulo,ic)=>{ const l=items.map((o,i)=>[o,i]).filter(([o])=>o.capa===capa); return l.length?`<h3 class="hab-grupo ${capa}">${ico(ic)}${titulo}</h3><div class="hab-items">${l.map(([o,i])=>boton(o,i)).join('')}</div>`:''; };
  return `<section class="hab-jugar" aria-labelledby="hab-jugar-t"><h2 class="h2" id="hab-jugar-t">Para jugar ahora</h2>
    ${grupo('a','Para pensar entre adultos','chat')}${grupo('j','Para hacer juntos','personas')}</section>`;
}
function habSegundo(){
  const l=HABITAR[HABUI.sub].temas.filter(t=>t.sc);
  return `<details class="hab-sc"><summary>¿Y en segundo ciclo? <small>${HAB_CICLOS.sc.g}</small></summary><p class="ayuda">Cómo crece cada tema. Los recursos se preparan más adelante.</p><dl>${l.map(t=>`<dt>${t.t}</dt><dd>${t.sc}</dd>`).join('')}</dl></details>`;
}
function habFoco(){
  const k=HABUI.sub, o=habItems(k)[HABUI.item];
  const arriba=`<div class="hab-barra no-print"><button type="button" class="btn btn-sm" data-act="habLista">${ico('volver')}Todas las propuestas</button>${botonVoz()}</div>`;
  if(o.tipo==='esc') return `${arriba}<h2 class="h2 hab-h">${o.t}</h2><section class="hab-st" id="hab-st" aria-live="polite"></section>`;
  const t=o.tema, gu=HJ_GUIA[o.juego];
  return `${arriba}<h2 class="h2 hab-h">${t.t}</h2><p class="hab-consigna1">${gu.hace}</p>
   <details class="hab-adulto"><summary>Guía para la persona adulta</summary><p>${t.d}</p><p>${gu.adulto}</p></details>
   <section class="hab-juego-st hj" id="hab-juego" aria-live="polite"></section>`;
}
function habRoot(){
  if(HABUI.item!==null && habItems(HABUI.sub)[HABUI.item]) return habFoco();
  HABUI.item=null;
  return `${ahero('habitar','Habitar lo digital','Una pantalla en la mesa, un rato de juego, una pausa a tiempo: las experiencias digitales se van construyendo con pequeñas decisiones de todos los días. Acá ofrecemos algunas claves para tomarlas con confianza.')}
   <div class="hab-arriba">${habTabs()}<div class="hab-voz no-print">${botonVoz()}</div></div>
   ${habPropuestas()}${habSegundo()}<p class="consigna hab-frase">${HABITAR_FRASE}</p>`;
}
function vHabitar(topic){
  if(topic && HABITAR[topic]) HABUI.sub=topic;
  HABUI.item=null;
  return `${topnav('acompanar')}<main class="amain hab" id="main" tabindex="-1">${crumbs([['Acompañar','#/acompanar'],['Habitar lo digital',null]])}
   <div id="hab-root">${habRoot()}</div></main>${pie()}`;
}
function habRefrescar(hablar=false, arriba=true){
  const r=$('#hab-root'); if(!r) return;
  r.innerHTML=habRoot(); habMontar(hablar);
  if(arriba) window.scrollTo(0,0);
}
function habMontar(hablar=false){
  const o=HABUI.item!==null && habItems(HABUI.sub)[HABUI.item];
  if(!o) return;
  if(o.tipo==='esc') habIniciar(HABUI.sub,o.id,hablar); else hjIniciar(o.juego,hablar);
}
/* Recorrido de una situación: Kapi cuenta, la persona adulta elige y prueba */
const HAB = {topic:null, id:null, paso:0, vistas:[], sel:null, hechos:-1, voz:''};
const habEsc = () => HABITAR[HAB.topic].escenas.find(e=>e.id===HAB.id);
const habPasosDe = e => ['escena','elegir',...(e.fondo?['fondo']:[]),...(e.idea?['idea']:[]),'fin'];
const HAB_POSE = {escena:'senala', elegir:'piensa', fondo:'anima', idea:'senala', fin:'celebra'};
function habIniciar(topic,id,hablar=false){ Object.assign(HAB,{topic,id,paso:0,vistas:[],sel:null,hechos:-1,voz:''}); habPintar(hablar); }
function habPintar(hablar=true){
  const st=$('#hab-st'); if(!st) return;
  const e=habEsc(), pasos=habPasosDe(e), tipo=pasos[HAB.paso], k=HAB.topic;
  let chip='', bub='', voz='', cuerpo='';
  if(tipo==='escena'){ chip='La situación'; bub=e.texto; voz=e.texto; }
  if(tipo==='elegir'){
    chip='Tu turno'; bub='¿Qué harías vos? Elegí la respuesta que más se parezca a lo que harías.'; voz=bub;
    const o=HAB.sel!==null?e.opc[HAB.sel]:null;
    cuerpo=`<div class="hab-opcs">${e.opc.map((x,n)=>`<button type="button" class="btn hab-tile ${HAB.sel===n?'sel':''}" data-act="habOpc" data-i="${n}" aria-pressed="${HAB.sel===n}"><span class="hab-letra">${'abc'[n]}</span><span>${x.q}</span></button>`).join('')}</div>
     ${o?`<div class="hab-res" aria-live="polite"><p>${o.r1}</p>${o.r2?`<details><summary>Leer más</summary><p>${o.r2}</p></details>`:''}</div>`:''}`;
  }
  if(tipo==='fondo'){ chip='Para llevarse'; bub=e.fondo; voz='Para llevarse. '+e.fondo; }
  if(tipo==='idea'){
    const i=e.idea; chip='Una idea para probar esta semana'; bub=`<b>${i.t}.</b> ${i.txt}`; voz='Una idea para probar esta semana. '+i.t+'. '+i.txt;
    if(i.pasos){
      cuerpo=`<div class="hab-escalera" role="group" aria-label="Escalera de ayudas">${i.pasos.map((p,n)=>`<div class="esc-col" style="--h:${56+n*34}px">${HAB.hechos===n?`<img class="esc-mini" src="${habImg(k,'anima')}" alt="">`:''}<button type="button" class="esc-b ${n<=HAB.hechos?'on':''}" data-act="habPaso" data-n="${n}" aria-pressed="${n<=HAB.hechos}" aria-label="Escalón ${n+1}: ${esc(p)}">${n+1}</button></div>`).join('')}</div>
       <p class="hab-paso-txt" aria-live="polite">${HAB.hechos>=0?i.pasos[HAB.hechos]:'Tocá el primer escalón.'}</p>`;
    }
  }
  if(tipo==='fin'){
    chip='¡Listo!'; bub='Pensarlo entre adultos ya es un buen primer paso. ¡Gracias por pasar!'; voz=bub;
    cuerpo=`<div class="fila"><button type="button" class="btn btn-zona" data-act="habLista">Volver a la lista ${ico('flecha')}</button></div>`;
  }
  HAB.voz=voz; HAB.pj=habVozId(k);
  st.innerHTML=`<div class="hab-dots" aria-label="Paso ${HAB.paso+1} de ${pasos.length}">${pasos.map((_,i)=>`<span class="${i<=HAB.paso?'on':''}"></span>`).join('')}</div>
   <div class="hab-escenario">${habPj(k,'grande','hab-pj',HAB_POSE[tipo])}<div class="hab-globo"><span class="hab-chip">${chip}</span><p class="${tipo==='elegir'?'hab-qq':''}">${bub}</p><button type="button" class="btn btn-sm" data-act="habRepetir">${ico('parlante')}Escuchar otra vez</button></div></div>
   ${cuerpo?`<div class="hab-cuerpo">${cuerpo}</div>`:''}
   ${tipo==='fin'?'':`<div class="fila hab-nav no-print">${HAB.paso>0?`<button type="button" class="btn" data-act="habIr" data-d="-1">${ico('volver')}Volver</button>`:''}<button type="button" class="btn btn-zona" data-act="habIr" data-d="1" ${tipo==='elegir'&&!HAB.vistas.length?'disabled':''}>Seguir ${ico('flecha')}</button></div>`}`;
  if(hablar) speak(voz,{personaje:habVozId(k)});
  hablaPor(habVozId(k),voz);
}
const habSalto = () => { const p=$('#hab-pj'); if(!p||SIN_MOVIMIENTO) return; p.classList.remove('salta'); void p.offsetWidth; p.classList.add('salta'); };
/* Preguntas que nos hacemos (P34, P35, D7). "Para resolver" responde en
   el lugar; las otras tres derivan a una sección. Se ven distinto. */
function vPreguntas(cat){
  const c = FAQ[cat] ? cat : 'entender';
  const directas = FAQ[c].items.some(i=>!i.to);
  const item = i => i.to ? `<a class="deriva" href="${i.to}"><b>${i.q}</b><span>Ir a ${i.toLabel} ${ico('flecha')}</span></a>` : `<details><summary>${i.q}</summary><p>${i.a}</p></details>`;
  return `${topnav('acompanar')}<main class="amain" id="main" tabindex="-1">${crumbs([['Acompañar','#/acompanar'],['Preguntas que nos hacemos',null]])}
   ${ahero('preguntas','Preguntas que nos hacemos','Respuestas rápidas organizadas para entender, resolver, guiar o seguir.')}
   <nav class="subtabs" aria-label="Tipo de pregunta">${Object.entries(FAQ).map(([k,f])=>`<a href="#/acompanar/preguntas/${k}" ${k===c?'aria-current="page"':''}>${f.label}</a>`).join('')}</nav>
   <p class="ayuda">${directas?'La respuesta está acá mismo: tocá una pregunta para abrirla.':'Cada pregunta te lleva a la sección que la responde.'}</p>
   <div class="faq">${FAQ[c].items.map(item).join('')}</div></main>${pie()}`;
}
