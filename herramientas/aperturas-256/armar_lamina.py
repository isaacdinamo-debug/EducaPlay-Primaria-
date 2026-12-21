#!/usr/bin/env python3
"""Lámina de antes y después de una tanda de aperturas (item 256). Autocontenida: todas las imágenes van adentro.

  python3 herramientas/aperturas-256/armar_lamina.py <tanda> <carpeta de capturas> <datos.json> <salida/index.html>

La carpeta de capturas trae, por apertura, los cuadros sacados del juego real con capturar.js (<clave>-1366/, <clave>-390/,
cada una con tiempos.json) y las fotos de «antes» (antes-*.png). datos.json dice qué mostrar de cada apertura."""
import base64, io, json, sys
from pathlib import Path
from PIL import Image

TANDA, CAP, DATOS, SALIDA = sys.argv[1], Path(sys.argv[2]), json.loads(Path(sys.argv[3]).read_text('utf-8')), Path(sys.argv[4])

def uri(datos, tipo): return f'data:image/{tipo};base64,' + base64.b64encode(datos).decode()

def foto(ruta, ancho, q=72):
    im = Image.open(ruta).convert('RGB'); im = im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=5); return uri(b.getvalue(), 'webp'), im.size

def cuadros(clave, w):
    d = CAP / 'cap' / f'{clave}-{w}'; ts = json.loads((d / 'tiempos.json').read_text())
    return [(d / f'{i:04d}.jpg', t, pl) for i, (t, pl) in enumerate(ts)]

def animado(clave, w, ancho, q=46, paso=1):
    cs = cuadros(clave, w)[::paso]; ims, dur = [], []   # paso: uno de cada tantos cuadros, para las aperturas largas
    for i, (f, t, _) in enumerate(cs):
        im = Image.open(f).convert('RGB'); ims.append(im.resize((ancho, round(im.height * ancho / im.width)), Image.BILINEAR))
        dur.append(max(40, (cs[i + 1][1] - t) if i + 1 < len(cs) else 1500))
    b = io.BytesIO(); ims[0].save(b, 'WEBP', save_all=True, append_images=ims[1:], duration=dur, loop=0, quality=q, method=3, minimize_size=False)
    return uri(b.getvalue(), 'webp'), ims[0].size, cs[-1][1] / 1000, len(b.getvalue())

def del_plano(clave, w, plano, donde=.6):
    """el cuadro que cae al 60 % de lo que dura ese plano"""
    cs = [c for c in cuadros(clave, w) if c[2] == str(plano)]
    if not cs: raise SystemExit(f'{clave}-{w}: no hay cuadros del plano {plano}')
    return cs[min(len(cs) - 1, int(len(cs) * donde))][0]

def par(antes, despues, ancho, pie):
    a, _ = foto(antes, ancho); d, _ = foto(despues, ancho)
    return f'''<figure class="par {'v' if ancho < 400 else 'h'}"><div><span class="et antes">Antes</span><img src="{a}" alt="Antes: {pie}"></div>
<div><span class="et">Después</span><img src="{d}" alt="Después: {pie}"></div><figcaption>{pie}</figcaption></figure>'''

partes, indice, pesos = [], [], []
for ap in DATOS['aperturas']:
    k = ap['clave']; indice.append((k, ap['corto']))
    h, tam_h, seg, b1 = animado(k, 1366, 560, 40, ap.get('paso', 1)); v, tam_v, _, b2 = animado(k, 390, 200, 40, ap.get('paso', 1))
    pesos.append((ap['corto'], b1 + b2))
    pares = ''.join(par(CAP / p['antes'], del_plano(k, p['w'], p['plano'], p.get('donde', .6)) if 'plano' in p else CAP / p['despues'], 660 if p['w'] > 600 else 300, p['pie']) for p in ap['pares'])
    tira = ''.join(f'<figure><img src="{foto(del_plano(k, 1366, n, *resto), 330, 66)[0]}" alt="Plano {t}"><figcaption>{t}</figcaption></figure>' for n, t, *resto in ap['planos'])
    partes.append(f'''<section id="{k}"><h2><i>{ap['n']}</i>{ap['titulo']}</h2><p class="bajada">{ap['bajada']}</p>
<div class="cine"><figure><img src="{h}" width="{tam_h[0]}" height="{tam_h[1]}" alt="La apertura corriendo en el juego, apaisada"><figcaption>En el juego, a 1366 px · {seg:.0f} s con las voces de siempre (acá no suenan)</figcaption></figure>
<figure class="cel"><img src="{v}" width="{tam_v[0]}" height="{tam_v[1]}" alt="La apertura corriendo en el juego, con el celular parado"><figcaption>A 390 px, celular parado</figcaption></figure></div>
<h3>Los planos, tal como quedaron</h3><div class="tira">{tira}</div>
<h3>Antes y después</h3>{pares}
<h3>Lo que decidí del clima</h3>{ap['clima']}
{ap.get('extra', '')}</section>''')

extra = ''
for e in DATOS.get('propuestas', []):
    indice.append((e['clave'], e['corto']))
    extra += f'''<section id="{e['clave']}"><h2><i>{e['n']}</i>{e['titulo']}</h2><p class="bajada">{e['bajada']}</p>{''.join(par(CAP / p['antes'], CAP / p['despues'], 660 if p['w'] > 600 else 300, p['pie']) for p in e['pares'])}{e['texto']}</section>'''

for s in DATOS.get('secciones', []): indice.append((s['clave'], s['corto']))
secciones = ''.join(f'''<section id="{s['clave']}"><h2><i>{s['n']}</i>{s['titulo']}</h2>{s['html']}</section>''' for s in DATOS.get('secciones', []))
chips = ''.join(f'<div class="dato"><b>{b}</b><span>{t}</span></div>' for b, t in DATOS['datos'])
nav = ''.join(f'<a href="#{k}">{t}</a>' for k, t in indice)
html = f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{DATOS['titulo']}</title><style>
:root{{--tinta:#1F3B33;--verde:#2F5D50;--crema:#FFFBF0;--papel:#FFF6DD;--linea:#E3D9BC;--sol:#F4B63F;--suave:#5B6B63}}
*{{box-sizing:border-box}}html{{scroll-behavior:smooth}}
body{{margin:0;background:var(--crema);color:var(--tinta);font:17px/1.55 "Andika","Avenir Next","Segoe UI",system-ui,sans-serif;-webkit-text-size-adjust:100%}}
header.tapa{{background:linear-gradient(160deg,#2F5D50,#1F3B33);color:#FFFBF0;padding:34px 22px 28px}}
.ancho{{max-width:1180px;margin:0 auto}}
.tapa .chip{{display:inline-block;background:#FFFBF022;border:1px solid #FFFBF055;border-radius:99px;padding:3px 14px;font-size:16px}}
.tapa h1{{font-family:"Grandstander","Andika",system-ui,sans-serif;font-size:clamp(28px,4.6vw,46px);line-height:1.1;margin:12px 0 4px}}
.tapa p{{margin:4px 0;opacity:.94;max-width:66ch}}
.datos{{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}}
.dato{{background:#FFFBF0;color:var(--tinta);border-radius:14px;padding:8px 14px;min-width:120px;flex:1 1 130px;max-width:230px}}
.dato b{{display:block;font-size:22px;line-height:1.15}}.dato span{{font-size:16px;color:var(--suave);line-height:1.25;display:block}}
nav.indice{{position:sticky;top:0;z-index:20;background:#FFFBF0F2;border-bottom:1px solid var(--linea)}}
nav.indice .ancho{{display:flex;gap:6px;overflow-x:auto;padding:8px 22px}}
nav.indice a{{white-space:nowrap;color:var(--verde);text-decoration:none;font-weight:700;font-size:16px;padding:6px 12px;border-radius:99px;border:1px solid var(--linea);background:#fff}}
main{{padding:8px 22px 60px}}section{{margin-top:44px;scroll-margin-top:60px}}
h2{{font-family:"Grandstander","Andika",system-ui,sans-serif;font-size:26px;line-height:1.2;margin:0 0 6px;display:flex;align-items:center;gap:12px}}
h2 i{{font-style:normal;background:var(--sol);width:36px;height:36px;border-radius:50%;display:inline-grid;place-items:center;font-size:18px;flex:none}}
h3{{font-size:19px;margin:26px 0 8px;color:var(--verde)}}p{{margin:8px 0;max-width:78ch}}.bajada{{color:var(--suave);margin-bottom:14px}}
ul{{margin:8px 0;padding-left:22px;max-width:78ch}}li{{margin:5px 0}}
figure{{margin:0}}figcaption{{font-size:16px;color:var(--suave);margin-top:4px;line-height:1.3}}
img{{max-width:100%;height:auto;display:block;border-radius:12px;border:1px solid var(--linea);background:#fff}}
.cine{{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start}}.cine figure{{flex:0 1 560px}}.cine figure.cel{{flex:0 1 200px}}
.tira{{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}}
.par{{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0 20px;max-width:1180px}}.par.v{{max-width:620px}}
.par>div{{position:relative}}.par figcaption{{grid-column:1/-1}}
.et{{position:absolute;left:8px;top:8px;background:var(--verde);color:#fff;font-weight:700;font-size:16px;border-radius:99px;padding:1px 12px;z-index:1}}.et.antes{{background:#5B6B63}}
.caja{{background:#fff;border:1px solid var(--linea);border-radius:16px;padding:14px 18px;margin:12px 0;max-width:900px}}
.decide{{background:var(--papel);border-left:6px solid var(--sol)}}
.tabla{{overflow-x:auto}}table{{border-collapse:collapse;background:#fff;border:1px solid var(--linea);border-radius:12px;font-size:16px;min-width:520px}}
th,td{{padding:7px 12px;border-bottom:1px solid var(--linea);text-align:left;vertical-align:top}}th{{background:var(--papel)}}td.n{{text-align:right;white-space:nowrap}}
.ok{{color:#1d6b43;font-weight:700}}.av{{color:#8a5a00;font-weight:700}}
@media(max-width:700px){{.par.h{{grid-template-columns:1fr}}main{{padding:8px 14px 50px}}header.tapa{{padding:26px 14px 22px}}nav.indice .ancho{{padding:8px 14px}}}}
</style></head><body>
<header class="tapa"><div class="ancho"><span class="chip">{DATOS['chip']}</span><h1>{DATOS['titulo']}</h1>{DATOS['intro']}<div class="datos">{chips}</div></div></header>
<nav class="indice"><div class="ancho">{nav}</div></nav>
<main><div class="ancho">{''.join(partes)}{extra}{secciones}</div></main></body></html>'''
SALIDA.parent.mkdir(parents=True, exist_ok=True); SALIDA.write_text(html, 'utf-8')
print(f'{SALIDA}: {len(html) / 1e6:.1f} MB; animados: ' + ', '.join(f'{n} {b / 1e6:.1f} MB' for n, b in pesos))
