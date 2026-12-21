# Pega sólo la zona de la boca/pico de la pose alineada sobre el dibujo del kit, con borde suave: el cuerpo queda idéntico.
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
base=Image.open(sys.argv[1]).convert('RGBA'); pose=Image.open(sys.argv[2]).convert('RGBA')
cx,cy,rx,ry=map(int,sys.argv[3].split(','))
m=Image.new('L',base.size,0); ImageDraw.Draw(m).ellipse((cx-rx,cy-ry,cx+rx,cy+ry),fill=255)
m=m.filter(ImageFilter.GaussianBlur(5))
B=np.array(base).astype(float); P=np.array(pose).astype(float); M=np.array(m)[:,:,None]/255.
# premultiplicado para que el borde no ensucie
Bp=B.copy(); Bp[:,:,:3]*=B[:,:,3:]/255; Pp=P.copy(); Pp[:,:,:3]*=P[:,:,3:]/255
O=Bp*(1-M)+Pp*M
a=O[:,:,3:]; rgb=np.where(a>0,O[:,:,:3]*255/np.maximum(a,1e-6),0)
out=np.dstack([rgb,a]).clip(0,255).astype(np.uint8)
Image.fromarray(out,'RGBA').save(sys.argv[4])
