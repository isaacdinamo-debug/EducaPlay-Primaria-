#!/usr/bin/env python3
"""Item 244: peso de cada juego (lo que lista su precarga) y del arranque del sitio, en dos árboles, para ver cuánto suma la pasada.
Uso: python3 herramientas/estetica-244/peso.py <árbol antes> <árbol después>"""
import json, os, sys
def juego(raiz, j):
    d = json.load(open(os.path.join(raiz, f'modulos/recursos-{j}/precarga.json'), encoding='utf-8'))
    rutas = {r.split('?')[0] for r in d['rutas']}
    return sum(os.path.getsize(os.path.join(raiz, r)) for r in rutas if os.path.exists(os.path.join(raiz, r)))
A, B = sys.argv[1:3]; out = {}
for j in ['1g-m01', '1g-m02', '1g-m03', '2g-m01', '2g-m02', '2g-m03']:
    a, b = juego(A, j), juego(B, j); out[j] = [a, b]
    print(f'{j}: {a/1e6:.3f} MB → {b/1e6:.3f} MB ({(b-a)/1000:+.1f} KB){"  ¡pasa de 4 MB!" if b > 4e6 else ""}')
json.dump(out, sys.stdout if len(sys.argv) < 4 else open(sys.argv[3], 'w'))
