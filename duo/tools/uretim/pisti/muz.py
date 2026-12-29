import numpy as np, soundfile as sf, subprocess, os
y=np.load('d.npy'); SR=44100; n=int(128*60/86*SR); m=int(.03*SR); L=y[:,:n].copy(); tail=y[:,n:n+m]; w=np.linspace(0,1,tail.shape[1]); L[:,:tail.shape[1]]=L[:,:tail.shape[1]]*w+tail*(1-w)
sf.write('m.wav',(L*.62).T,SR); O='web/assets/games/pisti/muzik.ogg'
subprocess.run(['nice','-n','10','ffmpeg','-v','error','-y','-threads','2','-i','m.wav','-c:a','libvorbis','-q:a','2.2',O],check=True); print(os.path.getsize(O)//1024)
