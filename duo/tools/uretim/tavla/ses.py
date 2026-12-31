import numpy as np, soundfile as sf, librosa, glob, subprocess, os
O='web/assets/games/tavla/'; SR=44100
def ld(f): y,_=librosa.load(f,sr=SR,mono=True); return y
def seg(y):
    on=librosa.onset.onset_detect(y=y,sr=SR,units='samples',backtrack=True,hop_length=128,delta=.12); return list(on)
def fade(y,a=30,b=900): y=y.copy(); y[:a]*=np.linspace(0,1,a); b=min(b,len(y)); y[-b:]*=np.linspace(1,0,b)**1.5; return y
def norm(y,p=.8): return y/np.abs(y).max()*p
def out(n,y): sf.write('/tmp/duo-uretim/tavla/snd/_'+n+'.wav',np.clip(y,-1,1),SR); subprocess.run(['ffmpeg','-v','error','-y','-i','_'+n+'.wav','-c:a','libvorbis','-q:a','3',O+n+'.ogg'],check=True)
hits=[]
for f in sorted(glob.glob('Holz*.flac'))+sorted(glob.glob('ken/Audio/die-throw*.ogg')):
    y=ld(f); on=seg(y); pk=np.abs(y).max()
    for i,o in enumerate(on):
        e=on[i+1] if i+1<len(on) else len(y); s=y[max(0,o-60):min(e,o+int(.17*SR))]
        if len(s)>.05*SR and np.abs(s).max()>.35*pk: hits.append((f,len(s)/SR,np.abs(s).max(),librosa.feature.spectral_centroid(y=s,sr=SR).mean(),s))
for h in hits: print(h[0][-26:],'%.3f %.2f %.0f'%h[1:4])
wood=[h for h in hits if 'Holz' in h[0]]; wood.sort(key=lambda h:-h[1]); 
for i,h in enumerate(wood[:4]): out('zar%d'%(i+1),fade(norm(h[4],.85)))
# salla: zarların avuçta tıkırtısı
k=0
for f in sorted(glob.glob('ken/Audio/dice-shake*.ogg')):
    y=ld(f); on=seg(y)
    for o in on:
        s=y[max(0,o-40):o+int(.09*SR)]
        if np.abs(s).max()>.6*np.abs(y).max() and k<4 and len(s)>.08*SR: k+=1; out('salla%d'%k,fade(norm(s,.6),30,1800))
print('salla',k)
rng=np.random.default_rng(4)
def tok(f0,dur=.16,sert=1.,low=.5,seed=0):
    r=np.random.default_rng(seed); n=int(dur*SR); t=np.arange(n)/SR; y=np.zeros(n)
    for m,a,d in ((1,1,.030),(1.83,.62,.021),(2.71,.45,.015),(3.94,.3,.010),(5.3,.18,.007)):
        y+=a*np.sin(2*np.pi*f0*m*(1+r.uniform(-.02,.02))*t+r.uniform(0,.6))*np.exp(-t/(d*(1.15 if m==1 else 1)))
    y*=sert; y+=low*np.sin(2*np.pi*(150+40*np.exp(-t/.01))*t)*np.exp(-t/.035)
    c=r.normal(size=n)*np.exp(-t/.0022); y+=.55*sert*np.convolve(c,np.ones(3)/3,'same')
    return y
chips=[ld(f) for f in sorted(glob.glob('ken/Audio/chip-lay*.ogg'))]
for i,(f0,s) in enumerate(((880,1),(960,.9),(815,1.05),(1040,.85))):
    y=tok(f0,.17,s,.6,i); c=chips[i%3]; c=c/np.abs(c).max(); o=seg(c); o=o[0] if o else 0; c=c[max(0,o-20):][:len(y)]; y=norm(y); y[:len(c)]+=.28*c; out('koy%d'%(i+1),fade(norm(y,.8),8,2200))
# kırma: sert çarpış + savrulan pul
n=int(.42*SR); y=np.zeros(n); a=norm(tok(720,.2,1.3,1.1,9)); y[:len(a)]+=a; b=norm(tok(1180,.12,1.1,.2,10)); p=int(.052*SR); y[p:p+len(b)]+=.62*b; b=norm(tok(990,.12,1,.2,11)); p=int(.135*SR); y[p:p+len(b)]+=.3*b; t=np.arange(n)/SR; y+=.8*np.sin(2*np.pi*(62+70*np.exp(-t/.02))*t)*np.exp(-t/.09); out('kir',fade(norm(y,.95),4,4000))
# toplama: yuvaya düşen pul
y=norm(tok(1260,.2,.8,.25,21)); z=norm(tok(1500,.1,.6,.1,22)); p=int(.06*SR); y[p:p+len(z)]+=.35*z; out('topla',fade(norm(y,.7),6,2500))
# diziliş şıkırtısı
n=int(1.0*SR); y=np.zeros(n)
for i in range(15): a=norm(tok(rng.uniform(780,1180),.12,1,.3,30+i))*rng.uniform(.35,.8); p=int((.02+.055*i+rng.uniform(0,.02))*SR); y[p:p+len(a)]+=a[:max(0,n-p)]
out('diz',fade(norm(y,.8),8,3000))
