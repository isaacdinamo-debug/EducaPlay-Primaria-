#!/usr/bin/env python3
"""Lámina autocontenida de la vuelta 2 (común): antes y después, a 390 y 1366 (y 1024), y el peso hasta el primer botón.
Uso: python3 lamina.py <dir antes> <dir después> <pb antes.json> <pb después.json> <salida.html>"""
import sys, os, io, json, base64, html
from PIL import Image
A, D, PA, PD, OUT = sys.argv[1:6]
def img(f, ancho=560):
    im = Image.open(f).convert('RGB'); im = im.resize((ancho, round(im.height * ancho / im.width)))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=80); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
filas = []
for nombre in sorted(os.listdir(D)):
    if not nombre.endswith('.png') or not os.path.exists(os.path.join(A, nombre)): continue
    j, w, *_ = nombre[:-4].split('-', 2)[0:2] + [nombre]
    filas.append(f'<figure><figcaption>{html.escape(nombre[:-4])}</figcaption><div class="par"><div><b>antes</b><img src="{img(os.path.join(A, nombre))}"></div><div><b>después</b><img src="{img(os.path.join(D, nombre))}"></div></div></figure>')
pa, pd = json.load(open(PA)), json.load(open(PD))
t = ''.join(f'<tr><td>{k}</td><td>{pa[k]["kbHastaBoton"]} KB</td><td>{pd[k]["kbHastaBoton"]} KB</td><td>{pd[k]["kbHastaBoton"] - pa[k]["kbHastaBoton"]:+.1f} KB</td><td>{pa[k]["msBoton"]} → {pd[k]["msBoton"]} ms</td></tr>' for k in pd)
open(OUT, 'w').write(f'''<!doctype html><html lang="es-AR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Loop de diseño · vuelta 2 · común</title>
<style>body{{font:16px/1.4 system-ui,sans-serif;margin:24px;background:#faf6ea;color:#1f2a1c}}h1{{font-size:24px}}h2{{font-size:20px;margin-top:32px}}
table{{border-collapse:collapse}}td,th{{border:1px solid #cbbf9f;padding:6px 10px;text-align:right}}td:first-child{{text-align:left}}
figure{{margin:18px 0}}figcaption{{font-weight:700;margin-bottom:6px}}.par{{display:flex;gap:12px;flex-wrap:wrap}}.par>div{{flex:1 1 300px}}.par img{{width:100%;border:1px solid #cbbf9f;border-radius:6px}}</style>
<h1>Loop de diseño · vuelta 2 · común (21/12/2026)</h1>
<p>Antes: main local 74c369d (los seis juegos cerrados). Después: la rama común de la vuelta 2. Sólo lo común; ningún texto nuevo.</p>
<ol><li>Franja de arriba en computadora: en 2.º M1 el cielo de la casa de Yrupe sigue hacia arriba en la franja (planos 1 y 2, también al acercarse la cámara), a 1366 y a 1024.</li>
<li>Peso hasta el primer botón: la apertura (js/apertura.js y la de cada juego, también la de 1.º M3) se pide después de la portada (js/tarde.js; 2.º M1 ya traía su propia carga diferida). Lo que se ve no cambia.</li>
<li>Celular acostado (844 × 390): a los lados del escenario de 2.º, el borde del lienzo en espejo en vez de franjas borrosas.</li>
<li>Hoja de PAUSA con el celular en 2.º M1 y 2.º M3: los rótulos ya no se enciman (como 2.º M2).</li>
<li>1366 × 768: sin la línea oscura de 1 px entre la franja de cielo y la escena (tormenta de 2.º M1, 2.º M3 P2-01).</li>
<li>1.º M3 con el celular parado: la nube baja de la izquierda ya no parece un segundo sol.</li></ol>
<h2>Peso hasta que se ve COMENZAR (perfil nuevo, 3G rápido: 1,6 Mbps y 150 ms)</h2>
<table><tr><th>juego · ancho</th><th>antes</th><th>después</th><th>diferencia</th><th>botón a</th></tr>{t}</table>
<h2>Antes y después</h2>{''.join(filas)}</html>''')
print(OUT, len(filas), 'pares')
