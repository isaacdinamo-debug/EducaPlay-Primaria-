"""Arma las propuestas de aleteo a partir de los cuadros con alfa (trabajo/a-<n>, ver recortar.py).
    /usr/local/bin/python3 armar.py
Una sola escala para todo: F px de salida por px de video (el ave del video está a la escala del juego
porque los cuadros de inicio y fin salieron de entradas.py). En el juego (w=140) va k = 0.485/F px de
pantalla por px de celda, el mismo tamaño que tienen hoy la parada y el vuelo.
Escribe en salida/: <pieza>.webm (VP9 con alfa, 24 cps), <pieza>.avif (tira horizontal, 12 cps) e info.json."""
import os, glob, json, subprocess, shutil, numpy as np
from PIL import Image
F=0.6; PANTALLA_POR_VIDEO=0.485
os.makedirs('salida',exist_ok=True)
def cargar(n): return [Image.open(f) for f in sorted(glob.glob(f'trabajo/a-{n}/*.png'))]
def caja(ims, m=4):
    bs=[i.getbbox() for i in ims]; return (min(b[0] for b in bs)-m, min(b[1] for b in bs)-m, max(b[2] for b in bs)+m, max(b[3] for b in bs)+2)
def escalar(ims, c):
    w=round((c[2]-c[0])*F)//2*2; h=round((c[3]-c[1])*F)//2*2
    return [i.crop(c).resize((w,h),Image.LANCZOS) for i in ims]
def tira(fr, nom, q=50):
    w,h=fr[0].size; t=Image.new('RGBA',(w*len(fr),h))
    for k,f in enumerate(fr): t.alpha_composite(f,(k*w,0))
    t.save(f'salida/{nom}.avif',quality=q,speed=3)
def webm(fr, nom, fps):
    d=f'trabajo/w-{nom}'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
    for k,f in enumerate(fr): f.save(f'{d}/{k:03d}.png')
    subprocess.run(['ffmpeg','-v','error','-y','-framerate',str(fps),'-i',f'{d}/%03d.png','-c:v','libvpx-vp9','-pix_fmt','yuva420p','-b:v','0','-crf','46','-row-mt','1','-an',f'salida/{nom}.webm'],check=True)
kb=lambda p: round(os.path.getsize(p)/1024,1)
info={'F':F,'k_juego':round(PANTALLA_POR_VIDEO/F,4)}
# bucles: (pieza, video, primer cuadro, período en cuadros de 24 cps), elegidos donde el cuadro i y el i+período casi coinciden y sin parpadeo adentro (si no, parpadea en cada aleteo). Cada tira: 8 cuadros a 12 cps = un aleteo en 0,67 s
BUCLES=[('vuela-a','vuela1',29,16),('vuela-b','vuela2',23,24),('vmapa-a','vmapa1',21,24),('vmapa-b','vmapa2',29,32)]
for nom,n,i,P in BUCLES:
    todo=cargar(n); ciclo=todo[i:i+P]; c=caja(ciclo); fr=escalar(ciclo,c)
    t8=[fr[round(k*P/8)] for k in range(8)]; tira(t8,nom)
    w16=[fr[round(k*P/16)%P] for k in range(16)]; webm(w16,nom,24)
    info[nom]={'video':n,'desde':i,'periodo':P,'celda':list(fr[0].size),'n':8,'fps':12,
               'kb':{'avif':kb(f'salida/{nom}.avif'),'webm':kb(f'salida/{nom}.webm')}}
# llega y se posa: los últimos 1,75 s del video (desde el cuadro 40, todavía aleteando en bajada) hasta quedar quieta;
# termina en la parada exacta. El tramo anterior es vuelo común: lo hace el bucle mientras el juego la traslada.
for nom,n,ini,fin in [('posa-a','posa1',40,82),('posa-b','posa2',40,82),('posa-mapa','pmapa1',40,82)]:
    todo=cargar(n)[ini:fin]; c=caja(todo); fr=escalar(todo,c)
    t=fr[::3]; tira(t,nom,42); webm(fr[::2],nom,12)   # tira a 8 cps (14 cuadros) para que pese poco; el webm a 12 cps
    a=np.asarray(fr[-1])[...,3]>128; ys,xs=np.nonzero(a)
    info[nom]={'video':n,'desde':ini,'cuadros':len(t),'fps':8,'webm_fps':12,'celda':list(fr[0].size),'pies_y':int(ys.max()),'parada_caja':[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())],
               'kb':{'avif':kb(f'salida/{nom}.avif'),'webm':kb(f'salida/{nom}.webm')}}
json.dump(info,open('salida/info.json','w'),indent=1); print(json.dumps(info,indent=1))
# medidas para ALETEO.html: caja del ave en el primer cuadro y, en las de posarse, pies y centro de patas en el último
def medir(im):
    a=np.asarray(im)[...,3]>128; ys,xs=np.nonzero(a); y1=ys.max(); pat=np.nonzero(a[int(y1-(y1-ys.min())*.06):y1+1].any(0))[0]
    return {'caja':[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())],'patas_x':float((pat.min()+pat.max())/2)}
for nom in info:
    if not isinstance(info[nom],dict): continue
    t=Image.open(f'salida/{nom}.avif'); w,h=info[nom]['celda']; n=t.width//w
    info[nom]['primero']=medir(t.crop((0,0,w,h))); info[nom]['ultimo']=medir(t.crop(((n-1)*w,0,n*w,h)))
json.dump(info,open('salida/info.json','w'),indent=1)
