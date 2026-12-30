import sys; sys.path.insert(0,'/tmp/duo-uretim/art/src'); sys.dont_write_bytecode=True
from post import *
OUT=S+'/tassur/out'; BN='web/assets/art/banner'
def sky(w,h,c0,c1,glowc,gx=.68,gy=.55,seed=0,isl=('island','maze','stars')):
    """BGR float night sky with stars, soft clouds and distant islands"""
    rng=np.random.default_rng(seed); yy,xx=np.mgrid[0:h,0:w].astype(np.float32); u,v=xx/w,yy/h; c0,c1,glowc=[np.array([int(c[i:i+2],16)/255 for i in(5,3,1)],np.float32) for c in(c0,c1,glowc)]
    t=np.clip(v*1.05,0,1)[...,None]; im=c0*(1-t)+c1*t; g=np.exp(-(((u-gx)/.34)**2+((v-gy)/.62)**2))[...,None]; im=im+glowc*g*.34
    def noise(sx,sy,o=4):
        a=np.zeros((h,w),np.float32)
        for k in range(o): n=rng.random((max(2,int(sy*2**k)),max(2,int(sx*2**k)))).astype(np.float32); a+=cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC)*.5**k
        return (a-a.min())/(a.max()-a.min())
    st=np.zeros((h,w),np.float32); n=int(w*h/2600)
    for _ in range(n): x,y=rng.integers(w),int(h*rng.random()**1.4*.85); st[y,x]=max(st[y,x],rng.random()**3)
    big=cv2.GaussianBlur(st,(0,0),1.0)*5+cv2.GaussianBlur(np.where(st>.55,st,0),(0,0),3.2)*22; im=im+np.clip(big,0,.75)[...,None]*np.array([1,.94,.86],np.float32)
    W='web/assets/art/worlds/'
    for k,(nm,x,y,s) in enumerate(zip(isl,(.085,.255,.55),(.62,.24,.20),(.40,.24,.17))):
        a=cv2.imread(W+nm+'.webp',cv2.IMREAD_UNCHANGED)
        if a is None: continue
        z=int(s*h); a=cv2.resize(a,(z,z),interpolation=cv2.INTER_AREA).astype(np.float32)/255; a[...,:3]*=a[...,3:]; a=cv2.GaussianBlur(a,(0,0),.6+.35*k); X,Y=int(x*w-z/2),int(y*h-z/2); X0,Y0=max(X,0),max(Y,0); a=a[Y0-Y:min(z,h-Y),X0-X:min(z,w-X)]; R=im[Y0:Y0+a.shape[0],X0:X0+a.shape[1]]; f=.86-.10*k; R[:]=R*(1-a[...,3:]*.9)+a[...,:3]*f+a[...,3:]*(c1*.6+glowc*.06)*.8*(1-f)
    cl=noise(5,3,5); m=np.clip((cl-.42)*2.2,0,1)*np.clip((v-.42)/.5,0,1); im=im*(1-m[...,None]*.7)+(c1*1.35+glowc*.40)*m[...,None]*.7
    return np.clip(im,0,1)
def banner(name,q,c0='#070c26',c1='#1d1746',glowc='#5a6bd0',exposure=1.0,bloom=1.0,left=.50,isl=('island','maze','stars'),gx=.68,seed=0,sharp=.35):
    a=grade(f'{OUT}/{name}_{q}.npy',exposure=exposure,bloom=bloom); h,w=a.shape[:2]; bg=sky(w,h,c0,c1,glowc,gx=gx,seed=seed or len(name)*7,isl=isl)
    im=a[...,:3]*a[...,3:]+bg*(1-a[...,3:]); yy,xx=np.mgrid[0:h,0:w].astype(np.float32); u,v=xx/w,yy/h
    k=np.clip((.52-u)/.40,0,1); k=k*k*(3-2*k)*left; dk=np.array([int(c0[i:i+2],16)/255 for i in(5,3,1)],np.float32)*.8; im=im*(1-k[...,None])+dk*k[...,None]
    vg=1-.30*np.clip((v-.72)/.28,0,1)**2-.16*np.clip((u-.88)/.12,0,1)**2-.12*np.clip((.12-v)/.12,0,1); im=im*vg[...,None]
    r=cv2.resize(im,(960,320),interpolation=cv2.INTER_AREA if w>960 else cv2.INTER_CUBIC); b=cv2.GaussianBlur(r,(0,0),1.0); r=np.clip(r+sharp*(r-b),0,1); r8=(r*255+np.random.default_rng(1).random(r.shape[:2])[...,None]*.9).astype(np.uint8)
    for Q in(92,89,86,83,80,76,72,68,64,58):
        d=cv2.imencode('.webp',r8,[cv2.IMWRITE_WEBP_QUALITY,Q])[1]
        if len(d)<59000: break
    if q=='b': os.makedirs(BN,exist_ok=True); open(f'{BN}/{name}.webp','wb').write(d.tobytes()); print('banner',name,Q,len(d)//1000,'KB')
    cv2.imwrite(f'{OUT}/{name}_{q}.png',r8)
def world(name,q,**kw):
    g=clean(grade(f'{OUT}/{name}_{q}.npy',**kw)); cv2.imwrite(f'{OUT}/{name}_{q}.png',on(g))
    if q=='h': save(g,name)
def on(img,sz=900):
    bg=np.zeros(img.shape[:2]+(3,),np.float32)+np.array([.25,.11,.08],np.float32); return (np.clip(img[...,:3]*img[...,3:]+bg*(1-img[...,3:]),0,1)*255).astype(np.uint8)
CFG={}
try: from cfgk import CFG
except ImportError: pass
if __name__=='__main__':
    for n in sys.argv[2:]:
        for q in sys.argv[1].split(','):
            w,b=CFG.get(n,({},{})); (banner(n,q,**b) if q in 'bc' else world(n,q,**w))
