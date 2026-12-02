# Archivos finales de la ronda 2: caminatas a 12 cps y 250 px (verde y marrón), reposo de 3 cuadros e info.json
import numpy as np, glob, os, json, subprocess, shutil
from PIL import Image
CICLO={'nat2':9,'cla1':10,'cla2':12}   # cuadros del bucle a 12 cps (cla2 cierra en un ciclo de 12)
def marron(im):
  a=np.asarray(im); hsv=np.asarray(im.convert('RGB').convert('HSV')).astype(np.float32)
  h,s,v=hsv[...,0]*360/255,hsv[...,1]/255,hsv[...,2]/255
  m=(h>42)&(h<100)&(s>.2)
  rgb=np.asarray(Image.fromarray(np.dstack([np.where(m,24,h)/360*255,s*255,np.where(m,v*.78,v)*255]).astype(np.uint8),'HSV').convert('RGB'))
  return Image.fromarray(np.dstack([rgb,a[...,3]]),'RGBA')
os.makedirs('fin',exist_ok=True); out={}
fs=sorted(glob.glob('w-rep2/*.png')); rep=[Image.open(fs[k]) for k in (2,53,47)]   # abierto (sonrisa, sin lengua), entrecerrado, cerrado
ims=[i.resize((round(i.width*250/300),250),Image.LANCZOS) for i in rep]
for col in ['verde','marron']:
  t=Image.new('RGBA',(ims[0].width*3,250))
  for k,i in enumerate(ims): t.alpha_composite(marron(i) if col=='marron' else i,(k*i.width,0))
  t.save(f'fin/kapi-reposo-r2-{col}.avif',quality=62,speed=4); t.save(f'fin/kapi-reposo-r2-{col}.webp',quality=80,method=6)
out['reposo']={'fw':ims[0].width,'n':3,'avif_kb':os.path.getsize('fin/kapi-reposo-r2-marron.avif')//1024}
idle=np.asarray(ims[0])[...,3]>128
for n,N in CICLO.items():
  fs=sorted(glob.glob(f'w-{n}/*.png'))[::2][:N]
  for col in ['verde','marron']:
    d=f'fin/{n}-{col}'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
    fr=[]
    for k,f in enumerate(fs):
      i=Image.open(f); i=i.resize((round(i.width*250/300)//2*2,250),Image.LANCZOS); i=marron(i) if col=='marron' else i; i.save(f'{d}/{k:03d}.png'); fr.append(i)
    subprocess.run(['ffmpeg','-v','error','-y','-framerate','12','-i',f'{d}/%03d.png','-c:v','libvpx-vp9','-pix_fmt','yuva420p','-b:v','0','-crf','38','-row-mt','1','-an',f'fin/kapi-camina-r2-{n}-{col}.webm'],check=True)
    w=fr[0].width; t=Image.new('RGBA',(w*N,250))
    for k,f in enumerate(fr): t.alpha_composite(f,(k*w,0))
    t.save(f'fin/kapi-camina-r2-{n}-{col}.avif',quality=60,speed=4); t.save(f'fin/kapi-camina-r2-{n}-{col}.webp',quality=78,method=6)
  al=[np.asarray(Image.open(f'fin/{n}-verde/{k:03d}.png'))[...,3]>128 for k in range(N)]
  W=min(a.shape[1] for a in al+[idle]); c=lambda a:a[:,(a.shape[1]-W)//2:(a.shape[1]-W)//2+W]
  sim=[float((c(a)&c(idle)).sum()/(c(a)|c(idle)).sum()) for a in al]
  out[n]={'n':N,'fps':12,'w':al[0].shape[1],'parar':int(np.argmax(sim)),'alt':[int(250-np.nonzero(a.any(1))[0].min()) for a in al],
          'webm_kb':os.path.getsize(f'fin/kapi-camina-r2-{n}-marron.webm')//1024,'avif_kb':os.path.getsize(f'fin/kapi-camina-r2-{n}-marron.avif')//1024}
json.dump(out,open('fin/info.json','w')); print(json.dumps(out))
