"""AVIF de las tiras de Tatarendy parada, habla y saluda (el WebP queda de respaldo). Compensa el peso de la llegada nueva.
    /usr/local/bin/python3 herramientas/tatarendy/aleteo/avif_parada.py"""
import os
from PIL import Image
J=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../modulos/recursos-1g-m01/img')
for n in ['tata-c-parada','tata-c-habla','tata-c-saluda']:
    Image.open(f'{J}/{n}.webp').save(f'{J}/{n}.avif',quality=54,speed=3); print(n,os.path.getsize(f'{J}/{n}.avif'))
