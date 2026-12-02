"""Escribe herramientas/tatarendy/ALETEO.html con las medidas de aleteo/salida/info.json y aleteo/pantallas/pantallas.json.
    /usr/local/bin/python3 herramientas/tatarendy/aleteo/pagina.py"""
import json, os
AQ=os.path.dirname(os.path.abspath(__file__)); T=os.path.dirname(AQ)
info=json.load(open(f'{AQ}/salida/info.json')); pant=json.load(open(f'{AQ}/pantallas/pantallas.json'))
JUEGO=os.path.join(T,'../../modulos/recursos-1g-m01/img')
kb=lambda d,n: round(os.path.getsize(os.path.join(d,n))/1024)
hoy={n:kb(f'{AQ}/antes',n) for n in ['tata-c-vuelo.webp','tata-c-vmapa.webp']}
hoy.update({n:kb(JUEGO,n) for n in ['tata-c-parada.webp','tata-c-mapa.webp']+[f'tata-{x}.webm' for x in ('vuela','vmapa','posa','posa-mapa')]})
info={k:v for k,v in info.items() if not (isinstance(v,dict) and os.path.basename(k).endswith('-a'))}   # las A se borraron
html=open(f'{AQ}/pagina.html').read()
html=html.replace('/*DATOS*/', 'const INFO='+json.dumps(info)+';\nconst PANT='+json.dumps(pant)+';\nconst HOY_KB='+json.dumps(hoy)+';')
for k,v in hoy.items(): html=html.replace('{'+k+'}',str(v))
for k,v in info.items():
    if isinstance(v,dict):
        for e,x in v['kb'].items(): html=html.replace('{'+k+'.'+e+'}',str(round(x)))
open(f'{T}/ALETEO.html','w').write(html); print('ok', len(html))
