import numpy as np, librosa, soundfile as sf, subprocess, os
y=np.load('b.npy'); SR=44100; m=y.mean(0); d=librosa.resample(m,orig_sr=SR,target_sr=11025); sr=11025; W=int(3*sr); best=[]
for s in np.arange(1.0,30,.8592):
    i=int(s*sr); a=d[i:i+W]; a=a/np.linalg.norm(a)
    lo=int((s+62)*sr); hi=int((s+105)*sr); seg=d[lo:hi+W]; n=len(seg)+W; c=np.fft.irfft(np.fft.rfft(seg,n)*np.conj(np.fft.rfft(a,n)),n)[:hi-lo]; cs=np.concatenate([[0],np.cumsum(seg**2)]); e=np.sqrt(cs[W:W+hi-lo]-cs[:hi-lo])+1e-6; q=c/e; k=int(q.argmax()); best.append((q[k],s,(lo+k-i)/sr))
best.sort(reverse=True); print(best[:6]); _,s,l=best[0]
i=int(s*SR); W=int(1*SR); a=m[i:i+W]; j0=i+int(l*SR)-40; c=[np.dot(a,m[j0+k:j0+k+W]) for k in range(80)]; j=j0+int(np.argmax(c)); n=j-i; x=int(.06*SR); L_=y[:,i:i+n].copy(); w=np.linspace(0,1,x); L_[:,:x]=L_[:,:x]*w+y[:,j:j+x]*(1-w)
sf.write('m.wav',(L_/np.abs(L_).max()*.8).T,SR); O='web/assets/games/words/muzik.ogg'; subprocess.run(['ffmpeg','-v','error','-y','-threads','2','-i','m.wav','-c:a','libvorbis','-q:a','1',O],check=True); print(n/SR,os.path.getsize(O)//1024,'KB')
