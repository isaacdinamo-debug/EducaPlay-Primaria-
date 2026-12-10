#!/usr/bin/env python3
"""1G-M02 «Una pista, una aventura»: le pone la estética del prototipo 1 (1G-M01) que los docentes usaron el 08/12 en
2G-M02: botonera «semilla» con su nombre (PAUSAR, SONIDO, VOZ arriba; AYUDA con la cabeza de Kapi abajo a la izquierda),
botones de acción semilla (CONTINUAR abajo a la derecha), menú de pausa del prototipo 1, consigna en hoja de cuaderno,
letra Playpen y el subtítulo en la franja de abajo. El juego viene con el motor anterior (barra de madera arriba y VOZ
y ADELANTAR en el pie): los botones se mudan a la botonera con el mismo id, así el código del juego no cambia.
MAPA, REINICIAR ACTIVIDAD y PARA CASA pasan al menú de pausa (como en 1G-M01). Se corre una sola vez sobre el HTML.
Uso: python3 herramientas/modulos-docentes-12-09/piel_semilla_1g02.py"""
import pathlib
M = pathlib.Path(__file__).resolve().parents[2] / 'modulos'
A = M / '1G-M02-una-pista-una-aventura.html'
B = (M / '2G-M02-mision-en-las-alturas.html').read_text(encoding='utf-8')
s = A.read_text(encoding='utf-8')
assert 'BOTONES-SEMILLA' not in s, 'ya tiene la piel'


def entre(t, ini, fin, incl_fin=True):
    i = t.index(ini); j = t.index(fin, i) + (len(fin) if incl_fin else 0)
    return t[i:j]


def r(a, b):
    global s
    assert s.count(a) == 1, a[:80]
    s = s.replace(a, b)


# 1) sprite de las semillas
sprite = entre(B, '<!-- BOTONES-SEMILLA -->', '<!-- /BOTONES-SEMILLA -->')
r('<body>\n', '<body>\n' + sprite + '\n')

# 2) escenario de 1280 × 640: la escena arriba (560) y la franja del subtítulo abajo (80), como 2G-M02
r("  const s = Math.min(innerWidth/1280, innerHeight/720);", "  const s = Math.min(innerWidth/1280, innerHeight/640);   // 9/12: sin barra de madera, el escenario mide 1280 × 640\n  document.documentElement.style.setProperty('--s', s.toFixed(4));")

# 3) botones de acción semilla (la misma función que 2G-M02, con los rótulos de 1G-M02)
ini = s.index('function boton(texto, x, y, fn, o={}){'); fin = s.index('\n}\n', ini) + 3
bot = entre(B, 'const POS_BTN = {', "addEventListener('pointerup', soltarB); addEventListener('pointercancel', soltarB);")
bot = bot.replace("  casa:'<svg class=\"sem\" aria-hidden=\"true\" viewBox=\"0 0 383 443\"><use href=\"#i-casa\"/></svg>'\n};",
                  "  casa:'<svg class=\"sem\" aria-hidden=\"true\" viewBox=\"0 0 383 443\"><use href=\"#i-casa\"/></svg>',\n"
                  "  oir:'<svg class=\"sem\" aria-hidden=\"true\" viewBox=\"0 0 383 443\"><use href=\"#i-oir\"/></svg>'\n};")
bot = bot.replace("'VOLVER AL MAPA':['mapa',''] };", "'VOLVER AL MAPA':['mapa',''],\n  /* 9/12 · rótulos de 1G-M02 */ ELEGIR:['listo','',''], REPETIR:['oir','',''] };")
assert 'REPETIR' in bot and "oir:'<svg" in bot
bot = bot.replace("b.onclick=e=>{ e.stopPropagation(); if(Pausa.on) return;", "b.onclick=e=>{ e.stopPropagation(); if(Pausa.on || b.disabled) return;")
s = s[:ini] + bot + '\n' + s[fin:]

# 4) la botonera: los mismos botones (mismo id) pasan a semillas con su nombre; lo demás va al menú de pausa
piel_js = r"""
/* ===== 9/12 · estética del prototipo 1 (como 2G-M02, docentes 08/12): botonera semilla, menú de pausa ===== */
function pielSemilla(){
  const st=$('#stage'), ctl=document.createElement('div'); ctl.id='controles'; st.insertBefore(ctl, $('#escena'));
  const sem=(id,ic,etq,clase,aria,extra='')=>{ const b=$(id); if(!b) return null; b.className='b '+clase;
    b.innerHTML=(ic?`<svg class="sem" aria-hidden="true" viewBox="0 0 383 443"><use href="#${ic}"/>${extra}</svg>`:'')+`<span class="etq" aria-hidden="true">${etq}</span>`;
    if(aria) b.setAttribute('aria-label',aria); ctl.appendChild(b); return b; };
  sem('#btnPausa','i-pausa','PAUSAR','c-pausa','Pausar');
  sem('#btnMusica','i-musica','SONIDO','c-sonido','Sonido: música','<path class="tacha" d="M78 104L306 372" stroke="var(--contorno)" stroke-width="30" stroke-linecap="round"/>');
  const h=$('#huellas'); if(h){ ctl.appendChild(h); h.setAttribute('role','img'); }
  sem('#pieVoz','i-oir','VOZ','c-oir','Voz: escuchar otra vez');
  const ay=$('#ayuda'); if(ay){ ay.className='b kapi c-kapi'; ay.innerHTML='<span class="pregunta" aria-hidden="true">?</span><span class="etq" aria-hidden="true">AYUDA</span>'; ay.setAttribute('aria-label','Ayuda: pedirle una pista a Kapi'); ctl.appendChild(ay); }
  const ad=sem('#pieAdelantar','i-adelante','ADELANTAR','c-adel izq','Adelantar: pasar a lo que sigue'); if(ad) ad.hidden=true;
  // menú de pausa del prototipo 1: seguir, empezar de nuevo (dos toques), música y salir o volver al mapa
  const v=$('#pausaVelo'); v.innerHTML='<div class="hojaP" role="dialog" aria-label="Juego en pausa"><div class="fila"></div></div>';
  const hoja=v.querySelector('.hojaP'), fila=v.querySelector('.fila');
  const b=(etq,ic,fn,clase='',donde=fila)=>{ const x=document.createElement('button'); x.className='b '+clase; x.setAttribute('aria-label',etq); x.innerHTML=(ICB[ic]||ic)+`<span class="etq" aria-hidden="true">${etq}</span>`;
    x.onclick=e=>{ e.stopPropagation(); audio(); SFX.pop(); fn(x); }; donde.appendChild(x); return x; };
  const p=b('Seguir jugando','play',()=>Pausa.seguir(),'laguna grande',hoja); p.id='pausaPlay'; hoja.prepend(p);
  b('Empezar de nuevo','reiniciar',x=>{ if(!x.classList.contains('confirma')){ x.classList.add('confirma'); setTimeout(()=>x.classList.remove('confirma'),2500); return; }
    Pausa.seguir(false); Voz.detener(); const a=ACT_DE(S.id||''); if(a) ir(PRIMERA[a]); else { Estado.borrar(); ir('portada'); } });
  const mus=b('Música','musica',()=>{ musica.iniciar(); musica.alternar(); mus.classList.toggle('off',!musica.on); }); mus.classList.toggle('off',!musica.on);
  if(EN_MARCO) b('Volver al mapa','mapa',()=>{ Pausa.seguir(false); Voz.detener(); avisarSitio('aventuras'); });
  else b('Salir','casa',()=>{ Pausa.seguir(false); Voz.detener(); SFX.salida(); if(ACT_DE(S.id||'')) Estado.guardar(); ir('portada'); });
  v.addEventListener('click', e=>{ if(e.target===v) Pausa.seguir(); });
}
"""
r("function iniciar(){\n", piel_js + "function iniciar(){\n  pielSemilla();\n")
# VOZ ya no lleva la imagen del botón de madera; el pie ya no tiene ADELANTAR al lado del subtítulo
r("[['#btnMapa','btn_mapa'],['#pieVoz','btn_voz'],['#btnCasa','btn_casa']].forEach(", "[['#btnMapa','btn_mapa'],['#btnCasa','btn_casa']].forEach(")
# ADELANTAR: la semilla se muestra y se esconde igual que antes (hidden)

# 5) estilos: los generales de la piel de 2G-M02 y lo propio de este juego
css = entre(B, '/* ===== 08/12 · estética del prototipo 1 (1G-M01)', '@media (prefers-reduced-motion:reduce){.b,.b.llama,.b.suelta,.b.entra{animation:none!important;transition:none!important}}')
propias = ['.meta4{', '.resueltas{', '.saber{', '/* P1: el tablero', '.tablero{', '.tronco-fondo{', '.panelDieces{', '.alg.posado', '.vin3{']
css = '\n'.join(l for l in css.split('\n') if not any(l.startswith(p) for p in propias))
css = css.replace('/* ===== 08/12 · estética del prototipo 1 (1G-M01)', '/* ===== 9/12 · la misma piel que 2G-M02 (docentes, 08/12) · estética del prototipo 1 (1G-M01)')
css += """
/* 9/12 · lo propio de 1G-M02 */
header{display:none}
#escena .accion.b{position:absolute}
.c-adel{right:20px;top:176px}
.c-adel[hidden]{display:none}
#pausaVelo{top:0;height:640px}
#pausaVelo.on{display:grid}
#pausaVelo .hojaP{background:var(--papel);border:3px solid var(--contorno);border-radius:32px;padding:22px 34px 16px;display:grid;gap:18px;justify-items:center}
#pausaVelo .fila{display:flex;gap:44px;padding-bottom:54px}
#pausaVelo .hojaP>.b.grande{margin-bottom:34px}
#pausaVelo .b .etq{white-space:normal;width:max-content;max-width:110px;text-align:center}
footer{gap:0;justify-content:center}
#sub{font-size:max(24px, calc(18px / var(--s,1)));line-height:1.2;-webkit-line-clamp:3}
.consigna{top:40px}
.madera.btn-panel{font-family:"Playpen",sans-serif}
"""
s = s.replace('</body>', '<style>\n' + css + '\n</style>\n</body>', 1) if s.count('</body>') == 1 else s
assert css[:40] in s
A.write_text(s, encoding='utf-8')
print('listo:', A.name)
