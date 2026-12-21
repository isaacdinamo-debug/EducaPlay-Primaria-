# Arma herramientas/rediseno-2026-12-16/integracion/index.html: lámina local y autocontenida (imágenes y fuentes
# incorporadas) con el antes y el después de la integración (item 207).
#   python3 herramientas/rediseno-2026-12-16/integracion/armar_lamina.py <capturas-antes> <capturas-despues>
# Las capturas salen de capturar.js (antes: commit ae32c89; después: esta rama).
import base64, io, subprocess, sys, html
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

RAIZ = Path(__file__).resolve().parents[3]
AQUI = Path(__file__).resolve().parent
ORIGEN = 'ae32c89'
ANTES, DESPUES = Path(sys.argv[1]), Path(sys.argv[2])

PANTALLAS = [('portada', 'Portada'), ('P1-01', 'Kapi pierde el mapa'), ('P1-02', 'Llega Tatarendy'), ('P1-03', 'Frutos escondidos'),
  ('P2-01', 'Los pichones del ceibo'), ('P2-02', 'Tantos frutos como pichones'), ('P2-03', 'Contar los pichones'),
  ('P2-04', 'Volver a contar'), ('P3-01', 'Tarjetas de la misma cantidad'), ('P3-02', 'Contar para saber cuántos hay'),
  ('P4-01', 'Repaso 1'), ('P4-02', 'Repaso 2'), ('P4-03', 'Una misma cantidad, distintas formas'), ('P4-04', 'Tatarendy vuelve'),
  ('P5-01', 'Formá un grupo de pichones'), ('P5-02', 'Al atardecer'), ('fin', 'Módulo completado')]

def git_img(rel):
    datos = subprocess.run(['git', 'show', f'{ORIGEN}:{rel}'], cwd=RAIZ, capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(datos)).convert('RGBA')

def b64(im, q=70, fmt='WEBP'):
    buf = io.BytesIO(); im.save(buf, fmt, quality=q, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()

def fuente(rel):
    return 'data:font/woff2;base64,' + base64.b64encode((RAIZ / rel).read_bytes()).decode()

# ---------- fondos de prueba: agua y pasto tomados de las franjas nuevas ----------
def tile_agua(w, h):
    agua = Image.open(RAIZ / 'arte/kit/escenario/v-agua.webp').convert('RGB')
    return agua.resize((w, h)).convert('RGBA')

def tile_pasto(w, h):
    p = Image.open(RAIZ / 'arte/kit/escenario/v-pastizal.webp').convert('RGB')
    c = p.crop((40, 60, 40 + 300, 60 + 300 * h // w))   # suelo, debajo de la orilla
    return c.resize((w, h)).convert('RGBA')

def sombra(w, h, cx, y, ancho):
    s = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(s)
    alto = max(6, ancho // 8)
    d.ellipse((cx - ancho / 2, y - alto / 2, cx + ancho / 2, y + alto / 2), fill=(37, 51, 15, 120))
    return s.filter(ImageFilter.GaussianBlur(alto / 3))

def ficha(sprite, fondo, con_sombra, T=230):
    base = (tile_agua if fondo == 'agua' else tile_pasto)(T, T)
    sp = sprite.copy(); sp.thumbnail((T - 30, T - 34))
    x = (T - sp.width) // 2; y = T - 14 - sp.height
    if con_sombra:
        a = np.array(sp)[..., 3]; cols = np.where(a[-max(3, sp.height // 12):].max(0) > 100)[0]
        ancho = (cols.max() - cols.min()) * .9 if len(cols) else sp.width * .5
        base.alpha_composite(sombra(T, T, x + (cols.mean() if len(cols) else sp.width / 2), T - 14, int(ancho)))
    base.alpha_composite(sp, (x, y))
    return base

def hoja(antes, despues, suelo):
    T = 230; S = Image.new('RGBA', (T * 4 + 18, T), (255, 251, 239, 255))
    for i, (im, fondo, sombra_) in enumerate([(antes, 'agua', False), (antes, 'pasto', False), (despues, 'agua', False), (despues, 'pasto', suelo)]):
        S.alpha_composite(ficha(im, fondo, sombra_), (i * T + (18 if i > 1 else 0), 0))
    return S.convert('RGB')

KIT = ['kapi-habla', 'kapi-mira', 'kapi-sorpresa', 'kapi-espaldas', 'kapi-corre', 'kapi-sentado', 'carpincho', 'carpincho-a',
       'carpincho-b', 'carpincho-c', 'jasy-perfil', 'moroti', 'tero', 'rana', 'alguacil', 'mariposa', 'yvytu-saluda',
       'yvytu-colgada', 'yvytu-trepa', 'ita-asoma', 'ita-nada', 'ita-kapi', 'pata', 'patito', 'patitos', 'pez']
NOTA = {
  'rana': 'Es verde como su mata: solo salió el pasto de los costados; la mata de abajo de las patas sigue. Va a Codex.',
  'alguacil': 'El junco es su percha y queda. Solo se limpió el alfa.', 'mariposa': 'La hoja es su percha y queda. Solo se limpió el alfa.',
  'yvytu-saluda': 'La rama es su percha y queda.', 'yvytu-colgada': 'La rama es su percha y queda.', 'yvytu-trepa': 'La rama es su percha y queda.',
  'pez': 'Las líneas de movimiento pasan al brillo del agua del fondo.',
}
AGUA = {'ita-asoma', 'ita-nada', 'ita-kapi', 'pata', 'patito', 'patitos', 'pez'}
PERCHA = {'alguacil', 'mariposa', 'yvytu-saluda', 'yvytu-colgada', 'yvytu-trepa'}

def kb(p): return round(p.stat().st_size / 1000, 1)

def main():
    fichas = []
    for n in KIT:
        rel = f'arte/kit/personajes/{n}.webp'
        antes = git_img(rel); despues = Image.open(RAIZ / rel).convert('RGBA')
        suelo = n not in AGUA and n not in PERCHA
        nota = NOTA.get(n) or ('Ondas recoloreadas al brillo del agua del fondo; el cuerpo y el corte en la línea de agua siguen como estaban.' if n in AGUA
                               else 'Sin la base de pasto, charco o sombra; el pie queda en el borde de abajo del archivo.')
        antes_kb = round(len(subprocess.run(['git', 'show', f'{ORIGEN}:{rel}'], cwd=RAIZ, capture_output=True).stdout) / 1000, 1)
        fichas.append((n, b64(hoja(antes, despues, suelo), 78), nota, antes_kb, kb(RAIZ / rel), despues.size))
    for n in ['embalsado', 'tronco', 'orilla', 'rama']:
        rel = f'arte/kit/apoyos/{n}.webp'
        antes = git_img(rel); despues = Image.open(RAIZ / rel).convert('RGBA')
        nota = {'embalsado': 'Sin ondas teal ni contorno gris: el borde de agua y el reflejo los dibuja la escena en el tono del agua.',
                'tronco': 'Sin ondas teal: queda la madera; el agua la pone la escena.'}.get(n, 'Solo alfa.')
        antes_kb = round(len(subprocess.run(['git', 'show', f'{ORIGEN}:{rel}'], cwd=RAIZ, capture_output=True).stdout) / 1000, 1)
        fichas.append(('apoyo · ' + n, b64(hoja(antes, despues, False), 78), nota, antes_kb, kb(RAIZ / rel), despues.size))
    for n in ['garza', 'tortuga', 'arandu', 'yabiru', 'yarara']:
        antes = git_img(f'arte/ibera/{n}.webp'); p = RAIZ / f'modulos/recursos-1g-m01/img/vecino-{n}.webp'
        despues = Image.open(p).convert('RGBA')
        fichas.append(('vecino · ' + n, b64(hoja(antes, despues, True), 78),
                       'Copia para 1G-M01: el disco de arena pasa al verde del pastizal (sacarlo abría agujeros en las patas). arte/ibera queda igual para el resto del sitio.',
                       kb(RAIZ / f'arte/ibera/{n}.webp'), kb(p), despues.size))

    franjas = []
    for o, nombre in [('h', '1366 × 768'), ('v', '390 × 844'), ('p', '844 × 390')]:
        for capa in ['estero', 'pastizal']:
            rel = f'arte/kit/escenario/{o}-{capa}.webp'
            a = git_img(rel).convert('RGB'); d = Image.open(RAIZ / rel).convert('RGB')
            ancho = 1000 if o == 'h' else 560
            a.thumbnail((ancho, 999)); d.thumbnail((ancho, 999))
            franjas.append((f'{o}-{capa}', nombre, b64(a, 72), b64(d, 72), round(len(subprocess.run(['git', 'show', f'{ORIGEN}:{rel}'], cwd=RAIZ, capture_output=True).stdout) / 1000, 1), kb(RAIZ / rel)))

    pant = []
    for pid, tit in PANTALLAS:
        fila = {}
        for w in (390, 1366):
            for lado, carpeta in (('antes', ANTES), ('despues', DESPUES)):
                im = Image.open(carpeta / f'{pid}-{w}.png').convert('RGB')
                fila[(w, lado)] = b64(im, 56 if w == 1366 else 62)
        pant.append((pid, tit, fila))

    # pesos
    pers = sorted(((p.name, kb(p)) for p in (RAIZ / 'arte/kit/personajes').glob('*.webp')), key=lambda x: -x[1])
    fondo_h = sum(kb(RAIZ / f'arte/kit/escenario/h-{c}.webp') for c in ['cielo', 'estero', 'agua', 'pastizal']) + kb(RAIZ / 'arte/kit/apoyos/embalsado.webp') + kb(RAIZ / 'arte/kit/apoyos/orilla.webp')
    fondo_v = sum(kb(RAIZ / f'arte/kit/escenario/v-{c}.webp') for c in ['cielo', 'estero', 'agua', 'pastizal']) + kb(RAIZ / 'arte/kit/apoyos/embalsado.webp') + kb(RAIZ / 'arte/kit/apoyos/orilla.webp')
    import json
    pre = json.loads((RAIZ / 'modulos/recursos-1g-m01/precarga.json').read_text())
    total = sum((RAIZ / r.split('?')[0]).stat().st_size for r in pre['rutas'] if (RAIZ / r.split('?')[0]).exists()) / 1e6

    E = html.escape
    out = []
    out.append(f'''<!doctype html><html lang="es-AR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>1G-M01 · Integración de personajes y fondos (207)</title><style>
@font-face{{font-family:G;src:url({fuente('modulos/recursos-1g-m01/fuentes/grandstander-700.woff2')})}}
@font-face{{font-family:A;src:url({fuente('fuentes/andika-700.woff2')})}}
*{{box-sizing:border-box}}body{{margin:0;background:#fffbef;color:#153f40;font:16px/1.55 A,sans-serif}}
main,header{{max-width:1460px;margin:auto;padding:22px 4vw}}header{{background:#d8f5ef;border-radius:0 0 36px 36px;padding-block:40px 26px}}
h1,h2,h3{{font:normal clamp(30px,4.6vw,56px)/1.1 G,sans-serif;margin:12px 0}}h2{{font-size:34px;margin-top:50px;border-top:2px solid #a4cdbb;padding-top:24px}}h3{{font-size:24px;margin:26px 0 6px}}
p,li{{max-width:80ch}}nav a{{margin-right:16px;color:#106760}}small{{font-size:14px;color:#365653}}
.par{{display:grid;grid-template-columns:1fr 1fr;gap:12px}}.par figure{{margin:0}}figcaption{{font-size:14px;color:#365653;padding:3px 0}}
.par img,.v390 img{{width:100%;height:auto;display:block;border-radius:12px;box-shadow:0 0 0 1px #153f4029}}.v390 figure{{margin:0}}
.v390{{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:560px}}
.pant{{display:grid;grid-template-columns:minmax(0,560px) minmax(0,1fr);gap:22px;align-items:start}}
.ficha{{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:16px;align-items:center;border-bottom:1px solid #a4cdbb;padding:10px 0}}
.ficha img{{width:100%;height:auto;border-radius:10px}}.rot{{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;font-size:13px;color:#365653;text-align:center;max-width:100%}}
table{{border-collapse:collapse}}td,th{{padding:4px 12px;border-bottom:1px solid #a4cdbb;text-align:left}}td.n{{text-align:right}}
.codex li{{margin-bottom:10px}}.codex b{{color:#106760}}
@media(max-width:900px){{.pant,.ficha{{grid-template-columns:1fr}}}}
</style>
<header><small>EDUCAPLAY PRIMARIA · 207 · 16/12/2026</small><h1>Integración de personajes y fondos</h1>
<p>Tesoros en el Iberá (1G-M01) con el kit de Isaac. Este trabajo no redibuja nada: limpia lo que se puede limpiar, apoya a cada personaje en un plano real del fondo y deja anotado, pieza por pieza, qué hay que redibujar.</p>
<nav><a href="#hecho">Qué se hizo</a><a href="#pantallas">Pantallas</a><a href="#elenco">Personajes</a><a href="#fondos">Fondos</a><a href="#peso">Peso</a><a href="#codex">Lista para Codex</a></nav></header><main>
<h2 id="hecho">Qué se hizo</h2>
<ul>
<li><b>La islita de la captura de Isaac no era del dibujo de Tatarendy.</b> El módulo le pegaba a cada personaje un <code>::before</code> con <code>orilla.webp</code> o <code>embalsado.webp</code>, también sobre el agua. Además, el embalsado traía ondas teal con contorno gris. La mancha borrosa venía horneada en la franja del pastizal, que repetía el reflejo de un camalote que no está.</li>
<li><b>Apoyo:</b> en el pastizal, cada personaje tiene una sombra de contacto suave y elíptica en CSS, a la altura del pie de cada tira (la quieta de Kapi deja 7,4 % libre abajo). En el agua, Tatarendy y los vecinos usan el embalsado limpio. El borde de agua y el reflejo se dibujan en el tono del agua del fondo. Los vecinos de P1-02 bajaron a la orilla.</li>
<li><b>Personajes del kit (26):</b> se sacaron las bases de pasto, charco y sombra. El alfa quedó limpio: umbral, sin islas sueltas, defringe al color opaco vecino, medio píxel de erosión y opaco pleno donde había 254. El pie queda en el borde de abajo. En los personajes de agua, las ondas pasan al brillo del agua del fondo.</li>
<li><b>Fondos:</b> el agua del pastizal es lisa y sigue a la franja de agua, sin reflejo fantasma. El suelo gris, que se leía como tierra seca, pasa a un verde húmedo con la misma luz. El plano lejano del estero baja un poco de contraste y de nitidez. El velo claro del paisaje queda como aire arriba y desaparece en el suelo. En P1-03, P2-02 y P5-01, el pastizal va a escala real y no estirado.</li>
<li>Herramientas en esta carpeta: <code>limpiar_personajes.py</code>, <code>ajustar_fondos.py</code> (los dos leen los originales de ae32c89, se pueden repetir), <code>capturar.js</code> y <code>armar_lamina.py</code>.</li>
</ul>
<h2 id="pantallas">Las 17 pantallas, antes y después</h2><p><small>Capturas con <code>?prueba</code>, 4,2 s después de entrar a cada pantalla. Antes: ae32c89. Después: esta rama.</small></p>''')
    for pid, tit, f in pant:
        out.append(f'<h3>{E(pid)} · {E(tit)}</h3><div class="pant"><div class="v390"><figure><figcaption>Antes · 390</figcaption><img loading="lazy" alt="{E(pid)} antes 390" src="{f[(390,"antes")]}"></figure><figure><figcaption>Después · 390</figcaption><img loading="lazy" alt="{E(pid)} después 390" src="{f[(390,"despues")]}"></figure></div>'
                   f'<div class="par" style="grid-template-columns:1fr"><figure><figcaption>Antes · 1366</figcaption><img loading="lazy" alt="{E(pid)} antes 1366" src="{f[(1366,"antes")]}"></figure><figure><figcaption>Después · 1366</figcaption><img loading="lazy" alt="{E(pid)} después 1366" src="{f[(1366,"despues")]}"></figure></div></div>')
    out.append('<h2 id="elenco">Cada personaje, antes y después del limpiado</h2><p>Cada fila muestra el original sobre agua y sobre pasto, y después la versión limpia. Las versiones que pisan tierra llevan la sombra de contacto que les pone la escena. El agua y el pasto se tomaron de las franjas nuevas del kit.</p>')
    for n, src, nota, akb, dkb, tam in fichas:
        out.append(f'<div class="ficha"><div><div class="rot"><span>antes · agua</span><span>antes · pasto</span><span>después · agua</span><span>después · pasto</span></div><img loading="lazy" alt="{E(n)} antes y después" src="{src}"></div>'
                   f'<div><h3 style="margin-top:0">{E(n)}</h3><p>{E(nota)}</p><small>{akb} KB → {dkb} KB · {tam[0]} × {tam[1]} px</small></div></div>')
    out.append('<h2 id="fondos">Franjas del fondo</h2>')
    for n, vista, a, d, akb, dkb in franjas:
        out.append(f'<h3>{E(n)} <small>({vista}) {akb} KB → {dkb} KB</small></h3><div class="par"><figure><figcaption>Antes</figcaption><img loading="lazy" alt="{E(n)} antes" src="{a}"></figure><figure><figcaption>Después</figcaption><img loading="lazy" alt="{E(n)} después" src="{d}"></figure></div>')
    out.append(f'''<h2 id="peso">Peso</h2><table><tr><th>Pieza</th><th>Tope</th><th>Ahora</th></tr>
<tr><td>Personaje más pesado del kit ({E(pers[0][0])})</td><td class="n">60 KB</td><td class="n">{pers[0][1]} KB</td></tr>
<tr><td>Fondo apaisado (cuatro franjas h, embalsado y orilla)</td><td class="n">150 KB</td><td class="n">{fondo_h:.1f} KB</td></tr>
<tr><td>Fondo vertical (cuatro franjas v, embalsado y orilla)</td><td class="n">150 KB</td><td class="n">{fondo_v:.1f} KB</td></tr>
<tr><td>Módulo 1G-M01 completo (precarga.json)</td><td class="n">5 MB</td><td class="n">{total:.2f} MB</td></tr></table>''')
    out.append((AQUI / 'lista-codex.html').read_text(encoding='utf-8'))
    out.append('</main></html>')
    (AQUI / 'index.html').write_text('\n'.join(out), encoding='utf-8')
    print('index.html', round((AQUI / 'index.html').stat().st_size / 1e6, 2), 'MB')

main()
