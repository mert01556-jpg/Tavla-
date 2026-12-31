import librosa,numpy as np,sys
D='/tmp/duo-uretim/wheel/ses/'
for f in '478414 264499 124996 264376 678670 49306 164089 164088 547589'.split():
    y,sr=librosa.load(D+f+'.mp3',sr=22050); n=max(1,int(len(y)/20)); r=[np.sqrt((y[i:i+n]**2).mean()) for i in range(0,len(y)-n+1,n)]
    print(f,round(len(y)/sr,2),' '.join('%.2f'%x for x in r))
