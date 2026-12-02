import sys, os, glob, json, subprocess, numpy as np
from PIL import Image
from scipy import ndimage
n=sys.argv[1]; modo=sys.argv[2]   # camina | quieto
d=f'f-{n}'; os.makedirs(d,exist_ok=True)
if not glob.glob(d+'/*.png'): subprocess.run(['ffmpeg','-v','error','-i',n+'.mp4',d+'/%03d.png'],check=True)
fs=sorted(glob.glob(d+'/*.png'))
A=[np.asarray(Image.open(f).convert('L').resize((139,185))).astype(np.float32) for f in fs]
N=len(A)
if modo=='quieto':
    i,j=0,N-1; err=float(np.abs(A[0]-A[-1]).mean())
else:
    best=sorted((float(np.abs(A[i]-A[j]).mean())-0.02*(j-i),i,j) for i in range(18,60) for j in range(i+18,min(i+52,N-12)))
    _,i,j=best[0]; err=float(np.abs(A[i]-A[j]).mean())
sel=list(range(i,j))
def alfa(a):
    sat=a.max(2)-a.min(2); lum=a.mean(2)
    bg=(sat<24)&(lum>140)
    lab,_=ndimage.label(bg); b=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    papel=np.isin(lab,list(b))
    fig=ndimage.binary_opening(~papel,iterations=2)
    l2,k=ndimage.label(fig); s=ndimage.sum(fig,l2,range(1,k+1)); fig=l2==(np.argmax(s)+1)
    lleno=ndimage.binary_fill_holes(fig); hueco=lleno&~fig
    ys=np.nonzero(fig.any(1))[0]; corte=int(ys.min()+(ys.max()-ys.min())*0.42)   # cara arriba: ojos y brillos se quedan
    hueco[corte:]=False; fig=fig|hueco
    blanco=(sat<26)&(lum>190)&fig; blanco[:corte]=False
    lb,kb=ndimage.label(blanco)
    if kb:
        ar=ndimage.sum(blanco,lb,range(1,kb+1)); quitar=np.isin(lb,[i+1 for i,x in enumerate(ar) if x>25])
        fig=fig&~ndimage.binary_dilation(quitar,iterations=1)
    return ndimage.gaussian_filter(fig.astype(np.float32),0.7)
C=[]
for k in sel:
    a=np.asarray(Image.open(fs[k]).convert('RGB')).astype(np.int16)
    C.append(np.dstack([a.astype(np.uint8),(alfa(a)*255).astype(np.uint8)]))
m=np.any([c[...,3]>20 for c in C],axis=0); ys,xs=np.nonzero(m)
y0,y1,x0,x1=ys.min()-4,ys.max()+3,max(0,xs.min()-6),xs.max()+6
# altura de la cabeza por cuadro (para detectar los pasos) y línea de los pies
top=[int(np.nonzero(c[...,3].max(1)>128)[0].min()) for c in C]
pie=[int(np.nonzero(c[...,3].max(1)>128)[0].max()) for c in C]
od=f'c-{n}'; os.makedirs(od,exist_ok=True)
for q,c in enumerate(C): Image.fromarray(c[y0:y1,x0:x1]).save(f'{od}/{q:03d}.png')
json.dump({'i':i,'j':j,'n':len(sel),'err':err,'top':top,'pie':pie,'caja':[int(x0),int(y0),int(x1),int(y1)]},open(f'{n}.loop.json','w'))
print(n,'bucle',i,j,len(sel),'err',round(err,2),'pies',min(pie),max(pie),'cabeza',min(top),max(top))
