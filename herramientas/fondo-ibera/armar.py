"""Arma PROPUESTAS.html: el fondo B integrado, antes (main sin integrar) y después, en las 17 pantallas del
juego del módulo 1, con pesos y pruebas.   python3 herramientas/fondo-ibera/armar.py"""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
C = "integrado-capturas/"
kb = lambda b: f"{b/1024:.1f}".replace(".", ",") + " KB"
mil = lambda b: f"{b:,}".replace(",", ".")
P = {f["archivo"]: f for f in json.load(open(os.path.join(AQUI, "pesos.json")))}
A, D = (json.load(open(os.path.join(AQUI, f))) for f in ("peso-antes.json", "peso-despues.json"))
FB = json.load(open(os.path.join(AQUI, "faseb", "juego.json")))
fig = lambda src, cap: f'<figure><a href="{src}"><img src="{src}" alt="{cap}" loading="lazy"></a><figcaption>{cap}</figcaption></figure>'
PANT = [("portada", "portada"), ("P1-01", "Kapi busca el mapa"), ("P1-02", "Tatarendy y los pichones"), ("P1-03", "escondites, canasta y la rama del nido"),
        ("P2-01", "el árbol de los nidos"), ("P2-02", "la palmera"), ("P2-03", "contar los pichones"), ("P2-04", "el árbol, cierre"),
        ("P3-01", "los mensajes"), ("P3-02", "los mensajes del otro nido"), ("P4-01", "la hoja de repaso"), ("P4-02", "repaso"),
        ("P4-03", "repaso con dado"), ("P4-04", "cierre del repaso"), ("P5-01", "formar un grupo"), ("P5-02", "ocaso: el pedacito de mapa"), ("fin", "ocaso: la medalla")]
filas = []
for k in ("dia-h", "dia-v", "ocaso-h", "ocaso-v"):
    a, w = P[f"B-{k}.avif"], P[f"B-{k}.webp"]
    filas.append(f"<tr><td><code>fondo-{k}</code></td><td>{kb(a['tope'])} · {kb(w['tope'])}</td><td>{kb(a['bytes'])} · {kb(w['bytes'])}</td></tr>")
pant = []
for p, que in PANT:
    pant.append(f'<section class="caja"><h3>{p} · {que}</h3><div class="hv"><div class="dos">{fig(C+p+"-h-antes.webp","antes · acostado")}{fig(C+p+"-h-despues.webp","después · acostado")}</div>'
                f'<div class="dosv">{fig(C+p+"-v-antes.webp","antes · parado")}{fig(C+p+"-v-despues.webp","después · parado")}</div></div></section>')
crudo = "".join(f'<div class="dos">{fig(C+f"fondo-{k}-antes.webp", f"antes · fondo-{k}")}{fig(C+f"fondo-{k}-despues.webp", f"después · fondo-{k}")}</div>' for k in ("dia-h", "ocaso-h"))
crudov = "".join(fig(C + f"fondo-{k}-{t}.webp", f"{t} · fondo-{k}") for k in ("dia-v", "ocaso-v") for t in ("antes", "despues"))
sa, sd = A["sitioHastaJugar"]["bytes"], D["sitioHastaJugar"]["bytes"]
html = f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fondo del Iberá</title>
<style>
:root{{--bg:#FBF7EE;--card:#fff;--tx:#2B2A26;--mu:#6b655a;--li:#e6dcc8;--ac:#2F5D50}}
@media (prefers-color-scheme:dark){{:root:not([data-theme="light"]){{--bg:#1d1c19;--card:#27251f;--tx:#efe9dc;--mu:#b3ab9b;--li:#3c382f;--ac:#7fb8a5}}}}
:root[data-theme="dark"]{{--bg:#1d1c19;--card:#27251f;--tx:#efe9dc;--mu:#b3ab9b;--li:#3c382f;--ac:#7fb8a5}}
*{{box-sizing:border-box}} body{{margin:0;background:var(--bg);color:var(--tx);font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}}
main{{max-width:1400px;margin:0 auto;padding:24px 16px 60px}} h1{{margin:.2em 0;font-size:1.7rem}} h2{{margin:28px 0 8px}} h3{{margin:0 0 6px;font-size:1.05rem}}
a{{color:var(--ac)}} .mini{{color:var(--mu);font-size:.86em;margin:4px 0}} .lead{{max-width:920px}}
.kpis{{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0}} .kpi{{background:var(--card);border:1px solid var(--li);border-radius:12px;padding:10px 14px;flex:1 1 220px}} .kpi b{{font-size:1.4rem;display:block}}
.caja{{background:var(--card);border:1px solid var(--li);border-radius:14px;padding:12px 16px;margin:14px 0}}
.hv{{display:grid;grid-template-columns:minmax(0,2.2fr) minmax(0,1fr);gap:14px;align-items:start}} @media (max-width:760px){{.hv{{grid-template-columns:1fr}}}}
.dos,.dosv,.cuatro{{display:grid;gap:8px;grid-template-columns:repeat(2,minmax(0,1fr))}} .cuatro{{grid-template-columns:repeat(4,minmax(0,1fr));max-width:700px}}
.crudo{{display:grid;gap:10px}}
figure{{margin:0;min-width:0}} figure img{{display:block;width:100%;height:auto;border-radius:8px;border:1px solid var(--li)}} figcaption{{font-size:.8em;color:var(--mu);text-align:center;margin-top:2px}}
.tabla{{overflow-x:auto}} table{{border-collapse:collapse;width:100%;font-size:.9em}} td,th{{border-top:1px solid var(--li);padding:5px 8px;text-align:left;vertical-align:top}} code{{overflow-wrap:anywhere}} li{{margin:4px 0}}
</style></head><body><main>
<p class="mini">Módulo 1 · 1.er grado · Tesoros en el Iberá · fondo integrado · 02/12/2026</p>
<h1>Fondo del Iberá: suelo de estero integrado</h1>
<p class="lead">Isaac pidió cambiar el piso de arena («parece una plaza; el Iberá no es así») y eligió la variante <b>B · Orilla del estero</b>: pastizal verde liso con una franja más oscura pegada al agua, juncos y camalotes solo en los bordes, el monte bajo con los pindós y un cielo pálido con dos nubes. Quedaron integrados los cuatro encuadres (día y ocaso, acostado y parado) en AVIF con WebP de respaldo, los colores de las franjas de afuera del escenario (<code>FONDO_COL</code>: día <code>#E8E9D4</code> / <code>#ABB586</code>, ocaso <code>#FACBAB</code> / <code>#A6AA77</code>) y el banner del módulo en la guía docente y el visor, que también usaba este fondo. El agua sigue a la misma altura, así que no se movió nada jugable. Las variantes A y C se borraron. Abajo están las 17 pantallas del juego: «antes» es main sin integrar y «después» es este cambio, en el mismo momento. Tocá una imagen para verla grande.</p>
<div class="kpis">
<div class="kpi"><b>{mil(sd)} B</b>del sitio al primer toque de la actividad 1 (main: {mil(sa)} B). No sube: {sa-sd} B menos.</div>
<div class="kpi"><b>5 × 5</b>fase B: las 5 actividades enteras (con un error y su reintento) en 390×844, 844×390, 768×1024, 1024×768 y 1366×768. El giro conserva el estado, nada queda tapado y hay 0 errores.</div>
<div class="kpi"><b>Sin red</b>la precarga se completa en {D["sinRed"]["segundosPrecarga"]:.0f} s. Sin conexión se abren el mapa, el juego en el sitio, P1-03, P3-02 y P5-01, y suenan las voces.</div>
<div class="kpi"><b>0</b>problemas en <code>probar_vistas</code> (71 vistas, 187 archivos) y <code>probar_sonido</code> pasa. 0 errores de JS y 0 pedidos fallidos en las 68 capturas.</div>
</div>

<h2>Revisión</h2>
<ul class="lead">
<li><b>C1, un solo foco:</b> el suelo es un verde apagado y liso, y lo que se toca o se cuenta (frutos, crías, escondites, canasta, tarjetas, botones) se despega más que sobre la arena. Los juncos y camalotes están en los bordes, lejos de todo lo jugable, y no se parecen a ningún escondite.</li>
<li><b>Animales apoyados:</b> Kapi, Tatarendy y las crías pisan el pastizal en la misma línea que antes, también parados. En P4-01 y P5-01, Tatarendy aparece en vuelo porque la captura lo agarra llegando, igual que en main.</li>
<li><b>Nada cortado:</b> se revisaron las 17 pantallas, acostado y parado. Las franjas de afuera del escenario siguen el cielo y el pastizal, sin bordes de otro color.</li>
<li><b>Pendiente de otro worker:</b> la pose «busca» de Kapi (P1-01) trae pegada una sombra color arena que sobre el verde se nota. Es del dibujo de Kapi y la está arreglando el worker de Kapi.</li>
<li>El service worker pasa a <code>educaplay-fondo-estero-1</code>, así los aparatos que ya entraron bajan el fondo nuevo.</li>
</ul>

<h2>El fondo, en crudo</h2>
<div class="crudo">{crudo}</div>
<div class="cuatro" style="margin-top:10px">{crudov}</div>
<h2>Banner del módulo (guía docente y visor)</h2>
<div class="dos">{fig(C+"banner-antes.webp","antes")}{fig(C+"banner-despues.webp","después")}</div>
<p class="mini">Es el mismo armado de la tanda 2 (R19 v1: Kapi saluda y Tatarendy posada, apoyados en el suelo), sobre el fondo nuevo (<code>banner.py</code>). AVIF de 13,0 KB y WebP de 20,2 KB, antes 13,7 y 22,3 KB. Cuando se integre el Tatarendy nuevo, hay que volver a correr <code>banner.py</code>.</p>

<h2>Peso de cada archivo (AVIF · WebP)</h2>
<div class="tabla"><table><tr><th>Archivo</th><th>Arena (antes)</th><th>Estero (después)</th></tr>{"".join(filas)}</table></div>
<p class="mini">Mismos tamaños de uso: 1920×840 acostado y 960×1800 parado. El navegador baja uno solo, el del encuadre que se ve.</p>

<h2>Las 17 pantallas del juego</h2>
{"".join(pant)}
<p class="mini">Generado con Higgsfield (GPT Image 2.5 · 2k · high; 20,25 créditos en la tanda de propuestas, nada nuevo para integrar). Originales en <code>arte/originales/fondo-ibera/</code> (no se suben). Scripts: <code>optimizar.py</code> (recorte con el agua alineada y tope de peso), <code>banner.py</code>, <code>capturar_integrado.js</code> y <code>armar.py</code>. Las mediciones están en <code>peso-antes.json</code>, <code>peso-despues.json</code> y <code>faseb/juego.json</code>.</p>
</main></body></html>'''
open(os.path.join(AQUI, "PROPUESTAS.html"), "w").write(html); print("ok")
