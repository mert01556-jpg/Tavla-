import numpy as np, soundfile as sf, subprocess, os
SR=44100; rg=np.random.default_rng(5); O='web/assets/games/names/'; os.makedirs('wav',exist_ok=True)
def yaz(ad,x,q=4,pk=.89):
    x=np.asarray(x,float); x=x/np.max(np.abs(x))*pk; sf.write(f'wav/{ad}.wav',x,SR); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'wav/{ad}.wav','-c:a','libvorbis','-q:a',str(q),O+ad+'.ogg'],check=True)
def lp(x,fc): 
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(f/fc)**4),len(x))
def bp(x,a,b):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X*np.exp(-((np.log(np.maximum(f,1))-np.log((a*b)**.5))/(np.log(b/a)/2))**2),len(x))
def env(n,a,d): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
T=lambda s:np.arange(int(s*SR))/SR
# kalem çiziği
for i,(d,seg) in enumerate(((.17,2),(.13,1),(.2,3))):
    n=int(d*SR); x=rg.standard_normal(n); t=T(d); m=np.abs(np.sin(np.pi*seg*t/d+.2))**.7; x=bp(x,2200,7500)*m*(1+.5*np.sin(2*np.pi*rg.uniform(60,95)*t)); yaz(f'kalem{i+1}',x*np.minimum(1,(d-t)/.02),3,.5)
# damga
def damga(b):
    n=int(.42*SR); t=T(.42)[:n]; f=np.exp(-t/.03)*(90 if b else 120)+(48 if b else 70); x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/(.13 if b else .08)); x+=.55*bp(rg.standard_normal(n),700,3800)*np.exp(-t/.012); k=int(.05*SR); y=np.zeros(n); y[k:]=bp(rg.standard_normal(n-k),1800,5200)*np.exp(-t[:n-k]/.03)*.12; x+=y
    if b: x+=.18*np.sin(2*np.pi*1180*t)*np.exp(-t/.2)+.12*np.sin(2*np.pi*1770*t)*np.exp(-t/.16)
    return x
yaz('damga',damga(0)); yaz('damga2',damga(1))
# okul zili (tokmaklı)
t=T(1.5); x=np.zeros_like(t); vur=np.arange(0,.95,.052)
for v in vur:
    k=int(v*SR); u=t[:len(t)-k]
    for f,a,d in ((1930,1,.32),(2680,.6,.22),(3890,.45,.13),(5230,.3,.07),(980,.25,.3)): x[k:]+=a*np.sin(2*np.pi*f*u+rg.uniform(0,1))*np.exp(-u/d)*.5
    x[k:]+=.8*bp(rg.standard_normal(len(u)),2500,7000)*np.exp(-u/.005)
yaz('zil',np.tanh(x/np.max(np.abs(x))*1.6)*np.minimum(1,(1.5-t)/.3),4,.8)
# kol: mandal + yay
t=T(.7); x=np.zeros_like(t)
for i,v in enumerate((0,.05,.1,.15,.2,.255)): k=int(v*SR); u=t[:len(t)-k]; x[k:]+=(bp(rg.standard_normal(len(u)),1500,4200)*1.4+.4*np.sin(2*np.pi*(420+i*30)*u))*np.exp(-u/.012)
k=int(.3*SR); u=t[:len(t)-k]; x[k:]+=1.3*np.sin(2*np.pi*(80+60*np.exp(-u/.03))*u)*np.exp(-u/.1)+.35*np.sin(2*np.pi*(310+20*np.sin(2*np.pi*19*u))*u)*np.exp(-u/.14); yaz('kol',x)
# sayfa çevirme
t=T(.55); e=np.exp(-((t-.2)/.1)**2)+.55*np.exp(-((t-.38)/.045)**2); yaz('sayfa',bp(rg.standard_normal(len(t)),900,6500)*e*(1+.4*np.sin(2*np.pi*37*t)),3,.6)
# trampet rulosu (cevap açılırken)
t=T(1.15); x=np.zeros_like(t); v=0
while v<.92:
    k=int(v*SR); u=t[:len(t)-k]; g=.25+.75*(v/.92)**1.6; x[k:]+=g*(bp(rg.standard_normal(len(u)),900,5200)*np.exp(-u/.03)+.35*np.sin(2*np.pi*190*u)*np.exp(-u/.03)); v+=.042+rg.uniform(-.004,.004)
yaz('trampet',x*np.minimum(1,(1.15-t)/.2),3,.7)

# ---------- müzik: “düşünme” döngüsü ----------
class Mix:
    def __init__(s,sn): s.n=int(round(sn*SR)); s.L=np.zeros(s.n); s.R=np.zeros(s.n)
    def ekle(s,x,at,v=1,p=0):
        i=(int(round(at*SR))+np.arange(len(x)))%s.n; np.add.at(s.L,i,x*v*np.cos((p+1)*np.pi/4)*1.2); np.add.at(s.R,i,x*v*np.sin((p+1)*np.pi/4)*1.2)
    def yaz(s,ad,q=3):
        L,R=s.L,s.R; # kısa oda yankısı (döngüsel)
        ir=np.zeros(s.n); k=int(.9*SR); ir[:k]=rg.standard_normal(k)*np.exp(-np.arange(k)/SR/.22); ir=lp(ir,4200); I=np.fft.rfft(ir); ir2=np.roll(ir,331); I2=np.fft.rfft(ir2)
        w=np.fft.irfft(np.fft.rfft(L)*I,s.n); z=np.fft.irfft(np.fft.rfft(R)*I2,s.n); g=.13*np.std(L)/np.std(w); x=np.stack([L+g*w,R+g*z],1); x=np.tanh(x/np.max(np.abs(x))*1.25); x*=.8/np.max(np.abs(x)); sf.write(f'wav/{ad}.wav',x,SR); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'wav/{ad}.wav','-c:a','libvorbis','-q:a',str(q),O+ad+'.ogg'],check=True)
hz=lambda m:440*2**((m-69)/12)
def pizz(m,d=.5,br=.5):
    f=hz(m); N=int(SR/f); b=lp(rg.standard_normal(N),2500+4000*br); n=int(d*SR); y=np.zeros(n); y[:N]=b
    for i in range(N,n,N): 
        a=y[i-N:i]; c=(a+np.roll(a,1))*.5*.992; y[i:i+N]=c[:len(y[i:i+N])]
    return y*env(n,.002,d*.42)/np.max(np.abs(y))
def marim(m,d=.55): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t/.22)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t/.05)+.12*np.sin(2*np.pi*f*9.2*t)*np.exp(-t/.02))*np.minimum(1,t/.002)
def bas(m,d=.34): t=T(d); f=hz(m); return np.tanh(1.4*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.1*np.sin(6*np.pi*f*t)))*np.exp(-t/.17)*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.03)
def shk(d=.06,v=1): n=int(d*SR); return bp(rg.standard_normal(n),5000,12000)*env(n,.006,d*.3)*v
def tok(f=1500): t=T(.07); return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.7*t))*np.exp(-t/.012)
def kick(): t=T(.24); return np.sin(2*np.pi*np.cumsum(46+95*np.exp(-t/.025))/SR)*np.exp(-t/.09)
def kasta(): n=int(.05*SR); return bp(rg.standard_normal(n),1800,4200)*env(n,.001,.01)
def beste(bpm,bar,hizli,ad):
    b=60/bpm; M=Mix(bar*4*b); sw=.0 if hizli else .16
    ak=[(57,[69,72,76]),(62,[65,69,74]),(55,[67,71,74]),(60,[67,72,76]),(65,[69,72,77]),(62,[65,69,74]),(64,[68,71,76]),(57,[69,72,76])]
    s8=lambda i:(i//2+(.5+sw*.5 if i%2 else 0))*b
    mel=[[76,None,79,76,None,72,74,None],[77,None,76,74,None,69,None,None],[74,None,78,74,71,None,74,None],[76,79,None,76,72,None,None,None],[81,None,79,77,None,76,74,None],[77,76,74,None,69,None,74,None],[76,None,80,None,83,None,80,76],[81,None,None,76,None,72,69,None]]
    for k in range(bar):
        z=k*4*b; kok,uc=ak[k%8]
        for i,m in enumerate((kok-12,None,kok-12+7,None,kok-12,kok-12+3 if hizli else None,kok-12+7,None)): 
            if m: M.ekle(bas(m-12 if m>50 else m),z+s8(i),.42)
        for i in range(8):
            if i%2 or hizli: M.ekle(pizz(uc[i%3],.4,.6),z+s8(i),.2,.35 if i%4<2 else -.35)
            M.ekle(shk(.07,1 if i%2 else .55),z+s8(i),.07 if not hizli else .1,.5)
        for i in (0,2): M.ekle(kick(),z+i*2*b/1*(1 if not hizli else 1),.5) if i*2<4 else None
        if hizli: [M.ekle(kick(),z+i*b,.5) for i in range(4)]
        for i in (1,3): M.ekle(kasta(),z+i*b,.3,-.2)
        for i in range(4): M.ekle(tok(1850 if i%2 else 1350),z+i*b,.09,.6 if i%2 else -.6)
        if hizli: [M.ekle(tok(2100),z+(i+.5)*b,.06,.3) for i in range(4)]
        if (k//8)%2 or hizli:
            for i,m in enumerate(mel[k%8]):
                if m: M.ekle(marim(m-(0 if hizli else 0)),z+s8(i),.24,-.15)
        else:
            for i,m in enumerate(mel[k%8]):
                if m and i in (0,2,5): M.ekle(marim(m-12),z+s8(i),.2,.2)
    M.yaz(ad)
beste(112,16,False,'muzik'); beste(144,8,True,'acil')
