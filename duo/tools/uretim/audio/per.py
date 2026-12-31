import soundfile as sf,numpy as np,subprocess
L={'adventure':3649881,'night':3770550,'menu':3326400}
def cc(z,N):
    a=11025;w=8820;x=z[a-w:a+w];y=z[a+N-w:a+N+w];return (x*y).sum()/np.sqrt((x*x).sum()*(y*y).sum())
for n,N in L.items():
    y,_=sf.read(f'loops/{n}.wav');r=[f'wav {cc(y[:,0],N):.5f}']
    for br in ('96k','112k'):
        subprocess.run(['ffmpeg','-y','-v','error','-i',f'loops/{n}.wav','-c:a','libmp3lame','-b:a',br,'-compression_level','0','_t.mp3']);d=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','_t.mp3','-f','f32le','-ar','44100','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
        m=min(len(d),len(y));e=d[:m]-y[:m];r.append(f'{br}: seam {cc(d[:,0],N):.4f} SNR {10*np.log10((y[:m]**2).sum()/(e**2).sum()):.1f}dB')
    print(n,r)
