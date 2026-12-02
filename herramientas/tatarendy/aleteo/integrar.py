"""Archivos del juego con las variantes que eligió Isaac (todas B): vuela, vuela con el mapa, se posa y se posa con el mapa.
    cd herramientas/tatarendy/aleteo && /usr/local/bin/python3 recortar.py vuela2 vmapa2 posa2 pmapa1 && /usr/local/bin/python3 integrar.py
(recortar.py de a un nombre por vez). Escribe en modulos/recursos-1g-m01/img/:
  tata-vuela.webm/.avif/.webp     bucle de un aleteo: webm 16 cuadros a 24 cps, tira 8 cuadros a 12 cps (0,67 s)
  tata-vmapa.webm/.avif/.webp     lo mismo, con el mapa en el pico
  tata-posa.webm/.avif/.webp      llega y se posa: webm 21 cuadros a 12 cps (el juego lo pasa a 1,25×), tira 14 cuadros (1,4 s)
  tata-posa-mapa.webm/.avif/.webp lo mismo, con el mapa
y aleteo/integrado.json con las medidas que usa TATA2 en el juego (celdas, centro del ave en el primer cuadro, patas y pies)."""
import os, glob, json, shutil, subprocess, sys, numpy as np
from PIL import Image
AQ=os.path.dirname(os.path.abspath(__file__)); JUEGO=os.path.join(AQ,'../../../modulos/recursos-1g-m01/img')
F=0.6; CRF=52; CRF_POSA=55   # webm: bucles a crf 52, llegadas a 55 (para que el peso hasta jugar no suba)
os.chdir(AQ)
cargar=lambda n:[Image.open(f) for f in sorted(glob.glob(f'trabajo/a-{n}/*.png'))]
def caja(ims,m=4):
    bs=[i.getbbox() for i in ims]; return (min(b[0] for b in bs)-m,min(b[1] for b in bs)-m,max(b[2] for b in bs)+m,max(b[3] for b in bs)+2)
def escalar(ims,c):
    w=round((c[2]-c[0])*F)//2*2; h=round((c[3]-c[1])*F)//2*2; return [i.crop(c).resize((w,h),Image.LANCZOS) for i in ims]
def tira(fr,nom,q):
    w,h=fr[0].size; t=Image.new('RGBA',(w*len(fr),h))
    for k,f in enumerate(fr): t.alpha_composite(f,(k*w,0))
    t.save(f'{JUEGO}/{nom}.avif',quality=q,speed=3); t.save(f'{JUEGO}/{nom}.webp',quality=70,method=6,alpha_quality=70)
def webm(fr,nom,fps,crf=None):
    d=f'trabajo/w-{nom}'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
    for k,f in enumerate(fr): f.save(f'{d}/{k:03d}.png')
    subprocess.run(['ffmpeg','-v','error','-y','-framerate',str(fps),'-i',f'{d}/%03d.png','-c:v','libvpx-vp9','-pix_fmt','yuva420p','-b:v','0','-crf',str(crf or CRF),'-row-mt','1','-an',f'{JUEGO}/{nom}.webm'],check=True)
def medir(im):
    a=np.asarray(im)[...,3]>128; ys,xs=np.nonzero(a); y1=ys.max(); pat=np.nonzero(a[int(y1-(y1-ys.min())*.06):y1+1].any(0))[0]
    return {'centro':[round((xs.min()+xs.max())/2,1),round((ys.min()+ys.max())/2,1)],'patas':round(float((pat.min()+pat.max())/2),1),'pies':int(y1),'alto':int(y1-ys.min())}
kb=lambda p: round(os.path.getsize(p)/1024,1)
out={'F':F}
for nom,n,i,P in [('tata-vuela','vuela2',23,24),('tata-vmapa','vmapa2',29,32)]:   # bucles sin parpadeo (ver analizar.py)
    c=cargar(n)[i:i+P]; fr=escalar(c,caja(c))
    tira([fr[round(k*P/8)] for k in range(8)],nom,50); webm([fr[round(k*P/16)%P] for k in range(16)],nom,24)
    out[nom]={'celda':list(fr[0].size),'n':8,'primero':medir(fr[0])}
for nom,n,a,b in [('tata-posa','posa2',40,82),('tata-posa-mapa','pmapa1',40,82)]:
    c=cargar(n)[a:b]; fr=escalar(c,caja(c)); t=fr[::3]
    tira(t,nom,42); webm(fr[::2],nom,12,CRF_POSA)
    out[nom]={'celda':list(fr[0].size),'n':len(t),'primero':medir(t[0]),'ultimo':medir(t[-1])}
for k,v in out.items():
    if isinstance(v,dict): v['kb']={e:kb(f'{JUEGO}/{k}.{e}') for e in ('webm','avif','webp')}
json.dump(out,open('integrado.json','w'),indent=1); print(json.dumps({k:(v['celda'],v['kb']) for k,v in out.items() if isinstance(v,dict)}))
