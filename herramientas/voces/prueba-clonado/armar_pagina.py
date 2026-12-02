"""Arma comparar-voces.html: por personaje, el audio original del juego (Fish Audio) al lado
de los dos clones (Seed Audio 1.5 en Higgsfield, Qwen3-TTS local) y de la voz del elenco Higgsfield."""
import json, html
from pathlib import Path
AQUI=Path(__file__).parent
f=json.load(open(AQUI/'../referencias/fuentes.json')); fr=json.load(open(AQUI/'frases.json'))
rep=json.load(open(AQUI/'../../../arte/voces/reparto.json'))
NOM={'narrador':'Narrador','kapi':'Kapi','guacamayo':'Tatarendy'}
def audio(src,et):
    if not (AQUI/src).exists(): return f'<p class="falta">{et}: todavía no está.</p>'
    return f'<audio controls preload="none" src="{html.escape(src)}" aria-label="{html.escape(et)}"></audio>'
secs=[]
for k in ['narrador','kapi','guacamayo']:
    orig=''.join(f'<li><span>«{html.escape(x["t"])}»</span>{audio("../../../"+x["f"],"Original: "+x["t"])}</li>' for x in f[k])
    secs.append(f'''<section><h2>{NOM[k]}</h2><p class="frase">Frase nueva de prueba: <b>«{html.escape(fr[k])}»</b></p>
<div class="grilla">
<div class="col orig"><h3>Original del juego</h3><p class="nota">Fish Audio, del demo de los docentes. Son frases que ya están en el juego (no la nueva): sirven de referencia y fueron la muestra para clonar.</p><ol>{orig}</ol></div>
<div class="col"><h3>A · Clon Seed Audio 1.5</h3><p class="nota">Higgsfield, con el original como referencia. 0,24 créditos por frase.</p>{audio(f"seed/{k}.mp3","Seed Audio 1.5: "+fr[k])}</div>
<div class="col"><h3>B · Clon Qwen3-TTS local</h3><p class="nota">En esta compu (Pinokio), con el original como referencia. Sin costo.</p>{audio(f"qwen/{k}.mp3","Qwen3-TTS: "+fr[k])}</div>
<div class="col"><h3>C · Elenco Higgsfield del sitio</h3><p class="nota">Voz «{rep[k]["voice_name"]}» (ElevenLabs), la que usa la portada y el resto del sitio. 0,15 créditos por frase.</p>{audio(f"elenco/{k}.mp3","Elenco Higgsfield: "+fr[k])}</div>
</div></section>''')
pagina=f'''<!doctype html><html lang="es-AR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Comparar voces del juego</title>
<style>
:root{{--fondo:#fcf6e9;--tinta:#3b2a22;--suave:#70645b;--linea:#d9ccb1;--tarjeta:#fff;--acento:#245c5b;--orig:#f3ead6}}
@media (prefers-color-scheme:dark){{:root{{--fondo:#1f1b17;--tinta:#efe6d6;--suave:#b5a995;--linea:#4a4034;--tarjeta:#2a251f;--acento:#8fd0c9;--orig:#332c23}}}}
body{{margin:0;background:var(--fondo);color:var(--tinta);font:17px/1.5 system-ui,sans-serif}}
main{{max-width:1180px;margin:auto;padding:24px 16px 60px}}h1{{line-height:1.15;margin:.2em 0}}
section{{margin:34px 0;padding-top:8px;border-top:2px solid var(--linea)}}h2{{margin:.4em 0 .1em}}h3{{margin:0 0 4px;font-size:1rem}}
.frase{{margin:.2em 0 14px}}.grilla{{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}}
.col{{background:var(--tarjeta);border:1px solid var(--linea);border-radius:12px;padding:14px}}.col.orig{{background:var(--orig)}}
.nota{{color:var(--suave);font-size:.85rem;margin:0 0 10px}}ol{{margin:0;padding-left:1.2em}}li{{margin-bottom:10px}}li span{{display:block;font-size:.9rem}}
audio{{width:100%}}.falta{{color:#ad382e}}.aviso{{background:var(--tarjeta);border:1px solid var(--linea);border-radius:12px;padding:12px 16px}}
</style><main>
<h1>¿Con qué voces sigue el juego del módulo 1?</h1>
<p class="aviso">Las 122 voces que ya tiene el juego «Tesoros en el Iberá» vienen del demo de los docentes y se hicieron con <b>Fish Audio</b>, no con el elenco Higgsfield del sitio. Para las 26 frases nuevas del juego hay que elegir: <b>A</b> o <b>B</b> imitan las voces del juego (clonadas desde sus propios audios); <b>C</b> es el elenco Higgsfield que usa el resto del sitio, y sonaría distinto del resto del juego. Si se eligen las voces del juego, la portada también se haría con esas voces clonadas. Se reproduce una voz por vez.</p>
{''.join(secs)}
</main><script>document.addEventListener('play',e=>document.querySelectorAll('audio').forEach(a=>{{if(a!==e.target)a.pause()}}),true)</script></html>'''
(AQUI/'comparar-voces.html').write_text(pagina)
print('ok')
