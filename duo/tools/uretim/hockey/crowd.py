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
def crowd(num,a,d,fi,fo,name,peak=.85,q=3):
    p=[f for f in glob.glob('/tmp/duo-uretim/hockey/dl/crowd/*/*.mp3') if f' - {num} - ' in f][0]; y,_=librosa.load(p,sr=sr,mono=True,offset=a,duration=d); n=int(fi*sr); m=int(fo*sr); y[:n]*=np.linspace(0,1,n); y[-m:]*=np.linspace(1,0,m)**1.4; save(name,y,peak,q)

crowd('03',5.6,5.6,.12,2.6,'cosku'); crowd('06',3.6,2.4,.1,1.3,'alkis',.8)
p=[f for f in glob.glob('/tmp/duo-uretim/hockey/dl/crowd/*/*.mp3') if ' - 10 - ' in f][0]; y,_=librosa.load(p,sr=sr,mono=True,offset=18,duration=12); n=int(10*sr); m=len(y)-n; w=np.sqrt(np.linspace(0,1,m)); z=y[:n].copy(); z[:m]=y[:m]*w+y[n:n+m]*w[::-1]; sf.write(T+'u.wav',z/np.max(np.abs(z))*.8,sr); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',T+'u.wav','-c:a','libvorbis','-q:a','1',O+'ugultu.ogg'],check=True)
for a,b in (('synthwavehouse_0.ogg','muzik'),('deadly_contracts-loop1.ogg','gergin')):
    subprocess.run(['ffmpeg','-y','-loglevel','error','-threads','2','-i','../dl/'+a,'-af','loudnorm=I=-17:TP=-2','-ar','44100','-c:a','libvorbis','-q:a','1.5',O+b+'.ogg'],check=True)
