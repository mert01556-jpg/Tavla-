import cv2,numpy as np
from post import grade,S
O='/home/user/Tavla-/duo/web/assets/art'
def pre(g): p=g.copy(); p[...,:3]*=p[...,3:]; return p
def un(p): p=p.copy(); p[...,:3]/=np.maximum(p[...,3:],1e-4); return np.clip(p,0,1)
def shadowglow(g,c,rad,amt,dy=0):   # coloured glow behind
    a=cv2.GaussianBlur(g[...,3],(0,0),rad); a=np.roll(a,dy,0); a=np.clip(a*amt,0,1); al=g[...,3]; A=al+a*(1-al); C=(g[...,:3]*al[...,None]+np.array(c,np.float32)*(a*(1-al))[...,None])/np.maximum(A,1e-4)[...,None]; return np.dstack([C,A])
u8=lambda x:(np.clip(x,0,1)*255+.5).astype(np.uint8)
g=grade(S+'/art/out/logo.npy',bloom=.25,sat=1.10,gamma=.92); k=g.shape[1]/1400
g=shadowglow(g,(.22,.05,.30),4*k,.75,int(7*k)); g=shadowglow(g,(.70,.30,1.0),30*k,.62)
ys,xs=np.where(g[...,3]>.02); y0,y1,x0,x1=max(0,ys.min()-2),ys.max()+2,max(0,xs.min()-2),xs.max()+2; g=g[y0:y1,x0:x1]; r=un(cv2.resize(pre(g),(1100,int(1100*g.shape[0]/g.shape[1])),interpolation=cv2.INTER_AREA)); cv2.imwrite(O+'/logo.webp',u8(r),[cv2.IMWRITE_WEBP_QUALITY,90]); print('logo',r.shape)
# icon
g=grade(S+'/art/out/icon.npy',bloom=.5,sat=1.12,gamma=.9); N=g.shape[0]
hexc=lambda s:np.array([int(s[i:i+2],16) for i in (5,3,1)],np.float32)/255
def back(n):
    y,x=np.mgrid[0:n,0:n].astype(np.float32)/n; t=(y*.75+x*.25)[...,None]; b=hexc('#141b55')*(1-t)+hexc('#3a1a62')*t
    for cx,cy,r,c,a in((.12,.25,.42,'#1fa6d8',.42),(.9,.35,.42,'#d83a8f',.42),(.5,.95,.40,'#ff9d4a',.30),(.5,.45,.30,'#7f7cff',.35)): m=(np.exp(-(((x-cx)**2+(y-cy)**2)/r**2))*a)[...,None]; b=1-(1-b)*(1-m*hexc(c))
    rng=np.random.default_rng(3)
    for i in range(26):
        sx,sy,r=rng.random(),rng.random(),rng.uniform(.0018,.0048); b=b+(np.exp(-((x-sx)**2+(y-sy)**2)/r**2)*rng.uniform(.3,.8))[...,None]
    return np.clip(b,0,1)
def fg(n,scale):   # heart width relative to the canvas
    ys,xs=np.where(g[...,3]>.5); w=(xs.max()-xs.min())/N; f=scale/w; cx,cy=(xs.max()+xs.min())/2,(ys.max()+ys.min())/2; Mx=np.float32([[f*n/N,0,n/2-cx*f*n/N],[0,f*n/N,n/2-cy*f*n/N]]); big=cv2.GaussianBlur(pre(g).astype(np.float32),(0,0),max(.01,.35/(f*n/N))) if f*n/N<.9 else pre(g).astype(np.float32); p=cv2.warpAffine(big,Mx,(n,n),flags=cv2.INTER_AREA if 0 else cv2.INTER_LINEAR); return un(p)
def compo(n,scale,round_=True):
    m=n*2; f=fg(m,scale); b=back(m); s=np.roll(cv2.GaussianBlur(f[...,3],(0,0),m*.02),int(m*.014),0)[...,None]*.5; b=b*(1-s)+hexc('#0a0628')*s; im=b*(1-f[...,3:])+f[...,:3]*f[...,3:]; a=np.ones((m,m),np.float32)
    if round_: r=int(m*.225); a=np.zeros((m,m),np.uint8); cv2.rectangle(a,(r,0),(m-r-1,m),255,-1); cv2.rectangle(a,(0,r),(m,m-r-1),255,-1); [cv2.circle(a,(px,py),r,255,-1) for px in(r,m-r-1) for py in(r,m-r-1)]; a=a.astype(np.float32)/255
    o=np.dstack([im,a]); return un(cv2.resize(pre(o),(n,n),interpolation=cv2.INTER_AREA))
cv2.imwrite(O+'/icon-512.png',u8(compo(512,.74))); cv2.imwrite(O+'/icon-192.png',u8(compo(192,.76))); F=fg(864,.52); cv2.imwrite(O+'/icon-fg-432.png',u8(un(cv2.resize(pre(F),(432,432),interpolation=cv2.INTER_AREA)))); cv2.imwrite(O+'/icon-bg-432.png',u8(cv2.resize(back(864),(432,432),interpolation=cv2.INTER_AREA)))
# preview
bg=cv2.imread(O+'/bg-night.webp').astype(np.float32)/255; pv=bg[120:760].copy(); l=r[...,:]; h_=int(900*l.shape[0]/l.shape[1]); l=cv2.resize(l,(900,h_)); pv=pv[:max(h_+40,560)]; pv[20:20+h_,90:990]=l[...,:3]*l[...,3:]+pv[20:20+h_,90:990]*(1-l[...,3:])
sheet=np.full((pv.shape[0],620,3),.25,np.float32); i5=cv2.imread(O+'/icon-512.png',-1).astype(np.float32)/255
for sz,(x,y) in((400,(10,10)),(96,(430,10)),(48,(430,130)),(32,(430,200))): i=un(cv2.resize(pre(i5),(sz,sz),interpolation=cv2.INTER_AREA)); sheet[y:y+sz,x:x+sz]=i[...,:3]*i[...,3:]+sheet[y:y+sz,x:x+sz]*(1-i[...,3:])
fgp=cv2.imread(O+'/icon-fg-432.png',-1).astype(np.float32)/255; bgp=cv2.imread(O+'/icon-bg-432.png').astype(np.float32)/255; ad=fgp[...,:3]*fgp[...,3:]+bgp*(1-fgp[...,3:]); ad=ad[72:360,72:360]; yy,xx=np.mgrid[0:288,0:288]; mk=((yy-144)**2+(xx-144)**2<144**2)[...,None]; ad=np.where(mk,ad,.25); sheet[250:400,430:580]=cv2.resize(ad.astype(np.float32),(150,150),interpolation=cv2.INTER_AREA)
cv2.imwrite(S+'/art/out/li.png',u8(np.hstack([pv,sheet])))
