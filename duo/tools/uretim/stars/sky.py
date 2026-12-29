import numpy as np, cv2, sys
from scipy.ndimage import gaussian_filter as gf
cv2.setNumThreads(2); W,H=1080,1680; O='/home/user/Tavla-/duo/web/assets/games/stars/'
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def noise(n,seed,asp=H/W):
    r=np.random.RandomState(seed); g=r.rand(int(n*asp)+3,n+3).astype(np.float32); return cv2.resize(g,(W,H),interpolation=cv2.INTER_CUBIC)
def fbm(b,o,s,g=.55): 
    a=1;t=0;z=np.zeros((H,W),np.float32)
    for i in range(o): z+=a*noise(int(b*2**i),s*31+i); t+=a; a*=g
    return z/t
def ridged(b,o,s,g=.55):
    a=1;t=0;z=np.zeros((H,W),np.float32)
    for i in range(o): z+=a*(1-np.abs(2*noise(int(b*2**i),s*37+i)-1)); t+=a; a*=g
    return z/t
def warp(im,dx,dy): return cv2.remap(im,xx+dx.astype(np.float32),yy+dy.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
C=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)/255
TH={ # üst, orta, ufuk, bant sıcak, bant soğuk, bulutsu, açı, tohum
'ilkbahar':('#060a22','#111f4e','#2c4a78','#ffe2bd','#86a8ff','#ff86b8',58,3),
'yaz':('#050820','#10205a','#1f5a86','#ffd9a4','#7fb2ff','#ff7fa6',66,8),
'sonbahar':('#0a0820','#241b52','#7a4560','#ffd0a0','#9b8cff','#ff8f6a',50,12),
'kis':('#050a22','#122a5e','#4a78a8','#eaf2ff','#7ec4ff','#9d8cff',120,21),
'kutup':('#030b1e','#0b2a4c','#1c5c68','#d9ffe9','#64e0d0','#6a8cff',75,27),
'guney':('#07071e','#231a50','#8a4a4e','#ffdcae','#8f9bff','#ff7b8a',40,33),
'kalp':('#0b0724','#2c1550','#7a3568','#ffd6e6','#8f8cff','#ff6fae',62,41)}
def sky(k):
    top,mid,hor,warm,cool,neb,ang,sd=TH[k]; v=(yy/H)[...,None]
    im=C(top)*(1-np.clip(v/.55,0,1))+C(mid)*np.clip(v/.55,0,1); im=im+(C(hor)-im)*np.clip((v-.5)/.5,0,1)**1.6*.85
    wx=(fbm(3,4,sd+1)-.5)*260; wy=(fbm(3,4,sd+2)-.5)*260
    a=np.radians(ang); cx,cy=W*.5,H*.46; d=((xx-cx)*np.sin(a)-(yy-cy)*np.cos(a)+wx*.55)/W; l=((xx-cx)*np.cos(a)+(yy-cy)*np.sin(a))/H
    band=np.exp(-(d/.235)**2); core=np.exp(-(d/.13)**2)*np.exp(-(l/.55)**2)
    n=warp(fbm(4,7,sd+3),wx*.8,wy*.8); n2=warp(fbm(9,6,sd+4),wy,wx); dust=warp(ridged(4,7,sd+5),wx*.9,wy*.9); dn=np.clip((dust-.58)*3.4,0,1)*np.exp(-((d+.02+(n-.5)*.16)/.13)**2)
    I=band*np.clip(n*1.9-.42,0,1.4)**1.25
    im=im+(C(cool)*I[...,None]*.52)+(C(warm)*(core*np.clip(n*2.0-.4,0,1.5))[...,None]*.62)
    hb=np.clip(n2*2.4-1.25,0,1)*np.exp(-(d/.3)**2); im=im+C(neb)*(hb**1.4)[...,None]*.55
    im=im*(1-dn[...,None]*np.array([.62,.66,.58],np.float32)); 
    out=np.clip(fbm(3,5,sd+9)*2-1.0,0,1)*(1-band); im=im+C(neb)*(out**2)[...,None]*.16+C(cool)*(np.clip(fbm(4,5,sd+10)*2-1.05,0,1)**2)[...,None]*.2
    if k=='kutup': # kutup ışığı
        for j,(c,off,am) in enumerate((('#5effc0',.0,.75),('#6ad8ff',.16,.4),('#c07bff',-.13,.3))):
            y0=H*(.36+off)+90*np.sin(xx/W*5+j*2)+140*(noise(5,sd+50+j)-.5); u=(y0-yy)/H; cur=np.where(u>0,np.exp(-u/.2),np.exp(u/.02)); ray=.45+.75*cv2.resize(np.random.RandomState(sd+j).rand(1,90).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC); im=im+C(c)*(cur*ray*(.4+noise(4,sd+70+j)))[...,None]*am*.55
    # yıldızlar
    r=np.random.RandomState(sd); den=np.clip(band*1.1*np.clip(n*1.8-.3,0,1.3)*(1-dn*.85)+.12,0,1.4); st=np.zeros((H,W,3),np.float32); N=52000; X=r.randint(2,W-2,N);Y=r.randint(2,H-2,N); keep=r.rand(N)<den[Y,X]; X,Y=X[keep],Y[keep]; b=.12+.55*r.rand(len(X))**5; pal=np.array([C('#a9c8ff'),C('#ffffff'),C('#fff0c8'),C('#ffc890'),C('#ff9d80')]); col=pal[r.choice(5,len(X),p=[.34,.34,.16,.11,.05])]; np.add.at(st,(Y,X),col*b[:,None]); im=im+cv2.GaussianBlur(st,(0,0),.65)*2.1
    M=150; X=r.randint(6,W-6,M);Y=r.randint(6,int(H*.97),M); st=np.zeros((H,W,3),np.float32); st[Y,X]=pal[r.choice(5,M,p=[.36,.28,.16,.13,.07])]*(.3+r.rand(M)**4*1.5)[:,None]; im=im+cv2.GaussianBlur(st,(0,0),1.15)*7+cv2.GaussianBlur(st,(0,0),5)*22
    # köşe karartma + sinema eğrisi
    q=1-.34*np.clip(np.hypot((xx-W/2)/W,(yy-H*.45)/H)*1.55-.35,0,1)**1.5; im=im*q[...,None]; im=np.clip(im,0,None); im=im/(1+im*.28)*1.12; im=im+(np.random.RandomState(1).rand(H,W,1)-.5)/255*2.2
    cv2.imwrite(O+f'gok-{k}.webp',(np.clip(im,0,1)[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,76])
# ---------- ufuk ----------
LW,LH=1080,520
def ridge(seed,base,amp,rough=6,n0=3):
    r=np.random.RandomState(seed); x=np.linspace(0,1,LW); y=np.zeros(LW)
    for o in range(rough): n=n0*2**o; p=r.rand(n+2); y+=amp*.5**o*np.interp(x*n,range(n+2),p) if o>1 else amp*.5**o*cv2.resize(p.astype(np.float32)[None],(LW,1),interpolation=cv2.INTER_CUBIC)[0]
    return base-y
SS=2
class Land:
    def __init__(s): s.im=np.zeros((LH*SS,LW*SS,4),np.float32)
    def layer(s,m,c1,c2,y0,y1,a=1.):
        t=np.clip((np.arange(LH*SS)[:,None]/SS-y0)/(y1-y0),0,1)[...,None]; col=C(c1)*(1-t)+C(c2)*t; m=m.astype(np.float32)/255*a; A=s.im[...,3]; s.im[...,:3]=s.im[...,:3]*(1-m[...,None])+col*m[...,None]; s.im[...,3]=m+A*(1-m)
    def ridge(s,ys,c1,c2,extra=None,a=1.):
        m=np.zeros((LH*SS,LW*SS),np.uint8); pts=np.c_[np.arange(LW),ys]; cv2.fillPoly(m,[np.round(np.r_[pts,[[LW,LH+9],[0,LH+9]]]*SS*16).astype(np.int32)],255,cv2.LINE_AA,4)
        if extra: extra(m,ys)
        s.layer(m,c1,c2,float(ys.min()),LH,a)
    def glow(s,x,y,r,c,a=1.):
        Y,X=np.mgrid[0:LH*SS,0:LW*SS]; g=np.exp(-((X/SS-x)**2+(Y/SS-y)**2)/(r*r))*a; g=(g*(s.im[...,3]>.0)).astype(np.float32) if False else g.astype(np.float32); A=s.im[...,3]; s.im[...,:3]=np.where(A[...,None]>.02,s.im[...,:3]+C(c)*g[...,None],C(c)); s.im[...,3]=np.maximum(A,np.clip(g,0,1)*(1-A)+A)
    def save(s,k): 
        im=cv2.resize(s.im,(LW,LH),interpolation=cv2.INTER_AREA); cv2.imwrite(O+f'ufuk-{k}.webp',(np.clip(np.dstack([im[...,2],im[...,1],im[...,0],im[...,3]]),0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,80])
def P(m,pts): cv2.fillPoly(m,[np.round(np.array(pts)*SS*16).astype(np.int32)],255,cv2.LINE_AA,4)
def Ci(m,x,y,r): cv2.circle(m,(int(x*SS*16),int(y*SS*16)),int(r*SS*16),255,-1,cv2.LINE_AA,4)
def Ln(m,a,b,w): cv2.line(m,tuple(int(v*SS*16) for v in a),tuple(int(v*SS*16) for v in b),255,max(1,int(w*SS)),cv2.LINE_AA,4)
def pines(seed,n,h0,h1,x0=0,x1=LW):
    def f(m,ys):
        r=np.random.RandomState(seed)
        for _ in range(n):
            x=r.uniform(x0,x1); h=r.uniform(h0,h1); y=ys[int(np.clip(x,0,LW-1))]+6; k=7
            for i in range(k): t=i/k; w=h*.2*(t+.14)*(1+.25*r.rand()); yy_=y-h*(1-t); P(m,[(x,yy_-h*.05),(x+w,yy_+h*.17),(x+w*.35,yy_+h*.14),(x-w*.35,yy_+h*.14),(x-w,yy_+h*.17)])
    return f
def tree(m,x,y,h,seed,leaf=1.,lean=0):
    r=np.random.RandomState(seed)
    def br(x,y,a,l,w,d):
        x2,y2=x+l*np.cos(a),y+l*np.sin(a); Ln(m,(x,y),(x2,y2),w)
        if d==0 or l<4:
            if leaf: 
                for _ in range(int(5*leaf)): Ci(m,x2+r.randn()*9,y2+r.randn()*7,r.uniform(1.5,5.5))
            return
        for _ in range(r.randint(2,4)): br(x2,y2,a+r.uniform(-.62,.62)+lean*.05,l*r.uniform(.62,.82),w*.64,d-1)
    br(x,y,-np.pi/2+lean,h*.27,h*.05,6)
def couple(m,x,y,s): # yan yana oturan iki kişi
    for dx,h,l in ((-11,30,1),(9,27,-1)):
        Ci(m,x+dx*s,y-(h+4)*s,5.4*s); P(m,[(x+(dx-6)*s,y+3*s),(x+(dx-6.5)*s,y-h*.62*s),(x+(dx-3)*s,y-h*s),(x+(dx+3)*s,y-h*s),(x+(dx+6.5)*s,y-h*.62*s),(x+(dx+6)*s,y+3*s)])
    P(m,[(x+4*s,y-31*s),(x+13*s,y-37*s),(x+15*s,y-22*s),(x+11*s,y-20*s)]); Ln(m,(x-6*s,y-20*s),(x+9*s,y-19*s),4.6*s); Ln(m,(x-14*s,y+1*s),(x-30*s,y+4*s),5*s); Ln(m,(x+10*s,y+1*s),(x+27*s,y+4*s),4.6*s)
def telescope(m,x,y,s): Ln(m,(x,y-34*s),(x-16*s,y+2*s),2.4*s); Ln(m,(x,y-34*s),(x+15*s,y+2*s),2.4*s); Ln(m,(x,y-34*s),(x+1*s,y+3*s),2.4*s); Ln(m,(x-22*s,y-22*s),(x+27*s,y-62*s),6*s); Ln(m,(x+16*s,y-53*s),(x+31*s,y-65*s),9*s); Ln(m,(x-22*s,y-22*s),(x-28*s,y-26*s),3.5*s)
def grass(seed,n,h):
    def f(m,ys):
        r=np.random.RandomState(seed)
        for _ in range(n): x=r.uniform(0,LW); y=ys[int(min(x,LW-1))]+3; L=r.uniform(.4,1)*h; Ln(m,(x,y),(x+r.uniform(-.35,.35)*L,y-L),1.2)
    return f
def comb(*fs): return lambda m,ys:[f(m,ys) for f in fs]
def dome(m,ys,x=790,s=1.):
    y=ys[int(x)]+4; cv2.ellipse(m,(int(x*SS),int((y-52*s)*SS)),(int(46*s*SS),int(44*s*SS)),0,180,360,255,-1,cv2.LINE_AA); P(m,[(x-50*s,y+6),(x-50*s,y-52*s),(x+50*s,y-52*s),(x+50*s,y+6)]); P(m,[(x+50*s,y+6),(x+50*s,y-26*s),(x+92*s,y-26*s),(x+92*s,y+6)]); Ln(m,(x+4*s,y-70*s),(x-44*s,y-116*s),13*s)
def lands():
    L=Land(); L.ridge(ridge(1,250,120),'#3a5a8c','#22386c',a=.75); L.ridge(ridge(2,320,110),'#22396c','#182850',pines(3,70,16,34)); f=ridge(5,400,70,5,2)
    def ex(m,ys): grass(4,1500,22)(m,ys); tree(m,170,ys[170]+4,250,11,1.5,.08); couple(m,520,ys[520]+1,1.25); telescope(m,640,ys[640]+2,1.2); [Ci(m,x,ys[int(x)]-np.random.RandomState(int(x)).uniform(10,26),3.2) for x in range(20,1070,37)]
    L.ridge(f,'#101a40','#070b20',ex); L.save('ilkbahar')
    L=Land(); L.ridge(np.full(LW,300.)+2*np.sin(np.arange(LW)/9),'#3c7ea6','#143a66',a=.82); 
    m=np.zeros((LH*SS,LW*SS),np.uint8); r=np.random.RandomState(2)
    for i in range(260): t=r.rand()**1.6; y=306+t*150; w=(10+90*t)*r.rand(); x=540+r.randn()*(60+230*t); Ln(m,(x-w,y),(x+w,y),1+t*1.6)
    L.layer(m,'#d9f2ff','#8fd0ee',300,470,.42); L.ridge(ridge(7,315,120,5,3)+np.maximum(0,np.arange(LW)-60)**1.35*.032,'#1f3f70','#12264e',pines(8,26,16,30,0,330))
    f=ridge(9,430,60,5,2)
    def ex(m,ys): grass(5,900,16)(m,ys); x=860; y=ys[x]+6; P(m,[(x-24,y),(x-15,y-170),(x+15,y-170),(x+24,y)]); P(m,[(x-22,y-168),(x+22,y-168),(x+22,y-176),(x-22,y-176)]); P(m,[(x-12,y-176),(x+12,y-176),(x+12,y-204),(x-12,y-204)]); P(m,[(x-16,y-204),(x,y-226),(x+16,y-204)]); couple(m,430,ys[430]+1,1.3); telescope(m,300,ys[300]+2,1.2)
    L.ridge(f,'#0e1a42','#060a20',ex); L.glow(860,float(f[860])+6-190,44,'#ffe2a0',.95); L.save('yaz')
    L=Land(); L.ridge(ridge(21,240,130),'#8a5470','#4a3560',a=.75); L.ridge(ridge(22,320,120),'#4c335e','#2c2148',lambda m,ys:(pines(3,60,18,40)(m,ys),dome(m,ys,730,1.05))); f=ridge(23,410,70,5,2)
    def ex(m,ys): grass(6,1200,16)(m,ys); tree(m,1000,ys[1000]+4,210,5,1.1,-.05); tree(m,90,ys[90]+4,180,17,.6,.05); couple(m,470,ys[470]+1,1.3); r=np.random.RandomState(4); [cv2.ellipse(m,(int(r.uniform(560,1040)*SS),int(r.uniform(180,400)*SS)),(7,4),r.uniform(0,180),0,360,255,-1,cv2.LINE_AA) for _ in range(26)]
    L.ridge(f,'#1a1030','#0a0718',ex); L.save('sonbahar')
    L=Land(); a=ridge(31,300,220,7,3); L.ridge(a,'#a9c8ea','#3f679c',a=.85); 
    m=np.zeros((LH*SS,LW*SS),np.uint8); r=np.random.RandomState(9)
    for i in range(0,LW-20,7): 
        if a[i]<a.mean()+10: P(m,[(i,a[i]+2),(i+7,a[i+7]+2),(i+10+r.rand()*8,a[i]+22+r.rand()*34),(i+3,a[i]+12+r.rand()*18)])
    L.layer(m,'#eef7ff','#9cc0e8',float(a.min()),300,.32); L.ridge(ridge(32,350,90),'#35598c','#1d3767',pines(33,95,24,52)); f=ridge(34,425,50,4,2)
    def ex(m,ys): x=790; y=ys[x]+8; P(m,[(x-52,y),(x-52,y-42),(x+52,y-42),(x+52,y)]); P(m,[(x-66,y-38),(x,y-88),(x+66,y-38)]); P(m,[(x+24,y-60),(x+24,y-96),(x+38,y-96),(x+38,y-60)]); couple(m,360,ys[360]+1,1.35); telescope(m,490,ys[490]+2,1.2); pines(35,9,90,170,900,1080)(m,ys); pines(36,6,80,150,0,130)(m,ys)
    L.ridge(f,'#6f97c8','#1a2f5c',None); L.ridge(f+3,'#16264f','#0a1230',ex,.0) ; m=np.zeros((LH*SS,LW*SS),np.uint8); ex(m,f); L.layer(m,'#101d44','#0b1434',250,LH); L.ridge(f+10,'#8fb4de','#22396c',None,.9); L.glow(772,float(f[790])-14,20,'#ffd79a',1.); L.glow(808,float(f[790])-14,20,'#ffd79a',1.); L.save('kis')
    L=Land(); L.ridge(ridge(41,290,130,7,4),'#4aa6a8','#1f5a78',a=.7); L.ridge(np.full(LW,352.),'#2b7a8c','#0f3350',a=.9); m=np.zeros((LH*SS,LW*SS),np.uint8); r=np.random.RandomState(3)
    for i in range(230): y=358+r.rand()*110; w=(8+(y-350)*.6)*r.rand(); x=r.rand()*LW; Ln(m,(x-w,y),(x+w,y),1.3)
    L.layer(m,'#9affe0','#3fb0b0',350,470,.35); f=ridge(43,440,46,5,3)
    def ex(m,ys): couple(m,610,ys[610]+1,1.35); telescope(m,740,ys[740]+2,1.2); pines(44,12,70,150,0,230)(m,ys); pines(45,5,60,110,960,1080)(m,ys); x=390;y=ys[x]+6; P(m,[(x-58,y),(x,y-88),(x+58,y)])
    L.ridge(f,'#0d2440','#050d1e',ex); L.glow(390,float(f[390])-22,24,'#ffcf8a',.95); L.save('kutup')
    L=Land(); L.ridge(ridge(51,300,90,5,2),'#8d5666','#4b3158',a=.8); L.ridge(ridge(52,360,60,5,2),'#4c2f52','#2a1c3e'); f=ridge(53,430,46,4,2)
    def aca(m,x,y,h): Ln(m,(x,y),(x+h*.06,y-h*.55),h*.05); [Ln(m,(x+h*.05,y-h*.5),(x+h*d,y-h*.82),h*.026) for d in (-.36,-.16,.1,.3,.46)]; r=np.random.RandomState(int(x)); [cv2.ellipse(m,(int((x+h*r.uniform(-.44,.5))*SS),int((y-h*r.uniform(.8,.92))*SS)),(int(h*r.uniform(.1,.2)*SS),int(h*r.uniform(.03,.06)*SS)),0,0,360,255,-1,cv2.LINE_AA) for _ in range(34)]
    def ex(m,ys): grass(7,1700,20)(m,ys); aca(m,190,ys[190]+5,250); aca(m,930,ys[930]+5,150); couple(m,560,ys[560]+1,1.35); telescope(m,690,ys[690]+2,1.2)
    L.ridge(f,'#1c1030','#0a0616',ex); L.save('guney')
    L=Land(); L.ridge(ridge(61,300,110,5,2),'#8a4a7c','#4a2a62',a=.75); L.ridge(np.full(LW,350.),'#7a4a86','#1d1440',a=.85); m=np.zeros((LH*SS,LW*SS),np.uint8); r=np.random.RandomState(5)
    for i in range(300): y=354+r.rand()*120; w=(6+(y-350)*.7)*r.rand(); x=540+r.randn()*(70+(y-350)*2.2); Ln(m,(x-w,y),(x+w,y),1.4)
    L.layer(m,'#ffd9ec','#c98ad0',350,470,.4); f=np.where(True,ridge(63,455,40,4,2),0)
    def ex(m,ys): 
        grass(8,1000,16)(m,ys); x0,y0=300,ys[300]; P(m,[(x0,y0-34),(780,y0-34),(780,y0-26),(x0,y0-26)]); [Ln(m,(x,y0-30),(x,LH),6) for x in range(320,780,75)]; couple(m,560,y0-34,1.35); tree(m,90,ys[90]+4,260,8,1.4,.1); Ln(m,(740,y0-30),(740,y0-92),4); Ci(m,740,y0-98,9)
    L.ridge(f,'#190d30','#090516',ex); L.glow(740,float(f[300])-98,26,'#ffd79a',1.); L.save('kalp')
if __name__=='__main__':
    if sys.argv[1]=='land': lands()
    else: [sky(k) for k in sys.argv[1:]]
