# Ortak sentez araçları (Taş Sür ve XOX): tel, çan, vurma, yankı. Hepsi hesapla üretilir, kayıt kullanılmaz.
import numpy as np, soundfile as sf, subprocess, os
from scipy.signal import butter, sosfilt, fftconvolve
SR=44100; R=np.random.default_rng(11); W='/tmp/duo-uretim/ses-w/'; A='web/assets/games/'
def flt(x,t,f,o=2): return sosfilt(butter(o,f,t,fs=SR,output='sos'),x,axis=0)
T=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
def env(x,a=.002,r=.03):
    n=len(x); e=np.ones(n); k=max(1,int(a*SR)); e[:k]=np.linspace(0,1,k); k=min(n,int(r*SR)); e[-k:]*=np.linspace(1,0,k); return x*(e if x.ndim==1 else e[:,None])
def ek(a,b,t=0,g=1):
    i=int(t*SR); n=max(len(a),i+len(b)); o=np.zeros((n,)+a.shape[1:]); o[:len(a)]+=a; o[i:i+len(b)]+=b*g; return o
def modal(fs,ds,gs,d=1.0): t=T(d); return env(sum(g*np.sin(2*np.pi*f*t+R.uniform(0,.3))*np.exp(-t/dd) for f,dd,g in zip(fs,ds,gs)),.0008)
def gur(d,lo,hi,k=0): t=T(d); x=flt(R.normal(size=len(t)),'band',(lo,hi)); return x/np.abs(x).max()*np.exp(-t*k)
def ir(d=1.6,dk=2.6,lo=300,hi=6500,seed=1): r=np.random.default_rng(seed); t=T(d); x=r.normal(size=(len(t),2))*np.exp(-t*dk*2)[:,None]; x[:int(.004*SR)]*=.2; x=flt(flt(x,'low',hi),'high',lo); return x/np.sqrt((x**2).sum(0))
def rev(x,w=.25,d=1.6,**k):
    if x.ndim==1: x=np.stack([x,x],1)
    i=ir(d,**k); y=np.stack([fftconvolve(x[:,c],i[:,c]) for c in(0,1)],1); o=np.zeros_like(y); o[:len(x)]+=x; return o+y*w
def tel(f,d=1.6,sert=.5,sus=.996,yer=.18,seed=None):
    """Karplus-Strong telli çalgı: sert 0..1 mızrap parlaklığı"""
    r=np.random.default_rng(seed if seed is not None else int(R.integers(1e9))); N=int(d*SR); p=SR/f; P=int(p); fr=p-P; b=r.uniform(-1,1,P+2); b=flt(b,'low',min(18000,900+9000*sert),1); c=int(P*yer)+1; b=b-np.roll(b,c)*.8; y=np.zeros(N+P+2); y[:P+2]=b; n=P+2; B=max(1,P-1); i=n
    while i<N: # blok blok: gecikme P olduğundan P-1 örneklik vektör işi
        j=min(N,i+B); a=y[i-P-1:j-P-1]; e=y[i-P:j-P]; q=y[i-P-2:j-P-2]; s=.5*sert+.5; y[i:j]=sus*((1-fr)*(s*e+(1-s)*a)+fr*(s*a+(1-s)*q)); i=j
    y=y[:N]; return env(y/np.abs(y).max(),.0005,.05)
def pan(x,p): a=(p+1)*np.pi/4; return np.stack([x*np.cos(a),x*np.sin(a)],1)*1.2
def yaz(oyun,n,x,pk=.85,q=3,mono=True,kes=True):
    x=x-x.mean(0); 
    if mono and x.ndim==2: x=x.mean(1)
    x=x/np.abs(x).max()*pk
    if kes: e=np.abs(x) if x.ndim==1 else np.abs(x).max(1); l=np.nonzero(e>.0015)[0][-1]+1; x=x[:l]; k=min(l,int(.02*SR)); f=np.linspace(1,0,k); x[-k:]*=f if x.ndim==1 else f[:,None]
    os.makedirs(A+oyun,exist_ok=True); w=W+oyun+'-'+n+'.wav'; sf.write(w,x,SR); o=A+oyun+'/'+n+'.ogg'; subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-c:a','libvorbis','-q:a',str(q),o],check=True); print(oyun,n,round(len(x)/SR,2),'sn',os.path.getsize(o)//1024,'KB',flush=True)
def dongu(L):
    """Döngü tuvali: sonu aşan kuyruklar başa sarılır"""
    N=int(L*SR); M=np.zeros((N,2))
    def koy(x,t,g=1,p=0):
        if x.ndim==1: x=pan(x,p)
        i=int(t*SR)%N; x=x*g
        while len(x): k=min(len(x),N-i); M[i:i+k]+=x[:k]; x=x[k:]; i=0
    return M,koy
def sarrev(M,w=.2,d=1.8,**k): i=ir(d,**k); N=len(M); X=np.concatenate([M,M]); y=np.stack([fftconvolve(X[:,c],i[:,c])[N:2*N] for c in(0,1)],1); return M+y*w
