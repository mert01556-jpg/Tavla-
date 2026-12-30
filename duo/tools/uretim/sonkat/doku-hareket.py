# Davul Zurna ve Cam Koridor dokuları: işlemeli köprü camı, çatlak, güve kanadı. Hepsi kendi çizimimiz.
import numpy as np, cv2, math
S='/tmp/duo-uretim/v21-sonkat'; R=np.random.default_rng(4); PI=math.pi
hx=lambda h: np.array([int(h[i:i+2],16) for i in (1,3,5)][::-1],np.float32)
def yaz(ad,rgb,a,b=512,q=90): im=np.dstack([np.clip(rgb,0,255),np.clip(a,0,1)*255]).astype(np.float32); im=cv2.resize(im,(b,b),interpolation=cv2.INTER_AREA).astype(np.uint8); cv2.imwrite(f'{S}/out/{ad}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q]); cv2.imwrite(f'{S}/out/{ad}.png',im)
def gur(n,o=4,s=6):
    y=np.zeros((n,n),np.float32); a=1
    for i in range(o): k=s*2**i; g=cv2.resize(R.random((k,k)).astype(np.float32),(n,n),interpolation=cv2.INTER_CUBIC); y+=a*(g-.5); a*=.5
    return y
N=2048
def cizgi(f): m=np.zeros((N,N),np.uint8); f(m); return cv2.GaussianBlur(m,(0,0),1.5).astype(np.float32)/255
def cam():
    P=lambda x,y: (int(x*N),int(y*N)); yy,xx=np.mgrid[0:N,0:N].astype(np.float32)/N
    def d(m):
        for k,w in ((.045,10),(.072,5)): cv2.rectangle(m,P(k,k),P(1-k,1-k),255,w,cv2.LINE_AA)
        for cx,cy,a0 in ((.072,.072,0),(.928,.072,90),(.928,.928,180),(.072,.928,270)): # köşe yelpazeleri
            for r in (.10,.19,.205): cv2.ellipse(m,P(cx,cy),(int(r*N),)*2,a0,0,90,255,6,cv2.LINE_AA)
            for i in range(1,6): a=math.radians(a0+i*15); cv2.line(m,P(cx+.10*math.cos(a),cy+.10*math.sin(a)),P(cx+.19*math.cos(a),cy+.19*math.sin(a)),255,5,cv2.LINE_AA)
        for s in (-1,1): # güve: üst ve alt kanat, göz
            q=[(.5,.44),(.5+s*.10,.36),(.5+s*.25,.31),(.5+s*.29,.35),(.5+s*.24,.46),(.5+s*.13,.52),(.5,.53)]; cv2.polylines(m,[np.array([P(*bez(q,t)) for t in np.linspace(0,1,60)])],False,255,9,cv2.LINE_AA)
            q=[(.5,.53),(.5+s*.14,.53),(.5+s*.21,.60),(.5+s*.16,.70),(.5+s*.05,.68),(.5,.60)]; cv2.polylines(m,[np.array([P(*bez(q,t)) for t in np.linspace(0,1,60)])],False,255,8,cv2.LINE_AA)
            cv2.circle(m,P(.5+s*.145,.42),int(.035*N),255,7,cv2.LINE_AA); cv2.circle(m,P(.5+s*.145,.42),int(.014*N),255,-1,cv2.LINE_AA)
            cv2.polylines(m,[np.array([P(.5+s*.10*t,.40-.13*t+.05*t*t) for t in np.linspace(0,1,20)])],False,255,5,cv2.LINE_AA)
        cv2.ellipse(m,P(.5,.52),(int(.016*N),int(.10*N)),0,0,360,255,-1,cv2.LINE_AA)
    L=cizgi(d); sheen=np.exp(-((xx+yy*.55-.62)/.10)**2)*.8+np.exp(-((xx+yy*.55-.86)/.035)**2)*.6; kenar=np.clip(1-np.minimum(np.minimum(xx,1-xx),np.minimum(yy,1-yy))/.05,0,1); n=gur(N,4,5)
    rgb=hx('#8fd6cf')*(1+.10*n[...,None]); rgb=rgb*(1-L[...,None])+hx('#fff6df')*L[...,None]; rgb+=sheen[...,None]*40; a=.26+.05*n+L*.62+sheen*.10+kenar*.22; yaz('cam',rgb,a,512)
def bez(p,t): p=[np.array(q,float) for q in p]; 
def bez(p,t):
    p=[np.array(q,float) for q in p]
    while len(p)>1: p=[a+(b-a)*t for a,b in zip(p,p[1:])]
    return p[0]
def catlak():
    m=np.zeros((N,N),np.uint8); c=(1040,1080)
    def dal(x,y,a,L,w,dr):
        while L>0: s=R.uniform(50,130); x2,y2=x+s*math.cos(a),y+s*math.sin(a); cv2.line(m,(int(x),int(y)),(int(x2),int(y2)),255,max(2,int(w)),cv2.LINE_AA); x,y=x2,y2; L-=s; a+=R.normal(0,.26); w*=.88; 
        return
    for i in range(11): a=i/11*2*PI+R.uniform(-.16,.16); L=R.uniform(520,980); dal(*c,a,L,13,0); 
    for i in range(9): a=R.uniform(0,2*PI); q=R.uniform(180,420); dal(c[0]+q*math.cos(a),c[1]+q*math.sin(a),a+R.choice((-1,1))*R.uniform(.5,1),R.uniform(150,380),7,0)
    for r in (150,300,520):
        k=[(int(c[0]+r*R.uniform(.82,1.15)*math.cos(t)),int(c[1]+r*R.uniform(.82,1.15)*math.sin(t))) for t in np.linspace(0,2*PI,14,endpoint=False)]
        for i in range(14): R.random()<.72 and cv2.line(m,k[i],k[(i+1)%14],255,5,cv2.LINE_AA)
    L=cv2.GaussianBlur(m,(0,0),1.3).astype(np.float32)/255; g=cv2.GaussianBlur(m,(0,0),16).astype(np.float32)/255; yaz('catlak',np.full((N,N,3),255,np.float32),np.clip(L+g*.55,0,1),512)
def kanat(): # sağ kanat; kök solda orta. Açılınca göz lekesi bakar
    P=lambda q: np.array([[int(a*N),int(b*N)] for a,b in q],np.int32); B=lambda p,k=90: [bez(p,t) for t in np.linspace(0,1,k)]
    ust=B([(.02,.50),(.10,.22),(.45,-.02),(.93,.03)])+B([(.93,.03),(1.01,.05),(.97,.16),(.94,.26),(.90,.45),(.72,.56)])+B([(.72,.56),(.50,.62),(.20,.60),(.02,.57)])
    alt=B([(.02,.53),(.30,.50),(.62,.47),(.84,.60)])+B([(.84,.60),(.93,.74),(.80,.93),(.60,.985)])+B([(.60,.985),(.42,.98),(.20,.78),(.02,.60)])
    def tirtik(q,g): # kenarda hafif dişler
        q=np.array(q); c=q.mean(0); d=q-c; L=np.hypot(d[:,0],d[:,1])[:,None]; s=np.cumsum(np.r_[0,np.hypot(*np.diff(q,axis=0).T)]); k=(np.abs(np.sin(s*PI/.085))**.7)[:,None]*np.clip((q[:,:1]-.45)/.2,0,1); return q+d/L*(k-1)*g*np.clip((q[:,:1]-.45)/.2,0,1)
    ust=tirtik(ust,.022); alt=tirtik(alt,.022); mu=np.zeros((N,N),np.uint8); ma=mu.copy(); cv2.fillPoly(mu,[P(ust)],255,cv2.LINE_AA); cv2.fillPoly(ma,[P(alt)],255,cv2.LINE_AA)
    yy,xx=np.mgrid[0:N,0:N].astype(np.float32)/N; r=np.hypot(xx-.02,yy-.55); th=np.arctan2(yy-.55,xx-.02); n=gur(N,5,8); tuy=cv2.GaussianBlur(gur(N,2,200),(0,0),2)*.45
    ic=lambda m: cv2.distanceTransform((m>127).astype(np.uint8),cv2.DIST_L2,5)/N
    u=(mu/255.)[...,None]; w=(ma/255.)[...,None]; im=np.zeros((N,N,3),np.float32); mix=lambda A,c,k: A*(1-k[...,None])+hx(c)*k[...,None]
    def tab(renk,m,q1,q2):
        e=ic(m); A=hx(renk)*(1.25-.55*r)[...,None]+n[...,None]*20; A=mix(A,'#ffd9a0',np.exp(-(r/.30)**2)*.28); rr=r+.012*np.sin(th*23)+.02*n
        for q,g,c,k in ((q1,.030,'#241410',.8),(q1+.042,.012,'#e9bf74',.95),(q2,.016,'#e9bf74',.7),(q2-.030,.022,'#241410',.6)): A=mix(A,c,np.exp(-((rr-q)/g)**2)*k)
        A=mix(A,'#1a1010',np.clip(1-e/.034,0,1)**.6*.92*np.clip((xx-.2)/.2,0,1)); A=mix(A,'#f0cd86',np.exp(-((e-.040)/.0065)**2)*.9*np.clip((xx-.3)/.2,0,1)); dam=np.exp(-(np.abs(np.sin(th*10+.4))/.05)**2)*np.clip(r*2.2-.3,0,1); return mix(A,'#d49c50',dam*.30)*(1+tuy[...,None])
    im=tab('#84492b',ma,.70,.36)*w; g=cv2.GaussianBlur(mu.astype(np.float32),(0,0),40)[...,None]/255*w; im*=1-.45*g; im=im*(1-u)+tab('#6f3d25',mu,.74,.34)*u
    def goz(z,cx,cy,q):
        a=np.arctan2(yy-cy,xx-cx); d=np.hypot(xx-cx,(yy-cy)*1.05)/q*(1+.012*np.sin(a*5+1)); ist=.72+.28*np.abs(np.sin(a*19+2*np.sin(a*7)))
        for k0,c,s in ((1.0,'#120b0c',.05),(.86,'#f6dca0',.05),(.76,'#120b0c',.06)): z=mix(z,c,np.clip((k0-d)/s,0,1))
        k=np.clip((.68-d)/.05,0,1)[...,None]; ir=hx('#ff9a2e')*(ist*(1.25-d*.75))[...,None]+hx('#7a1420')*np.clip(d*1.9-.65,0,1)[...,None]; z=z*(1-k)+ir*k; z=mix(z,'#08070a',np.clip((.33-d)/.05,0,1)); k=np.exp(-(((xx-cx+q*.13)/(q*.12))**2+((yy-cy+q*.17)/(q*.09))**2))[...,None]; return z*(1-k)+255*k
    im=goz(im,.60,.32,.165); im=goz(im,.55,.765,.115); a=np.maximum(mu,ma).astype(np.float32)/255; yaz('guve',im,a,512,88)
cam(); catlak(); kanat()
