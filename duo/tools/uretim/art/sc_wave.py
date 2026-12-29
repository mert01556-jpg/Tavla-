from bird import *
q=sys.argv[1]; sc=reset(); rng=random.Random(5)
gr=tex('dark_rock',.6,val=.8,sat=.4,tint=(.75,.8,1.0),bump=1,moss=lin('#2f5f6a'),mossamt=.2); rock=tex('rock_face_03',.42,sat=.35,val=1.0,tint=(.76,.78,1.08),bump=1); rk2=tex('cliff_side',.38,sat=.3,val=.9,tint=(.74,.74,1.10),bump=1.1,moss=lin('#35606a'),mossamt=.18)
pool=lambda x,y:-.16*math.exp(-((x/1.25)**2+((y+.55)/.95)**2)**2)
h,rim=island(3.05,2.7,seed=83,top=gr,rock=rock,flat=.05,irregular=.10,hfun=pool)
cy,pk,go=glow('cy',CY,6),glow('pk',PK,6),glow('go',GO,3)
gc,gp,gg=glass('gc',CY,.40,core=(.02,.18,.55)),glass('gp',PK,.38,core=(.38,.02,.26)),glass('gv',(.45,.25,1.0),.42,core=(.10,.03,.4))
# cave mouth: ring of boulders forming a deep arch
def rockat(x,y,z,s,k,sx=(1,1,1),t=None): put(['namaqualand_boulder_03','namaqualand_boulder_04'][k%2],(x,y,z),rng.uniform(0,360),size=s,axis=0,scale=sx,tilt=t or (rng.uniform(-40,40),rng.uniform(-40,40)),mtl=rk2,center=True)
k=0
for layer,(yy,Rx,Rz,sz) in enumerate(((.45,2.12,2.98,.80),(.95,2.22,3.02,1.10),(1.55,2.05,2.85,1.35))):
    n=[15,12,10][layer]
    for i in range(n):
        a=math.pi*(i/(n-1))*1.06-.09; x=Rx*math.cos(a)*(1+rng.uniform(-.04,.05)); z=max(.15,Rz*math.sin(a)*(1+rng.uniform(-.05,.05))); s=sz*rng.uniform(.88,1.2); rockat(x,yy+rng.uniform(-.12,.12),z,s,k,(1,1,1.1)); k+=1
for x,z in((0,.8),(-1.0,.8),(1.0,.8),(0,2.0),(-1.0,1.9),(1.0,1.9),(0,2.9)): rockat(x,2.65,z,1.7,k); k+=1
for x,y,z,s in((-2.45,.20,.25,.80),(2.45,.20,.25,.85),(-2.52,-.45,.12,.45),(2.55,-.4,.12,.5),(-2.05,.9,2.75,.75),(1.95,.9,2.9,.8),(.25,.9,3.55,.85),(-.8,.9,3.45,.7)): rockat(x,y,z,s,k); k+=1
plight((0,1.55,.55),(.50,.30,1.0),26,.3); plight((-1.25,.9,.5),CY,9,.2); plight((1.25,.9,.5),PK,9,.2); sph(.42,glow('deep',(.42,.30,1.0),1.0),(0,2.0,.75),(1.1,.2,1.3)) if 0 else None
# crystals: floor clusters + ceiling
for x,y,m,n,s in((-1.65,-.30,gc,7,1.15),(1.65,-.30,gp,7,1.15),(-2.25,-1.05,gc,6,.85),(2.2,-1.1,gp,6,.9),(-1.25,.55,gg,5,.8),(1.25,.55,gg,5,.8),(-1.1,-1.75,gc,5,.6),(1.15,-1.8,gp,5,.6),(-2.6,-.1,gg,4,.6),(2.65,.0,gg,4,.6)): cluster((x,y,h(x,y)-.02),m,n,(.32*s,.98*s),(.055*s,.135*s),.24*s,seed=int(x*10+y*7)+90)
for x,y,z,m,s in((-1.05,.30,2.55,gc,1.0),(1.05,.30,2.55,gp,1.0),(-.38,.30,2.78,gg,.75),(.45,.30,2.78,gg,.65),(-1.55,.25,2.0,gc,.6),(1.55,.25,2.0,gp,.6)): cluster((x,y,z),m,5,(.25*s,.95*s),(.05*s,.12*s),.17*s,seed=int(x*10+z*7)+190,dirn=-1,lean=14)
# still pool with glow
w=M('water'); w.set(col=(.01,.05,.12),rough=.03,spec=.9,coat=1.0,metal=.2); ns=w.new('TexNoise'); ns.inputs['Scale'].default_value=5; bp=w.new('Bump'); bp.inputs['Strength'].default_value=.12; w.link(ns.outputs[0],bp.inputs['Height']); w.link(bp.outputs[0],w.b.inputs['Normal']); cyl(1.42,.02,w.m,(0,-.55,-.10),n=70,bv=0).scale=(1.0,.70,1)
for i in range(26): a=2*math.pi*i/26; x,y=1.30*math.cos(a),-.55+.92*math.sin(a); put('rock_moss_set_02',(x,y,h(x,y)-.05),rng.uniform(0,360),size=rng.uniform(.10,.22),idx=i,mtl=rk2)
# the two waves: bundles of strands, cyan from the left, pink from the right, gold where they fuse
def strand(m,f,n=150,r=.009):
    V=[];F=[];K=[];k=5; P=[f(i/n) for i in range(n+1)]
    for i in range(n+1):
        c,col=P[i]; c=Vector(c); d=(Vector(P[min(n,i+1)][0])-Vector(P[max(0,i-1)][0])).normalized(); u=Vector((0,1,0)); s=d.cross(u).normalized(); u=s.cross(d)
        for j in range(k): an=2*math.pi*j/k; V.append(c+u*r*math.cos(an)+s*r*math.sin(an)); K.append(col)
        if i: q0=(i-1)*k; F+=[(q0+j,q0+(j+1)%k,q0+k+(j+1)%k,q0+k+j) for j in range(k)]
    return V,F,K
def bundle(st,N,r,amp0,ph,name,bright=1):
    V=[];F=[];K=[]
    for b in range(N):
        u=b/(N-1)*2-1
        def f(t):
            x=-2.95+5.9*t; mid=math.exp(-(x/.62)**2); env=(.18+.82*(1-mid))*min(1,1.0*(1-abs(x)/3.6)+.25); w=amp0*env*math.sin(x*3.05+ph)+u*.20*env*math.cos(x*3.05*.98+ph+.55); z=.98+w+u*.02; y=-.35+.16*u*(1-mid)+.10*math.sin(x*1.5+ph); g=mid; col=(np.array(CY)*max(0,min(1,.5-x/1.8))+np.array(PK)*max(0,min(1,.5+x/1.8)))*(1-g)+np.array(GO)*1.15*g; fade=min(1,(1-abs(x)/2.98)*6); return (x,y,z),col*max(.0,fade)*bright
        v,fc,kk=strand(None,f,r=r); o0=len(V); V+=v; K+=kk; F+=[tuple(i+o0 for i in q_) for q_ in fc]
    m=M(name); m.n.remove(m.b); at=m.new('VertexColor',layer_name='Col'); e=m.new('Emission'); e.inputs[1].default_value=st; m.link(at.outputs[0],e.inputs[0]); m.link(e.outputs[0],m.out.inputs[0]); fastmesh(name,np.array(V),F,m.m,np.array(K))
bundle(1.5,13,.0055,.44,.4,'w1'); bundle(1.5,13,.0055,.44,.4+math.pi,'w2'); bundle(3.8,2,.014,.44,.4,'w3'); bundle(3.8,2,.014,.44,.4+math.pi,'w4')
plight((0,-.6,1.0),GO,7,.25); plight((-1.8,-.7,1.2),CY,10,.25); plight((1.8,-.7,1.2),PK,10,.25)
# origami bird of light
pm=mat('paper',(1.0,.62,.20),.45,emit=(1,.42,.08),es=.10); bird((.05,-.62,1.95),(48,-18,10),.74,pm,go); plight((.05,-1.3,1.7),GO,2.5,.2)
bird((-2.0,-.75,2.35),(54,-26,14),.34,mat('pb',(.5,.85,1),.4,emit=CY,es=.12),cy); bird((2.05,-.7,2.55),(46,-14,-6),.32,mat('pp',(1,.6,.8),.4,emit=PK,es=.12),pk)
tube([(-1.2,-.7,1.10),(-.75,-.75,1.45),(-.35,-.70,1.62),(-.10,-.62,1.86)],.008,go)
grass(h,rim,n=15000,H=.11,seed=4,cols=('#16324f','#2f6a86','#8f8fe8'),mask=lambda x,y:1 if (math.hypot(x/1.45,(y+.55)/1.05)>1 and mn.noise(Vector((x*1.3,y*1.3,2)))>-.08) else 0)
mush=mat('ms',(.75,.85,1),.5,sss=.3); 
for i in range(18):
    a=rng.uniform(3.4,6.0); r=rim(a)*rng.uniform(.72,.92); x,y=r*math.cos(a),r*math.sin(a); z=h(x,y); hh=rng.uniform(.10,.22); tube([(x,y,z),(x+.01,y,z+hh)],.016,mush); lathe([(0,.07),(.05,.055),(.085,.0),(.05,.01),(0,.012)],mat('mc%d'%i,(.3,.7,1) if x<0 else (1,.4,.7),.4,emit=CY if x<0 else PK,es=.4),20,(x+.01,y,z+hh-.01),sc=rng.uniform(.8,1.4))
scatter(['fern_02'],h,rim,7,(.2,.3),seed=5,qr=(.8,.96),mask=lambda x,y:y<-.4)
sparkles(60,((-2.4,2.4),(-1.2,.8),(.4,2.6)),[cy,pk,go],(.007,.020),3)
rig(tz=.55,span=8.1,fill=.75,cy=.95,pk=.95,go=.7,world=.34,wcol='#5a62d0',elev=22); render('wave',q)
