import numpy as np, soundfile as sf, librosa, subprocess, os
SR=44100; O='web/assets/games/pisti/'; K='kz/Audio/'
def L(n,pitch=0):
    y,_=librosa.load(K+n+'.ogg',sr=SR,mono=True); return librosa.effects.pitch_shift(y,sr=SR,n_steps=pitch) if pitch else y
def trim(y,db=38): return librosa.effects.trim(y,top_db=db,frame_length=512,hop_length=128)[0]
def nrm(y,p=.8): return y/np.abs(y).max()*p
def fade(y,a=.002,r=.03): n=int(a*SR); m=int(r*SR); y=y.copy(); y[:n]*=np.linspace(0,1,n); y[-m:]*=np.linspace(1,0,m); return y
def mix(*p):
    n=max(int(t*SR)+len(y) for t,y in p); o=np.zeros(n)
    for t,y in p: i=int(t*SR); o[i:i+len(y)]+=y
    return o
def save(n,y,p=.8,q=4): sf.write('_t.wav',fade(nrm(y,p)),SR); subprocess.run(['ffmpeg','-v','error','-y','-threads','2','-i','_t.wav','-c:a','libvorbis','-q:a',str(q),O+n+'.ogg'],check=True); print(n,round(len(y)/SR,2),os.path.getsize(O+n+'.ogg')//1024,'KB')
T=lambda d:np.arange(int(d*SR))/SR
rng=np.random.default_rng(4)
def bum(d=.5,f0=150,f1=46,k=9): t=T(d); f=f1+(f0-f1)*np.exp(-t*28); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*k)
def hava(d,fc=(500,3500),k=0): # süpürülen gürültü
    n=int(d*SR); x=rng.normal(size=n); X=np.fft.rfft(x); 
    out=np.zeros(n); hop=512; win=np.hanning(1024)
    for i in range(0,n-1024,hop):
        u=i/n; c=fc[0]+(fc[1]-fc[0])*np.sin(u*np.pi); s=np.fft.rfft(x[i:i+1024]*win); fr=np.fft.rfftfreq(1024,1/SR); s*=np.exp(-((np.log2((fr+20)/c))**2)*1.6); out[i:i+1024]+=np.fft.irfft(s)
    return out*np.sin(np.linspace(0,np.pi,n))**1.3
def can(f,d=1.4,k=4.2): t=T(d); return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-t*k*(1+.5*i)) for i,(m,a) in enumerate([(1,1),(2.01,.45),(2.98,.3),(4.2,.16),(5.4,.1)]))
for i,n in enumerate(['card-slide-1','card-slide-3','card-slide-6']): save(f'kay{i+1}',trim(L(n)),.6)
for i,n in enumerate(['card-place-1','card-place-2','card-place-4']): save(f'koy{i+1}',trim(L(n)),.75)
save('topla',mix((0,nrm(trim(L('card-shove-2')),.7)),(.12,nrm(trim(L('card-shove-4')),.55))),.7)
save('yelpaze',trim(L('card-fan-1')),.6); save('karistir',trim(L('card-shuffle')),.7)
p1=nrm(trim(L('card-place-3',-3)),1)
save('vur',mix((0,p1*.8),(0,bum(.32,170,58,14)*.75)),.85)
save('pisti',mix((0,nrm(trim(L('card-place-1',-5)),1)*.7),(0,bum(.8,190,40,6.2)),(.0,nrm(hava(.5,(300,5000)))*.22),(.03,nrm(can(1318.5))*.16),(.09,nrm(can(1568))*.15),(.15,nrm(can(2093))*.15),(.21,nrm(can(2637))*.14)),.92)
save('vale',mix((0,nrm(hava(.34,(500,4200)))*.5),(.26,p1*.7),(.26,bum(.4,150,62,11)*.6),(.27,nrm(can(784,.9,5))*.16),(.33,nrm(can(1174.7,.9,5))*.16)),.85)
save('cevir',mix((0,nrm(hava(.16,(900,3800)))*.4),(.07,nrm(trim(L('card-slide-8')),.6))),.6)
save('jeton',trim(L('chip-lay-1')),.6); save('jeton2',trim(L('chips-stack-3')),.6)
# gerilim: yükselen davul tıkırtısı (blöf kararı)
g=[(i_t,bum(.16,120,64,26)*v) for i_t,v in ((sum(.34*.9**j for j in range(i)),.35+.04*i) for i in range(15))]
save('gerilim',mix(*g),.7)
save('cay',mix((0,nrm(can(3520,.7,8))*.5),(.13,nrm(can(3729,.6,9))*.4),(.24,nrm(can(3440,.8,7))*.5)),.45)
# yalan damgası
save('damga',mix((0,nrm(trim(L('card-place-3',-7)),1)*.7),(0,bum(.45,110,44,9)),(.02,nrm(hava(.2,(200,1500)))*.3)),.9)
# müzik: kesintisiz döngü (kuyruk başa karıştırılır)
y,_=librosa.load('desert.mp3',sr=SR,mono=False); y,ix=librosa.effects.trim(y,top_db=45); print('müzik',y.shape[1]/SR)
np.save('d.npy',y[:, :].astype(np.float32)); o=np.abs(y).mean(0); 
for s in range(0,int(y.shape[1]/SR),5): print(s,round(float(o[s*SR:(s+5)*SR].mean()),3),end=' | ')
