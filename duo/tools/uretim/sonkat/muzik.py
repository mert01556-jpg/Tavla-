# Son Kat müziği: katman katman gerilen bir döngü (D hicaz, 100 bpm) + otel lobisi tangosu + kısa işaret ezgileri. Çalgılar FluidR3 GM (MIT).
import numpy as np, subprocess, soundfile as sf, sys, os
from scipy.signal import fftconvolve, butter, sosfilt
S='/tmp/duo-uretim/v21-sonkat'; SR=44100; rng=np.random.default_rng(7)
class P:
    def __init__(s,bpm): s.e=[]; s.b=60/bpm; s.ch={}
    def alet(s,ad,prog,bank=0,vol=100,pan=64):
        c=len(s.ch); c=c+1 if c>=9 else c; s.ch[ad]=c
        if bank==128: c=9; s.ch[ad]=9
        s.e+= [(0,'p',c,prog,0 if bank!=128 else 1),(0,'c',c,7,vol),(0,'c',c,10,pan)]
    def n(s,ad,t,nota,sure,v,hum=.006):
        c=s.ch[ad]; t0=max(0,t*s.b+rng.normal(0,hum)); v=int(np.clip(v+rng.normal(0,3),1,127)); s.e+=[(t0,'n',c,nota,v),(t0+sure*s.b,'f',c,nota,0)]
    def cc(s,ad,t,k,v): s.e.append((t*s.b,'c',s.ch[ad],k,int(v)))
    def cal(s,vurus):
        s.e.sort(key=lambda x:(x[0],'pcfn'.index(x[1]))); open(S+'/out/o.txt','w').write('\n'.join('%.5f %s %d %d %d'%x for x in s.e)); d=vurus*s.b
        subprocess.run([S+'/py/rend',S+'/dl/sf/FluidR3_GM.sf2',S+'/out/o.txt',S+'/out/o.raw',str(d)],check=True); return np.fromfile(S+'/out/o.raw','<f4').reshape(-1,2).astype(np.float64)
def ir(sn,parlak=.5):
    n=int(sn*SR); t=np.arange(n)/SR; x=rng.normal(0,1,(n,2))*np.exp(-6.9*t/sn)[:,None]; x[:int(.012*SR)]*=np.linspace(0,1,int(.012*SR))[:,None]
    sos=butter(1,[180,1500+5000*parlak],'band',fs=SR,output='sos'); x=sosfilt(sos,x,axis=0); return x/np.sqrt((x**2).sum(0))
def oda(x,sn=1.6,m=.25,parlak=.5): r=ir(sn,parlak); y=np.stack([fftconvolve(x[:,c],r[:,c])[:len(x)] for c in (0,1)],1); return x+y*m
def yaz(ad,x,mono=False,tepe=.86,q=2,rms=None):
    x=x.copy(); 
    if rms: x*=rms/np.sqrt((x**2).mean())
    x=np.tanh(x*1.05)/1.05; m=np.abs(x).max(); 
    if m>tepe: x*=tepe/m
    if mono: x=x.mean(1)
    sf.write(S+'/out/'+ad+'.wav',x,SR); subprocess.run(['ffmpeg','-v','error','-y','-i',S+'/out/'+ad+'.wav','-c:a','libvorbis','-q:a',str(q),S+'/out/'+ad+'.ogg'],check=True); print(ad,len(x)/SR,os.path.getsize(S+'/out/'+ad+'.ogg')//1024,'KB',round(20*np.log10(np.sqrt((x**2).mean())),1),'dB')
def dongu(p,vurus,**k): # iki tur çal, ikinciyi al: kuyruk başa sarar
    f=lambda x:oda(x,**k); x=f(p.cal(vurus*2)); n=int(round(vurus*p.b*SR)); return x[n:2*n]
D=38 # re
HIC=[0,1,4,5,7,8,10] # hicaz
def kat(ad,vurus,kur,mono,**k):
    r=k.pop('rms',.09); p=P(100); kur(p,0); kur(p,vurus); yaz(ad,dongu(p,vurus,**k),mono,rms=r)
# akor yürüyüşü (16 ölçü): Dm-ish hicaz: D | D | Eb | D | Gm | D | Eb C | D ...
KOK=[0,0,1,0,5,5,1,0, 0,0,8,7,5,1,0,0]
def zemin(p,o):
    if not o: p.alet('bas',32,vol=118); p.alet('piz',45,vol=70,pan=50); p.alet('vib',11,vol=62,pan=80); p.alet('saat',115,vol=48,pan=30)
    for b in range(16):
        k=KOK[b]; t=o+b*4
        for i,(u,d,v) in enumerate([(0,0,104),(1.5,0,70),(2,7 if k!=1 else 7,84),(3,12,72),(3.5,10 if k in(0,5) else 11,64)]): p.n('bas',t+u,D-10+k+d if False else 26+k+d,.42,v)
        for i in range(8):
            if i%2: p.n('piz',t+i*.5,[62,66,69,66][i//2]+(1 if k==1 else 0 if k in(0,5) else 0) if k!=5 else [62,67,70,67][i//2],.2,42+(i==7)*14)
        if b%4==0:
            for j,nn in enumerate([74,78,81] if k in(0,) else [74,79,82]): p.n('vib',t+j*.08,nn,3.4,46)
        if b%4==3: p.n('vib',t+2,75,1.6,40); p.n('vib',t+3,74,2,38)
        for i in range(4): p.n('saat',t+i,76 if i%2 else 71,.1,58 if i==0 else 40,.001)
def vurmali(p,o):
    if not o: p.alet('dav',40,128,vol=100); p.alet('tom',117,vol=80); p.alet('tef',116,vol=60)
    for b in range(8):
        t=o+b*4
        # düm - tek tek - düm - tek (maksum) fırça setiyle
        for u,nn,v in [(0,36,100),(1,38,54),(1.5,38,66),(2,36,84),(3,38,74),(3.5,38,38 if b%2 else 58)]: p.n('dav',t+u,nn,.2,v)
        for i in range(8): p.n('dav',t+i*.5,42,.1,30+(i%2)*16)
        p.n('dav',t+2.75,46 if b%4==3 else 42,.2,36)
        if b%2: p.n('tom',t+3.25,46,.3,52); p.n('tom',t+3.75,43,.3,66)
        if b==7:
            for i in range(8): p.n('dav',t+2+i*.25,45-i//2*2+2,.2,48+i*6)
def yayli(p,o):
    if not o: p.alet('trem',44,vol=78,pan=40); p.alet('stac',48,vol=74,pan=88); p.alet('cel',42,vol=88,pan=58)
    for b in range(8):
        t=o+b*4; k=[0,0,1,1,5,5,1,0][b]
        ak=[62,66,69] if k==0 else [63,67,70] if k==1 else [62,67,70]
        for nn in ak: p.n('trem',t,nn,3.9,58+b*3)
        for i in range(16): p.n('stac',t+i*.25,[ak[0],ak[2],ak[1],ak[2]][i%4]+12*(i%8==0),.14,50+(i%4==0)*26)
        for i in range(8): p.n('cel',t+i*.5,26+12+k+[0,0,7,0,0,1,0,-1][i],.3,72+(i%2==0)*14)
def ezgi(p,o):
    if not o: p.alet('kla',71,vol=104,pan=56); p.alet('tru',59,vol=70,pan=84); p.alet('ney',73,vol=40,pan=40)
    # klarnet: hicaz, soru-cevap
    s=[(0,1.5,69),(1.5,.5,70),(2,.5,69),(2.5,.5,67),(3,1,66),(4,2.5,69),(6.5,.5,67),(7,.5,66),(7.5,.5,63),
       (8,1,67),(9,.5,66),(9.5,.5,63),(10,1.5,66),(11.5,.5,63),(12,3,62),
       (32,1,74),(33,.5,75),(33.5,.5,74),(34,.5,72),(34.5,.5,70),(35,1,69),(36,.5,70),(36.5,.5,72),(37,2,74),(39,.33,72),(39.33,.33,70),(39.66,.34,69),
       (40,1.5,70),(41.5,.5,69),(42,.5,67),(42.5,.5,66),(43,1,67),(44,1,69),(45,.5,67),(45.5,.5,66),(46,.5,63),(46.5,.5,66),(47,1,63),
       (48,.75,67),(48.75,.25,69),(49,1,70),(50,.5,69),(50.5,.5,67),(51,1,66),(52,1,63),(53,.5,66),(53.5,.5,67),(54,.5,66),(54.5,.5,63),(55,1,66),(56,5,62)]
    for t,d,n in s:
        p.n('kla',o+t,n,d*.95,84+(d>1)*8,.012)
        if d>=1.5: # titreşim
            for i in range(8): p.cc('kla',o+t+d*.4+i*d*.07,1,int(20+50*i/8))
            p.cc('kla',o+t+d,1,0)
    for t,d,n in [(16,.5,74),(16.5,.25,75),(17,.5,74),(18.5,.5,69),(19,1.5,70),(20.5,.5,74),(21,.25,75),(21.5,.5,78),(22,2,75),(26,.5,70),(26.5,.5,69),(27,1.5,66),(28,.25,66),(28.5,.25,67),(29,2.5,69),(60,.5,74),(60.5,.25,75),(61,2,74)]: p.n('tru',o+t,n,d*.9,74,.012)
def gerilim(p,o):
    if not o: p.alet('tim',47,vol=110); p.alet('tai',116,vol=96); p.alet('pir',58,vol=70); p.alet('kont',43,vol=100)
    for b in range(8):
        t=o+b*4; k=[0,0,1,1,5,5,1,0][b]
        for i in (0,.5): p.n('tai',t+i,36,.4,96 if i==0 else 64); p.n('tai',t+2+i,36,.4,84 if i==0 else 56)
        for i in range(8): p.n('kont',t+i*.5,26+k,.3,92-(i%2)*24)
        if b in(1,3,5,7): p.n('pir',t+3.5,38+k+(1 if b==7 else 0),.4,84); p.n('pir',t+3.5,45+k,.4,74)
        if b in(3,7):
            for i in range(16): p.n('tim',t+2+i*.125,38,.12,30+i*5)
        p.n('tim',t,38+k,.8,88)
def lobi():
    # 1930'lar otel tangosu: akordeon, piyano, keman, kontrbas. La minör, 116
    p=P(116); V=64
    for o in (0,V):
        if not o: p.alet('ako',21,vol=88,pan=48); p.alet('pi',0,vol=74,pan=74); p.alet('ke',40,vol=84,pan=88); p.alet('ba',32,vol=104)
        ak={'Am':(45,[57,60,64]),'E7':(40,[56,59,62]),'Dm':(38,[57,62,65]),'F':(41,[57,60,65]),'B':(47,[57,59,63]),'G':(43,[55,59,62]),'C':(48,[55,60,64])}
        yol='Am Am Dm E7 E7 E7 Am Am Dm G C F Dm E7 Am Am'.split()
        for b,c in enumerate(yol):
            t=o+b*4; kk,u=ak[c]; p.n('ba',t,kk-12 if kk>43 else kk,.8,92); p.n('ba',t+1.5,kk-12+7 if kk>43 else kk+7,.4,66); p.n('ba',t+2,kk-12 if kk>43 else kk,.7,84); p.n('ba',t+3,kk-12+7 if kk>43 else kk+7,.7,78)
            for i in (0,1,2,3):
                for x in u: p.n('pi',t+i,x,.22,56 if i%2 else 68)
            p.n('pi',t+3.5,u[2]+12,.2,46)
        m=[(0,.75,76),(.75,.25,77),(1,1,76),(2,.5,74),(2.5,.5,72),(3,1,71),(4,.75,72),(4.75,.25,74),(5,2.5,76),(8,.75,77),(8.75,.25,79),(9,1,77),(10,.5,76),(10.5,.5,74),(11,1,72),(12,3,71),(15,.5,68),(15.5,.5,71),
           (16,.75,74),(16.75,.25,76),(17,1,74),(18,.5,72),(18.5,.5,71),(19,1,68),(20,.75,71),(20.75,.25,72),(21,2.5,74),(24,.5,72),(24.5,.5,71),(25,.5,72),(25.5,.5,74),(26,.5,76),(26.5,.5,77),(27,.5,76),(27.5,.5,72),(28,3,69)]
        for t,d,n in m: p.n('ako',o+t,n,d*.92,80,.01); 
        k=[(32,1.5,81),(33.5,.5,80),(34,1,81),(35,1,77),(36,1.5,79),(37.5,.5,78),(38,2,79),(40,1.5,79),(41.5,.5,78),(42,1,79),(43,1,76),(44,1.5,77),(45.5,.5,76),(46,2,77),(48,1,77),(49,.5,76),(49.5,.5,74),(50,1,72),(51,1,74),(52,1,76),(53,.5,74),(53.5,.5,72),(54,1,71),(55,1,68),(56,2,69),(58,.5,76),(58.5,.5,72),(59,1,69),(60,.5,68),(60.5,.5,71),(61,2.5,69)]
        for t,d,n in k: p.n('ke',o+t,n,d*.96,80,.012); p.n('ako',o+t,n-12 if n>76 else n-9 if False else n-12,d*.8,44,.01)
    x=dongu(p,V,sn=1.1,m=.2); m=x.mean(1)
    # gramofon: dar bant, hafif doygunluk, cızırtı
    sos=butter(2,[190,4600],'band',fs=SR,output='sos'); y=sosfilt(sos,np.concatenate([m,m]))[len(m):]; y=np.tanh(y/np.sqrt((y**2).mean())*.16*1.6)/1.6
    c=np.zeros(len(y)); 
    for i in rng.integers(0,len(y)-400,170): c[i:i+60]+=rng.normal(0,1,60)*np.exp(-np.arange(60)/12)*rng.uniform(.01,.045)
    h=sosfilt(butter(2,[900,6000],'band',fs=SR,output='sos'),rng.normal(0,1,len(y)))*.0032; y=y+c+h; yaz('lobi',np.stack([y,y],1),True,rms=.09)
def isaret(ad,bpm,vurus,kur,**k): p=P(bpm); kur(p); yaz(ad,oda(p.cal(vurus),**k),k.get('mono',False),q=2,rms=None,tepe=.8)
def kazan(p): # Kral Dairesi
    for a,g,v,pn in [('tr',56,96,70),('ko',60,84,50),('ya',48,86,64),('ti',47,110,64),('zil',14,60,64),('ba',58,90,60)]: p.alet(a,g,vol=v,pan=pn)
    for t,d,n in [(0,.33,62),(.33,.33,66),(.66,.34,69),(1,1,74),(2,.5,72),(2.5,.5,74),(3,3,78)]: p.n('tr',t,n,d,104); p.n('ko',t,n-12 if d<1 else n-8,d,84)
    for n in (50,57,62,66,69,74): p.n('ya',3,n,3.2,92)
    for i in range(12): p.n('ti',2+i/12,38,.1,50+i*5)
    p.n('ti',3,38,2,120); p.n('ba',3,38,3,100); p.n('zil',3,86,3,90); p.n('zil',3.5,90,3,70)
def dus(p): # kaydıraktan kayış: kromatik iniş, trombon ağlar
    for a,g,v in [('tb',57,104),('pi',45,90),('fg',70,96)]: p.alet(a,g,vol=v)
    for i in range(10): p.n('pi',i*.25,74-i*2,.2,92-i*2); p.n('fg',i*.25,50-i,.2,86)
    for t,n in [(3,58),(3.6,57),(4.2,56)]: p.n('tb',t,n,.5,96)
    p.n('tb',4.8,55,1.8,104); p.cc('tb',4.9,1,110)
def katbit(p): # kat alındı
    for a,g,v in [('vib',11,110),('ya',48,80),('pz',45,96)]: p.alet(a,g,vol=v)
    for i,n in enumerate([62,66,69,74,78]): p.n('vib',i*.2,n,2,86); p.n('pz',i*.2,n-12,.3,86)
    for n in (62,66,69): p.n('ya',.9,n,1.6,70)
def katver(p):
    for a,g,v in [('fg',70,100),('ya',44,86),('pz',45,96),('ti',47,90)]: p.alet(a,g,vol=v)
    for i,n in enumerate([57,56,55,51,50]): p.n('fg',i*.25,n,.24,92); p.n('pz',i*.25,n-12,.2,80)
    for n in (50,51,56): p.n('ya',1.1,n,1.8,74)
    p.n('ti',1.1,38,1.5,96)
A=sys.argv[1:] or ['k0','k1','k2','k3','k4','lobi','kazan','dus','katbit','katver']
if 'k0' in A: kat('k0',64,zemin,True,sn=1.4,m=.16,rms=.085)
if 'k1' in A: kat('k1',32,vurmali,True,sn=.7,m=.12,rms=.062)
if 'k2' in A: kat('k2',32,yayli,False,sn=2.0,m=.3,rms=.07)
if 'k3' in A: kat('k3',64,ezgi,False,sn=2.2,m=.34,rms=.075)
if 'k4' in A: kat('k4',32,gerilim,True,sn=1.8,m=.25,rms=.1)
if 'lobi' in A: lobi()
if 'kazan' in A: isaret('kazan',118,9,kazan,sn=2.2,m=.35)
if 'dus' in A: isaret('dus',150,9,dus,sn=1.2,m=.2)
if 'katbit' in A: isaret('katbit',130,5.5,katbit,sn=1.8,m=.3)
if 'katver' in A: isaret('katver',120,5,katver,sn=1.8,m=.3)
