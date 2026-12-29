import librosa,numpy as np,glob,sys,warnings,subprocess,json;warnings.filterwarnings('ignore')
def load(f,sr,ch):
    a=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(ch),'-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout;return np.frombuffer(a,np.float32).reshape(-1,ch)
for arg in sys.argv[1:]:
    n,t0,t1,lmin,lmax=arg.split(',');t0,t1,lmin,lmax=map(float,(t0,t1,lmin,lmax))
    f=glob.glob('dl/'+n+'*')[0];sr=22050;y=load(f,sr,1)[:,0];H=512;fps=sr/H
    S=np.abs(librosa.stft(y,n_fft=4096,hop_length=H));M=librosa.power_to_db(librosa.feature.melspectrogram(S=S**2,sr=sr,n_mels=48));C=librosa.feature.chroma_stft(S=S,sr=sr,norm=2)
    M=(M-M.mean(1,keepdims=True))/20; on=np.maximum(0,np.diff(M,axis=1,prepend=M[:,:1])).sum(0);on=on/on.std()/2
    F=np.vstack([M,C*1.5,on[None]*2]).T; W=int(2.5*fps); T=len(F); best=[]
    end=min(T-W-2,int(t1*fps))
    for L in range(int(lmin*fps),int(lmax*fps)):
        a0=max(W,int(t0*fps)); a1=end-L
        if a1<=a0: continue
        d=((F[a0-W:a1+W]-F[a0-W+L:a1+W+L])**2).mean(1);cs=np.cumsum(np.r_[0,d]);w=(cs[2*W:]-cs[:-2*W])/(2*W);w=w[:a1-a0]
        i=int(w.argmin());best.append((w[i],a0+i,L))
    best.sort();out=[]
    for b in best:
        if all(abs(b[1]-o[1])>20 or abs(b[2]-o[2])>4 for o in out): out.append(b)
        if len(out)>=6: break
    base=np.median([b[0] for b in best])
    print(n,f'median {base:.3f}')
    for s,a,L in out:
        # refine
        A=int(a*H);Bn=int((a+L)*H);w=int(1.0*sr);r=int(.06*sr);seg=y[A-w:A+w];cc=[(np.dot(seg,y[Bn+k-w:Bn+k+w])/(np.linalg.norm(seg)*np.linalg.norm(y[Bn+k-w:Bn+k+w])+1e-9),k) for k in range(-r,r,1)];c,k=max(cc)
        print(f'  {s:.3f} A={A/sr:.3f} B={(Bn+k)/sr:.4f} L={(Bn+k-A)/sr:.3f} corr={c:.2f}',flush=True)
