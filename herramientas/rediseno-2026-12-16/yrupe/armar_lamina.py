#!/usr/bin/env python3
"""Lámina de propuestas para rediseñar a Yrupe, la garza de 2.º M1 (item 235, etapa 1).

    python3 armar_lamina.py <carpeta-de-garza.js> <carpeta-de-capturar.js> <salida.html>

Un solo HTML: las tiras WebP de cada propuesta, Kapi del kit, la Yrupe de hoy, las capturas y la fuente van en base64.
"""
import base64, json, pathlib, subprocess, sys, tempfile, html

AQUI = pathlib.Path(__file__).resolve().parent
RAIZ = AQUI.parents[2]
DIB, CAP, SALIDA = (pathlib.Path(p) for p in sys.argv[1:4])
MED = json.loads((DIB / 'medidas.json').read_text())


def dato(ruta, tipo='image/webp'):
    return f'data:{tipo};base64,' + base64.b64encode(pathlib.Path(ruta).read_bytes()).decode()


def webp(png, calidad=80):
    with tempfile.NamedTemporaryFile(suffix='.webp') as t:
        subprocess.run(['cwebp', '-quiet', '-q', str(calidad), '-m', '6', str(png), '-o', t.name], check=True)
        return dato(t.name)


kb = lambda b: f'{b / 1e3:.1f}'.replace('.', ',') + ' KB'
FUENTE = dato(RAIZ / 'modulos/recursos-1g-m01/fuentes/grandstander-700.woff2', 'font/woff2')
KAPI = dato(RAIZ / 'arte/kit/personajes/kapi-mira.webp')
HOY = RAIZ / 'modulos/recursos-2g-m01/img/yrupe.webp'
TATA = (RAIZ / 'arte/kit/personajes/tatarendy-posada.webp').stat().st_size

PROPS = [
    ('a', 'A · La serena', 'Garza blanca grande (<i>Ardea alba</i>)',
     'Esbelta y tranquila: cuello largo en S, pico largo amarillo y plumas nupciales que le caen sobre la cola. Mira con calma y sonríe; la que observa todo y lo cuenta de principio a fin.'),
    ('b', 'B · La curiosa', 'Garza blanca grande (<i>Ardea alba</i>)',
     'Compacta y vivaz: cuerpo redondo, cabeza grande, ojos enormes, pico más corto y pechera esponjosa. Es la más cercana a los chicos, con el mismo lenguaje que Tatarendy.'),
    ('c', 'C · La guardiana', 'Garza mora (<i>Ardea cocoi</i>)',
     'Segura y protectora: lomo gris, gorro negro con dos plumas largas, cuello blanco rayado y primarias oscuras al festejar. La vecina grande y sabia del estero.'),
]
CUADROS = MED['a']['cuadros']
N = len(CUADROS)
i = {c: k for k, c in enumerate(CUADROS)}
pos = lambda k: f'{k / (N - 1) * 100:.4f}% 0'

PANTALLAS = [('portada', 'Portada'), ('P1-01', 'P1-01 · Kapi llega a lo de Yrupe'), ('P4-03', 'P4-03 · ¡Una anécdota!')]

css = f'''
@font-face{{font-family:Grandstander;src:url({FUENTE}) format("woff2");font-weight:700}}
*{{box-sizing:border-box}}
body{{margin:0;background:#fdf6e6;color:#2f2a22;font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}}
main{{max-width:1500px;margin:0 auto;padding:28px 24px 60px}}
h1,h2,h3{{font-family:Grandstander,system-ui,sans-serif;font-weight:700;color:#24523e;margin:0 0 .4em}}
h1{{font-size:38px}} h2{{font-size:28px;margin-top:1.6em}} h3{{font-size:21px}}
p.lead{{max-width:900px;font-size:17px}}
.fila{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}}
.tarjeta{{background:#fff;border:2px solid #e6dcc6;border-radius:18px;padding:14px 16px}}
.tarjeta.antes{{background:#f6f0e2}}
.suelo{{position:relative;height:300px;border-radius:12px;overflow:hidden;background:linear-gradient(#fbe2b8 0 58%,#a9d36a 58%);display:flex;align-items:flex-end;justify-content:center;gap:0;padding-bottom:22px}}
.suelo::after{{content:"";position:absolute;left:0;right:0;bottom:0;height:22px;background:#94c45a}}
.suelo img,.suelo .spr{{position:relative;z-index:1}}
.sombra{{position:relative}}
.sombra::before{{content:"";position:absolute;left:12%;right:12%;bottom:-9px;height:18px;border-radius:50%;background:radial-gradient(ellipse,#24442585,#2444252e 64%,transparent 71%)}}
.spr{{background-repeat:no-repeat;background-size:{N * 100}% 100%;background-position:0 0}}
.suelo .k{{height:180px}} .suelo .hoy{{height:{180 * 436 / 464:.1f}px}} .suelo .y{{height:{180 * 500 / 464:.1f}px;margin-bottom:-{180 * 8 / 464:.1f}px}}
.k{{height:214px}}
.y{{height:{214 * 500 / 464:.1f}px;aspect-ratio:330/375;margin-bottom:-{214 * 8 / 464:.1f}px}}
.hoy{{height:{214 * 436 / 464:.1f}px}}
.dato{{font-size:14px;color:#5b5243;margin:.5em 0 0}}
.dato b{{color:#24523e}}
.anim{{display:flex;gap:14px;align-items:flex-end;flex-wrap:wrap}}
.anim figure{{margin:0;text-align:center;font-size:13px;color:#5b5243}}
.anim .spr{{height:230px;aspect-ratio:330/375;background-color:#f8f1e1;border-radius:12px}}
@media (prefers-reduced-motion:no-preference){{
 .habla{{animation:habla .76s steps(1,end) infinite}}
 .camina{{animation:camina .7s steps(1,end) infinite}}
}}
@keyframes habla{{0%{{background-position:{pos(i['habla-a'])}}}25%{{background-position:{pos(i['habla-b'])}}}50%{{background-position:{pos(i['habla-a'])}}}75%{{background-position:{pos(i['quieta'])}}}}}
@keyframes camina{{0%{{background-position:{pos(i['paso-a'])}}}50%{{background-position:{pos(i['paso-b'])}}}}}
.tira{{display:block;width:100%;height:auto;background:#f8f1e1;border-radius:10px;margin-top:8px}}
.escenas{{display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:start;margin-top:12px}}
.escenas img{{display:block;border-radius:10px;border:2px solid #e6dcc6;width:100%;height:auto}}
.escenas .v{{width:190px}}
.prop{{margin-top:34px;padding:20px;border-radius:22px;background:#fff;border:2px solid #e6dcc6}}
.linea{{font-size:17px;margin:.2em 0 .8em}}
table{{border-collapse:collapse;margin-top:8px;font-size:15px}}
td,th{{border-bottom:1px solid #e6dcc6;padding:6px 10px;text-align:left;vertical-align:top}}
th{{font-family:Grandstander,system-ui;color:#24523e;font-weight:700}}
.nota{{font-size:14px;color:#6b604e}}
'''


def spr(k, clase='', extra=''):
    return f'<div class="spr {clase}" style="background-image:url({TIRAS[k]});{extra}" role="img" aria-label="Yrupe, propuesta {k.upper()}"></div>'


TIRAS = {k: dato(DIB / f'yrupe-{k}.webp') for k, *_ in PROPS}
cuerpo = [f'<main><h1>Yrupe, la garza de 2.º M1 · tres propuestas</h1>',
          '<p class="lead">Isaac pidió que Yrupe quede a la altura de Kapi, Itá y Tatarendy. Las tres propuestas siguen el método de Tatarendy: dibujo en SVG con el trazo del kit (contorno marrón, color plano con un tono de sombra, ojo grande con brillo) y una tira WebP de 7 cuadros: quieta, habla A, habla B, paso A, paso B, picotea y festeja. '
          'Miden 94 unidades, como hoy al lado de Kapi (Kapi de pie = 100), y apoyan los dedos en el borde de abajo, centrados en las patas. La sombra de contacto es la del juego. Los textos docentes la llaman «la garza que mejor mira en el estero»: por eso las tres tienen ojos grandes y atentos.</p>',
          '<h2>Antes y propuestas, al lado de Kapi</h2><div class="fila">',
          f'<div class="tarjeta antes"><h3>Hoy</h3><div class="suelo"><img class="k sombra" src="{KAPI}" alt="Kapi"><img class="hoy" src="{dato(HOY)}" alt="Yrupe actual"></div>'
          f'<p class="dato">Un solo dibujo fijo de 242 × 431, {kb(HOY.stat().st_size)}. No tiene pose para hablar ni para caminar: el juego la balancea entera.</p></div>']
for k, titulo, especie, caracter in PROPS:
    cuerpo.append(f'<div class="tarjeta"><h3>{titulo}</h3><div class="suelo"><img class="k sombra" src="{KAPI}" alt="Kapi"><span class="sombra">{spr(k, "y")}</span></div>'
                  f'<p class="dato"><b>{especie}</b> · tira de 7 cuadros, <b>{kb(MED[k]["webp"])}</b></p></div>')
cuerpo.append('</div>')
cuerpo.append(f'<p class="nota">Peso de referencia: tatarendy-posada.webp, {kb(TATA)}. Cada tira tiene 7 cuadros de 330 × 375, en WebP sin pérdida con paleta de 64 colores. '
              f'Si se prefiere SVG, la tira entera pesa {kb(MED["a"]["svgz"])} a {kb(MED["c"]["svgz"])} con gzip (como la sirve GitHub Pages), aunque en disco ocupa {kb(MED["b"]["svg"])} a {kb(MED["c"]["svg"])}.</p>')

for k, titulo, especie, caracter in PROPS:
    m = MED[k]
    cuerpo.append(f'<section class="prop"><h2 style="margin-top:0">{titulo}</h2><p class="linea"><b>{especie}.</b> {caracter} <b>Peso: {kb(m["webp"])}</b> ({m["ancho"]} × {m["alto"]}, 7 cuadros).</p>')
    cuerpo.append('<div class="anim">'
                  f'<figure>{spr(k, "habla")}<figcaption>Hablando (sólo mientras suena su voz)</figcaption></figure>'
                  f'<figure>{spr(k, "camina")}<figcaption>Caminando (P1-03, va hacia Kapi)</figcaption></figure>'
                  f'<figure>{spr(k, "", "background-position:" + pos(i["picotea"]))}<figcaption>Picotea (saca el papel de la espalda)</figcaption></figure>'
                  f'<figure>{spr(k, "", "background-position:" + pos(i["festeja"]))}<figcaption>Festeja (P2-02 y P3-02)</figcaption></figure></div>')
    cuerpo.append(f'<img class="tira" src="{TIRAS[k]}" alt="Los 7 cuadros de la propuesta {k.upper()}"><p class="nota">Orden de la tira: {", ".join(CUADROS)}.</p>')
    for p, nombre in PANTALLAS:
        cuerpo.append(f'<h3 style="margin-top:18px">{html.escape(nombre)}</h3><div class="escenas">'
                      f'<img class="v" src="{webp(CAP / f"{k}-{p}-390.png")}" alt="{nombre} a 390 × 844">'
                      f'<img src="{webp(CAP / f"{k}-{p}-1366.png")}" alt="{nombre} a 1366 × 768"></div>')
    cuerpo.append('</section>')


# ---------- Versiones de Higgsfield (HF_N = carpeta de Nano Banana 3, HF_H = carpeta de Nano Banana 2) ----------
import os
HN, HH = os.environ.get('HF_N'), os.environ.get('HF_H')
if HN and HH:
    HN, HH = pathlib.Path(HN), pathlib.Path(HH)
    mN = json.loads((HN / 'out/yrupe-n-medidas.json').read_text()); mH = json.loads((HH / 'out/yrupe-h-medidas.json').read_text())
    TIRAS['n'] = dato(HN / 'out/yrupe-n.webp'); TIRAS['h'] = dato(HH / 'out/yrupe-h.webp')
    asp = {'n': '{}/{}'.format(*mN['cuadro']), 'h': '{}/{}'.format(*mH['cuadro'])}
    def miniatura(ruta, fondo_blanco=False):
        with tempfile.TemporaryDirectory() as t:
            o = pathlib.Path(t) / 'm.png'
            subprocess.run(['python3', '-I', '-c', 'import sys;from PIL import Image;im=Image.open(sys.argv[1]).convert("RGBA");im.thumbnail((360,480));im.save(sys.argv[2])', str(ruta), str(o)], check=True)
            return webp(o, 82)
    cuerpo.append('<section class="prop"><h2 style="margin-top:0">Versiones de Higgsfield</h2>'
        '<p class="linea">Pedido de Isaac: probar también con Higgsfield, con los dibujos del kit como referencia de estilo. Primero se generó con Nano Banana 2 y después, por indicación de Isaac, con <b>Nano Banana 3</b> (fondo transparente, Kapi, Tatarendy e Itá como referencias). '
        '<b>Créditos:</b> Nano Banana 2, 15 (de 704,65 a 689,65: 3 versiones y 7 ediciones a 1,5); Nano Banana 3, 6 (de 9000 a 8994: 3 versiones y 5 ediciones a 0,5 y una separación en capas a 2). En total, 21 créditos. Entre las dos tandas el saldo de la cuenta pasó de 689,65 a 9000; no fue por este trabajo.</p>')
    cuerpo.append('<h3>Nano Banana 3 · tres versiones (se eligió N1)</h3><div class="fila" style="grid-template-columns:repeat(3,minmax(0,1fr))">')
    for f_, t_ in [('n1', 'N1 · Garza blanca grande (<i>Ardea alba</i>), cabeza grande y ojos de Kapi. <b>Elegida.</b>'), ('n2', 'N2 · Garza mora (<i>Ardea cocoi</i>), gorro negro y lomo gris; la más fiel a la especie.'), ('n3', 'N3 · Garza blanca redonda, de peluche; se aleja de la silueta de garza.')]:
        cuerpo.append(f'<div class="tarjeta"><div class="suelo" style="height:320px;background:#f1ead8"><img style="height:290px;position:relative;z-index:1" src="{miniatura(HN / (f_ + ".png"))}" alt=""></div><p class="dato">{t_}</p></div>')
    cuerpo.append('</div><h3 style="margin-top:18px">Nano Banana 2 · tres versiones (se eligió H1)</h3><div class="fila" style="grid-template-columns:repeat(3,minmax(0,1fr))">')
    for f_, t_ in [('v1', 'H1 · Garza blanca grande esbelta, pico largo, ojos chicos. <b>Elegida.</b>'), ('v2', 'H2 · Garza mora; mira a la derecha.'), ('v3', 'H3 · Garza blanca redonda, de frente.')]:
        cuerpo.append(f'<div class="tarjeta"><div class="suelo" style="height:320px;background:#f1ead8"><img style="height:290px;position:relative;z-index:1" src="{miniatura(HH / (f_ + ".png"))}" alt=""></div><p class="dato">{t_}</p></div>')
    cuerpo.append('</div><h3 style="margin-top:18px">Al lado de Kapi, con las SVG</h3><div class="fila">')
    for k_, nom, m_ in [('a', 'A · SVG', MED['a']), ('n', 'N · Nano Banana 3', mN), ('h', 'H · Nano Banana 2', mH)]:
        alto = 180 * (m_['cuadro'][1] / (310 if k_ == 'n' else 315 if k_ == 'h' else 327)) * 436 / 464 if k_ != 'a' else None
        estilo = f'height:{alto:.1f}px;aspect-ratio:{asp[k_]};flex-shrink:0;margin-bottom:0' if alto else ''
        cuerpo.append(f'<div class="tarjeta"><h3>{nom}</h3><div class="suelo"><img class="k sombra" src="{KAPI}" alt="Kapi"><span class="sombra">{spr(k_, "y", estilo)}</span></div><p class="dato">tira de 7 cuadros, <b>{kb(m_["webp"])}</b></p></div>')
    cuerpo.append('</div>')
    for k_, nom, m_, linea in [('n', 'N · Nano Banana 3 (garza blanca, N1)', mN, 'La más cercana al acabado de Kapi: ojos grandes con brillo, contorno marrón y sombra crema. Habla A es una edición con el pico abierto (el cuerpo queda idéntico al de la quieta); habla B se armó con las capas de Layer Separation (cabeza, cuello, cuerpo y patas), girando sólo la cabeza 4°, sin redibujar. Picotea salió más chica y se igualó por el ancho de los pies.'),
                               ('h', 'H · Nano Banana 2 (garza blanca, H1)', mH, 'Más esbelta y realista, con ojos chicos: menos parecida a Kapi. El fondo blanco se recortó por relleno desde los bordes. En el paso B el cuerpo baja un poco (la edición salió con los pies más altos).')]:
        cuerpo.append(f'<h3 style="margin-top:26px">{nom}</h3><p class="linea">{linea} <b>Peso: {kb(m_["webp"])}</b> ({m_["ancho"]} × {m_["alto"]}, 7 cuadros, WebP sin pérdida con 20 colores).</p>')
        a_ = asp[k_]
        cuerpo.append('<div class="anim">'
            f'<figure>{spr(k_, "habla", "aspect-ratio:" + a_)}<figcaption>Hablando (sólo mientras suena su voz)</figcaption></figure>'
            f'<figure>{spr(k_, "camina", "aspect-ratio:" + a_)}<figcaption>Caminando</figcaption></figure>'
            f'<figure>{spr(k_, "", "aspect-ratio:" + a_ + ";background-position:" + pos(i["picotea"]))}<figcaption>Picotea</figcaption></figure>'
            f'<figure>{spr(k_, "", "aspect-ratio:" + a_ + ";background-position:" + pos(i["festeja"]))}<figcaption>Festeja</figcaption></figure></div>')
        cuerpo.append(f'<img class="tira" src="{TIRAS[k_]}" alt="Los 7 cuadros de la versión {k_.upper()}">')
        if k_ == 'n':
            cuerpo.append('<p class="nota">Capas de Layer Separation (cabeza, cuello, cuerpo, patas): con ellas el juego puede mover sólo la cabeza mientras suena la voz.</p><div class="anim">'
                + ''.join(f'<figure><img style="height:150px;background:#f8f1e1;border-radius:10px" src="{miniatura(HN / n_)}" alt=""><figcaption>{c_}</figcaption></figure>' for n_, c_ in [('sep-base.png', 'cabeza'), ('sep-0.png', 'cuello'), ('sep-1.png', 'cuerpo'), ('sep-2.png', 'patas')]) + '</div>')
        for p, nombre in PANTALLAS:
            cuerpo.append(f'<h3 style="margin-top:18px">{html.escape(nombre)}</h3><div class="escenas">'
                          f'<img class="v" src="{webp(CAP / f"{k_}-{p}-390.png")}" alt="{nombre} a 390 × 844">'
                          f'<img src="{webp(CAP / f"{k_}-{p}-1366.png")}" alt="{nombre} a 1366 × 768"></div>')
    cuerpo.append('</section>')

cuerpo.append('<section class="prop"><h2 style="margin-top:0">Hoy, en las mismas escenas</h2>')
for p, nombre in PANTALLAS:
    cuerpo.append(f'<h3 style="margin-top:18px">{html.escape(nombre)}</h3><div class="escenas"><img class="v" src="{webp(CAP / f"antes-{p}-390.png")}" alt=""><img src="{webp(CAP / f"antes-{p}-1366.png")}" alt=""></div>')
cuerpo.append('</section>')

ESCENAS = [
    ('Portada', 'quieta (234 de alto)', 'Al lado de Kapi que saluda.'),
    ('P1-01', 'quieta, susto breve y hablando', 'Diálogo con Kapi embarrado.'),
    ('P1-02', 'no aparece', 'Kapi cuenta la aventura; Yrupe sólo en la voz.'),
    ('P1-03', 'hablando, caminando y picotea', 'Camina hacia Kapi (de 940 a 735) y le saca el papel de la espalda con el pico.'),
    ('P2-01', 'quieta', 'Título de la actividad 2.'),
    ('P2-02', 'quieta en ventanita y festeja', 'Ventanita al costado de la bandeja; festeja al ordenar bien.'),
    ('P3-02', 'quieta en pedestal, hablando y festeja', 'Cuenta su versión; festeja cuando la eligen.'),
    ('P4-02', 'quieta en ventanita', 'Pasillo derecho.'),
    ('P4-03, P5-04 y fin', 'quieta (200 de alto)', 'Cierres, lejos de CONTINUAR.'),
    ('P4 · tarjeta c7', 'quieta, chica (88 de alto)', '«Kapi llega a la casa de Yrupe».'),
    ('Tablet parada', 'quieta', 'Hay ajustes de posición propios para Yrupe (margin-top −36 px). Como el dibujo nuevo es más ancho, en la lámina se corrió 34 px hacia adentro.'),
]
cuerpo.append('<section class="prop"><h2 style="margin-top:0">Dónde aparece Yrupe en 2.º M1 (para la integración)</h2><table><tr><th>Pantalla</th><th>Poses</th><th>Notas</th></tr>'
              + ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in ESCENAS) + '</table>'
              '<p class="nota">Hoy el juego carga <code>recursos-2g-m01/img/yrupe.webp</code> como un único dibujo (<code>bichoIMG</code>, alto = w). Para integrar hace falta pasar a la tira: un recorte por cuadro, como las poses de Kapi, y cambiar de cuadro según <code>.habla</code>, <code>.camina</code> y <code>.festeja</code>. Con movimiento reducido queda el primer cuadro.</p></section></main>')

SALIDA.parent.mkdir(parents=True, exist_ok=True)
SALIDA.write_text(f'<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Yrupe · propuestas</title><style>{css}</style></head><body>{"".join(cuerpo)}</body></html>')
print(SALIDA, f'{SALIDA.stat().st_size / 1e6:.2f} MB')
