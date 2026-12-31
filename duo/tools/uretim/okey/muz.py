import numpy as np, soundfile as sf, subprocess, os
y=np.load('b.npy'); SR=44100; n=int(160*.8*SR); m=int(.05*SR); o=int(.046*SR); L=y[:,o:o+n].copy(); tail=y[:,o+n:o+n+m]; w=np.linspace(0,1,m); L[:,:m]=L[:,:m]*w+tail*(1-w)
sf.write('m.wav',(L*.8).T,SR); O='web/assets/games/okey/muzik.ogg'
subprocess.run(['nice','-n','10','ffmpeg','-v','error','-y','-threads','2','-i','m.wav','-c:a','libvorbis','-q:a','2',O],check=True); print(os.path.getsize(O)//1024, 'KB')
