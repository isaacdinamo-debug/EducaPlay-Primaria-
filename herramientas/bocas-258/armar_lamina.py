#!/usr/bin/env python3
"""Item 258: lámina autocontenida de las bocas que faltaban (antes y después, a 390 y 1366 px, con WebP animados).

  python3 herramientas/bocas-258/armar_lamina.py <capturas> <datos.json> <salida.html>
<capturas> tiene antes/ y despues/ (las arma capturar_todo.sh). La lámina es muda: no trae ni reproduce sonido.
"""
import base64, html, io, json, pathlib, sys
from PIL import Image

CAP, DATOS, SAL = pathlib.Path(sys.argv[1]), json.loads(pathlib.Path(sys.argv[2]).read_text()), pathlib.Path(sys.argv[3])
RAIZ = pathlib.Path(__file__).resolve().parent.parent.parent
uri = lambda b: 'data:image/webp;base64,' + base64.b64encode(b).decode()
e = html.escape

def anim(carpeta, caja, ms, ancho):
    fs = sorted(carpeta.glob('c-*.png'))
    if not fs: return None
    ims = []
    for f in fs:
        im = Image.open(f).convert('RGB').crop(caja)
        if im.width > ancho: im = im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS)
        ims.append(im)
    b = io.BytesIO(); ims[0].save(b, 'WEBP', save_all=True, append_images=ims[1:], duration=ms, loop=0, quality=74, method=4)
    return uri(b.getvalue()), ims[0].size, len(b.getvalue())

def tira(ruta, n, alto, fondo=(214, 226, 196)):
    t = Image.open(RAIZ / ruta).convert('RGBA'); w = t.width // n
    esc = alto / t.height; o = Image.new('RGB', (round(w * esc) * n + 6 * (n - 1), alto), (255, 251, 242))
    for i in range(n):
        c = t.crop((i * w, 0, (i + 1) * w, t.height)).resize((round(w * esc), alto), Image.LANCZOS)
        f = Image.new('RGB', c.size, fondo); f.paste(c, (0, 0), c); o.paste(f, (i * (c.width + 6), 0))
    b = io.BytesIO(); o.save(b, 'WEBP', quality=86); return uri(b.getvalue()), o.size

# (clave, ms por cuadro, caja a 1366, caja a 390)
CASOS = {
 'tata-llega': (110, (560, 60, 1366, 640), (0, 300, 390, 650)),
 'tata-habla': (100, (440, 400, 940, 680), (40, 440, 390, 640)),
 'yvytu': (100, (520, 460, 780, 650), (190, 610, 390, 760)),
 'kapi': (100, (300, 400, 1000, 640), (0, 540, 390, 680)),
 'itakapi': (100, (480, 0, 1220, 420), (40, 150, 390, 400)),
}
peso_total = 0
def fila(clave):
    global peso_total
    ms, c1366, c390 = CASOS[clave]; celdas = []
    for vista, caja, ancho in (('1366x768', c1366, 520), ('390x844', c390, 330)):
        for cuando, rot in (('antes', 'Antes'), ('despues', 'Después')):
            r = anim(CAP / cuando / f'{clave}-{vista}', caja, ms, ancho)
            if not r: celdas.append('<figure><figcaption>sin captura</figcaption></figure>'); continue
            peso_total += r[2]
            celdas.append(f'<figure class="{cuando}"><img src="{r[0]}" width="{r[1][0]}" height="{r[1][1]}" alt="{rot}, {vista.split("x")[0]} px" loading="lazy"><figcaption><b>{rot}</b> · {vista.split("x")[0]} px</figcaption></figure>')
    return '<div class="par">' + ''.join(celdas[:2]) + '</div><div class="par chico">' + ''.join(celdas[2:]) + '</div>'

secciones = []
for s in DATOS['secciones']:
    cuerpo = f'<h2>{e(s["titulo"])}</h2><p>{s["bajada"]}</p>'
    for c in s.get('casos', []):
        cuerpo += f'<h3>{e(c["titulo"])}</h3><p class="nota">{c["nota"]}</p>' + fila(c['clave'])
    if s.get('tiras'):
        cuerpo += '<div class="tiras">'
        for t in s['tiras']:
            u, tam = tira(t['ruta'], t['n'], t.get('alto', 150))
            kb = (RAIZ / t['ruta']).stat().st_size / 1024
            cuerpo += f'<figure><img src="{u}" width="{tam[0]}" height="{tam[1]}" alt="{e(t["titulo"])}" loading="lazy"><figcaption><b>{e(t["titulo"])}</b> · {t["n"]} cuadro{"s" if t["n"] > 1 else ""} · {kb:.1f} KB<br><code>{e(t["ruta"])}</code></figcaption></figure>'.replace('.', ',', 1) if False else f'<figure><img src="{u}" width="{tam[0]}" height="{tam[1]}" alt="{e(t["titulo"])}" loading="lazy"><figcaption><b>{e(t["titulo"])}</b> · {t["n"]} cuadro{"s" if t["n"] > 1 else ""} · {str(round(kb, 1)).replace(".", ",")} KB<br><code>{e(t["ruta"])}</code></figcaption></figure>'
        cuerpo += '</div>'
    secciones.append(f'<section>{cuerpo}</section>')

def tabla(filas, cab):
    return '<div class="tabla"><table><tr>' + ''.join(f'<th>{e(c)}</th>' for c in cab) + '</tr>' + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in f) + '</tr>' for f in filas) + '</table></div>'

cierre = '<section><h2>Pruebas</h2>' + tabla(DATOS['pruebas'], ['Prueba', 'Resultado']) + \
    '<h2>Pesos</h2>' + tabla(DATOS['pesos'], ['Juego', 'Antes', 'Después', 'Qué cambió']) + \
    '<h2>Créditos de Higgsfield</h2>' + tabla(DATOS['creditos'], ['Imagen', 'Modelo', 'Créditos']) + f'<p>{DATOS["creditos_nota"]}</p>' + \
    '<h2>Qué queda</h2><ul>' + ''.join(f'<li>{x}</li>' for x in DATOS['queda']) + '</ul></section>'

pagina = f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(DATOS["titulo"])}</title>
<style>
:root{{color-scheme:light}}
body{{margin:0;background:#fffbf2;color:#2b2a26;font:17px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}}
main{{max-width:1120px;margin:0 auto;padding:28px 18px 60px}}
h1{{font-size:30px;line-height:1.15;margin:0 0 6px;color:#1f4a36}} h2{{font-size:23px;margin:38px 0 6px;color:#1f4a36}} h3{{font-size:18px;margin:22px 0 2px}}
p{{margin:6px 0 10px;max-width:78ch}} .nota{{color:#4d4a43}} .datos{{color:#4d4a43;font-size:16px}}
section{{border-top:2px solid #e6dcc3;margin-top:26px}}
.par{{display:flex;flex-wrap:wrap;gap:14px;margin:10px 0}} figure{{margin:0}} figure img{{display:block;max-width:100%;height:auto;border-radius:10px;border:2px solid #d9cfb4;background:#d6e2c4}}
figure.despues img{{border-color:#2f7d4a}} figcaption{{font-size:16px;margin-top:4px;color:#4d4a43}} code{{font-size:16px;word-break:break-all}}
.tiras{{display:flex;flex-wrap:wrap;gap:18px;margin-top:14px}}
.tabla{{overflow-x:auto}} table{{border-collapse:collapse;margin:8px 0}} th,td{{border:1px solid #d9cfb4;padding:6px 10px;text-align:left;vertical-align:top;font-size:16px}} th{{background:#f1e8cf}}
.ok{{color:#1f6b3a;font-weight:700}} .ojo{{color:#8a5200;font-weight:700}}
</style></head><body><main>
<h1>{e(DATOS["titulo"])}</h1>
<p class="datos">{DATOS["datos"]}</p>
<p>{DATOS["resumen"]}</p>
{''.join(secciones)}
{cierre}
</main></body></html>'''
SAL.parent.mkdir(parents=True, exist_ok=True); SAL.write_text(pagina, encoding='utf-8')
print(SAL, f'{SAL.stat().st_size / 1048576:.2f} MB; animaciones {peso_total / 1048576:.2f} MB')
