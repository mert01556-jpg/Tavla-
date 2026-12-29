import sys; sys.dont_write_bytecode=True; sys.path.insert(0,'/tmp/duo-uretim/art/src')
import post, cv2, numpy as np, os
from post import *
OUT=S+'/artB/out'; ART='web/assets/art'; BO=ART+'/banner'; os.makedirs(BO,exist_ok=True)
hexc=lambda s:np.array([int(s[i:i+2],16) for i in (5,3,1)],np.float32)/255  # BGR
# per game: sky top, horizon, cloud lit colour, cloud shade, seed
TH=dict(wheel=('#140a36','#6a2a78','#d98ac0','#3a1a5c',3),battle=('#04122c','#1f5a78','#6fb4cc','#0c2a46',5),draw=('#1a1446','#8a4f9c','#f0a8c8','#3a2a6a',8),names=('#0e1a3c','#4a7a8c','#c9d8c0','#223a5c',11),
 quiz=('#0e0a30','#5a34a0','#b08cf0','#2a1a5c',14),four=('#0a1238','#345aa0','#8fb4f0','#1c2658',17),birds=('#080c2c','#5a2a80','#b088e8','#1e1850',20),
 race=('#0a0c34','#7a2a8c','#c878d8','#2a1658',23),worlds=('#0e1a4a','#6a3aa8','#a8a0f0','#2a1a60',26),stars=('#050a24','#2c4a98','#8aa8e8','#16204e',29),maze=('#061a2c','#2a7a80','#8ad0c0','#123a4c',32),
 telepathy=('#160e34','#9a3a70','#f0a0b8','#3e1c4e',35),secrets=('#1c0f2c','#a04a5c','#f0b098','#46203c',38),island=('#1e1a50','#d07a6a','#ffc8a0','#5a3468',41))
# far islands drifting in the haze: (world, x, y, size)
FAR=dict(def_=[('stars',.355,.36,.105),('worlds',.955,.30,.17)],wheel=[('quiz',.375,.34,.10),('stars',.955,.36,.15)],battle=[('island',.375,.40,.10),('birds',.955,.42,.14)],draw=[('island',.37,.36,.11),('names',.955,.34,.15)],names=[('maze',.375,.36,.10),('draw',.955,.34,.15)],
 quiz=[('wheel',.375,.38,.10),('four',.955,.36,.15)],four=[('quiz',.375,.36,.10),('island',.955,.36,.15)],birds=[('stars',.375,.36,.10),('worlds',.955,.34,.15)],race=[('beat',.365,.36,.10),('wheel',.965,.40,.13)],worlds=[('stars',.355,.34,.10),('island',.965,.28,.13)],
 stars=[('worlds',.37,.40,.11),('island',.955,.42,.14)],maze=[('names',.365,.34,.10),('worlds',.955,.30,.16)],telepathy=[('island',.37,.36,.11),('secrets',.955,.36,.14)],secrets=[('telepathy',.365,.36,.11),('stars',.955,.36,.14)],island=[('maze',.365,.36,.11),('names',.96,.40,.14)])
def fbm(h,w,sx,sy,seed,oct=5):
    r=np.random.default_rng(seed); o=np.zeros((h,w),np.float32); a=1
    for k in range(oct):
        n=r.normal(size=(h+64,w+64)).astype(np.float32); n=cv2.GaussianBlur(n,(0,0),max(.6,sx/2**k),sigmaY=max(.6,sy/2**k)); n=(n-n.mean())/n.std(); o+=a*n[32:-32,32:-32]; a*=.5
    return o/1.6
def scr(a,c,m): return 1-(1-a)*(1-np.clip(c*m[...,None],0,1))
def clouds(img,y0,amp,lit,sh,seed,dens,k,near=False,soft=1.0):
    """bank of billowing cloud whose crest wanders around y0 (fraction of the height)"""
    h,w=img.shape[:2]; yy=np.mgrid[0:h,0:w][0]/h; rng=np.random.default_rng(seed); H=np.full((h,w),0,np.float32); acc=np.zeros((h,w),np.float32); light=np.zeros((h,w),np.float32)
    x=-40*k; P=[]; ph=rng.uniform(0,6.28,3); wob=lambda x:(.030*np.sin(x/w*5.1+ph[0])+.018*np.sin(x/w*11.3+ph[1]))
    dip=lambda x:-.05*np.exp(-((x/w-.66)/.20)**2) if near else 0
    while x<w+80*k:
        r=np.exp(rng.uniform(np.log(24),np.log(88)))*k*amp; cy=(y0+wob(x)-dip(x)+rng.uniform(-.01,.05))*h+r*.62; P.append((x,cy,r))
        for _ in range(rng.integers(4,9)): a=rng.uniform(-1.35,1.35); q=r*rng.uniform(.25,.55); P.append((x+np.sin(a)*r*.92,cy-np.cos(a)*r*.80,q))
        x+=r*rng.uniform(.55,1.15)
    for _ in range(46): x_=rng.uniform(0,w); P.append((x_,(y0+wob(x_)-dip(x_)+rng.uniform(.12,.42))*h,rng.uniform(26,80)*k*amp))
    P.sort(key=lambda p:p[1]); Y,X=np.mgrid[0:h,0:w].astype(np.float32); n1=fbm(h,w,16*k,12*k,seed+1); n2=fbm(h,w,16*k,12*k,seed+2); out=img; Ls=np.zeros((h,w),np.float32)
    X=X+n1*5*k; Y=Y+n2*5*k
    for cx,cy,r in P:
        d2=((X-cx)**2+((Y-cy)*1.15)**2)/r**2; m=np.clip((1-d2)*2.4,0,1); m=m*m*(3-2*m); z=np.sqrt(np.clip(1-d2,0,1)); ny=(cy-Y)/r; nx=(X-cx)/r; l=np.clip(.30+.62*ny+.16*z+.10*np.abs(nx),0,1); acc=acc*(1-m)+m; Ls=Ls*(1-m)+l*m
    body=np.clip((yy-(y0+.10))/.08,0,1)*0; a=np.maximum(acc,body)*dens; Ls=cv2.GaussianBlur(Ls,(0,0),2.2*k*soft); a=cv2.GaussianBlur(a,(0,0),1.5*k*soft); xx=(np.mgrid[0:h,0:w][1]/w)[...,None]
    fade=np.clip(1-(yy-y0)/(1.02-y0)*.75,0,1); c=sh+(lit-sh)*(Ls*fade)[...,None]; c=c+(Ls**2.2*fade)[...,None]*(hexc('#3aa8ff')*.22*np.clip(1.2-2*xx,0,1)+hexc('#ff5aa8')*.20*np.clip(2*xx-.9,0,1)); return img*(1-a[...,None])+np.clip(c,0,1)*a[...,None]
def sprite(img,wid,cx,cy,s,haze,al=.75,bl=1.0):
    h,w=img.shape[:2]; p=cv2.imread(f'{ART}/worlds/{wid}.webp',-1)
    if p is None: return img
    sz=int(s*w); p=cv2.resize(p,(sz,sz),interpolation=cv2.INTER_AREA).astype(np.float32)/255; p[...,:3]*=p[...,3:]; p=cv2.GaussianBlur(p,(0,0),bl); p[...,:3]=p[...,:3]*(1-.55)+haze*.55*p[...,3:]; p*=al; x0,y0=int(cx*w-sz/2),int(cy*h-sz/2)
    for y in(0,): 
        ys,ye,xs,xe=max(0,y0),min(h,y0+sz),max(0,x0),min(w,x0+sz); q=p[ys-y0:ye-y0,xs-x0:xe-x0]; img[ys:ye,xs:xe]=img[ys:ye,xs:xe]*(1-q[...,3:])+q[...,:3]
    return img
def sky(n,w,h):
    top,hor,lit,sh,seed=TH[n]; top,hor,lit,sh=map(hexc,(top,hor,lit,sh)); k=h/320; Y=(np.mgrid[0:h,0:w][0]/h)[...,None]; X=(np.mgrid[0:h,0:w][1]/w)[...,None]; t=np.clip(Y/.86,0,1)**1.35; img=(top*(1-t)+hor*t).astype(np.float32)
    b=cv2.imread(ART+'/bg-night.webp').astype(np.float32)/255; b=b[40+seed*9%120:40+seed*9%120+520]; b=cv2.resize(b,(w,int(w*520/1080)),interpolation=cv2.INTER_CUBIC)[:h]; 
    if seed%2: b=b[:,::-1]
    b=np.clip(b-hexc('#0f1640')*.9,0,1); img=1-(1-img)*(1-b*.95*np.clip(1.15-Y,0,1))
    img=scr(img,hor*.7,np.exp(-((X[...,0]-.66)/.34)**2-((Y[...,0]-.62)/.40)**2).astype(np.float32)*.55)
    img=clouds(img,.70,.62,lit*.55+hor*.35,sh*.5+hor*.4,seed,.60,k,False,1.6)
    for f in FAR.get(n,FAR['def_']): img=sprite(img,*f,hor*.75+top*.25,bl=1.1*k)
    return img
def banner(n,q='bh',**kw):
    g=grade(f'{OUT}/{n}_{q}.npy',**{a:b for a,b in kw.items() if a in('exposure','bloom','sat','gamma','thr')}); h,w=g.shape[:2]; k=h/320; top,hor,lit,sh,seed=TH[n]; top,hor,lit,sh=map(hexc,(top,hor,lit,sh)); img=sky(n,w,h); A=g[...,3:]
    img=img*(1-A)+g[...,:3]*A
    # lift the lower rock into the haze, then the near cloud bank
    Y=(np.mgrid[0:h,0:w][0]/h); X=(np.mgrid[0:h,0:w][1]/w); f=np.clip((Y-kw.get('haze',.74))/.3,0,1)[...,None]*.7; img=img*(1-f)+(sh*.55+hor*.45)*f
    img=clouds(img,kw.get('sea',.885),.60,lit*.92,sh,seed+50,.94,k,True)
    # calm title side
    m=np.clip(1-(X-.02)/.46,0,1); m=(m*m*(3-2*m))[...,None]; dk=top*.62; img=img*(1-m*.80)+dk*m*.80
    v=1-.22*np.clip(((X-.6)/.62)**2+((Y-.5)/.75)**2-.55,0,1)[...,None]; img=np.clip(img*v,0,1)
    r=cv2.resize(img,(960,320),interpolation=cv2.INTER_AREA); b=cv2.GaussianBlur(r,(0,0),.9); r=np.clip(r+.35*(r-b),0,1); u=(r*255+.5).astype(np.uint8)
    for Q in (96,94,92,88,84,80,76,72,68,64,60,55,50):
        d=cv2.imencode('.webp',u,[cv2.IMWRITE_WEBP_QUALITY,Q])[1]
        if len(d)<59000: break
    if q=='bh': open(f'{BO}/{n}.webp','wb').write(d.tobytes())
    cv2.imwrite(f'{OUT}/{n}_{q}.png',u); cv2.imwrite(f'{OUT}/{n}_{q}.png',cv2.imdecode(d,1)); print('banner',n,Q,len(d)//1000,'KB')
if __name__=='__main__':
    q=sys.argv[1]
    for a in sys.argv[2:]:
        n,*o=a.split(':'); kw=dict((x.split('=')[0],float(x.split('=')[1])) for x in o)
        if q[0]=='b': banner(n,q,**kw); continue
        g=clean(grade(f'{OUT}/{n}_{q}.npy',**kw)); cv2.imwrite(f'{OUT}/{n}_{q}.png',on(g))
        if q in 'h': save(g,n)
