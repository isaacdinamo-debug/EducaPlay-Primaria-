"""Arma herramientas/habitar/ANTES_DESPUES_HABITAR.html: capturas de antes (capturas/) y de
después (capturas-despues/, se rehacen con capturar.js) lado a lado, y la lista de voces nuevas
de Habitar para escucharlas. No reproduce nada al abrirla.
Uso: python3 herramientas/habitar/armar_antes_despues.py"""
import json, html, subprocess
from pathlib import Path
AQUI = Path(__file__).parent; RAIZ = AQUI.parents[1]
PARES = [  # (antes, después, qué cambió)
 ('01_inicio', '01_inicio', 'Arriba queda un solo selector: el tema con su personaje (Kapi, la tortuga, el yabirú). Los ciclos pasan a un detalle plegado al final. El botón «Voz activada» propio de Habitar se reemplaza por el control de voz del sitio.'),
 ('01_inicio', '02_lista', '«Para jugar ahora» reemplaza al atajo rápido y a las dos listas: cada situación y cada juego tiene una sola forma de llegar.'),
 ('02_situacion_escena', '03_situacion_escena', 'Al elegir una propuesta, la pantalla queda solo para ella. Kapi reemplaza al otro carpincho y cambia de pose en cada paso.'),
 ('03_situacion_elegir', '04_situacion_respuesta', 'La respuesta se ve en una oración; el resto, en «Leer más». Dicen lo mismo que antes, juntas.'),
 ('04_situacion_escalera', '05_situacion_escalera', 'La escalera de ayudas, sin marcos alrededor.'),
 ('05_situacion_fin', '06_situacion_fin', 'Se saca el botón de demostración «Compartir por WhatsApp».'),
 ('06_escalera_inicio', '07_escalera_inicio', 'Una línea de consigna; la guía para la persona adulta queda plegada.'),
 ('07_escalera_medio', '08_escalera_medio', 'En el primer escalón Kapi ya no dice «Me puse molesto»: invita a intentar de nuevo.'),
 ('10_senal_campanita', '09_senal_campanita', 'Igual que antes, con menos cajas.'),
 ('12_truco_caritas', '10_truco_caritas', 'Una línea de consigna en lugar de los recuadros «Qué hacer» y «Persona adulta».'),
 ('13_truco_triste', '11_truco_triste', 'Kapi nunca está triste ni enojado. Ante cualquier carita responde «Eso que sentís está bien. ¿Probamos un truco y lo intentamos de nuevo?». La carita elegida queda del lado del chico o la chica, no al lado de Kapi.'),
 ('15_truco_fin', '12_truco_fin', 'El cierre fuera de la pantalla, sin recuadro.'),
 ('16_disfrute', '13_disfrute', 'Lo que está en proceso no se muestra: una sola tarjeta con la tortuga, que ahora tiene voz. Sin etiquetas «IA» ni «En proceso».'),
 ('18_segundo_ciclo', '14_segundo_ciclo', 'El segundo ciclo, en un detalle plegado: cómo crece cada tema.'),
]
VISTAS = [('celular_vertical', 'Celular vertical · 390×844'), ('celular_horizontal', 'Celular horizontal · 844×390'), ('escritorio', 'Escritorio · 1366×768 (antes: 1366×850)')]
NOM = {'kapi': 'Kapi', 'guacamayo': 'Tatarendy', 'htortuga': 'La tortuga', 'hyabiru': 'El yabirú'}
VOZ = {'kapi-juego': 'Clon de la voz de Kapi del juego (Seed Audio 1.5)', 'guacamayo-juego': 'Clon de la voz de Tatarendy del juego (Seed Audio 1.5)',
       'tortuga': 'Elenco Higgsfield: Willow (la voz de la tortuga del sitio)', 'yabiru': 'Elenco Higgsfield: Elena (la voz del yabirú del sitio)'}
frases = json.loads(subprocess.check_output(['node', str(RAIZ/'herramientas/voces/frases_habitar.js'), '--json'], cwd=RAIZ))
cat = {x['id']: x for x in json.load(open(RAIZ/'arte/voces/catalogo.json'))}
e = html.escape
def par(vista, a, d, nota):
    return (f'<figure class="par"><div><span>Antes</span><img loading="lazy" src="capturas/{vista}_{a}.jpg" alt="Antes: {e(nota)}"></div>'
            f'<div><span>Después</span><img loading="lazy" src="capturas-despues/{vista}_{d}.jpg" alt="Después: {e(nota)}"></div><figcaption>{e(nota)}</figcaption></figure>')
bloques = ''.join(f'<details {"open" if i == 0 else ""}><summary>{e(t)}</summary>{"".join(par(v, a, d, n) for a, d, n in PARES)}</details>' for i, (v, t) in enumerate(VISTAS))
def tarjeta(f):
    x = cat.get(f['id'], {})
    voz = VOZ.get(x.get('voz', ''), x.get('voz', ''))
    if f.get('src'):
        audio = f'<audio controls preload="none" src="../../{e(f["src"])}" aria-label="Escuchar: {e(f["texto"])}"></audio>'
    else:
        audio = f'<p class="falta">Sin audio: {e(x.get("error", "pendiente"))}</p>'
    loc = f'<small>Se generó leyendo: «{e(x["texto_locucion"])}»</small>' if x.get('texto_locucion') else ''
    if x.get('partes'): loc += f'<small>Unida de {len(x["partes"])} partes generadas por separado (narración y cita).</small>'
    return f'<article class="{"" if f.get("src") else "sin"}"><b>{NOM.get(f["personaje"], f["personaje"])}</b><p>{e(f["texto"])}</p>{audio}{loc}<small>{e(voz)} · {f["id"]}</small></article>'
con = sum(1 for f in frases if f.get('src'))
voces = ''.join(f'<h3>{NOM[p]} · {sum(1 for f in frases if f["personaje"] == p)}</h3><div class="g">{"".join(tarjeta(f) for f in frases if f["personaje"] == p)}</div>' for p in NOM if any(f['personaje'] == p for f in frases))
pag = f'''<!doctype html><html lang="es-AR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Habitar antes y después</title>
<style>:root{{--f:#fcf6e9;--t:#3b2a22;--s:#70645b;--l:#d9ccb1;--c:#fff;--a:#245c5b;--r:#9a3b2a}}
@media (prefers-color-scheme:dark){{:root:not([data-theme="light"]){{--f:#1f1b17;--t:#efe6d6;--s:#b5a995;--l:#4a4034;--c:#2a251f;--a:#8fd0c9;--r:#f0a08c}}}}
:root[data-theme="dark"]{{--f:#1f1b17;--t:#efe6d6;--s:#b5a995;--l:#4a4034;--c:#2a251f;--a:#8fd0c9;--r:#f0a08c}}
body{{margin:0;background:var(--f);color:var(--t);font:17px/1.5 system-ui,sans-serif}}main{{max-width:1180px;margin:auto;padding:24px 16px 60px}}
h1{{line-height:1.15;margin:0 0 8px}}h2{{margin-top:38px;border-top:2px solid var(--l);padding-top:14px}}a{{color:var(--a)}}
.nota{{background:var(--c);border:1px solid var(--l);border-radius:12px;padding:12px 16px}}.nota li{{margin:.2em 0}}
details{{margin:10px 0}}summary{{cursor:pointer;font-weight:700;font-size:1.1rem;padding:8px 0}}
.par{{margin:0 0 26px;display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}}.par div{{min-width:0}}
.par span{{display:block;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--s);margin-bottom:4px}}
.par img{{display:block;width:100%;height:auto;border:1px solid var(--l);border-radius:8px}}figcaption{{grid-column:1/-1;color:var(--s)}}
.g{{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}}article{{background:var(--c);border:1px solid var(--l);border-radius:12px;padding:14px}}
article.sin{{border-color:var(--r)}}article p{{margin:.3em 0 .6em}}audio{{width:100%}}small{{display:block;color:var(--s);font-size:12px;margin-top:4px}}.falta{{color:var(--r);font-weight:600}}
@media (max-width:640px){{.par{{grid-template-columns:1fr}}}}</style><main>
<h1>Habitar lo digital · antes y después</h1>
<div class="nota"><ul>
<li>Un solo foco por pantalla: arriba el tema con su personaje; debajo «Para jugar ahora»; al elegir, la pantalla queda solo para esa propuesta.</li>
<li>Kapi es el guía de «Aprender con autonomía» (mismo dibujo y voz que en el módulo 1); el otro carpincho ya no está. La tortuga y el yabirú siguen como guías de sus temas.</li>
<li>Kapi nunca está triste ni enojado. Se ocultó lo que está en proceso, las etiquetas «IA» y el botón de demostración de WhatsApp. Un único control de voz, el del sitio.</li>
<li>Voces: {con} de {len(frases)} frases con audio provisorio (generado el 01/12/2026). {'Falta ' + str(len(frases) - con) + ', que' if len(frases) - con == 1 else 'Faltan ' + str(len(frases) - con) + ', que'} por ahora suena{'' if len(frases) - con == 1 else 'n'} con la voz del dispositivo; está marcada abajo.</li>
</ul></div>
<h2>Capturas</h2>{bloques}
<h2>Voces nuevas de Habitar · {len(frases)} frases</h2><p>Se reproduce una voz por vez. Al pasar a locutores, cada archivo se reemplaza (ver <a href="../voces/LEEME.md">LEEME.md</a> y <a href="../voces/GUION_LOCUTORES.md">el guion</a>).</p>{voces}
</main><script>document.addEventListener('play',e=>document.querySelectorAll('audio').forEach(a=>{{if(a!==e.target)a.pause()}}),true)</script></html>'''
(AQUI/'ANTES_DESPUES_HABITAR.html').write_text(pag)
print(len(frases), con)
