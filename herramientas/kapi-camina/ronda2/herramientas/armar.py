import sys, os, glob, json, subprocess, numpy as np
from PIL import Image
n=sys.argv[1]; H=int(sys.argv[2]); paso=int(sys.argv[3])
L=json.load(open(f'{n}.loop.json')); fs=sorted(glob.glob(f'c-{n}/*.png'))
ims=[Image.open(f) for f in fs]
# pie más bajo de cada cuadro al mismo suelo
bots=[np.nonzero(np.asarray(i)[...,3].max(1)>128)[0].max() for i in ims]
tops=[np.nonzero(np.asarray(i)[...,3].max(1)>128)[0].min() for i in ims]
base=max(bots); W0,H0=ims[0].size
alto=H0+ (base-min(bots))
alin=[]
for i,b in zip(ims,bots):
    c=Image.new('RGBA',(W0,H0),(0,0,0,0)); c.alpha_composite(i,(0,base-b)); alin.append(c)
bb=[a.getbbox() for a in alin]; x0=min(b[0] for b in bb); y0=min(b[1] for b in bb); x1=max(b[2] for b in bb); y1=max(b[3] for b in bb)
alin=[a.crop((x0,y0,x1,y1)) for a in alin]
w=round((x1-x0)*H/(y1-y0)); w+=w%2
od=f'w-{n}'; os.makedirs(od,exist_ok=True)
for k,a in enumerate(alin): a.resize((w,H),Image.LANCZOS).save(f'{od}/{k:03d}.png')
subprocess.run(['ffmpeg','-v','error','-y','-framerate','24','-i',f'{od}/%03d.png','-c:v','libvpx-vp9','-pix_fmt','yuva420p','-b:v','0','-crf','36','-row-mt','1','-an',f'{n}.webm'],check=True)
sel=list(range(0,len(alin),paso)); fw=round(w*250/H)
t=Image.new('RGBA',(fw*len(sel),250))
for k,q in enumerate(sel): t.alpha_composite(alin[q].resize((fw,250),Image.LANCZOS),(k*fw,0))
t.save(f'{n}-tira.avif',quality=60,speed=4); t.save(f'{n}-tira.webp',quality=80,method=6)
# altura de la figura alineada: mínimos = el cuerpo baja (apoyo del pie)
alt=[ (y1-y0)-(np.nonzero(np.asarray(a)[...,3].max(1)>128)[0].min()) for a in alin]
info={'cuadros':len(alin),'fps':24,'w':w,'h':H,'tira':{'n':len(sel),'fw':fw,'fps':24/paso},'altura':[int(x) for x in alt],'despegue_px_original':int(base-min(bots))}
json.dump(info,open(f'{n}.info.json','w'))
print(n,len(alin),'cuadros',w,'x',H,'webm',os.path.getsize(f'{n}.webm'),'tira',len(sel),'x',fw,'avif',os.path.getsize(f'{n}-tira.avif'),'webp',os.path.getsize(f'{n}-tira.webp'),'despegue',base-min(bots))
