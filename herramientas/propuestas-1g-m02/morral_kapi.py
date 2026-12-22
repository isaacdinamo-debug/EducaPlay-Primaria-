#!/usr/bin/env python3
"""Propuesta 5 (item 274): Kapi lleva puesto en 1.º M2 el mismo morral marrón y redondo que se vuela y que se encuentra.
Toma cada recorte con la carterita rectangular, tapa la carterita con el morral de la función morralCuerpo() del juego
(renderizado una vez en morral.png), deja la mano por delante cuando iba por delante y pasa la correa al mismo marrón.
Los originales del kit y de recursos-1g-m01 no se tocan: las salidas son archivos propios de recursos-1g-m02.
Uso: python3 morral_kapi.py <raíz con los originales> <raíz de salida> <morral.png>"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
A, B, MOR = sys.argv[1:4]
M = 'modulos/recursos-1g-m02/img/'; K = 'arte/kit/personajes/'
T = [  # original, salida, cuadros, giro
 ('modulos/recursos-1g-m01/img/pie-reposo.webp', M+'kapi-morral-reposo.webp', 1),
 (K+'kapi-habla-tira.webp', M+'kapi-morral-habla-tira.webp', 3), (K+'kapi-corre.webp', M+'kapi-morral-corre.webp', 1),
 (K+'kapi-mira.webp', M+'kapi-morral-mira.webp', 1), (M+'kapi-camina.webp', M+'kapi-morral-camina.webp', 12)]
T += [(M+f, M+f, 1) for f in ('77d0fa80d12c2a20.webp','80db1fd3fc8b1652.webp','98f9973f317e840f.webp','ad0af06ffc9ddedf.webp','c10eece746ad4e54.webp','ee4e44295faa2681.webp')]
T += [(M+f'kapi-{p}-m-habla-tira.webp',)*2+(3,) for p in ('anima','festeja','piensa','reposo','senala')]
mor = Image.open(MOR).convert('RGBA'); mor = mor.crop(mor.getbbox())
disco = lambda r: np.hypot(*np.mgrid[-r:r+1, -r:r+1]) <= r+.3
def cuadro(im):
    a = np.array(im).astype(float); H, W = a.shape[:2]; r, g, b, al = a.transpose(2,0,1)
    marron = (r>=68)&(r<=124)&(r-b>=24)&(g<r*.88)&(g>r*.5)
    verde = (g>r*.8)&(r-b>30)&(r>70)&(r<185)
    c = (al>200)&(marron|verde); yy = np.arange(H)[:,None]/H; c &= (yy>.4)&(yy<.9)
    c = nd.binary_opening(c, disco(1)); lab, n = nd.label(c)   # sin nudillos ni trazos sueltos
    t = nd.sum(c, lab, range(1, n+1)); c = np.isin(lab, [j+1 for j in range(n) if t[j] > H*H*.0011])
    R = max(3, round(H*.02)); gordo = nd.binary_opening(c, disco(R)); lab, n = nd.label(nd.binary_dilation(gordo, disco(R)))
    k = 1+np.argmax(nd.sum(gordo, lab, range(1, n+1))); bolso = lab==k
    ys, xs = np.where(bolso); return c, bolso, (xs.min(), xs.max(), ys.min(), ys.max())
for src, dst, n in T:
    im = Image.open(os.path.join(A, src)).convert('RGBA'); W, H = im.size; w = W//n
    cu = [im.crop((i*w,0,(i+1)*w,H)) for i in range(n)]; D = [cuadro(q) for q in cu]
    an = np.median([d[2][1]-d[2][0] for d in D]); at = np.median([d[2][3]-d[2][2] for d in D])
    out = im.copy()
    for i,(q,(c,bolso,(x0,x1,y0,y1))) in enumerate(zip(cu, D)):
        a = np.array(q).astype(float); r,g,b,al = a.transpose(2,0,1)
        # la correa, al marrón del morral
        cor = nd.binary_dilation(c, disco(2)) & (r<190) & (r>62) & (al>120) & ~((r>126)&(g<r*.8)&(np.abs(r-g*1.5)<24)&~c)
        med = np.array([np.median(a[...,j][c]) for j in range(3)]); t = np.array([0x9c,0x6a,0x3e])
        for j in range(3): a[...,j] = np.where(cor, np.clip(a[...,j]*t[j]/med[j],0,255), a[...,j])
        base = Image.fromarray(a.astype('uint8'))
        # el morral, sobre la carterita
        mw = int(round(max(an*1.24, at*1.3))); mh = int(round(mw*.86)); m = mor.resize((mw*4,mh*4), 1).rotate(-9, 3, True).resize((round(mw*1.13),round(mh*1.17)), 1)
        m = m.crop(m.getbbox()); px, py = max(1, round((x0+x1)/2-m.width/2)), round((y0+y1)/2-m.height/2)
        capa = Image.new('RGBA', base.size); capa.paste(m, (px,py))
        # la mano que iba por delante vuelve por delante
        o = np.array(q).astype(int); R,G,Bz,Al = o.transpose(2,0,1)
        mano = (Al>200)&(R>=124)&(R<=166)&(G<R*.76)&(G>R*.56)&(Bz>R*.42)
        mano = nd.binary_opening(mano, disco(1)); lab,k = nd.label(nd.binary_closing(mano, disco(2)))
        if k:
            t2 = nd.sum(mano, lab, range(1,k+1)); mano = np.isin(lab, [j+1 for j in range(k) if t2[j] > H*H*.0012])
        borde = nd.binary_dilation(mano, disco(max(1, round(H/130)))) & (R<96) & (Al>120)
        ca = np.array(capa); hueco = nd.binary_closing(mano|borde, disco(2)) & nd.binary_dilation(mano, disco(max(2, round(H/90)))); ca[hueco,3] = 0
        ob = np.array(base); ob[hueco] = np.array(q)[hueco]
        if (x0+x1)/2-m.width/2 < 1:   # el recorte no tiene aire a la izquierda: lo que asoma de la carterita se borra
            resto = nd.binary_dilation(bolso, disco(6)) & ~(np.array(capa)[...,3]>0) & (np.arange(w)[None,:] < m.width*.45) & (R<205)
            ob[resto,3] = 0
        base = Image.fromarray(ob)
        base.alpha_composite(Image.fromarray(ca)); out.paste(base, (i*w,0))
    p = os.path.join(B, dst); 
    tope = os.path.getsize(os.path.join(A,src))*1.0   # no engorda: la calidad baja hasta quedar cerca del peso del original
    if n==3 and b'VP8L' in open(os.path.join(A,src),'rb').read(20):   # las tiras de bocas del juego van con paleta y sin pérdida, como estaban
        for cal in (128, 96, 80, 64, 56, 48):
            out.quantize(cal, method=2, dither=0).convert('RGBA').save(p, 'WEBP', lossless=True, quality=100, method=6)
            if os.path.getsize(p) <= tope: break
    else:
      for cal in range(84, 40, -3):
        out.save(p, 'WEBP', quality=cal, method=6, alpha_quality=100)
        if os.path.getsize(p) <= tope: break
    print(os.path.basename(dst), os.path.getsize(os.path.join(A,src)), '→', os.path.getsize(p), 'calidad', cal)
