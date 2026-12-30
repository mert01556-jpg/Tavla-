# Papaz Kaçtı, Birini Çek ve Saatli Bavul'un sesleri: bütünüyle sentez
import numpy as np, soundfile as sf, subprocess, os
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
S='/tmp/duo-uretim/v21-sonkat'; SR=44100; R=np.random.default_rng(11)
T=lambda d: np.arange(int(d*SR))/SR
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,min(b,SR*.49)],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def kip(d,fs,gs,ds,v=0): # sönen kipler
    t=T(d); return sum(g*np.sin(2*np.pi*f*t+v*i)*np.exp(-t/dd) for i,(f,g,dd) in enumerate(zip(fs,gs,ds)))
def zarf(n,a,r): e=np.ones(n); A=int(a*SR); K=int(r*SR); e[:A]=np.linspace(0,1,A)**1.2; e[n-K:]*=np.linspace(1,0,K)**1.5; return e
g=lambda d: R.normal(0,1,int(d*SR))
def koy(d,*l): 
    o=np.zeros(int(d*SR))
    for t,x in l: i=int(t*SR); n=min(len(x),len(o)-i); o[i:i+n]+=x[:n]
    return o
def oda(x,sn=.8,m=.25,ek=.3): n=int(sn*SR); r=R.normal(0,1,n)*np.exp(-6.9*np.arange(n)/n); r=lp(r,3800); r/=np.sqrt((r**2).sum()); y=np.concatenate([x,np.zeros(int(ek*SR))]); return y+fftconvolve(y,r)[:len(y)]*m
def yaz(ad,x,tepe=.8,q=1): x=x-x.mean(); x=x/np.abs(x).max()*tepe; n=min(len(x)//8,400); x[-n:]*=np.linspace(1,0,n); sf.write(S+'/out/'+ad+'.wav',x,SR); subprocess.run(['ffmpeg','-v','error','-y','-i',S+'/out/'+ad+'.wav','-ac','1','-c:a','libvorbis','-q:a',str(q),S+'/out/'+ad+'.ogg'],check=True); print(ad,round(len(x)/SR,2),os.path.getsize(S+'/out/'+ad+'.ogg'))

# kart çevirme: iki kısa kâğıt sürtünmesi ve masaya değen kenar
yaz('kart',oda(koy(.30,(0,bp(g(.07),1800,7500)*zarf(int(.07*SR),.02,.045)),(.085,hp(g(.012),2500)*np.exp(-np.arange(int(.012*SR))/160)*1.5),(.085,kip(.08,[420,960],[.4,.25],[.014,.01]))),.25,.12,.05),.75)
# trampet yuvarlaması: 1,5 sn, sıklaşan ve yükselen vuruşlar, sonunda kesilir
def vur(s): n=int(.09*SR); e=np.exp(-np.arange(n)/(SR*.022)); return s*(hp(g(.09)[:n],1400)*e*.8+kip(.09,[196,331],[.6,.35],[.02,.014])[:n])
L=[]; t=0
while t<1.42: L.append((t,vur((.22+.78*(t/1.42)**1.6)*R.uniform(.8,1.1)))); t+=R.uniform(.030,.038)-.008*t/1.42
yaz('trampet',oda(koy(1.52,*L),.35,.16,.1),.8)
# eldiven eldivene: yumuşak ama tok pat
yaz('tokat',oda(koy(.32,(0,kip(.2,[92,150,240],[1.4,.8,.3],[.05,.034,.02])),(0,bp(g(.05),300,2600)*np.exp(-np.arange(int(.05*SR))/500)*1.1)),.5,.2,.18),.85)
# kukla yerin altına kayar
n=int(.34*SR); t_=np.arange(n)/SR; yaz('fiy',oda(np.sin(2*np.pi*np.cumsum(880*np.exp(-t_*4.2))/SR)*zarf(n,.012,.16)*.7+bp(g(.34)[:n],700,3000)*zarf(n,.05,.2)*.18,.3,.15,.1),.6)
# mandal: yaylı pirinç dil
yaz('mandal',oda(koy(.26,(0,hp(g(.003),3000)*.9),(0,kip(.1,[1180,2360,3890],[.6,.5,.3],[.018,.014,.01],1)),(.038,kip(.18,[640,1720,3010,5200],[.8,.6,.4,.2],[.03,.035,.024,.012],1))),.3,.14,.08),.8)
# tik: bavulun saati, kuru ve yakın
yaz('tikk',koy(.075,(0,kip(.06,[1850,3270,5100],[.8,.5,.25],[.008,.006,.004],1)),(0,hp(g(.002),3500)*.8)),.7)
# anahtar kazancı: küçük iki notalı şıngırtı
yaz('para',oda(koy(.34,(0,kip(.2,[2349,4720,7010],[.7,.3,.14],[.05,.03,.016])),(.055,kip(.26,[3136,6290],[.7,.24],[.08,.04]))),.3,.14,.08),.6)
# bavul uçar
n=int(.5*SR); e=np.sin(np.pi*np.arange(n)/n)**1.4; yaz('ucus',(bp(g(.5)[:n],350,1500)*e+bp(g(.5)[:n],1500,4200)*e**2*.4),.7)
# kuş tüyü patlaması: derin puf, yastık, savrulan tüyler
n=int(1.0*SR); e=np.exp(-np.arange(n)/(SR*.16)); yaz('pof',oda(koy(1.2,(0,kip(.6,[48,71,118],[1.7,1.1,.5],[.13,.09,.05])),(0,lp(g(1.0)[:n],1900)*e*1.0),(.05,bp(g(.9),2200,6500)*zarf(int(.9*SR),.05,.8)*.10),(0,hp(g(.006),2000)*.8)),.9,.3,.3),.92)
