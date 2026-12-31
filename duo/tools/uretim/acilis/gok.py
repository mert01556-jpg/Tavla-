"""Gün batımı göğü: bulut biçimi Poly Haven (CC0) gökyüzünden, renkler elle. Çıktı: out/gok.exr (katman, kadrajda) ve tx/cevre.exr (ışık için eş dikdörtgen)"""
import numpy as np,cv2,sys
from ortak import W,H,F,HOR,lin
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
STOP=[(-.02,'#ff9a5c'),(.0,'#ffa663'),(.035,'#ff9176'),(.09,'#f2718f'),(.17,'#c25aa6'),(.28,'#8447a6'),(.42,'#4d3591'),(.60,'#2b2870'),(.85,'#151a4e'),(1.3,'#0b1032')]
def grad(e):
    s=np.array([a for a,_ in STOP]); c=np.array([lin(h) for _,h in STOP]); return np.stack([np.interp(e,s,c[:,i]) for i in range(3)],-1)
def govde(e,a,sun=(-.155,.052)): # e: yükseklik (tan), a: güneşten yatay uzaklık (tan)
    c=grad(e); d=np.hypot(a*.62,e-sun[1]); g=np.array(lin('#ffcf7a'))[None,None]; c=c*(1-.35*sm(.25,1.2,np.abs(a))[...,None])
    c=c+g*(np.exp(-d*d*42)*.62+np.exp(-d*7.5)*.42)[...,None]+np.array(lin('#ff7a5a'))[None,None]*(np.exp(-(e*9)**2)*np.exp(-(a*1.4)**2)*.45)[...,None]; return c
def bulut(n,x0,x1,y0,y1,w,h,flip=False):
    a=np.load(f'hdr/{n}.npy').astype('f4'); s=8192/2400; a=a[int(y0*s):int(y1*s),int(x0*s):int(x1*s)]
    if flip: a=a[:,::-1]
    a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA); r=a[...,2]/(a[...,0]+1e-6); L=np.log(a.mean(2)+1e-5); return r,L
def katman():
    x=(np.arange(W)+.5-W/2)/F; y=(HOR-np.arange(H)-.5)/F; X,Y=np.meshgrid(x,y); S=(-.150,.050); c=govde(np.maximum(Y,-.02),X-S[0],S)
    hh=int(HOR)+6; r,L=bulut('kloppenheim_06',1385,2060,95,592,W,hh)
    m=sm(.60,.93,r); near=np.exp(-(((x[None]+.15)/.16)**2+((y[:hh,None]-.05)/.2)**2)); 
    B=cv2.GaussianBlur(L,(0,0),60); det=np.clip((L-B)*1.5+.5,0,1); sky=cv2.GaussianBlur(np.where(m<.25,L,L.min()),(0,0),40)
    yy=Y[:hh]; XX=X[:hh]; sd=np.hypot((XX-S[0]),(yy-S[1])*1.2); lit=np.stack([np.interp(sd,[0,.12,.3,.6],[lin(q)[i] for q in('#fff0b0','#ffb27a','#ff8d9c','#d877b4')]) for i in range(3)],-1); dark=np.stack([np.interp(sd,[0,.15,.35,.7],[lin(q)[i] for q in('#e0705f','#a94c86','#6f3f97','#3c2f7c')]) for i in range(3)],-1)
    cc=dark+(lit-dark)*det[...,None]**1.25*1.05; al=(m*.92*sm(-.004,.035,yy)*(1-.6*near))[...,None]; c[:hh]=c[:hh]*(1-al)+cc*al
    # güneş yuvarlağı
    d=np.hypot(X-S[0],Y-S[1]); c+=np.array(lin('#fff3c4'))*(sm(.0335,.0300,d)*2.2)[...,None]; 
    rg=np.random.default_rng(4)
    for i in range(170): # ilk yıldızlar
        px,py=int(rg.uniform(4,W-5)),int(rg.uniform(0,H*.30)); k=rg.uniform(.05,1)**3*(1-py/(H*.31)); al=1-cv2.GaussianBlur(m,(0,0),3)[min(py,hh-1),px]; 
        for dx in range(-2,3):
            for dy in range(-2,3): 
                if 0<=py+dy<H: c[py+dy,px+dx]+=np.array([.85,.88,1])*k*al*1.4*np.exp(-(dx*dx+dy*dy)/(.5+k*1.2))
    return c.astype('f4')
def cevre(w=2048,h=1024):
    v=(.5-(np.arange(h)+.5)/h)*np.pi; u=((np.arange(w)+.5)/w-.5)*2*np.pi; U,V=np.meshgrid(u,v); e=np.tan(np.clip(V,-.1,1.35)); a=np.where(np.abs(U)<1.4,np.tan(np.clip(U,-1.4,1.4)),6*np.sign(U)); S=(-.150,.050); c=govde(np.maximum(e,0),np.clip(a-S[0],-3,3),S)
    r,L=bulut('evening_road_01',0,2400,0,600,w,h//2); m=sm(.62,.95,r); al=(m*.45*sm(0,.12,V[:h//2]))[...,None]; cc=np.array(lin('#e88aa8'))*.8; c[:h//2]=c[:h//2]*(1-al)+cc*al; return c.astype('f4')
import os; os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
if __name__=='__main__':
    c=katman(); np.save('out/gok.npy',c); e=cevre(); cv2.imwrite('tx/cevre.hdr',e[...,::-1])
    from ortak import ton; cv2.imwrite('out/gok.png',ton(c)[...,::-1]); cv2.imwrite('out/cevre.png',ton(e)[...,::-1])
