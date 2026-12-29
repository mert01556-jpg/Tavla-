import librosa,numpy as np,soundfile as sf,sys,os
D='web/assets/games/birds/';os.makedirs(D,exist_ok=True)
def go(f,bpm,b0,lo,hi,bars,name,peak):
    Y,sr=librosa.load(f,sr=44100,mono=False);m=librosa.to_mono(Y);bar=240/bpm;hop=512;S=librosa.power_to_db(librosa.feature.melspectrogram(y=m,sr=sr,hop_length=hop,n_mels=48))
    best=None
    for q in range(4):
        s=b0+q*60/bpm
        while s<hi:
            if s>=lo:
                for n in bars:
                    e=s+n*bar
                    if e+4*bar>m.size/sr: continue
                    w=int(4*bar*sr/hop);a=S[:,int(s*sr/hop):][:, :w];b=S[:,int(e*sr/hop):][:, :w];d=np.mean(np.abs(a-b))-n*.012
                    if best is None or d<best[0]:best=(d,s,n)
            s+=bar
    d,s,n=best;e=s+n*bar;print(name,best,e-s);i,j=round(s*sr),round(e*sr);fl=int(.12*sr);o=Y[:,i:j].copy();k=np.linspace(0,1,fl);o[:,-fl:]=o[:,-fl:]*np.cos(k*np.pi/2)+Y[:,i-fl:i]*np.sin(k*np.pi/2)
    r=np.sqrt(np.mean(o**2));o=np.clip(o*(peak/r),-.98,.98);sf.write(name+'.wav',o.T,sr);os.system(f'nice ffmpeg -v error -y -i {name}.wav -threads 2 -c:a libvorbis -q:a 2.2 {D}{name}.ogg');print(os.path.getsize(D+name+'.ogg'))
go('Ethernight Club.mp3',117,.232,16,130,(40,48),'ucus',.13)
go('Chase Pulse.mp3',144,.07,8,40,(32,40),'kovala',.13)
