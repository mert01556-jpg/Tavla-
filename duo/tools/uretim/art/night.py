import cv2,numpy as np
from scipy.ndimage import gaussian_filter as gf, gaussian_filter1d as g1, map_coordinates
O='/home/user/Tavla-/duo/web/assets/art'; W,H=1080,1920; rng=np.random.default_rng(11)
y,x=np.mgrid[0:H,0:W].astype(np.float32); v=y/H; u=x/W
C=lambda s:np.array([int(s[i:i+2],16) for i in (1,3,5)],np.float32)/255
st=[(0,'#070c26'),(.3,'#0f1640'),(.55,'#1c1d56'),(.78,'#2c1f56'),(1,'#1a1238')]
img=np.stack([np.interp(v,[a for a,_ in st],[C(b)[i] for _,b in st]) for i in range(3)],-1).astype(np.float32)
def noise(sx,sy,seed):
    n=gf(np.random.default_rng(seed).normal(size=(H//4,W//4)),(sy/4,sx/4),mode='wrap'); n=(n-n.mean())/n.std(); return cv2.resize(n.astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
def scr(img,c,m): return 1-(1-img)*(1-np.clip(c*m[...,None],0,1))
# soft nebula
for s,c,a,cx,cy,rx,ry in ((1,'#3b56c8',.35,.15,.62,.5,.2),(2,'#b04a9c',.30,.92,.70,.55,.2),(3,'#2f7fb0',.22,.8,.2,.5,.18),(4,'#6b3fb0',.3,.3,.9,.7,.16)):
    m=np.exp(-((u-cx)/rx)**2-((v-cy)/ry)**2)*(0.75+.25*np.tanh(noise(170,120,s))); img=scr(img,C(c),a*m)
# aurora curtains: bright lower hem, rays rising
def aurora(img,pts,h0,cl,cm,ch,st,seed,wid=1):
    # pts: hem curve (u,v); accumulates soft leaning rays along the curve
    from scipy.interpolate import CubicSpline
    P=np.array(pts,np.float32); t=np.linspace(0,1,len(P)); cs=CubicSpline(t,P); T=np.linspace(0,1,1500); Q=cs(T)
    r=np.random.default_rng(seed); n=len(T)
    ray=g1(r.normal(size=n),5)*1.6+g1(r.normal(size=n),18)*3.2+g1(r.normal(size=n),70)*6; ray=np.clip(.62+.24*ray,.12,1.4)*np.clip(np.sin(T*np.pi)*1.5,0,1)
    hh=h0*(.8+.3*np.clip(g1(r.normal(size=n),60)*8,-1,1))
    acc=np.zeros((H//2,W//2,3),np.float32); Y=np.arange(H//2)/(H/2)
    c1,c2,c3=C(cl),C(cm),C(ch)
    for k in range(n):
        px=Q[k,0]; py=Q[k,1]; d=(py-Y)/hh[k]
        p=np.where(d>-.12,np.exp(-np.clip(d,0,9)*2.0)*np.clip((d+.12)/.24,0,1)**1.5,0)*ray[k]*(d<3)
        t_=np.clip(d/1.1,0,1)[:,None]; col=np.where(t_<.45,c1+(c2-c1)*(t_/.45),c2+(c3-c2)*((t_-.45)/.55))
        xs=(px+np.clip(d,-.2,3)*.035)*W/2; ix=np.round(xs).astype(int); ok=(ix>=0)&(ix<W//2)&(p>0)
        np.add.at(acc,(np.where(ok)[0],ix[ok]),(p[:,None]*col)[ok])
    for c in range(3): acc[...,c]=gf(acc[...,c],(9,3.2*wid))+.55*gf(acc[...,c],(26,22))
    acc=cv2.resize(acc,(W,H),interpolation=cv2.INTER_CUBIC); acc*=st/np.percentile(acc.max(-1),99.3)*.85; acc=1-np.exp(-acc*1.15)
    return 1-(1-img)*(1-np.clip(acc,0,1))
img=aurora(img,[(-.1,.40),(.12,.385),(.3,.335),(.42,.345),(.6,.30),(.8,.215),(1.1,.17)],.17,'#5ff0c4','#4aa8d8','#8a5cff',.62,21)
img=aurora(img,[(.2,.24),(.4,.23),(.62,.17),(.85,.12),(1.1,.10)],.13,'#ff8fc8','#a66cff','#5468ff',.42,22,1.6)
img=aurora(img,[(-.1,.52),(.2,.50),(.5,.455),(.75,.44),(1.1,.37)],.12,'#63d4ff','#7f7cff','#b45cd0',.26,23,2)
# stars
s=np.zeros((H,W),np.float32); col=np.zeros((H,W,3),np.float32)
for i in range(520):
    px,py=rng.integers(4,W-4),int((rng.random()**1.25)*H*.9)+4; b=rng.random()**3.2; r=.7+1.5*b
    c=[(1,1,1),(.72,.88,1),(1,.84,.93),(1,.92,.75)][rng.integers(4)]
    R=6; yy,xx=np.mgrid[-R:R+1,-R:R+1]; g=np.exp(-(xx**2+yy**2)/(2*r*r*.5))*(.28+.72*b)
    y0,x0=max(0,py-R),max(0,px-R); y1,x1=min(H,py+R+1),min(W,px+R+1); col[y0:y1,x0:x1]+=(g[y0-py+R:y1-py+R,x0-px+R:x1-px+R])[...,None]*np.array(c)
for i in range(13): # sparkling four-point stars
    px,py=rng.integers(50,W-50),rng.integers(60,int(H*.62)); L=rng.integers(9,20); c=np.array([(.75,.9,1),(1,.82,.92),(1,.9,.7)][rng.integers(3)])
    R=L*2; yy,xx=np.mgrid[-R:R+1,-R:R+1].astype(np.float32); g=np.exp(-np.abs(xx)/1.0)*np.exp(-np.abs(yy)/(L*.32))+np.exp(-np.abs(yy)/1.0)*np.exp(-np.abs(xx)/(L*.32))+.35*np.exp(-(xx**2+yy**2)/(L*1.2)**1.6)
    y0,x0=max(0,py-R),max(0,px-R); y1,x1=min(H,py+R+1),min(W,px+R+1); col[y0:y1,x0:x1]+=(g[y0-py+R:y1-py+R,x0-px+R:x1-px+R])[...,None]*c*.8
img=1-(1-img)*(1-np.clip(col,0,1))
# distant low cloud bank at the bottom
n=noise(150,26,41)*.6+noise(50,14,42)*.3; 
for k,(b,c,a) in enumerate(((.83,'#6a4fa8',.30),(.89,'#8a4f9c',.26),(.95,'#3a2f78',.55))):
    m=1/(1+np.exp(-(v-(b+.018*(noise(130,40,50+k))+.008*noise(38,16,60+k)))/.012)); img=img*(1-m[...,None]*a*.8)+C(c)*m[...,None]*a*.8
img+=rng.normal(size=img.shape[:2])[...,None]*.0035
o=(np.clip(img,0,1)[...,::-1]*255).astype(np.uint8)
for q in (90,86,82,76,70,64):
    b=cv2.imencode('.webp',o,[cv2.IMWRITE_WEBP_QUALITY,q])[1]
    if len(b)<118000: break
open(O+'/bg-night.webp','wb').write(b.tobytes()); print(q,len(b))
