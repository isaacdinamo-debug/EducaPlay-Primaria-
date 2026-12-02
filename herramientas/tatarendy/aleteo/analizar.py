import sys, glob, numpy as np
from PIL import Image
# uso: /usr/local/bin/python3 analizar.py <nombre>... (después de recortar.py): diferencia entre cuadros para elegir el bucle
for n in sys.argv[1:]:
    fs=sorted(glob.glob(f'trabajo/a-{n}/*.png'))
    A=[np.asarray(Image.open(f).resize((120,120))).astype(np.float32) for f in fs]
    S=[a[...,:3]*(a[...,3:]/255) for a in A]
    N=len(S); D=np.array([[np.abs(S[i]-S[j]).mean() for j in range(N)] for i in range(N)])
    # error de cerrar con el cuadro 0 y entre i y j
    print(n,'vs0:',' '.join(f'{int(D[0,j])}' for j in range(N)))
    best=sorted((D[i,j],i,j) for i in range(4,N-10) for j in range(i+8,N) )[:8]
    print(' mejores', [(round(e,1),i,j,j-i) for e,i,j in best])
    np.save(f'trabajo/D-{n}.npy',D)
