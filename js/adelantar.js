'use strict';
/* ADELANTAR en los seis juegos (item 242, tanda 2; auditoría profunda del 18/12: «sólo 1.º M2 deja adelantar el cuento»).
   El botón aparece mientras suena un RELATO (el cuento, un diálogo entre personajes, el título de la actividad, la
   presentación de los botones) y lo saltea hasta la próxima CONSIGNA o hasta que el chico tenga algo para tocar.
   - Nunca corta una consigna: la frase que le pide algo al chico («Tocá…», «Elegí…», «Buscá…») se oye entera, y mientras
     suena el botón no está. Lo salteado se puede volver a oír con VOZ.
   - Es el único botón, además de VOZ, que corta una frase a pedido del chico (regla «voces siempre enteras»).
   - Lo que pasa en la escena durante el relato (un personaje que llega, un objeto que aparece) se sigue viendo: se saltea
     la voz, no la acción.
   Cómo lo usa cada juego:
     const b=Adelantar.abrir() … Adelantar.cerrar(b)   alrededor de un tramo de relato (dialogo() y charla() ya lo hacen)
     Adelantar.esRelato(texto, o)                       ¿esta frase se puede saltear? (dentro de un tramo, con o.relato, o
                                                        anotada con Adelantar.marcar({relatos:[…], fijas:[…]}))
     Adelantar.saltando                                 el chico tocó ADELANTAR: las frases de relato no se dicen
     const sale=Adelantar.entra(esRelato) … sale()      alrededor de cada frase mientras suena
     Adelantar.cortar=()=>{…}                           lo pone el juego: termina ya la frase que está sonando
     Adelantar.reiniciar()                              al cambiar de pantalla
   El botón es el del kit (semilla con la flecha de «adelante», sin rojo), va a la derecha de la franja del subtítulo y
   mide 54 px de la escena (nunca menos de 46 px en pantalla; cada juego ajusta el lugar con .c-adel). */
const Adelantar = {
  saltando:false, gen:0, bloques:0, relatos:0, consignas:0, boton:null, t:null, cortar:null,
  /* frases que le piden algo al chico: nunca se saltean aunque estén dentro de un diálogo. Son los imperativos del voseo,
     siempre con tilde («tocá», «elegí», «poné») o con pronombre («tocalo», «mirala», «ayudalos»): así «la AYUDA», «qué forma
     tiene» o «el viento se lo lleva» no cuentan como consigna. */
  PIDE:new RegExp('(?<!\\p{L})(?:(?:toc|busc|cont|complet|desarm|form|junt|prob|revis|sac|seleccion|arrastr|orden|ubic|llev|arm|marc|ayud|us|pint)á|(?:eleg|escrib|un)í|(?:pon|respond|volv|mov)é'
    +'|(?:toca|elegi|busca|conta|completa|ayuda|mira|escucha|pone|proba|saca|lleva|arma|marca|ubica|ordena|arrastra|junta)(?:lo|la|los|las|le|les)|seguí buscando)(?!\\p{L})','iu'),
  pausado(){ return (typeof Pausa!=='undefined' && Pausa && Pausa.on) || (typeof pausado!=='undefined' && pausado===true); },
  /* lo propio de cada juego: frases de relato que suenan sueltas (fuera de un tramo) y frases que nunca se saltean aunque
     estén dentro de un tramo (las que enseñan: «la clave», «el secreto de una buena historia») */
  sueltas:new Set(), fijas:new Set(),
  norma:t=>String(t).normalize('NFC').replace(/\s+/g,' ').trim(),
  marcar({relatos=[], fijas=[]}){ relatos.forEach(t=>{ if(t) this.sueltas.add(this.norma(t)); }); fijas.forEach(t=>{ if(t) this.fijas.add(this.norma(t)); }); },
  esRelato(texto, o){ o=o||{};
    if(o.consigna || o.reemplaza || o.forzar) return false;
    const t=this.norma(texto);
    if(this.fijas.has(t) || this.PIDE.test(t)) return false;
    return o.relato===true || this.bloques>0 || this.sueltas.has(t); },
  abrir(){ this.bloques++; this.pintar(); return this.gen; },
  /* al cerrar un tramo no se deja de saltear: si enseguida viene otro tramo del mismo relato (sin consigna ni toque en el
     medio), también se saltea. Se deja de saltear con la próxima consigna, con el próximo toque del chico o al cambiar de pantalla. */
  cerrar(g){ if(g!==this.gen) return; this.bloques=Math.max(0, this.bloques-1); this.pintar(); },
  /* una frase empieza a sonar (o a esperar su turno ya elegida); devuelve la función que la da por terminada */
  entra(relato){ const g=this.gen; let hecho=false;
    if(relato) this.relatos++; else { this.consignas++; this.saltando=false; }
    this.pintar();
    return ()=>{ if(hecho || g!==this.gen) return; hecho=true; if(relato) this.relatos--; else this.consignas--; this.pintar(); }; },
  reiniciar(){ this.gen++; this.saltando=false; this.bloques=this.relatos=this.consignas=0; clearTimeout(this.t); if(this.boton) this.boton.hidden=true; },
  visible(){ return !this.saltando && this.consignas<=0 && (this.relatos>0 || this.bloques>0); },
  pintar(){ const b=this.montar(); if(!b) return; clearTimeout(this.t);
    if(this.visible()) b.hidden=false;
    else if(this.saltando) b.hidden=true;
    else this.t=setTimeout(()=>{ if(!this.visible()) b.hidden=true; }, 450); },   // entre frase y frase del mismo relato no parpadea
  tocar(){ if(this.pausado() || !this.visible()) return;
    try{ if(typeof audio==='function') audio(); }catch(e){}
    this.saltando=true; this.pintar();
    if(this.relatos>0 && this.cortar){ try{ this.cortar(); }catch(e){} } },
  montar(){ if(this.boton) return this.boton; if(!document.body) return null;
    let b=document.getElementById('btnAdelantar');
    if(!b){ b=document.createElement('button'); b.id='btnAdelantar'; b.type='button';
      const pie=document.querySelector('#stage footer, footer') || document.getElementById('stage') || document.body; pie.appendChild(b); }
    b.className='b c-adel izq'; b.hidden=true; b.setAttribute('aria-label','Adelantar: pasar a lo que sigue'); b.dataset.boton='ADELANTAR';
    b.innerHTML='<svg class="sem" aria-hidden="true" viewBox="0 0 383 443"><use href="#i-adelante"/></svg><span class="etq" aria-hidden="true">ADELANTAR</span>';
    b.addEventListener('click', e=>{ e.stopPropagation(); this.tocar(); });
    this.boton=b; return b; }
};
/* un toque en cualquier otro lado, cuando ya no hay un tramo de relato en curso, deja de saltear: ya hubo «interacción» */
addEventListener('pointerdown', e=>{ if(Adelantar.saltando && !Adelantar.bloques && !(e.target && e.target.closest && e.target.closest('#btnAdelantar'))){ Adelantar.saltando=false; Adelantar.pintar(); } }, true);
document.head.insertAdjacentHTML('beforeend', '<style id="estilo-adelantar">.c-adel[hidden]{display:none!important}'
  +'footer .c-adel{position:absolute;right:calc(20px + var(--sa-r,0px));top:calc(50% - var(--sa-b,0px) * .7);translate:0 -50%;--boton:54px;z-index:30}'
  +'footer .c-adel svg.sem{width:100%;height:100%;fill:none}'
  +'.b.izq .etq{top:50%;left:auto;right:calc(100% + 8px);translate:0 -50%}'
  +'html.retrato footer .c-adel{--boton:calc(50px / var(--s,1));right:22px}html.retrato footer .c-adel .etq{display:none}'
  /* parado, el subtítulo le deja su lugar al botón mientras está a la vista */
  +'html.retrato footer:has(.c-adel:not([hidden])){padding-right:calc(50px / var(--s,1) + 34px)}</style>');
