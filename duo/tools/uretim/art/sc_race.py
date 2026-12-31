from kit2 import *
q=sys.argv[1]; sc=reset(); R=3.05
stone=tex('volcanic_rock_tiles',.5,val=.55,sat=.4,bump=.5); rock=tex('rock_face_03',.42,sat=.45,val=1.05,tint=(.75,.78,1.0),bump=1.0)
h,rim=island(R,2.7,seed=5,top=stone,rock=rock,flat=.0,irregular=.07,edge=.10)
road=tex('asphalt_02',.7,val=.19,sat=.1,tint=(.62,.74,1.25),bump=.30,vary=.05); 
for n in road.node_tree.nodes:
    if n.type=='BSDF_PRINCIPLED':
        for l in list(n.inputs['Roughness'].links): road.node_tree.links.remove(l)
        n.inputs['Roughness'].default_value=.46; n.inputs['Coat Weight'].default_value=.38; n.inputs['Coat Roughness'].default_value=.10
conc=tex('white_plaster_02',.6,val=.42,tint=(.7,.75,1),bump=.3)
cy,pk,wh,go=glow('ncy',CY,4.2),glow('npk',PK,4.6),glow('nwh',(.9,.95,1),2.2),glow('ngo',GO,5)
# centre line of an S curve sweeping down from the back right to the front left
ctl=[(3.05,2.15,1.80),(1.75,2.25,1.52),(.35,1.90,1.22),(-.85,1.02,.92),(-1.18,-.22,.68),(-.62,-1.32,.52),(.50,-2.05,.44),(1.90,-2.55,.38)]
from bisect import bisect
def cat(P,n):
    P=[Vector(p) for p in P]; P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; O=[]
    for i in range(1,len(P)-2):
        for k in range(n):
            t=k/n; a,b,c,d=P[i-1:i+3]; O.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return O+[P[-2]]
C=cat(ctl,18); W=1.86
def frame(i): 
    t=(C[min(i+1,len(C)-1)]-C[max(i-1,0)]).normalized(); s=Vector((t.y,-t.x,0)).normalized(); return C[i],t,s
def sweep(prof,mt,name,flip=False):
    v=[];f=[];n=len(prof)
    for i in range(len(C)):
        p,t,s=frame(i); v+=[p+s*y+Vector((0,0,z)) for y,z in prof]
    for i in range(len(C)-1):
        for k in range(n): a=i*n+k; b=i*n+(k+1)%n; f.append((a,b,b+n,a+n))
    f.append(tuple(range(n))); f.append(tuple(range(len(v)-n,len(v)))[::-1]); o=mesh(name,v,f,mt); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); bevel(o,.012,2); return o
hw=W/2
sweep([(-hw,0),(hw,0),(hw,-.06),(-hw,-.06)],road,'road')
sweep([(-hw-.10,-.02),(hw+.10,-.02),(hw+.06,-.16),(.35,-.27),(-.35,-.27),(-hw-.06,-.16)],conc,'deck')
for s,m in((-1,pk),(1,cy)):
    sweep([(s*hw,-.02),(s*(hw+.09),-.02),(s*(hw+.075),.15),(s*(hw+.03),.15)],conc,'rail')
    tube([frame(i)[0]+frame(i)[2]*s*(hw+.052)+Vector((0,0,.175)) for i in range(len(C))],.024,m,res=2)
    tube([frame(i)[0]+frame(i)[2]*s*(hw+.10)+Vector((0,0,-.10)) for i in range(len(C))],.012,m,res=2)
    ribbon([frame(i)[0]+frame(i)[2]*s*(hw-.10)+Vector((0,0,.004)) for i in range(len(C))],.022,wh)
for i in range(2,len(C)-4,6): ribbon([frame(k)[0]+Vector((0,0,.004)) for k in range(i,i+4)],.028,wh)
# pillars
for i in (12,34,56,82,104):
    p,t,s=frame(min(i,len(C)-1)); 
    if math.hypot(p.x,p.y)<2.75: cyl(.15,p.z-.2,conc,(p.x,p.y,0),r2=.12,bv=.01); o=box(1.1,.3,.14,conc,(p.x,p.y,p.z-.38),bv=.03); o.rotation_euler=(0,0,math.atan2(s.y,s.x))
# cars
def putcar(i,off,paint,un): 
    p,t,s=frame(i); a=math.degrees(math.atan2(t.y,t.x)); pit=-math.degrees(math.asin(t.z)); return car(paint,True,p+s*off+Vector((0,0,.0)),(0,pit,a),.39,un),p+s*off
pc=mat('pcy',(.015,.30,.75),.22,metal=.65,coat=1.0,coatr=.04); pp=mat('ppk',(.78,.06,.36),.22,metal=.6,coat=1.0,coatr=.04)
e1,p1=putcar(106,.40,pc,cy); e2,p2=putcar(68,-.36,pp,pk)
for p,c in((p1,CY),(p2,PK)): plight(p+Vector((0,0,.05)),c,6,.2); plight(p+Vector((.0,-.9,.9)),(1,.95,.95),7,.3)
# light ribbon joining cars: cyan -> gold -> pink
def grad(n,cols,st):
    m=M(n); m.n.remove(m.b); a=m.new('VertexColor',layer_name='Col'); e=m.new('Emission'); e.inputs[1].default_value=st; m.link(a.outputs[0],e.inputs[0]); m.link(e.outputs[0],m.out.inputs[0]); return m.m
def lightribbon(A,B,lift,rad,n=60,twist=2.2,st=4.5,off=0):
    V=[];F=[];K=[];k=8; A,B=Vector(A),Vector(B)
    for i in range(n+1):
        t=i/n; c=A.lerp(B,t)+Vector((0,0,lift*math.sin(math.pi*t))); d=(B-A).normalized(); u=Vector((0,0,1)); s=d.cross(u).normalized(); w=.09*math.sin(math.pi*t); c+=s*w*math.sin(twist*2*math.pi*t+off)+u*w*math.cos(twist*2*math.pi*t+off)
        g=np.exp(-((t-.5)/.2)**2); col=(np.array(CY)*(1-t)+np.array(PK)*t)*(1-g)+np.array(GO)*1.15*g; r=rad*(.45+.55*math.sin(math.pi*min(1,max(0,t*.9+.05))))
        for j in range(k): a=2*math.pi*j/k; V.append(c+s*r*math.cos(a)+u*r*math.sin(a)); K.append(col)
        if i: b=(i-1)*k; F+=[(b+j,b+(j+1)%k,b+k+(j+1)%k,b+k+j) for j in range(k)]
    return fastmesh('lr',np.array(V),F,grad('lr%d'%int(off*10+rad*1000),None,st),np.array(K))
a=p1+Vector((-.80,.22,.42)); b=p2+Vector((.20,-.72,.36))
for of,r in((0,.026),(2.1,.014),(4.2,.014)): lightribbon(a,b,.30,r,off=of)
heart(.17,.08,glow('gh',GO,2.6),(a+b)/2+Vector((0,-.05,.62)))
# skyline
rng=random.Random(4); tm=[tower_mat('tw1',.085,'#141b45',((1,.72,.4),(.35,.8,1))),tower_mat('tw2',.075,'#2a1a50',((1,.35,.65),(.55,.6,1)),.5),tower_mat('tw3',.095,'#101a3c',((.3,.85,1),(1,.8,.5)),.55)]
for x,y,w,d,hh,m in ((-2.42,.85,.55,.55,1.9,1),(-2.05,1.55,.62,.60,2.75,2),(-1.35,2.15,.62,.60,2.85,0),(-.60,2.62,.52,.5,2.35,1),(.10,2.80,.45,.4,1.9,2),(.42,.72,.56,.54,1.55,0),(1.02,1.05,.56,.54,2.15,1),(1.62,.95,.5,.5,1.60,2),(1.05,.38,.5,.48,1.05,2),(1.68,.28,.5,.5,1.20,0),(2.28,.75,.5,.5,1.30,1),(2.30,.10,.46,.46,.85,2),(1.45,-.32,.42,.42,.62,1),(-2.62,.22,.42,.42,1.05,0)):
    box(w,d,hh,tm[m],(x,y,0),bv=.02); ed=[cy,pk,cy][m]
    if hh>1.8:
        box(w*.72,d*.72,hh*.14,tm[m],(x,y,hh),bv=.02); cyl(.014,.5,conc,(x,y,hh*1.14),bv=0); sph(.03,pk,(x,y,hh*1.14+.5),n=10)
        for sx in(-1,1): tube([(x+sx*w/2,y-d/2-.004,.05),(x+sx*w/2,y-d/2-.004,hh)],.011,ed,smooth=False)
    tube([(x-w/2,y-d/2,hh+.005),(x+w/2,y-d/2,hh+.005),(x+w/2,y+d/2,hh+.005),(x-w/2,y+d/2,hh+.005)],.012,ed,cyclic=True,smooth=False)
box(.66,.05,.34,mat('bb',(.02,.01,.05),.4),(-2.05,1.215,2.22),bv=.02); o=text('DUO',glow('sgn',PK,2.4),.30,.012,.002,loc=(-2.05,1.17,2.385),rot=(90,0,0)); o.data.space_character=1.12; heart(.13,.04,cy,(-1.35,1.82,2.50))
# street lamps, trees, small props
for i,s in((16,1),(36,1),(57,-1),(74,1)):
    p,t,sd=frame(i); q0=p+sd*s*(hw+.05)+Vector((0,0,.1)); tube([q0,q0+Vector((0,0,.55)),q0+Vector((0,0,.80))-sd*s*.06,q0+Vector((0,0,.86))-sd*s*.30],.018,conc); l=q0+Vector((0,0,.85))-sd*s*.30; sph(.05,glow('lamp',(1,.68,.32),12),l,(1.5,1,.5),12); plight(l-Vector((0,0,.08)),(1,.6,.3),2.2)
for x,y,s in((-2.42,-.62,.62),(-2.25,-1.12,.55),(-1.85,-1.62,.62),(-1.35,-2.15,.5),(.55,-.42,.55),(1.05,-.75,.62),(1.75,-1.05,.55),(2.35,-.75,.62),(2.55,-1.25,.5),(.25,.10,.45)):
    tree((x,y,0),s*1.35,int(x*10),.035,cols=('#173a4a','#2f7f78','#7fd0a0'),n=1700,leaf=.055,blobs=5,roots=False,cr=.5)
grass(h,rim,n=9000,H=.09,cols=('#17403a','#2f7a62','#74c08a'),seed=3,mask=lambda x,y:1 if (mn.noise(Vector((x*.9,y*.9,2)))>.02 and (y<.3)) else 0)
flowers(h,rim,90,['#7fe0ff','#ff8fd0','#c9a0ff'],3,mask=lambda x,y:y<.2 and min((Vector((x,y,0))-Vector((c.x,c.y,0))).length for c in C)>1.15,qr=(.6,.95))
rig(cy=1.1,pk=1.1,go=.28,fill=.85,world=.32,tz=.42,span=8.1); render('race',q)
