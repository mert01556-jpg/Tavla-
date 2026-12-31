import librosa,numpy as np,glob,os,sys,warnings;warnings.filterwarnings('ignore')
maj=np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88]);mi=np.array([6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17]);N='C C# D D# E F F# G G# A A# B'.split()
fs=sorted(glob.glob('dl/*.*'));k=int(sys.argv[1]);
for f in fs[k::2]:
    y,sr=librosa.load(f,sr=22050,duration=240);S=np.abs(librosa.stft(y,n_fft=2048,hop_length=512))
    H,Pc=librosa.decompose.hpss(S);c=librosa.feature.chroma_stft(S=S**2,sr=sr).mean(1);b=max((np.corrcoef(np.roll(t,i),c)[0,1],N[i]+m) for i in range(12) for t,m in((maj,''),(mi,'m')))
    on=librosa.onset.onset_detect(y=y,sr=sr);t=librosa.beat.beat_track(y=y,sr=sr)[0];cen=librosa.feature.spectral_centroid(S=S,sr=sr).mean()
    r=librosa.feature.rms(S=S)[0];n=int(10*sr/512);e=[f'{20*np.log10(r[i:i+n].mean()+1e-6):.0f}' for i in range(0,len(r)-n//2,n)]
    print(f'{os.path.basename(f)[:26]:26s} t{float(np.atleast_1d(t)[0]):4.0f} key {b[1]:3s}{b[0]:.2f} cen{cen:5.0f} on/s{len(on)/(len(y)/sr):4.1f} perc{(Pc**2).sum()/((Pc**2).sum()+(H**2).sum()):.2f} |',' '.join(e),flush=True)
