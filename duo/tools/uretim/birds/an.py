import librosa,numpy as np,sys
for f in ('Ethernight Club.mp3','Chase Pulse.mp3'):
    y,sr=librosa.load(f,sr=22050,mono=True);t,b=librosa.beat.beat_track(y=y,sr=sr,units='time',tightness=400);r=librosa.feature.rms(y=y,hop_length=22050*4,frame_length=22050*4)[0]
    print(f,len(y)/sr,t,b[:4],np.round(np.polyfit(np.arange(len(b)),b,1),4),np.round(r,3))
