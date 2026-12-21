# Alinea una pose generada con el dibujo del kit (escala + corrimiento por mínima diferencia de alfa) y mide dónde cambia.
import sys, numpy as np
from PIL import Image
def cargar(p): return Image.open(p).convert('RGBA')
def bbox_alfa(im):
    a=np.array(im)[:,:,3]; ys,xs=np.where(a>40); return xs.min(),ys.min(),xs.max()+1,ys.max()+1
def alinear(base, gen):
    bx0,by0,bx1,by1=bbox_alfa(base); gx0,gy0,gx1,gy1=bbox_alfa(gen)
    best=None
    B=np.array(base).astype(float)
    for s in np.linspace(0.97,1.03,13):
        sc=(by1-by0)/(gy1-gy0)*s
        g=gen.resize((round(gen.width*sc),round(gen.height*sc)),Image.LANCZOS)
        ox=round(bx0-gx0*sc); oy=round(by1-gy1*sc)
        for dx in range(-6,7,2):
            for dy in range(-6,7,2):
                c=Image.new('RGBA',base.size,(0,0,0,0)); c.alpha_composite(g,(0,0)) if False else c.paste(g,(ox+dx,oy+dy),g)
                C=np.array(c).astype(float)
                d=np.abs(C[:,:,3]-B[:,:,3]).mean()+np.abs(C[:,:,:3]-B[:,:,:3]).mean()*.3
                if best is None or d<best[0]: best=(d,sc,ox+dx,oy+dy)
    d,sc,ox,oy=best
    # refinar de a 1 px
    g=gen.resize((round(gen.width*sc),round(gen.height*sc)),Image.LANCZOS)
    for dx in range(-2,3):
        for dy in range(-2,3):
            c=Image.new('RGBA',base.size,(0,0,0,0)); c.paste(g,(ox+dx,oy+dy),g)
            C=np.array(c).astype(float)
            dd=np.abs(C[:,:,3]-B[:,:,3]).mean()+np.abs(C[:,:,:3]-B[:,:,:3]).mean()*.3
            if dd<best[0]: best=(dd,sc,ox+dx,oy+dy)
    d,sc,ox,oy=best
    c=Image.new('RGBA',base.size,(0,0,0,0)); c.paste(g,(ox,oy),g)
    return c,best
if __name__=='__main__':
    base=cargar(sys.argv[1])
    for p in sys.argv[2:]:
        c,b=alinear(base,cargar(p))
        c.save(p.replace('.png','.al.png'))
        D=np.abs(np.array(c).astype(int)-np.array(base).astype(int)).sum(2)
        ys,xs=np.where(D>90)
        print(p, 'dif %.2f esc %.4f off %d,%d'%b, 'zona', xs.min(),ys.min(),xs.max(),ys.max(), 'px', len(xs))
