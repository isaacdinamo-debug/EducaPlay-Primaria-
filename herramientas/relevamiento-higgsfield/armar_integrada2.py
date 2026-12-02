"""Arma TANDA2_INTEGRADA.html: las 12 piezas elegidas de la tanda 2 ya en su
pantalla, antes (main sin integrar) y después, en pantalla real
(capturar_integrada2.js), con el peso hasta el primer toque y las pruebas
de integrada2-medidas.json.

    python3 herramientas/relevamiento-higgsfield/armar_integrada2.py
"""
import html, json, os

AQUI = os.path.dirname(os.path.abspath(__file__))
M = json.load(open(os.path.join(AQUI, "integrada2-medidas.json")))
P = json.load(open(os.path.join(AQUI, "tanda2-integrada-pesos.json")))
E = html.escape
CAP = "integrada2-capturas/"

def kb(b): return f"{b / 1024:.1f}".replace(".", ",") + " KB"
def bb(b): return f"{b:,}".replace(",", ".") + " B"
def mb(b): return f"{b / 1e6:.3f}".replace(".", ",") + " MB"

# (título, piezas, nota, [(captura, rótulo)])
TAM_J = [("h", "Acostado · 844×390"), ("v", "Parado · 390×844")]
TAM_S = [("390x844", "390×844"), ("844x390", "844×390"), ("1366x768", "1366×768")]
BLOQUES = [
 ("Juego del módulo 1", [
  ("P1-01 · Kapi perdió el mapa", "R16 (v2)", "Kapi «¡uy!» animado: mira el piso a un lado y al otro, sorprendido y nunca triste (tira de 12 cuadros, una vuelta mientras dice la frase). Hasta que llega la tira se ve la pose quieta «¡uy!».", "juego-P1-01", TAM_J),
  ("P1-03 · juntar frutos", "R10 (v1) · R14 (v2) · R15", "Los 4 escondites de una misma lámina, del mismo alto (104) y con la misma sombrita al pie; el tronco hueco reemplaza al SVG. Botones semilla dibujados (pausa, oír, LISTO) y la huella de carpincho en el avance. Para que LISTO no tape un escondite en 844×390, el arbusto y el helecho de la derecha se corrieron 30 px.", "juego-P1-03", TAM_J),
  ("Pausa", "R14 (v2)", "Seguir, empezar de nuevo, música y subtítulos (tachados cuando están apagados) con la semilla del color de cada botón.", "juego-pausa", TAM_J),
  ("P4-01 · el repaso", "R13 (v1)", "La hoja de papel con cinta en lugar del recuadro blanco; va como border-image, así los bordes y la cinta no se deforman en el celular parado.", "juego-P4-01", TAM_J),
  ("P4-02 · el cartel de los pichones", "R13 (v1)", "La misma hoja.", "juego-P4-02", TAM_J),
  ("P5-02 · el pedacito de mapa", "R11 (v2)", "El papel con el camino rojo, igual al que trae Tatarendy en el pico.", "juego-P5-02", TAM_J),
  ("Fin · la medalla", "R12 (v1)", "La medalla dorada con la cría feliz sentada en su nido (antes flotaba en un círculo armado en código). El confeti sigue en CSS.", "juego-fin", TAM_J)]),
 ("Sitio", [
  ("Descubrir · mapa de 1.º", "R17 (v2)", "El mapa plano, sin rótulos dibujados (siguen en HTML). Los 5 lugares van al centro de cada claro: «La comunidad» pasó de x 668 a 741 y los otros se corrieron entre 4 y 25 px; las ondas del agua, sobre la laguna nueva.", "mapa", TAM_S),
  ("Descubrir · elegí tu grado", "R17 (v2)", "La tarjeta de 1.º usa el mismo mapa.", "grado", TAM_S),
  ("Proyectar · guía docente", "R19 (v1)", "Banner del módulo arriba de la guía: el estero de R01, Kapi saluda y Tatarendy posada, los dos en la arena.", "guia", TAM_S),
  ("Proyectar · visor (actividad 3)", "R19 (v1)", "El mismo banner arriba del visor.", "visor", TAM_S),
  ("Habitar · la escalera de Kapi", "R22 (v1)", "El árbol de los nidos de la tanda 1 sin los claros, y el fruto de pindó del juego en la copa (antes, un círculo verde y una pelota naranja en CSS).", "hab-escalera", TAM_S),
  ("Habitar · la señal secreta", "R23 (v2) · R24 (v1)", "La laguna dibujada; camalotes para pisar, piedras en las orillas y tres flores amarillas paradas sobre el último camalote (antes, óvalos, rectángulos y puntos de CSS).", "hab-senal", TAM_S),
  ("Habitar · mi truco para calmarme", "R25 (v1)", "Cada truco muestra al animal haciéndolo, sobre su manchita de arena: Kapi respira con las patas en la panza, el yabirú se estira, el yacaré se queda quieto (antes, flechas y rayas).", "hab-truco", TAM_S)]),
]

def par(cap, rot):
    return (f'<div class="par"><p class="mini">{rot}</p><div class="dos">'
            f'<figure><a href="{CAP}{cap}-antes.webp" target="_blank"><img src="{CAP}{cap}-antes.webp" alt="" loading="lazy"></a><figcaption>Antes</figcaption></figure>'
            f'<figure><a href="{CAP}{cap}-despues.webp" target="_blank"><img src="{CAP}{cap}-despues.webp" alt="" loading="lazy"></a><figcaption>Después</figcaption></figure></div></div>')

partes = []
for titulo, items in BLOQUES:
    partes.append(f"<h2>{E(titulo)}</h2>")
    for t, piezas, nota, cap, tams in items:
        clase = "pant-v" if tams is TAM_J else "pant-s"
        partes.append(f'<section class="caja"><h3>{E(t)} <span class="id">{E(piezas)}</span></h3><p class="mini">{E(nota)}</p><div class="{clase}">'
                      + "".join(par(f"{cap}-{k}", r) for k, r in tams) + "</div></section>")

filas = "".join(f'<tr><td>{E(f["pieza"])}</td><td><code>{E(f["destino"])}</code></td><td>{kb(f["avif"]) if "avif" in f else "—"}</td>'
                f'<td>{kb(f["webp"]) if "webp" in f else kb(f["svg"]) + " (SVG)"}</td></tr>' for f in P)
cambios = "".join(f"<tr><td>{'+' if d > 0 else '−'} <code>{E(u)}</code></td><td>{kb(abs(d))}</td></tr>" for d, u in M["cambios"])
pruebas = "".join(f"<li>{E(x)}</li>" for x in M["pruebas"])
pa, pd = M["peso_antes"], M["peso_despues"]

pagina = f"""<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tanda 2 integrada</title>
<style>
:root{{--bg:#FBF7EE;--card:#fff;--tx:#2B2A26;--mu:#6b655a;--li:#e6dcc8;--ac:#2F5D50}}
@media (prefers-color-scheme:dark){{:root:not([data-theme="light"]){{--bg:#1d1c19;--card:#27251f;--tx:#efe9dc;--mu:#b3ab9b;--li:#3c382f;--ac:#7fb8a5}}}}
:root[data-theme="dark"]{{--bg:#1d1c19;--card:#27251f;--tx:#efe9dc;--mu:#b3ab9b;--li:#3c382f;--ac:#7fb8a5}}
*{{box-sizing:border-box}} body{{margin:0;background:var(--bg);color:var(--tx);font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}}
main{{max-width:1400px;margin:0 auto;padding:24px 16px 60px}} h1{{margin:.2em 0;font-size:1.7rem}} h2{{margin:28px 0 8px}} h3{{margin:0 0 4px;font-size:1.05rem}}
a{{color:var(--ac)}} .mini{{color:var(--mu);font-size:.86em;margin:4px 0}} .lead{{max-width:920px}}
.id{{background:var(--ac);color:#fff;border-radius:6px;padding:1px 7px;font-size:.78em;font-weight:600;margin-left:4px;white-space:nowrap}}
.kpis{{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0}} .kpi{{background:var(--card);border:1px solid var(--li);border-radius:12px;padding:10px 14px;flex:1 1 220px}} .kpi b{{font-size:1.4rem;display:block}}
.caja{{background:var(--card);border:1px solid var(--li);border-radius:14px;padding:12px 16px;margin:14px 0}}
.pant-v,.pant-s{{display:grid;gap:12px;margin-top:8px}} .pant-v{{grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))}} .pant-s{{grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr))}}
.dos{{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:start}}
figure{{margin:0;min-width:0}} figure img{{display:block;width:100%;height:auto;border-radius:8px;border:1px solid var(--li)}} figcaption{{font-size:.8em;color:var(--mu);text-align:center;margin-top:2px}}
.tabla{{overflow-x:auto}} table{{border-collapse:collapse;width:100%;font-size:.9em}} td,th{{border-top:1px solid var(--li);padding:5px 8px;text-align:left;vertical-align:top}} code{{overflow-wrap:anywhere}}
</style></head><body><main>
<p class="mini">Módulo 1 · 1.er grado · Tesoros en el Iberá · tanda 2 Higgsfield integrada · 01/12/2026</p>
<h1>Tanda 2 integrada</h1>
<p class="lead">Las 12 variantes que aprobó Isaac (las recomendadas en <a href="TANDA2.html">TANDA2.html</a>): R10 v1, R11 v2, R12 v1, R13 v1, R14 v2 (con la huella de R15), R16 v2, R17 v2, R19 v1, R22 v1, R23 v2, R24 v1 y R25 v1, en sus pantallas, en AVIF con WebP de respaldo. Capturas en pantalla real: «antes» es main sin integrar y «después» es este cambio, en los mismos momentos. Sin generar nada nuevo: los AVIF salen de los originales de la tanda 2. Las variantes no elegidas (<code>arte/tanda2/</code>) se borraron.</p>
<div class="kpis">
<div class="kpi"><b>{mb(pd)}</b>del sitio al primer toque de la actividad 1: {bb(pd)} (main: {bb(pa)}). {"No sube: " + kb(pa - pd) + " menos." if pd <= pa else "Sube " + kb(pd - pa) + "."}</div>
<div class="kpi"><b>5 × 5</b>actividades × tamaños en la prueba de la fase B: {E(M["faseb_resumen"])}</div>
<div class="kpi"><b>{kb(M["sprite"])}</b>el sprite de los botones semilla (10 íconos + la huella, tope 6 KB), en línea en el juego: sin pedido extra.</div>
<div class="kpi"><b>Sin red</b>{E(M["sinred_resumen"])}</div>
</div>
{''.join(partes)}
<h2>Peso hasta el primer toque</h2>
<div class="caja"><p class="mini">Mismo recorrido que la fase C (bienvenida → Descubrir → compañero → 1.° → la actividad 1 jugable), con el servidor que comprime como Netlify, a 1024×768. Lo que cambió:</p>
<div class="tabla"><table><tr><th>Archivo</th><th>Bytes</th></tr>{cambios}</table></div>
<p class="mini">{E(M["nota_peso"])}</p></div>
<h2>Archivos</h2>
<div class="caja"><div class="tabla"><table><tr><th>Pieza</th><th>Archivo</th><th>AVIF</th><th>WebP</th></tr>{filas}</table></div>
<p class="mini">El WebP es el mismo que se eligió en TANDA2.html; el AVIF sale de la pieza sin pérdida (<code>integrar_tanda2.py</code>). Se borraron los escondites viejos (helecho, pajonal y arbusto: 111 KB).</p></div>
<h2>Pruebas</h2>
<div class="caja"><ul>{pruebas}</ul></div>
</main></body></html>"""
open(os.path.join(AQUI, "TANDA2_INTEGRADA.html"), "w").write(pagina)
print("TANDA2_INTEGRADA.html", len(pagina) // 1024, "KB")
