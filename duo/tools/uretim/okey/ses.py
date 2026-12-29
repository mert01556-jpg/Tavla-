# Okey sesleri: fildişi taş tıkırtısı (kipsel sentez) + Kenney CC0 zar/jeton katmanları
import numpy as np, soundfile as sf, librosa, subprocess, os
SR=44100; O='web/assets/games/okey/'; K='../../pisti/snd/kz/Audio/'; os.makedirs(O,exist_ok=True)
R=np.random.default_rng(11); T=lambda d:np.arange(int(d*SR))/SR
def L(n,p=0): y,_=librosa.load(K+n+'.ogg',sr=SR,mono=True); y=librosa.effects.trim(y,top_db=38,frame_length=512,hop_length=128)[0]; return librosa.effects.pitch_shift(y,sr=SR,n_steps=p) if p else y
def nrm(y,p=1): return y/np.abs(y).max()*p
def mix(*p):
    n=max(int(t*SR)+len(y) for t,y in p); o=np.zeros(n)
    for t,y in p: i=int(t*SR); o[i:i+len(y)]+=y
    return o
def save(n,y,p=.8,q=4,r=.02):
    y=nrm(y,p); m=int(r*SR); y[-m:]*=np.linspace(1,0,m); sf.write('_t.wav',y,SR); subprocess.run(['ffmpeg','-v','error','-y','-threads','2','-i','_t.wav','-c:a','libvorbis','-q:a',str(q),O+n+'.ogg'],check=True); print(n,round(len(y)/SR,2),os.path.getsize(O+n+'.ogg')//1024,'KB')
def bp(y,lo,hi):
    Y=np.fft.rfft(y); f=np.fft.rfftfreq(len(y),1/SR); Y*=1/(1+(lo/(f+1))**4)/(1+(f/hi)**4); return np.fft.irfft(Y,len(y))
def tik(f0=2300,d=.16,sert=1.0,agir=.3,seed=0):
    """melamin/fildişi taş vuruşu: kısa darbe + birkaç çabuk sönen kip + hafif gövde"""
    r=np.random.default_rng(seed); t=T(d); y=np.zeros(len(t))
    for m,a,k in ((1,1,62),(1.57,.75,80),(2.31,.55,105),(3.12,.32,140),(4.4,.18,190)): f=f0*m*(1+r.normal()*.012); y+=a*np.sin(2*np.pi*f*t+r.uniform(0,6))*np.exp(-t*k/sert)
    n=bp(r.normal(size=len(t)),1800,9000)*np.exp(-t*420); y=y*.6+nrm(n)*.75
    y+=agir*np.sin(2*np.pi*(210+120*np.exp(-t*60))*t)*np.exp(-t*48); a=int(.0006*SR); y[:a]*=np.linspace(0,1,a); return nrm(y)
def ahsap(d=.22,f=170,k=22,v=1): t=T(d); return v*(np.sin(2*np.pi*f*t)*np.exp(-t*k)+.5*np.sin(2*np.pi*f*2.6*t)*np.exp(-t*k*1.8)+.3*nrm(bp(R.normal(size=len(t)),200,1400))*np.exp(-t*60))
def can(f,d=1.4,k=4.2): t=T(d); return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-t*k*(1+.5*i)) for i,(m,a) in enumerate([(1,1),(2.01,.45),(2.98,.3),(4.2,.16),(5.4,.1)]))
def bum(d=.5,f0=150,f1=46,k=9): t=T(d); f=f1+(f0-f1)*np.exp(-t*28); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*k)
def sur(d,lo,hi): n=int(d*SR); e=np.sin(np.linspace(0,np.pi,n))**.8; x=nrm(bp(R.normal(size=n),lo,hi)); lfo=1+.35*np.sin(np.linspace(0,60*d,n)+R.uniform(0,6)); return x*e*lfo
# ıstakaya konan taş: tık + ahşap
for i,f in enumerate((2250,2420,2080,2600)): save(f'koy{i+1}',mix((0,tik(f,.14,1,.25,i)*.9),(.004,ahsap(.14,230+i*16,34)*.42),(.031+.006*i,tik(f*1.12,.08,.7,.1,i+9)*.22)),.72)
# masaya (çuhaya) atılan taş: daha tok, küçük sekme
for i,f in enumerate((1880,2010,1760)): save(f'at{i+1}',mix((0,tik(f,.18,1.15,.7,20+i)),(0,bum(.2,170,75,20)*.75),(.062+.012*i,tik(f*1.05,.1,.8,.25,30+i)*.34),(.112+.01*i,tik(f*1.08,.07,.7,.2,40+i)*.13)),.85)
# çekme: taşın istiften sıyrılması
for i in range(2): save(f'cek{i+1}',mix((0,sur(.13,1400+300*i,6500)*.32),(.10,tik(2480+160*i,.1,.8,.15,50+i)*.62)),.6)
save('kay',mix((0,sur(.11,900,4200)*.5),(.07,tik(2700,.07,.6,.05,61)*.28)),.42)
# dağıtma: hızlanan tıkırtı dizisi
p=[];t=0
for i in range(29): p.append((t,tik(1900+R.uniform(0,900),.12,.9,.3,70+i)*R.uniform(.45,.9))); t+=.052*(1.25-.5*np.sin(i/29*np.pi))+R.uniform(-.008,.008)
save('dagit',mix(*p),.7,3)
# karıştırma: masada çalkalanan yüzlerce taş
p=[(0,sur(1.7,500,3800)*.30)]
for i in range(150): u=R.beta(1.6,1.6); p.append((u*1.55,tik(R.uniform(1500,3200),.07,.7,.2,200+i)*R.uniform(.08,.5)))
for a in ('chips-handle-3','chips-handle-6','dice-shake-2'): p.append((R.uniform(0,.5),nrm(L(a,-3))*.28))
save('karistir',mix(*p),.68,3)
# otomatik dizme: ardışık şıkırtı
save('diz',mix(*[(i*.034+R.uniform(0,.008),tik(2100+i*70,.09,.8,.12,400+i)*(.5+.4*np.sin(i/9*np.pi))) for i in range(10)]),.6)
# bitiş vuruşu: taş göstergeye çarpar, masa inler, altın çınlama
save('bit',mix((0,tik(1650,.3,1.6,1,500)),(0,bum(.9,200,38,5.5)*1.15),(0,ahsap(.5,96,9)*.7),(.02,nrm(L('dice-throw-1',-6))*.25),(.10,nrm(can(1174.7))*.13),(.17,nrm(can(1568))*.13),(.24,nrm(can(1975.5))*.13),(.31,nrm(can(2349.3))*.14)),.95)
save('okey',mix((0,sur(.5,600,7000)*.22),(.05,nrm(can(1568,1.2,4))*.2),(.12,nrm(can(1975.5,1.2,4))*.2),(.19,nrm(can(2637,1.4,3.4))*.22),(.26,nrm(can(3136,1.4,3.2))*.16)),.6)
save('grup',mix((0,tik(2600,.1,.8,.1,601)*.4),(.02,nrm(can(1318.5,.5,9))*.35),(.09,nrm(can(1975.5,.7,7))*.32)),.5)
save('goster',mix((0,tik(1900,.2,1.2,.7,611)*.9),(.03,nrm(can(987.8,.9,6))*.25),(.12,nrm(can(1480,1,5))*.25)),.7)
save('yanlis',mix((0,tik(1500,.2,1.1,.8,621)),(.13,tik(1350,.2,1.1,.8,622)*.7),(.05,nrm(sum(np.sin(2*np.pi*f*T(.5))*np.exp(-T(.5)*7) for f in (196,207.7)))*.5)),.7)
save('cay',mix((0,nrm(can(3520,.7,8))*.5),(.13,nrm(can(3729,.6,9))*.4),(.24,nrm(can(3440,.8,7))*.5)),.45)
k=lambda v:mix((0,bum(.22,72,46,16)*v),(.17,bum(.2,64,42,18)*v*.7)); save('kalp',mix((0,k(1)),(.86,k(1))),.75)
