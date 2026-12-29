import json,sys,cv2,numpy as np
from post import grade,S
O='/home/user/Tavla-/duo/web/assets/art/avatars'; R=[]
hexc=lambda s:np.array([int(s[i:i+2],16) for i in (5,3,1)],np.float32)/255
for n in sys.argv[1:]:
    g=grade(f'{S}/art/out/av_{n}.npy',bloom=.5,sat=1.08,exposure=1.18); N=g.shape[0]; yy,xx=np.mgrid[0:N,0:N].astype(np.float32)/N; c1,c2,gl=[hexc(c) for c in json.load(open(f'{S}/art/out/av_{n}.json'))]
    b=c1*(1-yy[...,None])+c2*yy[...,None]; r=np.exp(-(((xx-.5)**2+(yy-.42)**2)/.12)); b=b+r[...,None]*(gl-b)*.55; rng=np.random.default_rng(len(n)*7)
    for i in range(9): x,y,s=rng.random(),rng.random()*.6,rng.uniform(.004,.03); d=np.sqrt((xx-x)**2+(yy-y)**2); b=b+(np.clip((s-d)/.004,0,1)*.10)[...,None]
    a=g[...,3]; b*=1-.25*cv2.GaussianBlur(a,(0,0),16)[...,None]; im=g[...,:3]*a[...,None]+b*(1-a[...,None]); u=cv2.resize((np.clip(im,0,1)*255).astype(np.uint8),(256,256),interpolation=cv2.INTER_AREA); u=cv2.addWeighted(u,1.2,cv2.GaussianBlur(u,(0,0),1),-.2,0); cv2.imwrite(f'{O}/{n}.webp',u,[cv2.IMWRITE_WEBP_QUALITY,90]); R.append(cv2.resize(u,None,fx=1.9,fy=1.9,interpolation=cv2.INTER_CUBIC))
cv2.imwrite(f'{S}/art/out/an.png',np.hstack(R))
