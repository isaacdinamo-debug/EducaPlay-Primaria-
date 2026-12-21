#!/usr/bin/env python3
"""Lámina antes y después de la Yrupe nueva en 2.º M1 (item 235, etapa 2).

    python3 armar_integracion.py <antes> <despues> <gifs> <salida.html> [pruebas.txt]

<antes> y <despues>: capturas de capturar_integracion.js (<momento>-<ancho>.png). <gifs>: yrupe-habla-juego.gif y
yrupe-habla-tira.gif. pruebas.txt: una línea por prueba. Todo queda dentro del HTML.
"""
import base64, html, pathlib, subprocess, sys, tempfile

AQUI = pathlib.Path(__file__).resolve().parent
RAIZ = AQUI.parents[2]
ANTES, DESPUES, GIFS, SALIDA = (pathlib.Path(p) for p in sys.argv[1:5])
PRUEBAS = pathlib.Path(sys.argv[5]).read_text(encoding='utf-8').strip().splitlines() if len(sys.argv) > 5 else []


def dato(ruta, tipo='image/webp'):
    return f'data:{tipo};base64,' + base64.b64encode(pathlib.Path(ruta).read_bytes()).decode()


def webp(png, calidad=78):
    with tempfile.NamedTemporaryFile(suffix='.webp') as t:
        subprocess.run(['cwebp', '-quiet', '-q', str(calidad), '-m', '6', str(png), '-o', t.name], check=True)
        return dato(t.name)


kb = lambda b: f'{b / 1e3:.1f}'.replace('.', ',') + ' KB'
FUENTE = dato(RAIZ / 'modulos/recursos-1g-m01/fuentes/grandstander-700.woff2', 'font/woff2')
TIRA = RAIZ / 'modulos/recursos-2g-m01/img/yrupe-tira.webp'
MOMENTOS = [('portada', 'portada', 'Portada'), ('P1-01-habla', 'P1-01-habla', 'P1-01 · Yrupe habla (pico)'),
            ('P1-03-camina', 'P1-03-camina', 'P1-03 · camina hacia Kapi'), ('P1-03-picotea', None, 'P1-03 · le saca el papel con el pico'),
            ('P2-02', 'P2-02', 'P2-02 · ventanita'), ('P3-02', 'P3-02', 'P3-02 · pedestal de las versiones'),
            ('P4-03', 'P4-03', 'P4-03 · ¡Una anécdota!'), ('fin', 'fin', 'Final')]

css = f'''@font-face{{font-family:Grandstander;src:url({FUENTE}) format("woff2");font-weight:700}}
*{{box-sizing:border-box}} body{{margin:0;background:#fdf6e6;color:#2f2a22;font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}}
main{{max-width:1500px;margin:0 auto;padding:28px 24px 60px}}
h1,h2,h3{{font-family:Grandstander,system-ui,sans-serif;font-weight:700;color:#24523e;margin:0 0 .4em}} h1{{font-size:36px}} h2{{font-size:26px;margin-top:1.4em}} h3{{font-size:19px;margin-top:1.2em}}
.par{{display:grid;grid-template-columns:1fr 1fr;gap:14px}} .par figure{{margin:0}} figcaption{{font-size:13px;color:#6b604e;margin-top:4px}}
.par img{{width:100%;height:auto;border-radius:10px;border:2px solid #e6dcc6;display:block}}
.cel{{display:grid;grid-template-columns:repeat(2,190px);gap:10px}} .fila{{display:grid;grid-template-columns:400px 1fr;gap:18px;align-items:start}}
.gifs{{display:flex;gap:18px;flex-wrap:wrap;align-items:flex-end}} .gifs img{{border-radius:12px;border:2px solid #e6dcc6;background:#f8f1e1}}
.tira{{width:100%;height:auto;background:#f8f1e1;border-radius:10px}} ul{{padding-left:20px}} .nota{{font-size:14px;color:#6b604e}}
.vacio{{display:grid;place-items:center;aspect-ratio:390/844;border:2px dashed #e6dcc6;border-radius:10px;color:#9a8f7c;font-size:13px;padding:8px;text-align:center}}
'''
cuerpo = ['<main><h1>Yrupe nueva en 2.º M1 · antes y después</h1>',
          '<p>Isaac eligió H1, la garza blanca esbelta de Nano Banana 2. Quedó integrada en todas sus escenas como una tira de 7 cuadros '
          '(quieta, habla A, habla B, paso A, paso B, picotea, festeja). Mide lo mismo que la Yrupe de antes al lado de Kapi, tiene los pies centrados '
          f'y la sombra de contacto del juego ajustada a las patas. La tira pesa <b>{kb(TIRA.stat().st_size)}</b> (2478 × 406, WebP sin pérdida con 20 colores): '
          'se exportó con la garza a 400 px de alto, cerca de los 431 px del dibujo fijo anterior, para que no se vea borrosa en pantallas retina (la tira de la lámina medía 315 px y pesaba 19,2 KB). '
          'El recorte se revisó con zoom sobre el atardecer de Sol del palmar: el borde semitransparente toma el marrón del contorno y no queda ningún píxel claro (halo) alrededor.</p>',
          '<h2>Hablando</h2><p class="nota">El pico se abre y se cierra sólo mientras suena su voz (clase .habla, la que pone el motor). Con movimiento reducido queda el primer cuadro.</p><div class="gifs">'
          f'<figure style="margin:0"><img src="{dato(GIFS / "yrupe-habla-juego.gif", "image/gif")}" height="260" alt="Yrupe hablando en el juego"><figcaption>En el juego (P1-01, 1366 × 768)</figcaption></figure>'
          f'<figure style="margin:0"><img src="{dato(GIFS / "yrupe-habla-tira.gif", "image/gif")}" height="260" alt="Cuadros de habla"><figcaption>Los cuadros de habla de la tira</figcaption></figure></div>',
          f'<h3>La tira</h3><img class="tira" src="{dato(TIRA)}" alt="Los 7 cuadros de Yrupe">']
for clave, antes, titulo in MOMENTOS:
    cuerpo.append(f'<h2>{html.escape(titulo)}</h2><div class="fila"><div class="cel">')
    for lado, carp, k in (('Antes', ANTES, antes), ('Después', DESPUES, clave)):
        p = carp / f'{k}-390.png' if k else None
        cuerpo.append(f'<figure style="margin:0"><img style="width:100%;border-radius:10px;border:2px solid #e6dcc6" src="{webp(p)}" alt=""><figcaption>{lado} · 390 × 844</figcaption></figure>' if p and p.exists()
                      else f'<div class="vacio">{lado}: no había pose de picotear</div>')
    cuerpo.append('</div><div class="par">')
    for lado, carp, k in (('Antes', ANTES, antes), ('Después', DESPUES, clave)):
        p = carp / f'{k}-1366.png' if k else None
        cuerpo.append(f'<figure><img src="{webp(p)}" alt=""><figcaption>{lado} · 1366 × 768</figcaption></figure>' if p and p.exists()
                      else f'<figure><div class="vacio" style="aspect-ratio:1366/768">{lado}: no había pose de picotear</div></figure>')
    cuerpo.append('</div></div>')
if PRUEBAS:
    cuerpo.append('<h2>Pruebas</h2><ul>' + ''.join(f'<li>{html.escape(l)}</li>' for l in PRUEBAS) + '</ul>')
cuerpo.append('</main>')
SALIDA.parent.mkdir(parents=True, exist_ok=True)
SALIDA.write_text(f'<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Yrupe · integración</title><style>{css}</style></head><body>{"".join(cuerpo)}</body></html>', encoding='utf-8')
print(SALIDA, f'{SALIDA.stat().st_size / 1e6:.2f} MB')
