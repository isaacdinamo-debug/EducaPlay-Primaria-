#!/usr/bin/env python3
"""Arma herramientas/cambios-2-12/INFORME.html: cambio por cambio, qué se hizo, cómo y capturas antes/después
(acostado y parado). Las capturas salen de capturar.js (PNG) y acá se pasan a WebP livianas.
  python3 herramientas/cambios-2-12/armar_informe.py   (con Pillow)"""
import json, pathlib, html
from PIL import Image
AQUI = pathlib.Path(__file__).resolve().parent
CAP = AQUI / 'capturas'
for png in CAP.glob('*/*.png'):
    im = Image.open(png).convert('RGB'); im.thumbnail((900, 900)); im.save(png.with_suffix('.webp'), quality=72, method=6); png.unlink()
def par(nombre, cual='ambas'):
    celdas = []
    for o, et in (('h', 'acostado'), ('v', 'parado')):
        for lado in ('antes', 'despues'):
            f = CAP / lado / f'{nombre}-{o}.webp'
            celdas.append(f'<figure><img loading="lazy" src="capturas/{lado}/{nombre}-{o}.webp" alt=""><figcaption>{"Antes" if lado=="antes" else "Después"} · {et}</figcaption></figure>' if f.exists() else f'<figure class="sin"><figcaption>{"Antes" if lado=="antes" else "Después"} · {et}: sin captura</figcaption></figure>')
    return '<div class="caps">' + ''.join(celdas) + '</div>'
D = json.loads((AQUI / 'informe.json').read_text())
filas = []
for c in D['cambios']:
    caps = ''.join(par(n) for n in c.get('capturas', []))
    filas.append(f'<tr><td class="n">{c["n"]}</td><td><b>{html.escape(c["que"])}</b></td><td class="est {c["estado"]}">{ {"hecho":"Hecho","parcial":"Hecho, con nota","no":"No se tocó"}[c["estado"]] }</td><td>{c["como"]}{caps}</td></tr>')
otros = ''.join(f'<li>{x}</li>' for x in D['pruebas'])
dif = ''.join(f'<li>{x}</li>' for x in D['diferencias'])
rec = ''.join(f'<tr><td>{html.escape(a)}</td><td>{html.escape(b)}</td><td>{html.escape(c)}</td></tr>' for a, b, c in D['recorrido'])
var = ''.join(f'<figure><img src="arte/{f}" alt=""><figcaption>{html.escape(t)}</figcaption></figure>' for f, t in D['variantes'])
(AQUI / 'INFORME.html').write_text(f'''<!doctype html><html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cambios 2/12 · 1G-M01</title><style>
:root{{--t:#2b2b2b;--s:#6b5b4b;--l:#e2d6c2;--p:#fffbf2;--ok:#4f7f3a;--warn:#b8861b}}
body{{margin:0;font:16px/1.5 system-ui,sans-serif;color:var(--t);background:var(--p)}}main{{max-width:1300px;margin:auto;padding:16px}}
h1{{margin:.2em 0}}table{{border-collapse:collapse;width:100%}}td,th{{border:1px solid var(--l);padding:8px;vertical-align:top;text-align:left}}
td.n{{font-weight:700;width:2em}}.est{{white-space:nowrap;font-weight:700}}.est.hecho{{color:var(--ok)}}.est.parcial{{color:var(--warn)}}.est.no{{color:var(--s)}}
.caps{{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}}figure{{margin:0}}figure img{{width:100%;border:1px solid var(--l);border-radius:6px;background:#fff}}
figcaption{{font-size:12px;color:var(--s)}}.var{{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}}.var img{{background:#e8ebd6}}
@media(max-width:800px){{.caps,.var{{grid-template-columns:1fr 1fr}}td{{display:block}}}}</style></head><body><main>
<h1>Cambios de los docentes del 2/12 · 1G-M01 «Tesoros en el Iberá»</h1>
<p>{D["intro"]}</p>
<h2>Cambio por cambio</h2><table><tr><th>N.º</th><th>Pedido</th><th>Estado</th><th>Cómo · capturas (antes / después, acostado 844×390 y parado 390×844)</th></tr>{"".join(filas)}</table>
<h2>Ceibo y pindó (Higgsfield, GPT Image 2.5 sobre el árbol R08 y la palmera actuales)</h2><p>{D["variantes_txt"]}</p><div class="var">{var}</div>
<h2>Recorrido del módulo 1 frente a la referencia, consigna por consigna</h2><table><tr><th>Pantalla</th><th>Referencia (juego de los docentes)</th><th>Sitio</th></tr>{rec}</table>
<h2>Diferencias que quedan</h2><ul>{dif}</ul>
<h2>Pruebas</h2><ul>{otros}</ul>
</main></body></html>''', encoding='utf-8')
print('INFORME.html listo')
