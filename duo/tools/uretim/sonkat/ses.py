# Son Kat ses efektleri: bütünüyle sentez (kip toplamı, süzülmüş gürültü, gırtlak sesi modeli)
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
# asansör zili (iki kubbe) ve resepsiyon zili
can=lambda f,d=1.6: kip(d,[f,f*2.01,f*2.74,f*4.2,f*5.43],[1,.5,.42,.2,.12],[d*.42,d*.25,d*.2,d*.09,d*.05])
yaz('zil',oda(koy(2,(0,can(1245)),(.0,hp(g(.01),3000)*.3)),1.4,.3))
yaz('zil2',oda(koy(1.4,(0,can(2093,1.1)),(0,can(2110,1.1)*.4),(0,hp(g(.006),4000)*.4)),.8,.2))
# sürgülü pirinç kapı: zincirleme tıkırtı + sürtünme
def kapi(ac):
    d=.95; x=bp(g(d),500,3800)*.18*zarf(int(d*SR),.08,.25); L=[(0,x)]; t=.03
    while t<d-.12: L.append((t,kip(.09,[1650*R.uniform(.9,1.1),2870,4300,6100],[.5,.4,.3,.15],[.02,.016,.012,.008],1)*R.uniform(.4,1))); t+=R.uniform(.028,.05)*(1.25-t*.5)
    L.append((d-.1,kip(.35,[118,236,690,1430,2900],[1.6,.8,.5,.35,.2],[.09,.07,.05,.04,.02])+0)); return koy(1.35,*L)
yaz('kapi',oda(kapi(1),.7,.25)); 
# kabin gövdesi: motor uğultusu, döngü (4 sn, tam dönemli)
t=T(4); m=sum(a*np.sin(2*np.pi*f*t+p) for f,a,p in [(50,.5,0),(75,.35,1),(100,.8,2),(150,.4,.5),(200,.32,1),(300,.14,2),(399.75 if 0 else 400,.08,0)])*(1+.12*np.sin(2*np.pi*1.5*t)); n=g(4); k=np.fft.rfft(n); f=np.fft.rfftfreq(len(n),1/SR); k*=np.exp(-((np.log(f+1)-np.log(260))**2)/1.1); n=np.fft.irfft(k,len(n)); n/=n.std(); m=m/m.std()+n*.5
for i in range(8): j=int((i*.5+.07)*SR); q=kip(.12,[310,905,2100],[.5,.3,.15],[.03,.02,.01]); m[j:j+len(q)]+=q*1.1
yaz('motor',m,.5)
yaz('dur',oda(koy(1,(0,kip(.7,[58,92,171,420],[1.5,1,.5,.3],[.16,.12,.07,.03])+0),(.02,lp(g(.08),900)*.7),(.12,kip(.3,[1300,2350,3900],[.2,.16,.1],[.05,.04,.02]))),.9,.3))
yaz('salter',oda(koy(.4,(0,hp(g(.004),2500)*.8),(.0,kip(.16,[240,980,2300,4100],[.9,.7,.5,.3],[.03,.018,.012,.007])),(.045,kip(.16,[180,760,1900],[1,.6,.3],[.04,.02,.01]))),.5,.18,.15))
# sigorta yuvaya oturur: seramik + yaylı pirinç
yaz('tak',oda(koy(.5,(0,kip(.14,[1450,2630,4120,5800],[.7,.8,.5,.3],[.022,.03,.018,.01],1)),(.07,kip(.2,[330,1240,2790,3650],[1,.6,.5,.3],[.035,.028,.02,.014])),(.07,lp(g(.02),2600)*.6)),.4,.15,.12))
yaz('al',kip(.22,[1720,2980,4480,6300],[.6,.7,.4,.2],[.03,.034,.02,.012],1)+0)
# cızırtı: 1,6 sn, tırmanan ark
d=1.62; t=T(d); u=t/d; ark=np.sign(np.sin(2*np.pi*50*t+.6*np.sin(2*np.pi*3*t)))*.5+np.sin(2*np.pi*100*t)*.6; ark=bp(ark,90,4200)*(.18+.5*u**1.5); cz=np.zeros(len(t)); i=0
while i<len(t): n=int(R.uniform(.0008,.006)*SR); cz[i:i+n]=R.normal(0,1,len(cz[i:i+n]))*R.uniform(.2,1)**2; i+=n+int(R.exponential(.022*(1.25-u[min(i,len(u)-1)]))*SR)
cz=bp(cz,1200,9000)*(.35+1.1*u**1.3); yk=np.sin(2*np.pi*np.cumsum(180+900*u**2.2)/SR)*.10*u**2
yaz('cizirti',(ark+cz+yk)*zarf(len(t),.05,.02))
# patlama: ark çatlaması + ampul camı
cam=lambda n,d0,d1: [(R.exponential(.09)+d0,kip(.3,[f:=R.uniform(2200,7600),f*1.59,f*2.3],[.5,.3,.15],[R.uniform(.02,.09)]*3)*R.uniform(.15,.7)) for _ in range(n)]
yaz('patla',oda(koy(1.5,(0,hp(g(.012),900)*2.2),(0,lp(g(.22),1500)*np.exp(-T(.22)/.045)*2.4),(0,kip(.5,[62,97,148],[2.2,1.4,.7],[.11,.08,.05])),(.004,hp(g(.4),4200)*np.exp(-T(.4)/.08)*.55),*cam(26,.01,0)),1.1,.3))
yaz('bos',oda(koy(.7,(0,kip(.3,[196,392,1180],[1,.4,.25],[.09,.05,.02])),(.0,lp(g(.03),1400)*.5),(.09,lp(g(.4),900)*np.exp(-T(.4)/.12)*.35)),.6,.2))
yaz('lamba',koy(.8,(0,kip(.7,[3320,5210,7900],[.4,.3,.15],[.2,.13,.06])),(0,hp(g(.004),3000)*.5),(.02,np.sin(2*np.pi*100*T(.6))*.12*np.exp(-T(.6)/.2))))
lub=lambda f,a: kip(.22,[f,f*1.7],[1,.35],[.055,.03])*a
yaz('kalp',koy(.62,(0,lub(56,1)),(.0,lp(g(.03),260)*1.2),(.2,lub(70,.7))),.85)
yaz('muhur',oda(koy(.6,(0,kip(.3,[88,143,410],[1.6,.9,.3],[.07,.05,.02])),(0,lp(g(.05),1100)*1.1),(.05,bp(g(.2),1500,5200)*np.exp(-T(.2)/.05)*.25)),.6,.2))
x=bp(g(.42),1700,8200); e=np.clip(np.sin(np.pi*T(.42)/.42),0,1)**.7*(.5+.5*np.abs(lp(R.normal(0,1,int(.42*SR)),60)*14).clip(0,1)); yaz('yirt',oda(koy(.6,(0,x*e)),.3,.1,.1))
# kasa kapısı
yaz('kasa',oda(koy(2.2,*[(.05+i*.085,kip(.07,[1900*R.uniform(.95,1.05),3300,5200],[.5,.4,.2],[.012,.01,.006])) for i in range(8)],(.8,kip(.7,[74,121,240,610,1320],[2,1.3,.8,.5,.3],[.18,.14,.1,.07,.05])),(.95,bp(g(1.1),120,900)*zarf(int(1.1*SR),.15,.5)*.5),(1.0,sum(np.sin(2*np.pi*np.cumsum(f+9*np.sin(2*np.pi*2.3*T(1)))/SR)*a for f,a in [(212,.10),(431,.07),(884,.03)])*zarf(SR,.2,.4))),1.6,.35))
# çamaşır kaydırağı: iniş uğultusu + "hoop" + sepete düşüş
d=1.5; t=T(d); u=t/d; r=g(d); y=np.zeros(len(r)); 
for k in range(12): a,b=int(k/12*len(r)),int((k+1)/12*len(r)); y[a:b]=bp(r,300+900*np.sin(np.pi*k/12)+200,900+2600*np.sin(np.pi*k/12)+400)[a:b]
y=y*zarf(len(t),.12,.2)*1.2+np.sin(2*np.pi*np.cumsum(900*np.exp(-u*1.7))/SR)*.16*zarf(len(t),.05,.3); yaz('kayis',koy(2.3,(0,y),(1.5,lp(g(.35),700)*np.exp(-T(.35)/.08)*2.6),(1.5,kip(.3,[95,150],[1.6,.9],[.08,.05])),(1.58,bp(g(.6),900,3200)*np.exp(-T(.6)/.16)*.35)))
yaz('kapak',oda(koy(.7,(0,kip(.3,[133,287,740,1510],[1.4,.9,.5,.3],[.09,.06,.03,.02])),(.0,lp(g(.04),1800)*.8),(.16,kip(.2,[128,300,720],[.6,.4,.2],[.06,.04,.02]))),.7,.25))
yaz('tepsi',koy(.9,*[(R.uniform(0,.55)**1.3,kip(.09,[R.uniform(1300,1900),R.uniform(2500,3200),4300],[.5,.6,.3],[.02,.024,.014],1)*R.uniform(.3,1)) for _ in range(17)]))
yaz('fener',koy(.25,(0,hp(g(.003),2000)),(0,kip(.08,[1100,3100],[.6,.4],[.012,.008])),(.06,kip(.08,[900,2700],[.5,.3],[.012,.008]))))
yaz('saat',koy(.12,(0,kip(.1,[2350,3870,6100],[.6,.4,.2],[.008,.007,.005])),(0,hp(g(.002),3000)*.5)))
# nefes: açılıştan önceki 1,5 sn'lik yükseliş
d=1.5; t=T(d); u=t/d; yaz('nefes',(sum(np.sin(2*np.pi*np.cumsum(f*(1+.06*u**2))/SR)*a for f,a in [(110,.4),(116.5,.4),(220,.16),(233,.16),(466,.06)])*u**1.6+bp(g(d),400,2600)*.07*u**2.4)*zarf(len(t),.1,.02))
yaz('anahtar',oda(koy(.7,*[(k*.055+R.uniform(0,.02),kip(.3,[R.uniform(3000,4600),R.uniform(5200,7000),8200],[.5,.4,.2],[.07,.05,.03])*R.uniform(.4,1)) for k in range(7)]),.4,.15,.1))
# Zarif Bey'in mırıltısı: gırtlak darbeleri + ünlü formantları, 14 hece; kibar bariton
F={'a':(700,1150,2500),'e':(500,1700,2450),'o':(480,900,2400),'u':(340,800,2250),'i':(300,2100,2850),'m':(260,1000,2100),'ö':(420,1450,2250),'ı':(360,1300,2300)}
def hece(b,v,s,p0,p1,d):
    n=int(d*SR); t=np.arange(n)/SR; u=t/d; f0=(p0+(p1-p0)*u)*(1+.012*np.sin(2*np.pi*5.4*t)+.004*lp(R.normal(0,1,n),30)*8); ph=np.cumsum(f0)/SR; q=ph%1; gl=np.where(q<.6,.5*(1-np.cos(np.pi*q/.6)),np.cos(np.pi*(q-.6)/.32*.5).clip(0,1)*(q<.92)); gl=np.diff(gl,prepend=0)*22+hp(R.normal(0,1,n),2000)*.012
    k=np.clip(u/.22,0,1); s0=np.clip((u-.72)/.28,0,1); o=np.zeros(n); Fr=np.stack([(1-k)*np.array(F[b])[i]+k*(1-s0)*np.array(F[v])[i]+k*s0*np.array(F[s])[i] for i in range(3)])
    B=512; 
    for i,(bw,ga) in enumerate([(80,1),(110,.55),(170,.28)]):
        zi=np.zeros(2); y=np.zeros(n)
        for a in range(0,n,B): f=Fr[i,min(a,n-1)]; r=np.exp(-np.pi*bw/SR); A=[1,-2*r*np.cos(2*np.pi*f/SR),r*r]; y[a:a+B],zi=lfilter([1-r],A,gl[a:a+B],zi=zi)
        o+=y*ga
    e=np.interp(u,[0,.12,.3,.75,1],[0,.55,1,.8,0]); return lp(o*e,3600)
L=[('m','a','m',.17),('m','ö','m',.15),('u','e','m',.15),('m','i','e',.13),('e','a','a',.18),('m','o','m',.16),('i','e','e',.14),('u','a','m',.17),('m','u','m',.15),('a','ı','m',.15),('m','e','i',.14),('o','a','m',.18),('m','a','a',.26),('ı','m','m',.22)]
o=np.zeros(0); D=[]
for i,(b,v,s,d) in enumerate(L): p=R.uniform(104,126); x=hece(b,v,s,p*1.06,p*(.9 if i>11 else .98),d*1.15); x/=np.abs(x).max(); D.append(len(o)/SR); o=np.concatenate([o,x,np.zeros(int(.34*SR)-len(x)%int(.34*SR)) if len(x)<.34*SR else np.zeros(0)])
yaz('mirilti',o,.7); print('aralik',.34,len(o)/SR/.34)
