import numpy as np, soundfile as sf, subprocess, os
from scipy.signal import butter,lfilter,fftconvolve
SR=44100; rg=np.random.default_rng(8); O='web/assets/games/pool/'
def bp(x,a,b,o=2): B,A=butter(o,[a/(SR/2),b/(SR/2)],'band'); return lfilter(B,A,x)
def lp(x,a,o=2): B,A=butter(o,a/(SR/2)); return lfilter(B,A,x)
def oda(x,sec=.35,wet=.12,hc=5000):
    n=int(SR*sec); ir=rg.normal(size=n)*np.exp(-np.arange(n)/SR*18); ir=lp(ir,hc); ir[:int(.004*SR)]=0
    for d,g in((.007,.5),(.013,.35),(.021,.25)): ir[int(d*SR)]+=g*6
    ir/=np.sqrt((ir**2).sum()); y=np.concatenate([x,np.zeros(n-1)]); return y+wet*fftconvolve(x,ir)
def kaydet(n,x,peak=.8,fade=.02):
    x=x/np.abs(x).max()*peak; f=int(fade*SR); x[-f:]*=np.linspace(1,0,f); sf.write(f'snd/{n}.wav',x,SR); subprocess.run(['ffmpeg','-y','-v','error','-i',f'snd/{n}.wav','-c:a','libvorbis','-q:a','3',O+n+'.ogg'],check=True)
def mod(fs,ds,gs,T,ph=0):
    t=np.arange(int(T*SR))/SR; return sum(g*np.sin(2*np.pi*f*t+ph)*np.exp(-t/d) for f,d,g in zip(fs,ds,gs))
def darbe(T,d,a,b): t=np.arange(int(T*SR))/SR; return bp(rg.normal(size=len(t)),a,b)*np.exp(-t/d)
# top topa: fenolik reçine, kısa ve parlak "tık"
for i,(f0,s) in enumerate([(2550,1),(2720,1.04),(2410,.96),(2630,1.02)]):
    x=mod([f0,f0*1.73,f0*2.61,f0*3.4,820*s],[.0075,.005,.0032,.002,.010],[1,.75,.55,.35,.28],.09); x+=darbe(.09,.0011,2500,14000)*1.6
    x[:int(.0004*SR)]*=np.linspace(0,1,int(.0004*SR)); kaydet(f'tik{i+1}',oda(x,.28,.10))
# açılış: üst üste binen onlarca tık + alt gövde
x=np.zeros(int(.5*SR))
for k in range(34):
    a=int((rg.exponential(.028) if k else 0)*SR); f0=rg.uniform(2200,3000); y=mod([f0,f0*1.73,f0*2.6],[.007,.005,.003],[1,.7,.5],.07)+darbe(.07,.001,2500,14000)*1.4; g=np.exp(-a/SR/.06)*rg.uniform(.4,1); e=min(len(x),a+len(y)); x[a:e]+=y[:e-a]*g
x[:int(.12*SR)]+=mod([150,240,420],[.03,.02,.012],[1.6,1,.7],.12); kaydet('kiris',oda(x,.5,.16),.9)
# istaka vuruşu: deri uç
x=mod([310,560,980,1650],[.016,.012,.007,.004],[1,.8,.55,.3],.12)+darbe(.12,.003,900,5000)*.9; kaydet('istaka',oda(x,.25,.08))
# bant: yumuşak lastik + çuha
for i,f in enumerate((96,108)):
    x=mod([f,f*1.9,f*3.1],[.045,.026,.014],[1,.55,.25],.22)+lp(darbe(.22,.012,120,1800),1400)*1.1; kaydet(f'bant{i+1}',oda(x,.25,.07,2500))
# cep: deri çanağa düşüş, ardından kanalda yuvarlanma
for i in range(2):
    x=np.zeros(int(.95*SR)); a=mod([128,205,330],[.05,.035,.02],[1,.7,.4],.25)+lp(darbe(.25,.018,150,2600),2200)*1.2; x[:len(a)]+=a
    for d,g in((.085+.01*i,.5),(.15+.013*i,.32),(.205,.2)): b=mod([1180+90*i,2050,175],[.006,.004,.03],[.7,.4,.9],.1); k=int(d*SR); x[k:k+len(b)]+=b*g
    t=np.arange(len(x))/SR; yu=bp(rg.normal(size=len(x)),180,900)*np.clip((t-.12)/.15,0,1)*np.exp(-np.clip(t-.3,0,9)/.17)*(1+.5*np.sin(2*np.pi*(17-6*t)*t)); x+=yu*.16; kaydet(f'cep{i+1}',oda(x,.3,.1,3500),.85,.08)
# tebeşir
x=np.zeros(int(.62*SR))
for a,b in((.0,.16),(.2,.15),(.4,.17)): n=int(b*SR); k=int(a*SR); e=np.sin(np.pi*np.arange(n)/n)**.7; x[k:k+n]+=bp(rg.normal(size=n),2600,8200)*e*(1+.4*np.sin(np.arange(n)/SR*2*np.pi*95))
kaydet('tebesir',oda(x,.2,.05),.45,.05)
# lamba tıkırtısı + şalter
x=np.zeros(int(.2*SR)); a=mod([1900,3100,760],[.004,.003,.008],[1,.6,.8],.05); x[:len(a)]+=a; x[int(.05*SR):int(.05*SR)+len(a)]+=a*.6; kaydet('salter',oda(x,.2,.1),.6)
# mırr
t=np.arange(int(1.5*SR))/SR; e=np.clip(t/.15,0,1)*np.clip((1.5-t)/.3,0,1)*(.65+.35*np.sin(2*np.pi*1.4*t-1.2)); pul=(np.maximum(0,np.sin(2*np.pi*25.5*t))**6); x=lp(rg.normal(size=len(t)),700)*pul*e+.5*mod([51,102,153],[9,9,9],[1,.6,.3],1.5)[:len(t)]*pul*e; kaydet('mirr',x,.6,.1)
