# Müzik: "Marty Gots a Plan" (Kevin MacLeod, incompetech.com, CC BY 4.0) → dikişsiz döngü. python muz.py girdi.mp3 çıktı.ogg ; döngü noktalarını yazar
import sys,numpy as np,librosa,soundfile as sf,subprocess
y,sr=librosa.load(sys.argv[1],sr=44100,mono=False); m=y.mean(0); hop=1024
S=librosa.power_to_db(librosa.feature.melspectrogram(y=m,sr=sr,hop_length=hop,n_mels=64),top_db=60); S=(S-S.mean(1,keepdims=True)); w=int(5*sr/hop); F=sr/hop
E=librosa.feature.rms(y=m,hop_length=hop)[0]; en=[]; A=range(int(3*F),int(70*F),6); 
def vec(i): v=S[:,i-w//2:i+w//2].ravel(); return v/np.linalg.norm(v)
B=np.arange(int(95*F),int(160*F),2); VB=np.stack([vec(i) for i in B]).astype(np.float32)
for a in A:
    s=VB@vec(a).astype(np.float32); j=int(s.argmax()); en.append((float(s[j]),a,int(B[j])))
en.sort(reverse=True); print([(round(s,3),round(a/F,2),round(b/F,2)) for s,a,b in en[:8]])
s,a,b=en[0]; a*=hop; b*=hop; n=sr//2; x=m[a-n:a+n]; L=4096; seg=m[b-n-L:b+n+L]; c=np.correlate(seg,x,'valid'); b+=int(c.argmax())-L; print('döngü',a/sr,b/sr,'uyum',c.max()/np.linalg.norm(x)/np.linalg.norm(m[b-n:b+n]))
f=int(.35*sr); t=np.linspace(0,1,f); o=y[:,:b].copy(); o[:,b-f:]=y[:,b-f:b]*np.sqrt(1-t)+y[:,a-f:a]*np.sqrt(t); o=np.concatenate([o,y[:,a:a+sr//5]],1); o*=.86/np.abs(o).max(); sf.write('_m.wav',o.T,sr); subprocess.run(['ffmpeg','-y','-loglevel','error','-i','_m.wav','-c:a','libvorbis','-b:a','72k',sys.argv[2]])
