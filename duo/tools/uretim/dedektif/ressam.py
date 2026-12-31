import numpy as np,cv2
C=lambda h:np.array([int(h[i:i+2],16) for i in(5,3,1)],float)
def firca(I,seed=0,kat=((26,900),(15,3200),(8,9000),(4,9000)),k=1.0):
    """görüntüyü yönlü fırça darbeleriyle yeniden boyar + hafif boya kabarıklığı"""
    r=np.random.default_rng(seed); H,W=I.shape[:2]; s=H/512; I=I.astype(np.uint8); g=cv2.GaussianBlur(cv2.cvtColor(I,cv2.COLOR_BGR2GRAY).astype(np.float32),(0,0),5*s); gx,gy=cv2.Sobel(g,cv2.CV_32F,1,0),cv2.Sobel(g,cv2.CV_32F,0,1); ang=np.arctan2(gy,gx)+np.pi/2; mag=np.hypot(gx,gy); O=cv2.GaussianBlur(I,(0,0),9*s); hm=np.zeros((H,W),np.float32); ed=cv2.dilate(cv2.GaussianBlur(mag,(0,0),2*s),np.ones((5,5)))
    for j,(b,n) in enumerate(kat):
        S=cv2.GaussianBlur(I,(0,0),b*.28*s+.1); xs=r.integers(0,W,n); ys=r.integers(0,H,n)
        for x,y in zip(xs,ys):
            if j>=2 and ed[y,x]<(5 if j==2 else 9) and r.random()<.75: continue
            a=ang[y,x] if mag[y,x]>3 else .25*np.sin(x*.01+y*.013)*2; a+=r.normal(0,.18); L=b*r.uniform(1.0,2.6)*s*.5; c=S[y,x].astype(float)*r.uniform(.90,1.10)+r.normal(0,5,3); p=(int(x-L*np.cos(a)),int(y-L*np.sin(a))); q=(int(x+L*np.cos(a)),int(y+L*np.sin(a))); t=max(1,int(b*s*k*r.uniform(.45,.8))); cv2.line(O,p,q,tuple(float(v) for v in c.clip(0,255)),t,cv2.LINE_AA); cv2.line(hm,p,q,float(r.random()),t,cv2.LINE_AA)
    hm=cv2.GaussianBlur(hm,(0,0),.8*s); e=(cv2.Sobel(hm,cv2.CV_32F,1,0)+cv2.Sobel(hm,cv2.CV_32F,0,1)); return np.clip(O*(1+.07*np.clip(e,-1.5,1.5))[...,None],0,255).astype(np.uint8)
def zemin(H,W,seed):
    r=np.random.default_rng(seed); asp=W/H; y,x=np.mgrid[0:H,0:W]/H
    def N(s,o=5):
        a=np.zeros((H,W))
        for k in range(o): a+=cv2.resize(r.random((int(s*2**k)+2,int(s*asp*2**k)+2)),(W,H),interpolation=cv2.INTER_CUBIC)/2**k
        return a/1.94
    return r,x,y,asp,N
def gok(x,y,N,a,b,u=.55,bulut='#fff0dc'):
    t=(y/u).clip(0,1)[...,None]**1.2; I=C(a)*(1-t)+C(b)*t; q=cv2.resize(N(2.4),None,fx=1,fy=.45); q=np.concatenate([q]*3)[:y.shape[0]]; c=np.clip((q-.50)*5,0,1)[...,None]; s=np.clip((q-.62)*5,0,1)[...,None]; return I*(1-c*.75)+(C(bulut)*(1-s*.25)+C(a)*s*.25)*c*.75
def agac(I,x,y,cx,base,h,r,koyu,acik):
    d=np.zeros(I.shape[:2],bool); 
    cv2.line(I,(int(cx*I.shape[0]),int(base*I.shape[0])),(int(cx*I.shape[0]),int((base-h*.6)*I.shape[0])),(28,38,52),max(2,int(h*I.shape[0]*.05)))
    for k in range(70): a=r.uniform(0,6.28); q=r.random()**.5; X=cx+q*h*.38*np.cos(a); Y=base-h*.72+q*h*.36*np.sin(a); f=np.clip((.5-.9*np.sin(a)*q+.3*np.cos(a)*q)+r.normal(0,.12),0,1); c=C(koyu)*(1-f)+C(acik)*f; cv2.circle(I,(int(X*I.shape[0]),int(Y*I.shape[0])),max(2,int(h*I.shape[0]*r.uniform(.05,.10))),tuple(c),-1,cv2.LINE_AA)
def servi(I,cx,base,h,koyu,acik,r):
    H=I.shape[0]
    for k in range(80): t=r.random(); w=h*.11*np.sin(np.pi*min(1,t*.85+.12)); o=r.uniform(-1,1); f=np.clip(.45+.5*o+r.normal(0,.1),0,1); cv2.ellipse(I,(int((cx+o*w)*H),int((base-t*h)*H)),(max(1,int(h*H*.018)),max(2,int(h*H*.055))),0,0,360,tuple(C(koyu)*(1-f)+C(acik)*f),-1,cv2.LINE_AA)
def ev(I,cx,by,w,h,duvar,cati):
    H=I.shape[0]; p=lambda X,Y:[int(X*H),int(Y*H)]; cv2.fillPoly(I,[np.array([p(cx-w,by),p(cx+w,by),p(cx+w,by-h),p(cx-w,by-h)])],tuple(C(duvar))); cv2.fillPoly(I,[np.array([p(cx+w*.35,by),p(cx+w,by),p(cx+w,by-h),p(cx+w*.35,by-h)])],tuple(C(duvar)*.72)); cv2.fillPoly(I,[np.array([p(cx-w*1.15,by-h),p(cx+w*1.15,by-h),p(cx+w*.8,by-h*1.6),p(cx-w*.8,by-h*1.6)])],tuple(C(cati)))
    for i in(-.6,-.1): cv2.rectangle(I,p(cx+w*i-w*.10,by-h*.72),p(cx+w*i+w*.10,by-h*.35),(40,48,66),-1)
def manzara(H,W,seed):
    r,x,y,asp,N=zemin(H,W,seed*7+3); P=[('#4a7aa8','#f6d9a4','#7f8fb0','#6f8a4a','#2c3a22','#c9b25a'),('#c8604a','#ffd98a','#6a5a86','#7a6a34','#2a2a1c','#d89a3a'),('#5f93b8','#f2ead2','#8aa0b4','#5f9a50','#23402a','#a8c860'),('#3a4a86','#f4a07a','#4f4a7a','#4a6a50','#1a2a2a','#8fae5a')][seed%4]
    I=gok(x,y,N,P[0],P[1]); sx=asp*(.28 if seed%2 else .72); d=np.hypot(x-sx,y-.30); I=I+(np.exp(-(d/.16)**2)*70)[...,None]*np.array([.5,.85,1]); I[d<.032]=(215,245,255)
    for k,(h,am,mix) in enumerate(((.44,.16,.55),(.52,.12,.25))): n=N(2.2+k*1.6,6)[H//2+k*9]; l=h-am*(np.abs(n-.5)*2.6)-.03*np.sin(x[0]*4+seed+k); m=(y>l[None]); sh=np.clip(.75+(np.gradient(l)*H*.25)[None]+.5*(N(9)-.5),.45,1.3)[...,None]; c=C(P[2])*(1-mix)+C(P[1])*mix; I=np.where(m[...,None],c*sh,I)
    l=.60+.05*np.sin(x[0]*2.3+seed); g=(C(P[3])*(1-np.clip((y-.6)*1.2,0,1)[...,None])+C(P[4])*np.clip((y-.6)*1.2,0,1)[...,None]); s=np.clip((N(12)-.5)*2.4,0,1)[...,None]; I=np.where((y>l[None])[...,None],g*(.85+.3*N(20)[...,None])*(1-s*.6)+C(P[5])*s*.6,I)
    yol=asp*.52+.22*np.sin((y-.6)*7+seed)*(y-.55); m=(np.abs(x-yol)<(y-.60)*.22)&(y>.62); I=np.where(m[...,None],C('#d8bf92')*(.8+.35*N(18)[...,None]),I); I=I.clip(0,255).astype(np.float32).copy()
    ev(I,asp*(.66 if seed%2 else .33),.655,.075,.075,'#efe2c8','#b04a34'); ev(I,asp*(.66 if seed%2 else .33)+.12,.665,.045,.055,'#e2cfae','#9a3c30')
    for cx,h in((asp*.30,.20),(asp*.44,.16),(asp*.80,.22)): agac(I,x,y,cx+r.uniform(-.03,.03),.69,h,r,P[4],P[5])
    for k in range(3): servi(I,asp*(.90 if seed%2==0 else .08)+k*.055-.05,.80+.02*k,.42-.05*k,P[4],P[3],r)
    for _ in range(260): X=r.random()*W; Y=H*(.78+.22*r.random()); cv2.circle(I,(int(X),int(Y)),r.integers(1,4),tuple(C(['#e4526e','#f0d9a0','#e4a03a','#ffffff'][r.integers(4)])),-1)
    return firca(I,seed)
def deniz(H,W,seed):
    r,x,y,asp,N=zemin(H,W,seed*5+1); P=[('#4f7fa8','#ffd9a0','#1f5f78','#ffe0b0'),('#6a4a7a','#ff9a6a','#23405f','#ffb07a'),('#7fa8bc','#f0ead8','#2a7a80','#eef6ee')][seed%3]; u=.52; I=gok(x,y,N,P[0],P[1],u); sx=asp*.68; d=np.hypot(x-sx,y-.36); I=I+(np.exp(-(d/.17)**2)*80)[...,None]*np.array([.45,.8,1]); I[d<.034]=(210,240,255)
    n=N(2.4,6)[H//3]; l=.50-.13*np.abs(n-.42)*2; I=np.where(((y>l[None])&(y<u))[...,None],C('#6f7a9a')*.9+C(P[1])*.12,I); t=((y-u)/(1-u)).clip(0,1)
    wv=np.sin((t**.55)*95+N(5)*9+np.sin(x*9)*.6); w=C(P[2])*(1.25-.75*t[...,None])*(.88+.24*(wv>0)[...,None]); w=w+np.clip(wv-.55,0,1)[...,None]*C(P[3])*.55*(1-.3*t[...,None]); pr=np.exp(-((x-sx)/(.03+.16*t))**2)*(wv>-.1); w=w*(1-.75*pr[...,None])+C(P[3])*.75*pr[...,None]; I=np.where((y>u)[...,None],w,I).clip(0,255).astype(np.float32).copy()
    def yelk(cx,by,s,c='#f6efe0'):
        q=lambda X,Y:[int((cx+X*s)*H),int((by+Y*s)*H)]; cv2.fillPoly(I,[np.array([q(-.62,0),q(.66,0),q(.44,.17),q(-.46,.17)])],tuple(C('#6a2a1c'))); cv2.line(I,q(-.55,.02),q(.6,.02),tuple(C('#e0b070')),max(1,int(s*H*.03))); cv2.line(I,q(0,0),q(0,-1.25),(30,40,60),max(1,int(s*H*.03))); cv2.fillPoly(I,[np.array([q(.04,-1.2),q(.10,-.7),q(.62,-.10),q(.04,-.10)])],tuple(C(c))); cv2.fillPoly(I,[np.array([q(-.04,-1.1),q(-.04,-.10),q(-.46,-.10)])],tuple(C(c)*.80)); 
        for k in range(14): X=cx+r.uniform(-.5,.5)*s; Y=by+s*(.22+.07*k); cv2.line(I,(int((X-s*.10)*H),int(Y*H)),(int((X+s*.10)*H),int(Y*H)),tuple(C(c)*.75),max(1,int(H*.006)))
    yelk(asp*.36,.70,.27); yelk(asp*.82,.545,.075); yelk(asp*.14,.55,.06,'#f0c8a0')
    for k in range(9): X,Y=r.uniform(.1,.9)*asp*H,r.uniform(.10,.34)*H; s=H*.014; cv2.polylines(I,[np.array([[X-s,Y-s*.5],[X-s*.4,Y-s*.8],[X,Y],[X+s*.4,Y-s*.8],[X+s,Y-s*.5]],np.int32)],False,(70,60,60),2,cv2.LINE_AA)
    return firca(I,seed)
def cicek(H,W,seed):
    r,x,y,asp,N=zemin(H,W,seed*11+5); P=[('#3a4a3a','#8a7a4a','#7a4a2a'),('#5a2f3a','#b07a5a','#6a3f2a'),('#2f4458','#7f98a0','#8a6a48')][seed%3]; d=np.hypot((x-asp*.38)/asp,y-.35)[...,None]; I=C(P[1])*(1-np.clip(d*1.5,0,1))+C(P[0])*np.clip(d*1.5,0,1); I=I*(.8+.4*N(5)[...,None]); I=np.where((y>.74)[...,None],C(P[2])*(1.15-.5*(y-.74)[...,None]*3)*(.8+.4*N(14)[...,None]),I); I=I.clip(0,255).astype(np.float32).copy(); q=lambda X,Y:(int(X*H),int(Y*H)); cx=asp*.45
    cv2.ellipse(I,q(cx+.12,.84),(int(.26*H),int(.035*H)),0,0,360,tuple(C(P[2])*.45),-1,cv2.LINE_AA)
    for k in range(60): # vazo
        t=k/59; v=.52+.32*t; w=.055+.075*np.sin(np.pi*min(1,(t*1.05+.02))**.8)
        for u in np.linspace(-1,1,40): c=C('#e8e4da')*(1.05-.45*(u+.25)**2) if (t<.32 or t>.72) or abs(np.sin(u*6+t*9))>.45 else C('#2f5f9a')*(1.15-.45*(u+.25)**2); cv2.circle(I,q(cx+u*w,v),max(2,int(H*.006)),tuple(c.clip(0,255)),-1)
    fl=[(cx+r.normal(0,.13),.33+r.normal(0,.10)) for _ in range(26)]
    for X,Y in fl: cv2.line(I,q(cx+r.uniform(-.03,.03),.53),q(X,Y),tuple(C('#3a5a2a')),max(2,int(H*.008)),cv2.LINE_AA)
    for _ in range(90): a=r.uniform(0,6.28); u=r.random()**.5*.24; cv2.ellipse(I,q(cx+u*np.cos(a),.36+u*.8*np.sin(a)),(int(.030*H),int(.010*H)),r.uniform(0,180),0,360,tuple(C(['#4a7a3a','#2f5a2f','#6f9a4a'][r.integers(3)])),-1,cv2.LINE_AA)
    for X,Y in fl:
        c=C(['#e4526e','#f0d9a0','#e8893a','#f4f0ea','#b85aa8','#d83a3a'][r.integers(6)]); R=r.uniform(.026,.046)
        for ring,kk in((1,.78),(.62,1.0),(.3,1.12)):
            for a in np.linspace(0,6.28,9)[:-1]+r.uniform(0,1): cv2.ellipse(I,q(X+R*ring*np.cos(a)*.7,Y+R*ring*np.sin(a)*.7),(int(R*H*.52),int(R*H*.32)),np.degrees(a),0,360,tuple((c*kk*(1-.16*np.sin(a))).clip(0,255)),-1,cv2.LINE_AA)
    for X,Y,R,c in((asp*.70,.80,.062,'#d8782a'),(asp*.79,.83,.055,'#c8382a'),(asp*.22,.82,.055,'#c8b03a')):
        cv2.ellipse(I,q(X+.03,Y+R*.85),(int(R*H*1.1),int(R*H*.28)),0,0,360,tuple(C(P[2])*.5),-1,cv2.LINE_AA)
        for k in range(16): t=k/15; cv2.circle(I,q(X-R*.32*t,Y-R*.34*t),int(R*H*(1-t*.9)),tuple((C(c)*(.55+.65*t)+t**4*60).clip(0,255)),-1,cv2.LINE_AA)
    return firca(I,seed)
if __name__=='__main__':
    cv2.imwrite('../cache/ressam.png',np.concatenate([cicek(384,500,k) for k in range(3)],1))
