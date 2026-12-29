import numpy as np, soundfile as sf, librosa, subprocess, os
from scipy.signal import butter, sosfilt, fftconvolve
SR=44100; R=np.random.default_rng(7); D='/tmp/duo-uretim/four/'; OUT='web/assets/games/four/'; B=D+'dl/bfh/bfh1_'
def flt(x,t,f,o=2): return sosfilt(butter(o,f,t,fs=SR,output='sos'),x,axis=0)
T=lambda d:np.arange(int(d*SR))/SR
def ld(n,g=1,tr=True,p=0):
    x,s=librosa.load(B+n+'.ogg',sr=SR,mono=True); 
    if tr: x,_=librosa.effects.trim(x,top_db=38)
    if p: x=librosa.resample(x,orig_sr=SR,target_sr=int(SR/2**(p/12)))
    return x/np.abs(x).max()*g
def ek(a,b,t=0):
    i=int(t*SR); n=max(len(a),i+len(b)); o=np.zeros(n); o[:len(a)]+=a; o[i:i+len(b)]+=b; return o
def modal(fs,ds,gs,d=1.0): 
    t=T(d); return sum(g*np.sin(2*np.pi*f*t+R.uniform(0,.3))*np.exp(-t/dd) for f,dd,g in zip(fs,ds,gs))
def env(x,a=.002,r=.05):
    n=len(x); e=np.ones(n); k=int(a*SR); e[:k]=np.linspace(0,1,k); k=int(r*SR); e[-k:]*=np.linspace(1,0,k); return x*e
def ir(d=1.6,dk=2.6,lo=300,hi=6500,seed=1):
    r=np.random.default_rng(seed); t=T(d); x=r.normal(size=(len(t),2))*np.exp(-t*dk*2)[:,None]; x[:int(.004*SR)]*=.2; x=flt(flt(x,'low',hi),'high',lo); return x/np.sqrt((x**2).sum(0))
def rev(x,w=.25,d=1.6,**k):
    if x.ndim==1: x=np.stack([x,x],1)
    i=ir(d,**k); y=np.stack([fftconvolve(x[:,c],i[:,c]) for c in(0,1)],1); o=np.zeros_like(y); o[:len(x)]+=x; return o+y*w
def yaz(n,x,pk=.85,q=4,mono=False):
    x=x-x.mean(0); x=x/np.abs(x).max()*pk; 
    if mono and x.ndim==2: x=x.mean(1); x=x/np.abs(x).max()*pk
    e=np.abs(x).max(1) if x.ndim==2 else np.abs(x); l=np.nonzero(e>.0015)[0][-1]+1; x=x[:l]; k=min(l,int(.02*SR)); f=np.linspace(1,0,k); x[-k:]*=f[:,None] if x.ndim==2 else f
    sf.write(D+'snd/'+n+'.wav',x,SR); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',D+'snd/'+n+'.wav','-c:a','libvorbis','-q:a',str(q),OUT+n+'.ogg'],check=True); print(n,round(len(x)/SR,2),os.path.getsize(OUT+n+'.ogg')//1024,'KB')
def sfx():
    # taş çarpması: cam gövde + gerçek kayıt + tok zemin
    for i,(b,g) in enumerate(((1450,1),(1620,.95),(1310,1))):
        m=modal([b,b*1.51,b*2.32,b*3.41,b*4.7],[.16,.10,.07,.045,.03],[1,.55,.42,.3,.18],.7)*.5
        low=modal([148-i*9,232],[.05,.035],[1,.5],.3); cl=flt(R.normal(size=int(.012*SR)),'band',(1800,7500))*np.exp(-T(.012)*330)
        x=ek(ek(env(m),env(low)*.95),cl*.6); x=ek(x,ld('glass_hit_0%d'%(1+i%2),.42,p=[0,2,-2][i])[:int(.35*SR)]); yaz('dus%d'%(i+1),x,.9,3)
    x=ek(env(modal([96,143,201,1180,1790],[.12,.09,.06,.12,.07],[1,.7,.5,.32,.2],.6)),ld('rock_hit_01',.5)); yaz('dip',x,.95,3)   # en alta vuran ilk taş
    yaz('sek',env(modal([2300,3480,4900],[.05,.035,.02],[1,.6,.35],.22)),.6,3)
    t=T(.36); x=flt(R.normal(size=len(t)),'band',(500,3200))*np.sin(np.pi*t/.36)**1.6; yaz('kay',x,.4,2)
    # bomba
    t=T(1.5); f=np.cumsum(70*np.exp(-t*7)+34)/SR; bm=np.sin(2*np.pi*f)*np.exp(-t*4.2); n=flt(R.normal(size=len(t)),'low',900)*np.exp(-t*6); x=np.tanh((bm*1.5+n*.8)*1.7); x=ek(x,ld('glass_breaking_03',.75),.015); x=ek(x,ld('glass_falling_02',.35),.16); yaz('bomba',rev(x,.3,1.3),.97,4)
    t=T(.75); x=sum(np.sin(2*np.pi*(1500+k*430)*t)*(np.sin(2*np.pi*(14+t*26)*t)>0)*.2 for k in(0,1)); x=flt(x,'low',6000)*np.linspace(.3,1,len(t)); yaz('fitil',x+flt(R.normal(size=len(t)),'high',4500)*.12,.35,2)
    # buz: çatırtılar + soğuk parıltı
    x=np.zeros(int(1.5*SR)); 
    for i in range(34): q=.02+.75*(i/34)**1.5+R.uniform(0,.02); c=modal([R.uniform(2600,8200) for _ in range(4)],[.018,.012,.03,.01],[1,.8,.5,.6],.09)*R.uniform(.15,.7); x=ek(x,env(c),q)
    t=T(1.4); sh=sum(np.sin(2*np.pi*f*t+k)*np.exp(-t*2.6)*np.minimum(1,t/.18) for k,f in enumerate((1760,2637,3520,5274)))*.09; x=ek(x,sh); x=ek(x,flt(R.normal(size=int(.7*SR)),'band',(3000,9500))*np.linspace(1,0,int(.7*SR))**2*.12); yaz('buz',rev(x,.35,1.8),.85,4)
    x=ek(ld('glass_breaking_05',.8)[:int(.8*SR)],env(modal([3100,4700,6200],[.09,.06,.04],[.6,.4,.3],.3)),.01); yaz('coz',x,.6,3)
    # ağır taş
    t=T(.9); f=np.cumsum(95*np.exp(-t*16)+41)/SR; x=np.sin(2*np.pi*f)*np.exp(-t*6.5)*1.3; x=np.tanh(ek(x,ld('rock_hit_01',.9,p=-5))*1.3); x=ek(x,ld('rock_falling_03',.35)[:int(.7*SR)],.05); yaz('agir',rev(x,.22,1.0),.97,4)
    # kaydırma: taş sürtünmesi, sonunda kilit
    t=T(.62); e=np.sin(np.pi*np.minimum(1,t/.60))**.7; x=flt(R.normal(size=len(t)),'band',(170,1500))*e*(.7+.3*np.sin(2*np.pi*23*t)); x=ek(x,ld('metal_hit_02',.55),.55); x=ek(x,env(modal([180,263],[.07,.05],[1,.6],.3))*1.3,.56); yaz('kaydir',rev(x,.18,.8),.85,3)
    # renk değiştir
    x=np.zeros(int(1.1*SR)); 
    for i,m in enumerate((69,73,76,81,85,88,93)): f=440*2**((m-69)/12); x=ek(x,env(modal([f,f*2.76,f*5.4],[.34,.12,.05],[1,.3,.12],.8))*.35,i*.045)
    yaz('renk',rev(x,.45,1.6),.7,4)
    # güç kazanıldı
    x=np.zeros(10)
    for i,m in enumerate((76,83,88)): f=440*2**((m-69)/12); x=ek(x,env(modal([f,f*2,f*3.01],[.4,.2,.1],[1,.4,.2],.9))*.5,i*.085)
    yaz('guc',rev(x,.4,1.5),.75,4)
    # üçlü: gergin iki nota
    x=np.zeros(10)
    for i,m in enumerate((69,75)): f=440*2**((m-69)/12); x=ek(x,env(modal([f,f*2.0,f*2.99,f*4.1],[.30,.2,.1,.05],[1,.5,.35,.15],.8))*.5,i*.12)
    yaz('uc',rev(x,.35,1.3),.6,4)
    # yıldırım
    t=T(1.3); x=np.zeros(len(t)); 
    for q in np.sort(R.uniform(0,.75,46)): k=int(q*SR); L=int(R.uniform(.002,.02)*SR); x[k:k+L]+=R.normal(size=L)*np.linspace(1,0,L)*R.uniform(.3,1)*(1-q)
    hum=np.sign(np.sin(2*np.pi*98*t))*.16*np.exp(-t*3)+np.sin(2*np.pi*(2200*np.exp(-t*5)+300)*t)*.2*np.exp(-t*7); x=flt(x,'high',700)+flt(hum,'low',2500); t2=T(1.3); f=np.cumsum(120*np.exp(-t2*10)+45)/SR; x=ek(x,np.sin(2*np.pi*f)*np.exp(-t2*4)*.8); yaz('simsek',rev(x,.35,1.9),.92,4)
    # tahta boşalıyor
    x=np.zeros(int(1.7*SR)); H=[ld('glass_hit_01',1),ld('glass_hit_02',1)]
    for i in range(30): q=.05+1.15*(i/30)**.85+R.uniform(0,.03); b=R.uniform(1000,2100); x=ek(x,env(modal([b,b*1.5,b*2.4],[.07,.05,.03],[1,.5,.3],.2))*R.uniform(.2,.5)*(1-.4*i/30),q); 
    for i in range(9): x=ek(x,H[i%2][:int(.3*SR)]*R.uniform(.12,.3),R.uniform(.1,1.1))
    x=ek(x,ld('rock_falling_05',.3)); yaz('bosalt',rev(x,.22,1.2),.8,4)
    x=ek(ld('metal_hit_04',.6),env(modal([210,330],[.05,.04],[1,.5],.2))); yaz('sur',x,.6,3)
def muzik():
    bpm=104; b=60/bpm; bars=12; n=int(round(bars*4*b*SR)); N=n*2; hz=lambda m:440*2**((m-69)/12)
    ch=[(57,64,67,71,72),(53,60,64,67,69),(60,64,67,71,74),(55,62,67,69,71)]*3; ch[9]=(50,60,65,69,72); ch[10]=(52,59,64,67,71); ch[11]=(52,59,64,68,71); root=[45,41,48,43]*3; root[9]=38; root[10]=40; root[11]=40
    def buf(): return np.zeros((N+SR*4,2))
    def put(o,x,t,g=1,pan=0): 
        i=int(t*SR); 
        if i>=N: return
        l=np.cos((pan+1)*np.pi/4)*1.2; r=np.sin((pan+1)*np.pi/4)*1.2; o[i:i+len(x),0]+=x*g*l; o[i:i+len(x),1]+=x*g*r
    def pluck(f,d=.9,br=.5): t=T(d); return env(np.sin(2*np.pi*f*t+br*1.6*np.exp(-t*9)*np.sin(2*np.pi*f*3.01*t))*np.exp(-t*(3.2+f/500)),.003,.05)
    def pad(f,d): t=T(d); x=sum(np.sin(2*np.pi*f*h*(1+dt)*t+ph)*a/h for h,a in((1,1),(2,.5),(3,.28)) for dt,ph in((-.0018,0),(.0021,1.3))); e=np.minimum(1,t/.7)*np.minimum(1,(d-t)/.9); return x*np.clip(e,0,1)*.2
    def bass(f,d,cut=700): t=T(d); x=2*((f*t)%1)-1; x=flt(x,'low',cut)+np.sin(2*np.pi*f*t)*.8; return env(x*np.exp(-t*2.2/d),.004,.03)
    def kick(): t=T(.32); f=np.cumsum(120*np.exp(-t*32)+47)/SR; return env(np.sin(2*np.pi*f)*np.exp(-t*11),.001,.03)
    def hat(d=.05,hp=7000): t=T(d); return flt(np.random.default_rng(int(d*9999)).normal(size=len(t)),'high',hp)*np.exp(-t*60/d*.05)
    def snap(): t=T(.16); return flt(R.normal(size=len(t)),'band',(1100,4200))*np.exp(-t*34)
    base,ten,dan=buf(),buf(),buf(); r=np.random.default_rng(3)
    mel=[(0,76),(1.5,79),(2.5,74),(4,72),(5.5,76),(6.5,69),(8,71),(9.5,74),(10.5,79),(12,74),(13,71),(14.5,67)]; mel2=[(0,81),(1.5,79),(3,76),(4,77),(6,72),(7,74),(8,76),(9.5,71),(11,67),(12,69),(13.5,71),(14.5,74)]; mel3=[(0,76),(1.5,79),(2.5,83),(4,81),(5.5,77),(7,74),(8,76),(10,71),(12,68),(13.5,71),(14.5,76)]
    for cyc in(0,1):
        for bar in range(bars):
            t0=(cyc*bars+bar)*4*b; c=ch[bar]
            for m in c[1:]: put(base,pad(hz(m),4*b+.9),t0,.34,(m%5-2)*.18)
            put(base,bass(hz(root[bar]),3.4*b,260),t0,.42)
            pat=[0,2,4,3,1,3,4,2]
            for i,k in enumerate(pat): put(base,pluck(hz(c[k]+12),.8,.5),t0+i*b/2,.16*(1.2 if i%4==0 else .85),(-.5,.5)[i%2])
            for i in range(4): put(base,hat(.04),t0+(i+.5)*b,.035,.3)
            put(base,kick(),t0,.30); put(base,snap(),t0+2*b,.07,-.1)
            # gerilim: susturulmuş bas nabzı, zil, pizzicato
            for i in range(8): put(ten,bass(hz(root[bar]+(12 if i in(3,6) else 0)),.42*b,900),t0+i*b/2,.30 if i%2==0 else .2)
            for i in range(16): put(ten,hat(.035,8000),t0+i*b/4,.05*(1.5 if i%4==2 else .8+.3*r.random()),.35*(-1)**i)
            for i,k in enumerate((1,2,4,2,1,2,3,2)): put(ten,pluck(hz(c[k]),.35,1.1),t0+(i*.5+.25)*b,.16,(-.6,.6)[i%2])
            put(ten,kick(),t0+2*b,.34); put(ten,kick(),t0+3.5*b,.24); put(ten,snap(),t0+b,.12,.1); put(ten,snap(),t0+3*b,.15,.1)
            # tehlike: dörtlük davul, koşan arpej, kalp atışı
            for i in range(4): put(dan,kick(),t0+i*b,.62); put(dan,hat(.09,6000),t0+(i+.5)*b,.12)
            for i in range(16): m=c[1+(i*3)%4]+12*(1+(i%4==3)); t=T(.22); x=flt(2*((hz(m)*t)%1)-1,'low',1500+900*np.sin(i/16*np.pi))*np.exp(-t*13); put(dan,env(x),t0+i*b/4,.13,.7*np.sin(i*1.3))
            for i in(0,2): put(dan,bass(hz(root[bar]-0),.9*b,1500),t0+i*b,.30)
            if bar%4==3: t=T(4*b); put(dan,flt(R.normal(size=len(t)),'band',(900,5000))*(t/t[-1])**2.5,t0,.10)
        for k,ml in enumerate((mel,mel2,mel3)):
            for q,m in ml: put(base,pluck(hz(m),1.6,.25),(cyc*bars+k*4)*4*b+q*b,.30,.12*np.sin(q))
    for nm,o,w,pk in(('muzik',base,.40,.62),('muzik-gergin',ten,.16,.50),('muzik-tehlike',dan,.18,.62)):
        y=rev(o,w,2.2,dk=1.7)[n:2*n]; pk2=np.abs(y).max(); y=np.tanh(y/pk2*1.15)/np.tanh(1.15)*pk
        sf.write(D+'snd/'+nm+'.wav',y,SR); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',D+'snd/'+nm+'.wav','-c:a','libvorbis','-q:a','2.5',OUT+nm+'.ogg'],check=True); d,_=sf.read(OUT+nm+'.ogg'); print(nm,n,len(d),round(n/SR,3),os.path.getsize(OUT+nm+'.ogg')//1024,'KB')
import sys
if 'm' in sys.argv: muzik()
else: sfx()
