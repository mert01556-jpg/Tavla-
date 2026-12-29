import numpy as np,subprocess,json; from scipy.signal import butter,sosfilt,fftconvolve
SR=44100; O='web/assets/games/battle/'; r=np.random.default_rng(3)
def oku(f,ss=0,t=None): 
    c=['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(t)] if t else [])+['-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-']; return np.frombuffer(subprocess.run(c,capture_output=True).stdout,'f4').reshape(-1,2).copy()
def yaz(a,ad,q=3,pk=.9,ext='ogg',br=None):
    if a.ndim==1: a=np.stack([a,a],1)
    a=a/np.abs(a).max()*pk; a=np.tanh(a*1.05)/np.tanh(1.05); cod=['-c:a','libvorbis','-q:a',str(q)] if ext=='ogg' else ['-c:a','libmp3lame','-b:a',br]
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-']+cod+[O+ad+'.'+ext],input=a.astype('f4').tobytes(),check=True); print(ad,round(len(a)/SR,2))
def bp(a,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),a,axis=0)
def lp(a,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),a,axis=0)
def T(d): return np.arange(int(d*SR))/SR
def nz(d): return r.normal(size=int(d*SR))
def rev(a,d=1.4,wet=.3,f=3500):
    n=lp(np.stack([nz(d),nz(d)],1),f)*np.exp(-T(d)/(d/5))[:,None]; n/=np.sqrt((n**2).sum(0)); a2=np.stack([a,a],1) if a.ndim==1 else a; w=np.stack([fftconvolve(a2[:,i],n[:,i]) for i in (0,1)],1); w[:len(a2)]*=wet; w[len(a2):]*=wet; w[:len(a2)]+=a2; return w
def ek(a,b,at=0,g=1):
    n=int(at*SR); L=max(len(a),n+len(b)); o=np.zeros((L,2)); o[:len(a)]+=a if a.ndim==2 else a[:,None]; o[n:n+len(b)]+=g*(b if b.ndim==2 else b[:,None]); return o
fade=lambda a,i,o:a*np.minimum(1,np.minimum(np.arange(len(a))/(i*SR+1),(len(a)-np.arange(len(a)))/(o*SR+1)))[:,None]
sub=lambda f0,f1,d:np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-T(d)*14))/SR)*np.exp(-T(d)*5/d)
B='dl/b/'
yaz(fade(ek(oku(B+'cannon_fire_1.ogg',0,2.2),sub(150,42,.9),0,.55),.001,.5),'top',3)
yaz(fade(ek(oku(B+'cannon_hit_ship_short.ogg',0,2.4),sub(120,34,1.1),0,.6),.001,.6),'isabet',3)
yaz(fade(ek(oku(B+'cannon_miss_1.ogg'),oku('dl/w/splash_07.ogg'),.12,.5),.001,.3),'karavana',3)
bt=oku(B+'ship_destroyed_short.ogg',0,5.6); bt=ek(bt,sub(130,28,1.8),0,.6)
# batış: su altında gıcırtı + kabarcık
g=T(3.2); gr=sum(np.sin(2*np.pi*np.cumsum(f*(1-.18*g/3.2)*(1+.02*np.sin(g*7+i)))/SR)*(.5+.5*np.sin(g*(2.3+i)+i)) for i,f in enumerate((88,131,197,263)))*np.exp(-((g-1.4)/1.0)**2)
bt=ek(bt,bp(gr+nz(3.2)*.05,70,900),1.0,.10); bt=ek(bt,oku('dl/w/loop_bubbles_02.ogg',0,3),2.6,.5); yaz(fade(bt,.001,1.6),'batis',3)
yaz(fade(ek(oku(B+'muffled.wav',0,2.6),oku(B+'cannon_hit_1.ogg',0,2.4),0,.32),.001,.8),'yedik',3)
# sonar
t=T(1.6); s=(np.sin(2*np.pi*1180*t)+.35*np.sin(2*np.pi*1183*t)+.12*np.sin(2*np.pi*2360*t))*np.exp(-t*3.2)*np.minimum(1,t*90); yaz(fade(rev(s,2.2,.55),.001,1),'sonar',2,.7)
# radar: üç yükselen bip + tarama
t=T(1.3); s=np.zeros_like(t)
for i,f in enumerate((640,820,1080)): q=T(.09); b=np.sin(2*np.pi*f*q)*np.sin(np.pi*q/.09)**.6; k=int((.05+.24*i)*SR); s[k:k+len(q)]+=b
s+=bp(nz(1.3),600,2600)*.05*np.sin(np.pi*t/1.3); yaz(fade(rev(s,1.1,.35),.001,.5),'radar',2,.65)
# torpido: su altında pervane
t=T(2.3); s=lp(nz(2.3),700)*(.55+.45*np.sin(2*np.pi*(17+5*t)*t))+.5*np.sin(2*np.pi*(70+16*t)*t)*(.6+.4*np.sin(2*np.pi*23*t)); e=np.minimum(1,t*3)*np.minimum(1,(2.3-t)*3); a=ek(s*e*.55,oku('dl/w/splash_04.ogg'),0,.9); a=ek(a,oku('dl/w/loop_bubbles_02.ogg',0,2),.3,.5); yaz(fade(a,.002,.3),'torpido',2,.75)
# mermi ıslığı
t=T(1.0); s=np.sin(2*np.pi*np.cumsum(1500-900*t**1.4+20*np.sin(t*70))/SR)*.3+bp(nz(1),900,2600)*.5; yaz(fade((s*np.minimum(1,t*4)*(.25+.75*t)*np.minimum(1,(1-t)*14))[:,None]*[1,1],.01,.02),'islik',2,.5)
# sis: vapur düdüğü + tıslama
t=T(1.9); h=sum(np.sin(2*np.pi*f*t+.4*np.sin(2*np.pi*f*t))*a for f,a in ((116,.8),(146,.6),(174,.4),(232,.2)))*np.minimum(1,t*7)*np.minimum(1,(1.9-t)*4); s=h*.5+bp(nz(1.9),1500,7000)*.35*np.exp(-t*1.4); yaz(fade(rev(s,1.8,.4),.002,.9),'sis',2,.7)
# doldurma: metal klak
def klak(f,d=.16): q=T(d); return (sum(np.sin(2*np.pi*f*m*q)*np.exp(-q*(26+9*i)) for i,m in enumerate((1,2.76,5.4,8.1)))*.4+bp(nz(d),800,6000)*np.exp(-q*70))
a=ek(klak(310)[:,None]*[1,1],klak(190,.24),.13,1.3); yaz(fade(rev(a,.5,.2),.0005,.2),'kilit',2,.55)
# kalp
t=T(.9); hb=lambda f:np.sin(2*np.pi*np.cumsum(f*(1+.9*np.exp(-T(.22)*40)))/SR)*np.exp(-T(.22)*16); a=ek(hb(50)[:,None]*[1,1],hb(44),.22,.75); yaz(fade(a,.002,.05),'kalp',2,.9)
# gök gürültüsü
t=T(4.2); n=lp(np.cumsum(nz(4.2))*.02,220)-lp(np.cumsum(nz(4.2))*.02,28); env=sum(np.exp(-np.maximum(0,t-a)*k)*(t>a)*g for a,k,g in ((0,2.2,1),(.35,3,.7),(.8,1.6,.55),(1.7,1.5,.35))); s=lp(nz(4.2),260,2)*env+bp(nz(4.2),200,2400)*np.exp(-t*9)*.35; yaz(fade(rev(s,2.4,.5,900),.004,1.8),'gok',2,.75)
# deniz ortamı (döngü): su + rüzgâr
w=oku('dl/w/loop_water_02.ogg'); x=int(.6*SR); L=min(int(6.8*SR),len(w)-x); w=w[:L+x]; wn=np.stack([bp(nz(len(w)/SR+.1)[:len(w)],180,520) for _ in (0,1)],1)*(.6+.4*np.sin(2*np.pi*np.arange(len(w))/SR/6.8))[:,None]; a=w*1.0+wn*.32*np.abs(w).max(); k=np.linspace(0,1,x)[:,None]; a[:x]=a[:x]*np.sqrt(k)+a[L:L+x]*np.sqrt(1-k); a=a[:L]; yaz(a,'deniz',1,.5)
# müzik: Stormfront (120 bpm) → ölçü sınırında döngü
m=oku('dl/stormfront.mp3'); e=np.sqrt((m**2).mean(1)); n=SR*8; print('müzik 8 sn dilimleri',[round(float(np.sqrt((m[i*n:(i+1)*n]**2).mean())),3) for i in range(len(m)//n)]); np.save('m.npy',m.mean(1)[::20])
