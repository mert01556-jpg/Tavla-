from kitb import *
q=sys.argv[1]; sc=reset(); rng=random.Random(5)
gr=tex('dark_rock',.6,val=.8,sat=.4,tint=(.75,.8,1.0),bump=1,moss=lin('#2f5f6a'),mossamt=.2); rock=tex('rock_face_03',.42,sat=.35,val=1.0,tint=(.76,.78,1.08),bump=1); rk2=tex('cliff_side',.38,sat=.3,val=1.0,tint=(.74,.74,1.10),bump=1.1,moss=lin('#35606a'),mossamt=.18)
pool=lambda x,y:-.16*math.exp(-((x/1.35)**2+((y+.55)/.90)**2)**2)
h,rim=island(3.05,2.7,seed=83,top=gr,rock=rock,flat=.05,irregular=.10,hfun=pool)
cy,pk,go=glow('cy',CY,5),glow('pk',PK,5),glow('go',GO,3)
gc,gp,gg=glass('gc',CY,.40,core=(.02,.18,.55)),glass('gp',PK,.38,core=(.38,.02,.26)),glass('gv',(.45,.25,1.0),.42,core=(.10,.03,.4))
def rockat(x,y,z,s,k,sx=(1,1,1),t=None): put(['namaqualand_boulder_03','namaqualand_boulder_04'][k%2],(x,y,z),rng.uniform(0,360),size=s,axis=0,scale=sx,tilt=t or (rng.uniform(-40,40),rng.uniform(-40,40)),mtl=rk2,center=True)
k=0
for layer,(yy,Rx,Rz,sz) in enumerate(((.55,2.30,3.02,.78),(1.05,2.36,3.08,1.10),(1.65,2.18,2.95,1.35))):
    n=[16,13,10][layer]
    for i in range(n):
        a=math.pi*(i/(n-1))*1.06-.09; x=Rx*math.cos(a)*(1+rng.uniform(-.04,.05)); z=max(.15,Rz*math.sin(a)*(1+rng.uniform(-.05,.05))); s=sz*rng.uniform(.88,1.2); rockat(x,yy+rng.uniform(-.12,.12),z,s,k,(1,1,1.1)); k+=1
for x,z in((0,.8),(-1.1,.8),(1.1,.8),(0,2.0),(-1.1,1.9),(1.1,1.9),(0,2.9)): rockat(x,2.75,z,1.8,k); k+=1
for x,y,z,s in((-2.55,.25,.25,.85),(2.55,.25,.25,.9),(-2.60,-.45,.12,.45),(2.62,-.4,.12,.5),(-2.15,.95,2.75,.75),(2.05,.95,2.9,.8),(.25,1.0,3.55,.85),(-.8,1.0,3.45,.7)): rockat(x,y,z,s,k); k+=1
plight((0,1.75,.6),(.50,.30,1.0),24,.3); plight((-1.35,1.0,.5),CY,10,.2); plight((1.35,1.0,.5),PK,10,.2)
# the heart of the cave: a big glowing crystal heart deep inside
hz=1.72; hm=M('hero'); hm.set(rough=.06,coat=1,trans=.45,ior=1.3); tc=hm.new('TexCoord'); sp=hm.new('SeparateXYZ'); hm.link(tc.outputs['Object'],sp.inputs[0]); mr=hm.new('MapRange'); mr.inputs[1].default_value=-.5; mr.inputs[2].default_value=.5; hm.link(sp.outputs[0],mr.inputs[0]); cr=hm.new('ValToRGB'); e=cr.color_ramp.elements; e[0].color=(.02,.40,1,1); e[1].color=(1,.06,.40,1); x_=e.new(.5); x_.color=(1,.50,.14,1); hm.link(mr.outputs[0],cr.inputs[0]); hm.set(col=cr.outputs[0],emit=cr.outputs[0],es=.42)
o=heart(.62,.30,hm.m,(0,1.55,hz),(90,0,0)); plight((0,1.0,hz),GO,9,.3)
for i in range(22): a=2*math.pi*i/22; r0,r1=.92,.98+.16*(i%2); tube([(r0*math.sin(a),1.62,hz+r0*math.cos(a)),(r1*math.sin(a),1.62,hz+r1*math.cos(a))],.012,go,smooth=False)
torus(.86,.010,go,(0,1.62,hz),(90,0,0),n=80,k=8)
for x,m,s in((-.80,gc,1.0),(-.35,gg,.8),(.38,gg,.8),(.82,gp,1.0)): cluster((x,1.35,h(x,1.35)-.05),m,5,(.35*s,1.05*s),(.06*s,.14*s),.2*s,seed=int(x*10)+300)
# crystals: floor clusters + ceiling
for x,y,m,n,s in((-1.85,-.25,gc,7,1.10),(1.85,-.25,gp,7,1.10),(-2.30,-1.05,gc,6,.85),(2.25,-1.1,gp,6,.9),(-1.55,.55,gg,5,.8),(1.55,.55,gg,5,.8),(-1.15,-1.80,gc,5,.6),(1.20,-1.85,gp,5,.6),(-2.7,-.1,gg,4,.6),(2.75,.0,gg,4,.6)): cluster((x,y,h(x,y)-.02),m,n,(.32*s,.98*s),(.055*s,.135*s),.24*s,seed=int(x*10+y*7)+90)
for x,y,z,m,s in((-1.25,.40,2.60,gc,.8),(1.25,.40,2.60,gp,.8),(-.60,.42,2.90,gg,.62),(.62,.42,2.90,gg,.60),(-1.72,.35,2.05,gc,.5),(1.72,.35,2.05,gp,.5)): cluster((x,y,z),m,5,(.25*s,.95*s),(.05*s,.12*s),.17*s,seed=int(x*10+z*7)+190,dirn=-1,lean=14)
w=M('water'); w.set(col=(.01,.05,.12),rough=.03,spec=.9,coat=1.0,metal=.2); ns=w.new('TexNoise'); ns.inputs['Scale'].default_value=5; bp=w.new('Bump'); bp.inputs['Strength'].default_value=.12; w.link(ns.outputs[0],bp.inputs['Height']); w.link(bp.outputs[0],w.b.inputs['Normal']); cyl(1.50,.02,w.m,(0,-.55,-.10),n=70,bv=0).scale=(1.0,.68,1)
for i in range(28): a=2*math.pi*i/28; x,y=1.40*math.cos(a),-.55+.90*math.sin(a); put('rock_moss_set_02',(x,y,h(x,y)-.05),rng.uniform(0,360),size=rng.uniform(.10,.22),idx=i,mtl=rk2)
# ---------- two birds of light, wingtip to wingtip
def lightbird(loc,rot,s,col,m2,nm):
    pm=M('lb'+nm); lw=pm.new('LayerWeight'); lw.inputs[0].default_value=.4; cr=pm.new('ValToRGB'); c=np.array(col); cr.color_ramp.elements[0].color=(*(c*.62),1); cr.color_ramp.elements[1].color=(*np.minimum(1,c*.7+.35),1); pm.link(lw.outputs['Facing'],cr.inputs[0]); pm.set(col=tuple(np.minimum(1,c*.75+.10)),rough=.30,coat=.5,emit=cr.outputs[0],es=.26); bird(loc,rot,s,pm.m,m2)
B1,B2=Vector((-1.34,-.72,2.06)),Vector((1.34,-.72,2.26))
R1,R2=(52,-20,14),(50,-16,170)
lightbird(B1,R1,.92,CY,cy,'c'); 
with grp(B2,(0,0,0),(-1,1,1)): lightbird((0,0,0),(48,-24,10),.92,PK,pk,'p')
plight(B1+Vector((0,-.8,.1)),CY,2.5,.2); plight(B2+Vector((0,-.8,.1)),PK,2.5,.2)
def mixcol(t):
    f=lambda a,b,x:(lambda u:u*u*(3-2*u))(min(1,max(0,(x-a)/(b-a)))); g=f(.27,.42,t)*(1-f(.58,.73,t)); return (np.array(CY) if t<.5 else np.array(PK))*(1-g)+np.array(GO)*1.1*g
# ribbon that ties them: a braid from breast to breast, gold in the middle, plus tails flowing behind each bird
def tie(off,amp,rad,st):
    A,B=B1+Vector((.42,-.04,.12)),B2+Vector((-.42,-.04,.10))
    def f(t): 
        p=bez([A,A+Vector((.42,-.12,-1.18)),B+Vector((-.42,-.12,-1.36)),B],t); w=amp*math.sin(math.pi*t)**.7; an=3.2*math.pi*t+off; return p+Vector((0,w*.7*math.sin(an),w*math.cos(an))),mixcol(t),.55+.45*math.sin(math.pi*t)
    strand(f,rad,st,150)
for i in range(9): tie(i*.36,.17,.0085,1.25)
tie(.0,.17,.024,1.9); tie(2.9,.17,.020,1.9)
def tail(B,s,col,k):
    P=[B+Vector((s*.55,.05,-.05)),B+Vector((s*1.0,.1,-.30+k*.05)),B+Vector((s*1.05,.0,-1.1-k*.10)),B+Vector((s*.55,-.3,-1.45-k*.12)),B+Vector((s*(.35-.1*k),-.75,-1.62+k*.10))]
    strand(lambda t:(bez(P,t)+Vector((0,0,.05*math.sin(t*9+k))),np.array(col)*(1-t*.45),1-.90*t),.026,2.4,90)
for k in range(3): tail(B1,-1,CY,k); tail(B2,1,PK,k)
MID=bez([B1+Vector((.42,-.04,.12)),B1+Vector((.84,-.16,-1.06)),B2+Vector((-.84,-.16,-1.26)),B2+Vector((-.42,-.04,.10))],.5); heart(.20,.09,glow('gh',GO,2.0),MID+Vector((0,-.18,.02)),(90,0,0)); plight(MID+Vector((0,-.45,0)),GO,7,.15)
grass(h,rim,n=15000,H=.11,seed=4,cols=('#16324f','#2f6a86','#8f8fe8'),mask=lambda x,y:1 if (math.hypot(x/1.55,(y+.55)/1.02)>1 and mn.noise(Vector((x*1.3,y*1.3,2)))>-.12) else 0)
mush=mat('ms',(.75,.85,1),.5,sss=.3)
for i in range(18):
    a=rng.uniform(3.4,6.0); r=rim(a)*rng.uniform(.72,.92); x,y=r*math.cos(a),r*math.sin(a); z=h(x,y); hh=rng.uniform(.10,.22); tube([(x,y,z),(x+.01,y,z+hh)],.016,mush); lathe([(0,.07),(.05,.055),(.085,.0),(.05,.01),(0,.012)],mat('mc%d'%i,(.3,.7,1) if x<0 else (1,.4,.7),.4,emit=CY if x<0 else PK,es=.4),20,(x+.01,y,z+hh-.01),sc=rng.uniform(.8,1.4))
scatter(['fern_02'],h,rim,7,(.2,.3),seed=5,qr=(.8,.96),mask=lambda x,y:y<-.4)
flowers(h,rim,110,['#8fdcff','#ff9ad0','#c9a8ff'],3,mask=lambda x,y:math.hypot(x/1.6,(y+.55)/1.05)>1 and y<.2,qr=(.6,.96),clumps=11)
sparkles(70,((-2.4,2.4),(-1.2,.8),(.4,3.0)),[cy,pk,go],(.007,.020),3)
BAN['birds']=dict(span=10.6,tz=1.62,x=.665,elev=12,az=-6)
rig(tz=.55,span=8.1,fill=.75,cy=.95,pk=.95,go=.7,world=.34,wcol='#5a62d0',elev=22); render('birds',q)
