from PIL import Image; import numpy as np, os
r='/tmp/duo-uretim/stars2/r/'; o='web/assets/games/stars/nesne/'; os.makedirs(o,exist_ok=True)
S=dict(p0=176,p1=256,p2=176,p3=176,p4=176,dev=200,ay=176,golge=256,tac=512,delik=256,tas0=72,tas1=72,tas2=72,tas3=72)
for k,s in S.items():
    if not os.path.exists(r+k+'.png'): print('yok',k); continue
    im=Image.open(r+k+'.png').convert('RGBA')
    if k=='delik':
        a=np.array(im).astype(float); n=a.shape[0]; y,x=np.mgrid[:n,:n]; d=np.hypot(x-n/2+.5,y-n/2+.5)/n*18; lum=a[...,:3].max(-1); m=np.clip((2.62-d)/.12,0,1)*np.clip((95-lum)/50,0,1); a[...,:3]*=(1-m*.9)[...,None]; a[...,3]=np.maximum(a[...,3],m*255); im=Image.fromarray(a.clip(0,255).astype('uint8'))
    im.resize((s,s),Image.LANCZOS).save(o+k+'.webp',quality=88,method=6)
