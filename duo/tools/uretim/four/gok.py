import numpy as np,cv2,sys,os
ART='web/assets/art'; OUT='/tmp/duo-uretim/four/out'; AS='web/assets/games/four'
hx=lambda s:np.array([int(s[5:7],16),int(s[3:5],16),int(s[1:3],16)],np.float32)/255
def fbm(h,w,sx,sy,seed,oct=5):
    r=np.random.default_rng(seed); o=np.zeros((h,w),np.float32); a=1
    for k in range(oct):
        n=r.normal(size=(h+64,w+64)).astype(np.float32); n=cv2.GaussianBlur(n,(0,0),max(.6,sx/2**k),sigmaY=max(.6,sy/2**k)); n=(n-n.mean())/n.std(); o+=a*n[32:-32,32:-32]; a*=.5
    return o/1.6
def grad(h,w,st):
    y=np.linspace(0,1,h); c=np.stack([np.interp(y,[s[0] for s in st],[hx(s[1])[i] for s in st]) for i in range(3)],-1).astype(np.float32); return np.repeat(c[:,None],w,1)
scr=lambda a,b:1-(1-a)*(1-np.clip(b,0,1))
def stars(h,w,seed,n,y1):
    r=np.random.default_rng(seed); o=np.zeros((h,w),np.float32)
    for _ in range(n):
        x,y,s=r.uniform(0,w),r.uniform(0,y1*h)*r.uniform(.3,1),r.uniform(.25,1)**2.2; cv2.circle(o,(int(x*8),int(y*8)),int((.5+s*1.1)*8*w/720),float(.35+s*.65),-1,cv2.LINE_AA,3)
    return cv2.GaussianBlur(o,(0,0),.7)*1.2+cv2.GaussianBlur(o,(0,0),4)*.7
def sky(t,h,w):
    Y,X=np.mgrid[0:h,0:w].astype(np.float32); y=Y/h; x=X/w; k=w/720
    if t=='bahce':
        c=grad(h,w,[(0,'#0a1140'),(.14,'#1b2468'),(.27,'#3b3f92'),(.36,'#54589f'),(1,'#1a2050')]); c=scr(c,stars(h,w,3,190,.3)[...,None]*np.array([1,.97,.9]))
        n=fbm(h,w,70*k,20*k,5); m=np.clip((n-.25)*.9,0,1)*np.exp(-((y-.17)/.09)**2); c=scr(c,m[...,None]*hx('#8f8be0')*.5)
        d=np.hypot(X-.24*w,Y-.085*h)/w; c=scr(c,(np.exp(-(d/.16)**2)*.4)[...,None]*hx('#ffe6b8')); disk=1/(1+np.exp((d-.055)*900)); cut=1/(1+np.exp((np.hypot(X-.268*w,Y-.077*h)/w-.050)*900)); a=(disk*(1-cut))[...,None]; c=c*(1-a)+a*hx('#fff1cc')
    elif t=='kutup':
        c=grad(h,w,[(0,'#071238'),(.16,'#10306a'),(.30,'#2a6aa0'),(.38,'#6fb4d6'),(1,'#16305a')]); c=scr(c,stars(h,w,8,170,.3)[...,None]*np.array([1,1,.92]))
        for i,(b,cl,am) in enumerate([(.17,'#4dffc0',.85),(.11,'#5ad0ff',.6),(.21,'#c07aff',.55)]):
            r=np.random.default_rng(20+i); ph=r.uniform(0,6.3,3); base=b+.028*np.sin(x*5+ph[0])+.016*np.sin(x*11+ph[1]); u=(base-y)/.13; ray=.6+.4*np.sin(x*90+6*np.sin(x*7+ph[2])+ph[1])*np.sin(x*37+ph[0]); v=np.where(u>0,np.exp(-u*2.6),np.exp(-(u*9)**2))*ray*(.45+.55*np.sin(x*3.1+ph[2])**2); v=cv2.GaussianBlur(v.astype(np.float32),(0,0),2.2*k); c=scr(c,v[...,None]*hx(cl)*am)
    else:
        H=.315; c=grad(h,w,[(0,'#2b1c5e'),(.10,'#5d2f7e'),(.19,'#b2487f'),(.26,'#f27a6a'),(.315,'#ffc46e'),(1,'#ffc46e')]); c=scr(c,stars(h,w,4,60,.14)[...,None]*.7*np.ones(3))
        n=fbm(h,w,110*k,13*k,11); m=np.clip((n-.1)*.9,0,1)*np.exp(-((y-.19)/.075)**2); c=c*(1-.45*m[...,None])+m[...,None]*.45*(hx('#ff9fa0')*(y[...,None]/.25)+hx('#7a3a8a')*(1-y[...,None]/.25))
        d=np.hypot((X-.5*w),(Y-(H-.012)*h))/w; c=scr(c,np.exp(-(d/.30)**2)[...,None]*hx('#ff9a4a')*.6); a=(1/(1+np.exp((d-.075)*700)))[...,None]; c=c*(1-a)+a*hx('#fff0c4')
        sea=grad(h,w,[(0,'#e8806e'),(H,'#e8806e'),(H+.05,'#a5487c'),(H+.16,'#4a2a6e'),(1,'#2a1a50')]); wv=fbm(h,w,40*k,2.2*k,15,3); dep=np.clip((y-H)/.2,0,1); gl=np.exp(-((x-.5)/(.06+.22*dep))**2)*np.clip(wv*1.1+.55,0,1.4)*(1-dep*.6); sea=scr(sea,gl[...,None]*hx('#ffc070')*.95); sea=scr(sea,(np.clip(wv-.6,0,1)*.25)[...,None]*hx('#ff9a90')); s=(y>H).astype(np.float32)[...,None]; s=cv2.GaussianBlur(s,(0,0),.8)[...,None] if s.ndim==3 else s; c=c*(1-s)+sea*s
    return c.astype(np.float32)
def grade(a,ex):
    c=a[...,:3]*ex; bl=np.clip(c-1.0,0,6); g=sum(cv2.GaussianBlur(bl,(0,0),s*c.shape[1]/720)*w for s,w in((5,.35),(18,.22),(46,.10))); c=c+g; m=c.max(-1,keepdims=True); 
    f=lambda x:np.where(x>.55,.55+.45*(1-np.exp(-(x-.55)/.45)),x); c=f(c); return np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-6,None)**(1/2.4)-.055),g
for t in sys.argv[2:]:
    q=sys.argv[1]; a=np.load(f'{OUT}/{t}_{q}.npy').astype(np.float32); h,w=a.shape[:2]; al=np.clip(a[...,3:],0,1); fg,g=grade(a,{'bahce':1.0,'kutup':.92,'aksam':1.0}[t]); s=sky(t,h,w); img=s*(1-al)+fg*1.0 if False else s*(1-al)+np.clip(fg,0,1)
    img=scr(img*1.0,0*img); 
    if w!=720: img=cv2.resize(img,(720,1565),interpolation=cv2.INTER_CUBIC)
    img=np.clip(img,0,1); L=img.mean(-1,keepdims=True); img=np.clip(L+(img-L)*1.08,0,1); u=(img*255+.5+np.random.default_rng(1).uniform(-.4,.4,img.shape)).clip(0,255).astype(np.uint8); cv2.imwrite(f'{OUT}/son_{t}.png',u); cv2.imwrite(f'{AS}/zemin-{t}.webp',u,[cv2.IMWRITE_WEBP_QUALITY,86]); print(t,os.path.getsize(f'{AS}/zemin-{t}.webp'))
