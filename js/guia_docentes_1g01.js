'use strict';
/* ======================================================================
   Módulos producidos completos por los equipos docentes
   ======================================================================
   Hoy: 1G-M01 «Tesoros en el Iberá» (prototipo de los docentes, 27/11/2026,
   datos en js/modulo-1g-m01.js y juego en modulos/1G-M01-tesoros-en-el-ibera.html).
   Para estos módulos el contenido, la estructura pedagógica y las mecánicas
   de los docentes mandan sobre la ficha importada de MDDI. Las vistas son
   las del prototipo de los docentes, conectadas a las rutas, los filtros
   y la navegación de vuelta del sitio:
   - Descubrir: el juego se abre en un marco (?act=N abre la actividad N).
   - Proyectar: guía docente en siete solapas, visor para probar cada
     actividad y elección de actividades para la clase.
   - Acompañar: la propuesta de Estar cerca de los docentes.
   El avance que guarda el juego (educaplay_1G-M01_modulo) marca la aventura
   como jugada en Descubrir y en Estar cerca. */

/* ---------- Descubrir: el juego en su marco ---------- */
function srcModuloHTML(d, n, marco){
  const st = n>=1 && n<=d.stations.length ? d.stations[n-1] : null;
  const q = [st ? 'p='+st.p : '', marco ? 'marco='+marco : ''].filter(Boolean).join('&');
  return d.html + (q ? '?'+q : '');
}
/* T-1 · el juego avisa con postMessage: «listo» (se esconde la barra del sitio y queda una sola),
   «aventuras», «paraCasa» y «avance» (T-8: festejo y «Ya lo jugó» sin esperar a cambiar de pantalla). */
window.addEventListener('message', e=>{
  if(e.origin!==location.origin && e.origin!=='null') return;   // C-09: sólo el juego del mismo sitio (o abierto con doble clic)
  const m=e.data; if(!m || m.educaplay!==1) return;
  const marco=document.querySelector('.kmod-html'), fr=marco && marco.querySelector('iframe');
  if(!fr || e.source!==fr.contentWindow) return;
  if(m.tipo==='listo') marco.classList.add('cargado');   // cambios 2/12 (4): la barra del sitio (Mapa y Para casa) queda siempre visible
  else if(m.tipo==='aventuras'){ const a=marco.querySelector('.kbar a.kb-btn'); if(a) a.click(); }   // auditoría A 14/12: el mismo camino que «Mapa» (volverSinApilar)
  else if(m.tipo==='paraCasa'){ if(typeof ACT!=='undefined' && ACT.share) ACT.share(); }
  else if(m.tipo==='avance' && typeof sincronizarModulosHTML==='function'){
    // se usa lo que trae el mensaje: el localStorage del marco puede llegar un instante después
    const ent=Object.entries(MODULO_DOCENTES).find(([mid,key])=>MODS[key] && MODS[key].codigo===m.modulo);
    if(ent && Array.isArray(m.hechas) && m.hechas.length>=MODS[ent[1]].stations.length && !state.done['mddi-'+ent[0]]){
      state.done['mddi-'+ent[0]]=true; state.nuevoHallazgo=true; guardar();
      if(typeof toast==='function') toast('¡Aventura completada! Ya está marcada en el mapa.');
    }
  }
});
/* El juego trae sus controles con nombre (PAUSAR, SONIDO, VOZ y AYUDA). Arriba queda siempre la barra del
   módulo, como en la referencia de los docentes: «Mapa» (o «Volver a la guía») y «Para casa», cada uno con su nombre. */
function vModuloHTML(g, d, n){
  const vuelta = state.volverA ? 'volver' : 'mapa';
  return `<div class="kmod kmod-html"><header class="kbar"><a class="kb-btn" data-volver href="${volverAventuras(g)}" aria-label="${volverAventurasTexto()}">${boton(vuelta)}<span>${state.volverA?'Volver a la guía':'Mapa'}</span></a>
    <div class="grow kb-title">${glifo(d.icon)}<span>${esc(d.title)}</span></div>
    <button class="kb-btn" data-act="share" aria-label="Llevar esta misión a casa">${boton('casa')}<span>Para casa</span></button></header>
   <main class="modulo-html" id="main" tabindex="-1"><h1 class="sr">${esc(d.title)}</h1><iframe src="${srcModuloHTML(d,n,'descubrir')}" title="${esc(d.title)}: módulo ${d.numero} de ${ordinal(d.grade)} grado" allow="autoplay; fullscreen"></iframe></main></div>`;
}

/* Los módulos producidos como página propia guardan su avance en este
   dispositivo. Cuando el niño completa las cinco actividades, la aventura
   queda como jugada (Descubrir, Estar cerca). */
function sincronizarModulosHTML(){
  Object.entries(MODULO_DOCENTES).forEach(([mid, key])=>{
    const d=MODS[key]; if(!d || !d.html || !d.claveEstado) return;
    try{
      const e=JSON.parse(localStorage.getItem(d.claveEstado)||'null');
      const k='mddi-'+mid;
      if(e && Array.isArray(e.hechas) && e.hechas.length>=d.stations.length && !state.done[k]){
        state.done[k]=true; state.nuevoHallazgo=true; guardar();
      }
    }catch(err){}
  });
}

/* =========================================================
   Guía docente del módulo: orientaciones didácticas en solapas
   =========================================================
   Sigue el orden de la plantilla de guía pedagógica de los docentes. Cada
   solapa se puede imprimir sola, o se imprime la guía completa. En «Las 5
   actividades» todas están liberadas: el docente abre la que quiera y marca
   las que va a usar en su clase (se recuerda en este dispositivo). */
const SOLAPAS = [
  ['ficha','Ficha','Para ubicar el módulo'],
  ['inicio','Inicio','Antes de la pantalla'],
  ['actividades','Las 5 actividades','Elegí con cuál trabajar'],
  ['desarrollo','Desarrollo','Mientras juegan'],
  ['desconectada','Sin pantalla','Actividad desconectada'],
  ['cierre','Cierre','Y opciones para el cuaderno'],
  ['materiales','Materiales','Recursos y preparación']
];
/* las claves de secciones anteriores siguen funcionando */
const SOLAPA_VIEJA = {propuesta:'ficha',curriculo:'ficha',aprendizajes:'ficha',accion:'ficha',verbos:'ficha',antes:'inicio',durante:'desarrollo',procedimientos:'desarrollo',errores:'desarrollo',orientaciones:'inicio',despues:'cierre',profundizar:'cierre','sin-pantallas':'desconectada',sinpantallas:'desconectada',cuaderno:'cierre',recursos:'materiales',referencias:'materiales',familias:'inicio',acompanar:'inicio'};
const solapaDe = t => { t=String(t||'').replace(/^g-/,''); return SOLAPAS.some(s=>s[0]===t) ? t : (SOLAPA_VIEJA[t]||'ficha'); };
const dlx = pares => `<dl class="dl">${pares.filter(p=>p[1]).map(([t,dd])=>`<dt>${t}</dt><dd>${dd}</dd>`).join('')}</dl>`;
const decir = t => `<p class="decir">${t}</p>`;
const CLAVE_ELEGIDAS = id => 'educaplay-guia-'+id+'-elegidas';
function elegidas(id){ try{ return JSON.parse(localStorage.getItem(CLAVE_ELEGIDAS(id))||'[]'); }catch(e){ return []; } }
function textoPlan(d, lista){
  return lista.length ? `Para tu clase elegiste: ${lista.slice().sort((a,b)=>a-b).map(n=>'actividad '+n+' («'+d.stations[n-1].title+'»)').join(', ')}.` : 'Todavía no elegiste actividades para tu clase. Podés usar las cinco en orden o elegir solo algunas.';
}
const visorHref = (mid, n, q) => '#/proyectar/actividad/'+mid+(n?'/'+n:'')+qs(filtrosGuia(q||{}));

function solapa(k, d, mid, q){
  const G=d.guia, tab = t => guiaHref(mid,q,{tab:t});
  switch(k){
    case 'ficha': return `
      <section class="fsec"><h2>Ficha técnica</h2>${dlx([['Grado',ordinal(d.grade)+' grado'],['Área',AREAS[d.area]],['Módulo',`Módulo ${d.numero}: ${d.title} · ${d.codigo}`],['Duración estimada',G.duracion],['Eje',d.eje],['Contenidos',li(d.cont)],['Equipo',d.autoria]])}
        <h3>Referencias curriculares</h3><p>${G.referencias}</p></section>
      <section class="fsec"><h2>Objetivos de aprendizaje</h2>${li(G.objetivos)}<h3>Aprendizaje esperado</h3><p>${G.esperado}</p><h3>Propósito</h3><p>${G.proposito}</p></section>
      <section class="fsec"><h2>Aprendizajes en acción</h2><p>Los verbos de este módulo, según el Mapa de Verbos. Tocá uno para ver en qué otros módulos aparece.</p>
        <div class="stlist">${(d.apr||[]).map(a=>`<div class="verbo-ficha"><div class="fila">${verboLink('proyectar',a.verbo)}${a.otro?`<span class="chip dato">Otro verbo posible: ${a.otro}</span>`:''}</div>
        ${dlx([['¿Qué hace el niño?',a.hace],['¿Qué puede empezar a comprender, construir o hacer?',a.comprende],['Referencia curricular',a.curricular.join('<br>')]])}</div>`).join('')}</div></section>`;
    case 'inicio': { const I=G.inicio, ec=d.card; return `
      <section class="fsec"><h2>Actividad inicial</h2>
        <p>Es un momento breve, <b>sin pantalla</b>, antes de entrar al módulo. Sirve para que los chicos entren en la historia y ${I.intro||'pongan en juego '+(I.pone||'el conteo con objetos')}. Tenés dos maneras de hacerlo: elegí la que mejor le quede a tu grupo.</p>
        ${dlx([['Para qué sirve',I.relacion],['Organización en el aula',I.variante],['Mediación docente',I.mediacion]])}</section>
      <section class="fsec"><h2>Elegí cómo empezar</h2>
        <div class="twocol opciones-inicio">
          <div class="opcion"><span class="opcion-letra">A</span><h3>Retomar Estar cerca</h3><p class="ayuda">Si los chicos hicieron en casa la propuesta para las familias.</p><p>${I.opcionA}</p>
            <div class="linkcard puente"><span class="linkcard-ico">${ico('cerca')}</span><div><b>Estar cerca: ${d.title}</b><p>${ec.idea}</p></div><a class="btn no-print" href="#/acompanar/mddi/${mid}">Ver la propuesta</a></div></div>
          <div class="opcion"><span class="opcion-letra">B</span><h3>Actividad de inicio en el aula</h3><p class="ayuda">Si no todos la hicieron, o preferís empezar en clase.</p><p>${I.opcionB}</p>
            <div class="linkcard puente"><span class="linkcard-ico">${ico('materiales')}</span><div><b>Materiales para esta actividad</b><p>${I.materialesInicio}</p></div><a class="btn no-print" href="${tab('materiales')}">Ir a materiales</a></div></div>
        </div></section>
      <section class="fsec"><h2>Cómo llevarla adelante</h2><p class="ayuda">Sirve para las dos opciones.</p>
        <h3>1. Presentá el desafío</h3><p>${I.desafio} Podés contarlo como un relato o mostrar la portada del módulo en un dispositivo.</p>
        <h3>2. Preguntas para empezar</h3>${li(I.preguntas)}
        <h3>3. Consigna</h3>${decir(I.consigna)}
        <h3>4. Qué observar</h3>${li(I.observar)}
        <h3>5. Puente hacia el módulo</h3>${decir(I.puente)}<p class="note">${I.despues} <a class="enlace no-print" href="${tab('actividades')}">Ir a las 5 actividades</a></p></section>`; }
    case 'actividades': { const ya=elegidas(d.id); return `
      <section class="fsec"><h2>Las 5 actividades del módulo</h2>
        <p>Las cinco actividades están liberadas: podés abrir cualquiera, en el orden que necesites. Tocá una para ver su orientación y marcá las que vas a usar en tu clase.</p>
        <div class="acts5 no-print" role="group" aria-label="Actividades del módulo">${d.stations.map((st,i)=>`<button class="act-card ${ya.includes(st.n)?'elegida':''}" data-act="verAct" data-n="${st.n}" aria-pressed="${i===0}" aria-controls="act-${st.n}"><span class="act-num">${st.n}</span><span class="act-mom">${st.momento}</span><b>${st.title}</b><span class="act-marca">${ico('tilde')}Para mi clase</span></button>`).join('')}</div>
        <p class="act-plan" id="act-plan" aria-live="polite">${textoPlan(d,ya)}</p>
        ${d.stations.map((st,i)=>`<article class="act-det ${ya.includes(st.n)?'elegida':''}" id="act-${st.n}" ${i===0?'':'hidden'}>
          <header class="act-det-h"><span class="act-num">${st.n}</span><div class="grow"><span class="act-mom">${st.momento}</span><h3>${st.title}</h3><span class="act-marca solo-print-flex">${ico('tilde')}Elegida para la clase</span></div></header>
          ${dlx([['Objetivo',st.aim],['La historia',st.historia],['Consigna',st.consigna],['En pantalla',`<b>${st.pantalla}</b> · «${st.enPantalla}»`],['Qué hace el niño',st.queHace],['Cuándo termina',st.termina],['Relación con las otras',st.relacion]])}
          ${st.confrontacion?`<h4>Para la confrontación</h4><table class="vtable"><tbody>${st.confrontacion.map(([a,b])=>`<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>`:''}
          <div class="fila no-print act-botones"><a class="btn btn-zona" href="${visorHref(mid,st.n,q)}">${ico('jugar')}Abrir la actividad ${st.n}</a><button class="btn" data-act="elegirAct" data-mod="${d.id}" data-n="${st.n}" aria-pressed="${ya.includes(st.n)}">${ya.includes(st.n)?`${ico('tilde')}Elegida para mi clase`:'Elegir para mi clase'}</button></div>
        </article>`).join('')}</section>`; }
    case 'desarrollo': { const D=G.desarrollo; return `
      <section class="fsec"><h2>Actividad de desarrollo</h2><p>Trabajo de los chicos en el módulo interactivo. Si no hay conexión, se reemplaza por la actividad desconectada.</p>
        ${dlx([['Actividad del módulo',D.propuesta+` <a class="enlace no-print" href="${tab('actividades')}">Ir a las 5 actividades</a>`],['Duración aproximada',D.duracion],['Organización del grupo',D.organizacion],['Qué hace el docente',li(D.docente)]])}</section>
      <section class="fsec"><h2>Preguntas e intervenciones durante el juego</h2><p class="ayuda">Sin dar la respuesta ni superponerse con lo que dice el módulo.</p>
        <div class="twocol"><div><h3>Para relanzar el interés</h3>${D.relanzar.map(decir).join('')}</div><div><h3>Para profundizar la reflexión</h3>${D.profundizar.map(decir).join('')}</div></div></section>
      <section class="fsec"><h2>Intervenciones ante dificultades frecuentes</h2><h3>Errores propios del contenido</h3>
        ${D.errores.map(x=>`<div class="errbox"><b>${x.e}</b><span class="q">Qué hacer: ${x.q}</span></div>`).join('')}
        <table class="vtable"><tbody><tr><th scope="row">Bloqueos</th><td>${D.bloqueos}</td></tr><tr><th scope="row">Desacuerdos entre compañeros</th><td>${D.desacuerdos}</td></tr><tr><th scope="row">Conflictos de convivencia</th><td>${D.convivencia}</td></tr></tbody></table></section>
      <section class="fsec"><h2>Qué observar</h2><h3>Indicios de aprendizaje</h3>${li(D.indicios)}
        <h3>Señales para ajustar el ritmo</h3><table class="vtable"><tbody><tr><th scope="row">Acelerar</th><td>${D.acelerar}</td></tr><tr><th scope="row">Pausar o repetir</th><td>${D.pausar}</td></tr></tbody></table></section>`; }
    case 'desconectada': { const X=G.desconectada; return `
      <section class="fsec"><h2>Actividad desconectada</h2><p>Una propuesta sin pantalla que no involucra el módulo. Se usa como complemento, en subgrupos que rotan, o como reemplazo cuando el módulo no se puede usar.</p>
        ${X.nombre?`<h3>${X.nombre}</h3>`:''}${dlx([['Uso en esta guía',X.uso],['Tipo de actividad',X.tipo],['Organización',X.agrupamiento]])}
        <h3>Consignas de trabajo</h3>${X.consignas.map((c,i)=>`<p class="decir"><b>Consigna ${i+1}.</b> ${c}</p>`).join('')}
        <h3>Propuesta de actividad</h3><p>${X.propuesta}</p></section>
      <section class="fsec"><h2>Qué hace y dice la maestra</h2><table class="vtable"><tbody>${X.maestra.map(([a,b])=>`<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>
        <h3>Qué observar</h3>${li(X.observar)}</section>`; }
    case 'cierre': { const C=G.cierre, Q=G.cuaderno; return `
      <section class="fsec"><h2>Actividad de cierre</h2>${dlx([['Actividad breve de cierre',C.actividad]])}
        <h3>Preguntas para la puesta en común</h3>${C.preguntas.map(decir).join('')}
        <h3>Aporte del docente</h3><p>${C.aporte}</p>
        <h3>Puesta en común entre subgrupos</h3>${li(C.subgrupos)}
        <h3>Forma de registrar lo aprendido</h3><p>${C.registro}</p></section>
      <section class="fsec" id="s-cuaderno"><h2>Opciones para el cuaderno</h2>${dlx([['Qué queda registrado',Q.consigna],['Momento de la secuencia',Q.momento],['Formato de registro',Q.formato]])}
        ${Q.animarse?`<h3>Ahora, ¿se animan a dibujar y describir…?</h3>${li(Q.animarse)}`:''}
        <h3>Mensaje para la familia</h3><div class="consigna">${Q.titulo}<br><span class="frase-casa">${Q.frase}</span></div></section>`; }
    case 'materiales': { const M=G.materiales, P=d.imprimibles; return `
      ${P?`<section class="fsec" id="s-imprimibles"><h2>Para imprimir</h2>
        ${P.items?`<p>${P.desc||P.texto}</p>
        <div class="imprimibles">${P.items.map(x=>Array.isArray(x)?{img:x[0],t:x[1],d:x[2],num:x[3]}:x).map(x=>`<figure>${x.img?`<img src="${x.img}" alt="">`:`<span class="imp-num">${x.num||''}</span>`}<figcaption><b>${x.t}</b>${x.d}</figcaption></figure>`).join('')}</div>`:`
        <p>Tarjetas con los pichones de Tatarendy y los frutos de pindó, para la actividad de inicio y la actividad sin pantalla. Las cantidades van de 5 a 20. Los frutos se pueden reemplazar por tapitas, semillas o bodoquitos de papel.</p>
        <div class="imprimibles">
          <figure><img src="materiales/img/pichon.webp" alt=""><figcaption><b>Pichones de Tatarendy</b>16 tarjetas, de 5 a 20 pichones</figcaption></figure>
          <figure><img src="materiales/img/fruto.webp" alt=""><figcaption><b>Frutos de pindó</b>16 tarjetas, de 5 a 20 frutos</figcaption></figure>
          <figure><span class="imp-num">12</span><figcaption><b>Mensajes con números</b>16 tarjetas, del 5 al 20</figcaption></figure>
          <figure><img src="materiales/img/fruto.webp" alt=""><figcaption><b>Frutos para recortar</b>48 fichas sueltas</figcaption></figure>
        </div>`}
        <div class="fila no-print"><a class="btn btn-zona" href="${P.pdf}" target="_blank" rel="noopener">${ico('descargar')}Abrir el PDF para imprimir</a><a class="btn" href="${P.html}">${ico('imprimir')}${P.ver||'Ver las tarjetas'}</a></div></section>`:''}
      <section class="fsec"><h2>Materiales y recursos</h2><div class="twocol"><div><h3>Recursos digitales</h3>${li(M.digitales)}</div><div><h3>Recursos analógicos</h3>${li(M.analogicos)}</div></div>
        <h3>Preparación previa</h3>${li(M.preparacion)}</section>
      <section class="fsec"><h2>Referencias bibliográficas</h2><ul>${M.bibliografia.map(b=>`<li>${b.ref} <span class="chip dato">${b.estado}</span></li>`).join('')}</ul></section>`; }
  }
  return '';
}
/* tanda 2 · R19: el banner del módulo (fondo del estero, Kapi saluda y Tatarendy posada, los dos en la arena),
   para que el docente reconozca la aventura de un vistazo. AVIF con WebP de respaldo. */
const BANNERS = {'1g-01':'arte/guias/1g01-banner','2g-02':'arte/guias/2g02-banner'};
/* D-09: la guía lleva el banner (y entonces no la insignia); el visor no lleva banner: el juego empieza arriba. */
function bannerModulo(id){ const b=BANNERS[id]; if(!b) return '';
  return `<picture class="banner-mod"><source type="image/avif" srcset="${b}.avif"><img src="${b}.webp" alt="" width="1200" height="400" loading="lazy" decoding="async"></picture>`; }
function vGuiaDocentes(m, d, q){
  const t=solapaDe(q.tab||q.sec);
  return `${topnav('proyectar','',filtrosGuia(q))}<main class="pmain ficha" id="main" tabindex="-1">${membrete('Guía docente · '+d.title)}${crumbs([['Proyectar','#/proyectar'],['Guías docentes',volverGuias(q)],[d.title,null]])}
   ${bannerModulo(m.id)}<div class="sheethead">${bannerModulo(m.id)?'':`<span class="sheet-ico" aria-hidden="true">${glifo(d.icon)}</span>`}<div class="grow"><span class="mddi-code">Guía docente · Módulo ${d.numero} · ${d.codigo}</span><h1 class="ph1">${d.title}</h1><div class="meta">${chipArea(d.area,d.grade)}<span class="chip dato">${d.eje}</span>${chipDato('reloj',d.guia.duracion)}${chipDato('huella','5 actividades')}</div></div>
    <div class="sheet-acts no-print">${botonVolverGuias(q)}${/^https?:$/.test(location.protocol)?`<button class="btn" data-act="sinInternet" aria-describedby="sin-internet-estado">${ico('descargar')}Dejar listo para usar sin internet</button>`:''}<button class="btn btn-zona" data-act="print">${ico('imprimir')}Imprimir la guía completa</button><button class="btn" data-act="imprimirSolapa">${ico('imprimir')}Imprimir esta solapa</button><a class="btn" href="${visorHref(m.id,0,q)}">${ico('jugar')}Probar el módulo</a></div><p class="sin-internet-estado no-print" id="sin-internet-estado" role="status"></p></div>
   <p class="ayuda no-print">Elegí una solapa. Cada una sigue un momento de la clase; en «Las 5 actividades» abrís cualquier actividad del módulo y marcás las que vas a usar.</p>
   <div class="tablist solapas no-print" role="tablist" aria-label="Partes de la guía">${SOLAPAS.map(([k,l,sub],i)=>`<button role="tab" id="tab-${k}" aria-controls="p-${k}" aria-selected="${k===t}" tabindex="${k===t?0:-1}" data-act="tab" data-tab="${k}" data-ruta="${guiaHref(m.id,q,{tab:k})}"><b><span class="tab-num">${i+1}</span>${l}</b><small>${sub}</small></button>`).join('')}</div>
   ${SOLAPAS.map(([k,l,sub],i)=>`<div class="tpanel" role="tabpanel" id="p-${k}" aria-labelledby="tab-${k}" ${k===t?'':'hidden'}><h2 class="solo-print momento">${i+1}. ${l} · ${sub}</h2>${solapa(k,d,m.id,q)}</div>`).join('')}
   <div class="fila no-print">${botonVolverGuias(q)}</div></main>${pie()}`;
}

/* ---------- Probar el módulo: cada actividad se abre por separado ---------- */
function vVisor(mid, n, q){
  const m=mddiModule(mid), d=docentesDe(mid); if(!m || !d) return null;
  const k=Math.max(0,Math.min(d.stations.length,+n||0)); const st=k?d.stations[k-1]:null;
  return `${topnav('proyectar','',filtrosGuia(q))}<main class="pmain" id="main" tabindex="-1">${crumbs([['Proyectar','#/proyectar'],['Guías docentes',volverGuias(q)],[d.title,guiaHref(mid,q,{tab:'actividades'})],[st?'Actividad '+st.n:'Módulo completo',null]])}
   <div class="sheethead sheethead-visor"><span class="sheet-ico" aria-hidden="true">${glifo(d.icon)}</span><div class="grow"><span class="mddi-code">Probar el módulo · ${d.codigo}</span><h1 class="ph1">${st?`Actividad ${st.n}: ${st.title}`:d.title}</h1><div class="meta">${chipArea(d.area,d.grade)}${st?`<span class="chip dato">${st.momento}</span><span class="chip dato">En pantalla: ${st.pantalla}</span>`:chipDato('huella','5 actividades')}</div></div>
    <div class="sheet-acts"><button class="btn btn-zona" data-act="pantallaCompleta">${ico('pantalla')}Pantalla completa</button><a class="btn" href="${guiaHref(mid,q,{tab:'actividades'})}">${ico('volver')}Volver a la guía</a></div></div>
   <nav class="visor-tabs subtabs" aria-label="Elegí qué abrir"><a href="${visorHref(mid,0,q)}" ${k===0?'aria-current="page"':''}>Módulo completo</a>${d.stations.map(s=>`<a href="${visorHref(mid,s.n,q)}" ${s.n===k?'aria-current="page"':''}><span class="tab-num">${s.n}</span>${s.pantalla}</a>`).join('')}</nav>
   <div class="visor-marco" id="visor"><iframe src="${srcModuloHTML(d,k)}" title="${esc(d.title)}${st?': actividad '+st.n:''}" allow="autoplay; fullscreen"></iframe></div>
   ${st?`<section class="panel visor-info">${dlx([['Objetivo',st.aim],['Consigna',st.consigna],['Qué hace el niño',st.queHace],['Cuándo termina',st.termina]])}</section>`:`<p class="ayuda">El módulo empieza en su portada. Si ya se jugó en este dispositivo, ofrece CONTINUAR o REINICIAR. Para ir directo a una actividad, elegila arriba.</p>`}
  </main>${pie()}`;
}

/* ---------- Acompañar: Estar cerca, tal como la escribieron los docentes ----------
   El bloque B de la plantilla («equipo») es para el equipo y no se muestra a las familias. */
function vTarjetaDocentes(m, d){
  const c=d.card, jugado=!!state.done['mddi-'+m.id];
  const otros=modulosAbiertos().filter(x=>x.grade===m.grade && x.id!==m.id);
  return `${topnav('acompanar')}<main class="amain" id="main" tabindex="-1">${membrete('Estar cerca · idea para hacer en casa')}${crumbs([['Acompañar','#/acompanar'],['Estar cerca','#/acompanar/estar-cerca'],[d.title,null]])}
   <article class="tarj">
    <div class="rel"><span class="rel-ico" aria-hidden="true">${glifo(d.icon)}</span><span>Idea para estar cerca, a partir de <b>${d.title}</b> (módulo ${d.numero})</span>${chipArea(d.area,d.grade)}${jugado?`<span class="chip jugado">${ico('tilde')}Ya lo jugó</span>`:''}</div>
    ${c.opciones?`<div class="tarj-idea">${c.opciones.map((o,i)=>`<p><b>Opción ${i+1}.</b> ${o}</p>`).join('')}</div>`:c.idea?`<p class="tarj-idea">${c.idea}</p>`:''}
    <h1 class="consigna">${c.consigna}</h1>
    <div class="facts"><div class="fact">${ico('reloj')}<div><b>Tiempo aproximado</b>${c.tiempo}</div></div><div class="fact">${ico('personas')}<div><b>Con quién</b>${c.con}</div></div><div class="fact">${ico('materiales')}<div><b>Materiales</b>${c.materiales}</div></div></div>
    ${c.ideas?`<section><h2>Para buscar juntos</h2><p class="ayuda">Elijan una o varias.</p>${li(c.ideas)}</section>`:''}
    <section><h2>Algunas preguntas para conversar</h2><ul class="qs">${c.preguntas.map(p=>`<li>${ico('chat')}<span>“${p}”</span></li>`).join('')}</ul></section>
    <section class="forwho"><h2>Para quien acompaña</h2><p>${c.orientacion}</p></section>
    <div class="mas">
     <details><summary>Si quieren seguir</summary><p>${c.mas}</p></details>
     <details><summary>Para llevar a la escuela <span class="opt">(opcional)</span></summary><p>${c.aula}</p></details>
     <details><summary>Otras formas de hacerlo</summary>${li(c.adapt)}</details>
    </div>
    <p class="aviso">Esta propuesta es opcional y no se evalúa. Si no pueden hacerla, no pasa nada: el niño puede seguir jugando y aprendiendo igual.</p>
    <div class="fila no-print"><a class="btn" href="#/acompanar/estar-cerca">${ico('volver')}Volver a Estar cerca</a><button class="btn" data-act="say" data-text="${esc(c.consigna)}">${ico('parlante')}Escuchar</button><button class="btn" data-act="print">${ico('imprimir')}Imprimir</button><button class="btn" data-act="toast" data-msg="Demostración: acá se compartiría por mensaje.">${ico('compartir')}Compartir</button><a class="btn" href="#/acompanar/aprendizajes${qs({ver:'modulo',q:d.title})}">${ico('verbos')}Qué aprende</a><a class="btn btn-zona" href="#/descubrir/${m.grade}/mddi/${m.id}${qs({desde:'#/acompanar/mddi/'+m.id})}">${ico('jugar')}Ver el módulo</a></div>
   </article>
   ${otros.length?`<h2 class="h2 no-print">Otras ideas de ${ordinal(m.grade)} grado</h2><div class="cards3 no-print">${otros.map(x=>`<a class="tcard" href="#/acompanar/mddi/${x.id}"><span class="mddi-code">${mddiText(x.code)}</span><h3>${mddiText(x.family.title||x.title)}</h3>${x.family.time?`<span class="fila">${chipDato('reloj',mddiText(x.family.time))}</span>`:''}</a>`).join('')}</div>`:''}</main>${pie()}`;
}

/* Resumen de la guía de los docentes para las pestañas Sin pantallas,
   Recursos para el aula y Para el cuaderno. */
function resumenDocentes(d, grupo){
  const G=d.guia;
  if(grupo==='desconectada') return {tab:'desconectada', campos:[['Tipo de actividad',G.desconectada.tipo],['Consigna de trabajo',G.desconectada.consignas.join('\n')]]};
  if(grupo==='materiales') return {tab:'materiales', campos:[['Recursos digitales',G.materiales.digitales.join('\n')],['Recursos analógicos',G.materiales.analogicos.join('\n')]]};
  if(grupo==='cuaderno') return {tab:'cierre', campos:[['Consigna de qué queda registrado',G.cuaderno.consigna],['Formato de registro',G.cuaderno.formato]]};
  return {tab:'ficha', campos:[]};
}
