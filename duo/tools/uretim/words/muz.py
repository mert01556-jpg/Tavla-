import numpy as np, librosa, soundfile as sf, subprocess, os
y,sr=librosa.load('dl/bossa.mp3',sr=44100,mono=False); print(y.shape[1]/sr); m=y.mean(0); t,b=librosa.beat.beat_track(y=m[:sr*150],sr=sr); print(t,librosa.frames_to_time(b,sr=sr)[:12]); np.save('b.npy',y.astype(np.float32))
