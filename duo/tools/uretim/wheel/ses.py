import librosa,numpy as np,soundfile as sf,subprocess,os,json
D='/tmp/duo-uretim/wheel/ses/'; O='web/assets/games/wheel/'; SR=44100
def cut(f,a,b,fi=.02,fo=.4,pk=.8):
    y,_=librosa.load(D+f+'.mp3',sr=SR,offset=a,duration=b-a); n=int(fi*SR); y[:n]*=np.linspace(0,1,n); n=int(fo*SR); y[-n:]*=np.linspace(1,0,n)**1.5; return y/np.abs(y).max()*pk
def out(n,y,q='3'):
    sf.write(D+n+'.wav',y,SR); subprocess.run(['ffmpeg','-y','-v','error','-threads','2','-i',D+n+'.wav','-c:a','libvorbis','-q:a',q,O+n+'.ogg'],check=True); print(n,round(len(y)/SR,2),os.path.getsize(O+n+'.ogg'))
rms=lambda y:np.sqrt((y**2).mean())
a=cut('478414',1.0,5.2,.08,1.6,1); a=np.tanh(a*2.2)*.7; out('alkis',a)
out('ooo',cut('264499',5.15,7.6,.05,.6)); out('off',cut('124996',.08,1.7,.03,.5)); out('sok',np.tanh(cut('264376',.25,1.9,.03,.7,1.2))*.8); out('gulus',cut('678670',.05,1.6,.02,.4)); out('trampet',cut('49306',.02,2.15,.05,.12,.7)); out('dit',cut('164089',.12,.95,.005,.12,.55))
rng=np.random.default_rng(3); t=lambda d:np.arange(int(d*SR))/SR
# mandal sesi: tahta + metal
x=t(.07); y=np.sin(2*np.pi*1450*x)*np.exp(-x*90)*.6+np.sin(2*np.pi*2630*x)*np.exp(-x*140)*.35+rng.normal(size=len(x))*np.exp(-x*420)*.5+np.sin(2*np.pi*320*x)*np.exp(-x*70)*.45; out('tik',y/np.abs(y).max()*.8)
# yarisma zili: iki parlak ton
def bell(f,d,k=5): x=t(d); return sum(np.sin(2*np.pi*f*m*x+i)*a*np.exp(-x*k*(1+.5*i)) for i,(m,a) in enumerate(((1,1),(2.0,.5),(3.01,.28),(4.2,.16))))
y=np.zeros(int(1.1*SR)); 
for f,at in((1046.5,0),(1318.5,.09),(1568,.18)): b=bell(f,1.1-at,4.5); i=int(at*SR); y[i:i+len(b)]+=b[:len(y)-i]
sq=np.sign(np.sin(2*np.pi*392*t(.16)))*.35*np.exp(-t(.16)*6); y[:len(sq)]+=sq; out('zil',y/np.abs(y).max()*.75)
# harf acilisi
y=bell(1318.5,.9,6)+.6*bell(1975.5,.9,7); y*=np.minimum(1,t(.9)/.004); out('harf',y/np.abs(y).max()*.6)
# muzik dongusu
y,_=librosa.load(D+'funk.mp3',sr=SR,mono=False); m=y.mean(0); o=librosa.onset.onset_strength(y=m,sr=SR,hop_length=512); tempo,beats=librosa.beat.beat_track(onset_envelope=o,sr=SR,hop_length=512,start_bpm=115,units='time'); print('tempo',tempo,len(beats),y.shape[1]/SR)
C=librosa.feature.chroma_cqt(y=m,sr=SR,hop_length=2048); M=librosa.feature.mfcc(y=m,sr=SR,hop_length=2048,n_mfcc=13); F=np.vstack([C/np.linalg.norm(C,axis=0,keepdims=True).clip(1e-6),M/200]); fr=lambda s:int(s*SR/2048)
best=[]
for i in range(16,60):
    for L in(128,160,192):
        if i+L+8>=len(beats): continue
        p,q=beats[i],beats[i+L]; w=fr(4); A=F[:,fr(p):fr(p)+w]; B=F[:,fr(q):fr(q)+w]
        if A.shape==B.shape: best.append((float(np.abs(A-B).mean()),i,L))
best.sort(); print(best[:5]); _,i,L=best[0]; p,q=int(beats[i]*SR),int(beats[i+L]*SR); xf=int(.06*SR); seg=y[:,p:q].copy(); w=np.linspace(0,1,xf); seg[:,:xf]=seg[:,:xf]*w+y[:,q:q+xf]*(1-w); seg=seg/np.abs(seg).max()*.85; sf.write(D+'loop.wav',seg.T,SR); print('dongu sn',seg.shape[1]/SR)
subprocess.run(['ffmpeg','-y','-v','error','-threads','2','-i',D+'loop.wav','-c:a','libvorbis','-q:a','2',O+'muzik.ogg'],check=True); print(os.path.getsize(O+'muzik.ogg'))
json.dump([{"what":"Müzik: Funky Chunk (kısaltılmış döngü)","author":"Kevin MacLeod (incompetech.com)","license":"CC BY 4.0","url":"https://incompetech.com/music/royalty-free/index.html?isrc=&Search=Funky+Chunk"},
{"what":"Alkış","author":"thaighaudio","license":"CC0 1.0","url":"https://freesound.org/s/478414/"},{"what":"Seyirci hayreti","author":"noah0189","license":"CC0 1.0","url":"https://freesound.org/s/264499/"},{"what":"Seyirci üzüntüsü","author":"phmiller42","license":"CC0 1.0","url":"https://freesound.org/s/124996/"},{"what":"Seyirci şaşkınlığı","author":"HowardV","license":"CC0 1.0","url":"https://freesound.org/s/264376/"},{"what":"Kısa gülüş","author":"mglennsound","license":"CC0 1.0","url":"https://freesound.org/s/678670/"},{"what":"Trampet","author":"FOSSA11","license":"CC0 1.0","url":"https://freesound.org/s/49306/"},{"what":"Yanlış sesi","author":"hypocore","license":"CC0 1.0","url":"https://freesound.org/s/164089/"},
{"what":"Çark, sahne, zil ve Mikro görselleri; zil, harf ve mandal sesleri","author":"DUO için üretildi (Blender, numpy)","license":"Özgün","url":""}],open(O+'CREDITS.json','w'),ensure_ascii=False,indent=1)
