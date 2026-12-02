"""Arma PROPUESTAS.html (botones «Entrar» y escalera de Kapi) con las capturas de capturar.js.
Pasa las capturas PNG a WebP (cwebp) para que el repo no engorde.

    NODE_PATH=<puppeteer-core> node herramientas/botones-escalera/capturar.js
    /usr/local/bin/python3 herramientas/botones-escalera/armar.py
"""
import glob, json, os, subprocess

AQUI = os.path.dirname(os.path.abspath(__file__))
CAP = os.path.join(AQUI, "capturas-propuestas")
for p in glob.glob(os.path.join(CAP, "*.png")):
    subprocess.run(["cwebp", "-quiet", "-q", "76", p, "-o", p[:-4] + ".webp"], check=True); os.remove(p)
for p in glob.glob(os.path.join(AQUI, "capturas-lote2", "*.png")):
    subprocess.run(["cwebp", "-quiet", "-q", "76", p, "-o", p[:-4] + ".webp"], check=True); os.remove(p)
CAPI = os.path.join(AQUI, "capturas-integrado")
for p in glob.glob(os.path.join(CAPI, "*.png")):
    subprocess.run(["cwebp", "-quiet", "-q", "76", p, "-o", p[:-4] + ".webp"], check=True); os.remove(p)
M = json.load(open(os.path.join(AQUI, "medidas.json")))

def kb(rel): return f"{os.path.getsize(os.path.join(AQUI, rel)) / 1024:.1f}".replace(".", ",") + " KB"
def img(n, alt, cls=""): return f'<figure class="{cls}"><img src="capturas-propuestas/{n}.webp" alt="{alt}" loading="lazy"><figcaption>{alt}</figcaption></figure>'

EST = [("antes", "Hoy (main)"), ("A", "A · Madera con brote"), ("B", "B · Fruto de pindó"), ("C", "C · Hoja y huella")]
ESTADOS = [("normal", "Normal"), ("s-hover", "Al pasar / tocar"), ("s-active", "Apretado"), ("s-focus", "Foco con teclado")]

def fila_estados():
    filas = "".join(f'<tr><th>{t}</th>' + "".join(f'<td><img src="capturas-propuestas/estado-{s}-{k}.webp" alt="{t}, {e}"></td>' for s, e in ESTADOS) + "</tr>" for k, t in EST)
    return f'<table class="estados"><tr><th></th>{"".join(f"<th>{e}</th>" for _, e in ESTADOS)}</tr>{filas}</table>'

def pantallas(p, k):
    return "".join(img(f"{p}-{k}-{t}", f"{t.replace('x', '×')}") for t in ("390x844", "844x390"))

def bloque_boton(k, t, desc, contraste):
    return f'''<section class="prop"><h3>{t}</h3><p>{desc}</p><p class="ct">{contraste}</p>
<div class="pantallas"><h4>Elegí tu grado («Aventuras de 1.º grado»)</h4><div class="g2">{pantallas("descubrir", k)}</div>
<h4>Portada · Descubrir</h4><div class="g2">{pantallas("inicio", k)}</div>
<h4>Mapa · tarjeta de un lugar</h4><div class="g2">{pantallas("mapa", k)}</div>
<h4>Proyectar (tarjetas para adultos; Acompañar usa la misma tarjeta)</h4><div class="g2">{pantallas("proyectar", k)}</div></div></section>'''

ICONOS = ["esperar", "preguntar", "pista", "mostrar", "juntos"]
ROT = ["Esperar un poquito", "Preguntar", "Pedir una pista", "Mostrar una parte", "Hacerlo juntos"]
def set_iconos(v):
    peso = sum(os.path.getsize(os.path.join(AQUI, f"iconos/{v}-{n}.webp")) for n in ICONOS) / 1024
    celdas = "".join(f'<div class="ic"><img src="iconos/{v}-{n}.webp" alt=""><img class="chico" src="iconos/{v}-{n}.webp" alt=""><span>{r}</span></div>' for n, r in zip(ICONOS, ROT))
    return f'<div class="set">{celdas}</div><p class="ct">5 WebP de 120 px: {peso:.1f} KB en total (a 48 y 28 px se siguen leyendo).</p>'.replace(".", ",", 1) if False else f'<div class="set">{celdas}</div><p class="ct">5 WebP de 120 px · {f"{peso:.1f}".replace(".", ",")} KB en total. Al lado, el mismo ícono a 28 px.</p>'

def med(k):
    a = M[f"{k} 390x844"]; b = M[f"{k} 844x390"]
    cort = ", ".join(sorted(set(a["rotulosCortados"] + b["rotulosCortados"]))) or "ninguno"
    return f'Kapi sobre el escalón: {a["kapiAireSobreEscalon"]} px de aire (negativo = pisa el borde) · rótulos que se salen: {cort} · ancho de escalón 390: {a["anchoEscalones"][0]} px · desborde horizontal: {"sí" if a["desborde"] or b["desborde"] else "no"}.'

TAMS = [("390x844", "390×844"), ("844x390", "844×390"), ("1366x768", "1366×768")]
PANT = [("descubrir", "Elegí tu grado («Aventuras de 1.º grado»)"), ("inicio", "Portada · Descubrir"), ("mapa", "Mapa · tarjeta de un lugar"), ("proyectar", "Proyectar"), ("acompanar", "Acompañar")]
def integrado():
    est = "".join(f'<tr><th>{t}</th>' + "".join(f'<td><img src="capturas-integrado/estado-{s}-{l}.webp" alt="{t}, {e}"></td>' for s, e in (("normal", "normal"), ("hover", "mouse encima"), ("active", "apretado"), ("focus", "foco con Tab"))) + "</tr>" for l, t in (("antes", "Antes"), ("despues", "Después")))
    est = f'<table class="estados"><tr><th></th><th>Normal</th><th>Mouse encima</th><th>Apretado</th><th>Foco con Tab</th></tr>{est}</table>'
    bloques = ""
    for k, t in PANT:
        filas = "".join(f'<div class="ad"><span>{r}</span>' + "".join(f'<figure><img src="capturas-integrado/{k}-{l}-{tam}.webp" alt="{t}, {r}, {l}" loading="lazy"><figcaption>{"Antes" if l == "antes" else "Después"}</figcaption></figure>' for l in ("antes", "despues")) + "</div>" for tam, r in TAMS)
        bloques += f"<h4>{t}</h4>{filas}"
    return f'''<section class="prop integ"><h2 style="border:0;margin-top:10px;padding-top:0">Integrado · estilo A (madera con brote)</h2>
<p>Isaac eligió el A. Ya está en el sitio: el «Entrar» de cada grado deja el rojo de ceibo y pasa a la madera oliva con brote y flecha, igual que la puerta Descubrir y la tarjeta del mapa; el «Entrar →» y «Ver la propuesta →» de las tarjetas de Proyectar y Acompañar pasan a botón chico de madera en el color de la zona. Antes en <b>main sin el cambio</b>, después con el cambio, en las tres resoluciones (<code>capturar_integrado.js</code>).</p>
<p class="ct">Contraste: para que el texto papel pase AA en todo el alto del botón, la madera oliva pasa a <code>--oliva</code> (#52633B) y el brillo de arriba baja de 22 % a 9 %: 6,3:1 abajo y 5,0:1 en lo más claro (antes 4,7 y 2,8). Lo mismo vale para los botones de zona: estero 4,6:1 y barro 4,5:1 en lo más claro. Botones chicos de las tarjetas: 5,6:1. Foco: anillo tinta sobre el botón (15,7:1 contra el papel). Con «reducir movimiento» no hay desplazamientos.</p>
<h4>Estados del «Entrar» de 1.º grado (1366×768, con mouse y teclado de verdad)</h4><div class="tabla-scroll">{est}</div>{bloques}</section>'''

T5 = [("390x844", "390×844"), ("844x390", "844×390"), ("768x1024", "768×1024"), ("1024x768", "1024×768"), ("1366x768", "1366×768")]
def ad(pref, tams, alt):
    return "".join(f'<div class="ad"><span>{r}</span>' + "".join(f'<figure><img src="capturas-lote2/{pref}-{l}-{t}.webp" alt="{alt}, {r}, {l}" loading="lazy"><figcaption>{"Antes" if l == "antes" else "Después"}</figcaption></figure>' for l in ("antes", "despues")) + "</div>" for t, r in tams)
def lote2():
    orejas = "".join(f'<figure><img src="capturas-lote2/orejas-{l}-{t}.webp" alt="Botón de Kapi, {l}, {r}" style="width:auto;max-width:100%;height:120px"><figcaption>{"Antes" if l == "antes" else "Después"} · {r}</figcaption></figure>' for t, r in (("390x844", "390×844"), ("844x390", "844×390"), ("1366x768", "1366×768")) for l in ("antes", "despues"))
    return f'''<section class="prop integ"><h2 style="border:0;margin-top:10px;padding-top:0">Integrado el 2/12 · juego del módulo 1 y escalera de Habitar</h2>
<p>Antes en <b>main sin el cambio</b> (ya con el fondo B del estero), después con el cambio (<code>capturar_lote2.js</code>). La prueba de fase B (<code>herramientas/auditoria-m1/fase-b/probar_fase_b.js</code>) suma dos chequeos que fallan si vuelve a pasar: <b>Kapi toca un nido</b> (con 8 px de aire) y <b>un personaje, nido, pichón o pieza jugable queda recortado</b> por el borde del escenario.</p>
<h3>1. Las orejas de Kapi asoman del círculo</h3>
<p>El botón de ayuda usaba una carita recortada con las orejas cortadas. Ahora la cabeza entera (<code>kapi-cabeza.webp</code>, 10 KB, de la pose de reposo) va como capa sobre el botón: el círculo la recorta sólo abajo y a los lados, y las orejas quedan por encima del aro. La zona de toque no cambia (64 px + 10 px de margen; la capa no toma toques) y no pisa otros botones en ninguna de las 5 medidas. El «?» de «trabado» se corrió un poco para no tapar la oreja derecha.</p>
<div class="g4" style="grid-template-columns:repeat(6,minmax(0,1fr))">{orejas}</div>
<h3>2. Kapi ya no queda debajo del nido (P2-01, P2-03 y P2-04)</h3>
<p>Pasaba en apaisado (844×390, 1024×768 y 1366×768): Kapi está en x 160 y el nido de 3 crías de abajo a la izquierda del árbol (226 px de ancho) le quedaba apoyado en la cabeza. El árbol se corrió 140 a la derecha y Tatarendy espera a la derecha del árbol (x 1000), fuera de la copa; en vertical todo queda igual que antes (centrado). Kapi en el suelo con aire alrededor, el nido en su rama.</p>
{ad("p201", T5, "P2-01, árbol de los nidos")}
<h3>3. El nido de P5-01 ya no queda cortado por la «franja»</h3>
<p>La franja lisa era el borde de abajo del escenario: el nido grande estaba apoyado en y 536 con 148 px de alto y se salía del escenario de diseño (560), que recorta lo que sobra. En apaisado sobresalía 25 a 41 px. Se subió a y 488 (con las dos filas de pichones): entra entero en todas las medidas. No se tocó el fondo. La prueba encontró además un caso que ya estaba en main y no se tocó porque otro worker está cambiando a Tatarendy: en P5-01 en 390×844, la cola de Tatarendy queda recortada a la derecha.</p>
{ad("p501", T5, "P5-01, nido grande")}
<h3>4. Sin la sombra color arena en las poses de Kapi</h3>
<p>Las poses «busca», «dale», «uy» y «reposo» y las tiras «habla», «camina» y «quieta» traían pegada la elipse de arena (y algunos pastitos sueltos). <code>herramientas/sacar_sombra_arena.py</code> la saca sin tocar el dibujo y pone una sombra suave neutra que sirve sobre el estero verde y sobre arena. Las imágenes quedan más livianas (por ejemplo, «busca» de 112 a 90 KB).</p>
<div class="g2" style="grid-template-columns:1fr 1fr"><figure><img src="capturas-lote2/sombras-antes.webp" alt="Poses de Kapi antes, sobre verde y sobre arena"><figcaption>Antes (arriba sobre verde, abajo sobre arena)</figcaption></figure><figure><img src="capturas-lote2/sombras-despues.webp" alt="Poses de Kapi después"><figcaption>Después</figcaption></figure></div>
{ad("p101", T5[:2] + T5[4:], "P1-01, Kapi busca el mapa")}
<h3>5. La escalera de Kapi con los íconos v2 (objetos del Iberá)</h3>
<p>Isaac eligió el set v2. Escalones de madera con borde de pasto, ícono ilustrado (caracol, globo con pluma, luciérnaga, huellas y pata con ala; 5 WebP + AVIF de unos 3 KB cada uno), rótulos sin cortar en sílabas y Kapi parado sobre el escalón (pisa 3 px el borde). Cuando el escalón es ancho y bajo (celular acostado, compu), el ícono va al lado del rótulo. Ningún rótulo se sale y no hay desborde horizontal en las tres medidas.</p>
{ad("escalera", (("390x844", "390×844"), ("844x390", "844×390"), ("1366x768", "1366×768")), "La escalera de Kapi")}</section>'''

HTML = f'''<!doctype html><html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Botones y escalera de Kapi</title>
<style>
:root{{--fondo:#F7F2E7;--papel:#FFFDF8;--tinta:#2B2A26;--suave:#6B6457;--linea:#E2D7C1;--acento:#2F5D50;--crema:#F5EEDC;--ok:#52633b}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--fondo);color:var(--tinta);font:16px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}}
main{{max-width:1180px;margin:0 auto;padding:28px 16px 60px}}h1{{font-size:clamp(1.6rem,4vw,2.3rem);margin:0 0 6px}}h2{{margin:42px 0 8px;font-size:1.45rem;border-top:3px solid var(--linea);padding-top:20px}}
h3{{margin:26px 0 4px}}h4{{margin:16px 0 6px;font-size:.95rem;color:var(--suave)}}.lead{{font-size:1.05rem;max-width:75ch}}
.reco{{background:#e4edcf;border:2px solid var(--ok);border-radius:14px;padding:14px 18px;margin:16px 0}}.reco b{{color:#2f3d1f}}
.ct{{font-size:.9rem;color:var(--suave)}}figure{{margin:0}}figcaption{{font-size:.8rem;color:var(--suave)}}
.g2{{display:grid;grid-template-columns:minmax(0,260px) minmax(0,1fr);gap:12px;align-items:start}}.g2 img,.g4 img{{width:100%;height:auto;border:2px solid var(--linea);border-radius:10px;background:#fff}}
.g4{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}}
.prop{{background:var(--papel);border:2px solid var(--linea);border-radius:16px;padding:6px 18px 18px;margin:16px 0}}
.estados{{border-collapse:collapse;width:100%;background:var(--papel)}}.estados th,.estados td{{border:1px solid var(--linea);padding:6px;text-align:left;font-size:.85rem;vertical-align:middle}}.estados img{{max-width:100%;height:auto;display:block}}
.ad{{display:grid;grid-template-columns:90px minmax(0,1fr) minmax(0,1fr);gap:10px;align-items:start;margin:6px 0}}.ad span{{font-size:.85rem;color:var(--suave);padding-top:8px}}.ad img{{width:100%;height:auto;border:2px solid var(--linea);border-radius:10px}}
.integ{{border-color:var(--ok);border-width:3px}}
.tabla-scroll{{overflow-x:auto}}.set{{display:flex;flex-wrap:wrap;gap:14px}}.ic{{display:grid;grid-template-columns:auto auto;gap:4px 8px;align-items:end;background:#fffaf0;border:2px solid var(--linea);border-radius:12px;padding:10px}}
.ic img{{width:72px;height:72px;object-fit:contain}}.ic img.chico{{width:28px;height:28px}}.ic span{{grid-column:1/-1;font-size:.85rem;font-weight:600}}
ul.cr li{{margin:4px 0}}code{{background:#efe6d2;padding:0 4px;border-radius:4px}}
@media(max-width:700px){{.ad{{grid-template-columns:1fr 1fr}}.ad span{{grid-column:1/-1}}.g2,.g4{{grid-template-columns:1fr}}.g2 figure:first-child{{max-width:260px}}}}
</style></head><body><main>
<h1>Botones más amables y escalera de Kapi</h1>
<p class="lead">Propuestas para el pedido de Isaac: el «Entrar» rojo de «Aventuras de 1.º grado» se siente invasivo, y los íconos de «La escalera de Kapi» son básicos y no están a la altura del resto. Arriba, lo ya integrado: el lote del 2/12 (juego del módulo 1 y escalera con los íconos v2) y el estilo A del botón «Entrar». En las propuestas, las capturas son de <b>main</b> con cada propuesta inyectada en la pantalla real (<code>capturar.js</code>), en celular parado (390×844) y acostado (844×390).</p>
{lote2()}
{integrado()}
<div class="reco"><b>Recomendación (antes de elegir).</b> Botones: <b>B · Fruto de pindó</b> para los botones de chicos (Elegí tu grado, Descubrir y mapa), con su versión chica en el color de la zona para Proyectar y Acompañar. Es el objeto que se busca en el juego, invita a tocar, tiene la forma de semilla de la barra R14 y no grita como el rojo. Escalera: <b>escalones de madera + íconos v2 (objetos del Iberá)</b>. Se leen mejor a tamaño chico que los de Kapi, y Kapi queda como único personaje sobre la escalera (C1: un solo foco). El círculo verde ya no está en main: lo reemplazó el árbol R22.</div>

<h2>1. Botón «Entrar»</h2>
<p>La familia: el <code>Entrar</code> de cada tarjeta de «Elegí tu grado» (el único en rojo de ceibo, <code>estilos.css</code> «Descubrir: botón principal sin madera»), el de la puerta Descubrir de la portada, el de la tarjeta de cada lugar del mapa (Entrar / Jugar otra vez) y el enlace «Entrar →» de las tarjetas de Proyectar y Acompañar. Todas las propuestas mantienen la ficha de madera de <code>botones.css</code> (contorno castaño #513322, canto de madera) y solo cambian color, forma y el detalle ilustrado.</p>
<h3>Estados del botón de 1.º grado</h3><div class="tabla-scroll">{fila_estados()}</div>
<p class="ct">El foco con teclado se ve en la tarjeta entera (el enlace es la tarjeta) y se dibuja sobre el botón: anillo castaño #2B1D14 con aire crema, 15,7:1 contra el papel.</p>
{bloque_boton("antes", "Hoy en main (antes)", "El Entrar de las tarjetas de grado es el único botón rojo del sitio: sin la madera, con canto rojo y contorno casi negro. Al lado de los botones oliva y madera del resto, grita.", "Contraste: papel sobre rojo maduro 6,3:1.")}
{bloque_boton("A", "A · Madera con brote", "El mismo botón oliva con brote que ya tiene la puerta Descubrir y el mapa, más una flecha. Coherencia total y cero piezas nuevas, pero es el más «de interfaz»: invita poco.", "Contraste: texto papel sobre oliva 4,7:1 (en el brillo de arriba baja a 2,8:1; es texto grande y grueso, pasa el 3:1 de AA para texto grande).")}
{bloque_boton("B", "B · Fruto de pindó", "Semilla redonda color miel con el fruto de pindó del juego a la izquierda; al pasar o tocar, el fruto da un saltito (sin movimiento si el sistema pide reducirlo). El brote queda como la hojita del fruto. En adultos, semilla chica en el color suave de la zona.", "Contraste: texto castaño #3B2414 sobre miel 7,8:1 (AAA); contorno sobre la tarjeta 9:1. Adultos: 4,9:1 (estero) y 4,7:1 (barro). Peso extra: 0 (el fruto ya está en el sitio).")}
{bloque_boton("C", "C · Hoja y huella", "Papel crudo con contorno castaño y una hoja del camalote con la huella de Kapi (la misma de R15) que da un pasito al tocar. Es el más sereno y elegante; al ser claro, se destaca menos sobre las tarjetas claras.", "Contraste: texto castaño sobre papel 10,9:1 (AAA). Adultos 5,6:1. Peso extra: huella SVG de 0,4 KB.")}

<h2>2. La escalera de Kapi</h2>
<h3>El círculo verde</h3>
<p>Era la copa del árbol hecha con CSS (<code>.hj-arbol::before</code>: un óvalo #cfe8b0 con borde verde) donde colgaba el fruto naranja que Kapi quiere alcanzar. Sin tronco ni hojas, se leía como un globo sin sentido. En main ya está reemplazado por el árbol de la tanda 2 (R22) con el fruto de pindó en la copa (commit 1b883ed); la captura de Isaac es de la versión publicada antes de esa integración. No hace falta tocar nada más: queda el árbol, que le da sentido a la escalera («el fruto está alto»).</p>
<div class="g4">{img("escalera-antes-390x844", "Hoy en main · 390×844")}<figure><img src="capturas/escalera.png" alt="Captura de Isaac"><figcaption>Captura de Isaac (versión publicada, con el círculo)</figcaption></figure>{img("escalera-antes-844x390", "Hoy en main · 844×390")}</div>
<h3>Qué cambia en los escalones (las dos variantes)</h3>
<ul class="cr"><li>Escalones de madera del estero con contorno castaño (como Kapi y los botones) y un borde de pasto arriba, en lugar del turquesa plano. El escalón usado se pone verde claro con un tilde.</li>
<li>Rótulos sin cortar en sílabas: se parten donde corresponde («Esperar / un poquito», «Pedir / una pista», «Hacerlo / juntos»), sin guiones, con letra que se adapta al ancho del escalón. «Pregun-tar» ya no pasa.</li>
<li>Escalones más altos (100 a 196 px parado) para que entren ícono y rótulo; el primero ya no se corta abajo.</li>
<li>Kapi apoyado: el pie pisa 3 px el borde del escalón, sin aire. En main tampoco hay aire (0 px); lo que se veía flotando era la versión anterior.</li></ul>
<h3>Íconos v1 · Kapi (y Tatarendy) haciendo la acción</h3>{set_iconos("v1")}
<div class="g2">{img("escalera-E1-390x844", "390×844")}{img("escalera-E1-844x390", "844×390")}</div><p class="ct">{med("E1")}</p>
<h3>Íconos v2 · objetos del Iberá</h3>
<p>Caracol sobre un camalote (esperar sin apuro), globo de diálogo con una pluma de Tatarendy (preguntar), luciérnaga (una lucecita = una pista), tres huellas de carpincho con la primera marcada (te muestro el primer tramo) y la pata de Kapi con el ala de Tatarendy sosteniendo un fruto de pindó (hacerlo juntos).</p>{set_iconos("v2")}
<div class="g2">{img("escalera-E2-390x844", "390×844")}{img("escalera-E2-844x390", "844×390")}</div><p class="ct">{med("E2")}</p>

<h2>3. Criterios</h2>
<ul class="cr"><li><b>C1 un solo foco</b>: B pone el foco en un botón cálido sin competir con Kapi; en la escalera v2 Kapi es el único personaje (en v1 aparece seis veces).</li>
<li><b>C2/C3</b>: los botones se ven como botones (canto de madera); los íconos de la escalera viven dentro del escalón y no se confunden con el fruto del árbol.</li>
<li><b>C5 grande para dedos</b>: botones de 68 px de alto; escalones de 61 px de ancho en 390 y 100+ px de alto.</li>
<li><b>C6 sin texto en los dibujos</b>: ningún ícono tiene letras ni signos (el globo de preguntar está vacío).</li>
<li><b>C7/C8 mismo estilo y personajes</b>: generados con Kapi, Tatarendy, el árbol R22 y el fruto como referencia; mismo trazo castaño y paleta del Iberá. Kapi siempre contento o tranquilo, nunca triste.</li>
<li><b>C9/C10</b>: la acción de cada escalón se entiende por el dibujo y coincide con lo que dicen Kapi y Tatarendy al tocarlo.</li>
<li><b>Liviano</b>: botón B, 0 KB nuevos; botón C, 0,4 KB; íconos de la escalera, unos 23 KB (v2) o 31 KB (v1) en WebP. Al integrar se pueden pasar a AVIF como el resto.</li></ul>
<h2>4. Créditos y archivos</h2>
<p>Higgsfield: 4,5 créditos (2 pedidos de GPT Image 2.5 en calidad alta, 2K, fondo transparente: un set completo por variante, con hoja de referencia de Kapi, Tatarendy, árbol R22 y fruto). Originales fuera del repo; recortes en <code>iconos/</code>. CSS de las propuestas en <code>propuestas/</code>; para integrar hay que sumar el <code>&lt;span class="p-ico"&gt;</code> al marcado de los botones y cambiar el ícono y los rótulos en <code>js/habjuegos.js</code>.</p>
</main></body></html>'''
open(os.path.join(AQUI, "PROPUESTAS.html"), "w").write(HTML)
print("PROPUESTAS.html", len(HTML))
