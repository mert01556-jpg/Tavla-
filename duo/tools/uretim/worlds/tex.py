import cv2, numpy as np
rng=np.random.default_rng(5); N=512
def load(n,k): 
    a=cv2.imread(f'tex/{n}_{k}',0 if 'disp' not in k else -1).astype(np.float32)
    if a.ndim==3:a=a[...,0]
    a/=a.max(); return cv2.resize(a,(N,N),interpolation=cv2.INTER_AREA)
def wrap(f,a,p=32): b=np.pad(a,p,mode='wrap'); return f(b)[p:-p,p:-p]
def kuw(a,r):  # 4 çeyrekli Kuwahara: fırça izi
    def f(b):
        k=r+1; m=[];v=[]
        for sx in(0,1):
            for sy in(0,1):
                anc=(0 if sx else k-1,0 if sy else k-1); M=cv2.blur(b,(k,k),anchor=anc); V=cv2.blur(b*b,(k,k),anchor=anc)-M*M; m.append(M);v.append(V)
        m=np.stack(m);v=np.stack(v); i=v.argmin(0); return np.take_along_axis(m,i[None],0)[0]
    return wrap(f,a)
def hp(a,s): return a-wrap(lambda b:cv2.GaussianBlur(b,(0,0),s),a,100)
def norm(a,lo=2,hi=98,mean=.5,amp=.5): p,q=np.percentile(a,[lo,hi]); a=np.clip((a-p)/(q-p),0,1); a=a-a.mean(); return np.clip(mean+a*amp*2*.9,0,1)
# kaya
d=load('rock_face_03','diff_1k.jpg'); h=load('rock_face_03','disp_1k.png'); R=norm(hp(h,60)*1.6+hp(d,40)*1.0); R=kuw(kuw(R,7),4)
# çim zemini: yaprak fırçaları
g=np.full((N,N),.5,np.float32)
for i in range(5200):
    x,y=rng.integers(0,N,2); a=rng.normal(np.pi/2,.5); l=rng.uniform(10,30); w=int(rng.integers(2,5)); c=float(np.clip(.5+rng.normal(0,.2)+ (i/5200-.5)*.3,0,1)); 
    for ox in(-N,0,N):
        for oy in(-N,0,N): 
            X,Y=x+ox,y+oy
            if -40<X<N+40 and -40<Y<N+40: cv2.line(g,(int(X),int(Y)),(int(X+np.cos(a)*l),int(Y-np.sin(a)*l)),c,w,cv2.LINE_AA)
G=norm(kuw(wrap(lambda b:cv2.GaussianBlur(b,(0,0),.8),g),2),2,98,.5,.5)
# taş döşeme: düzensiz yassı taşlar (döşenebilir Voronoi, 5x5 hücre)
n=5; pts=np.array([[ (i+.5+(j%2)*.35+rng.uniform(-.26,.26))/n,(j+.5+rng.uniform(-.24,.24))/n] for j in range(n) for i in range(n)])%1
yy,xx=np.mgrid[0:N,0:N]/N; nx=wrap(lambda b:cv2.GaussianBlur(b,(0,0),12),rng.normal(0,1,(N,N)).astype(np.float32),64); nx/=nx.std(); ny=np.roll(nx.T,99,1); xx=xx+nx*.006; yy=yy+ny*.006
D=[]
for p in pts:
    dx=np.abs(xx-p[0]);dx=np.minimum(dx%1,1-dx%1); dy=np.abs(yy-p[1]);dy=np.minimum(dy%1,1-dy%1); D.append(np.sqrt(dx*dx+dy*dy))
D=np.stack(D); o=np.argsort(D,0)[:2]; d1=np.take_along_axis(D,o[:1],0)[0]; d2=np.take_along_axis(D,o[1:2],0)[0]; e=(d2-d1); idv=rng.uniform(-1,1,len(pts))[o[0]]
edge=np.clip((e-.012)/.05,0,1); edge=edge*edge*(3-2*edge)
s=load('rock_wall_10','diff_1k.jpg'); s=kuw(norm(hp(s,30)),5)
hi=np.clip((e-.02)/.018,0,1)-np.clip((e-.05)/.05,0,1)  # kenar ışığı
P=np.clip(edge*(.60+idv*.10+(s-.5)*.42+hi*.10)+ (1-edge)*(.10+ (G-.5)*.1),0,1).astype(np.float32)
out=np.dstack([G,P,R]); print([x.mean() for x in(R,P,G)])
cv2.imwrite('tex/detail.png',(out*255).astype(np.uint8)); cv2.imwrite('web/assets/games/worlds/detail.webp',(out*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
cv2.imwrite('tex/prev.png',np.hstack([(x*255).astype(np.uint8) for x in(R,P,G)]))
