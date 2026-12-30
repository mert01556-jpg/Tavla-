import sys; sys.path[:0]=['/tmp/duo-uretim/artA/src','/tmp/duo-uretim/artB/src']
import kit3; from kit3 import *
from kitb import strand,gradglow
kit3.OUT=S+'/xox/out'; os.makedirs(kit3.OUT,exist_ok=True)
q=sys.argv[1]; sc=reset(); rng=random.Random(7)
gr=tex('forrest_ground_01',.5,tint=(.42,.55,.50)); rock=tex('rock_face_03',.42,sat=.4,val=1.05,tint=(.78,.86,1.08),bump=1)
h,rim=island(3.0,2.6,seed=72,top=gr,rock=rock,flat=.02,irregular=.10)
go,cy,pk=glow('go',GO,4.2),glow('cy',CY,4),glow('pk',PK,4); warm=glow('warm',(1,.72,.30),9)
# pond
Z=.10; PR=lambda a:1.98+.10*math.sin(3*a+.6)+.07*math.sin(5*a)
wm=M('su'); wm.set(col=(.004,.018,.045),rough=.03,coat=1,coatr=.02,spec=.9); ns=wm.new('TexNoise'); ns.inputs['Scale'].default_value=5; ns.inputs['Detail'].default_value=2; tc=wm.new('TexCoord'); mp=wm.new('Mapping'); mp.inputs['Scale'].default_value=(1,2.6,1); wm.link(tc.outputs['Object'],mp.inputs[0]); wm.link(mp.outputs[0],ns.inputs[0]); bp=wm.new('Bump'); bp.inputs['Strength'].default_value=.10; bp.inputs['Distance'].default_value=.05; wm.link(ns.outputs[0],bp.inputs['Height']); wm.link(bp.outputs[0],wm.b.inputs['Normal'])
poly([(PR(a)*math.cos(a),-.05+PR(a)*math.sin(a)*.92) for a in[2*math.pi*i/140 for i in range(140)]],wm.m,Z+.015)
for i in range(46):
    a=2*math.pi*(i+rng.uniform(-.3,.3))/46; r=PR(a)+rng.uniform(.02,.12); s=rng.uniform(.10,.20); put(rng.choice(['stone_01','namaqualand_boulder_03','moon_rock_01']) if 0 else 'stone_01',(r*math.cos(a),-.05+r*math.sin(a)*.92,Z-.03),rng.uniform(0,360),size=s)
# hand drawn light
def hand(P,col,w=.030,wob=.018,sd=0,st=7,fade=0,ic=.55):
    """smooth polyline of light with a hot core, tapered ends"""
    rr=np.random.default_rng(sd); ph_=rr.uniform(0,6.28,4); P=np.array(P,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; L=d[-1]
    def f(t):
        s=t*L; x=np.interp(s,d,P[:,0]); z=np.interp(s,d,P[:,1]); y=.04*math.sin(t*3.1+ph_[2]); x+=wob*math.sin(t*7+ph_[0]); z+=wob*math.sin(t*6+ph_[1]); k=(math.sin(math.pi*min(1,max(0,t)))**.35)*(1-.35*t); c=np.array(col)*(1-ic)+np.array((1,1,1))*ic*k; return (CX+x,CYY+y,CZ+z),c*(1-fade),.35+.65*k
    strand(f,w,st,150,10,'h%d'%sd); 
def glowstroke(P,col,sd,fade=0,w=.030): hand(P,col,w,sd=sd,st=3.6*(1-fade*.6),fade=fade,ic=.10)
CX,CYY,CZ=0,.10,1.78; C=.80
W_=(1.0,.86,.62)
for i,x in enumerate((-.5,.5)): hand([(x*C+.02*(-1)**i,1.5*C+.05),(x*C-.02,-1.5*C-.05)],W_,.017,.014,20+i,2.2)
for i,z in enumerate((.5,-.5)): hand([(-1.5*C-.05,z*C+.02),(1.5*C+.05,z*C-.03*(-1)**i)],W_,.017,.014,30+i,2.2)
def X(c,r,sd,fade=0): x,z=(c-1)*C,(1-r)*C; k=.27; glowstroke([(x-k,z+k),(x+k*.98,z-k)],CY,sd,fade); glowstroke([(x+k,z+k*.94),(x-k,z-k*1.02)],CY,sd+1,fade); plight((x,CYY-.45,CZ+z),CY,2.2*(1-fade),.12)
def O(c,r,sd,fade=0): x,z=(c-1)*C,(1-r)*C; k=.27; glowstroke([(x+k*math.sin(a+.4)*(1+.02*a),z+k*1.03*math.cos(a+.4)) for a in np.linspace(0,6.75,60)],PK,sd,fade); plight((x,CYY-.45,CZ+z),PK,2.2*(1-fade),.12)
X(0,0,100); X(1,1,104); X(2,2,108); O(2,0,112); O(0,1,116); O(1,2,120,.80)
# winning line
hand([(-1.36*C,1.36*C),(1.36*C,-1.36*C)],GO,.026,.01,140,5,0,.12)
# loosened fireflies leaving the fading O
for i in range(26):
    a=rng.uniform(0,6.28); d=.27+abs(rng.gauss(0,.22)); sph(rng.uniform(.010,.020),rng.choice([pk,go]),(d*math.sin(a)+.02,CYY-rng.uniform(0,.35),CZ-C+d*math.cos(a)-.12*d),n=10)
# lily pads + flowers
pad=mat('pad',(.02,.16,.08),.35,coat=.4); pet=mat('pet',(.95,.62,.78),.4,sss=.2,emit=(1,.3,.5),es=.12); petw=mat('petw',(.90,.92,.98),.4,sss=.2,emit=(.5,.7,1),es=.12)
def lily(x,y,r,a,fl=None):
    P=[(0,0)]+[(r*math.cos(t),r*math.sin(t)) for t in np.linspace(.22,6.06,34)]; o=extr(P,.014,pad); o.location=(x,y,Z+.018); o.rotation_euler=(0,0,a)
    if fl:
        for n,(k,t,rr) in enumerate(((8,28,.62),(7,52,.52),(5,72,.40))):
            for i in range(k): g=sph(r*.5*rr,fl,(0,0,0),(1.0,.36,.12),14); w=2*math.pi*i/k+n*.35; g.location=(x+math.cos(w)*r*.26*(1-n*.25),y+math.sin(w)*r*.26*(1-n*.25),Z+.05+r*.16*n+.02); g.rotation_euler=(0,-math.radians(t),w)
        sph(r*.13,warm,(x,y,Z+.10+r*.22),n=12)
for x,y,r,a,f in((-1.15,-1.05,.24,.4,pet),(-1.48,-.70,.17,2,None),(-.78,-1.38,.15,4,None),(1.10,-1.12,.25,1.2,petw),(1.45,-.66,.18,3.1,None),(.72,-1.42,.14,5,None),(1.52,.35,.17,2.2,None),(-1.5,.4,.18,.9,None)): lily(x,y,r,a,f)
# reeds and cattails at the back and the sides
rd=mat('reed',(.05,.20,.10),.5); rd2=mat('reed2',(.10,.30,.14),.5); ct=mat('cat',(.16,.06,.025),.8)
for s in(-1,1):
    for i in range(26):
        a=math.radians(90+s*rng.uniform(38,92)); r=PR(a)+rng.uniform(-.10,.28); x,y=r*math.cos(a),-.05+r*math.sin(a)*.92; H=rng.uniform(.7,1.75); l=(rng.uniform(-.18,.22)*1.0+s*.16,rng.uniform(-.1,.1)); P=[(x,y,Z-.05),(x+l[0]*.25,y+l[1]*.3,Z+H*.5),(x+l[0],y+l[1],Z+H)]
        if i%4==0: tube(P,.012,rd,smooth=True); t=Vector(P[2]); sph(.034,ct,t-Vector((0,0,.02)),(1,1,3.4),14); tube([t+Vector((0,0,.09)),t+Vector((0,0,.20))],.006,rd2,smooth=False)
        else: tube(P,.020,rng.choice([rd,rd2]),radii=[1,.8,.05])
# moon with halo behind
mo=M('moon'); mo.set(col=(.9,.92,1),rough=.9,emit=(.80,.88,1.0),es=.13); no=mo.new('TexNoise'); no.inputs['Scale'].default_value=2.6; rr_=mo.new('ValToRGB'); rr_.color_ramp.elements[0].position=.36; rr_.color_ramp.elements[1].position=.60; rr_.color_ramp.elements[0].color=(.42,.52,.78,1); rr_.color_ramp.elements[1].color=(.95,.97,1,1); mo.link(no.outputs[0],rr_.inputs[0]); mo.set(emit=rr_.outputs[0]); sph(.42,mo.m,(1.62,1.55,2.86),n=48); 
# frogs-eye details: small wooden jetty, lantern
wd=tex('dark_wood',.9,val=1.5,sat=1.0,bump=.25,tint=(1,.80,.62))
for k in range(5): box(.62,.155,.035,wd,(.0,-2.30+k*.165,Z+.10),(0,0,rng.uniform(-2,2)),bv=.01)
for x in(-.27,.27):
    for y in(-2.20,-1.66): cyl(.035,.34,wd,(x,y,Z-.12),n=14,bv=.008)
put('Lantern_01',(.20,-1.76,Z+.137),20,size=.36); sph(.036,warm,(.20,-1.76,Z+.30),n=12); plight((.18,-1.9,Z+.34),(1,.55,.22),4,.05)
R0=lambda x,y:math.hypot(x,(y+.05)/.92)>2.14
plight((0,-2.4,2.4),(.55,.75,1.0),16,.6); plight((1.2,.8,2.7),(.7,.82,1),8,.3)
grass(h,rim,n=19000,H=.16,seed=4,cols=('#123a3c','#2f7a62','#8ccf96'),mask=lambda x,y:1 if R0(x,y) else 0)
scatter(['fern_02'],h,rim,14,(.24,.40),seed=6,mask=R0,qr=(.78,.97)); scatter(['rock_moss_set_02'],h,rim,7,(.12,.24),seed=7,mask=R0,qr=(.85,.97))
flowers(h,rim,200,['#ffffff','#8fe0ff','#ffc0e0','#c0b0ff'],5,mask=R0,qr=(.85,.97),clumps=16)
foliage([(rim(a)*.965*math.cos(a),rim(a)*.965*math.sin(a),-.12-.13*k,.10,.10,.10) for a in(3.4,3.9,4.4,4.9,5.4,5.8) for k in range(4)],2200,.06,('#12383a','#2a7a5a','#7cc190'),14,.2,'hang')
sparkles(90,((-2.1,2.1),(-1.7,1.0),(.3,3.1)),[go,go,warm,go,cy,pk],(.009,.022),4)
finish('xox',q,dict(span=9.4,tx=-1.65,ty=-.1,tz=1.95,elev=9),tz=.60,span=8.0,fill=.62,cy=.8,pk=.8,go=.25,world=.34,wcol='#4a78c8',elev=17)
