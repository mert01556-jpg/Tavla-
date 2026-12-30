from arac import *
import sys
G='tassur'
def sfx():
    # ağır taşın ahşaba oturması: alçak gövde + ahşap tık + kısa çarpma gürültüsü
    for i,(b,w) in enumerate(((760,1),(835,.94),(700,1.06))): x=modal([b,b*1.62,b*2.71,b*4.1],[.045,.03,.018,.01],[1,.6,.4,.25],.25); x=ek(x,modal([172*w,261*w],[.055,.035],[1,.5],.3),0,1.25); x=ek(x,gur(.02,1500,7000,220),0,.55); yaz(G,'tik%d'%(i+1),x,.92)
    f=880; yaz(G,'cin',modal([f,f*2.01,f*3.0,f*5.42],[.32,.16,.09,.04],[1,.35,.18,.12],.9),.7) # zincir çınısı: marimba–çan arası
    for i,b in enumerate((128,144)): x=modal([b,b*1.7,b*3.2,940+i*90],[.06,.045,.03,.02],[1,.6,.35,.3],.35); x=ek(x,gur(.05,300,2600,70),0,.5); x=ek(x,modal([b*1.1,b*1.9],[.03,.02],[1,.5],.15),.085,.35); yaz(G,'dus%d'%(i+1),x,.9)
    t=T(.34); x=gur(.34,240,1900)*np.sin(np.pi*np.minimum(1,t/.34))**.7*(.75+.25*np.sin(2*np.pi*31*t)); yaz(G,'surt',ek(x,gur(.3,90,240)*np.sin(np.pi*T(.3)/.3),0,.6),.6,2)
    t=T(.22); x=gur(.22,900,5200)*np.sin(np.pi*t/.22)**1.8; yaz(G,'cevir',ek(x,modal([1150,1900],[.02,.012],[1,.6],.1),.15,.5),.5,2)
    t=T(.20); fr=np.cumsum(330+520*(t/.2)**.7)/SR; yaz(G,'hop',env(np.sin(2*np.pi*fr)*np.sin(np.pi*t/.2)**1.2+.25*gur(.2,600,3000)*np.sin(np.pi*t/.2)),.5,2)
    t=T(.42); x=gur(.42,350,3600)*np.sin(np.pi*(t/.42)**.7)**2; yaz(G,'ver',x,.5,2)
    x=modal([620,1010],[.03,.02],[1,.6],.15); x=ek(x,gur(.16,500,4200)*np.sin(np.pi*T(.16)/.16),.05,.6); x=ek(x,modal([540,900,170],[.04,.02,.05],[1,.6,1],.2),.24); yaz(G,'takas',x,.8)
    x=modal([190,410,1240],[.08,.05,.03],[1.2,.8,.5],.3) # kilit: mandal + altın akor
    for i,m in enumerate((69,73,76,81)): x=ek(x,modal([hz(m),hz(m)*2.0,hz(m)*3.01,hz(m)*4.2],[.5,.3,.16,.08],[1,.4,.2,.1],1.4),.06+i*.055,.42)
    yaz(G,'kilit',rev(x,.28,1.4),.85,4)
    x=np.zeros(int(.8*SR)) 
    for i in range(26): b=R.uniform(480,1100); x=ek(x,modal([b,b*1.7,b*2.6,R.uniform(130,210)],[.03,.02,.012,.04],[1,.6,.4,.8],.12),R.uniform(0,.62),R.uniform(.25,.8))
    yaz(G,'karis',x,.8)
    x=modal([980,1660,2500],[.02,.014,.01],[1,.6,.3],.1); yaz(G,'diz',ek(x,modal([210],[.03],[1],.1),0,.7),.7)
    x=ek(tel(hz(76),.7,.8),tel(hz(81),.8,.8),.07); x=ek(x,tel(hz(75),.7,.8),.16,.7); yaz(G,'limon',x,.7) # ekşi küçük ikili
    x=ek(modal([54,82],[.11,.06],[1,.4],.4),modal([49,74],[.12,.06],[1,.4],.4),.24,.8); yaz(G,'kalp',x,.9,2)
    t=T(1.6); fr=np.cumsum(60+90*(t/1.6)**2)/SR; x=np.sin(2*np.pi*fr)*(t/1.6)**1.5*.6+gur(1.6,200,2400)*(t/1.6)**2.2*.7; x=env(x,.01,.02); yaz(G,'son',x,.7,2)
def muzik():
    bpm=100; b=60/bpm; BAR=16; L=BAR*4*b; M,k=dongu(L); X,kx=dongu(L)
    # Sol majör / mi minör; Akdeniz avlusu: gitar arpeji, bas, mandolin ezgisi, def ve şıkır
    ak=[(43,[55,59,62,67]),(47,[54,59,62,66]),(48,[55,60,64,67]),(50,[54,57,62,66]),(40,[55,59,64,67]),(45,[57,60,64,69]),(48,[55,60,64,67]),(50,[57,60,62,66])]
    sw=lambda i:(i+(.10 if i%2 else 0))*b/2 # hafif salıntı
    for bar in range(BAR):
        ba,n=ak[bar%8]; t0=bar*4*b
        for q,m in((0,ba),(1.5,ba+7 if bar%2 else ba),(2,ba),(3,ba+7),(3.5,ba+4 if bar%8 in(0,4) else ba+5)): 
            if q in(1.5,3.5) and bar%2==0: continue
            x=tel(hz(m),.75,.10,.992,seed=m); x=flt(x,'low',700); k(x,t0+q*b,.62)
        ar=[0,2,1,3,2,1,3,1] if bar%2 else [0,1,2,3,1,2,3,2]
        for i,a in enumerate(ar): k(tel(hz(n[a]),1.3,.32,.9945,seed=n[a]*3+i%2),t0+sw(i)+R.uniform(0,.006),.30*(1.15 if i%4==0 else .8+.12*R.random()),-.35)
        if bar%4 in(1,3):
            for j,a in enumerate(n): k(tel(hz(a+12),.45,.55,.985,seed=a),t0+3*b+j*.012,.10,.3)
        # vurmalılar
        for q,g in((0,1),(1.5,.55),(2.5,.8)): k(modal([92,138],[.09,.05],[1,.4],.3),t0+q*b,.34*g,.05)
        for q in(1,3): x=gur(.09,900,4200,38); k(ek(x,modal([320,510],[.04,.025],[1,.6],.1),0,.8),t0+q*b,.15,.18)
        for i in range(8): k(gur(.045,5200,13000,70),t0+sw(i),(.055 if i%2 else .030)*(.8+.4*R.random()),.45)
    # ezgi: 8 ölçü soru-cevap (nota, vuruş, süre)
    ez=[(0,71,1),(1,74,.5),(1.5,76,.5),(2,74,1),(3,71,1),(4,69,1.5),(5.5,71,.5),(6,66,2),(8,67,1),(9,71,.5),(9.5,72,.5),(10,76,1.5),(11.5,74,.5),(12,74,1),(13,72,.5),(13.5,69,.5),(14,69,2),
        (16,71,1),(17,76,.5),(17.5,79,.5),(18,78,1),(19,76,1),(20,72,1.5),(21.5,74,.5),(22,76,2),(24,79,1),(25,76,.5),(25.5,74,.5),(26,72,1),(27,71,1),(28,69,1),(29,71,.5),(29.5,66,.5),(30,67,2)]
    for tur in(0,1):
        for t,m,d in ez:
            t=t+tur*32
            if tur==0 and t>=24 or tur==1 or t<24:
                g=.27 if tur else .22
                if d>=1.5: # tremolo
                    r=int(d*b/.075); 
                    for i in range(r): k(tel(hz(m),.35,.75,.985,seed=m+i%3),t*b+i*.075,g*(.38+.5*np.sin(np.pi*(i+1)/(r+1))),.22)
                else: k(tel(hz(m),.9,.75,.993,seed=m),t*b,g,.22)
                if tur and int(t*2)%4==0: k(tel(hz(m-12 if m>74 else m-5 if m in(71,76) else m-12),.8,.4,.993,seed=m+7),t*b,g*.5,-.2)
    M=sarrev(M,.20,1.5,hi=5200); M=np.tanh(M*1.05); 
    # gergin katman: kısık on altılıklar, alçak vuruşlar, uzun yaylı
    for bar in range(BAR):
        ba,n=ak[bar%8]; t0=bar*4*b
        for i in range(16): a=n[[0,1,2,1][i%4]]; kx(flt(tel(hz(a),.16,.45,.95,seed=a),'low',2600),t0+i*b/4,.20*(1.3 if i%4==0 else .8),.35 if i%2 else -.35)
        for q in(0,.75,1.5,2,2.75,3.5): kx(modal([74,111],[.10,.05],[1,.4],.3),t0+q*b,.42*(1 if q in(0,2) else .6))
        t=T(4*b+.5); 
        for m,p in((ba+12,-.4),(ba+19,.4)): f=hz(m); x=sum(np.sin(2*np.pi*f*h*t*(1+dt)+h)/h for h in range(1,9) for dt in(-.0016,.0019)); x=flt(x,'low',900)*np.minimum(1,t/.6)*np.minimum(1,(t[-1]-t)/.6); kx(x,t0,.035,p)
        kx(gur(.12,2500,9000,30),t0+2*b,.08,.1)
    X=sarrev(X,.16,1.3,hi=4800); X=np.tanh(X)
    pk=max(np.abs(M).max(),np.abs(M+X).max()/1.25); yaz(G,'muzik',M/pk*.62/(np.abs(M/pk).max()) * np.abs(M/pk).max() ,.60,3,False,False); yaz(G,'muzik-gergin',X,.42,3,False,False)
if len(sys.argv)<2 or 's' in sys.argv[1]: sfx()
if len(sys.argv)<2 or 'm' in sys.argv[1]: muzik()
