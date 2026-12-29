import numpy as np, soundfile as sf
from scipy.signal import butter, lfilter
R=44100; O='web/assets/games/secrets/'; g=np.random.default_rng(5)
def bp(x,a,b): B,A=butter(2,[a/(R/2),b/(R/2)],'band'); return lfilter(B,A,x)
def lp(x,a): B,A=butter(2,a/(R/2)); return lfilter(B,A,x)
def T(d): return np.arange(int(R*d))/R
def norm(x,p=.8): return x/np.abs(x).max()*p
def save(n,x): 
    f=int(.004*R); x[:f]*=np.linspace(0,1,f); x[-f*4:]*=np.linspace(1,0,f*4); sf.write(O+n+'.ogg',x.astype(np.float32),R,format='OGG',subtype='VORBIS')
# balmumu mühür: yumuşak vuruş + ezilme
t=T(.5); x=np.sin(2*np.pi*(95-40*t)*t)*np.exp(-t*22)*1.2+lp(g.normal(0,1,t.size),900)*np.exp(-t*30)*2+bp(g.normal(0,1,t.size),300,1600)*np.exp(-((t-.09)/.05)**2)*.5; save('stamp',norm(x))
# mühür çatlaması
t=T(.7); x=np.zeros(t.size)
for i in range(16): s=int(R*(.02+.28*g.random()**1.6)); n=int(R*.02); x[s:s+n]+=bp(g.normal(0,1,n),1200,7000)*np.exp(-np.arange(n)/R*260)*g.uniform(.3,1)
x+=np.sin(2*np.pi*140*t)*np.exp(-t*30)*.5+bp(g.normal(0,1,t.size),2500,9000)*np.exp(-t*9)*.10; save('crack',norm(x,.7))
# dolma kalem çizmesi
t=T(.62); e=np.abs(np.sin(2*np.pi*5.2*t+.4))**1.4*(.6+.4*np.sin(2*np.pi*1.7*t)); x=bp(g.normal(0,1,t.size),2600,8200)*e*np.minimum(1,(.62-t)/.1); save('pen',norm(x,.35))
# kart kayması
t=T(.26); x=bp(g.normal(0,1,t.size),900,6500)*np.sin(np.pi*np.clip(t/.26,0,1))**2*(1-t*2); x+=np.concatenate([np.zeros(int(R*.19)),lp(g.normal(0,1,t.size-int(R*.19)),1500)*np.exp(-T(.08)[:t.size-int(R*.19)]*70)*3]); save('card',norm(x,.6))
