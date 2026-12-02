#!/usr/bin/env python3
"""Arma TANDA1_INTEGRADA.html: la tanda 1 elegida ya integrada, con antes y después en pantalla real.

Toma las capturas de capturar_juego.js y capturar_habitar.js (PNG, una carpeta «antes» sacada de main
antes de integrar y otra «despues»), las pasa a WebP livianas en integrada-capturas/ y escribe la página
con las mediciones de medidas.json (peso hasta el primer toque y pruebas).

    python3 armar_integrada.py <carpeta-png-antes> <carpeta-png-despues> medidas.json [capturas-fase-b]
"""
import json, os, sys, html
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
SAL = os.path.join(AQUI, 'integrada-capturas')
ANTES, DESPUES, MED = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3], encoding='utf-8'))

def webp(origen, nombre, ancho):
    os.makedirs(SAL, exist_ok=True)
    im = Image.open(origen).convert('RGB')
    if im.width > ancho: im = im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS)
    im.save(os.path.join(SAL, nombre), 'WEBP', quality=62, method=6)
    return 'integrada-capturas/' + nombre

JUEGO = [
    ('portada', 'Portada del juego', 'R01 · Kapi y Tatarendy ahora apoyados en la arena (antes flotaban con un vaivén; Tatarendy, en vuelo quieto).'),
    ('P1-01-uy', 'P1-01 · Kapi perdió el mapa', 'R01 fondo del estero (día) · R06 Kapi «¡uy!» en lugar de la pose de pensar.'),
    ('P1-03', 'P1-03 · juntar frutos', 'R04 la rama: ahora va de las patas de Tatarendy hasta pasar el nido (antes Tatarendy quedaba sobre un palo liso).'),
    ('P1-03-faltan', 'P1-03 · LISTO con frutos de menos', 'R07 Kapi «¡dale, otra vez!» · R05 las crías sin fruto abren el pico y las alas («pide»).'),
    ('P1-03-girado', 'P1-03 · al girar el aparato', 'El juego recoloca las piezas: la rama sale ahora por el borde izquierdo y Tatarendy sigue parada sobre ella.'),
    ('P2-01', 'P2-01 · los nidos del árbol', 'R08 en lugar del timbó: un nido en cada claro de la copa; las crías rojas quedan sobre el claro, separadas (C4).'),
    ('P2-02', 'P2-02 · los frutos de la palmera', 'R09: los 12 frutos se reacomodaron a la copa nueva, más baja y angosta, con el mismo paso entre frutos.'),
    ('P3-01', 'P3-01 · ¡qué desorden!', 'R08 con 3 nidos: el claro que sobra lleva un nido vacío · R05 las crías piden (antes «lloraban»).'),
    ('P4-02', 'P4-02 · el cartel de los pichones', 'Los pichones dibujados en el cartel, posados en filas sobre la rama R04 (antes, apilados en el aire).'),
    ('P5-01', 'P5-01 · formar un grupo', 'Las crías paradas en la arena y en el nido, que está apoyado en el suelo.'),
    ('P5-02', 'P5-02 · el pedacito de mapa', 'R03 el mismo estero con luz de ocaso.'),
]
HABITAR = [
    ('habitar-disfrute', 'Disfrutar y cuidarse', 'R21 Yvy, la tortuga del sitio, saluda (reemplaza al dibujo de los docentes).'),
    ('habitar-compartir', 'Compartir experiencias', 'R21 Ñasaindy, el yabirú del sitio, con el cuerpo blanco.'),
    ('truco-uy', 'Mi truco para calmarme · arranque', 'R06 Kapi «¡uy, no me sale!».'),
    ('truco-dale', 'Mi truco para calmarme · después de la carita', 'R07 «¿Probamos un truco y lo intentamos de nuevo?».'),
    ('escalera-dale', 'La escalera de ayudas · escalón repetido', 'R07 «¿Qué otro escalón probamos?».'),
]

def par(a, d, alto):
    return f'''<div class="par"><figure><figcaption>Antes</figcaption><img src="{a}" alt="Antes" loading="lazy" style="aspect-ratio:{alto}"></figure>
<figure><figcaption>Después</figcaption><img src="{d}" alt="Después" loading="lazy" style="aspect-ratio:{alto}"></figure></div>'''

bloques = []
for clave, titulo, nota in JUEGO:
    filas = []
    for o, ancho, ar in (('h', 1266, '844/390'), ('v', 585, '390/844')):
        a = webp(os.path.join(ANTES, f'{clave}-{o}.png'), f'juego-{clave}-{o}-antes.webp', ancho)
        d = webp(os.path.join(DESPUES, f'{clave}-{o}.png'), f'juego-{clave}-{o}-despues.webp', ancho)
        filas.append(f'<div class="o {o}"><h4>{"Acostado · 844×390" if o == "h" else "Parado · 390×844"}</h4>{par(a, d, ar)}</div>')
    bloques.append(f'<section class="caso"><h3>{titulo}</h3><p class="nota">{nota}</p><div class="orient">{"".join(filas)}</div></section>')
hab = []
for clave, titulo, nota in HABITAR:
    filas = []
    for t, ancho, ar in (('390x844', 585, '390/844'), ('844x390', 1266, '844/390'), ('1366x768', 1366, '1366/768')):
        a = webp(os.path.join(ANTES, 'habitar', f'{t}-{clave}.png'), f'hab-{clave}-{t}-antes.webp', ancho)
        d = webp(os.path.join(DESPUES, 'habitar', f'{t}-{clave}.png'), f'hab-{clave}-{t}-despues.webp', ancho)
        filas.append(f'<div class="o {"v" if t == "390x844" else "h"}"><h4>{t.replace("x", "×")}</h4>{par(a, d, ar)}</div>')
    hab.append(f'<section class="caso"><h3>{titulo}</h3><p class="nota">{nota}</p><div class="orient">{"".join(filas)}</div></section>')

FASEB = sys.argv[4] if len(sys.argv) > 4 else None
apoyo = []
if FASEB:
    for clave, nota in MED['apoyos']:
        figs = []
        for t, ancho in (('844x390', 844), ('390x844', 390)):
            o = os.path.join(FASEB, f'{t}-{clave}.png')
            if os.path.exists(o): figs.append(f'<figure><figcaption>{t.replace("x", "×")}</figcaption><img src="{webp(o, f"apoyo-{clave}-{t}.webp", ancho)}" alt="{clave} {t}" loading="lazy"></figure>')
        apoyo.append(f'<section class="caso apoyo"><h3>{clave}</h3><p class="nota">{nota}</p><div class="ap">{"".join(figs)}</div></section>')

m = MED
mb = lambda b: f'{b / 1048576:.3f}'.replace('.', ',') + ' MB'
bb = lambda b: f'{b:,}'.replace(',', '.') + ' B'
kb = lambda b: f'{b / 1024:.1f}'.replace('.', ',') + ' KB'
filas_peso = ''.join(f'<tr><td><code>{html.escape(u)}</code></td><td class="n">{kb(b)}</td><td>{q}</td></tr>' for u, b, q in m['cambios'])
pruebas = ''.join(f'<li><b>{html.escape(n)}</b>: {html.escape(r)}</li>' for n, r in m['pruebas'])
piezas = ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in m['piezas'])

pagina = f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tanda 1 integrada</title>
<style>
:root{{--bg:#FBF7EE;--card:#fff;--tx:#2B2A26;--mu:#6b655a;--li:#e6dcc8;--ac:#2F5D50;--ok:#2F7D4F}}
@media (prefers-color-scheme:dark){{:root:not([data-theme="light"]){{--bg:#1d1c19;--card:#27251f;--tx:#efe9dc;--mu:#b3ab9b;--li:#3c382f;--ac:#7fb8a5;--ok:#7fcf9a}}}}
:root[data-theme="dark"]{{--bg:#1d1c19;--card:#27251f;--tx:#efe9dc;--mu:#b3ab9b;--li:#3c382f;--ac:#7fb8a5;--ok:#7fcf9a}}
*{{box-sizing:border-box}} body{{margin:0;background:var(--bg);color:var(--tx);font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}}
main{{max-width:1240px;margin:0 auto;padding:24px 16px 64px}} h1{{font-size:28px;margin:0 0 6px}} h2{{font-size:21px;margin:36px 0 10px}}
h3{{font-size:18px;margin:0 0 2px}} h4{{font-size:13px;color:var(--mu);margin:10px 0 6px;font-weight:600}}
.mini,.nota{{color:var(--mu);font-size:14px;margin:4px 0}} code{{font-size:13px}}
.kpis{{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:18px 0}}
.kpi{{background:var(--card);border:1px solid var(--li);border-radius:12px;padding:12px 14px}} .kpi b{{display:block;font-size:24px;color:var(--ok)}} .kpi span{{font-size:13px;color:var(--mu)}}
table{{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--li);border-radius:12px;overflow:hidden;font-size:14px}}
td,th{{padding:7px 10px;border-bottom:1px solid var(--li);text-align:left;vertical-align:top}} td.n{{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}}
.tabla{{overflow-x:auto}}
.caso{{background:var(--card);border:1px solid var(--li);border-radius:14px;padding:14px;margin:14px 0}}
.orient{{display:grid;grid-template-columns:minmax(0,2.2fr) minmax(0,1fr);gap:14px;align-items:start}}
.par{{display:grid;grid-template-columns:1fr 1fr;gap:8px}} .o.v .par{{grid-template-columns:1fr 1fr}}
figure{{margin:0}} figcaption{{font-size:12px;color:var(--mu);margin-bottom:3px}}
figure img{{display:block;width:100%;height:auto;border:1px solid var(--li);border-radius:8px;background:#eee}}
.o.h .par{{grid-template-columns:1fr}}
.ap{{display:grid;grid-template-columns:minmax(0,2.2fr) minmax(0,1fr);gap:10px;align-items:start}} @media (max-width:760px){{.ap{{grid-template-columns:1fr}}}}
a{{color:var(--ac)}} ul{{padding-left:20px}} li{{margin:4px 0}}
@media (max-width:760px){{.orient{{grid-template-columns:1fr}}}}
</style></head><body><main>
<h1>Tanda 1 integrada</h1>
<p class="mini">01/12/2026 · Las 11 piezas elegidas de la <a href="TANDA1.html">tanda 1</a>, ya en sus pantallas: el juego del módulo 1 (acostado y parado) y Habitar lo digital. Capturas en pantalla real: «antes» es <code>main</code> sin integrar, «después» es este cambio, en los mismos momentos del juego.</p>
<div class="kpis">
<div class="kpi"><b>{mb(m["peso_despues"])}</b><span>del sitio al primer toque de la actividad 1: {bb(m["peso_despues"])} (main sin integrar: {bb(m["peso_antes"])}, los 2,96 MB de la fase C). No sube: {kb(m["peso_antes"] - m["peso_despues"])} menos.</span></div>
<div class="kpi"><b>5 × 5</b><span>actividades × tamaños en la prueba de la fase B: todas hechas, el giro conserva el estado, nada tapado, 0 errores.</span></div>
<div class="kpi"><b>0</b><span>variantes descartadas en el sitio publicado: se borró <code>arte/tanda1/</code>.</span></div>
</div>
<h2>Qué se puso y dónde</h2>
<div class="tabla"><table><tr><th>Pieza</th><th>Archivo</th><th>Dónde</th></tr>{piezas}</table></div>
<h2>Juego del módulo 1</h2>
{"".join(bloques)}
<h2>Habitar lo digital</h2>
<p class="mini">En 390×844, 844×390 y 1366×768.</p>
{"".join(hab)}
<h2>Cada animal, apoyado</h2>
<p class="mini">Pedido de Isaac: pichones, Tatarendy, Kapi, Yvy y Ñasaindy siempre sobre algo (rama, nido, suelo u orilla), nunca en el aire. Una captura por pantalla del módulo 1, acostado y parado, sacada por el chico simulado de la prueba de la fase B (las 5 actividades enteras, con un error en cada una).</p>
<ul>{''.join(f'<li>{html.escape(x)}</li>' for x in m['apoyo_resumen'])}</ul>
{"".join(apoyo)}
<h2>Peso hasta el primer toque</h2>
<p class="mini">Mismo recorrido que la fase C (bienvenida → Descubrir → compañero → 1.° → la actividad 1 jugable, con el servidor que comprime como Netlify, 1024×768). Lo que cambió:</p>
<div class="tabla"><table><tr><th>Archivo</th><th>Bytes</th><th>Qué es</th></tr>{filas_peso}</table></div>
<p class="mini">{html.escape(m["nota_peso"])}</p>
<h2>Pruebas</h2>
<ul>{pruebas}</ul>
</main></body></html>'''
open(os.path.join(AQUI, 'TANDA1_INTEGRADA.html'), 'w', encoding='utf-8').write(pagina)
print('TANDA1_INTEGRADA.html', len(pagina) // 1024, 'KB')
