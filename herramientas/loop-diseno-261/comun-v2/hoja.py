import sys,glob,os
from PIL import Image
d,pat,out=sys.argv[1:4]; alto=int(sys.argv[4]) if len(sys.argv)>4 else 0
fs=sorted(glob.glob(os.path.join(d,pat)), key=lambda f:(f.split('-plano-')[0], int(f.split('-plano-')[1][:-4]) if '-plano-' in f else -1))
ims=[]
for f in fs:
    im=Image.open(f).convert('RGB')
    if alto: im=im.crop((0,0,im.width,alto))
    im=im.resize((im.width//2, im.height//2)); ims.append(im)
cols=3; w,h=ims[0].size; filas=(len(ims)+cols-1)//cols
H=Image.new('RGB',(cols*w+ (cols-1)*6, filas*h+(filas-1)*6),'#222')
for i,im in enumerate(ims): H.paste(im,((i%cols)*(w+6),(i//cols)*(h+6)))
H.save(out, quality=85); print(out,len(ims),H.size)
