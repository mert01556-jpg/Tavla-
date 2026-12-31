import librosa,numpy as np,glob,os,sys,warnings,subprocess;warnings.filterwarnings('ignore')
import soundfile as sf
maj=np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88]);mi=np.array([6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17]);N='C C# D D# E F F# G G# A A# B'.split()
for n in sys.argv[1:]:
    f=glob.glob('dl/'+n+'*')[0]
    a=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','22050','-t','300','-f','f32le','-'],capture_output=True).stdout;y=np.frombuffer(a,np.float32);sr=22050
    S=np.abs(librosa.stft(y,n_fft=2048,hop_length=1024));c=librosa.feature.chroma_stft(S=S**2,sr=sr,hop_length=1024).mean(1)
    b=sorted([(np.corrcoef(np.roll(t,i),c)[0,1],N[i]+m) for i in range(12) for t,m in((maj,''),(mi,'m'))])[::-1][:2]
    cen=librosa.feature.spectral_centroid(S=S,sr=sr);fr=librosa.fft_frequencies(sr=sr);lo=(S[fr<150]**2).sum()/(S**2).sum()
    fl=np.maximum(0,np.diff(np.log1p(S*100),axis=1)).mean(0);r=np.sqrt((S**2).mean(0));k=int(10*sr/1024);e=[f'{20*np.log10(r[i:i+k].mean()+1e-6):.0f}' for i in range(0,len(r)-k//2,k)]
    print(f'{n[:22]:22s} {len(y)/sr:4.0f}s key {b[0][1]}/{b[1][1]} cen{cen.mean():5.0f} low{lo:.2f} flux{fl.mean():.3f} |',' '.join(e),flush=True)
