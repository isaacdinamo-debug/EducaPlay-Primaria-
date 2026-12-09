#!/usr/bin/env python3
"""2G-M01: le pone la «piel» del prototipo 1 que los docentes armaron el 08/12 para 2G-M02 (mismo motor de 2.º):
botonera semilla con su nombre (PAUSAR, SONIDO, VOZ, AYUDA con la cabeza de Kapi), botones de acción semilla
(LISTO, CONTINUAR… abajo a la derecha), menú de pausa del prototipo 1, consigna en hoja de cuaderno y letra Playpen.
Se copian del 2G-M02 las mismas piezas (sprite de semillas, #controles, boton(), pausar() y el bloque de estilos
generales); las posiciones propias de las pantallas de 2G-M02 no se copian. Se corre una sola vez sobre el HTML.
Uso: python3 herramientas/modulos-docentes-12-09/piel_semilla_2g01.py"""
import pathlib, re
M = pathlib.Path(__file__).resolve().parents[2] / 'modulos'
A = M / '2G-M01-cuidado-con-el-tronco-que-respira.html'
B = (M / '2G-M02-mision-en-las-alturas.html').read_text(encoding='utf-8')
s = A.read_text(encoding='utf-8')
assert 'BOTONES-SEMILLA' not in s, 'ya tiene la piel'

def entre(t, ini, fin, incl_fin=True):
    i = t.index(ini); j = t.index(fin, i) + (len(fin) if incl_fin else 0)
    return t[i:j]

# 1) sprite de las semillas, al principio del body
sprite = entre(B, '<!-- BOTONES-SEMILLA -->', '<!-- /BOTONES-SEMILLA -->')
s = s.replace('<body>\n<div id="wrap">', '<body>\n' + sprite + '\n<div id="wrap">', 1)

# 2) la cabecera de botones de madera pasa a la botonera semilla (mismos id: el código sigue igual)
ini = s.index('  <header>\n    <button class="madera" id="btnPausa"'); fin = s.index('  </header>\n', ini) + len('  </header>\n')
controles = entre(B, '  <!-- 08/12 · estética del prototipo 1', '  </div>\n  <main id="escena"', incl_fin=False)
controles = controles.replace('<h1>Misión en las alturas</h1>', '<h1>¡Cuidado con el tronco que respira!</h1>')
controles = controles.replace('<!-- 08/12 · estética del prototipo 1', '<!-- 9/12 (como 2G-M02, 08/12) · estética del prototipo 1')
s = s[:ini] + controles + '  </div>\n' + s[fin:]

# 3) botones de acción «semilla»
ini = s.index('const POS_BTN = {'); fin = s.index('\n}\n', s.index('function boton(', ini)) + 3
bot = entre(B, 'const POS_BTN = {', "addEventListener('pointerup', soltarB); addEventListener('pointercancel', soltarB);")
# rótulos propios de 2G-M01
bot = bot.replace("  casa:'<svg class=\"sem\" aria-hidden=\"true\" viewBox=\"0 0 383 443\"><use href=\"#i-casa\"/></svg>'\n};",
  "  casa:'<svg class=\"sem\" aria-hidden=\"true\" viewBox=\"0 0 383 443\"><use href=\"#i-casa\"/></svg>',\n"
  "  oir:'<svg class=\"sem\" aria-hidden=\"true\" viewBox=\"0 0 383 443\"><use href=\"#i-oir\"/></svg>'\n};")
assert "oir:'<svg" in bot
bot = bot.replace("'VOLVER AL MAPA':['mapa',''] };", "'VOLVER AL MAPA':['mapa',''],\n  /* 9/12 · rótulos de 2G-M01 */ ESCUCHAR:['oir','laguna grande llama','der'], 'ESCUCHAR DE NUEVO':['oir','',''], CONTAR:['oir','laguna grande llama',''],"
                  " 'PROBAR OTRA':['reiniciar','',''], REINTENTAR:['reiniciar','grande',''], ELEGIR:['listo','',''] };", 1)
assert 'REINTENTAR' in bot
s = s[:ini] + bot + '\n' + s[fin:]

# 4) menú de pausa del prototipo 1
ini = s.index('function pausar(){'); fin = s.index('function cerrarPausa(){', ini)
s = s[:ini] + entre(B, 'function pausar(){', 'function cerrarPausa(){', incl_fin=False) + s[fin:]

# 5) VOZ ya no lleva la imagen del botón de madera
s = s.replace("  [['#btnVoz','btn_voz']].forEach(([s,k])=>{ const b=$(s); b.querySelector('svg')?.remove(); b.insertAdjacentHTML('afterbegin',`<img src=\"${IMG[k]}\" alt=\"\">`); });\n", '')

# 6) estilos generales de la piel (sin las posiciones propias de las pantallas de 2G-M02)
css = entre(B, '/* ===== 08/12 · estética del prototipo 1 (1G-M01)', '@media (prefers-reduced-motion:reduce){.b,.b.llama,.b.suelta,.b.entra{animation:none!important;transition:none!important}}')
propias = ['.meta4{', '.resueltas{', '.saber{', '/* P1: el tablero', '.tablero{', '.tronco-fondo{', '.panelDieces{', '.alg.posado', '.vin3{']
css = '\n'.join(l for l in css.split('\n') if not any(l.startswith(p) for p in propias))
css = css.replace('/* ===== 08/12 · estética del prototipo 1 (1G-M01)', '/* ===== 9/12 · la misma piel que 2G-M02 (docentes, 08/12) · estética del prototipo 1 (1G-M01)')
s = s.replace('</style>\n</body>', '\n' + css + '\n</style>\n</body>', 1) if '</style>\n</body>' in s else s.replace('</body>', '<style>\n' + css + '\n</style>\n</body>', 1)
A.write_text(s, encoding='utf-8')
print('listo:', A.name)
