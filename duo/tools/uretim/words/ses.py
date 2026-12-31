# Kelime sesleri: fildişi/bambu taş tıkırtısı (kipsel sentez) + CC0 ahşap ve jeton katmanları
import numpy as np, soundfile as sf, librosa, subprocess, os
SR=44100; O='web/assets/games/words/'; K='../../pisti/snd/kz/Audio/'; W='wm/'
R=np.random.default_rng(23); T=lambda d:np.arange(int(d*SR))/SR
def L(p,st=0): y,_=librosa.load(p+'.ogg',sr=SR,mono=True); y=librosa.effects.trim(y,top_db=36,frame_length=512,hop_length=128)[0]; return librosa.effects.pitch_shift(y,sr=SR,n_steps=st) if st else y
nrm=lambda y,p=1:y/np.abs(y).max()*p
def mix(*p):
    n=max(int(t*SR)+len(y) for t,y in p); o=np.zeros(n)
    for t,y in p: i=int(t*SR); o[i:i+len(y)]+=y
    return o
def save(n,y,p=.8,q=4,r=.03):
    y=nrm(y,p); m=int(r*SR); y[-m:]*=np.linspace(1,0,m); sf.write('_t.wav',y,SR); subprocess.run(['ffmpeg','-v','error','-y','-threads','2','-i','_t.wav','-c:a','libvorbis','-q:a',str(q),O+n+'.ogg'],check=True); print(n,round(len(y)/SR,2),os.path.getsize(O+n+'.ogg')//1024,'KB')
def bp(y,lo,hi): Y=np.fft.rfft(y); f=np.fft.rfftfreq(len(y),1/SR); Y*=1/(1+(lo/(f+1))**4)/(1+(f/hi)**4); return np.fft.irfft(Y,len(y))
def tok(f0,d=.22,govde=.8,seed=0):
    """bambu gövdeli taşın taş yuvaya oturması: tok gövde + parlak tepe"""
    r=np.random.default_rng(seed); t=T(d); y=np.zeros(len(t))
    for m,a,k in((1,1,34),(1.93,.6,55),(2.74,.42,80),(4.1,.25,120),(5.9,.12,170)): f=f0*m*(1+r.normal()*.015); y+=a*np.sin(2*np.pi*f*t+r.uniform(0,6))*np.exp(-k*t)
    y+=govde*np.sin(2*np.pi*f0*.27*t)*np.exp(-26*t); nz=bp(r.normal(size=len(t)),1800,8000); y+=.5*nrm(nz)*np.exp(-420*t); y[:20]*=np.linspace(0,1,20); return y
def cin(fs,d=1.2,k=4.5,dl=.06):
    n=int((d+dl*len(fs))*SR); y=np.zeros(n)
    for i,f in enumerate(fs):
        t=T(d); s=sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-k*q*t) for m,a,q in((1,1,1),(2.0,.35,1.6),(3.01,.18,2.4),(5.4,.08,4))); s[:60]*=np.linspace(0,1,60); j=int(i*dl*SR); y[j:j+len(s)]+=s
    return y
for i,(f,s) in enumerate(((880,1),(940,2),(1010,3),(830,4))): save(f'koy{i+1}',mix((0,tok(f,.24,.9,s)),(.002,.35*nrm(L(W+f'wood_hit_0{i+2}'))[:int(.16*SR)])),.82)
save('kal1',mix((0,.6*tok(1500,.10,.15,9)),(0,.3*nrm(L(K+'chip-lay-1',5))[:int(.07*SR)])),.5); save('kal2',mix((0,.6*tok(1690,.10,.15,10)),(0,.3*nrm(L(K+'chip-lay-2',5))[:int(.07*SR)])),.5)
save('karistir',mix(*[(t,a*tok(f,.12,.4,20+i)) for i,(t,a,f) in enumerate([(0,.7,1100),(.05,.9,1240),(.11,.8,980),(.15,1,1320),(.21,.8,1080),(.26,.9,1200),(.33,1,940),(.40,.6,1150)])],(0,.5*nrm(L(K+'chips-handle-3',-2)))),.7)
save('torba',mix((0,.7*nrm(L(K+'dice-grab-1',-3))),(.10,.5*tok(1150,.12,.4,31)),(.18,.5*tok(1290,.12,.4,32)),(.27,.6*tok(1010,.12,.4,33))),.6)
save('kilit',mix((0,nrm(L(W+'wood_close_02',-3))[:int(.35*SR)]*.8),(0,.9*tok(420,.35,1.3,41)),(.01,.35*cin((1174.7,1760),.7,6,.03))),.85)
save('patla',mix((0,1.1*nrm(bp(R.normal(size=int(.9*SR)),30,420)*np.exp(-6*T(.9)))),(0,.9*np.sin(2*np.pi*(62-28*T(.6)/.6)*T(.6))*np.exp(-5*T(.6))),(0,.5*nrm(L(W+'wood_breaking_02',-4))),(.07,.4*nrm(L(K+'chips-collide-2')))),.92)
save('buz',mix((0,.5*cin((2637,3136,3951,4699),.7,8,.045)),(.0,.35*nrm(bp(R.normal(size=int(.6*SR)),3500,12000)*np.exp(-7*T(.6))*np.linspace(.2,1,int(.6*SR))))),.6)
save('durt',mix((0,nrm(L(W+'wood_hit_06',2))[:int(.14*SR)]),(.13,.9*nrm(L(W+'wood_hit_06',3))[:int(.16*SR)])),.8)
save('yanlis',mix((0,.8*tok(330,.2,1,51)),(.12,.8*tok(277,.26,1,52))),.7)
save('yedi',mix((0,.9*cin((587.3,740,880,1174.7,1480,1760,2349.3),1.5,3.4,.075)),(.52,.6*cin((587.3,880,1174.7),1.8,2.4,.0)),*[(i*.075,.35*tok(900+i*70,.12,.5,60+i)) for i in range(7)]),.85)
save('altin',mix((0,cin((1174.7,1480,1760,2349.3),1.0,4.2,.055))),.62)
save('miknatis',mix((0,.8*nrm(np.sin(2*np.pi*np.cumsum(180+900*(T(.42)/.42)**2)/SR)*np.linspace(.1,1,len(T(.42)))*(1+.4*np.sin(2*np.pi*28*T(.42))))),(.42,1.0*tok(1250,.18,.8,71)),(.42,.5*nrm(L(W+'metal_hit_02'))[:int(.3*SR)])),.6)
