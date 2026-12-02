"""Cuadros de inicio/fin para Seedance (fondo verde liso, 1024×1024), misma escala que el juego.
    /usr/local/bin/python3 herramientas/tatarendy/aleteo/entradas.py
Escala: en el juego (w=140) el vuelo mide 212 px de celda de 256 y la parada 184 px de alto de 240,
así que se pasa todo a px de pantalla y se multiplica por K."""
import os, numpy as np
from PIL import Image, ImageOps
AQ=os.path.dirname(os.path.abspath(__file__)); T=os.path.dirname(AQ)
import sys; sys.path.insert(0,T)
C=lambda n: Image.open(f'{T}/cuadros/{n}.png').convert('RGBA')
VERDE=(0,200,70,255); L=1024
def sin_piso(im):
    a=np.asarray(im).copy(); bb=im.getbbox(); y0=int(bb[1]+(bb[3]-bb[1])*.72)
    rgb=a[y0:,:,:3].astype(int)
    ar=(rgb[...,0]>150)&(rgb[...,1]>120)&((rgb[...,0]-rgb[...,1])<50)&(rgb[...,2]<rgb[...,1]-8)
    a[y0:,:,3][ar]=0; return Image.fromarray(a,'RGBA')
# px de pantalla por px de lámina (w=140)
f_vuelo=212/ (256/253*777)          # celda 256 cubre 777 px de lámina (+margen)
f_par=(1.08*170)/653
K=2.2                                # px del lienzo por px de pantalla
def pegar(fondo, im, f, cx, abajo=None, cy=None):
    fig=im.crop(im.getbbox()); fig=fig.resize((round(fig.width*f*K),round(fig.height*f*K)),Image.LANCZOS)
    x=int(cx-fig.width/2); y=int(abajo-fig.height) if abajo is not None else int(cy-fig.height/2)
    fondo.alpha_composite(fig,(x,y)); return (x,y,x+fig.width,y+fig.height)
def lienzo(): return Image.new('RGBA',(L,L),VERDE)
out={}
v=lienzo(); out['vuela']=pegar(v,C('vuelo-base'),f_vuelo,L/2,cy=L*.44); v.convert('RGB').save(f'{AQ}/entrada/vuela.png')
m=lienzo(); out['vmapa']=pegar(m,C('vpapel-base'),f_vuelo,L/2,cy=L*.44); m.convert('RGB').save(f'{AQ}/entrada/vmapa.png')
# posarse: arranca volando arriba a la derecha (llega desde la derecha, mira a la izquierda) y termina parada en el suelo, centrada
SUELO=int(L*.9)
a=lienzo(); out['posa_ini']=pegar(a,C('vuelo-base'),f_vuelo,L*.6,cy=L*.33); a.convert('RGB').save(f'{AQ}/entrada/posa-ini.png')
p=ImageOps.mirror(sin_piso(C('parada-base')))
b=lienzo(); out['posa_fin']=pegar(b,p,f_par,L*.47,abajo=SUELO); b.convert('RGB').save(f'{AQ}/entrada/posa-fin.png')
print(out, f_vuelo, f_par)
# posarse con el mapa (P5-02): arranca volando con el mapa y termina parada con el mapa en el pico
c=lienzo(); out['pmapa_ini']=pegar(c,C('vpapel-base'),f_vuelo,L*.6,cy=L*.33); c.convert('RGB').save(f'{AQ}/entrada/pmapa-ini.png')
pm=ImageOps.mirror(sin_piso(C('papel-base')))
d=lienzo(); out['pmapa_fin']=pegar(d,pm,f_par,L*.47,abajo=SUELO); d.convert('RGB').save(f'{AQ}/entrada/pmapa-fin.png')
print(out)
