import numpy as np,librosa,soundfile as sf
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
fig,ax=plt.subplots(7,2,figsize=(20,22),gridspec_kw=dict(width_ratios=[3,1]))
for j,n in enumerate('menu calm mystery night adventure sky dream'.split()):
    y,sr=sf.read(f'loops/{n}.wav');q=sr//2;b=y[q:-q].mean(1)
    s=np.r_[b[-6*sr:],b[:6*sr]];S=librosa.power_to_db(librosa.feature.melspectrogram(y=s,sr=sr,n_fft=2048,hop_length=512,n_mels=100),ref=np.max)
    a=ax[j,0];a.pcolormesh(np.arange(S.shape[1])*512/sr-6,range(100),S,vmin=-65,vmax=0,cmap='magma');a.set_title(n,loc='left');a.set_xticks(range(-6,7));o=librosa.onset.onset_strength(y=s,sr=sr,hop_length=512);a.plot(np.arange(len(o))*512/sr-6,o/o.max()*40,'c',lw=.8)
    w=np.r_[b[-sr//5:],b[:sr//5]];ax[j,1].plot(np.arange(len(w))/sr-.2,w,lw=.5);ax[j,1].axvline(0,c='r',lw=.5)
plt.tight_layout();plt.savefig('seams.png',dpi=52)
