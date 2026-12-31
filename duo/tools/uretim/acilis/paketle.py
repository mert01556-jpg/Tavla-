"""Katmanları oyuna koy: paketle.py [ada] [on] → web/assets/art/acilis/*.webp, android kapağı, index.html için ampul satırları"""
import sys,json,cv2,numpy as np,os
from PIL import Image
from ortak import *
K=os.path.realpath(os.path.dirname(os.path.abspath(__file__))+"/web")+"/../"; O=K+'web/assets/art/acilis/'; w,h=1080,2250; A=sys.argv[1] if len(sys.argv)>1 else 'ada'; B=sys.argv[2] if len(sys.argv)>2 else 'on'
r=lambda a:cv2.resize(a.astype('f4'),(w,h),interpolation=cv2.INTER_AREA if a.shape[1]>w else cv2.INTER_CUBIC) if a.shape[1]!=w else a.astype('f4')
bl=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
def isima(c,esik,guc,ss=(5,16,44)):
    m=c[...,:3].max(-1,keepdims=True); p=np.minimum(c[...,:3]*np.clip((m-esik)/np.maximum(m,1e-5),0,1),3); g=sum(bl(p,s)*k for s,k in zip(ss,(.5,.33,.22)))*guc; q=np.clip(c[...,3:4]+(1-c[...,3:4])*np.clip(g.max(-1,keepdims=True)*1.15,0,.92),0,1); return np.concatenate([c[...,:3]+g,q],-1)
def yaz(c,ad,y0,y1,q=84):
    a0,b0=int(h*y0),int(h*y1); c=c[a0:b0]; al=np.clip(c[...,3:4],0,1); s=ton(c[...,:3]/np.maximum(al,1e-4)); s=np.concatenate([s,(al*255+.5).astype('uint8')],-1); im=Image.fromarray(s,'RGBA'); im=im.convert('RGB') if al.min()>.999 else im; im.save(O+ad+'.webp',quality=q,method=6,alpha_quality=88); print(ad,im.size,im.mode,os.path.getsize(O+ad+'.webp')//1024,'kB',f'top:{y0*100:.3f}%'); return s
gok=r(np.load('out/gok.npy')); s=.8+0*gok[...,:1]; m=gok.max(-1,keepdims=True); p=np.minimum(gok*np.clip((m-1.25)/m,0,1),3); gok=gok+bl(p,26)*.30+bl(p,80)*.26
ada,on,dizi=(r(np.load(f'out/{n}.npy')) for n in (A,B,'dizi'))
ada=isima(ada,.95,.55); on=isima(on,1.05,.40); dizi=isima(dizi,.7,.42,(5,16,36))
yaz(np.concatenate([gok,0*gok[...,:1]+1],-1),'gok',0,.52,86); yaz(ada,'ada',.215,.80); yaz(on,'on',.42,1); yaz(dizi,'dizi',0,.125,86)
# suda parıltı: denizin parlak kırıntıları dört takıma bölünür
y0,y1=.50,.735; a,b=int(h*y0),int(h*y1); L=ada[...,:3].mean(-1); hp=np.maximum(bl(L,1.1)-bl(L,9),0); sinir=np.interp(np.arange(h)/h,[.505,.525,.70,.735],[0,1,1,0])[:,None]; hp=np.clip(hp*sinir*4.6,0,1)**1.15; rg=np.random.default_rng(2); nz=np.stack([bl(rg.random((h//6,w//6)).astype('f4'),1.6) for _ in range(4)]); nz=np.stack([cv2.resize(n,(w,h),interpolation=cv2.INTER_NEAREST) for n in nz]); kim=nz.argmax(0)
for i in range(4):
    q=np.clip(bl(hp*(kim==i),1.0)*1.9,0,1)[a:b]; q=cv2.resize(q,(540,(b-a)//2),interpolation=cv2.INTER_AREA); c=np.empty(q.shape+(4,),'uint8'); c[...,:3]=(255,232,186); c[...,3]=(q*255).astype('uint8'); f=f'{O}pul{i+1}.webp'; Image.fromarray(c,'RGBA').save(f,quality=60,method=6,alpha_quality=70); print('pul',i,c.shape,os.path.getsize(f)//1024,'kB')
# kapak: ilk kare, düz resim
c=gok
for k in(ada,on,dizi): c=k[...,:3]+c*(1-k[...,3:4])
D=K+'android/app/src/main/res/drawable-nodpi/'; os.makedirs(D,exist_ok=True); im=Image.fromarray(ton(c)); im.save(D+'kapak.webp',quality=84,method=6); im.resize((600,1250)).save('kapak.png'); print('kapak',os.path.getsize(D+'kapak.webp')//1024)
am=[x for x in json.load(open('out/ampul.json')) if -.03<x[0]<1.03 and x[1]>-.02]; print(''.join(f'<i class="ac-amp" style="left:{x*100:.1f}%;top:{y*W/H*100:.2f}%"></i>' for x,y,_ in am),file=open('ampul.html','w')); print(len(am),'ampul')
