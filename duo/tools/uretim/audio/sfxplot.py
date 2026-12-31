import numpy as np,librosa,soundfile as sf,glob
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
fs=sorted(glob.glob('sfx/*.wav'));fig,ax=plt.subplots(7,8,figsize=(26,22),gridspec_kw=dict(height_ratios=[1,1]*3+[1]));ax=ax.T.ravel() if 0 else ax.ravel()
for i,f in enumerate(fs):
    y,sr=sf.read(f);y=y.mean(1);y=np.r_[y,np.zeros(4000)];D=librosa.amplitude_to_db(np.abs(librosa.stft(y,n_fft=1024,hop_length=128)),ref=np.max)
    a=ax[2*i];a.pcolormesh(np.arange(D.shape[1])*128/sr,librosa.fft_frequencies(sr=sr,n_fft=1024),D,vmin=-70,vmax=0,cmap='magma');a.set_yscale('symlog',linthresh=500);a.set_ylim(0,20000);a.set_title(f[4:-4]);ax[2*i+1].plot(np.arange(len(y))/sr,y,lw=.4);ax[2*i+1].set_ylim(-.9,.9)
plt.tight_layout();plt.savefig('sfx.png',dpi=48)
