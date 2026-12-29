import numpy as np,subprocess,librosa
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
a=subprocess.run(['ffmpeg','-v','error','-i','dl/Frozen_Star.mp3','-ac','1','-ar','22050','-f','f32le','-'],capture_output=True).stdout;y=np.frombuffer(a,np.float32)
fig,ax=plt.subplots(4,1,figsize=(18,14))
for i in range(2):
    s=y[i*110*22050:(i+1)*110*22050];S=librosa.amplitude_to_db(np.abs(librosa.stft(s,n_fft=4096,hop_length=1024)),ref=30);t=np.arange(S.shape[1])*1024/22050+i*110
    ax[2*i].pcolormesh(t,librosa.fft_frequencies(sr=22050,n_fft=4096)[:500],S[:500],vmin=-70,vmax=0,cmap='magma');ax[2*i].set_yscale('symlog',linthresh=300);ax[2*i].set_xticks(range(i*110,(i+1)*110,5))
    C=librosa.feature.chroma_cqt(y=s,sr=22050,hop_length=1024);ax[2*i+1].pcolormesh(np.arange(C.shape[1])*1024/22050+i*110,range(12),C);ax[2*i+1].set_xticks(range(i*110,(i+1)*110,5));ax[2*i+1].set_yticks(range(12),'C C# D D# E F F# G G# A A# B'.split())
plt.tight_layout();plt.savefig('frozen.png',dpi=60)
