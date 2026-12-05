#!/usr/bin/env python3
"""D-10 (auditoría 12/2026): cuenta en los CSS del sitio y del juego las var() sin definir, los @keyframes repetidos,
los tokens que el sitio y el juego definen con valores distintos y los colores hex sueltos fuera de tokens.css.
  python3 herramientas/contar_tokens.py   (sale con 1 si hay var() sin definir, keyframes repetidos o tokens dobles)"""
import pathlib, re, sys
from collections import Counter, defaultdict
R = pathlib.Path(__file__).resolve().parent.parent
SITIO = ['tokens.css', 'estilos.css', 'botones.css', 'habitar.css', 'bienvenida.css']
JUEGO = R / 'modulos/1G-M01-tesoros-en-el-ibera.html'
def css_de(t):
    return '\n'.join(re.findall(r'<style[^>]*>(.*?)</style>', t, re.S)) if '<style' in t else t
textos = {f: (R / f).read_text(encoding='utf-8') for f in SITIO if (R / f).exists()}
textos['juego'] = css_de(JUEGO.read_text(encoding='utf-8'))
js = '\n'.join(p.read_text(encoding='utf-8') for p in (R / 'js').glob('*.js')) + JUEGO.read_text(encoding='utf-8')
defs = defaultdict(dict)
for f, t in textos.items():
    for n, v in re.findall(r'(--[\w-]+)\s*:\s*([^;}]+)', t):
        defs[n].setdefault(f, v.strip())
# las que se definen desde JS (style.setProperty('--x') o en atributos style="--x:…")
dinamicas = set(re.findall(r"(--[\w-]+)['\"]?\s*[,:]", js))
prefijos = set(re.findall(r"'(--[\w-]+-)'\s*\+", js))   # p. ej. '--sp-'+k
usadas = Counter(n for t in textos.values() for n in re.findall(r'var\((--[\w-]+)\s*\)', t))
sin = sorted(n for n in usadas if n not in defs and n not in dinamicas and not any(n.startswith(x) for x in prefijos))
kf = Counter(n for f, t in textos.items() if f != 'juego' for n in set(re.findall(r'@keyframes\s+([\w-]+)', t)))   # el juego es otro documento
kf_dentro = [f'{f}:{n}' for f, t in textos.items() for n, c in Counter(re.findall(r'@keyframes\s+([\w-]+)', t)).items() if c > 1]
dobles = sorted(n for n, d in defs.items() if 'juego' in d and any(k != 'juego' for k in d) and len({v.lower() for v in d.values()}) > 1)
hex_sueltos = {re.sub(r'#([0-9a-f])([0-9a-f])([0-9a-f])\b', r'#\1\1\2\2\3\3', h.lower()) for f, t in textos.items() if f != 'tokens.css' for h in re.findall(r'#[0-9a-fA-F]{3,8}\b', re.sub(r'(--[\w-]+)\s*:[^;}]+', '', t))}
print('var() sin definir:', len(sin), sin[:12])
print('keyframes repetidos entre archivos:', [n for n, c in kf.items() if c > 1], '· dentro de un archivo:', kf_dentro)
print('tokens con dos valores entre sitio y juego:', len(dobles), dobles[:12])
print('colores hex únicos fuera de tokens.css:', len(hex_sueltos))
sys.exit(1 if sin or kf_dentro or dobles or [n for n, c in kf.items() if c > 1] else 0)
