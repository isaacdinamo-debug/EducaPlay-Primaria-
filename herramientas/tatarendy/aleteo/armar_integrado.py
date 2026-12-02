"""Arma las animaciones antes | después para ALETEO.html con las capturas de capturar_integrado.js.
    /usr/local/bin/python3 herramientas/tatarendy/aleteo/armar_integrado.py <carpeta de capturas>"""
import sys, os, glob
from PIL import Image
SRC=sys.argv[1]; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'integrado')
for pant in ['P2-01','P5-02']:
    for o,esc in [('h',.6),('v',.5)]:
        A=sorted(glob.glob(f'{SRC}/antes-{pant}-{o}-*.png')); D=sorted(glob.glob(f'{SRC}/despues-{pant}-{o}-*.png'))
        fr=[]
        for a,d in zip(A,D):
            a=Image.open(a).convert('RGB'); d=Image.open(d).convert('RGB'); w,h=round(a.width*esc),round(a.height*esc)
            t=Image.new('RGB',(w*2+8,h),'white'); t.paste(a.resize((w,h),Image.LANCZOS),(0,0)); t.paste(d.resize((w,h),Image.LANCZOS),(w+8,0)); fr.append(t)
        fr+= [fr[-1]]*6   # pausa al final
        fr[0].save(f'{OUT}/{pant}-{o}.webp',save_all=True,append_images=fr[1:],duration=150,loop=0,quality=70,method=4)
        print(pant,o,len(fr),os.path.getsize(f'{OUT}/{pant}-{o}.webp')//1024,'KB')
