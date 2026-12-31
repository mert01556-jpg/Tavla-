# El boyaması görünümlü, döşenebilir gri ayrıntı dokuları (0,5 = nötr; gölgelendirici köşe rengini 2x ile çarpar). Hepsi kodla boyanır.
# Çıktı: ayrinti.webp 4x4 karo (512 px). Sıra: LAY
import numpy as np, cv2, sys, math
N=1024; OUT=512
LAY=['duz','tahta','ahsap','kabuk','kaya','siva','kumas','toprak','cim','tasduvar','kiremit','saman','padavra','kaldirim','kum','yosun']
rg=lambda s: np.random.default_rng(s)
def pgur(o,f,seed,pers=.5,ar=(1,1)):
    """döşenebilir gürültü; f: ilk frekans"""
    g=rg(seed); r=np.zeros((N,N),np.float32); a=1;t=0
    for i in range(o):
        n=[max(1,int(f*ar[1]*2**i)),max(1,int(f*ar[0]*2**i))]
        if max(n)>N//2: break
        m=g.normal(size=n).astype(np.float32); m=np.pad(m,3,mode='wrap'); u=(np.arange(N)+.5)/N; X,Y=np.meshgrid(u*n[1]+2.5,u*n[0]+2.5); r+=a*cv2.remap(m,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_CUBIC); t+=a; a*=pers
    return r/t
def pbl(a,s): k=int(s*3)+2; return cv2.GaussianBlur(np.pad(a.astype(np.float32),k,mode='wrap'),(0,0),s)[k:-k,k:-k]
def isik(h,k=1.,dx=-.5,dy=-.8,ince=1.2):
    """yükseklikten sol üstten gelen yumuşak ışık + çukur koyuluğu"""
    h=pbl(h,ince); gx=np.roll(h,-1,1)-np.roll(h,1,1); gy=np.roll(h,-1,0)-np.roll(h,1,0); e=-(gx*-dx+gy*-dy)*-1; return np.tanh((gx*dx+gy*dy)*-k*9)*.16
def oyuk(h,s,k): return np.clip((h-pbl(h,s))*k,-.35,.2)
def vuruslar(n,boy,en,aci,sac,seed,ton=.12,egim=.15,g0=None):
    """fırça vuruşları: ince uzun izler, sarmalı"""
    g=rg(seed); im=np.zeros((N,N),np.float32) if g0 is None else g0
    for i in range(n):
        x,y=g.random(2)*N; a=aci+g.normal()*sac; l=boy*(.5+g.random()); w=en*(.5+g.random()); b=a+g.normal()*egim; p=np.array([[x,y],[x+math.cos(a)*l*.5,y+math.sin(a)*l*.5],[x+math.cos(a)*l*.5+math.cos(b)*l*.5,y+math.sin(a)*l*.5+math.sin(b)*l*.5]]); c=float(g.normal()*ton)
        for ox in(-N,0,N):
            for oy in(-N,0,N):
                q=p+[ox,oy]
                if q[:,0].max()<-9 or q[:,1].max()<-9 or q[:,0].min()>N+9 or q[:,1].min()>N+9: continue
                m=cv2.polylines(im,[np.round(q*8).astype(np.int32)],False,c,max(1,int(round(w))),cv2.LINE_AA,3)
    return im
def yumusak_kutu(cells,yaricap,pay):
    """cells: (x,y,w,h) 0..1; dönen: yükseklik (0 derz, 1 tepe), kimlik"""
    H=np.zeros((N,N),np.float32); I=np.zeros((N,N),np.int32); Y,X=np.mgrid[0:N,0:N].astype(np.float32); X=(X+.5)/N; Y=(Y+.5)/N; wx=pgur(3,6,91)*.006; wy=pgur(3,6,92)*.006
    for i,(x,y,w,h) in enumerate(cells):
        for ox in(-1,0,1):
            for oy in(-1,0,1):
                cx,cy=x+w/2+ox,y+h/2+oy
                if cx+w<0 or cx-w>1 or cy+h<0 or cy-h>1: continue
                x0,x1,y0,y1=[int(np.clip(q*N,0,N)) for q in(cx-w*.55-.01,cx+w*.55+.01,cy-h*.55-.01,cy+h*.55+.01)]
                if x1<=x0 or y1<=y0: continue
                S=(slice(y0,y1),slice(x0,x1)); qx=np.abs(X[S]+wx[S]-cx)-(w/2-pay-yaricap); qy=np.abs(Y[S]+wy[S]-cy)-(h/2-pay-yaricap); d=yaricap-np.hypot(np.maximum(qx,0),np.maximum(qy,0))-np.maximum(np.minimum(np.maximum(qx,qy),0),-1)*0; d=np.where(np.maximum(qx,qy)<0,yaricap-np.maximum(np.maximum(qx,qy),-yaricap*2),d); v=np.clip(d/(yaricap*1.1),0,1.); v=v*v*(3-2*v); b=H[S]; m=v>b; b[m]=v[m]; H[S]=b; k=I[S]; k[m]=i+1; I[S]=k
    return H,I
def ton(I,seed,s=.08): t=rg(seed).normal(size=I.max()+2).astype(np.float32)*s; t[0]=0; return t[I]
T={}
# düz boya
T['duz']=.5+pgur(4,4,1)*.035+pbl(vuruslar(1200,110,14,.5,.9,2,.05),4)
# tahta: 6 yatay kalas (v boyunca uzanır → u boyunca dizilir). uv: u enine, v boyuna
def damar(seed,sac=.03,guc=1.):
    a=pgur(5,3,seed,.62,(7,.55))*.085*guc; return a+vuruslar(1500,150,2.2,math.pi/2,sac,seed+1,.075*guc,.03)
c=[(i/6,rg(i+5).random(),1/6,1.) for i in range(6)]; H,I=yumusak_kutu(c,.012,.0035); Y=np.mgrid[0:N,0:N][0]/N; ek=np.zeros((N,N),np.float32)
for i in range(6): y=rg(i+5).random(); ek+=np.where((I==i+1),np.exp(-((((Y-y+.5)%1-.5)*N/3.2)**2)),0)
T['tahta']=.52+ton(I,3,.055)+damar(4)+isik(H,1.6)-(1-H)*.32-ek*.22
# budaklar
g=rg(17)
for i in range(7):
    x,y=g.random(2); Yy,Xx=np.mgrid[0:N,0:N]/N; d=np.hypot(((Xx-x+.5)%1-.5)*2.1,((Yy-y+.5)%1-.5))*N; T['tahta']-=.16*np.exp(-(d/11)**2)+.05*np.sin(d*.55)*np.exp(-(d/46)**2)
T['ahsap']=.52+damar(9,.03,1.15)+pgur(3,2,10)*.03
# kabuk: boyuna derin yarıklar
h=np.abs(pgur(4,5,20,.55,(3.4,.7))); h=np.clip(h*3.2,0,1); T['kabuk']=.36+h*.2+isik(h,1.3)+vuruslar(1100,70,4,math.pi/2,.16,21,.05)+pgur(3,4,22)*.05
# kaya: yontulmuş düzlemler, çatlaklar
V=rg(30).random((46,2)); Yy,Xx=np.mgrid[0:N,0:N]/N; wx=pgur(4,3,31)*.055; wy=pgur(4,3,32)*.055; D=[]
for v in V: D.append(np.hypot((Xx+wx-v[0]+.5)%1-.5,((Yy+wy-v[1]+.5)%1-.5)*.8))
D=np.array(D); o=np.argsort(D,0)[:2]; d1=np.take_along_axis(D,o[:1],0)[0]; d2=np.take_along_axis(D,o[1:2],0)[0]; I=o[0]+1; a=rg(33).random(48)*6.28; eg=((Xx-V[I-1,0]+.5)%1-.5)*np.cos(a[I])+((Yy-V[I-1,1]+.5)%1-.5)*np.sin(a[I]); T['kaya']=.5+ton(I,34,.05)+eg*.75-.2*np.exp(-((d2-d1)*N/5)**2)+.1*np.exp(-((d2-d1-.012)*N/5)**2)+pgur(5,6,35,.6)*.055+pbl(vuruslar(700,80,12,.7,.7,36,.05),3.5)
T['siva']=.52+pgur(5,3,40,.6)*.05+pbl(vuruslar(1500,90,14,.4,1.2,41,.05),4)+isik(pgur(4,14,42)*.5,.5)*.5
Y,X=np.mgrid[0:N,0:N]/N*2*math.pi; wv=np.maximum(np.sin(X*28)*np.sign(np.sin(Y*28)),0)+np.maximum(np.sin(Y*28)*-np.sign(np.sin(X*28)),0); T['kumas']=.46+wv*.075+pgur(3,5,50)*.03
# toprak: çakıllı, ayak izli
g=rg(60); tp=.5+pgur(5,4,61,.6)*.075+pbl(vuruslar(1200,40,12,0,2,62,.08),3)
def cakil(im,n,r0,r1,seed,k=1.):
    g=rg(seed)
    for i in range(n):
        x,y=g.random(2)*N; r=r0+(r1-r0)*g.random()**2.2; e=.6+.4*g.random(); a=g.random()*180; c=g.normal()*.07
        for ox in(-N,0,N):
            for oy in(-N,0,N):
                q=(x+ox,y+oy)
                if min(q)<-r*2 or max(q)>N+r*2: continue
                ax=(int(r*16),int(r*e*16)); f=lambda dx,dy:(int((q[0]+dx)*16),int((q[1]+dy)*16)); s=4
                cv2.ellipse(im,f(r*.22,r*.3),ax,a,0,360,.34*k+.5*(1-k),-1,cv2.LINE_AA,s); cv2.ellipse(im,f(0,0),ax,a,0,360,.56+c,-1,cv2.LINE_AA,s); cv2.ellipse(im,f(-r*.2,-r*.24),(int(ax[0]*.55),int(ax[1]*.5)),a,0,360,.66+c,-1,cv2.LINE_AA,s)
    return im
T['toprak']=cakil(tp.astype(np.float32),260,3,13,63,.8)
# çim: üstten görünen fırça tutamları (koyu zemin, açık uçlar)
g=rg(70); im=np.full((N,N),.36,np.float32)+pgur(4,5,71)*.09
for k in range(5):
    for i in range(1700):
        x,y=g.random(2)*N; a=-math.pi/2+g.normal()*.65; l=14+g.random()*26; c=.32+.085*k+g.normal()*.045; w=1+int(g.random()*3.2); q=np.array([[x,y],[x+math.cos(a)*l*.55,y+math.sin(a)*l*.55],[x+math.cos(a+g.normal()*.35)*l,y+math.sin(a)*l]])
        for ox in(-N,0,N):
            for oy in(-N,0,N):
                p=q+[ox,oy]
                if p.max()<-9 or p.min()>N+9: continue
                cv2.polylines(im,[np.round(p*8).astype(np.int32)],False,float(c),w,cv2.LINE_AA,3)
T['cim']=im
# taş duvar
def orgu(rows,seed,mn,mx):
    g=rg(seed); c=[]; y=0; hs=g.uniform(.8,1.25,rows); hs/=hs.sum()
    for h in hs:
        ws=[]
        while sum(ws)<1: ws.append(g.uniform(mn,mx))
        ws=np.array(ws)/sum(ws); x=g.random()
        for w in ws: c.append((x%1,y,w,h)); x+=w
        y+=h
    return c
H,I=yumusak_kutu(orgu(7,80,.13,.3),.02,.004); T['tasduvar']=.3+H*.19+ton(I,81,.07)+isik(H,1.3)+pgur(5,6,82,.6)*.05*H+pbl(vuruslar(700,50,10,.3,1,83,.05),3)
# alaturka kiremit: u enine 6 oluk, v eğim boyunca 5 sıra
u=(np.arange(N)+.5)/N; X,Y=np.meshgrid(u,u); s=Y*5; r=np.floor(s); f=s-r; o=X*6+.5*(r%2)*0; k=o-np.floor(o); hh=np.sqrt(np.clip(1-((k-.5)*2.1)**2,0,1)); I=(np.floor(o)*5+r).astype(int)+1; w=pgur(3,8,87)*.03; edge=np.exp(-((f-.03+w)*N/5/9)**2); T['kiremit']=.27+hh*.27+(k-.5)*-.16+ton(I,88,.05)+f*.10-edge*.30+pgur(4,8,89)*.045
# saman dam: eğim boyunca kat kat sap
im=np.zeros((N,N),np.float32); s=Y*4+pgur(3,5,95)*.12; f=s-np.floor(s); im=vuruslar(5200,80,2.4,math.pi/2,.13,96,.11,.06); T['saman']=.46+im+f*.12-np.exp(-((f)*7)**2)*.2+pgur(3,4,97)*.05
# ahşap padavra: kaydırmalı sıralar
c=[]; g=rg(100); rows=7
for r in range(rows):
    ws=g.uniform(.7,1.3,8); ws/=ws.sum(); x=g.random()
    for w in ws: c.append((x%1,r/rows+g.normal()*.006,w,1/rows)); x+=w
H,I=yumusak_kutu(c,.008,.0025); s=Y*rows; f=(s-np.floor(s)); T['padavra']=.42+ton(I,101,.075)+damar(102,.05,.8)+f*.16-np.exp(-(f*6)**2)*.17-(1-H)*.24+isik(H,.8)
# kaldırım: yassı yuvarlak taşlar (Voronoi)
gr=7; g=rg(110); P=[]
for i in range(gr):
    for j in range(gr): P.append(((j+.5+(.5 if i%2 else 0)+g.uniform(-.27,.27))/gr,(i+.5+g.uniform(-.27,.27))/gr))
P=np.array(P)%1; wx=pgur(3,5,111)*.012; wy=pgur(3,5,112)*.012; D=np.array([np.hypot((X+wx-p[0]+.5)%1-.5,(Y+wy-p[1]+.5)%1-.5) for p in P]); o=np.argsort(D,0)[:2]; d1=np.take_along_axis(D,o[:1],0)[0]; d2=np.take_along_axis(D,o[1:2],0)[0]; I=o[0]+1; h=np.clip((d2-d1-.006)/.03,0,1); h=h*h*(3-2*h); T['kaldirim']=.29+h*.22+ton(I,113,.05)+isik(h,1.4)+pgur(5,5,114,.6)*.045*h+pbl(vuruslar(700,50,10,.4,1.2,115,.05),3)
T['kum']=.5+np.sin((Y*22+pgur(3,3,120)*1.1)*2*math.pi)*.022+pgur(5,5,121,.7)*.045+rg(122).normal(size=(N,N))*.018
g=rg(130); im=np.full((N,N),.34,np.float32)+pgur(4,6,131)*.08
for i in range(5200):
    x,y=g.random(2)*N; r=5+g.random()*9; c=.36+.26*(i/5200)+g.normal()*.05; a=g.random()*180
    for ox in(-N,0,N):
        for oy in(-N,0,N): cv2.ellipse(im,(int((x+ox)*16),int((y+oy)*16)),(int(r*16),int(r*.55*16)),a,0,360,float(c),-1,cv2.LINE_AA,4)
T['yosun']=im
S=np.zeros((OUT*4,OUT*4),np.uint8)
for i,k in enumerate(LAY):
    a=cv2.resize(np.clip(T[k],0,1).astype(np.float32),(OUT,OUT),interpolation=cv2.INTER_AREA); m=a.mean(); a=np.clip(.5+(a-m)*1.05,0.02,.98); S[i//4*OUT:(i//4+1)*OUT,i%4*OUT:(i%4+1)*OUT]=np.round(a*255)
from PIL import Image
out=sys.argv[1]; Image.fromarray(S).save(out+'/ayrinti.png'); Image.fromarray(S).convert('RGB').save(out+'/ayrinti.webp',quality=72,method=6)
