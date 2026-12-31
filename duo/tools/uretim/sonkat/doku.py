# Otelin döşenen dokuları. Alfa kanalı = parlaklık (0 mat, 255 ayna). Desenler bizim: güve kanadı yelpazesi.
import numpy as np, cv2
S='/tmp/duo-uretim/v21-sonkat'; N=1024; R=np.random.default_rng(3)
hx=lambda h: np.array([int(h[i:i+2],16) for i in (1,3,5)][::-1],np.float32)
def gur(n,o=4,s=8):
    y=np.zeros((n,n),np.float32); a=1
    for i in range(o): k=s*2**i; g=R.random((k,k)).astype(np.float32); g=np.pad(g,2,mode='wrap'); u=cv2.resize(g,None,fx=n/k,fy=n/k,interpolation=cv2.INTER_CUBIC); m=int(2*n/k); y+=a*(u[m:m+n,m:m+n]-.5); a*=.5
    return y
def yaz(ad,c,g,b=512): im=np.dstack([np.clip(c,0,255),np.clip(g,0,1)*255 if not np.isscalar(g) else np.full(c.shape[:2],g*255)]); im=cv2.resize(im.astype(np.float32),(b,b) if np.isscalar(b) else b,interpolation=cv2.INTER_AREA); cv2.imwrite(f'{S}/tex/{ad}.png',im.astype(np.uint8)); cv2.imwrite(f'{S}/tex/{ad}_rgb.png',im[...,:3].astype(np.uint8)); print(ad,im.shape)
def kagit():
    # yarım kaydırmalı yelpaze (güve kanadı) deseni: 4×4
    im=np.full((N,N,3),hx('#0f5a55'),np.float32); L=np.zeros((N,N),np.float32); P=N/4; yy,xx=np.mgrid[0:N,0:N].astype(np.float32); D=np.zeros((N,N),np.float32); T=np.full((N,N),9e9,np.float32)
    for r in range(-1,10):
        for q in range(-1,6):
            cx=(q+.5*(r%2))*P; cy=N-r*P/2; dx=xx-cx; dy=yy-cy; d=np.hypot(dx,dy); ic=(d<P*.5)&(dy<=0)|(d<P*.5); 
            # üstteki pul alttakini örter: sıra büyüdükçe aşağı
            m=(d<P*.5); a=np.arctan2(dx,-dy); D=np.where(m,d/(P*.5),D); L=np.where(m,0,L); 
            hal=np.exp(-((d/(P*.5)-.955)/.018)**2)+.8*np.exp(-((d/(P*.5)-.88)/.012)**2)+.7*np.exp(-((d/(P*.5)-.42)/.014)**2)
            isn=np.exp(-((np.abs(((a/np.pi*9)%1)-.5)-0)*d/(P*.5)*np.pi/9*2/.02)**2)*((d>P*.23)&(d<P*.43))
            goz=np.exp(-((d/(P*.5)-.2)/.035)**2)+1.2*(d<P*.035); L=np.where(m,np.clip(hal+isn*.9+goz,0,1.2),L)
    n=gur(N,5,8); im*= (1+.10*(1-D)[...,None]*1.2-.05)+n[...,None]*.12; im=im*(1-L[...,None]*.72)+hx('#c99a4a')*L[...,None]*.72*(1+n[...,None]*.5); yaz('kagit',im,.10+L*.35)
def dama():
    w=gur(N,6,3); w2=gur(N,6,4); dam=lambda q,k: np.exp(-(np.abs(q)/k)**1.1); g=1.5*dam(w,.035)+.9*dam(w2,.02)+1.1*gur(N,5,5); a=1.7*dam(gur(N,6,3),.03)+1.0*dam(gur(N,6,5),.016)+.8*gur(N,5,5); im=np.zeros((N,N,3),np.float32); yy,xx=np.mgrid[0:N,0:N]; h=N//2; c=((yy//h+xx//h)%2)==0; im[c]=(hx('#e9dfc6')*(1-.13*g[...,None]))[c]; im[~c]=(hx('#123c38')*(1+.55*np.clip(a,-1,3)[...,None]))[~c]
    der=np.minimum(np.minimum(xx%h,h-xx%h),np.minimum(yy%h,h-yy%h)); d=np.exp(-(der/3.2)**2); im=im*(1-.6*d[...,None])+hx('#8a6a35')*.6*d[...,None]; yaz('dama',im,.62-.35*d)
def ahsap():
    m=cv2.resize(cv2.imread(S+'/dl/ph/wood_table_001.jpg'),(N,N)).astype(np.float32); g=cv2.cvtColor(m,cv2.COLOR_BGR2GRAY)/255; g=(g-g.mean())/g.std(); im=hx('#74432a')*(1+.24*g[...,None]); yaz('ahsap',im,.38+.04*g)
def hali():
    # koridor yolluğu: boyuna döşenir (v), en u 0..1; desen kendi çizimimiz
    im=np.full((N,N,3),hx('#6d1f2a'),np.float32); yy,xx=np.mgrid[0:N,0:N].astype(np.float32); u=xx/N; v=yy/N; k=np.abs(u-.5)*2
    bnd=lambda a,b: ((k>a)&(k<b)); im[bnd(.86,.98)]=hx('#0f4540'); 
    for a,w in [(.86,.012),(.98,.014),(.80,.006)]: im[np.abs(k-a)<w]=hx('#c89b50')
    z=np.abs(((v*8)%1)-.5)*2; zz=np.abs(k-.92)*22; im[bnd(.875,.965)&(np.abs(zz-z*.9)<.18)]=hx('#d9b46a')
    # orta: iç içe eşkenar dörtgen
    for m in range(2):
        d=(np.abs(u-.5)/.30+np.abs(((v*2+.5*m)%1)-.5)/.5*1); 
        if m==0:
            for r,c in [(1,'#c89b50'),(.72,'#0f4540'),(.70,None),(.44,'#c89b50'),(.2,'#e4c98a')]:
                if c: im[np.abs(d-r)<.028]=hx(c)
            im[d<.18]=hx('#0f4540')
    n=R.normal(0,1,(N,N)).astype(np.float32); n=cv2.GaussianBlur(n,(0,0),1.4)*2.4; s=np.sin(yy*np.pi/3)*.03; im*=1+.10*n[...,None]+s[...,None]; yaz('hali',im,0.0)
def fayans():
    im=np.full((N,N,3),hx('#dfe6d6'),np.float32); yy,xx=np.mgrid[0:N,0:N]; n=gur(N,4,4); im*=1+.07*n[...,None]; h=N//4; w=N//4; r=yy//h; x=xx+(r%2)*0; 
    ton=R.normal(0,.025,(4,4)); im*=1+ton[(yy//h)%4,(x//w)%4][...,None]; d=np.minimum(np.minimum(x%w,w-x%w),np.minimum(yy%h,h-yy%h)); e=np.exp(-(d/5.)**2); im=im*(1-e[...,None])+hx('#6f8078')*e[...,None]; yaz('fayans',im,.5-.45*e,512)
def tavan():
    # kabartma teneke tavan: 2×2 göbek
    yy,xx=np.mgrid[0:N,0:N].astype(np.float32); h=N/2; x=(xx%h)/h*2-1; y=(yy%h)/h*2-1; k=np.maximum(np.abs(x),np.abs(y)); d=np.hypot(x,y); a=np.arctan2(y,x); z=np.zeros((N,N),np.float32); z+=.5*np.exp(-((k-.93)/.03)**2)-.3*np.exp(-((k-.84)/.03)**2)+.5*np.exp(-((d-.62)/.05)**2)+.45*np.exp(-((d-.2)/.06)**2)+.3*np.cos(a*12)*np.exp(-((d-.42)/.11)**2)
    z=cv2.GaussianBlur(z,(0,0),2); gy=np.gradient(z,axis=0)*70; gx=np.gradient(z,axis=1)*70; l=1+np.clip(-gy*.8-gx*.5,-.5,.6); im=hx('#cdbb93')*l[...,None]*(1+gur(N,4,6)[...,None]*.12); yaz('tavan',im,.16,512)
def kadife():
    m=cv2.resize(cv2.imread(S+'/dl/ph/velour_velvet.jpg'),(N,N)); g=cv2.cvtColor(m,cv2.COLOR_BGR2GRAY).astype(np.float32); g=(g-g.mean())/g.std(); im=hx('#0d4a45')*(1+.16*g[...,None]); yaz('kadife',im,.02,512)
PAL=['#c8963e','#e9dfc6','#0f4d49','#1b1512','#8a1f2c','#f4efe2','#4a2e1e','#7d8a86', '#b98f56','#d8cfae','#0a2e2c','#4d5a57','#c9b27a','#203a4a','#9c5a3a','#101418']
GL=[.85,.35,.2,.3,.25,.3,.45,.7, .55,.1,.1,.5,.2,.2,.1,.05]
def palet():
    im=np.zeros((128,128,3),np.float32); g=np.zeros((128,128),np.float32)
    for i,c in enumerate(PAL): y,x=divmod(i,4); im[y*32:(y+1)*32,x*32:(x+1)*32]=hx(c); g[y*32:(y+1)*32,x*32:(x+1)*32]=GL[i]
    yaz('palet',im,g,128)
if __name__=='__main__':
    kagit(); dama(); ahsap(); hali(); fayans(); tavan(); kadife(); palet()
    l=[cv2.resize(cv2.imread(f'{S}/tex/{a}_rgb.png'),(360,360)) for a in ['kagit','dama','ahsap','hali','fayans','tavan','kadife','palet']]; cv2.imwrite(S+'/out/doku.png',np.vstack([np.hstack(l[:4]),np.hstack(l[4:])]))
