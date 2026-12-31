# Gök kuşağı dokusu (yatayda dikişsiz 2048×256): R bulut örtüsü, G bulut ışığı, B uzak adaların silueti. Kullanım: python bulut.py <klasör>
import numpy as np, cv2, sys
from PIL import Image
W,H=2048,256; r=np.random.default_rng(21); X,Y=np.meshgrid(np.arange(W),np.arange(H)); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def dalli(a,x,y,rr,ry=None):
    ry=ry or rr; dx=np.abs(X-x); dx=np.minimum(dx,W-dx); return np.maximum(a,1-np.sqrt((dx/rr)**2+((Y-y)/ry)**2))
def gur(w,h,s,seed):
    g=np.random.default_rng(seed); nx,ny=W//w,max(2,H//h+2); m=g.normal(size=(ny,nx)).astype(np.float32); m=np.concatenate([m[:,-2:],m,m[:,:3]],1); return cv2.remap(m,(X/w+2).astype(np.float32),(Y/h).astype(np.float32),cv2.INTER_CUBIC)*s
al=np.zeros((H,W)); isi=np.zeros((H,W)); 
for k in range(17):          # küme bulutlar: altı düz, üstü kabarık
    cx=(k+.5+r.uniform(-.3,.3))*W/17; tb=r.uniform(120,196); s=r.uniform(.55,1.25)*(.7+.5*(196-tb)/76); f=np.full((H,W),-1.)
    for i in range(int(9+7*s)): u=r.uniform(-1,1); f=dalli(f,(cx+u*105*s)%W,tb-r.uniform(4,34)*s*(1.15-u*u),r.uniform(15,34)*s*(1.2-.6*abs(u)))
    f+=gur(16,16,.09,k*3+1)+gur(8,8,.045,k*3+2); f=np.where(Y>tb,f-(Y-tb)*.055/s,f); a=ss(-.02,.16,f); l=np.clip(.55+(tb-Y)/(62*s)*.55+np.clip(f,0,1)*.25+gur(24,20,.05,k+90),0,1); isi=isi*(1-a)+l*a; al=np.maximum(al,a*r.uniform(.8,1))
f=gur(170,16,.6,300)+gur(60,9,.35,301)+gur(24,6,.15,302); a=ss(.5,1.5,f)*.42*ss(140,70,Y)*ss(0,30,Y); isi=np.where(a>al,.85,isi); al=np.maximum(al,a)
ad=np.zeros((H,W))
for cx,w,h,p in((180,150,34,1.5),(330,80,17,1.2),(760,210,46,1.3),(905,90,22,1.6),(1290,120,26,1.4),(1610,190,38,1.7),(1500,70,15,1.2),(1900,70,18,1.3)):
    dx=X-cx; t=1-np.abs(dx/w)**p; y=h*np.clip(t,0,1)**.8*(1+gur(26,400,.12,cx)+gur(10,400,.05,cx+1)); ad=np.maximum(ad,ss(-1.2,1.2,y-(H-6-Y))*(t>0))
ad[-6:]=np.maximum(ad[-6:],0)
im=np.stack([al,isi,ad],-1); Image.fromarray((im.clip(0,1)*255).astype(np.uint8)).save(sys.argv[1]+'/gok.webp',quality=86,method=6); Image.fromarray((im.clip(0,1)*255).astype(np.uint8)).save(sys.argv[1]+'/gok.png')
