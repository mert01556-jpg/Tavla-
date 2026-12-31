import numpy as np,subprocess,librosa,sys
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
fs=sys.argv[2:];fig,ax=plt.subplots(len(fs)*2,1,figsize=(20,4.2*len(fs)*1.5))
for j,f in enumerate(fs):
    a=subprocess.run(['ffmpeg','-v','error','-i',f,'-t','200','-ac','1','-ar','22050','-f','f32le','-'],capture_output=True).stdout;s=np.frombuffer(a,np.float32)
    S=librosa.power_to_db(librosa.feature.melspectrogram(y=s,sr=22050,n_fft=2048,hop_length=2048,n_mels=96),ref=np.max);t=np.arange(S.shape[1])*2048/22050
    ax[2*j].pcolormesh(t,range(96),S,vmin=-60,vmax=0,cmap='magma');ax[2*j].set_title(f,loc='left');ax[2*j].set_xticks(range(0,int(t[-1]),10))
    C=librosa.feature.chroma_stft(y=s,sr=22050,n_fft=8192,hop_length=4096);ax[2*j+1].pcolormesh(np.arange(C.shape[1])*4096/22050,range(12),C);ax[2*j+1].set_xticks(range(0,int(t[-1]),10))
plt.tight_layout();plt.savefig(sys.argv[1],dpi=50)
