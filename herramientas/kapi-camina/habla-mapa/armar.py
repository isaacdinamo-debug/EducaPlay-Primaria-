"""Kapi habla (juego del módulo 1) y Kapi quieto vivo del mapa (sitio), en el estilo de la caminata 2b.

    python herramientas/kapi-camina/habla-mapa/armar.py <carpeta de trabajo> <salida>

La carpeta de trabajo tiene los cuadros recortados con alfa que deja ronda2/herramientas/bucle.py
(c-habla1, c-habla2, c-mapa1, c-mapa2; videos de Seedance 2.0 mini con el Kapi limpio como primer y último cuadro).
Misma escala, suelo y centro de la cabeza que integrar/armar_tiras.py: la figura en reposo mide 241 px en un
cuadro de 250, con los pies en la fila 248, así Kapi no cambia de tamaño al pasar de quieto a hablar o caminar.

Escribe:
  kapi-habla.avif/.webp           24 cuadros a 12 cps, morral marrón y sombra neutra (juego; va y vuelve, como la tira anterior)
  kapi-mapa.avif/.webp            5 cuadros: abierto, entrecerrado, cerrado, mira a un lado, mira al otro (sitio, morral verde)
  alternativas/kapi-habla-b.avif  el segundo intento del habla, igual armado
  alternativas/kapi-mapa-b.avif   el primer intento del quieto (tiene la lengua afuera: descartado)
  info.json                       anchos de cuadro y pesos
"""
import sys, os, glob, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
SRC, OUT = sys.argv[1:3]
ALTO, SUELO, FIGURA = 250, 248, 241
def marron(im):
    a=np.asarray(im); hsv=np.asarray(im.convert('RGB').convert('HSV')).astype(np.float32)
    h,s,v=hsv[...,0]*360/255,hsv[...,1]/255,hsv[...,2]/255
    m=(h>42)&(h<100)&(s>.2)
    rgb=np.asarray(Image.fromarray(np.dstack([np.where(m,24,h)/360*255,s*255,np.where(m,v*.78,v)*255]).astype(np.uint8),'HSV').convert('RGB'))
    return Image.fromarray(np.dstack([rgb,a[...,3]]),'RGBA')
def medir(im):
    a=np.asarray(im)[...,3]>128; ys=np.nonzero(a.any(1))[0]
    top,pie=ys.min(),ys.max(); cab=np.nonzero(a[top:top+int((pie-top)*.4)].any(0))[0]
    return top,pie,(cab.min()+cab.max())/2
def armar(nom, cuadros, color, con_sombra, ancho_min=0):
    t0,p0,cx=medir(cuadros[0]); s=FIGURA/(p0-t0)     # escala y centro: los del primer cuadro (el Kapi limpio)
    xs=[np.nonzero(np.asarray(c)[...,3].any(0))[0] for c in cuadros]
    med=int(np.ceil(max(max(cx-x.min(),x.max()-cx)*s for x in xs)))+3; med=max(med,ancho_min//2); W=2*med
    def poner(c):
        im=c.resize((round(c.width*s),round(c.height*s)),Image.LANCZOS)
        L=Image.new('RGBA',(W,ALTO),(0,0,0,0)); L.alpha_composite(im,(int(round(med-cx*s)),int(round(SUELO-p0*s))))
        return marron(L) if color=='marron' else L
    fr=[poner(c) for c in cuadros]
    if con_sombra:   # sombra neutra de las otras poses: castaño al 16 %, difuminada, fija bajo los pies (pies ×1,15)
        q=np.asarray(fr[0])[...,3][int(ALTO*.84):]>110; px=np.nonzero(q.any(0))[0]; ancho=float((px.max()-px.min())*1.15)
        alto=max(8.0,ancho*.16); sh=Image.new('RGBA',(W,ALTO),(0,0,0,0)); d=ImageDraw.Draw(sh)
        d.ellipse((W/2-ancho/2,SUELO-alto*.7,W/2+ancho/2,min(ALTO-1,SUELO+alto*.3)),fill=(43,29,20,44))
        sh=sh.filter(ImageFilter.GaussianBlur(max(2,alto*.25)))
        fr2=[]
        for f in fr: S2=sh.copy(); S2.alpha_composite(f); fr2.append(S2)
        fr=fr2
    t=Image.new('RGBA',(W*len(fr),ALTO))
    for k,f in enumerate(fr): t.alpha_composite(f,(k*W,0))
    os.makedirs(os.path.dirname(f'{OUT}/{nom}') or OUT,exist_ok=True)
    t.save(f'{OUT}/{nom}.avif',quality=58,speed=4); t.save(f'{OUT}/{nom}.webp',quality=70,method=6)
    return {'w':W,'h':ALTO,'n':len(fr),'kb':{e:os.path.getsize(f'{OUT}/{nom}.{e}')//1024 for e in ('avif','webp')}}
cargar=lambda n:[Image.open(f) for f in sorted(glob.glob(f'{SRC}/c-{n}/*.png'))]
info={}
# habla: los primeros 3 s, un cuadro de cada tres, a 12 cps (24 cuadros: la boca va un poco más rápida que en el video, con más ganas). Empieza en el reposo, levanta la mano y habla; la tira va y vuelve.
for nom,n in [('kapi-habla','habla1'),('alternativas/kapi-habla-b','habla2')]:
    c=cargar(n); info[nom]=armar(nom,c[0:72:3],'marron',True,194)
# mapa: cuadros elegidos a mano en el video (24 cps)
for nom,n,sel in [('kapi-mapa','mapa2',(0,12,18,30,36)),('alternativas/kapi-mapa-b','mapa1',(0,6,12,39,81))]:
    c=cargar(n); info[nom]=armar(nom,[c[k] for k in sel],'verde',True)
    info[nom]['cuadros']=list(sel)
json.dump(info,open(f'{OUT}/info.json','w'),indent=1); print(json.dumps(info))
