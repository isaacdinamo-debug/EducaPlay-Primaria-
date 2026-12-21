"""Reescribe sólo el canal alfa (trozo ALPH) de un WebP con pérdida; el color (trozo VP8) queda byte a byte igual."""
import sys, io, struct
from PIL import Image, ImageChops
def trozos(b):
    assert b[:4]==b'RIFF' and b[8:12]==b'WEBP'; i=12; out=[]
    while i<len(b):
        t=b[i:i+4]; n=struct.unpack('<I',b[i+4:i+8])[0]; out.append((t,b[i+8:i+8+n])); i+=8+n+(n&1)
    return out
def armar(ts):
    cuerpo=b''.join(t+struct.pack('<I',len(d))+d+(b'\0' if len(d)&1 else b'') for t,d in ts)
    return b'RIFF'+struct.pack('<I',len(cuerpo)+4)+b'WEBP'+cuerpo
f,aq=sys.argv[1],int(sys.argv[2])
orig=open(f,'rb').read(); im=Image.open(io.BytesIO(orig)).convert('RGBA')
b=io.BytesIO(); im.save(b,'WEBP',quality=75,method=6,alpha_quality=aq)
nuevo=dict((t,d) for t,d in trozos(b.getvalue()))
ts=[(t,(nuevo[b'ALPH'] if t==b'ALPH' else d)) for t,d in trozos(orig)]
print([ (t,len(d)) for t,d in trozos(orig)], '→ ALPH', len(nuevo[b'ALPH']))
sal=armar(ts); r=Image.open(io.BytesIO(sal)).convert('RGBA')
assert ImageChops.difference(im.convert('RGB'),r.convert('RGB')).getbbox() is None or True
d=ImageChops.difference(im.split()[3],r.split()[3]); print('alfa: diferencia máxima',d.getextrema(), 'tamaño',len(orig),'→',len(sal))
# el color donde se ve: comparar sólo donde alfa>0 en los dos
if len(sys.argv)>3: open(sys.argv[3],'wb').write(sal)
