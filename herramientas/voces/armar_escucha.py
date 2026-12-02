"""Arma herramientas/voces/escucha-frases-nuevas.html: las frases nuevas del módulo 1 y de la
portada, con su audio provisorio, para escucharlas y aprobarlas. No reproduce nada al abrirla.
Uso: python3 herramientas/voces/armar_escucha.py"""
import json, html
from pathlib import Path
AQUI=Path(__file__).parent; RAIZ=AQUI.parents[1]
NOM={'narrador':'Narrador','kapi':'Kapi','guacamayo':'Tatarendy','arandu':'Arandu','garza':'Yrupe'}
juego=json.load(open(RAIZ/'modulos/recursos-1g-m01/voces/catalogo.json'))
sitio=[x for x in json.load(open(RAIZ/'arte/voces/catalogo.json')) if x.get('zona') and (x.get('generado_en') or x.get('status')=='reused')]
ZONA={'portada':'Portada','inicio':'Portada · ¿Cómo querés entrar?','descubrir':'Descubrir','descubrir-1':'Descubrir · mapa de 1.°'}
def tarjeta(x,src,donde):
    voz='Reusada del demo («Soy Yrupé.»)' if x.get('status')=='reused' else ('Clon de la voz del juego (Seed Audio 1.5)' if x.get('voz','').endswith('-juego') else 'Elenco Higgsfield (Bram)')
    t=html.escape(x['texto'])
    return f'<article><b>{NOM.get(x["personaje"],x["personaje"])}</b><p>{t}</p><audio controls preload="none" src="{html.escape(src)}" aria-label="Escuchar: {t}"></audio><small>{html.escape(donde)} · {voz} · {x["id"]}</small></article>'
bj=''.join(tarjeta(x,'../../modulos/'+x['src'],x['origen'].split(':')[0]) for x in juego)
bs=''.join(tarjeta(x,'../../'+x['src'],ZONA.get(x['zona'],x['zona'])) for x in sitio)
pag=f'''<!doctype html><html lang="es-AR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Frases nuevas del módulo 1</title>
<style>:root{{--f:#fcf6e9;--t:#3b2a22;--s:#70645b;--l:#d9ccb1;--c:#fff;--a:#245c5b}}
@media (prefers-color-scheme:dark){{:root{{--f:#1f1b17;--t:#efe6d6;--s:#b5a995;--l:#4a4034;--c:#2a251f;--a:#8fd0c9}}}}
body{{margin:0;background:var(--f);color:var(--t);font:17px/1.5 system-ui,sans-serif}}main{{max-width:1100px;margin:auto;padding:24px 16px 60px}}
h1{{line-height:1.15}}h2{{margin-top:34px;border-top:2px solid var(--l);padding-top:12px}}a{{color:var(--a)}}
.g{{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}}article{{background:var(--c);border:1px solid var(--l);border-radius:12px;padding:14px}}
article p{{margin:.3em 0 .6em;min-height:2.6em}}audio{{width:100%}}small{{display:block;color:var(--s);font-size:12px;margin-top:4px}}
.nota{{background:var(--c);border:1px solid var(--l);border-radius:12px;padding:12px 16px}}</style><main>
<h1>Frases nuevas del módulo 1 y de la portada</h1>
<p class="nota">Voces <b>provisorias</b>, generadas el 30/11/2026. Narrador, Kapi y Tatarendy usan un clon de las voces del juego de los docentes (Seed Audio 1.5 de Higgsfield, con audios del juego como referencia): suenan igual en la portada y en el juego. Arandu usa su voz del elenco del sitio. Al pasar a locutores, cada archivo se reemplaza (ver <a href="LEEME.md">LEEME.md</a> y <a href="GUION_LOCUTORES.md">el guion</a>). Se reproduce una voz por vez.<br>
Cómo salieron los nombres (por transcripción; a confirmar al oído): «Tatarendy» como <i>Tatarendi</i>; «Kapi» como <i>Kapi</i>; «Arandu» como <i>Arandu</i>; «Yrupe» suena <i>Yrupé</i> (aguda, grabación del demo); «Iberá» como <i>Iberá</i>.</p>
<h2>Juego «Tesoros en el Iberá» · {len(juego)} tramos</h2><p>El juego dice cada tramo por separado (como se corta el subtítulo).</p><div class="g">{bj}</div>
<h2>Portada y camino de Descubrir a 1.° · {len(sitio)} frases</h2><div class="g">{bs}</div>
</main><script>document.addEventListener('play',e=>document.querySelectorAll('audio').forEach(a=>{{if(a!==e.target)a.pause()}}),true)</script></html>'''
(AQUI/'escucha-frases-nuevas.html').write_text(pag); print(len(juego),len(sitio))
