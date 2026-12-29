from kit2 import *
q=sys.argv[1]; sc=reset(); rng=random.Random(3)
gr=tex('dark_rock',.6,val=.9,sat=.4,tint=(.75,.6,1.0),bump=.8); rock=tex('rock_face_03',.42,sat=.35,val=1.1,tint=(.80,.62,1.0),bump=1)
h,rim=island(3.0,2.7,seed=14,top=gr,rock=rock,flat=.03,irregular=.09)
cy,pk,go=glow('cy',CY,3.4),glow('pk',PK,3.6),glow('go',GO,3.6); cy2,pk2=glow('cy2',CY,2.0),glow('pk2',PK,2.0)
dk=mat('stage',(.030,.022,.085),.16,metal=.25,coat=1.0,coatr=.06); mt=mat('metal',(.42,.40,.62),.28,metal=1)
# heart shaped stage, tip towards the viewer
P=heart_pts(120,1); S0=2.35
def slab(s,z0,z1,m,bv=.05):
    n=len(P); v=[(x*s,(y+.12)*s,z0) for x,y in P]+[(x*s,(y+.12)*s,z1) for x,y in P]; f=[tuple(range(n)),tuple(range(n,2*n))[::-1]]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]; o=mesh('slab',v,f,m); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); return bevel(o,bv,4,angle=50)
slab(S0,.0,.20,mat('base',(.20,.13,.42),.32,metal=.7,coat=.4),.03); slab(S0*.955,.18,.42,dk,.05); slab(S0*.87,.42,.52,dk,.04)
def rimtube(s,z,r,side,m):
    Q=[(x*s,(y+.12)*s,z) for x,y in P if x*side>=-.001]; Q.sort(key=lambda p:0); 
    pts=[(x*s,(y+.12)*s,z) for x,y in (P if side>0 else P[::-1]+[P[0]])][:61]; tube(pts,r,m,res=2)
for s,z,r in((S0*.985,.215,.034),(S0*.90,.445,.022)): rimtube(s,z,r,1,pk); rimtube(s,z,r,-1,cy)
Z=.525
# two light lanes from the back to the front
import itertools
def lane(x0,x1,y0,y1,w0,w1,m,m2,base):
    L=lambda t:(x0+(x1-x0)*t,y0+(y1-y0)*t); g=mat('lane'+base,lin(base),.12,coat=1,emit=lin(base),es=.55)
    v=[(L(0)[0]-w0/2,y0,Z),(L(0)[0]+w0/2,y0,Z),(L(1)[0]+w1/2,y1,Z),(L(1)[0]-w1/2,y1,Z)]; mesh('ln',v,[(0,1,2,3)],g,False)
    for s in(-1,1): tube([(x0+s*w0/2,y0,Z+.012),(x1+s*w1/2,y1,Z+.012)],.018,m,smooth=False)
    tube([(x0,y0,Z+.008),(x1,y1,Z+.008)],.009,m2,smooth=False)
    for t,r in((.12,.8),(.34,.9),(.57,1.0)):
        x,y=L(t); w=(w0+(w1-w0)*t)*.36*r; cyl(w,.045,m,(x,y,Z+.02),n=40,bv=.012); cyl(w*.62,.02,glow('wn'+base,(1,1,1),1.6),(x,y,Z+.062),n=30,bv=0); torus(w*1.28,.010,m,(x,y,Z+.015))
        plight((x,y,Z+.22),CY if m is cy else PK,3)
    x,y=L(.90); o=box(w1*.84,w1*.84,.09,glass('pad'+base,CY if m is cy else PK,.7),(x,y,Z+.005),bv=.05); torus(w1*.62,.014,m,(x,y,Z+.02)); torus(w1*.78,.008,m,(x,y,Z+.02)); plight((x,y,Z+.4),CY if m is cy else PK,4)
lane(-.72,-.42,1.35,-1.05,.42,.62,cy,cy2,'#0c3f78'); lane(.72,.42,1.35,-1.05,.42,.62,pk,pk2,'#7a1450')
# hero heart
hm=M('hero'); hm.set(rough=.10,coat=1.0,coatr=.03,spec=.6,trans=.0); tc=hm.new('TexCoord'); sp=hm.new('SeparateXYZ'); hm.link(tc.outputs['Object'],sp.inputs[0]); mr=hm.new('MapRange'); mr.inputs[1].default_value=-.55; mr.inputs[2].default_value=.55; hm.link(sp.outputs[0],mr.inputs[0]); cr=hm.new('ValToRGB'); e=cr.color_ramp.elements; e[0].color=(.03,.42,.95,1); e[1].color=(1,.08,.38,1); x_=cr.color_ramp.elements.new(.5); x_.color=(.62,.16,.85,1); hm.link(mr.outputs[0],cr.inputs[0]); hm.set(col=cr.outputs[0],emit=cr.outputs[0],es=.22)
hz=2.18; hy=.75; heart(.78,.36,hm.m,(0,hy,hz)); 
for s,r in((1.02,.022),(1.22,.011)):
    n=len(P); pts=[(x*s,hy+.05,hz+(y-.12)*s) for x,y in P]; tube(pts[:61],r,pk,res=2); tube([pts[0]]+pts[:59:-1],r,cy,res=2)
# pulse line through the heart
def pulse(sgn,m):
    X=[.98,1.22,1.30,1.40,1.50,1.60,1.68,1.80,1.88,1.96,2.10,2.55]; Yv=[0,0,.10,-.16,.42,-.30,.12,0,.12,-.08,0,0]; tube([(sgn*x,hy,hz+.02+y) for x,y in zip(X,Yv)],.022,m,smooth=False)
pulse(-1,cy); pulse(1,pk)
# speakers + equaliser columns
sb=mat('spk',(.05,.04,.12),.35,coat=.5); cn=mat('cone',(.10,.09,.2),.45)
for s,m in((-1,cy),(1,pk)):
    for hgt,x,y,w,r in((1.75,2.02,1.05,.64,-22),(1.20,2.52,.42,.52,-32)):
        e=bpy.data.objects.new('sp',None); link(e); b4=set(bpy.data.objects); box(w,w*.8,hgt,sb,bv=.05); k=2; 
        for i in range(k):
            rr=w*(.36 if i==0 else .27); z=hgt*(.32 if i==0 else .74); lathe([(0,.05),(rr*.35,.045),(rr*.45,.03),(rr*.92,-.02),(rr*1.05,-.045)],cn,36,(0,-w*.4-.035,z),(90,0,0)); torus(rr*1.05,.016,m,(0,-w*.4-.035,z),(90,0,0)); sph(rr*.33,mt,(0,-w*.4+.0,z),(1,.5,1),16)
        for o in set(bpy.data.objects)-b4-{e}: o.parent=e
        e.location=(s*x,y,h(s*x,y)-.02); e.rotation_euler=(0,0,math.radians(s*r))
    for i in range(6):
        x=s*(.35+i*.20); hh=.25+.55*abs(math.sin(i*1.9+1.2)); 
        for k in range(int(hh/.09)): box(.13,.07,.06,m if k<int(hh/.09)-1 else go,(x,1.98-.10*i*.3,.55+k*.09),bv=.012,seg=1)
# notes and crystals
for l,s,m,r in(((-1.62,.1,3.02),.62,cy,-8),((1.66,.1,2.98),.62,pk,10),((-2.45,.2,2.45),.42,cy,12),((2.45,.1,2.42),.45,pk,-10),((-.95,.7,3.45),.36,go,8),((1.05,.7,3.55),.40,go,-12)): note(m,l,s,r,s>.4)
gc,gp=glass('gc',CY,.55,core=(.02,.16,.5)),glass('gp',PK,.5,core=(.35,.02,.25))
for x,y,m,n in((-2.35,-.75,gc,6),(2.35,-.75,gp,6),(-1.55,-1.75,gc,4),(1.55,-1.75,gp,4),(-2.7,.5,gc,4),(2.72,.4,gp,4)): cluster((x,y,h(x,y)),m,n,(.25,.75),(.05,.11),.2,seed=int(x*10+y*7)+90)
grass(h,rim,n=16000,H=.11,cols=('#1b2a5e','#3a4fa0','#9a7fe0'),seed=4,mask=lambda x,y:1 if not any(abs(x)<=abs(px)*S0*1.0+.03 and False for px,py in P[:1]) and (math.hypot(x,y)>2.0) else 0)
sparkles(60,((-2.8,2.8),(-1.5,1.5),(.8,3.6)),[cy,pk,go],(.008,.024),3)
for r_,z in((.0,0),): pass
rig(tz=.45,fill=.7,go=.8,world=.32,wcol='#6a50c8'); render('beat',q)
