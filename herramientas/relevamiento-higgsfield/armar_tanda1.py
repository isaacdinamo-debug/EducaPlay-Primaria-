"""Arma TANDA1.html: cada pieza de la primera tanda Higgsfield al lado de lo
que hay hoy, montada sobre la pantalla donde va (capturar_tanda1.js) y con el
peso de cada archivo optimizado (optimizar_tanda1.py → arte/tanda1/pesos.json).

    python3 herramientas/relevamiento-higgsfield/armar_tanda1.py
"""
import html, json, os

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.join(AQUI, "..", "..")
PESOS = {f["archivo"]: f for f in json.load(open(os.path.join(RAIZ, "arte/tanda1/pesos.json")))}
IMG = "../../modulos/recursos-1g-m01/img/"

def kb(ruta):
    p = os.path.join(AQUI, ruta)
    return f"{os.path.getsize(p) / 1024:.0f} KB" if os.path.exists(p) else ""

# id, nombre, pantallas [(captura, rótulo)], archivos base (sin -vN), hoy [(ruta, rótulo)], créditos, notas por variante, nota
PIEZAS = [
 ("R01", "Fondo del estero · horizontal (día)", [("P1-03-h", "P1-03 acostado")], ["R01"], [],
  4.5, ["cielo celeste claro", "cielo papel crema"],
  "Hoy es un SVG a mano (0,8 KB). Horizonte al 38–48 % (hoy 41–51 %): no mueve nada jugable. Recorta de 2688×1152 a 1920×840."),
 ("R02", "Fondo del estero · vertical (día)", [("P1-03-v", "P1-03 parado"), ("P2-02-v", "P2-02 parado")], ["R02"], [],
  4.5, ["recompone R01 v1", "recompone R01 v2"],
  "Cada variante es su R01 recompuesto en alto (v1 con v1, v2 con v2). Bordes laterales lisos: recorta a 960×1800 sin perder nada; ya no se estira."),
 ("R03", "Fondo del estero · ocaso (horizontal y vertical)", [("P5-02-h", "P5-02 acostado"), ("P5-02-v", "P5-02 parado")], ["R03-h", "R03-v"], [],
  9.0, ["ocaso de R01/R02 v1", "ocaso de R01/R02 v2"],
  "Edición de luz del mismo paisaje (sin sol ni nubes). Son 2 imágenes por variante (acostado y parado)."),
 ("R04", "Rama del nido", [("P1-03-h", "P1-03 acostado"), ("P1-03-v", "P1-03 parado")], ["R04"], [],
  2.5, ["3 hojitas, un nudo", "2 hojitas, más finita"],
  "Hoy es un trazo SVG de 460×44. La rama nueva es más gruesa (920×120): al integrar conviene bajar 6–8 px el nido."),
 ("R05", "Cría con el pico abierto (pide)", [("P1-03-h", "P1-03 acostado"), ("P1-03-v", "P1-03 parado")], ["R05"], [(IMG + "cria.webp", "cria.webp (hoy)")],
  3.0, ["alitas levantadas", "alitas abajo, igual a la de hoy"],
  "En la captura las 7 crías muestran la pose para verla en tamaño real (en el juego es solo la que queda sin fruto). Para entrar en 12 KB la calidad bajó a 32–44."),
 ("R06", "Kapi «¡uy!» (sorprendido y amable)", [("P1-01-h", "P1-01 acostado"), ("P1-01-v", "P1-01 parado")], ["R06"], [(IMG + "87fdf0c24dafa5cf.webp", "kapi_piensa (hoy)")],
  3.0, ["sin pasto; el otro brazo abajo", "con totora y pasto como reposo; la otra pata abierta"],
  "Ninguna se ve triste: boca en «o», ojos grandes, pata en la cabeza. v2 cumple mejor «la otra abierta»."),
 ("R07", "Kapi «¡dale, otra vez!» (alentador)", [("P3-02-h", "P3-02 acostado"), ("P3-02-v", "P3-02 parado")], ["R07"], [(IMG + "307b051d6f307e95.webp", "kapi_anima (hoy)")],
  3.0, ["puño arriba, sonrisa grande", "puño arriba, sonrisa más suave"],
  "Montado en lugar de la pose que Kapi tiene en esa pantalla (en el juego va en los reintentos)."),
 ("R08", "Árbol de los nidos en la misma línea", [("P2-01-h", "P2-01 acostado"), ("P2-01-v", "P2-01 parado")], ["R08"], [(IMG + "1b126e7867e431e8.webp", "timbó (hoy en P2-01)"), (IMG + "eea505aa745362b9.webp", "ceibo (relevamiento)")],
  4.5, ["copa redonda, huecos parejos", "copa más alta, huecos en escalera"],
  "La pantalla P2-01 hoy usa el timbó (1b126e78…), no el ceibo que nombra el relevamiento: se montó en su lugar. Los 4 huecos quedan como claros crema donde apoyan los nidos."),
 ("R09", "Palmera pindó en la misma línea", [("P2-02-h", "P2-02 acostado"), ("P2-02-v", "P2-02 parado")], ["R09"], [(IMG + "palmera-sin.webp", "palmera-sin.webp (hoy)")],
  2.5, ["copa más abierta", "copa más cerrada"],
  "Los frutos del juego siguen ubicados para la copa vieja: al integrar hay que reacomodarlos a la nueva. Para entrar en 45 KB la calidad bajó a 24–32 (se ve bien; se puede subir el tope)."),
 ("R21a", "Yvy (tortuga) · guía de «Disfrutar y cuidarse»", [("habitar-disfrute-h", "Habitar acostado"), ("habitar-disfrute-v", "Habitar parado")], ["R21-tortuga"], [("../../arte/habitar/tortuga.webp", "habitar/tortuga.webp (hoy)"), ("../../arte/cuerpo/tortuga.webp", "cuerpo/tortuga.webp (referencia)")],
  3.0, ["explica con la pata abierta", "señala con el dedo"],
  "Sin ropa, la misma tortuga del sitio."),
 ("R21b", "Ñasaindy (yabirú) · guía de «Compartir experiencias»", [("habitar-compartir-h", "Habitar acostado"), ("habitar-compartir-v", "Habitar parado")], ["R21-yabiru"], [("../../arte/habitar/yabiru.webp", "habitar/yabiru.webp (hoy)"), ("../../arte/cuerpo/yabiru.webp", "cuerpo/yabiru.webp (referencia)")],
  3.0, ["cuerpo blanco, fiel a la referencia", "cuerpo crema (salió teñido del papel)"],
  "v1 es la fiel. v2 tiene el cuerpo del mismo crema que el papel: en fondos claros se pierde."),
]

def archivos(base, v):
    out = []
    for ext in ("avif", "webp"):
        n = f"{base}-v{v}.{ext}"
        if n in PESOS: out.append(PESOS[n])
    return out

def fig(src, rot, cls=""):
    return f'<figure class="{cls}"><a href="{src}" target="_blank"><img src="{src}" alt="" loading="lazy"></a><figcaption>{rot}</figcaption></figure>'

total = sum(p[5] for p in PIEZAS)
partes = []
for pid, nombre, pantallas, bases, hoy, cred, notas, nota in PIEZAS:
    q = pid[:3]
    s = [f'<section class="pieza" id="{pid}"><header><h2><span class="id">{q}</span> {html.escape(nombre)}</h2>'
         f'<div class="elijo" data-p="{pid}"><span>Elijo:</span>'
         + "".join(f'<label><input type="radio" name="e-{pid}" value="{v}"> {t}</label>' for v, t in (("1", "1"), ("2", "2"), ("0", "ninguna"))) +
         f'</div></header><p class="mini">{html.escape(nota)} · {cred:g} créditos</p><div class="fila">']
    if hoy:
        s.append('<div class="col hoy"><h3>Hoy</h3>' + "".join(fig(r, f"{t} · {kb(r)}", "corte") for r, t in hoy) + "</div>")
    else:
        s.append('<div class="col hoy"><h3>Hoy</h3><p class="mini">SVG a mano dentro del juego: se ve en la primera columna de «En pantalla».</p></div>')
    for v in (1, 2):
        imgs = []
        for b in bases:
            fs = archivos(b, v)
            web = [f for f in fs if f["archivo"].endswith(".webp")][0]
            pesos = " · ".join(f'{f["archivo"].rsplit(".", 1)[1]} {f["kb"]:g} KB' for f in fs)
            imgs.append(fig(f"../../arte/tanda1/{web['archivo']}", f"{web['tam']} · {pesos}", "corte"))
        s.append(f'<div class="col var"><h3><span class="num">{v}</span> Variante {v}</h3><p class="mini">{html.escape(notas[v-1])}</p>{"".join(imgs)}</div>')
    s.append("</div><h3 class='enp'>En pantalla <span class='mini'>(hoy · 1 · 2)</span></h3>")
    for cap, rot in pantallas:
        orient = "v" if cap.endswith("-v") else "h"
        s.append(f'<div class="pant {orient}"><p class="mini">{rot}</p><div class="tres">'
                 + "".join(fig(f"tanda1-capturas/{cap}-v{v}.webp", t) for v, t in ((0, "hoy"), (1, "variante 1"), (2, "variante 2")))
                 + "</div></div>")
    s.append("</section>")
    partes.append("".join(s))

indice = "".join(f'<a href="#{p[0]}">{p[0][:3]}{"·" + p[0][3] if len(p[0]) > 3 else ""} {html.escape(p[1].split(" · ")[0].split(" («")[0])}</a>' for p in PIEZAS)

pagina = f"""<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tanda 1 Higgsfield</title>
<style>
:root{{--bg:#FBF7EE;--card:#fff;--tx:#2B2A26;--mu:#6b655a;--li:#e6dcc8;--ac:#2F5D50;--chk:#efe6d4}}
@media (prefers-color-scheme:dark){{:root:not([data-theme="light"]){{--bg:#1d1c19;--card:#27251f;--tx:#efe9dc;--mu:#b3ab9b;--li:#3c382f;--ac:#7fb8a5;--chk:#34312a}}}}
:root[data-theme="dark"]{{--bg:#1d1c19;--card:#27251f;--tx:#efe9dc;--mu:#b3ab9b;--li:#3c382f;--ac:#7fb8a5;--chk:#34312a}}
*{{box-sizing:border-box}} body{{margin:0;background:var(--bg);color:var(--tx);font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}}
main{{max-width:1500px;margin:0 auto;padding:24px 16px 60px}} h1{{margin:.2em 0;font-size:1.7rem}}
.mini{{color:var(--mu);font-size:.86em;margin:4px 0}} .lead{{max-width:920px}}
.kpis{{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0}} .kpi{{background:var(--card);border:1px solid var(--li);border-radius:12px;padding:10px 14px;min-width:120px}} .kpi b{{font-size:1.5rem;display:block}}
nav{{display:flex;flex-wrap:wrap;gap:6px;position:sticky;top:0;background:var(--bg);padding:8px 0;z-index:3;border-bottom:1px solid var(--li)}}
nav a{{border:1px solid var(--li);background:var(--card);color:var(--tx);border-radius:999px;padding:4px 10px;text-decoration:none;font-size:.85em}}
.pieza{{background:var(--card);border:1px solid var(--li);border-radius:14px;padding:14px 16px;margin:22px 0;scroll-margin-top:60px}}
.pieza header{{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px}}
.pieza h2{{margin:0;font-size:1.2rem}} .id{{background:var(--ac);color:#fff;border-radius:6px;padding:1px 7px;font-size:.85em;margin-right:4px}}
.elijo{{display:flex;gap:10px;align-items:center;font-weight:600}} .elijo label{{font-weight:400;cursor:pointer}}
.fila{{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin-top:10px}}
.col h3{{margin:.2em 0;font-size:1rem}} .num{{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--ac);color:#fff;font-size:.85em}}
figure{{margin:0 0 8px}} figure img{{display:block;max-width:100%;border-radius:8px;border:1px solid var(--li)}}
figure.corte img{{max-height:260px;margin:0 auto;background:repeating-conic-gradient(var(--chk) 0 25%,transparent 0 50%) 0 0/16px 16px}}
figcaption{{font-size:.8em;color:var(--mu);margin-top:3px;text-align:center}}
.enp{{margin:14px 0 4px;font-size:1rem}}
.tres{{display:grid;gap:8px}} .pant.h .tres{{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}} .pant.v .tres{{grid-template-columns:repeat(3,minmax(0,200px))}}
.caja{{background:var(--card);border:1px solid var(--li);border-radius:12px;padding:12px 16px;margin:14px 0}}
textarea{{width:100%;min-height:70px;font:inherit;border-radius:8px;border:1px solid var(--li);background:var(--bg);color:var(--tx);padding:8px}}
button{{font:inherit;border:1px solid var(--ac);background:var(--ac);color:#fff;border-radius:999px;padding:6px 14px;cursor:pointer}}
</style></head><body><main>
<p class="mini">Módulo 1 · 1.er grado · Tesoros en el Iberá · primera tanda Higgsfield · 01/12/2026 · generado, todavía sin integrar</p>
<h1>Primera tanda de arte: elegí las variantes</h1>
<p class="lead">Las 11 piezas que aprobó Isaac, con 2 variantes numeradas cada una. Por pieza: lo que hay hoy, las dos variantes recortadas al tamaño de uso (con su peso optimizado) y cómo se ven dentro de la pantalla donde van, en el celular acostado (844×390) y parado (390×844). En cada captura «variante N» se cambiaron en vivo todas las piezas de esa variante a la vez (fondo, rama, crías, árbol…), sin tocar el código del sitio. Tocá una imagen para verla grande.</p>
<div class="kpis"><div class="kpi"><b>11</b>piezas</div><div class="kpi"><b>11/11</b>salieron</div><div class="kpi"><b>{total:g}</b>créditos (tope 50)</div><div class="kpi"><b>{len(PESOS)}</b>archivos optimizados</div></div>
<nav>{indice}</nav>
{''.join(partes)}
<div class="caja" id="eleccion"><h2 style="margin-top:0">Tu elección</h2><p class="mini">Se arma sola con lo que marcaste (queda guardado en este navegador). Copiala y pasala para integrar.</p>
<textarea id="txt" readonly></textarea><p><button type="button" id="copiar">Copiar</button></p></div>
<div class="caja"><h2 style="margin-top:0">Cómo se hizo</h2><ul>
<li>Pedidos, modelos y referencias del relevamiento (relevamiento.json): GPT Image 2.5 (2k high para fondos y árbol; 1k high transparente para rama y palmera) y Nano Banana 2 para las poses, con el dibujo actual de cada personaje como referencia.</li>
<li>Originales en <code>arte/originales/tanda1/</code> (no se suben). Optimizados en <code>arte/tanda1/</code> con <code>optimizar_tanda1.py</code>: fondos en AVIF + WebP de respaldo; el resto WebP con transparencia (el papel crema de las poses se saca por inundación desde el borde).</li>
<li>Capturas con <code>capturar_tanda1.js</code>; esta página con <code>armar_tanda1.py</code>.</li>
<li>Fallaron 2 pedidos por la API (cría v1 y tortuga v2): se devolvieron los créditos y salieron al segundo intento. Ninguna pieza quedó sin salir.</li></ul></div>
</main><script>
const K='tanda1-eleccion'; let E={{}}; try{{E=JSON.parse(localStorage.getItem(K)||'{{}}')}}catch(e){{}}
const nombres={json.dumps({p[0]: p[0][:3] + (" tortuga" if p[0]=="R21a" else " yabirú" if p[0]=="R21b" else "") for p in PIEZAS}, ensure_ascii=False)};
function pintar(){{ document.getElementById('txt').value=Object.keys(nombres).map(k=>nombres[k]+': '+(E[k]===undefined?'—':E[k]==='0'?'ninguna':'variante '+E[k])).join('\\n'); }}
document.querySelectorAll('.elijo input').forEach(i=>{{ const p=i.closest('.elijo').dataset.p; if(E[p]===i.value) i.checked=true;
  i.addEventListener('change',()=>{{ E[p]=i.value; try{{localStorage.setItem(K,JSON.stringify(E))}}catch(e){{}} pintar(); }}); }});
document.getElementById('copiar').onclick=()=>{{ const t=document.getElementById('txt'); t.select(); try{{navigator.clipboard.writeText(t.value)}}catch(e){{document.execCommand('copy')}} }};
pintar();
</script></body></html>"""
open(os.path.join(AQUI, "TANDA1.html"), "w").write(pagina)
print("TANDA1.html", len(pagina) // 1024, "KB")
