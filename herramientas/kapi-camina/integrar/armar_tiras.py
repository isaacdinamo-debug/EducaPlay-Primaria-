"""Tiras finales de Kapi para el juego del módulo 1 (ronda 2 · 2b, elegida por Isaac).

    python herramientas/kapi-camina/integrar/armar_tiras.py <carpeta c-cla2> <carpeta c-rep2> <salida>

Lee los cuadros recortados (con alfa, a la resolución del video) que deja ronda2/herramientas/bucle.py
y escribe, con el morral marrón de las tiras del juego:
  kapi-camina.avif/.webp/.webm  12 cuadros a 12 cps (un ciclo, dos pasos)
  kapi-quieta.avif/.webp        3 cuadros: ojos abiertos, entrecerrados y cerrados (el parpadeo y la respiración van por CSS)
Las dos tiras comparten escala, suelo y centro de la cabeza: Kapi mide lo mismo que en la tira de habla
(241 px de figura en un cuadro de 250, pies en la fila 248), así no cambia de tamaño al pararse ni al hablar.
"""
import sys, os, glob, json, subprocess, tempfile, numpy as np
from PIL import Image, ImageDraw, ImageFilter
CAM, REP, OUT = sys.argv[1:4]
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
cam=[Image.open(f) for f in sorted(glob.glob(CAM+'/*.png'))[::2][:12]]
fs=sorted(glob.glob(REP+'/*.png')); rep=[Image.open(fs[k]) for k in (2,53,47)]
def cabeza(im):   # ancho de la cabeza a la altura de los ojos
    a=np.asarray(im)[...,3]>128; ys=np.nonzero(a.any(1))[0]; y=int(ys.min()+(ys.max()-ys.min())*.2); xs=np.nonzero(a[y])[0]; return xs.max()-xs.min()
# escala común: la figura quieta mide FIGURA px. El video de la caminata se acerca un poco durante el clip
# (≈6 %): se compensa con el ancho de la cabeza, que no cambia al caminar.
t,p,_=medir(rep[0]); s=FIGURA/(p-t)
zoom=np.median([cabeza(c) for c in cam])/np.median([cabeza(c) for c in rep]); print('zoom de la caminata',round(float(zoom),3))
def poner(cuadros,s):
    m=[medir(c) for c in cuadros]; cx=np.mean([x for _,_,x in m])   # centro de la cabeza, promedio del bucle (se conserva el vaivén)
    izq=max((cx-np.nonzero(np.asarray(c)[...,3].any(0))[0].min())*s for c in cuadros)
    der=max((np.nonzero(np.asarray(c)[...,3].any(0))[0].max()-cx)*s for c in cuadros)
    alto=max((pie-top)*s for top,pie,_ in m)
    assert alto<=SUELO, alto
    return m,cx,izq,der
sc=s/zoom; mc,cxc,ic,dc=poner(cam,sc); mr,cxr,ir,dr=poner(rep,s)
med=int(np.ceil(max(ic,dc,ir,dr)))+3; W=2*med
SOMBRA=None   # sombra neutra de las otras poses (herramientas/sacar_sombra_arena.py): castaño al 16 %, difuminada, fija bajo los pies
def sombra(ancho):
    ancho=float(ancho); alto=max(8.0,ancho*.16); sh=Image.new('RGBA',(W,ALTO),(0,0,0,0)); d=ImageDraw.Draw(sh); cx=W/2
    d.ellipse((cx-ancho/2,SUELO-alto*.7,cx+ancho/2,min(ALTO-1,SUELO+alto*.3)),fill=(43,29,20,44))
    return sh.filter(ImageFilter.GaussianBlur(max(2,alto*.25)))
def cuadro(c,m,cx,s,con_sombra=True):
    top,pie,_=m; im=c.resize((round(c.width*s),round(c.height*s)),Image.LANCZOS)
    L=Image.new('RGBA',(W,ALTO),(0,0,0,0)); L.alpha_composite(im,(int(round(med-cx*s)),int(round(SUELO-pie*s))))
    L=marron(L)
    if con_sombra and SOMBRA is not None: S2=SOMBRA.copy(); S2.alpha_composite(L); L=S2
    return L
os.makedirs(OUT,exist_ok=True); info={'w':W,'h':ALTO}
# ancho de la sombra: los pies del quieto ×1,15 (igual que en las otras poses)
q0=np.asarray(cuadro(rep[0],mr[0],cxr,s,False))[...,3][int(ALTO*.84):]>110; xs=np.nonzero(q0.any(0))[0]; SOMBRA=sombra((xs.max()-xs.min())*1.15)
for nom,cs,ms,cx,se in [('camina',cam,mc,cxc,sc),('quieta',rep,mr,cxr,s)]:
    fr=[cuadro(c,m,cx,se) for c,m in zip(cs,ms)]
    t=Image.new('RGBA',(W*len(fr),ALTO))
    for k,f in enumerate(fr): t.alpha_composite(f,(k*W,0))
    t.save(f'{OUT}/kapi-{nom}.avif',quality=60,speed=4); t.save(f'{OUT}/kapi-{nom}.webp',quality=78,method=6)
    if nom=='camina':
        with tempfile.TemporaryDirectory() as d:
            for k,f in enumerate(fr): f.save(f'{d}/{k:03d}.png')
            subprocess.run(['ffmpeg','-v','error','-y','-framerate','12','-i',f'{d}/%03d.png','-c:v','libvpx-vp9','-pix_fmt','yuva420p','-b:v','0','-crf','38','-row-mt','1','-an',f'{OUT}/kapi-{nom}.webm'],check=True)
        # cuánto sube el cuerpo en cada cuadro (para el avance por pasos) y el cuadro más parecido al quieto (para pararse ahí)
        info['alt']=[int(SUELO-np.nonzero((np.asarray(f)[...,3]>128).any(1))[0].min()) for f in fr]
        q=np.asarray(cuadro(rep[0],mr[0],cxr,s,False))[...,3]
        q=q>128; info['parar']=int(np.argmax([((np.asarray(f)[...,3]>128)&q).sum()/((np.asarray(f)[...,3]>128)|q).sum() for f in fr]))
    info[nom]={'n':len(fr),'kb':{e:os.path.getsize(f'{OUT}/kapi-{nom}.{e}')//1024 for e in (['avif','webp','webm'] if nom=='camina' else ['avif','webp'])}}
json.dump(info,open(f'{OUT}/kapi-tiras.json','w')); print(json.dumps(info))
