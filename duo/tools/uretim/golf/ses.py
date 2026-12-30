# Mini golf sesleri: tamamı sentez. python ses.py <çıktı klasörü>
import numpy as np, soundfile as sf, sys, os
from scipy.signal import butter, sosfilt, fftconvolve
O=sys.argv[1]; F=44100; r=np.random.default_rng(4)
def bp(x,a,b,n=2): return sosfilt(butter(n,[a,b],'band',fs=F,output='sos'),x)
def lp(x,a,n=2): return sosfilt(butter(n,a,'low',fs=F,output='sos'),x)
def hp(x,a,n=2): return sosfilt(butter(n,a,'high',fs=F,output='sos'),x)
T=lambda s: np.arange(int(s*F))/F
def mod(fs,ds,gs,s,at=.0008): t=T(s); return sum(g*np.sin(2*np.pi*f*t+i)*np.exp(-t/d) for i,(f,d,g) in enumerate(zip(fs,ds,gs)))*np.minimum(1,t/at)
def oda(x,s=.35,g=.12,k=3500): n=int(s*F); h=lp(r.standard_normal(n)*np.exp(-np.arange(n)/F/(s/5)),k); h/=np.sqrt((h**2).sum()); y=np.concatenate([x,np.zeros(n)]); return y+g*fftconvolve(y,h)[:len(y)]
def yaz(ad,x,tepe=.8,son=.02):
    x=np.asarray(x,float); n=int(son*F); x[-n:]*=np.linspace(1,0,n).reshape(-1,*([1]*(x.ndim-1))); x=x/np.abs(x).max()*tepe; sf.write(f'{O}/{ad}.ogg',x,F,format='OGG',subtype='VORBIS'); print(ad,round(len(x)/F,2),os.path.getsize(f'{O}/{ad}.ogg')//1024,'KB')
g=lambda s,d: r.standard_normal(int(s*F))*np.exp(-T(s)/d)
for i in range(3): # vuruş: kauçuk + tok 'tak'
    k=1+(i-1)*.05; x=mod([620*k,1480*k,2650*k,240*k],[.016,.010,.006,.030],[1,.7,.35,.8],.16)+bp(g(.16,.004),1500,6000)*1.2; yaz(f'vur{i+1}',oda(x,.22,.10))
for i in range(3): # tahta bordür
    k=1+(i-1)*.08; x=mod([310*k,790*k,1390*k,2210*k],[.035,.022,.012,.007],[1,.65,.4,.2],.2)+bp(g(.2,.003),900,4000)*.9; yaz(f'duvar{i+1}',oda(x,.25,.10))
for i in range(2): # top topa
    k=1+i*.06; x=mod([2450*k,3900*k,5650*k,1220*k],[.012,.008,.005,.014],[1,.6,.4,.5],.12)+hp(g(.12,.0015),3000)*.8; yaz(f'top{i+1}',oda(x,.2,.10,6000))
# kupa: plastik kupada tıkırtı, sonra çınlama
x=np.zeros(int(.9*F))
for t0,a,k in ((0,1,1),(.075,.7,1.07),(.135,.5,.96),(.180,.35,1.10),(.215,.24,1.02),(.243,.16,1.1),(.264,.1,1.05)):
    y=mod([540*k,1130*k,1910*k,3100*k],[.040,.022,.012,.007],[1,.7,.4,.25],.2)+bp(g(.2,.003),1200,5000)*.8; j=int(t0*F); x[j:j+len(y)]+=a*y
yaz('delik',oda(x,.3,.12))
for i in range(2): # suya düşme
    s=.9; t=T(s); x=lp(hp(g(s,.10),300),3800)*np.minimum(1,t/.004)*1.1
    for _ in range(13): t0=r.random()*.42; f0=380+900*r.random(); d=.03+.05*r.random(); q=T(.16); y=np.sin(2*np.pi*(f0*q+f0*2.6*q*q))*np.exp(-q/d)*np.minimum(1,q/.003); j=int((.03+t0)*F); x[j:j+len(y)]+=y*(.5*r.random()+.15)*(1-t0)
    f=T(.2); x[:len(f)]+=1.2*np.sin(2*np.pi*(150*f-190*f*f))*np.exp(-f/.05); yaz(f'su{i+1}',oda(x,.3,.12))
# kara düşme
s=.5; x=bp(g(s,.05),500,5200)*np.minimum(1,T(s)/.006); 
for _ in range(60): j=int(r.random()**1.6*.22*F); y=bp(g(.02,.003),1500,7000); x[j:j+len(y)]+=y*.35*r.random()
yaz('kar',x)
# halka / tünel: boğuk yuvarlanma
s=1.1; t=T(s); e=np.sin(np.pi*np.minimum(1,t/s))**.7; x=lp(r.standard_normal(len(t)),900)*(.6+.4*np.sin(2*np.pi*13*t))*e; x=x+.8*bp(x,240,420)*3+.18*bp(r.standard_normal(len(t)),1500,3200)*e; yaz('ray',oda(x,.3,.2))
# kanat 'vup'
s=.34; t=T(s); yaz('kanat',bp(r.standard_normal(len(t)),160,900)*np.exp(-((t-.12)/.055)**2)+.7*mod([190,420],[.05,.02],[1,.5],s)*(t>.1))
# dudak: 'tıng' uzaklaşan
yaz('dudak',oda(mod([880,1320,2110],[.10,.06,.03],[1,.5,.3],.35)*(1+.5*np.sin(2*np.pi*18*T(.35))),.3,.15))
# rüzgâr
s=1.6; t=T(s); e=np.sin(np.pi*t/s)**1.4; n=r.standard_normal(len(t)); yaz('ruzgar',(lp(n,700)*1.5+bp(n,700,1500)*.6*(.5+.5*np.sin(2*np.pi*1.7*t))+bp(n,1700,2100)*.25*np.sin(np.pi*t/s)**4)*e)
# seçim: şaka hazır
yaz('saka',oda(np.concatenate([mod([660,1320],[.07,.04],[1,.4],.07),mod([990,1980],[.12,.06],[1,.4],.3)]),.3,.15))
# ağır top
yaz('agir',oda(mod([95,150,340],[.16,.10,.03],[1,.6,.3],.45)+lp(g(.45,.03),700),.3,.1))
# ── ortam döngüleri (stereo, dikişsiz) ──
def dongu(x,c=1.0):
    n=int(c*F); w=np.linspace(0,1,n)[:,None]; y=x[:-n].copy(); y[:n]=y[:n]*np.sqrt(w)+x[-n:]*np.sqrt(1-w); return y
S=22; N=int((S+1)*F); t=np.arange(N)/F
def st(a): return np.stack([a(),a()],1)
def ekle(x,y,t0,g,p): j=int(t0*F)%(N-len(y)-1); x[j:j+len(y),0]+=y*g*np.sqrt(.5-.5*p); x[j:j+len(y),1]+=y*g*np.sqrt(.5+.5*p)
# bahçe: dalga + kuş
e=(.45+.55*np.sin(2*np.pi*t/7.3)**2)[:,None]; x=st(lambda: lp(hp(r.standard_normal(N),120),1300))*.10*e+st(lambda: bp(r.standard_normal(N),1500,5000))*.022*e**2
for _ in range(15):
    f0=2600+1700*r.random(); y=np.zeros(int(.7*F)); m=r.integers(2,6)
    for k in range(m): q=T(.07+.05*r.random()); z=np.sin(2*np.pi*(f0*q+r.choice((-1,1))*(3000+5000*r.random())*q*q+22*np.sin(2*np.pi*30*q)/30))*np.sin(np.pi*q/q[-1])**2; j=int(k*.115*F); y[j:j+len(z)]+=z
    ekle(x,y,r.random()*S,.02+.03*r.random(),r.random()*1.6-.8)
yaz('ortam-bahce',dongu(x),.35,.001)
# fener: cırcır + çan
x=st(lambda: lp(r.standard_normal(N),420))*.05
for f,p,h in ((4300,-.6,15.),(4720,.5,13.),(3950,.1,17.)): a=(np.sin(2*np.pi*h*t)>.1)*(np.sin(2*np.pi*t/(2.1+p*.4)+p*9)>-.1); a=lp(a.astype(float),60); y=np.sin(2*np.pi*f*t)*a*.016; x[:,0]+=y*np.sqrt(.5-.5*p); x[:,1]+=y*np.sqrt(.5+.5*p)
for _ in range(16): f=r.choice([1046,1174,1318,1568,1760,2093]); ekle(x,mod([f,f*2.76,f*5.4],[.9,.35,.12],[1,.3,.12],1.9,.002),r.random()*S,.012+.014*r.random(),r.random()*1.6-.8)
yaz('ortam-fener',dongu(x),.32,.001)
# çatı: rüzgâr + uzak çan
e=(.5+.5*np.sin(2*np.pi*t/9.1+1)*np.sin(2*np.pi*t/5.3))[:,None]; x=st(lambda: lp(hp(r.standard_normal(N),90),600))*.11*(.5+e)+st(lambda: bp(r.standard_normal(N),500,900,3))*.05*e**2
for k in range(20): ekle(x,mod([2637,3520,5274],[.10,.08,.04],[1,.5,.3],.35),1+k*1.05+.05*r.random(),.008*(1 if k%4<3 else .4),.5)
yaz('ortam-cati',dongu(x),.33,.001)
