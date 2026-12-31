# Ekinler: 1,25 m kareye bir öbek. <ad>2 büyüyen, <ad>3 olgun, <ad>u uzaktan olgun; kare, filiz ortak. python esya.py ciftlik_ekin.py <çalışma>; node paketle.mjs … --esya ekin
from kit import *
G1,G2,G3='#3f7f38','#5a9c42','#84bc50'
def yp(g,p,a,L,w,el=.5,cell=11,col=G2,bend=.2,wind=.3): d=A([cos(a)*cos(el),sin(el),sin(a)*cos(el)]); s=A([-sin(a),0,cos(a)]); g.card(p,s*w,d*L,cell,col,n=A([cos(a)*.3,1,sin(a)*.3]),wind=wind,w0=.03,bend=bend)
def yay(n,q=.40,s=0): return [(q*math.sqrt((i+.5)/n)*cos(i*2.399+s),q*math.sqrt((i+.5)/n)*sin(i*2.399+s)) for i in range(n)]
K4=[(-.30,-.28),(.30,-.26),(-.28,.30),(.30,.30)]; K2=[(-.27,.04),(.28,-.04)]
def top(g,p,r,col,sc=(1,1,1),n=6,**k): g.lathe([(r*sin(pi*i/4),-r*cos(pi*i/4)) for i in range(5)],p,n=n,sc=sc,crease=80,col=col,wind=.1,**k)
def kare():
    g=G(); 
    for z in(-.36,0,.36): g.raw([(-.56,0,z-.17),(-.56,.085,z),(-.56,0,z+.17),(.56,0,z-.17),(.56,.085,z),(.56,0,z+.17)],[(-.3,.3,-.9),(0,1,0),(-.3,.3,.9),(.3,.3,-.9),(0,1,0),(.3,.3,.9)],[(0,0),(.17,0),(.34,0),(0,1.1),(.17,1.1),(.34,1.1)],[(0,1,4,3),(1,2,5,4)],'#ffffff',SOIL)
    return g
def filiz():
    g=G(); [yp(g,(x,.05,z),k*pi+i,.17,.12,.6,col='#8fd05a',bend=.25,wind=.2) for i,(x,z) in enumerate(K4) for k in(0,1)]; return g
def marul(s):
    g=G(); r=1 if s!=2 else .62; n=6 if s=='u' else 8
    for i,(x,z) in enumerate(((-.29,-.02),(.29,.02)) if s=='u' else ((-.30,-.27),(.30,-.27),(-.30,.29),(.30,.29))):
        for k in range(n): t=k/n; yp(g,(x,.05,z),k*2.399+i,(.34-.10*t)*r,(.30-.06*t)*r,.35+.85*t,col=['#6cbc3c','#8ad04a','#b6e468'][min(2,int(t*3))],bend=-.12,wind=.08)
    return g
def havuc(s):
    g=G(); h=.30 if s==2 else .42
    for i,(x,z) in enumerate(K4+[(0,0)]):
        if s=='u' and i>3: continue
        g.tuft((x,.05,z),h,h*.85,3,['#5aa84a','#6cb656'][i%2],n=2,seed=i,wind=.35)
        if s==3: top(g,(x+.02,.075,z+.03),.068,'#ff8426',(1,.9,1))
    return g
def bugday(s):
    g=G(); H=.55 if s==2 else .82; c=['#a6c458','#c0cc62'] if s==2 else ['#e6b344','#f2cc62']
    for i,(x,z) in enumerate(yay(5 if s=='u' else 9,.50)): g.tuft((x,.03,z),H*(1+.05*(i%3)),.36,13,c[i%2],n=2,seed=i,wind=.55)
    if s==3:
        for i,(x,z) in enumerate(yay(13,.52,.5)): h=H*(.90+.05*(i%4)); l=.07*(-1)**i; g.kalas((x,h-.05,z),(x+l,h+.13,z+l*.4),.034,.034,['#f2c454','#e8ae3c'][i%2],FAB,wind=.55)
    return g
def cilek(s):
    g=G(); n=4 if s=='u' else 6
    for i,(x,z) in enumerate(K4):
        for k in range(n): yp(g,(x,.05,z),k*6.28/n+i,.22 if s==2 else .27,.20 if s==2 else .24,.55-.06*(k%3),col=['#3f8a3a','#5aa446'][k%2],bend=.3)
        if s==2: g.card((x,.20,z),(.10,0,0),(0,.02,.10),5,'#ffffff',n=(0,1,.2),wind=.2)
        else:
            for k in range(1 if s=='u' else 3): a=k*2.1+i*.7+.6; top(g,(x+.21*cos(a),.105,z+.21*sin(a)),.062,'#ee2c40',(1,1.15,1),n=5)
    return g
def domates(s):
    g=G(); H=.70 if s==2 else 1.0
    for i,(x,z) in enumerate(K2):
        g.kutu((.03,H+.14,.03),(x,0,z),col='#a8794c',lay=WOOD); g.canopy([(x,H*(.32+.40*k),z,.23-.03*k,H*.26,.23-.03*k) for k in range(2)],{2:12,3:15,'u':7}[s],.36,[2,1],[G1,G2,G3],i+3,wind=.25,shell=.42,dark=.80,lit=1.1)
        if s!=2:
            for k in range(3 if s=='u' else 6): a=k*2.399+i; top(g,(x+.24*cos(a),H*(.20+.11*k),z+.24*sin(a)),.078,['#e8412f','#f2572f','#e8412f'][k%3],(1,.88,1),n=5 if s=='u' else 6)
    return g
def patates(s):
    g=G()
    for i,(x,z) in enumerate(K4):
        g.canopy([(x,.24,z,.17,.17,.17)],{2:8,3:8,'u':4}[s],.27,[2,1],[G1,'#54903e','#88b456'] if s==2 else ['#6a8a3a','#9aa44a','#c0b45a'],i,wind=.28,shell=.42,dark=.80,lit=1.1)
        if s==2: g.card((x,.38,z),(.13,0,0),(0,0,.13),10,'#ffffff',n=(0,1,.2),wind=.3)
        if s==3: [top(g,(x+.18*cos(a),.09,z+.18*sin(a)),.070,'#d8a45c',(1.25,.82,1),n=5) for a in(i,i+2.6)]
    return g
def misir(s):
    g=G(); H=1.05 if s==2 else 1.60
    for i,(x,z) in enumerate(K4):
        if s=='u' and i>2: continue
        h=H*(1-.05*i); g.kalas((x,0,z),(x+.02,h,z),.035,.035,'#7fb04a',wind=.18,sil='kf'); [yp(g,(x,h*(.14+.14*k),z),k*2.7+i,h*.34+.08,.17,1.05-.05*k,col=['#4f9a3a','#6cb048','#86c458'][k%3],bend=.75,wind=.4) for k in range(4 if s=='u' else 5)]; g.tuft((x,h*.95,z),.28,.22,13,'#b8cc6a' if s==2 else '#e8cf7a',n=1,seed=i,wind=.5,w0=.25)
        if s!=2: a=i*1.4; g.lathe([(0,0),(.056,.05),(.056,.17),(0,.29)],(x+.06*cos(a),h*.50,z+.06*sin(a)),(18*sin(a),0,-18*cos(a)),n=6,cols=['#9cc45a','#ffcf3a','#ffd84a','#ffe27a'],wind=.15,crease=80)
    return g
def biber(s):
    g=G(); H=.46 if s==2 else .64
    for i,(x,z) in enumerate(K4):
        g.canopy([(x,H*.58,z,.18,H*.42,.18)],{2:9,3:10,'u':5}[s],.29,[2,1],[G1,G2,G3],i,wind=.25,shell=.42,dark=.80,lit=1.1)
        if s!=2: [g.lathe([(0,-.17),(.040,-.05),(.026,0),(0,.01)],(x+.18*cos(a),H*.66,z+.18*sin(a)),(12*cos(a),0,0),n=5,col=['#dc2a2c','#ee4a26'][(i+j)%2],wind=.2,crease=80) for j,a in enumerate((i,)if s=='u' else(i,i+2.1,i+4.2))]
    return g
def aycicek(s):
    g=G(); H=1.0 if s==2 else 1.45
    for i,(x,z) in enumerate(K2+[(.02,.34)]):
        h=H*[1,.88,.76][i]; g.kalas((x,0,z),(x,h,z+.05),.038,.038,'#5a8a3c',wind=.12,sil='kf'); [yp(g,(x,h*(.2+.15*k),z),k*2.4+i,.32,.26,.3,col=['#4a8a3a','#66a448'][k%2],bend=.2) for k in range(3 if s=='u' else 4)]
        if s==2: top(g,(x,h+.02,z+.06),.085,'#7fb04a',(1,1,.7))
        else: no=nrm(A([x*.3,.34,1.])); r=nrm(np.cross(A([0,1,0]),no)); u=np.cross(no,r); t=A([x,h,z+.08]); q=.50; g.card(t-u*q/2+no*.03,r*q,u*q,5,'#ffc42e',n=no,wind=.2); g.lathe([(.11,0),(.07,.04),(0,.048)],t+no*.03,(71,0,0),n=8,col='#5a3420',lay=SOIL,wind=.2)
    return g
def sarmasik(g,n,q,cs,seed=1): [yp(g,(x*.8,.05,z*.8),math.atan2(z,x)+.5*(-1)**k,.30,.30,.25+.25*(k%3),col=cs[k%3],bend=.25,wind=.2) for k,(x,z) in enumerate(yay(n,q,seed))]
def balkabagi(s):
    g=G(); sarmasik(g,{2:14,3:14,'u':8}[s],.52,(G1,'#5a9440','#86b04c'),2)
    if s==2: g.card((.1,.16,.1),(.24,0,0),(0,.08,.22),5,'#ffb02a',n=(0,1,.3),wind=.2)
    for x,z,r in (() if s==2 else ((.03,.06,.30),) if s=='u' else ((.05,.10,.29),(-.34,-.24,.18))):
        n=8 if s=='u' else 16; V=[];N=[];C_=[];F=[]; m=5
        for i in range(m+1):
            for j in range(n+1): t=pi*i/m; a=2*pi*j/n; o=.90 if j%2 else 1.04; d=A([sin(t)*cos(a),-cos(t),sin(t)*sin(a)]); V.append(A([x,r*.78,z])+d*A([r*o,r*.80,r*o])); N.append(d); C_.append(hx('#e87a1c' if j%2 else '#fb9a34'))
        for i in range(m):
            for j in range(n): q=i*(n+1)+j; F.append((q,q+1,q+n+2,q+n+1))
        g.raw(V,N,None,F,A(C_)); g.kalas((x,r*1.4,z),(x+.03,r*1.85,z+.03),.05,.05,'#7a9a3e')
    return g
def karpuz(s):
    g=G(); sarmasik(g,{2:14,3:13,'u':8}[s],.52,(G1,'#4f9440','#7cb450'))
    if s==2: top(g,(.05,.13,.1),.09,'#6aa84e')
    for x,z,r in (() if s==2 else ((.03,.06,.28),) if s=='u' else ((.06,.10,.28),(-.33,-.24,.19))):
        n=8 if s=='u' else 14; V=[];N=[];C_=[];F=[]; m=5
        for i in range(m+1):
            for j in range(n+1): t=pi*i/m; a=2*pi*j/n; d=A([sin(t)*cos(a),-cos(t),sin(t)*sin(a)]); V.append(A([x,r*.92,z])+d*A([r*1.10,r*.92,r])); N.append(d); C_.append(hx('#2c6a36' if j%2 else '#86c862'))
        for i in range(m):
            for j in range(n): q=i*(n+1)+j; F.append((q,q+1,q+n+2,q+n+1))
        g.raw(V,N,None,F,A(C_))
    return g
def lavanta(s):
    g=G(); H=.42 if s==2 else .66
    for i,(x,z) in enumerate(K4+[(0,0)]): 
        if s=='u' and i>3: continue
        g.tuft((x,.03,z),H*(1+.06*(i%3)),H*.92,9 if s!=2 else 13,['#b48cff','#a27cf2'][i%2] if s!=2 else '#8fae7a',n=2,seed=i,wind=.5)
        if s==3: g.tuft((x,.03,z),H*.45,H*.7,13,'#7f9c6c',n=1,seed=i+9,wind=.3)
    return g
EK=dict(marul=marul,havuc=havuc,bugday=bugday,cilek=cilek,domates=domates,patates=patates,misir=misir,biber=biber,aycicek=aycicek,balkabagi=balkabagi,karpuz=karpuz,lavanta=lavanta)
ESYA={'kare':(kare,{}),'filiz':(filiz,{}),**{f'{n}{s}':((lambda f=f,s=s:f(s)),{}) for n,f in EK.items() for s in(2,3,'u')}}
