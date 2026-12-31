# "Carefree" (Kevin MacLeod, CC-BY 4.0) → dikişsiz döngü: kendine en çok benzeyen iki anı bulur, kısaltır.  python dongu.py kaynak.mp3 cikti.ogg
import sys, subprocess, numpy as np
F=22050; x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar',str(F),'-f','f32le','-'],capture_output=True).stdout,np.float32)
n=2048; h=512; w=np.hanning(n); S=np.abs(np.array([np.fft.rfft(x[i:i+n]*w)[:400] for i in range(0,len(x)-n,h)])); S=np.log1p(S*4).reshape(len(S),40,10).mean(2); S-=S.mean(1,keepdims=True); S/=np.linalg.norm(S,axis=1,keepdims=True)+1e-9
k=F/h; W=int(5*k); best=(-1,0,0)
for a in range(int(2*k),int(45*k),2):
    A=S[a:a+W]
    for b in range(a+int(75*k),min(len(S)-W,a+int(125*k))):
        if abs((b-a)/k/2.5-round((b-a)/k/2.5))>.05: continue
        c=(A*S[b:b+W]).sum()/W
        if c>best[0]: best=(c,a,b)
c,a,b=best; a0=a*h; b0=b*h; q=x[a0:a0+F*3]; L=int(.05*F); cc=[(np.dot(q,x[b0+d:b0+d+len(q)])/np.linalg.norm(x[b0+d:b0+d+len(q)]),d) for d in range(-L,L)]; cc,d=max(cc); b0+=d; ls,le=a0/F,b0/F; print('benzerlik',c,cc/np.linalg.norm(q),'döngü',ls,le,le-ls)
bas=ls-.25; subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{bas:.6f}','-t',f'{le-bas+.4:.6f}','-i',sys.argv[1],'-af','volume=-1dB','-ar','44100','-c:a','libvorbis','-q:a','1.5','-map_metadata','-1',sys.argv[2]]); print('loopStart .25 loopEnd',round(.25+le-ls,6))
