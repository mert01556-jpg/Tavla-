import numpy as np,subprocess,json; from scipy.signal import butter,sosfilt,fftconvolve
SR=44100; O='web/assets/games/battle/'; r=np.random.default_rng(3)
def oku(f,ss=0,t=None): 
    c=['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(t)] if t else [])+['-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-']; return np.frombuffer(subprocess.run(c,capture_output=True).stdout,'f4').reshape(-1,2).copy()
def yaz(a,ad,q=3,pk=.9,ext='ogg',br=None):
    if a.ndim==1: a=np.stack([a,a],1)
    a=a/np.abs(a).max()*pk; a=np.tanh(a*1.05)/np.tanh(1.05); cod=['-c:a','libvorbis','-q:a',str(q)] if ext=='ogg' else ['-c:a','libmp3lame','-b:a',br]
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-']+cod+[O+ad+'.'+ext],input=a.astype('f4').tobytes(),check=True); print(ad,round(len(a)/SR,2))
def bp(a,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),a,axis=0)
def lp(a,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),a,axis=0)
def T(d): return np.arange(int(d*SR))/SR
def nz(d): return r.normal(size=int(d*SR))
def rev(a,d=1.4,wet=.3,f=3500):
    n=lp(np.stack([nz(d),nz(d)],1),f)*np.exp(-T(d)/(d/5))[:,None]; n/=np.sqrt((n**2).sum(0)); a2=np.stack([a,a],1) if a.ndim==1 else a; w=np.stack([fftconvolve(a2[:,i],n[:,i]) for i in (0,1)],1); w[:len(a2)]*=wet; w[len(a2):]*=wet; w[:len(a2)]+=a2; return w
# deniz ortamı (döngü): su + rüzgâr
w=oku('dl/w/loop_water_02.ogg'); x=int(.6*SR); L=min(int(6.8*SR),len(w)-x); w=w[:L+x]; wn=np.stack([bp(nz(len(w)/SR+.1)[:len(w)],180,520) for _ in (0,1)],1)*(.6+.4*np.sin(2*np.pi*np.arange(len(w))/SR/6.8))[:,None]; a=w*1.0+wn*.32*np.abs(w).max(); k=np.linspace(0,1,x)[:,None]; a[:x]=a[:x]*np.sqrt(k)+a[L:L+x]*np.sqrt(1-k); a=a[:L]; yaz(a,'deniz',1,.5)
# müzik: Stormfront (120 bpm) → ölçü sınırında döngü
m=oku('dl/stormfront.mp3'); e=np.sqrt((m**2).mean(1)); n=SR*8; print('müzik 8 sn dilimleri',[round(float(np.sqrt((m[i*n:(i+1)*n]**2).mean())),3) for i in range(len(m)//n)]); np.save('m.npy',m.mean(1)[::20])
# vuruş ızgarası ve uygun döngü aralığı: 1/20 örnekleme, onset zarfı
from numpy.lib.stride_tricks import sliding_window_view as sw
x=m.mean(1); hop=441; f=np.abs(np.fft.rfft(sw(np.pad(x,(0,2048)),2048)[::hop]*np.hanning(2048))).astype('f4')
bands=np.stack([f[:,a:b].sum(1) for a,b in ((1,4),(4,10),(10,24),(24,60),(60,150),(150,400),(400,1000))],1); L=np.log1p(bands); on=np.maximum(0,np.diff(L,axis=0)).sum(1)
ac=[(round(100*60/lag,2),float((on[lag*4:]*on[:-lag*4]).mean()/ (on**2).mean())) for lag in range(40,70)]; print(max(ac,key=lambda q:q[1]))
fps=100
best=[]
for bars in (24,28,32,36,40):
    D=int(bars*2*fps)
    for s in range(0,len(L)-D-400,25): 
        a=L[s:s+300]; b=L[s+D:s+D+300]; best.append((float(np.abs(a-b).mean()),bars,s/fps,float(L[s:s+D].mean())))
best.sort(); print(best[:25])
