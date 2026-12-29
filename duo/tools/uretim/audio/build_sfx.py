import numpy as np,subprocess,os,sys
from scipy import signal as sg
import soundfile as sf
SR=48000;OUT='/home/user/Tavla-/duo/web/assets/sfx/';R=np.random.default_rng(11)
NN=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def hz(n):
    k=NN[n[0]];i=1
    if n[1] in '#b': k+=1 if n[1]=='#' else -1;i=2
    return 440*2**((k-9)/12+int(n[i:])-4)
class Mix:
    def __init__(s,d): s.x=np.zeros((int(d*SR),2))
    def add(s,y,t=0,g=1,pan=0):
        i=int(t*SR);y=np.asarray(y);n=min(len(y),len(s.x)-i)
        if n<=0:return s
        if y.ndim==1:
            a=(pan+1)*np.pi/4;y=np.stack([y*np.cos(a),y*np.sin(a)],1)*1.0
        if n<len(y): y=fade(y[:n],0,min(.12,n/SR*.4))
        s.x[i:i+n]+=y*g;return s
def tt(d): return np.arange(int(d*SR))/SR
def fade(y,a=.002,r=.02):
    y=y.copy();n=int(a*SR);m=int(r*SR);sh=(slice(None),)+(None,)*(y.ndim-1)
    if n: y[:n]*=(.5-.5*np.cos(np.linspace(0,np.pi,n)))[sh]
    if m: y[-m:]*=(.5+.5*np.cos(np.linspace(0,np.pi,m)))[sh]
    return y
def modal(f,parts,d,att=.0015,det=.0009):
    """parts: (oran, genlik, sönüm sn). Her mod hafifçe ikiye ayrılır → camsı vuru"""
    t=tt(d);L=np.zeros(len(t));Rr=np.zeros(len(t))
    for r,a,q in parts:
        if f*r>17000: continue
        e=a*np.exp(-t/q);p=R.uniform(0,6.28);dt=1+det*R.uniform(.5,1.5)
        s1=np.sin(2*np.pi*f*r*t);s2=np.sin(2*np.pi*f*r*dt*t+p*.15);L+=e*(s1*.75+s2*.35);Rr+=e*(s1*.35+s2*.75)
    return fade(np.stack([L,Rr],1),att,.03)
def bell(f,d=1.2,b=1):   # sıcak cam çan
    return modal(f,[(.5,.10,d*.35),(1,1,d*.33),(2.0,.34*b,d*.22),(3.01,.13*b,d*.13),(4.18,.10*b,d*.09),(6.7,.05*b,d*.05),(9.1,.02*b,d*.025)],d)
def glass(f,d=1.4,b=1):
    return modal(f,[(1,1,d*.3),(2.32,.30*b,d*.2),(4.25,.20*b,d*.11),(6.63,.10*b,d*.06),(9.38,.05*b,d*.035)],d,det=.0016)
def marimba(f,d=.45,b=1):
    y=modal(f,[(1,1,d*.28),(3.93,.26*b,d*.08),(9.6,.09*b,d*.03)],d,.001);n=int(.004*SR);c=sg.lfilter(*sg.butter(2,[900/(SR/2),5000/(SR/2)],'band'),R.standard_normal(n*3)*np.exp(-np.arange(n*3)/n));y[:len(c)]+=c[:,None]*.22*b;return y
def pluck(f,d=1.2,bright=.5):  # Karplus-Strong arp teli
    N=SR/f-.5;n=int(N);fr=N-n;exc=R.uniform(-1,1,n);exc=sg.lfilter([bright],[1,bright-1],exc);exc-=exc.mean();L=int(d*SR);x=np.zeros(L);x[:n]=exc
    g=.5**(1/(f*d*.28)) if d else .99
    a=np.zeros(n+3);a[0]=1;a[n]-=g*(1-fr)*.5;a[n+1]-=g*.5;a[n+2]-=g*fr*.5
    y=sg.lfilter([1],a,x);y=y/abs(y).max();return fade(y,.001,.05)
def pad(fs,d,a=.35,r=.8,cut=1800):
    t=tt(d);L=np.zeros(len(t));Q=np.zeros(len(t))
    for f in fs:
        for k in range(4):
            dt=2**(R.uniform(-7,7)/1200);ph=R.uniform(0,6.28);w=sum(np.sin(2*np.pi*f*dt*h*t+ph*h)/h**1.7 for h in range(1,7) if f*h<9000);p=R.uniform(0,1);L+=w*p;Q+=w*(1-p)
    e=np.minimum(1,t/a)**1.5*np.minimum(1,(d-t)/r).clip(0)**1.5;y=np.stack([L,Q],1)*e[:,None]/len(fs)/2.5;return sg.lfilter(*sg.butter(2,cut/(SR/2)),y,axis=0)
def noise(d,f0,f1,q=1.2,env=None,curve=1):
    """süpürülen bant geçiren hava"""
    t=tt(d);n=R.standard_normal((len(t),2));n=n*.6+n.mean(1,keepdims=True)*.6;u=(t/d)**curve;f=f0*(f1/f0)**u;out=np.zeros_like(n)
    for c in range(2):  # durum değişkenli süzgeç
        lo=ba=0.;x=n[:,c];o=out[:,c]
        for i in range(len(t)):
            g=2*np.sin(np.pi*min(f[i],SR/6)/SR);hi=x[i]-lo-ba/q;ba+=g*hi;lo+=g*ba;o[i]=ba
    if env is None: env=np.sin(np.pi*u)**1.6
    return out*env[:,None]/q
def thump(f0,f1,d,q=.03,h=.35):
    t=tt(d);ph=2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t/q))/SR;e=np.exp(-t/(d*.25));return fade((np.sin(ph)+h*np.sin(2*ph)*np.exp(-t/(d*.15))+h*.6*np.sin(3*ph)*np.exp(-t/(d*.1)))*e,.0015,.03)
def click(d=.012,lo=1500,hi=7000): 
    n=int(d*SR);return sg.lfilter(*sg.butter(2,[lo/(SR/2),hi/(SR/2)],'band'),R.standard_normal(n)*np.exp(-np.arange(n)/(n*.2)))
_ir={}
def rev(x,wet=.2,rt=.9,damp=5000,pre=.008,tail=None):
    k=(rt,damp,pre)
    if k not in _ir:
        t=tt(rt*1.3);n=R.standard_normal((len(t),2))*np.exp(-6.9*t/rt)[:,None]*np.minimum(1,t/.006)[:,None]
        n=sg.lfilter(*sg.butter(1,damp/(SR/2)),n,axis=0)*.7+sg.lfilter(*sg.butter(1,damp/3/(SR/2)),n,axis=0)*.6;n=sg.lfilter(*sg.butter(1,220/(SR/2),'high'),n,axis=0)
        for dl,g,c in((.0061,.5,0),(.0093,.42,1),(.0147,.36,1),(.0191,.3,0),(.0263,.22,0),(.0313,.18,1)): n[int(dl*SR),c]+=g*6
        n/=np.sqrt((n**2).sum()/2);_ir[k]=np.concatenate([np.zeros((int(pre*SR),2)),n])
    ir=_ir[k];w=np.stack([sg.fftconvolve(x[:,c],ir[:,c]) for c in range(2)],1);y=np.zeros_like(w);y[:len(x)]=x;y+=w*wet;return y
S={};C={}
def sfx(name,db,maxd=None,**rv):
    def d(fn): 
        x=fn();x=rev(x.x if isinstance(x,Mix) else x,**rv);S[name]=(x,db,maxd);return fn
    return d
# ——— arayüz ———
@sfx('tap',-23,.28,wet=.10,rt=.35)
def _(): return Mix(.16).add(marimba(hz('A5'),.15,.8)).add(glass(hz('A6'),.10,.5),0,.16)
@sfx('back',-23,.42,wet=.12,rt=.4)
def _(): return Mix(.3).add(marimba(hz('F#5'),.16,.7)).add(marimba(hz('B4'),.2,.7),.065,.95)
@sfx('pop',-21,.35,wet=.10,rt=.35)
def _():
    t=tt(.13);f=260+760*(t/.13)**1.7;b=np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*(t/.13)**.55)**1.4
    return Mix(.2).add(b,0,.9).add(glass(hz('D6'),.16,.6),.085,.25).add(click(.006),0,.12)
@sfx('tick',-27,.14,wet=.06,rt=.25)
def _(): return Mix(.07).add(modal(hz('D6')*1.5,[(1,.8,.012),(2.7,.45,.006),(.5,.4,.016)],.07,.0004)).add(click(.004,2500,9000),0,.25)
@sfx('ok',-20,1.0,wet=.2,rt=.8)
def _(): return Mix(.7).add(bell(hz('A5'),.6,.8),0,.75,-.2).add(bell(hz('D6'),.7,.8),.085,.95,.2).add(marimba(hz('D5'),.3,.5),.085,.3)
@sfx('bad',-20,.75,wet=.14,rt=.5,damp=2500)
def _():
    m=Mix(.5)
    for n,t,g in(('F4',0,.8),('D4',0,.45),('E4',.13,.85),('A3',.13,.5)): m.add(marimba(hz(n),.36,.35),t,g)
    return m.add(thump(150,92,.22),.13,.35)
@sfx('count',-20,.7,wet=.18,rt=.6)
def _(): return Mix(.45).add(marimba(hz('A4'),.35,.8),0,.9).add(bell(hz('A5'),.4,.6),0,.35)
@sfx('go',-16.5,1.7,wet=.26,rt=1.2)
def _():
    m=Mix(1.2).add(noise(.45,700,4200,1.2),0,.10)
    for i,n in enumerate(('D5','A5','D6','F#6')): m.add(bell(hz(n),1.1,.9),i*.012,.7-.1*i,[-.3,.3,-.1,.15][i])
    return m.add(thump(190,73,.35),0,.6).add(pluck(hz('D4'),1.,.6),0,.4)
@sfx('page',-25,.5,wet=.08,rt=.35)
def _():
    n=noise(.34,1300,3600,.9,curve=.7);t=tt(.34);fl=np.interp(t,np.linspace(0,.34,26),R.uniform(.25,1,26));e=np.exp(-((t-.10)/.05)**2)*.7+np.exp(-((t-.23)/.045)**2);return Mix(.38).add(n*(fl*e)[:,None]*1.3).add(click(.012,900,4000),.27,.25)
@sfx('swoosh',-26,.45,wet=.08,rt=.4)
def _():
    d=.26;u=tt(d)/d;return Mix(d).add(noise(d,500,2600,1.5,np.sin(np.pi*u**.7)**2,.8)).add(np.sin(2*np.pi*np.cumsum(hz('D4')*(1+u))/SR)*np.sin(np.pi*u)**2,0,.10)
@sfx('whoosh',-22,.95,wet=.14,rt=.7)
def _():
    d=.62;u=tt(d)/d;p=np.sin(np.pi*u**.62)**2.2;y=noise(d,230,3000,1.3,p,.75)+noise(d,120,900,1.1,p,.8)*.8;a=u*np.pi/2*.7+.24;return Mix(d).add(y*np.stack([np.cos(a),np.sin(a)],1)*1.3)
# ——— ödül ———
@sfx('coin',-20,.95,wet=.16,rt=.7)
def _(): return Mix(.65).add(bell(hz('B5'),.3,1.1),0,.7,-.15).add(bell(hz('E6'),.65,1.1),.07,.9,.15).add(modal(hz('E6')*2.76,[(1,.3,.05),(1.7,.2,.03)],.2),.07,.35)
@sfx('collect',-21,.8,wet=.18,rt=.7)
def _(): return Mix(.5).add(pluck(hz('D5'),.4,.7),0,.35).add(glass(hz('D6'),.45,.7),0,.65,-.2).add(glass(hz('A6'),.45,.6),.045,.5,.25)
@sfx('star',-18.5,1.7,wet=.28,rt=1.3)
def _():
    m=Mix(1.2).add(bell(hz('D6'),1.2,1),0,.9).add(bell(hz('A6'),1.,.7),.05,.5,.35).add(pluck(hz('D5'),.8,.6),0,.4)
    for i in range(7): m.add(glass(hz(['D7','E7','F#7','A7','B7'][R.integers(5)]),.4,.3),.09+i*.05,.16*(1-i*.09),R.uniform(-.8,.8))
    return m
@sfx('crystal',-20,1.9,wet=.3,rt=1.4,damp=7000)
def _(): return Mix(1.4).add(glass(hz('E6'),1.4,1.2),0,.85,-.15).add(glass(hz('B6'),1.1,.8),.012,.4,.3).add(modal(hz('E5'),[(1,.35,.3)],1.),0,.6)
@sfx('magic',-19.5,2.1,wet=.36,rt=1.5,damp=7000)
def _():
    m=Mix(1.5).add(pad([hz('D5'),hz('A5'),hz('E6')],1.3,.5,.7,5000),0,.35);sc=['D5','E5','F#5','A5','B5','D6','E6','F#6','A6','B6','D7','E7']
    for i in range(16): m.add(glass(hz(sc[min(11,max(0,int(i*.72+R.integers(-1,2))))]),.6,.5),.04*i+R.uniform(0,.012),.30+.012*i,np.sin(i*1.3)*.7)
    return m.add(noise(.9,1800,8000,1.),0,.05)
@sfx('unlock',-18,1.9,wet=.26,rt=1.2)
def _():
    m=Mix(1.4).add(click(.014,900,5000),0,.6).add(marimba(hz('D4'),.2,1),.004,.5).add(click(.012,1400,7000),.09,.5)
    for i,n in enumerate(('D5','F#5','A5','D6')): m.add(bell(hz(n),.9,.8),.13+i*.075,.62+.06*i,(-.4,.3,-.2,.2)[i])
    return m.add(pad([hz('D4'),hz('A4'),hz('F#5')],1.2,.2,.8,3000),.12,.3)
@sfx('win',-15.5,3.6,wet=.3,rt=1.7)
def _():
    m=Mix(2.8).add(pad([hz('D4'),hz('A4'),hz('D5'),hz('F#5')],2.7,.35,1.6,3200),.05,.62).add(thump(160,73.4,.5),0,.4)
    for i,n in enumerate(('D4','A4','D5','F#5','A5','D6')):
        t=i*.092;m.add(pluck(hz(n),1.6,.65),t,.55,-.5+i*.2).add(bell(hz(n)*2,1.2,.7),t,.26,.5-i*.2)
    m.add(bell(hz('D6'),1.8,.9),.60,.7,-.2).add(bell(hz('F#6'),1.7,.7),.615,.42,.25).add(bell(hz('A6'),1.5,.6),.63,.34)
    for i in range(12): m.add(glass(hz(['D7','E7','F#7','A7','A6','B6'][R.integers(6)]),.5,.3),.72+i*.075,.12*(1-i*.06),R.uniform(-.9,.9))
    return m
@sfx('lose',-19,2.6,wet=.3,rt=1.5,damp=3200)
def _():
    m=Mix(2.).add(pad([hz('B3'),hz('D4'),hz('F#4')],1.95,.3,1.2,1400),0,.55)
    for i,n in enumerate(('F#5','D5','C#5','B4')): m.add(pluck(hz(n),1.2,.35),i*.19,.44,(.2,-.2,.1,0)[i]).add(marimba(hz(n)/2,.5,.3),i*.19,.35)
    return m
@sfx('react',-21,.7,wet=.14,rt=.5)
def _():
    t=tt(.09);f=380+900*(t/.09)**1.5;m=Mix(.45).add(np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*(t/.09)**.6)**1.3,0,.6);return m.add(marimba(hz('F#5'),.25,.7),.05,.6,-.2).add(marimba(hz('B5'),.3,.7),.115,.75,.2).add(glass(hz('B6'),.25,.4),.115,.12)
@sfx('heart',-20,1.3,wet=.18,rt=.9)
def _():
    m=Mix(.95)
    for t,g in((0,1),(.17,.75)): m.add(thump(190,86,.28,.03,.8),t,.75*g).add(marimba(hz('D3'),.28,.3),t,.7*g).add(click(.03,180,900),t,.5*g)
    return m.add(bell(hz('F#5'),.7,.35),.17,.20,-.25).add(bell(hz('A5'),.7,.35),.19,.16,.25).add(pad([hz('D4'),hz('F#4'),hz('A4')],.8,.12,.55,1600),.1,.28)
# ——— dünya ———
@sfx('door',-20.5,1.8,wet=.24,rt=1.2,damp=2600)
def _():
    d=.75;u=tt(d)/d;gr=noise(d,190,330,1.8,np.sin(np.pi*u**.5)**.8);n=len(u);fl=np.interp(np.arange(n),np.linspace(0,n,34),R.uniform(.35,1,34));m=Mix(1.3).add(gr*fl[:,None],0,1.5)
    m.add(noise(d,700,1100,2.2,np.sin(np.pi*u)*fl**2),0,.18);return m.add(thump(210,88,.42,.03,.8),.68,.8).add(click(.05,220,1500),.68,1.6).add(marimba(hz('D3'),.5,.9),.68,.7).add(marimba(hz('A3'),.4,.6),.69,.35)
@sfx('key',-23,.8,wet=.14,rt=.5,damp=8000)
def _():
    m=Mix(.5)
    for i,t in enumerate((0,.045,.10,.135,.21,.27)): m.add(modal(R.uniform(2100,3400),[(1,.6,.05),(1.47,.5,.06),(2.09,.4,.04),(2.56,.3,.03),(3.9,.12,.015)],.25,.0006,.004),t,(.8,.5,1,.55,.6,.3)[i],R.uniform(-.5,.5))
    return m.add(bell(hz('A5'),.35,.4),.10,.3)
@sfx('thud',-20.5,.7,wet=.12,rt=.45,damp=2000)
def _(): return Mix(.42).add(thump(260,96,.36,.022,.8),0,.8).add(click(.045,200,1700),0,1.7).add(marimba(hz('D3'),.25,.6),0,.6)
# ——— perdeli örnekler: tone/chime ———
@sfx('_chime5',-19.5,1.7,wet=.24,rt=1.2)
def _(): return Mix(1.3).add(bell(hz('D5'),1.3,1),0,.9).add(pluck(hz('D5'),.9,.55),0,.28)
@sfx('_chime6',-19.5,1.5,wet=.24,rt=1.2)
def _(): return Mix(1.1).add(bell(hz('D6'),1.1,.9),0,.9).add(glass(hz('D6'),.8,.6),0,.22)
def aw(x):  # A ağırlıklı en yüksek 120 ms RMS
    z,p,k=[0]*4,[-2*np.pi*20.6]*2+[-2*np.pi*107.7,-2*np.pi*737.9]+[-2*np.pi*12194]*2,(2*np.pi*12194)**2*10**.1
    y=sg.sosfilt(sg.zpk2sos(*sg.bilinear_zpk(z,p,k,SR)),x,axis=0)
    e=(y**2).mean(1);n=int(.12*SR);e=np.r_[e,np.zeros(n)];return 10*np.log10(np.convolve(e,np.ones(n)/n,'valid').max()+1e-12)
only=sys.argv[1:]
for n,(x,db,md) in S.items():
    if md: x=x[:int(md*SR)]
    e=np.abs(x).max(1)/abs(x).max();last=np.nonzero(e>.0012)[0][-1];x=x[:last+1];x=fade(x,0,min(.12,len(x)/SR*.3))
    x=sg.sosfilt(sg.butter(2,45/(SR/2),'high',output='sos'),x,axis=0);g=10**((db-aw(x))/20);x=x*g;pk=abs(x).max()
    if pk>.8: x=np.where(abs(x)>.55,np.sign(x)*(.55+.3*np.tanh((abs(x)-.55)/.3)),x)
    if only and n not in only: continue
    sf.write(f'sfx/{n}.wav',x,SR,subtype='PCM_24');subprocess.run(['ffmpeg','-y','-v','error','-i',f'sfx/{n}.wav','-c:a','libvorbis','-q:a','4','-map_metadata','-1',OUT+n+'.ogg'],check=True)
    print(f'{n:9s} {len(x)/SR:.2f}s peak {abs(x).max():.2f} (raw {pk:.2f}) A{db} {os.path.getsize(OUT+n+".ogg")}')
