"""Quita el fondo verde de los videos de Seedance y guarda los cuadros con alfa.
    /usr/local/bin/python3 recortar.py <nombre>      (saca los cuadros de originales/<nombre>.mp4 a trabajo/f-<nombre>/, escribe trabajo/a-<nombre>/*.png)
Clave por dominancia del verde: g - max(r, b). El ave no tiene verde (rojo, amarillo, azul, crema, rosa),
así que el fondo y las manchas de sombra que agrega Seedance salen limpios; en el borde se le saca el verde al color."""
import sys, os, glob, subprocess, numpy as np
from PIL import Image
from scipy import ndimage
n=sys.argv[1]
if not glob.glob(f'trabajo/f-{n}/*.png'):
    os.makedirs(f'trabajo/f-{n}',exist_ok=True); subprocess.run(['ffmpeg','-v','error','-i',f'originales/{n}.mp4',f'trabajo/f-{n}/%03d.png'],check=True)
fs=sorted(glob.glob(f'trabajo/f-{n}/*.png')); od=f'trabajo/a-{n}'; os.makedirs(od,exist_ok=True)
for f in fs:
    a=np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
    r,g,b=a[...,0],a[...,1],a[...,2]; k=g-np.maximum(r,b)
    al=np.clip((70-k)/45,0,1)
    fig=al>.5; lab,m=ndimage.label(fig)
    if m>1:
        s=ndimage.sum(fig,lab,range(1,m+1)); keep=np.isin(lab,[i+1 for i,x in enumerate(s) if x>=max(400,s.max()*.02)])
        keep=ndimage.binary_dilation(keep,iterations=3); al=al*keep
    al=ndimage.binary_fill_holes(al>.5)*1.0*np.maximum(al,0) + 0  # sin agujeros raros
    al=np.where(ndimage.binary_fill_holes(al>.5)&(al<=.5)&(k<40),1,al)   # huecos internos claros (no verdes) se llenan
    g2=np.where(k>0,np.maximum(r,b)+k*.0,g)   # quita el derrame de verde
    out=np.dstack([r,np.minimum(g,g2),b,al*255]).clip(0,255).astype(np.uint8)
    Image.fromarray(out,'RGBA').save(f'{od}/{os.path.basename(f)}')
print(n,len(fs))
