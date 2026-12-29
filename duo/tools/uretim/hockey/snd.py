import numpy as np, soundfile as sf, os, subprocess, glob, librosa
O='web/assets/games/hockey/'; T='/tmp/duo-uretim/hockey/out/snd/'; os.makedirs(T,exist_ok=True); sr=44100; rs=np.random.RandomState(3)
def t(d): return np.arange(int(d*sr))/sr
def modes(d,ms): x=t(d); return sum(a*np.exp(-x/tau)*np.sin(2*np.pi*f*x+p) for f,a,tau,p in ms)
def lp(x,fc):
    from scipy.signal import butter,sosfilt; return sosfilt(butter(4,fc,fs=sr,output='sos'),x)
def bp(x,a,b):
    from scipy.signal import butter,sosfilt; return sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x)
def noise(d): return rs.randn(int(d*sr))
def room(x,d=.22,g=.16):
    n=noise(d)*np.exp(-t(d)/(d/5)); n=bp(n,300,7000); from scipy.signal import fftconvolve; y=fftconvolve(x,n); y=np.pad(y,(0,2))[:len(x)+int(d*sr)]; z=np.zeros(len(y)); z[:len(x)]=x; return z+g*y/np.max(np.abs(y))*np.max(np.abs(x))
def save(n,x,peak=.9,q=4):
    x=x/np.max(np.abs(x))*peak; f=int(.006*sr); x[-f:]*=np.linspace(1,0,f); sf.write(T+n+'.wav',x.astype('float32'),sr); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',T+n+'.wav','-c:a','libvorbis','-q:a',str(q),O+n+'.ogg'],check=True)
# raket–disk: sert plastik "tok"
x=modes(.16,[(1180,1,.012,0),(2350,.7,.008,1),(3420,.45,.006,2),(640,.9,.018,.4),(5200,.25,.003,0),(310,.55,.022,0)]); c=bp(noise(.16),1500,9000)*np.exp(-t(.16)/.0022); save('tok',room(x+c*.8,.14,.10))
# sert smaç: tok + alçak darbe
x=modes(.34,[(150,1.5,.05,0),(88,1.3,.09,0),(980,.8,.014,0),(2100,.6,.009,1),(3300,.4,.006,2)]); x[:]+=bp(noise(.34),900,8000)*np.exp(-t(.34)/.004)*1.1; save('smac',room(np.tanh(x*1.6),.3,.18))
# bant: daha dolgun ahşap/alüminyum "tak"
x=modes(.2,[(720,1,.02,0),(1510,.6,.013,1),(410,.8,.028,.3),(2650,.3,.007,0),(4300,.16,.004,0)]); x+=bp(noise(.2),700,5200)*np.exp(-t(.2)/.003)*.6; save('bant',room(x,.18,.13))
# direk: metal tınısı
x=modes(1.1,[(1320,1,.28,0),(2790,.7,.2,1),(3610,.5,.16,.4),(5230,.35,.1,0),(660,.35,.12,0),(7400,.18,.05,0)]); x+=bp(noise(1.1),2000,9000)*np.exp(-t(1.1)/.002)*1.2; save('direk',room(x,.4,.12))
# buz duvarı çatlaması / kırılması
def ice(d,n,sp):
    y=np.zeros(int(d*sr))
    for i in range(n): a=int(rs.uniform(0,sp)**1.0*sr); f=rs.uniform(2200,7600); L=int(.12*sr); g=np.exp(-np.arange(L)/sr/rs.uniform(.008,.04))*np.sin(2*np.pi*f*np.arange(L)/sr)*rs.uniform(.2,1); e=min(len(y),a+L); y[a:e]+=g[:e-a]
    return y+bp(noise(d),1800,9000)*np.exp(-t(d)/.018)*1.6
save('catlak',room(ice(.45,14,.1),.3,.2)); save('kirik',room(ice(1.0,60,.5)+modes(1.0,[(120,2,.08,0)]),.5,.3))
# kale kornası: üç sesli, salon yankılı
d=1.5; X=t(d); y=0
for f in (233.1,293.7,349.2):
    for k,dt in enumerate((-.35,0,.35)): 
        ph=2*np.pi*(f*(1+dt/100))*X; y=y+sum(np.sin(ph*h)/h**.9 for h in range(1,14))*.3
env=np.minimum(1,X/.03)*np.where(X>1.05,np.exp(-(X-1.05)/.09),1); save('korna',room(lp(np.tanh(y*.7),4200)*env,.9,.35),.8)
# güç kapma: yükselen parlak arpej
d=.75; X=t(d); y=np.zeros(len(X))
for i,f in enumerate((587,880,1175,1760,2349)):
    a=int(i*.055*sr); L=len(X)-a; u=np.arange(L)/sr; y[a:]+=np.exp(-u/.16)*(np.sin(2*np.pi*f*u)+.35*np.sin(4*np.pi*f*u)+.15*np.sin(6*np.pi*f*u))
save('guc',room(y,.4,.22),.8)
# disk servis: hava yastığı "vuuup"
d=.7; X=t(d); f=np.interp(X,[0,.35,.7],[90,420,330]); y=np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-((X-.32)/.2)**2)+bp(noise(d),500,4000)*np.exp(-((X-.3)/.14)**2)*.35; save('servis',room(y,.3,.2),.7)
# kayma: buz üstünde akış (döngü, düzeye göre açılır)
d=2.4; yy=noise(d+.5); y=bp(yy,380,2600)+.4*bp(yy,2600,6500); n=int(d*sr); m=int(.4*sr); w=np.sqrt(np.linspace(0,1,m)); z=y[:n].copy(); z[:m]=y[:m]*w+y[n:n+m]*w[::-1]; save_len=n; z=z/np.max(np.abs(z))*.5; sf.write(T+'kay.wav',z.astype('float32'),sr); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',T+'kay.wav','-c:a','libvorbis','-q:a','2',O+'kay.ogg'],check=True)
# kalabalık "ooo": 60 gırtlak, o ünlüsü, düşen perde
d=1.7; X=t(d); y=np.zeros(len(X))
for i in range(64):
    f0=rs.choice([rs.uniform(105,170),rs.uniform(190,290)]); st=rs.uniform(0,.16); u=np.clip(X-st,0,None); f=f0*np.interp(u,[0,.18,.7,1.6],[.86,1.1,1.0,.78])*(1+.012*np.sin(2*np.pi*rs.uniform(4,6)*X+rs.uniform(0,6))); ph=2*np.pi*np.cumsum(f)/sr
    v=sum(np.sin(ph*h+h)*(np.exp(-((f0*h-450)/170)**2)+.7*np.exp(-((f0*h-800)/170)**2)+.12*np.exp(-((f0*h-2500)/500)**2)+.02) for h in range(1,16) if f0*h<5000); y+=v*np.interp(u,[0,.12,.6,1.4],[0,1,.75,0])*rs.uniform(.4,1)
y=y/np.max(np.abs(y)); y+=bp(noise(d),400,2400)*np.interp(X,[0,.2,.7,1.6],[0,.10,.05,0]); save('ooo',room(y,.8,.5),.8,3)
# gerçek kalabalık: Gregor Quendel (CC-BY 4.0)
def crowd(num,a,d,fi,fo,name,peak=.85,q=3):
    p=[f for f in glob.glob('/tmp/duo-uretim/hockey/dl/crowd/*/*.mp3') if f' - {num} - ' in f][0]; y,_=librosa.load(p,sr=sr,mono=True,offset=a,duration=d); n=int(fi*sr); m=int(fo*sr); y[:n]*=np.linspace(0,1,n); y[-m:]*=np.linspace(1,0,m)**1.4; save(name,y,peak,q)
import sys
for num in ('03','04','05','06','07','08','10'):
    p=[f for f in glob.glob('/tmp/duo-uretim/hockey/dl/crowd/*/*.mp3') if f' - {num} - ' in f][0]; y,_=librosa.load(p,sr=11025,mono=True); r=librosa.feature.rms(y=y,frame_length=11025,hop_length=11025)[0]; print(num,len(y)/11025,' '.join('%d'%(v*1000) for v in r[:60]))
