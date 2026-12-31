from arac import *
import sys
G='xox'
def kalimba(f,d=1.6,g=1): x=modal([f,f*2.0,f*5.8,f*9.4],[.55*(440/f)**.3,.22,.05,.02],[1,.16,.22,.08],d); return ek(x,gur(.012,1200,5000,300),0,.10)*g
def cam(f,d=2.6): t=T(d); return env((np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*2.003*t)+.12*np.sin(2*np.pi*f*4.01*t))*np.exp(-t*1.6)*np.minimum(1,t/.02),.002,.2)
def sfx():
    yaz(G,'nota',rev(kalimba(hz(69),1.5),.30,1.4),.85,3) # la4 = 0
    t=T(.36); x=gur(.36,2600,9500)*np.sin(np.pi*(t/.36)**.7)**1.5*(.7+.3*np.sin(2*np.pi*19*t)); 
    for i in range(7): x=ek(x,modal([R.uniform(2400,5200)],[.05],[1],.2),i*.045,.16)
    yaz(G,'ciz',x,.5)
    x=np.zeros(int(1.0*SR))
    for i in range(16): f=hz(81+[0,2,4,7,9,12,14,16][i%8]+(12 if i>9 else 0)); x=ek(x,modal([f,f*2.01],[.12,.05],[1,.3],.4),.02+i*.038+R.uniform(0,.02),.5*(1-i/20))
    t=T(.7); yaz(G,'uc',rev(ek(x,gur(.7,1800,7000)*np.sin(np.pi*(t/.7)**.6)**2,0,.25),.5,1.8),.6,3)
    f=196; x=modal([f*.5,f,f*1.19,f*1.5,f*2.0,f*2.51,f*3.01,f*4.1],[2.2,1.6,1.1,.9,.8,.5,.35,.2],[.6,1,.5,.4,.5,.25,.2,.12],4.0); y=ek(x,x*.8,1.05); yaz(G,'can',rev(y,.35,2.4),.75,3)
    x=np.zeros(10)
    for i,m in enumerate((69,73,76,81,85,88,93)): x=ek(x,kalimba(hz(m),1.6),i*.07,.6)
    for m in (57,64,69,73): x=ek(x,cam(hz(m),2.4),.42,.35)
    yaz(G,'kazan',rev(x,.5,2.2),.85,4)
    x=np.zeros(10)
    for i,m in enumerate((69,76)): x=ek(x,kalimba(hz(m),1.2),i*.12,.6)
    yaz(G,'tahta',rev(x,.4,1.6),.6)
    yaz(G,'kalp',ek(modal([54,82],[.11,.06],[1,.4],.4),modal([49,74],[.12,.06],[1,.4],.4),.24,.8),.9,2)
    t=T(.18); yaz(G,'hop',env(np.sin(2*np.pi*np.cumsum(420+620*(t/.18))/SR)*np.sin(np.pi*t/.18)**1.3),.45,2)
def muzik():
    bpm=76; b=60/bpm; BAR=12; L=BAR*4*b; M,k=dongu(L); X,kx=dongu(L)
    # La majör, düşsel: camdan akorlar, seyrek kalimba, alçak bas, uzakta cırcır böcekleri
    ak=[(45,[57,61,64,68,71]),(42,[57,61,64,69,73]),(38,[57,62,66,69,73]),(40,[56,59,64,66,71]),(45,[57,61,64,71,73]),(37,[56,61,64,68,71]),(38,[54,57,62,64,69]),(40,[57,59,64,68,71]),(42,[57,61,64,66,73]),(38,[57,62,66,69,76]),(47,[59,62,66,69,73]),(40,[56,59,62,64,71])]
    for bar,(ba,n) in enumerate(ak):
        t0=bar*4*b; t=T(4*b+2.2)
        for i,m in enumerate(n): f=hz(m); e=np.minimum(1,t/1.1)*np.minimum(1,(t[-1]-t)/2.0)**1.5; x=sum(np.sin(2*np.pi*f*(1+d)*t+i+j*2)*(1+.15*np.sin(2*np.pi*(.17+.05*i)*t)) for j,d in enumerate((-.0011,.0013)))+.22*np.sin(2*np.pi*f*2*t+i); k(x*e,t0,.030,[-.5,.5,-.2,.35,0][i])
        for q,g in((0,1),(2.5,.6)): f=hz(ba); u=T(1.9); k(env(np.sin(2*np.pi*f*u)*np.exp(-u*1.5)+.25*np.sin(2*np.pi*2*f*u)*np.exp(-u*3),.012,.2),t0+q*b,.20*g)
        ar=[4,2,3,1,4,3,2,4] if bar%2 else [2,3,4,2,3,1,4,3]
        for i,a in enumerate(ar):
            if (i*7+bar*3)%8 in(1,5) : continue
            k(kalimba(hz(n[a]+12),1.6),t0+i*b/2+R.uniform(0,.012),.095*(1.2 if i%4==0 else .75),-.3+.6*((i*5)%4)/3)
    ez=[(1,85,1),(2.5,83,.5),(3,80,2),(9,78,1),(10,81,1),(11,85,2),(17,83,1),(18,85,.5),(18.5,88,2),(25,86,1),(26,85,1),(27,81,2),(33,85,1),(34,90,1),(35,88,2),(41,86,.5),(41.5,85,.5),(42,83,1),(43,80,2),(46,76,1)]
    for q,m,d in ez: k(kalimba(hz(m),2.0),q*b,.17,.1); k(cam(hz(m),2.2),q*b,.035,-.1)
    for i in range(int(L/.62)): # cırcır
        if R.random()<.55: c=T(.16); x=np.sin(2*np.pi*(4300+R.uniform(-60,60))*c)*(np.sin(2*np.pi*31*c)>0)*np.sin(np.pi*c/.16); k(flt(x,'band',(3600,5200)),i*.62+R.uniform(0,.1),.006+.005*R.random(),R.choice([-.8,.7,.3]))
    M=sarrev(M,.38,2.6,hi=5600); M=np.tanh(M*1.1)
    for bar,(ba,n) in enumerate(ak):
        t0=bar*4*b
        for q in range(4): kx(modal([52,78],[.13,.06],[1,.35],.4),t0+q*b,.5); kx(modal([47,70],[.12,.06],[1,.35],.4),t0+q*b+.22,.36)
        for i in range(16): kx(kalimba(hz(n[[1,3,2,4][i%4]]),.6),t0+i*b/4,.055*(1.4 if i%4==0 else .8),.4 if i%2 else -.4)
        for i in range(8): kx(gur(.05,6000,13000,60),t0+i*b/2,.03 if i%2 else .015,.2)
        t=T(4*b+.4); f=hz(ba); x=sum(np.sin(2*np.pi*f*h*t+h)/h for h in range(1,7)); kx(flt(x,'low',600)*np.minimum(1,t/.5)*np.minimum(1,(t[-1]-t)/.4),t0,.06)
    X=np.tanh(sarrev(X,.18,1.5,hi=5200)); yaz(G,'muzik',M,.58,2.5,False,False); yaz(G,'muzik-gece',X,.44,2,False,False)
if len(sys.argv)<2 or 's' in sys.argv[1]: sfx()
if len(sys.argv)<2 or 'm' in sys.argv[1]: muzik()
