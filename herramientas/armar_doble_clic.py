#!/usr/bin/env python3
"""Versión de doble clic de los seis juegos de 1.º y 2.º (item 207): una carpeta fuera del repo que se abre con doble clic
(file://) en Chrome y Safari, sin servidor, sin claves y sin configuración.

    python3 herramientas/armar_doble_clic.py <carpeta-destino>

Arma en <carpeta-destino>:
  index.html   la entrada: una tarjeta por juego (nombre, grado y módulo); cada juego se abre en la misma página, debajo
               de una barra con «Volver a los juegos» (también vuelve el botón Atrás del navegador)
  juegos/      copia de lo que usan los seis juegos: el juego, su carpeta de recursos entera y lo que lista su precarga
               (sin el original ni la nivelada de las voces con copia en voces-24k/: herramientas/voces/voces_reemplazadas.py)

Con file:// no hay fetch de JSON, service worker ni módulos ES. Los juegos ya lo contemplan: no piden JSON para jugar (la
precarga sólo la pide el service worker), registran el service worker sólo con http(s) y con doble clic las voces suenan
con un elemento de audio directo (motor-juego.js: cargarVoz; 1G-M03: hablar). No se copian sw.js ni las precargas: el
service worker queda desactivado.
Lo único que file:// no deja y hay que llevar en línea: las imágenes usadas como máscara CSS (piden CORS, y con file:// el
origen es «null»). En 2G-M01 el barro de Kapi usa como máscara el dibujo de cada pose (--dibujo): en la copia esas poses van
como data: URI (KIT_MASCARA). Los demás archivos de los juegos se copian sin cambios.
Se prueba con herramientas/probar_doble_clic.js.
"""
import base64
import html
import json
import re
import pathlib
import shutil
import sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / 'herramientas/voces'))
from voces_reemplazadas import reemplazadas, sin_nombrar, TEXTO  # noqa: E402
JUEGOS = [
    # id, archivo, grado, módulo, nombre (el de cada juego), personaje (del kit o del juego)
    ('1g-m01', '1G-M01-tesoros-en-el-ibera.html', 1, 1, 'Tesoros en el Iberá', 'arte/kit/personajes/kapi-mira.webp'),
    ('1g-m02', '1G-M02-una-pista-una-aventura.html', 1, 2, 'Una pista, una aventura', 'arte/kit/personajes/kapi-corre.webp'),
    ('1g-m03', '1G-M03-en-el-camalotal.html', 1, 3, 'En el camalotal · El viaje de Itá', 'arte/kit/personajes/ita-kapi-grande.webp'),
    ('2g-m01', '2G-M01-cuidado-con-el-tronco-que-respira.html', 2, 1, '¡Cuidado con el tronco que respira!', 'modulos/recursos-2g-m01/img/yrupe.webp'),
    ('2g-m02', '2G-M02-mision-en-las-alturas.html', 2, 2, 'Misión en las alturas', 'arte/kit/personajes/yvytu-trepa.webp'),
    ('2g-m03', '2G-M03-adivina-adivinador.html', 2, 3, 'Adivina adivinador', 'arte/kit/personajes/moroti.webp'),
]
EXCLUIR = {'sw.js', 'index.html'}


def archivos():
    """Lo que usa cada juego: el juego, su carpeta de recursos entera y su precarga (lo que baja para jugarlo sin red)."""
    rutas = set()
    for j, html_, *_ in JUEGOS:
        rutas.add('modulos/' + html_)
        rutas |= {str(f.relative_to(RAIZ)) for f in (RAIZ / f'modulos/recursos-{j}').rglob('*') if f.is_file() and f.name != '.DS_Store'}
        lista = json.loads((RAIZ / f'modulos/recursos-{j}/precarga.json').read_text(encoding='utf-8'))
        rutas |= {r.split('?')[0] for r in lista['rutas']}
    # item 252: sin el original ni la nivelada de las voces que tienen copia a 24k (quedan en el repo, como en Pages)
    rutas -= set(reemplazadas(rutas))
    # 20/12: tampoco los originales con copia nivelada que ningún texto nombra (63 de 2.º M1 y 7 de 2.º M3)
    textos = {r: (RAIZ / r).read_text(encoding='utf-8', errors='replace') for r in rutas if TEXTO.search(r)}
    rutas -= set(sin_nombrar(rutas, textos))
    return sorted(r for r in rutas if r not in EXCLUIR and not r.endswith('precarga.json'))


def mascaras_2g_m01(texto):
    """2G-M01: las poses de KIT también como data: URI para la máscara del barro (CSS mask pide CORS)."""
    kit = re.search(r'const KIT = \{(.*?)\n\};', texto, re.S)
    if not kit:
        sys.exit('2G-M01: no encontré const KIT')
    datos = {}
    for k, ruta in re.findall(r"(\w+):'([^']+\.webp)'", kit.group(1)):
        f = (RAIZ / 'modulos' / ruta).resolve()
        datos[k] = 'data:image/webp;base64,' + base64.b64encode(f.read_bytes()).decode()
    viejo = "--dibujo:url('${KIT[k]}')"
    if texto.count(viejo) != 1:
        sys.exit('2G-M01: no encontré la máscara --dibujo')
    texto = texto.replace(viejo, "--dibujo:url('${KIT_MASCARA[k]||KIT[k]}')")
    linea = '// Versión de doble clic (herramientas/armar_doble_clic.py): las poses en línea para la máscara del barro.\nconst KIT_MASCARA = ' + json.dumps(datos) + ';\n'
    return texto.replace(kit.group(0), kit.group(0) + '\n' + linea, 1)


PARCHES = {'modulos/2G-M01-cuidado-con-el-tronco-que-respira.html': mascaras_2g_m01}


INDICE = '''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Los seis juegos · EducaPlay Primaria</title>
<style>
@font-face{font-family:Grandstander;src:url(juegos/modulos/recursos-1g-m01/fuentes/grandstander-700.woff2) format("woff2");font-weight:700;font-display:swap}
:root{--tinta:#27402f;--osc:#1f5a43;--foll:#3f8150;--verde:#7fb347;--lima:#d3dc5a;--sol:#ffd27a;--oro:#ffcf68;--agua:#3f8f97;--crema:#fff8e6;--lila:#a178ae}
*{box-sizing:border-box;margin:0;padding:0}
html{min-height:100%;background:linear-gradient(180deg,#c9a9cf 0%,#f3c89a 34%,var(--sol) 58%,#f6e7a8 76%,#cfe08a 100%)}
body{min-height:100%;font-family:Grandstander,"Trebuchet MS",system-ui,sans-serif;font-weight:700;color:var(--tinta);-webkit-font-smoothing:antialiased}
.indice{min-height:100%;padding:clamp(18px,4vw,44px) clamp(14px,4vw,48px) 36px;display:flex;flex-direction:column;align-items:center;gap:clamp(16px,3vw,28px)}
header{text-align:center;max-width:860px}
header .marca{display:inline-block;font-size:16px;letter-spacing:.06em;color:var(--crema);background:var(--osc);border-radius:999px;padding:6px 16px 5px}
h1{font-size:clamp(30px,6vw,54px);line-height:1.05;margin:12px 0 6px;color:var(--tinta)}
header p{font-size:clamp(16px,2.2vw,20px);color:var(--osc)}
.grilla{list-style:none;display:grid;gap:clamp(14px,2.4vw,24px);width:min(1120px,100%);grid-template-columns:repeat(auto-fill,minmax(min(100%,310px),1fr))}
.grado{grid-column:1/-1;font-size:clamp(20px,3vw,26px);color:var(--crema);background:var(--foll);justify-self:start;border-radius:14px;padding:6px 16px 4px;margin-top:6px}
.tarjeta{display:flex;flex-direction:column;text-decoration:none;color:inherit;background:var(--crema);border:3px solid var(--tinta);border-radius:26px;overflow:hidden;
  box-shadow:0 6px 0 var(--tinta);transition:transform .15s,box-shadow .15s;height:100%}
.tarjeta:hover,.tarjeta:focus-visible{transform:translateY(-3px);box-shadow:0 9px 0 var(--tinta);outline:none}
.tarjeta:focus-visible{box-shadow:0 9px 0 var(--tinta),0 0 0 5px var(--agua)}
.tarjeta:active{transform:translateY(3px);box-shadow:0 3px 0 var(--tinta)}
.cuadro{position:relative;height:170px;background:linear-gradient(180deg,#d9bde0 0%,#f8cf9c 45%,var(--sol) 70%,var(--verde) 70.5%,var(--foll) 100%);display:flex;align-items:flex-end;justify-content:center}
.cuadro::before{content:"";position:absolute;width:74px;height:74px;border-radius:50%;background:#fff1b8;right:18%;top:30px;box-shadow:0 0 40px 16px rgba(255,236,160,.7)}
.cuadro.agua{background:linear-gradient(180deg,#d9bde0 0%,#f8cf9c 45%,var(--sol) 66%,#9fd0c4 66.5%,#6fb3b0 80%,var(--agua) 100%)}   /* 19/12 (item 237): Itá nada, su cuadro lleva agua */
.cuadro img{position:relative;max-height:150px;max-width:78%;margin-bottom:8px;filter:drop-shadow(0 4px 0 rgba(39,64,47,.25))}
.texto{padding:14px 18px 18px;display:flex;flex-direction:column;gap:8px;flex:1}
.etiqueta{font-size:16px;color:var(--osc);display:flex;gap:8px;flex-wrap:wrap}
.etiqueta span{background:var(--lima);border-radius:999px;padding:3px 11px 2px}
.etiqueta span+span{background:#bfe1dc}
.texto h2{font-size:clamp(21px,2.4vw,25px);line-height:1.15;flex:1}
.jugar{align-self:flex-start;background:var(--foll);color:var(--crema);border-radius:999px;padding:8px 20px 7px;font-size:18px;box-shadow:0 3px 0 var(--osc)}
footer{font-size:16px;color:var(--osc);text-align:center;max-width:700px}
/* el juego abierto: una barra arriba y el juego debajo */
.juego{position:fixed;inset:0;display:none;flex-direction:column;background:var(--tinta)}
body.abierto .juego{display:flex}
body.abierto .indice{display:none}
.barra{flex:none;height:52px;display:flex;align-items:center;gap:12px;padding:0 10px;padding-left:max(10px,env(safe-area-inset-left));background:var(--tinta);color:var(--crema)}
.volver{font:inherit;font-size:16px;color:var(--tinta);background:var(--sol);border:0;border-radius:999px;min-height:44px;padding:10px 18px 9px;cursor:pointer;box-shadow:0 3px 0 #b98d2e;white-space:nowrap}
.volver:focus-visible{outline:3px solid var(--lima);outline-offset:2px}
.barra .titulo{font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.barra .titulo small{font-size:16px;color:var(--lima);margin-right:8px}
.juego iframe{flex:1;width:100%;border:0;background:#fff}
@media (max-width:520px){.cuadro{height:150px}.cuadro img{max-height:132px}.barra .titulo small{display:none}}
@media (prefers-reduced-motion:reduce){.tarjeta{transition:none}}
</style>
</head>
<body>
<main class="indice">
  <header>
    <span class="marca">EducaPlay Primaria · Sol del palmar</span>
    <h1>Los seis juegos</h1>
    <p>Elegí un juego para probarlo. Con «Volver a los juegos» regresás acá.</p>
  </header>
  <ul class="grilla">
__TARJETAS__
  </ul>
  <footer>Versión de prueba para abrir con doble clic, sin internet ni servidor · __FECHA__ · __COMMIT__</footer>
</main>
<section class="juego" aria-label="Juego">
  <div class="barra"><button class="volver" type="button">← Volver a los juegos</button><span class="titulo"></span></div>
</section>
<script>
const JUEGOS=__DATOS__;
const juego=document.querySelector('.juego'), titulo=juego.querySelector('.titulo');
let desdeIndice=false;   // 19/12 (item 237): «Volver» usa Atrás solo si el juego se abrió desde el índice en esta visita
function mostrar(){
  const j=JUEGOS[location.hash.slice(1)];
  const viejo=juego.querySelector('iframe'); if(viejo) viejo.remove();   // al volver, el juego se cierra (y se calla)
  if(!j){ document.body.classList.remove('abierto'); document.title='Los seis juegos · EducaPlay Primaria';
    mostrar.indice=true; desdeIndice=false;
    const t=document.querySelector('.tarjeta[data-id="'+(mostrar.ultimo||'')+'"]'); if(t) t.focus(); return; }
  if(!document.body.classList.contains('abierto')) desdeIndice=!!mostrar.indice;
  mostrar.ultimo=location.hash.slice(1);
  titulo.innerHTML='<small>'+j.grado+'.º grado · Módulo '+j.modulo+'</small>'+j.nombre;
  const f=document.createElement('iframe'); f.src='juegos/modulos/'+j.archivo; f.title=j.nombre; f.allow='autoplay; fullscreen';
  juego.append(f); document.body.classList.add('abierto'); document.title=j.nombre+' · EducaPlay Primaria'; f.focus();
}
document.querySelector('.volver').onclick=()=>{ if(desdeIndice) history.back(); else location.hash=''; };
addEventListener('hashchange',mostrar); mostrar();
</script>
</body>
</html>
'''


def tarjeta(j, archivo, grado, modulo, nombre, personaje):
    return (f'    <li><a class="tarjeta" href="#{j}" data-id="{j}">'
            f'<div class="cuadro{" agua" if j == "1g-m03" else ""}"><img src="juegos/{personaje}" alt=""></div>'
            f'<div class="texto"><div class="etiqueta"><span>{grado}.º grado</span><span>Módulo {modulo}</span></div>'
            f'<h2>{html.escape(nombre)}</h2><span class="jugar">Jugar</span></div></a></li>')


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    destino = pathlib.Path(sys.argv[1]).resolve()
    if RAIZ in destino.parents or destino == RAIZ:
        sys.exit('La carpeta tiene que quedar fuera del repo.')
    juegos = destino / 'juegos'
    if juegos.exists():
        shutil.rmtree(juegos)
    lista = archivos() + [p for *_, p in JUEGOS]
    total = 0
    for r in sorted(set(lista)):
        o = RAIZ / r
        if not o.is_file():
            sys.exit('Falta ' + r)
        d = juegos / r
        d.parent.mkdir(parents=True, exist_ok=True)
        if r in PARCHES:
            d.write_text(PARCHES[r](o.read_text(encoding='utf-8')), encoding='utf-8')
        else:
            shutil.copy2(o, d)
        total += d.stat().st_size
    import datetime
    import subprocess
    commit = subprocess.run(['git', 'rev-parse', '--short', 'HEAD'], cwd=RAIZ, capture_output=True, text=True).stdout.strip()
    tarjetas, grado = [], None
    for t in JUEGOS:
        if t[2] != grado:
            grado = t[2]
            tarjetas.append(f'    <li class="grado">{grado}.º grado</li>')
        tarjetas.append(tarjeta(*t))
    datos = {j: {'archivo': a, 'grado': g, 'modulo': m, 'nombre': n} for j, a, g, m, n, _ in JUEGOS}
    texto = (INDICE.replace('__TARJETAS__', '\n'.join(tarjetas)).replace('__DATOS__', json.dumps(datos, ensure_ascii=False))
             .replace('__FECHA__', datetime.date.today().strftime('%d/%m/%Y')).replace('__COMMIT__', 'commit ' + commit))
    (destino / 'index.html').write_text(texto, encoding='utf-8')
    print(f'{len(set(lista))} archivos ({total / 1048576:.1f} MB) en {juegos}\nEntrada: {destino / "index.html"}')


if __name__ == '__main__':
    main()
