# taban + üç ışık haritası → webp
import sys, cv2, numpy as np
from PIL import Image
F='/tmp/duo-uretim/hockey/fin/'; O='web/assets/games/hockey/'
for a in sys.argv[1:]:
    b=cv2.imread(F+a+'-base.png',-1)[...,:3].astype('float32')/65535; lin=np.where(b<=.04045,b/12.92,((b+.055)/1.055)**2.4); enc=np.sqrt(np.clip(lin,0,1)); im=Image.fromarray((enc[...,::-1]*255+.5).astype('uint8')); im=im.resize((840,1750)); im.save(O+a+'.webp',quality=80,method=6)
    G={}
    for k in ('me','op','dec'):
        g=cv2.imread(F+f'{a}-{k}.png',-1)[...,:3].astype('float32')/65535; G[k]=np.where(g<=.04045,g/12.92,((g+.055)/1.055)**2.4).mean(2)
    H=G['me'].shape[0]; y=(np.arange(H)/H)[:,None]; S=lambda p,q:np.clip((y-p)/(q-p),0,1)
    if a in ('kutup','sehir'):  # ilk iki sahnede ceza yayı karşı ışık haritasına pişti: taşı
        t=1-S(.335,.385); u=S(.62,.69); m,o=G['me'].copy(),G['op'].copy(); G['me']=m*(1-t)+o*u; G['op']=o*(1-u)+m*t
    L=[]
    for k in ('me','op','dec'):
        l=cv2.resize(G[k],(420,875),interpolation=cv2.INTER_AREA); c=np.minimum(l,1.5); l=l+.55*cv2.GaussianBlur(c,(0,0),5)+.6*cv2.GaussianBlur(c,(0,0),18); L.append(np.sqrt(np.clip(l*.6,0,1)))
    x=np.hstack(L); Image.fromarray((x*255+.5).astype('uint8')).convert('RGB').save(O+a+'-isik.webp',quality=82,method=6); print(a,x.shape)
