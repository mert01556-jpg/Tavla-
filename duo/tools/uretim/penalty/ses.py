import numpy as np, soundfile as sf, subprocess, glob, librosa
from scipy.signal import butter,sosfilt,fftconvolve
O='web/assets/games/penalty/'; T='/tmp/duo-uretim/penalty/snd/'; sr=44100; rs=np.random.RandomState(8)
t=lambda d: np.arange(int(d*sr))/sr
bp=lambda x,a,b,n=2: sosfilt(butter(n,[a,b],'band',fs=sr,output='sos'),x)
lp=lambda x,f,n=4: sosfilt(butter(n,f,fs=sr,output='sos'),x)
hp=lambda x,f,n=2: sosfilt(butter(n,f,'high',fs=sr,output='sos'),x)
noise=lambda d: rs.randn(int(d*sr))
def modes(d,ms): x=t(d); return sum(a*np.exp(-x/tau)*np.sin(2*np.pi*f*x+p) for f,a,tau,p in ms)
def room(x,d=.5,g=.16,lo=250,hi=5200):
    n=bp(noise(d)*np.exp(-t(d)/(d/5)),lo,hi); y=fftconvolve(x,n); z=np.zeros(len(y)); z[:len(x)]=x; return z+g*y/np.abs(y).max()*np.abs(x).max()
def save(n,x,peak=.9,q=4,fade=.01):
    x=x/np.abs(x).max()*peak; f=int(fade*sr); x[-f:]*=np.linspace(1,0,f); sf.write(T+n+'.wav',x.astype('float32'),sr); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',T+n+'.wav','-c:a','libvorbis','-q:a',str(q),O+n+'.ogg'],check=True)
# hakem düdüğü: iki yakın ton + bilye titreşimi + nefes
def whistle(d):
    X=t(d); tr=.5+.5*np.sign(np.sin(2*np.pi*31*X))*np.minimum(1,np.abs(np.sin(2*np.pi*31*X))*2.4); f=2860+90*np.sin(2*np.pi*31*X); ph=2*np.pi*np.cumsum(f)/sr
    y=(np.sin(ph)+.55*np.sin(ph*1.052+1)+.18*np.sin(2*ph))*(.45+.55*tr)+bp(noise(d),2300,7000)*.22; e=np.minimum(1,X/.018)*np.where(X>d-.05,np.exp(-(X-d+.05)/.014),1); return y*e
save('duduk',room(whistle(.34),.6,.22),.6,4); g=np.zeros(int(.09*sr)); save('duduk3',room(np.concatenate([whistle(.22),g,whistle(.22),g,whistle(.75)]),.8,.25),.6,4)
# vuruş: deri top, ayak üstü
def kick(g):
    d=.34; X=t(d); f=np.interp(X,[0,.03,.12,.34],[230,120,72,55]); y=np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-X/.055)*1.5+bp(noise(d),300,2600)*np.exp(-X/.011)*1.2*g+bp(noise(d),2500,9000)*np.exp(-X/.004)*.8*g+modes(d,[(410,.35,.02,0),(640,.2,.014,1)]); return np.tanh(y*1.5)
save('vurus',room(kick(1),.4,.12)); save('vurus2',room(kick(.45),.4,.10),.7)
# direk: alüminyum boru, uzun tınlama
x=modes(1.6,[(438,1,.42,0),(1182,.8,.30,1),(2240,.55,.2,.4),(3480,.3,.12,0),(212,.6,.16,0),(4900,.16,.06,0)]); x+=bp(noise(1.6),1200,8000)*np.exp(-t(1.6)/.003)*1.5; save('direk',room(x,.7,.18))
# ağ: naylon hışırtısı, iki dalga
d=.75; X=t(d); y=bp(noise(d),1600,8200)*(np.exp(-((X-.05)/.035)**2)*1.0+np.exp(-((X-.19)/.09)**2)*.55+np.exp(-((X-.42)/.13)**2)*.2)*(1+.5*np.sin(2*np.pi*57*X)); y+=bp(noise(d),240,900)*np.exp(-((X-.06)/.04)**2)*.6; save('ag',room(y,.4,.12),.75)
# eldiven: tok lateks şaplağı
d=.24; X=t(d); y=bp(noise(d),500,3400)*np.exp(-X/.014)*1.5+modes(d,[(165,1.2,.035,0),(290,.6,.02,1)])+bp(noise(d),3000,9000)*np.exp(-X/.004)*.6; save('eldiven',room(np.tanh(y*1.4),.4,.14))
d=.3; X=t(d); y=bp(noise(d),350,2000)*np.exp(-X/.022)*1.2+modes(d,[(140,1.2,.05,0),(225,.5,.03,1)]); y[int(.05*sr):]+=.5*(bp(noise(d),400,1800)*np.exp(-X/.02))[:len(y)-int(.05*sr)]; save('kucak',room(np.tanh(y*1.3),.4,.12),.8)
# top sekmesi, çim
d=.2; X=t(d); y=np.sin(2*np.pi*np.cumsum(np.interp(X,[0,.05,.2],[170,95,80]))/sr)*np.exp(-X/.032)+bp(noise(d),400,3000)*np.exp(-X/.012)*.4; save('seke',room(y,.25,.08),.6)
# dalış: yere düşme + çim hışırtısı
d=.5; X=t(d); y=bp(noise(d),700,5000)*np.interp(X,[0,.03,.12,.5],[0,1,.35,0])*.5+modes(d,[(82,1.6,.07,0),(130,.8,.04,1)]); save('dus',room(y,.3,.08),.7)
# uçuş rüzgârı
d=.7; X=t(d); y=bp(noise(d),500,2600)*np.exp(-((X-.3)/.15)**2)+.4*bp(noise(d),2600,6500)*np.exp(-((X-.34)/.1)**2); save('ruzgar',y,.6)
# füze ateşi
d=.9; X=t(d); y=lp(noise(d),900)*np.exp(-X/.25)*2+bp(noise(d),900,6000)*np.exp(-X/.3)*(.5+.5*np.abs(np.sin(2*np.pi*23*X)))+np.sin(2*np.pi*np.cumsum(np.interp(X,[0,.4,.9],[70,190,120]))/sr)*np.exp(-X/.3)*.8; save('fuze',room(np.tanh(y),.5,.15),.8)
# güç seçimi
d=.7; y=np.zeros(int(d*sr))
for i,f in enumerate((392,587,784,1175)): a=int(i*.05*sr); u=np.arange(len(y)-a)/sr; y[a:]+=np.exp(-u/.17)*(np.sin(2*np.pi*f*u)+.35*np.sin(4*np.pi*f*u)+.12*np.sin(6*np.pi*f*u))
save('guc',room(y,.5,.22),.7)
# tribün ıslığı: 40 kişi parmakla ıslık çalıyor
d=2.4; X=t(d); y=np.zeros(len(X))
for i in range(42):
    f0=rs.uniform(1900,3400); a=rs.uniform(0,.9); L=rs.uniform(.35,1.1); u=(X-a)/L; e=np.where((u>0)&(u<1),np.sin(np.pi*np.clip(u,0,1))**.5,0); f=f0*(1+.10*np.sin(np.pi*np.clip(u,0,1)*rs.uniform(.8,2))+.008*np.sin(2*np.pi*rs.uniform(5,9)*X)); y+=np.sin(2*np.pi*np.cumsum(f)/sr)*e*rs.uniform(.2,1)
save('islik',room(y+bp(noise(d),1500,5000)*.35*np.sin(np.pi*X/d),.9,.6),.5,3)
# kalabalık "ooo"
d=1.8; X=t(d); y=np.zeros(len(X))
for i in range(60):
    f0=rs.choice([rs.uniform(105,170),rs.uniform(190,290)]); st=rs.uniform(0,.18); u=np.clip(X-st,0,None); f=f0*np.interp(u,[0,.2,.8,1.7],[.86,1.12,1.0,.74])*(1+.012*np.sin(2*np.pi*rs.uniform(4,6)*X+rs.uniform(0,6))); ph=2*np.pi*np.cumsum(f)/sr
    y+=sum(np.sin(ph*h+h)*(np.exp(-((f0*h-430)/170)**2)+.7*np.exp(-((f0*h-780)/170)**2)+.12*np.exp(-((f0*h-2500)/500)**2)+.02) for h in range(1,16) if f0*h<5000)*np.interp(u,[0,.12,.7,1.5],[0,1,.75,0])*rs.uniform(.4,1)
y/=np.abs(y).max(); y+=bp(noise(d),400,2400)*np.interp(X,[0,.2,.8,1.7],[0,.10,.05,0]); save('ooo',room(y,.9,.5),.75,3)
# gerçek kalabalık: Gregor Quendel (CC-BY 4.0)
def crowd(num,a,d,fi,fo,name,peak=.85,q=3):
    p=[f for f in glob.glob('/tmp/duo-uretim/hockey/dl/crowd/*/*.mp3') if f' - {num} - ' in f][0]; y,_=librosa.load(p,sr=sr,mono=True,offset=a,duration=d); n=int(fi*sr); m=int(fo*sr); y[:n]*=np.linspace(0,1,n); y[-m:]*=np.linspace(1,0,m)**1.4; save(name,y,peak,q)
crowd('01',5.6,5.2,.03,2.6,'gol',.95,4); crowd('08',5.2,4.6,.05,2.2,'cosku',.8,3); crowd('09',13.6,3.0,.05,1.4,'alkis',.75,3)
p=[f for f in glob.glob('/tmp/duo-uretim/hockey/dl/crowd/*/*.mp3') if ' - 10 - ' in f][0]; y,_=librosa.load(p,sr=sr,mono=True,offset=12,duration=14); n=int(12*sr); m=int(2*sr); w=np.sqrt(np.linspace(0,1,m)); z=y[:n].copy(); z[:m]=y[:m]*w+y[n:n+m]*w[::-1]; z=lp(z,6000,2); z=z/np.abs(z).max()*.6; sf.write(T+'ugultu.wav',z.astype('float32'),sr); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',T+'ugultu.wav','-c:a','libvorbis','-q:a','1',O+'ugultu.ogg'],check=True)
# tribün ritmi (kendi bestemiz): davul, el çırpma, alçak synth. 108 vuruş/dk, 8 ölçü, dikişsiz
bpm=108; b=60/bpm; N=int(8*4*b*sr); mix=np.zeros(N+sr*3)
def put(x,at,g=1): i=int(at*b*sr); mix[i:i+len(x)]+=x*g
d=.5; X=t(d); surdo=np.sin(2*np.pi*np.cumsum(np.interp(X,[0,.05,.5],[120,64,52]))/sr)*np.exp(-X/.16)*1.3+bp(noise(d),200,1500)*np.exp(-X/.01)*.4
def clap(n=26):
    y=np.zeros(int(.22*sr))
    for i in range(n): a=int(abs(rs.normal(0,.011))*sr); L=len(y)-a; u=np.arange(L)/sr; y[a:]+=bp(rs.randn(L),rs.uniform(700,1100),rs.uniform(2200,3800))*np.exp(-u/rs.uniform(.006,.014))*rs.uniform(.4,1)
    return y/np.abs(y).max()
def bass(f,l):
    d=l*b*.92; X=t(d); y=sum(np.sin(2*np.pi*f*h*X+h)/h**1.25 for h in range(1,9)); return lp(y,520)*np.minimum(1,X/.008)*np.exp(-X/(l*b*.8))*.5
def pad(fs,l):
    d=l*b+.4; X=t(d); y=sum(np.sin(2*np.pi*f*(1+k*.0025)*X+f*k)*.3+.12*np.sin(4*np.pi*f*(1+k*.003)*X) for f in fs for k in(-1,0,1)); return lp(y,1400)*np.minimum(1,X/.35)*np.minimum(1,(d-X)/.4)*.16
C=[(110,(220,261.6,329.6)),(87.3,(174.6,220,261.6)),(130.8,(196,261.6,329.6)),(98,(196,246.9,293.7))]
for bar in range(8):
    o=bar*4; f,ch=C[(bar//2)%4]; put(pad(ch,4),o,.9)
    for q in(0,.75,1.5,2,2.75,3.5): put(bass(f/ (1 if q!=2.75 else .75),.5 if q!=0 else .75),o+q,.8)
    for q,gg in((0,1),(1.5,.6),(2,.9),(3.5,.5)): put(surdo,o+q,gg)
    pat={0:(0,1),1:(0,.5,1),2:(0,.5,1,1.5),3:(0,1)} ; 
    if bar%2==0: 
        for q in(1,3): put(clap(),o+q,.5)
        for q in(2,2.5): put(clap(),o+q,.32)
    else:
        for q in(0,1,1.5,2,2.75,3,3.5): put(clap(),o+q,.45)
m=mix[:N].copy(); m+=np.pad(mix[N:N+sr*3],(0,max(0,N-sr*3)))[:N]; n=bp(noise(1.1)*np.exp(-t(1.1)/.22),250,4500); mm=np.concatenate([m,m]); y=fftconvolve(mm,n)[N:2*N]; m=m+.20*y/np.abs(y).max()*np.abs(m).max(); m=np.tanh(m/np.abs(m).max()*1.5); m=m/np.abs(m).max()*.62
full=np.concatenate([m[-sr//2:],m,m[:sr//2]]); sf.write(T+'ritim.wav',full.astype('float32'),sr); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',T+'ritim.wav','-c:a','libvorbis','-q:a','2',O+'ritim.ogg'],check=True); print('ritim len',N/sr)
