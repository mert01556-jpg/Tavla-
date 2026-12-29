import sys; sys.path.insert(0,'/tmp/duo-uretim/art/src')
from kit import *
rng=np.random.default_rng(7); sc=reset(); R=int(sys.argv[1]) if len(sys.argv)>1 else 1024
V=[];F=[];Cc=[];nv=0
def add(v,f,c):
    global nv; V.append(np.asarray(v,np.float32)); F.append(np.asarray(f,np.int64)+nv); Cc.append(np.broadcast_to(np.asarray(c,np.float32),(len(v),3))); nv+=len(v)
A=lambda *x:np.array(x,float)
def leaf(o,d,L,W,up=A(0,0,1),prof=None,col=A(.80,.86,.70),vein=.16,fold=.22,curl=.25,lobes=0,n=12,m=8,jit=.08,tipc=None):
    """o: kök, d: yön (xy düzleminde), düzlem normali up. prof(t)->genişlik"""
    d=np.array(d,float); d/=np.linalg.norm(d); up=np.array(up,float); s=np.cross(up,d); s/=np.linalg.norm(s); nn=np.cross(d,s)
    prof=prof or (lambda t:np.sin(np.pi*t**.75)**.8); v=[];c=[]; k=1+rng.normal()*jit; hs=A(rng.normal()*.03,0,rng.normal()*.04)
    for i in range(n+1):
        t=i/n; w=W*.5*max(prof(t),.012)
        if lobes: w*=1+.28*math.sin(t*math.pi*2*lobes)
        for j in range(-m//2,m//2+1):
            u=j/(m/2); z=abs(u)*w*fold-curl*L*t*t+ .012*L*math.sin(t*22-abs(u)*5)*(abs(u)); p=o+d*L*t+s*w*u+nn*z; v.append(p)
            ve=max(0,1-abs(u)*7)+.45*max(0,math.sin(t*28-abs(u)*6)-.82)/.18; q=(col+hs)*k*(.80+.24*t)*(1-.12*abs(u)); q=q*(1+vein*ve)
            if tipc is not None: q=q*(1-t)+tipc*k*t
            c.append(np.clip(q,0,1))
    M=m+1; f=[(i*M+j,i*M+j+1,(i+1)*M+j+1,(i+1)*M+j) for i in range(n) for j in range(m)]; add(v,f,c)
def stem(P,r0,r1,col=A(.62,.55,.42),k=6):
    P=[np.array(p,float) for p in P]; v=[];n=len(P)
    for i,p in enumerate(P):
        t=P[min(i+1,n-1)]-P[max(i-1,0)]; t/=np.linalg.norm(t)+1e-9; a=np.cross(t,A(.3,.2,1)); a/=np.linalg.norm(a); b=np.cross(t,a); r=r0+(r1-r0)*i/(n-1)
        for j in range(k): an=2*math.pi*j/k; v.append(p+(a*math.cos(an)+b*math.sin(an))*r)
    add(v,[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(n-1) for j in range(k)],col)
def ball(o,r,col,n=10,sc=(1,1,1),jit=0):
    v=[];c=[]
    for i in range(n+1):
        for j in range(n*2): a=math.pi*i/n; b=math.pi*j/n; v.append(o+A(math.sin(a)*math.cos(b)*sc[0],math.sin(a)*math.sin(b)*sc[1],math.cos(a)*sc[2])*r)
    add(v,[(i*2*n+j,(i+1)*2*n+j,(i+1)*2*n+(j+1)%(2*n),i*2*n+(j+1)%(2*n)) for i in range(n) for j in range(2*n)],np.clip(np.array(col)*(1+rng.normal()*jit),0,1))
def cell(i): return A((i%4)-1.5,1.5-(i//4),0)
rnd=lambda a,b:rng.uniform(a,b)
def twig(c,seed,nb,nl,L,W,R_=.43,lob=0,prof=None,col=A(.80,.86,.70),dome=.22):
    for b in range(nb):
        a=2*math.pi*b/nb+rnd(-.3,.3); e=c+A(math.cos(a),math.sin(a),0)*R_*rnd(.62,.80)+A(0,0,.02); stem([c+A(0,0,-.05),(c+e)/2+A(0,0,.02),e],.008,.003)
        for k in range(nl):
            t=(k+.6)/nl; p=c+(e-c)*t; sd=1 if k%2 else -1; an=a+sd*rnd(.55,1.05)*(1-.35*t); z=dome*(1-(t*.8)**2)+rnd(-.05,.06)
            l=L*rnd(.75,1.15); mx=.47-np.abs((p-c)[:2]).max(); l=min(l,mx*1.25+.04)
            leaf(p+A(0,0,z),A(math.cos(an),math.sin(an),rnd(-.25,.1)),l,l*W,up=A(rnd(-.45,.45),rnd(-.45,.45),1),lobes=lob,prof=prof,col=col)
        leaf(e+A(0,0,dome*.3),A(math.cos(a),math.sin(a),-.2),min(L,.47-np.abs((e-c)[:2]).max()+.02),min(L,.2)*W,up=A(rnd(-.3,.3),rnd(-.3,.3),1),lobes=lob,prof=prof,col=col)
twig(cell(0),0,7,6,.21,.50); 
twig(cell(1),1,9,7,.19,.52,.45)
twig(cell(2),2,11,9,.115,.62,.45,dome=.3)
# 3 eğrelti
c=cell(3)
for f,(an,Lf) in enumerate(((90,.90),(62,.74),(118,.74),(38,.55),(142,.55))):
    o=c+A(0,-.47,.02*f); d=A(math.cos(math.radians(an)),math.sin(math.radians(an)),0); bend=A(math.copysign(.14,an-90) if False else 0,0,0); sgn=(1 if an<90 else -1 if an>90 else .25)
    P=[o+d*Lf*t+A(sgn*.13*t*t,-.05*t*t,.05*math.sin(t*3)) for t in np.linspace(0,1,14)]; stem(P,.007,.002,A(.55,.6,.4))
    for i in range(1,28):
        t=i/28; k=int(t*13); p=P[k]+(P[k+1]-P[k])*(t*13-k); dd=P[k+1]-P[k]; dd/=np.linalg.norm(dd); w=.17*math.sin(math.pi*min(1,t*.92+.12))**.7*Lf/.9
        for s in(-1,1): sd=A(-dd[1]*s,dd[0]*s,0); leaf(p,sd+dd*.55,w,w*.26,n=6,m=4,up=A(rnd(-.2,.2),rnd(-.2,.2),1),curl=.15)
# 4 gül (üstten): iç içe taç yapraklar
c=cell(4)
def rose(c,R_,col=A(.93,.91,.90)):
    for ring,(r,n,z,til) in enumerate(((.99,5,0,.10),(.84,5,.04,.35),(.68,5,.08,.6),(.52,5,.12,.9),(.37,4,.16,1.2),(.24,3,.20,1.4),(.13,3,.23,1.5))):
        for k in range(n):
            a=2*math.pi*(k+ring*.43)/n+rnd(-.1,.1); w=2*math.pi/n*1.42; v=[];cc=[]; q=1+rnd(-.05,.05)
            for i in range(9):
                for j in range(11):
                    t=i/8; u=j/5-1; rr=R_*(r*.30+r*.70*t)*(1-.30*abs(u)**3.2*t)*(1+.03*math.sin(u*5+ring+k)*t); an=a+u*w*.5*(.70+.30*math.sin(t*2.6)); zz=R_*(z*2.2+til*.30*t*t-.16*max(0,t-.72)*4*(1 if ring<4 else .2)+.05*math.sin(an*7+ring))
                    v.append(c+A(math.cos(an)*rr,math.sin(an)*rr,zz+.012*u)); cc.append(np.clip(col*q*(.50+.56*t)*(1-.02*ring)*A(1,.985-.02*(1-t),.97-.05*(1-t)),0,1))
            add(v,[(i*11+j,i*11+j+1,(i+1)*11+j+1,(i+1)*11+j) for i in range(8) for j in range(10)],cc)
    ball(c+A(0,0,R_*.42),R_*.09,col*.8,6)
rose(c,.46)
# 5 papatya
def daisy(c,R_,n=17,z=0,col=A(.97,.97,.97),cen=A(1.0,.66,.10),up=A(0,0,1),w=.23,cr=.26):
    for lay in range(2):
        for k in range(n): a=2*math.pi*(k+lay*.5)/n+rnd(-.05,.05); leaf(c+A(0,0,z-lay*.02)+A(math.cos(a),math.sin(a),0)*R_*cr*.8,A(math.cos(a),math.sin(a),rnd(-.05,.12)),R_*(1-cr*.8)*rnd(.92,1.02),R_*w*1.25,prof=lambda t:min(1,.5+t*1.2)*(1 if t<.8 else math.sqrt(max(0,1-((t-.8)/.2)**2))),col=col,vein=.02,curl=.12,fold=.12,n=9,m=4,jit=.03)
    ball(c+A(0,0,z+.0),R_*cr,cen*.9,10,(1,1,.55))
    for i in range(90): a=i*2.399; r=R_*cr*.93*math.sqrt(i/90); ball(c+A(math.cos(a)*r,math.sin(a)*r,z+R_*cr*.55*math.sqrt(max(0,1-(r/(R_*cr))**2))),R_*cr*.085,cen*(1.05-.3*(1-i/90)),4)
daisy(cell(5),.465)
# 6 ortanca/floks salkımı
c=cell(6)
for i in range(62):
    a=i*2.399; r=.40*math.sqrt((i+.3)/62); p=c+A(math.cos(a)*r,math.sin(a)*r,.26*math.sqrt(max(0,1-(r/.46)**2))+rnd(-.015,.015)); up=A(math.cos(a)*r*1.6,math.sin(a)*r*1.6,1)
    b0=rnd(0,1.57); q=A(.9,.9,.93)*(1+rng.normal()*.06)
    for k in range(4): an=b0+k*math.pi/2; leaf(p,A(math.cos(an),math.sin(an),-.3*r),.072,.076,up=up,prof=lambda t:math.sin(math.pi*min(1,t*.8+.13))**.6,col=q,n=5,m=4,vein=.05,curl=.1,jit=.02)
    ball(p+A(0,0,.008),.0085,A(.98,.93,.62),4)
# 7 lale (yandan, saplı)
c=cell(7)
def tul(x,y0,h,s,lean):
    o=c+A(x,y0,0); top=o+A(lean,h,0); stem([o,o+A(lean*.2,h*.5,.02),top],.013,.011,A(.50,.72,.36)); 
    for sd,an in((-1,1.2),(1,1.0)): leaf(o+A(0,.0,.02),A(sd*.33,1,.1),h*rnd(.75,.95),.075,up=A(0,-.2,1),prof=lambda t:math.sin(math.pi*min(1,t*.9+.1))**.8,col=A(.52,.76,.42),curl=.0)
    for k,(dx,z,w) in enumerate(((-.055,-.02,.13),(.055,-.02,.13),(-.075,.03,.12),(.075,.03,.12),(0,.06,.155))): leaf(top+A(dx*.25*s,-.01,z*s),A(dx*2.0,1,0),.23*s,w*s,up=A(dx*4,0,1),prof=lambda t:math.sin(math.pi*min(1,t*.72+.22))**.75,col=A(.93,.90,.92),vein=.05,fold=-.35,curl=.0,tipc=A(1.0,.98,.97))
tul(0,-.48,.66,1.15,.02); tul(-.24,-.48,.50,1.0,-.05); tul(.23,-.48,.54,1.0,.06)
# 8 acı bakla (lupin)
c=cell(8)
for x,h,s in((0,.94,1),(-.22,.72,.85),(.23,.66,.8)):
    o=c+A(x*.8,-.48,-.02*abs(x)); stem([o,o+A(x*.2,h*.5,0),o+A(x*.3,h,0)],.010,.004,A(.50,.66,.36))
    for i in range(int(74*h)):
        t=.36+.63*i/(74*h); a=i*2.399; w=.088*s*(1-((t-.36)/.64)**1.6*.88); p=o+A(x*.3*t,h*t,0)+A(math.cos(a)*w,.0,math.sin(a)*w*1.0+.0); 
        if math.sin(a)<-.5: continue
        g=(t-.36)/.64; ball(p,.024*s*(1.12-.6*g),A(.88,.86,.95)*(1-.10*g)*(1+rng.normal()*.10),5,(1,1.15,.8))
    for k in range(6): an=math.radians(20+28*k); leaf(o+A(0,h*.13,.03),A(math.cos(an),math.sin(an)*.7,.1),.16*s,.035,col=A(.55,.75,.45),n=5,m=4)
# 9 lavanta
c=cell(9)
for i in range(15):
    x=(i-7)/7; h=rnd(.68,.94)*(1-.16*x*x); o=c+A(x*.10,-.48,rnd(-.05,.05)); e=o+A(x*.31+rnd(-.02,.02),h,0); stem([o,(o+e)/2+A(-x*.03,.02,0),e],.006,.004,A(.55,.68,.48))
    for k in range(20): t=.62+.38*k/20; a=k*2.4; w=.020*(1-.5*((t-.62)/.38)**2); ball(o+(e-o)*t+A(math.cos(a)*w,0,math.sin(a)*w),.0135,A(.86,.82,.97)*(1+rng.normal()*.12),4,(1,1.35,1))
for i in range(16): an=math.radians(rnd(35,145)); leaf(c+A(rnd(-.08,.08),-.48,0),A(math.cos(an),math.sin(an),.1),rnd(.25,.4),.022,col=A(.62,.76,.55),n=5,m=2)
# 10 kiraz çiçeği dalı
c=cell(10)
for b in range(9):
    a=2*math.pi*b/9+rnd(-.2,.2); e=c+A(math.cos(a),math.sin(a),0)*.33; stem([c,e],.008,.004,A(.42,.30,.26))
for i in range(40):
    a=i*2.399; r=.37*math.sqrt((i+.5)/40); p=c+A(math.cos(a)*r,math.sin(a)*r,.17*math.sqrt(max(0,1-(r/.42)**2))+rnd(-.02,.02)); up=A(rnd(-.6,.6),rnd(-.6,.6),1); b0=rnd(0,6); q=A(.97,.92,.94)*(1+rng.normal()*.03); s=rnd(.055,.075)
    for k in range(5): an=b0+k*2*math.pi/5; leaf(p,A(math.cos(an),math.sin(an),.05),s,s*.95,up=up,prof=lambda t:math.sin(math.pi*min(1,t*.78+.12))**.6,col=q,n=5,m=4,vein=.04,curl=.0,jit=.02,tipc=A(1,.97,.98))
    ball(p+A(0,0,.012),.010,A(.98,.70,.55),4)
# 11 hosta yaprağı (tek, geniş)
c=cell(11); leaf(c+A(0,-.48,0),A(0,1,0),.96,.62,prof=lambda t:(math.sin(math.pi*max(0,(t-.10)/.90)**.62)**.85 if t>.10 else .05),n=30,m=20,vein=.22,fold=.10,curl=.02,jit=0,col=A(.80,.88,.72))
# 12 palmiye yaprağı
c=cell(12); P=[c+A(.05*math.sin(t*1.5),-.48+.95*t,.03) for t in np.linspace(0,1,20)]; stem(P,.013,.004,A(.66,.70,.46))
for i in range(3,34):
    t=i/34; k=min(18,int(t*19)); p=P[k]+(P[k+1]-P[k])*(t*19-k); w=.46*math.sin(math.pi*min(1,t*.85+.13))**.8
    for s in(-1,1): leaf(p,A(s*1.0,.62,rnd(-.1,.1)),w*rnd(.88,1.02),.030,up=A(0,s*.4,1),n=7,m=2,curl=.12,fold=.4,col=A(.78,.86,.62))
# 13 çim öbeği
c=cell(13)
for i in range(64):
    x=rnd(-1,1); h=rnd(.45,.95)*(1-.35*abs(x)); o=c+A(x*.30,-.49,rnd(-.1,.1)); d=A(x*.35+rnd(-.22,.22),1,0); leaf(o,d,h,rnd(.022,.034),up=A(rnd(-.5,.5),0,1),prof=lambda t:(1-t)**.6,n=9,m=2,curl=0,fold=.3,col=A(.70,.80,.52),vein=.0,jit=.14)
# 14 sarkan sarmaşık
c=cell(14)
for s in range(4):
    x=-.30+.2*s+rnd(-.03,.03); L=rnd(.75,.95); P=[c+A(x+.03*math.sin(t*6+s),.48-L*t,rnd(-.01,.01)) for t in np.linspace(0,1,14)]; stem(P,.005,.002,A(.5,.55,.35))
    for i in range(24): t=i/24; k=int(t*13); an=-math.pi/2+(1 if i%2 else -1)*rnd(.5,1.1); leaf(P[k],A(math.cos(an),math.sin(an),rnd(0,.3)),.115*(1-.45*t),.075*(1-.45*t),up=A(rnd(-.5,.5),rnd(-.3,.3),1),n=6,m=4,prof=lambda t:math.sin(math.pi*min(1,t*.85+.13))**.8)
# 15 çam dalı
c=cell(15)
for b,(an,Lb) in enumerate(((90,.92),(60,.62),(120,.62),(35,.42),(145,.42))):
    o=c+A(0,-.47+b*.05 if b else -.47,0); d=A(math.cos(math.radians(an)),math.sin(math.radians(an)),0); stem([o,o+d*Lb],.009,.003,A(.45,.36,.28))
    for i in range(int(150*Lb)): t=i/(150*Lb); s=1 if i%2 else -1; q=A(-d[1]*s,d[0]*s,0)+d*rnd(.5,1.1)+A(0,0,rnd(-.4,.4)); leaf(o+d*Lb*t,q,rnd(.08,.125)*(1.05-.4*t),.0085,n=3,m=2,col=A(.70,.82,.66),vein=0,jit=.12)
V=np.concatenate(V);F=np.concatenate(F);Cc=np.concatenate(Cc); print(len(V),len(F))
m=M('leaf'); a=m.new('VertexColor',layer_name='Col'); m.set(col=a.outputs[0],rough=.55,spec=.25); tr=m.new('BsdfTranslucent'); m.link(a.outputs[0],tr.inputs[0]); mx=m.new('MixShader'); mx.inputs[0].default_value=.3; m.link(m.b.outputs[0],mx.inputs[1]); m.link(tr.outputs[0],mx.inputs[2]); m.link(mx.outputs[0],m.out.inputs[0])
fastmesh('L',V,F,m.m,Cc)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=.62
l=bpy.data.lights.new('s','SUN'); l.energy=2.1; l.angle=.5; o=link(bpy.data.objects.new('s',l)); o.rotation_euler=(math.radians(28),math.radians(-24),0)
cm=bpy.data.cameras.new('c'); cm.type='ORTHO'; cm.ortho_scale=4; o=link(bpy.data.objects.new('c',cm)); o.location=(0,0,5); sc.camera=o
sc.render.resolution_x=sc.render.resolution_y=R; sc.cycles.samples=20; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_depth='8'; sc.render.filepath='/tmp/duo-uretim/island/out/leaf_raw.png'; sc.render.film_transparent=True
import time; t=time.time(); bpy.ops.render.render(write_still=True); print('t',time.time()-t)
