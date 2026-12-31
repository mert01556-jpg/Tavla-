import librosa,numpy as np,sys
for n in sys.argv[1:]:
    y,sr=librosa.load(f'mus/{n}.mp3',sr=22050,mono=True); tp,b=librosa.beat.beat_track(y=y,sr=sr,units='time'); print(n,len(y)/sr,'bpm',tp,'rms dB',20*np.log10(np.sqrt((y**2).mean())))
    b=np.array(b); T=np.median(np.diff(b)); C=librosa.feature.chroma_cqt(y=y,sr=sr,hop_length=512); M=librosa.feature.mfcc(y=y,sr=sr,hop_length=512)[1:]; F=np.vstack([C/np.linalg.norm(C,axis=0),M/ (np.linalg.norm(M,axis=0)+1e-6)]); fr=lambda t:int(t*sr/512)
    best=[]
    for i in range(0,min(len(b),80)):
        for bars in (224,240,256,272,288,320):
            j=i+bars
            if j+17>=len(b): continue
            w=fr(8*T); a=F[:,fr(b[i]):fr(b[i])+w]; c=F[:,fr(b[j]):fr(b[j])+w]; best.append(((a*c).sum()/w/2,b[i],b[j],bars))
    best.sort(reverse=True); print(best[:4]); r=librosa.feature.rms(y=y,hop_length=22050*5)[0]; print(np.round(20*np.log10(r+1e-6)).astype(int))
