# Davul Zurna ve Cam Koridor sesleri: bütünüyle sentez; ezgi bizim (kip toplamı, süzülmüş gürültü, gırtlak sesi modeli)
import numpy as np, soundfile as sf, subprocess, os
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
S='/tmp/duo-uretim/v21-sonkat'; SR=44100; R=np.random.default_rng(23)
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

# ---------- cam ----------
yaz('camtin',oda(koy(1.3,(0,kip(1.2,[1046.5,2093*1.003,2794,4186*1.01,6270],[1,.45,.3,.16,.07],[.34,.22,.16,.08,.05])),(0,hp(g(.004),3500)*.35)),1.0,.25))
yaz('camadim',oda(koy(.4,(0,kip(.2,[620,1480,2650,4100],[.7,.5,.3,.15],[.03,.022,.014,.01])),(0,lp(g(.03),900)*.9)),.4,.15,.1))
d=1.5; t=T(d); u=t/d; f0=np.cumsum(520+260*u**1.6+30*np.sin(2*np.pi*(3+5*u)*t))/SR; gic=np.sin(2*np.pi*f0+2.4*np.sin(2*np.pi*f0*2.01))*(.10+.5*u**2)*(.45+.55*np.abs(lp(R.normal(0,1,len(t)),14)*22).clip(0,1)); L=[(0,bp(gic,400,5200))]
q=.12
while q<d-.05: L.append((q,kip(.06,[R.uniform(2500,6800),R.uniform(4200,9000)],[.8,.5],[.008,.005],1)*R.uniform(.3,1)*(.4+q/d))); q+=R.exponential(.16*(1.25-q/d))+.02
yaz('camgicir',koy(1.55,*L)*1.0)
cam=lambda n,d0,s: [(R.exponential(s)+d0,kip(.35,[f:=R.uniform(1900,7800),f*1.57,f*2.31],[.5,.32,.16],[R.uniform(.02,.11)]*3)*R.uniform(.12,.75)) for _ in range(n)]
yaz('camkir',oda(koy(2.1,(0,hp(g(.02),1200)*2.4),(0,lp(g(.16),2400)*np.exp(-T(.16)/.035)*1.6),(0,kip(.3,[240,610,1330],[1.1,.8,.5],[.05,.035,.025])),(.01,hp(g(.5),3600)*np.exp(-T(.5)/.10)*.7),*cam(44,.01,.16),*cam(16,.75,.25)),1.5,.35),q=2)
d=.9; t=T(d); yaz('ip',koy(1.0,(0,np.sin(2*np.pi*np.cumsum(95+70*np.exp(-t*3)*np.cos(2*np.pi*5.2*t))/SR)*np.exp(-t*3.2)*.9),(0,bp(g(.25),500,2600)*np.exp(-T(.25)/.05)*.5),(0,kip(.5,[1450,2370,3900],[.3,.2,.1],[.08,.05,.03]))))
# ---------- davul ----------
def dum(a=1,f=62): t=T(.75); return (np.sin(2*np.pi*np.cumsum(f*(1+1.1*np.exp(-t*38)))/SR)*np.exp(-t/.17)*1.7+np.sin(2*np.pi*np.cumsum(f*2.3*(1+.3*np.exp(-t*30)))/SR)*np.exp(-t/.07)*.6+np.pad(lp(g(.05),1300)*np.exp(-T(.05)/.012)*1.2,(0,len(t)-int(.05*SR))))*a
def tek(a=1): t=T(.22); return (kip(.22,[392,735,1210,2440],[.7,.6,.4,.3],[.03,.022,.016,.01])+hp(g(.22),2300)*np.exp(-t/.012)*.9)*a
yaz('dum',oda(koy(.9,(0,dum())),.7,.18,.15)); yaz('tek',oda(koy(.35,(0,tek())),.45,.18,.1))
# zurna: ince kamış, bol üst ses; süslü, bizim yazdığımız hicaz ezgi. 2/4, 126 vuruş
def zurna(nt,d,a=1,bas=0,sus=0):
    n=int(d*SR); t=np.arange(n)/SR; f=440*2**((nt-69)/12); vib=.006*np.sin(2*np.pi*5.8*t)*np.clip((t-.10)/.12,0,1); kay=-.045*np.exp(-t/.022)+(bas*.06*np.exp(-t/.05)); carp=np.where((t>.02)&(t<.055),2**(sus/12),1); ph=np.cumsum(f*(1+vib+kay)*carp)/SR
    y=sum(np.sin(2*np.pi*ph*k)*w for k,w in enumerate([.42,.9,1,.8,.62,.5,.36,.26,.2,.13,.09],1) if f*k<9000); y=y+.5*bp(y,900,1500)+.7*bp(y,2600,3900); y+=hp(R.normal(0,1,n),3000)*.05; e=np.clip(t/.012,0,1)*np.clip((d-t)/.03,0,1); return np.tanh(y*.38)*e*a
BV=60/126; EZ=[(74,1,0,1),(75,.5,0,0),(74,.5,0,0),(78,.5,0,1),(79,1,0,0),(78,.5,0,0), (75,.5,0,3),(74,.5,0,0),(75,.25,0,0),(74,.25,0,0),(72,.5,0,0),(74,1.5,1,1),(0,.5,0,0),
    (81,1,1,1),(79,.5,0,0),(78,.5,0,0),(79,.5,0,2),(78,.25,0,0),(75,.25,0,0),(74,1,0,1), (75,.5,0,3),(78,.5,0,0),(75,.25,0,0),(74,.25,0,0),(72,.5,0,0),(74,1.5,0,1),(0,.5,0,0)]
top=sum(x[1] for x in EZ)*BV; L=[]; q=0
for nt,v,b,s in EZ:
    if nt: L.append((q,lp(zurna(nt,v*BV*.96,.55,b,s),6800)))
    q+=v*BV
dem=lp(sum(np.sin(2*np.pi*146.83*k*T(top))*w for k,w in enumerate([1,.7,.6,.4,.3,.2],1)),2400)*.07
n=int(round(top/BV)); print('dz',top,n)
for i in range(n): # davul: düm - tek tek düm -
    q=i*BV; m=i%4; L+= [(q,dum(.62))] if m in (0,) else [(q,dum(.42,70))] if m==2 else [(q,tek(.35))]; L+=[(q+BV*.5,tek(.24 if m!=1 else .4))]; 
    if m==3: L+=[(q+BV*.25,tek(.16)),(q+BV*.75,tek(.2))]
N=int(top*SR); x=np.zeros(N+SR); x[:N]+=dem[:N]
for q,y in L: i=int(q*SR); m=min(len(y),len(x)-i); x[i:i+m]+=y[:m]
x[:SR]+=x[N:N+SR]; x=x[:N]; r=R.normal(0,1,int(.9*SR))*np.exp(-6.9*np.arange(int(.9*SR))/(.9*SR)); r=lp(r,3600); r/=np.sqrt((r**2).sum()); y=np.concatenate([x,x]); y=(y+fftconvolve(y,r)[:len(y)]*.22)[N:]; y=y/np.abs(y).max()*.8; sf.write(S+'/out/dz.wav',y,SR); subprocess.run(['ffmpeg','-v','error','-y','-i',S+'/out/dz.wav','-ac','1','-ar','32000','-c:a','libvorbis','-q:a','2',S+'/out/dz.ogg'],check=True); print('dz',os.path.getsize(S+'/out/dz.ogg'))
# ezgi kesilir: kamış ciyaklar, zil ezilir
t=T(.42); yaz('dzkes',oda(koy(.8,(0,lp(zurna(83,.34,.8)*np.exp(-T(.34)*3),6000)),(.0,bp(g(.5),2600,9000)*np.exp(-T(.5)/.09)*.55),(0,dum(.7))),.8,.25))
yaz('kanat',oda(koy(.7,(0,bp(g(.34),180,1500)*np.sin(np.pi*T(.34)/.34)**2*2),(.26,bp(g(.3),160,1100)*np.sin(np.pi*T(.3)/.3)**2*1.5),(.02,kip(.5,[329,392.5,466],[.3,.3,.3],[.18,.16,.14]))),.9,.3))
yaz('adim',koy(.22,(0,lp(g(.09),480)*np.exp(-T(.09)/.022)*1.6),(0,kip(.12,[88,150],[1,.5],[.025,.015]))))
yaz('yakala',oda(koy(1.2,(0,sum(np.sin(2*np.pi*f*T(1)+2*np.exp(-T(1)*5)*np.sin(2*np.pi*f*T(1)))*np.exp(-T(1)/.24)*.4 for f in (146.8,155.6,220,311.1))),(0,dum(1,52)),(0,hp(g(.03),2500)*.8)),1.1,.3))
yaz('hali',koy(1.0,(0,bp(g(.9),250,2400)*np.sin(np.pi*T(.9)/.9)**.7*1.3),(.0,np.sin(2*np.pi*np.cumsum(620*np.exp(-T(.9)*1.8))/SR)*.25*np.exp(-T(.9)*1.2)),(.82,lp(g(.12),420)*np.exp(-T(.12)/.03)*2)))
