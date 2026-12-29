import glob,librosa,sys
for num in ('01','02','08','09','10'):
    p=[f for f in glob.glob('/tmp/duo-uretim/hockey/dl/crowd/*/*.mp3') if f' - {num} - ' in f][0]; y,_=librosa.load(p,sr=11025,mono=True); r=librosa.feature.rms(y=y,frame_length=11025,hop_length=11025)[0]; t,b=librosa.beat.beat_track(y=y,sr=11025); print(num,len(y)/11025,'tempo',t,' '.join('%d'%(v*1000) for v in r[:70]))
