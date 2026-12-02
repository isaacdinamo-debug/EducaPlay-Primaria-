"""Arma TANDA2.html: cada pieza de la segunda tanda Higgsfield al lado de lo
que hay hoy, montada en vivo sobre la pantalla donde va (capturar_tanda2.js),
con el peso de cada archivo optimizado (optimizar_tanda2.py y reuso_tanda2.py
→ arte/tanda2/) y la variante que se recomienda, con su porqué.

    python3 herramientas/relevamiento-higgsfield/armar_tanda2.py
"""
import html, json, os

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, "..", ".."))
T2 = os.path.join(RAIZ, "arte/tanda2")
PESOS = {f["archivo"]: f for f in json.load(open(os.path.join(T2, "pesos.json")))}
IMG = "../../modulos/recursos-1g-m01/img/"
E = html.escape

def kb(rel):
    p = os.path.normpath(os.path.join(AQUI, rel))
    return f"{os.path.getsize(p) / 1024:.1f}".replace(".", ",") + " KB" if os.path.exists(p) else ""

def ficha(nombre):
    if nombre in PESOS: return PESOS[nombre]
    p = os.path.join(T2, nombre)
    if not os.path.exists(p): return None
    from PIL import Image
    im = Image.open(p)
    return {"archivo": nombre, "kb": round(os.path.getsize(p) / 1024, 1), "tam": f"{im.width}×{im.height}", "tope_kb": None}

# id, nombre, créditos, pantallas [(captura, rótulo)], hoy [(ruta, rótulo)], archivos por variante {v: [(archivo, rótulo)]},
# notas por variante, nota, (variante recomendada, por qué), estado
PIEZAS = [
 ("R10", "Los 4 escondites en una lámina", 4.5, [("P1-03-h", "P1-03 acostado"), ("P1-03-v", "P1-03 parado")],
  [(IMG + "445a18a002b16c01.webp", "helecho (hoy)"), (IMG + "8a37641112c2754b.webp", "pajonal (hoy)"), (IMG + "dc17488f02afd894.webp", "arbusto (hoy)")],
  {v: [(f"R10-v{v}-{n}.webp", n) for n in ("tronco", "helecho", "paja", "arbusto")] for v in (1, 2)},
  ["formas compactas, la misma sombrita al pie", "más textura en las hojas; el tronco con pastito"],
  "Los 4 del mismo alto (200 px) y con la misma sombra ovalada: se reconocen como «lugares donde se busca». El tronco era un SVG a mano; ahora es un tronco hueco. En la captura las 6 zonas pasan a 140×112 (hoy cambian de tamaño según el dibujo). Hoy pesan 214 KB entre los 4.",
  (1, "C1 y C7: formas más simples y planas, de la misma familia que el árbol y la palmera de la tanda 1; la v2 trae pasto extra en el tronco (C3) y, por la textura, el helecho y el arbusto quedan con menos calidad para entrar en 15 KB."), "ok"),
 ("R11", "Pedacito de mapa", 2.5, [("P5-02-h", "P5-02 acostado"), ("P5-02-v", "P5-02 parado")], [],
  {v: [(f"R11-v{v}.webp", "300×240")] for v in (1, 2)},
  ["camino de puntos castaños", "camino de puntos rojos"],
  "En la captura se muestra ya donde termina (en el juego aparece cuando Tatarendy lo suelta). Hoy es mapaFragSVG(), un SVG a mano.",
  (2, "C7 y C10: el camino rojo es el del mapita que Tatarendy trae en el pico (tata-mapa.webp), así el chico ve que es el mismo papel; en chico el rojo se lee más que el castaño."), "ok"),
 ("R12", "Medalla de los pichones felices", 2.5, [("fin-h", "Fin acostado"), ("fin-v", "Fin parado")], [(IMG + "cria-feliz.webp", "cria-feliz.webp (va adentro hoy)")],
  {v: [(f"R12-v{v}.webp", "460×580")] for v in (1, 2)},
  ["borde liso", "borde festoneado"],
  "La misma cría feliz, ahora sentada en su nido dentro de la medalla (apoyada, no flotando). El confeti sigue en CSS.",
  (1, "C1: el borde liso es más simple y deja todo el foco en la cría; las dos cumplen igual el resto."), "ok"),
 ("R13", "Hoja de papel grande para los repasos", 2.5, [("P4-01-h", "P4-01 acostado"), ("P4-01-v", "P4-01 parado")], [(IMG + "mensaje.webp", "mensaje.webp (el papel de P3)")],
  {v: [(f"R13-v{v}.webp", "760×420")] for v in (1, 2)},
  ["apenas torcida a la izquierda, cinta clara", "derecha, papel un poco más tostado"],
  "GPT dejó el centro de la hoja transparente en las dos; el optimizador lo rellena con el mismo papel (sin volver a pedir). Los números y los pichones siguen en código encima.",
  (1, "C1 y C7: papel más claro, que contrasta mejor con los números y es el mismo crema de mensaje.webp; la cinta de la v2 quedó manchada."), "ok"),
 ("R14", "Botones semilla (+ huella de R15)", 5.0, [("P1-03-h", "P1-03 acostado"), ("P1-03-v", "P1-03 parado"), ("pausa-h", "Pausa acostado"), ("pausa-v", "Pausa parado")], [],
  {1: [("../../herramientas/relevamiento-higgsfield/tanda2-capturas/R14-v1-lamina.webp", "lámina original")],
   2: [("../../herramientas/relevamiento-higgsfield/tanda2-capturas/R14-v2-lamina.webp", "lámina original"), ("R14-v2-sprite.svg", "sprite")]},
  ["semillas redondas · incompleta", "semillas con punta, como un coco de pindó"],
  "Recraft (vector). Sólo la v2 trae los 10 íconos (pausa, oír, listo, adelante, atrás, otra vez, casa, música, subtítulos y la huella de R15); la v1 vino con la pausa acostada, una flecha repetida y una semilla vacía, así que en las capturas «variante 1» los botones siguen como hoy. Sprite con svgo: 6,5 KB (≈ 3 KB comprimido; el tope era 6). El color de fondo de cada botón sigue en CSS (--semilla).",
  (2, "Es la única completa (C6, sin letras) y la forma de semilla es del universo de Kapi; mantiene el tamaño táctil (C5)."), "ok"),
 ("R16", "Kapi «¡uy!» animado (tira de 12 cuadros)", 24.0, [("P1-01-h", "P1-01 acostado"), ("P1-01-v", "P1-01 parado")], [(IMG + "kapi-uy.webp", "kapi-uy.webp (primer cuadro)")],
  {v: [(f"R16-v{v}-tira.webp", "tira")] for v in (1, 2)},
  ["primer intento", "segundo intento, con la cara atada a «sorpresa»"],
  "Seedance 2.5, 4 s, con Kapi «¡uy!» de la tanda 1 como primer y último cuadro (cierra el bucle). La v1 salió con la boca fruncida en la mitad del clip (se leía preocupado), por eso se pidió la v2: 12 créditos más que lo estimado. En la captura se ve el cuadro 6 (mira el piso).",
  (2, "Kapi nunca triste: en la v2 mira el piso con cara curiosa, boca chica en «o»; en la v1 frunce la boca en 5 cuadros."), "ok"),
 ("R17", "Mapa de 1.º grado sin letras", 4.5, [("mapa-h", "Descubrir · 1.º acostado"), ("mapa-v", "Descubrir · 1.º parado")], [("../../arte/mapa-kapi.webp", "mapa-kapi.webp (hoy)")],
  {v: [(f"R17-v{v}.avif", "AVIF"), (f"R17-v{v}.webp", "WebP")] for v in (1, 2)},
  ["claros de arena sueltos, una casita en el de la comunidad", "claros redondos marcados y un camino de arena con puntos"],
  "Misma grilla 3:2 que hoy (1400×934): los nodos del mapa caen en los claros sin mover coordenadas, salvo «La comunidad», que en las dos queda ≈ 7 % más a la derecha (al integrar, x 668 → ≈ 740). El dibujo de hoy no tiene letras: los rótulos son del SVG y se quedan en HTML.",
  (2, "C1 y C9: el camino se ve de punta a punta y los 5 claros son lo más claro del dibujo, justo donde van los lugares; la v1 tiene claros sin forma y la casita adentro de uno compite con el nodo (C3)."), "ok"),
 ("R23", "Estero para cruzar de «La señal secreta»", 4.5, [("senal-h", "Habitar acostado"), ("senal-v", "Habitar parado")], [],
  {v: [(f"R23-v{v}.avif", "AVIF"), (f"R23-v{v}.webp", "WebP")] for v in (1, 2)},
  ["agua más verdosa, orillas bajas", "agua más azul, orillas un poco más altas"],
  "Hoy es un gradiente y rayas en CSS. Agua lisa en el medio: recorta bien de 390 a 1366 de ancho (en el celular parado se pierden las orillas, queda agua).",
  (2, "C7: el azul es el de la laguna de los fondos del juego (R01/R02 de la tanda 1) y las orillas se leen como «de un lado al otro»."), "ok"),
 ("R24", "Camalote, piedra y flor amarilla (lámina)", 2.5, [("senal-h", "Habitar acostado"), ("senal-v", "Habitar parado")], [],
  {v: [(f"R24-v{v}-{n}.webp", n) for n in ("camalote", "piedra", "flor")] for v in (1, 2)},
  ["camalote chato, una sola mata", "camalote con hojas paradas"],
  "En la captura los 3 camalotes del medio usan el camalote, las 2 orillas la piedra y la flor marca el camino (Tatarendy dice «mirá las flores amarillas»).",
  (1, "C2 y C3: el camalote chato se lee «para pisar»; con hojas paradas (v2) parece una mata, como los escondites."), "ok"),
 ("R25", "Los tres trucos de «Mi truco para calmarme»", 4.5, [("truco-h", "Habitar acostado"), ("truco-v", "Habitar parado")], [],
  {v: [(f"R25-v{v}-{n}.webp", n) for n in ("kapi", "yabiru", "yacare")] for v in (1, 2)},
  ["Kapi con las patas en la panza; yabirú con los ojos cerrados", "Kapi con los brazos abiertos; yabirú con los ojos abiertos"],
  "Hoy son íconos de línea (flechas y rayas). Cada animal sobre su manchita de arena.",
  (1, "C9: las patas en la panza cuentan «respirá» sin leer, y los tres con los ojos cerrados dicen «calma» igual; Kapi tranquilo y sonriente, nunca triste."), "ok"),
 ("R19", "Banner del módulo (guía docente y visor) · reuso", 0, [("guia-h", "Guía acostado"), ("guia-v", "Guía parado")], [("../../arte/cuerpo/guacamayo.webp", "ícono de hoy")],
  {v: [(f"R19-v{v}.webp", "1200×400")] for v in (1, 2)},
  ["los dos al centro", "los dos a la derecha (aire para un título)"],
  "Armado con reuso_tanda2.py: fondo R01 + Kapi saluda + Tatarendy posada, los dos en la arena. 0 créditos.",
  (1, "Al centro aguanta cualquier recorte (banner ancho, miniatura cuadrada en «Estar cerca»)."), "reuso"),
 ("R22", "Árbol de «La escalera de Kapi» · reuso", 0, [("escalera-h", "Habitar acostado"), ("escalera-v", "Habitar parado")], [(IMG + "arbol-nidos.webp", "árbol R08 (tanda 1)"), (IMG + "fruto.webp", "fruto.webp")],
  {v: [(f"R22-v{v}.webp", "402×290")] for v in (1, 2)},
  ["claros de los nidos tapados de verde", "el árbol R08 tal cual"],
  "Armado con reuso_tanda2.py desde el árbol de la tanda 1. El fruto sigue siendo fruto.webp aparte (baja cuando Kapi llega). 0 créditos.",
  (1, "C3: acá no hay nidos, y los claros crema vacíos se leen como huecos o cosas para tocar."), "reuso"),
]

REUSOS = [("R15", "Botón de Kapi y huellas", "La huella va dentro del sprite de R14 (i-huella). La cara de Kapi se queda."),
          ("R18", "Bienvenida, «¿Cómo querés entrar hoy?», «Elegí tu grado», «¿Quién sos hoy?»", "Se quedan como están."),
          ("R19", "Banner del módulo", "Armado con piezas ya integradas (ver arriba)."),
          ("R20", "Ilustraciones de cabecera de Proyectar y Acompañar", "Se quedan como están."),
          ("R22", "Árbol y fruto de la escalera", "Armado con el árbol R08 y fruto.webp (ver arriba)."),
          ("R26", "Caritas de «Mi truco para calmarme»", "Se quedan en SVG.")]

def fig(src, rot, cls="corte"):
    return f'<figure class="{cls}"><a href="{src}" target="_blank"><img src="{src}" alt="" loading="lazy"></a><figcaption>{rot}</figcaption></figure>'

def tira(src, rot):
    return (f'<figure class="corte"><div class="tira" style="background-image:url({src})"></div>'
            f'<figcaption>{rot} · <a href="{src}" target="_blank">tira entera</a></figcaption></figure>')

partes, eleccion = [], {}
for pid, nombre, cred, pantallas, hoy, arch, notas, nota, (rec, porque), estado in PIEZAS:
    eleccion[pid] = rec
    s = [f'<section class="pieza" id="{pid}"><header><h2><span class="id">{pid}</span> {E(nombre)}</h2>'
         f'<div class="elijo" data-p="{pid}"><span>Elijo:</span>'
         + "".join(f'<label><input type="radio" name="e-{pid}" value="{v}"> {t}</label>' for v, t in (("1", "1"), ("2", "2"), ("0", "ninguna"))) +
         f'</div></header><p class="mini">{E(nota)} · {"0 créditos (reuso)" if not cred else f"{cred:g} créditos".replace(".", ",")}</p>'
         f'<p class="rec"><b>Recomiendo la {rec}.</b> {E(porque)}</p><div class="fila">']
    s.append('<div class="col hoy"><h3>Hoy</h3>' + ("".join(fig(r, f"{t} · {kb(r)}") for r, t in hoy) if hoy else
             '<p class="mini">Dibujo en código (SVG o CSS) dentro de la pantalla: se ve en la primera columna de «En pantalla».</p>') + "</div>")
    for v in (1, 2):
        imgs = []
        for a, rot in arch[v]:
            if a.startswith("../../"):
                imgs.append(fig(a, rot)); continue
            f = ficha(a); src = f"../../arte/tanda2/{a}"
            peso = f'{f["kb"]:g} KB'.replace(".", ",") + (f' (tope {f["tope_kb"]:g})' if f.get("tope_kb") else "")
            r = f'{rot} · {f["tam"]} · {a.rsplit(".", 1)[1]} {peso}'
            imgs.append(tira(src, r) if a.endswith("-tira.webp") else fig(src, r))
        marca = ' <span class="recm">recomendada</span>' if v == rec else ""
        s.append(f'<div class="col var{" es-rec" if v == rec else ""}"><h3><span class="num">{v}</span> Variante {v}{marca}</h3><p class="mini">{E(notas[v-1])}</p>{"".join(imgs)}</div>')
    s.append("</div><h3 class='enp'>En pantalla <span class='mini'>(hoy · 1 · 2, montadas en vivo sobre la pantalla real)</span></h3>")
    for cap, rot in pantallas:
        orient = "v" if cap.endswith("-v") else "h"
        s.append(f'<div class="pant {orient}"><p class="mini">{rot}</p><div class="tres">'
                 + "".join(fig(f"tanda2-capturas/{cap}-v{v}.webp", t, "") for v, t in ((0, "hoy"), (1, "variante 1"), (2, "variante 2")))
                 + "</div></div>")
    s.append("</section>")
    partes.append("".join(s))

gastado = sum(p[2] for p in PIEZAS)
total_kb = {v: sum(ficha(a)["kb"] for p in PIEZAS for a, _ in p[5][v] if not a.startswith("../../") and not a.endswith(".avif")) for v in (1, 2)}
indice = "".join(f'<a href="#{p[0]}">{p[0]} {E(p[1].split(" · ")[0].split(" (")[0])}</a>' for p in PIEZAS)
reusos = "".join(f"<tr><td>{a}</td><td>{E(b)}</td><td>{E(c)}</td></tr>" for a, b, c in REUSOS)
recs = "".join(f"<li><b>{p[0]}</b> · {E(p[1].split(' · ')[0])}: variante {p[8][0]}</li>" for p in PIEZAS)

pagina = f"""<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tanda 2 Higgsfield</title>
<style>
:root{{--bg:#FBF7EE;--card:#fff;--tx:#2B2A26;--mu:#6b655a;--li:#e6dcc8;--ac:#2F5D50;--chk:#efe6d4;--rec:#E9F2E4;--recb:#7fa86a}}
@media (prefers-color-scheme:dark){{:root:not([data-theme="light"]){{--bg:#1d1c19;--card:#27251f;--tx:#efe9dc;--mu:#b3ab9b;--li:#3c382f;--ac:#7fb8a5;--chk:#34312a;--rec:#26321f;--recb:#5d8a4b}}}}
:root[data-theme="dark"]{{--bg:#1d1c19;--card:#27251f;--tx:#efe9dc;--mu:#b3ab9b;--li:#3c382f;--ac:#7fb8a5;--chk:#34312a;--rec:#26321f;--recb:#5d8a4b}}
*{{box-sizing:border-box}} body{{margin:0;background:var(--bg);color:var(--tx);font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}}
main{{max-width:1500px;margin:0 auto;padding:24px 16px 60px}} h1{{margin:.2em 0;font-size:1.7rem}}
.mini{{color:var(--mu);font-size:.86em;margin:4px 0}} .lead{{max-width:920px}}
.kpis{{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0}} .kpi{{background:var(--card);border:1px solid var(--li);border-radius:12px;padding:10px 14px;min-width:120px}} .kpi b{{font-size:1.5rem;display:block}}
nav{{display:flex;flex-wrap:wrap;gap:6px;position:sticky;top:0;background:var(--bg);padding:8px 0;z-index:3;border-bottom:1px solid var(--li)}}
nav a{{border:1px solid var(--li);background:var(--card);color:var(--tx);border-radius:999px;padding:4px 10px;text-decoration:none;font-size:.85em}}
.pieza{{background:var(--card);border:1px solid var(--li);border-radius:14px;padding:14px 16px;margin:22px 0;scroll-margin-top:60px}}
.pieza header{{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px}}
.pieza h2{{margin:0;font-size:1.2rem}} .id{{background:var(--ac);color:#fff;border-radius:6px;padding:1px 7px;font-size:.85em;margin-right:4px}}
.rec{{background:var(--rec);border-left:4px solid var(--recb);border-radius:8px;padding:8px 12px;margin:8px 0}}
.recm{{background:var(--recb);color:#fff;border-radius:999px;font-size:.72em;padding:1px 8px;margin-left:4px;vertical-align:2px}}
.es-rec{{outline:2px solid var(--recb);outline-offset:4px;border-radius:8px}}
.elijo{{display:flex;gap:10px;align-items:center;font-weight:600}} .elijo label{{font-weight:400;cursor:pointer}}
.fila{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:14px;margin-top:10px}}
.col{{min-width:0}} .col h3{{margin:.2em 0;font-size:1rem}} .num{{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--ac);color:#fff;font-size:.85em}}
figure{{margin:0 0 8px;min-width:0}} figure img{{display:block;max-width:100%;border-radius:8px;border:1px solid var(--li)}}
figure.corte img,.tira{{max-height:240px;margin:0 auto;background:repeating-conic-gradient(var(--chk) 0 25%,transparent 0 50%) 0 0/16px 16px}}
.tira{{width:186px;height:250px;max-width:100%;border-radius:8px;border:1px solid var(--li);background-size:2232px 250px;background-repeat:no-repeat;animation:cuadros 2.4s steps(12) infinite}}
@keyframes cuadros{{to{{background-position:-2232px 0}}}}
@media (prefers-reduced-motion:reduce){{.tira{{animation:none;background-position:-930px 0}}}}
a{{color:var(--ac)}} figcaption{{font-size:.8em;color:var(--mu);margin-top:3px;text-align:center;overflow-wrap:anywhere}}
.enp{{margin:14px 0 4px;font-size:1rem}}
.tres{{display:grid;gap:8px}} .pant.h .tres{{grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))}} .pant.v .tres{{grid-template-columns:repeat(3,minmax(0,200px))}}
.caja{{background:var(--card);border:1px solid var(--li);border-radius:12px;padding:12px 16px;margin:14px 0}}
table{{border-collapse:collapse;width:100%;font-size:.92em}} td,th{{border-top:1px solid var(--li);padding:6px 8px;text-align:left;vertical-align:top}}
.tabla{{overflow-x:auto}}
textarea{{width:100%;min-height:70px;font:inherit;border-radius:8px;border:1px solid var(--li);background:var(--bg);color:var(--tx);padding:8px}}
button{{font:inherit;border:1px solid var(--ac);background:var(--ac);color:#fff;border-radius:999px;padding:6px 14px;cursor:pointer}}
</style></head><body><main>
<p class="mini">Módulo 1 · 1.er grado · Tesoros en el Iberá · segunda tanda Higgsfield · 01/12/2026 · generado, todavía sin integrar</p>
<h1>Segunda tanda de arte: elegí las variantes</h1>
<p class="lead">Todo lo que quedó después de la tanda 1 (aprobado por Isaac): 10 piezas generadas con 2 variantes numeradas y 2 armadas reusando arte. Por pieza: lo que hay hoy, las dos variantes al tamaño de uso con su peso optimizado, y cómo se ven dentro de su pantalla real en el celular acostado (844×390) y parado (390×844). En cada captura «variante N» se cambiaron en vivo todas las piezas de esa variante a la vez, sin tocar el código del sitio. Arriba de cada pieza, la variante que recomiendo y por qué, según los 10 criterios (C1–C10). Tocá una imagen para verla grande.</p>
<div class="kpis"><div class="kpi"><b>10</b>piezas generadas</div><div class="kpi"><b>10/10</b>salieron (R14 sólo la v2)</div><div class="kpi"><b>{gastado:g}</b>créditos (tope 60)</div><div class="kpi"><b>2</b>armadas con reuso</div><div class="kpi"><b>{len([f for f in os.listdir(T2) if not f.endswith('.json')])}</b>archivos optimizados</div></div>
<nav>{indice}<a href="#reusos">Reusos</a><a href="#eleccion">Tu elección</a></nav>
{''.join(partes)}
<div class="caja" id="reusos"><h2 style="margin-top:0">Las 6 que se resuelven reusando</h2><div class="tabla"><table><tr><th>Pieza</th><th>Qué</th><th>Cómo quedó</th></tr>{reusos}</table></div>
<p class="mini">Ninguna pieza de esta tanda había quedado resuelta por la integración de la tanda 1 (TANDA1_INTEGRADA.html): ahí se dejó a propósito la medalla y los papeles para después.</p></div>
<div class="caja" id="eleccion"><h2 style="margin-top:0">Tu elección</h2><p class="mini">Viene marcada con lo que recomiendo; cambiá lo que quieras (queda guardado en este navegador). Copiala y pasala para integrar.</p>
<ul>{recs}</ul>
<textarea id="txt" readonly></textarea><p><button type="button" id="copiar">Copiar</button></p></div>
<div class="caja"><h2 style="margin-top:0">Cómo se hizo</h2><ul>
<li>Pedidos, modelos y referencias del relevamiento (relevamiento.json): GPT Image 2.5 (2k high para fondos, láminas grandes y mapa; 1k high transparente para mapa, medalla, papel y la lámina chica), Recraft V4.1 vector para los botones y Seedance 2.5 para el clip. Referencia de estilo: una hoja con las piezas elegidas de la tanda 1 (Kapi «¡uy!», árbol, palmera, nido, cría y fruto) más el dibujo actual de cada personaje u objeto. Script: <code>generar_tanda2.py</code>.</li>
<li>Créditos: {gastado:g} de 60 (saldo 1952,22 → 1895,22). El relevamiento estimaba 45; los 12 de más son el segundo intento de R16. No falló ningún pedido.</li>
<li>Originales en <code>arte/originales/tanda2/</code> (no se suben, con su registro.log). Optimizados en <code>arte/tanda2/</code> con <code>optimizar_tanda2.py</code> (fondos AVIF + WebP; piezas WebP con transparencia, las láminas cortadas pieza por pieza; sprite SVG con svgo; tira WebP de 12 cuadros) y <code>reuso_tanda2.py</code> (R19 y R22). Pesos en <code>arte/tanda2/pesos.json</code>.</li>
<li>Capturas con <code>capturar_tanda2.js</code>; esta página con <code>armar_tanda2.py</code>.</li></ul></div>
</main><script>
const K='tanda2-eleccion', REC={json.dumps({k: str(v) for k, v in eleccion.items()})}; let E={{...REC}}; try{{Object.assign(E,JSON.parse(localStorage.getItem(K)||'{{}}'))}}catch(e){{}}
function pintar(){{ document.getElementById('txt').value=Object.keys(REC).map(k=>k+': '+(E[k]==='0'?'ninguna':'variante '+E[k])).join('\\n'); }}
document.querySelectorAll('.elijo input').forEach(i=>{{ const p=i.closest('.elijo').dataset.p; if(E[p]===i.value) i.checked=true;
  i.addEventListener('change',()=>{{ E[p]=i.value; try{{localStorage.setItem(K,JSON.stringify(E))}}catch(e){{}} pintar(); }}); }});
document.getElementById('copiar').onclick=()=>{{ const t=document.getElementById('txt'); t.select(); try{{navigator.clipboard.writeText(t.value)}}catch(e){{document.execCommand('copy')}} }};
pintar();
</script></body></html>"""
open(os.path.join(AQUI, "TANDA2.html"), "w").write(pagina)
print("TANDA2.html", len(pagina) // 1024, "KB ·", gastado, "créditos ·", total_kb)
