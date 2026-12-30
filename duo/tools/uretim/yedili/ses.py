# Oyunun kendi sesleri (sentez): python ses.py çıktı_klasörü
import sys,os,numpy as np,soundfile as sf,subprocess
from scipy.signal import butter,sosfilt,fftconvolve
sr=44100; out=sys.argv[1]; r=np.random.default_rng(7); T=lambda d:np.arange(int(d*sr))/sr; bp=lambda x,a,b,o=2:sosfilt(butter(o,[a,b],'bandpass',fs=sr,output='sos'),x); lp=lambda x,a:sosfilt(butter(2,a,'lowpass',fs=sr,output='sos'),x); hp=lambda x,a:sosfilt(butter(2,a,'highpass',fs=sr,output='sos'),x)
def mix(d,*l):
    o=np.zeros(int(d*sr)); 
    for t,x in l: i=int(t*sr); n=min(len(x),len(o)-i); o[i:i+n]+=x[:n]
    return o
def oda(x,g=.18,d=.35): n=int(d*sr); ir=r.standard_normal(n)*np.exp(-np.arange(n)/sr*14); ir=lp(ir,5200); y=np.append(fftconvolve(x,ir),0.); y/=np.abs(y).max()+1e-9; x=np.pad(x,(0,n)); return x+y*g*np.abs(x).max()
def yaz(ad,x,v=.9): x=x/np.abs(x).max()*v; n=int(.012*sr); x[-n:]*=np.linspace(1,0,n); sf.write('_s.wav',x,sr); subprocess.run(['ffmpeg','-y','-loglevel','error','-i','_s.wav','-c:a','libvorbis','-q:a','3',f'{out}/{ad}.ogg']); print(ad,round(len(x)/sr,2),round(os.path.getsize(f'{out}/{ad}.ogg')/1024,1))
# tebeşir: pürüzlü sürtme, birkaç hızlı çizgi
def cizik(d,f=3200,s=1): t=T(d); e=np.sin(np.pi*np.clip(t/d,0,1))**.6; g=bp(r.standard_normal(len(t)),f*.6,f*1.7); k=(np.abs(lp(r.standard_normal(len(t)),260))); k/=k.max(); return g*e*(.35+.65*k)*s
yaz('tebesir1',oda(mix(.42,(0,cizik(.13,3000)),(.15,cizik(.1,3700)),(.27,cizik(.13,2700))),.1,.2),.7); yaz('tebesir2',oda(mix(.6,(0,cizik(.2,2600)),(.22,cizik(.09,3900)),(.33,cizik(.09,3500)),(.44,cizik(.15,2900))),.1,.2),.7)
# pirinç üflemeli: 7'linin kabadayı girişi, trombon ağlaması, zafer
def pirinc(f0,d,vib=0,g=1,parlak=9):
    t=T(d); f=np.interp(t,np.linspace(0,d,len(f0)),f0) if hasattr(f0,'__len__') else np.full(len(t),f0); f=f*(1+vib*np.sin(2*np.pi*5.6*t)*np.clip(t/d*1.4-.3,0,1)); ph=2*np.pi*np.cumsum(f)/sr; e=np.minimum(1,t/.035)*np.minimum(1,(d-t)/.05); x=sum(np.sin(k*ph)*np.exp(-k/parlak*(1.6-.8*e))/k**.45 for k in range(1,18)); return np.tanh(x*.6)*e*g
def davul(f=62,d=.4,g=1): t=T(d); return (np.sin(2*np.pi*np.cumsum(f*(1+2.4*np.exp(-t*42)))/sr)*np.exp(-t*9)+.35*lp(r.standard_normal(len(t)),900)*np.exp(-t*60))*g
def zil(d=.6,g=1): t=T(d); return hp(r.standard_normal(len(t)),5200)*np.exp(-t*9)*g
A=lambda n:440*2**((n-69)/12)
yaz('yedi',oda(mix(.95,(0,davul(70,.3,.9)),(0,pirinc([A(50),A(50)],.13,g=.7)),(.15,pirinc([A(50),A(50)],.1,g=.7)),(.27,davul(58,.5,1.1)),(.27,pirinc([A(56),A(53)],.55,.012,.8)),(.27,pirinc([A(50),A(47)],.55,.012,.7)),(.27,zil(.6,.35))),.22),.85)
yaz('karsi',oda(mix(1.1,(0,davul(74,.25)),(.0,pirinc(A(53),.1,g=.7)),(.12,pirinc(A(56),.1,g=.7)),(.24,pirinc(A(59),.1,g=.75)),(.37,davul(60,.5,1.1)),(.37,pirinc([A(62),A(63),A(62)],.6,.014,.85)),(.37,pirinc(A(56),.6,.014,.7)),(.37,zil(.65,.45))),.22),.88)
def tromp(n,d,k=0): return pirinc([A(n)*.985,A(n),A(n),A(n-k)],d,.02,parlak=6)
yaz('trombon',oda(mix(1.75,(0,tromp(58,.3)),(.34,tromp(57,.3)),(.68,tromp(56,.3)),(1.02,tromp(55,.68,1.6))),.25),.8)
yaz('kucuktrombon',oda(mix(.72,(0,tromp(57,.2)),(.24,tromp(54,.44,1.4))),.22),.7)
yaz('zafer',oda(mix(1.5,(0,pirinc(A(60),.12,g=.7)),(.14,pirinc(A(64),.12,g=.7)),(.28,pirinc(A(67),.12,g=.7)),(.42,pirinc([A(72),A(72)],.8,.014,.8)),(.42,pirinc(A(67),.8,.014,.55)),(.42,pirinc(A(64),.8,.014,.5)),(0,davul(80,.2,.7)),(.42,davul(60,.6,1.)),(.42,zil(.9,.4))),.25),.85)
# ceza kartı düşüşü: tok, kart şakırtılı
def kart(): t=T(.2); return .9*davul(92,.16,.9)[:len(t)] if 0 else mix(.2,(0,davul(96,.18,.8)),(0,bp(r.standard_normal(int(.06*sr)),900,5200)*np.exp(-T(.06)*70)*1.3))
yaz('pat',kart(),.9)
yaz('yigin',oda(mix(.8,(0,davul(54,.6,1.2)),(0,bp(r.standard_normal(int(.3*sr)),500,4200)*np.exp(-T(.3)*17)*.9),(.03,zil(.4,.2))),.3,.5),.95)
# gazoz şişesi tokuşması
def cam(f,d=.7,g=1): t=T(d); return sum(a*np.sin(2*np.pi*f*k*t+p)*np.exp(-t*q) for k,a,q,p in((1,1,9,0),(1.004,.6,8,1),(2.71,.55,15,.4),(4.9,.3,26,.9),(7.6,.16,40,.2)))*g
yaz('sise',mix(.8,(0,cam(1480)),(.012,cam(1910,.6,.7)),(0,bp(r.standard_normal(int(.02*sr)),2500,9000)*1.2)),.75)
yaz('acil',mix(.7,(0,cam(2300,.2,.4)),(.02,hp(r.standard_normal(int(.5*sr)),3800)*np.exp(-T(.5)*8)*np.minimum(1,T(.5)/.02)),(.04,sum(np.pad(np.sin(2*np.pi*(700+900*r.random())*T(.03))*np.exp(-T(.03)*90),(int(q*sr),0))[:int(.5*sr)] if 0 else 0 for q in(0,)) if 0 else bp(r.standard_normal(int(.4*sr)),500,1600)*np.exp(-T(.4)*12)*.5)),.6)
# düdük (DUR), bisiklet zili (TEK!)
def duduk(d,g=1): t=T(d); tr=1+.035*np.sign(np.sin(2*np.pi*31*t)); f=2650*tr; e=np.minimum(1,t/.012)*np.minimum(1,(d-t)/.03); return (np.sin(2*np.pi*np.cumsum(f)/sr)+.35*np.sin(4*np.pi*np.cumsum(f)/sr)+.18*hp(r.standard_normal(len(t)),2500))*e*g
yaz('dudukk',oda(mix(.55,(0,duduk(.12,.8)),(.17,duduk(.34))),.15),.5)
def cin(f,d=.9): t=T(d); return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*q) for k,a,q in((1,1,5),(1.5,.5,6),(2.76,.55,8),(5.4,.35,14),(8.9,.2,22)))
yaz('tek',mix(1.1,*[(i*.055,cin(2100,.8)*(.75 if i%2 else 1)) for i in range(4)],*[(.33+i*.055,cin(2100,.7)*(.7 if i%2 else 1)) for i in range(4)]),.7)
# Vale: sprey + dört notalık merdiven
yaz('renk',oda(mix(.8,(0,hp(r.standard_normal(int(.35*sr)),2600)*np.sin(np.pi*T(.35)/.35)**.7*.35),*[(.1+i*.085,cam(A(76+n),.45,.7)) for i,n in enumerate((0,4,7,12))]),.18),.7)
# yakalandın: düdük + kapan
yaz('yaka',oda(mix(.75,(0,duduk(.2,.55)),(.2,davul(66,.45,1.2)),(.2,bp(r.standard_normal(int(.12*sr)),1200,6000)*np.exp(-T(.12)*40)),(.24,pirinc([A(48),A(43)],.4,.01,.8))),.2),.85)
os.remove('_s.wav')
