from kit2 import *
q=sys.argv[1]; sc=reset(); rng=random.Random(5)
gr=tex('forrest_ground_01',.5,tint=(.42,.55,.5)); rock=tex('rock_face_03',.42,sat=.35,val=1.1,tint=(.78,.84,1.08),bump=1)
hill=lambda x,y:.42*math.exp(-((x+.35)**2+(y-.75)**2)/1.6)
h,rim=island(3.0,2.7,seed=61,top=gr,rock=rock,flat=.04,irregular=.10,hfun=hill)
cy,pk,go=glow('cy',CY,6),glow('pk',PK,6),glow('go',(1,.72,.32),8); warm=glow('warm',(1,.60,.24),5)
wall=tex('white_plaster_02',.7,val=1.05,sat=.5,tint=(.92,.94,1.05),bump=.35); st=tex('stone_block_wall',.9,val=1.2,sat=.35,tint=(.85,.92,1.1),bump=.8,moss=lin('#4c7f52'),mossamt=.2); wood=tex('rosewood_veneer1',1.1,val=1.0,bump=.2)
brass=mat('brass',(.86,.55,.22),.2,metal=1,coat=.4); dome=mat('dome',(.30,.50,.74),.42,metal=.75,coat=.25,coatr=.3); dark=mat('dark',(.015,.02,.05),.6); ox=mat('ox',(.60,.66,.80),.22,metal=1)
cx,cyy=-.35,.75; Z=hill(cx,cyy)-.03
# masonry base, drum, cornice
cyl(1.42,.20,st,(cx,cyy,Z),n=60,bv=.03); cyl(1.30,.12,st,(cx,cyy,Z+.19),n=60,bv=.03); lathe([(1.12,0),(1.10,.98),(0,.98)],wall,72,(cx,cyy,Z+.30)); torus(1.13,.05,st,(cx,cyy,Z+.36)); torus(1.13,.055,brass,(cx,cyy,Z+1.27)); torus(1.17,.028,brass,(cx,cyy,Z+1.33)); 
for i in range(14):   # pilasters
    a=2*math.pi*i/14+.1; box(.12,.07,.88,st,(cx+1.13*math.cos(a),cyy+1.13*math.sin(a),Z+.36),(0,0,math.degrees(a)+90),bv=.015)
def onwall(ang,r=1.135): a=math.radians(ang); return cx+r*math.cos(a),cyy+r*math.sin(a),ang+90
# door and windows with warm light
x,y,r=onwall(-68); box(.44,.10,.72,wood,(x,y,Z+.30),(0,0,r),bv=.02); o=cyl(.205,.10,wood,(0,0,0),(0,0,0),n=40); o.rotation_euler=(math.radians(90),0,math.radians(r)); a=math.radians(-68); o.location=(x-math.cos(a)*.0+math.cos(a)*.040,y+math.sin(a)*.040,Z+1.00); torus(.235,.03,st,(x+math.cos(a)*.03,y+math.sin(a)*.03,Z+1.02),(90,0,r)); sph(.022,brass,(x+math.cos(a)*.075-math.sin(a)*.14,y+math.sin(a)*.075+math.cos(a)*.14,Z+.66))
for ang in(-118,-22,-160):
    x,y,r=onwall(ang,1.12); a=math.radians(ang); box(.26,.06,.40,warm,(x,y,Z+.60),(0,0,r),bv=.01); 
    for off in(-1,1): box(.035,.10,.46,brass,(x-math.sin(a)*off*.14,y+math.cos(a)*off*.14,Z+.57),(0,0,r),bv=.008)
    for zz in(.57,.79,1.0): box(.31,.10,.03,brass,(x,y,Z+zz),(0,0,r),bv=.006)
    box(.018,.09,.42,brass,(x,y,Z+.59),(0,0,r),bv=0); plight((x+math.cos(a)*.28,y+math.sin(a)*.28,Z+.72),(1,.58,.24),4,.08)
# dome: panelled hemisphere with an open slit towards the viewer/right
R=1.10; oz=Z+1.33; az0=math.radians(-58); hw_=.27
V=[];F=[];nu,nv=96,30
def keep(p):  # slit test in dome-local frame
    d=Vector(p); fwd=Vector((math.cos(az0),math.sin(az0),0)); side=Vector((-math.sin(az0),math.cos(az0),0)); s=d.dot(side); f=d.dot(fwd); el=math.atan2(d.z,f)
    return not(abs(s)<hw_*R and math.radians(14)<el<math.radians(112))
for lay,rr in((0,R),(1,R*.95)):
    b=len(V)
    for j in range(nv+1):
        for i in range(nu): a=2*math.pi*i/nu; e=math.pi/2*j/nv; rib=1+.0*(i%8==0); V.append((rr*math.cos(e)*math.cos(a),rr*math.cos(e)*math.sin(a),rr*math.sin(e)))
    for j in range(nv):
        for i in range(nu):
            f=(b+j*nu+i,b+j*nu+(i+1)%nu,b+(j+1)*nu+(i+1)%nu,b+(j+1)*nu+i); c=sum((Vector(V[k]) for k in f),Vector())/4
            if keep(c/rr*R): F.append(f if not lay else f[::-1])
o=mesh('dome',V,F,dome); o.location=(cx,cyy,oz)
o.data.materials.append(dark); o.data.polygons.foreach_set('material_index',[1 if all(v>=(nv+1)*nu for v in f) else 0 for f in F])
for k in range(12):  # ribs
    a=2*math.pi*k/12; pts=[]
    for j in range(0,29): 
        e=math.pi/2*j/30; p=(R*1.005*math.cos(e)*math.cos(a),R*1.005*math.cos(e)*math.sin(a),R*1.005*math.sin(e))
        if keep(p): pts.append((cx+p[0],cyy+p[1],oz+p[2]))
        elif len(pts)>1: break
    if len(pts)>2: tube(pts,.014,ox,smooth=False)
fwd=Vector((math.cos(az0),math.sin(az0),0)); side=Vector((-math.sin(az0),math.cos(az0),0)); C0=Vector((cx,cyy,oz))
for s in(-1,1):   # slit rails
    pts=[C0+side*s*hw_*R*1.02+(fwd*math.cos(e)+Vector((0,0,1))*math.sin(e))*math.sqrt(1-(hw_)**2)*R*1.015 for e in np.radians(np.linspace(12,114,24))]; tube(pts,.034,brass,smooth=False)
plight(C0+Vector((0,0,.35)),(1,.62,.28),16,.15)
# the big telescope through the slit
el=math.radians(40); ax=(fwd*math.cos(el)+Vector((0,0,1))*math.sin(el)); base=C0+Vector((0,0,.18))
def along(o,p,d): o.location=p; o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); return o
white=mat('tube',(.80,.86,.98),.22,coat=.8); 
along(lathe([(0,0),(.17,0),(.17,.9),(.20,.95),(.20,1.55),(.235,1.58),(.235,1.72),(.20,1.72),(.19,1.60),(0,1.60)],white,48),base,ax)
for t,rr in((.06,.18),(.9,.195),(1.52,.212),(1.70,.242)): o=torus(rr,.018,brass); along(o,base+ax*t,ax)
o=cyl(.188,.02,glass('lens',(.2,.7,1),.5,core=(.03,.2,.6)),n=40,bv=0); along(o,base+ax*1.64,ax)
o=cyl(.05,1.0,brass,n=20); along(o,base+ax*.45+side*.02+Vector((0,0,.235)),ax)
# small brass telescope on a tripod in the front right
tx,ty=1.55,-.95; tz=h(tx,ty); hub=Vector((tx,ty,tz+.86))
for k in range(3): a=2*math.pi*k/3+.5; tube([hub,(tx+.36*math.cos(a),ty+.36*math.sin(a),tz-.02)],.024,wood,smooth=False,radii=[1.2,.8])
cyl(.06,.10,brass,hub-Vector((0,0,.05))); d=Vector((-.45,-.35,.62)).normalized(); d=Vector((.42,-.30,.70)).normalized(); b=hub+Vector((0,0,.10))-d*.42
along(lathe([(0,0),(.035,0),(.035,.12),(.055,.13),(.055,.45),(.075,.47),(.075,.95),(.10,.98),(.10,1.10),(.08,1.10),(.07,1.0),(0,1.0)],brass,36),b,d); along(lathe([(.079,.52),(.081,.53),(.081,.90),(.079,.91)],mat('lth',(.22,.05,.04),.5),36),b,d); along(cyl(.075,.01,cy,n=24,bv=0),b+d*1.02,d)
# steps
for i in range(7): t=i/6; x=cx+(1.35+t*1.25)*math.cos(a0:=math.radians(-68)-t*.12); y=cyy+(1.35+t*1.25)*math.sin(a0); cyl(.26,.07,st,(x,y,h(x,y)-.015),(0,0,i*33),n=8,bv=.02)
# constellation: heart shaped, half cyan stars, half pink, gold where they meet
star=lambda s,m,l:(lambda o:o)(mesh('st',[(s*(1 if i%2==0 else .42)*math.sin(math.pi*i/5),(-.10*s if 0 else 0),s*(1 if i%2==0 else .42)*math.cos(math.pi*i/5)) for i in range(10)]+[(0,-.28*s,0),(0,.28*s,0)],[(i,(i+1)%10,10) for i in range(10)]+[((i+1)%10,i,11) for i in range(10)],m,False))
KX,KY,KZ=1.62,.75,3.02; HP=[(0,.42),(.34,.80),(.78,.80),(1.02,.38),(.82,-.16),(.42,-.62),(0,-1.0),(-.42,-.62),(-.82,-.16),(-1.02,.38),(-.78,.80),(-.34,.80)]
sc_=.92; W3=[(KX+x*sc_,KY+.12*math.sin(i*2.1),KZ+y*sc_) for i,(x,y) in enumerate(HP)]
lc,lp=glow('lc',CY,3.0),glow('lp',PK,3.0)
for i in range(12):
    a,b=Vector(W3[i]),Vector(W3[(i+1)%12]); dd=(b-a).normalized(); m=lp if (HP[i][0]+HP[(i+1)%12][0])>0 else lc; tube([a+dd*.09,b-dd*.09],.0115,m,smooth=False)
for i,p in enumerate(W3):
    x=HP[i][0]; m=go if x==0 else pk if x>0 else cy; o=star(.135 if x==0 else [.10,.082][i%2],m,p); o.location=p; o.rotation_euler=(0,math.radians(i*17),0)
for x,y,z,m,s in((-1.9,.6,3.2,cy,.06),(-1.2,.9,3.65,go,.05),(-2.35,.3,2.55,pk,.045),(2.7,.6,3.4,cy,.05),(.0,1.0,3.95,pk,.05),(2.55,.2,1.55,go,.045),(-.5,.8,3.35,cy,.04)): o=star(s,m,0); o.location=(x,y,z)
P=[(-1.9,.6,3.2),(-1.2,.9,3.65),(-.5,.8,3.35),(.0,1.0,3.95)]; 
for a,b in zip(P[:-1],P[1:]): tube([a,b],.007,glow('lt',(.55,.65,1),1.6),smooth=False)
# grounds: grass, lavender, trees, lanterns, star map blanket
grass(h,rim,n=27000,H=.13,seed=4,cols=('#16384a','#2f7a72','#8fd0a0'),mask=lambda x,y:0 if math.hypot(x-cx,y-cyy)<1.36 or (abs((x-cx)*math.sin(math.radians(-70))-(y-cyy)*math.cos(math.radians(-70)))<.20 and y<cyy) else 1)
lav=[];rs=np.random.default_rng(2)
for i in range(130):
    x,y=(rng.gauss(-1.75,.38),rng.gauss(-.95,.33)) if i%2 else (rng.gauss(2.15,.25),rng.gauss(.25,.35))
    if math.hypot(x,y)>rim(math.atan2(y,x))*.93: continue
    z=h(x,y); hh=rng.uniform(.22,.38); tube([(x,y,z),(x+rng.uniform(-.03,.03),y,z+hh)],.006,mat('stem',(.10,.28,.14),.6) if 'stem' not in bpy.data.materials else bpy.data.materials['stem'],smooth=False,bz=1); lav.append((x,y,z+hh,.028,.028,.10))
foliage(lav,5200,.03,('#4a2fa0','#8a63e0','#d0a8ff'),3,.1,'lav')
for x,y,s,sd in((-2.25,.55,1.5,3),(-1.75,1.75,1.8,4),(1.15,1.95,1.5,6),(2.25,1.15,1.15,8)): tree((x,y,h(x,y)),s,sd,.06,cols=('#123848','#27756f','#7fd0a8'),n=6500,leaf=.06,blobs=7)
scatter(['rock_moss_set_01','rock_moss_set_02'],h,rim,8,(.12,.32),seed=8,qr=(.72,.95),mask=lambda x,y:math.hypot(x-cx,y-cyy)>1.5); scatter(['fern_02'],h,rim,9,(.2,.34),seed=9,qr=(.7,.95),mask=lambda x,y:math.hypot(x-cx,y-cyy)>1.55)
put('Lantern_01',(.72,-1.35,h(.72,-1.35)),20,size=.40); sph(.045,go,(.72,-1.35,h(.72,-1.35)+.17),n=12); plight((.72,-1.45,h(.72,-1.35)+.25),(1,.58,.24),7,.05)
scatter(['flower_empodium','periwinkle_plant','flower_gazania'],h,rim,34,(.16,.28),seed=33,qr=(.45,.95),mask=lambda x,y:y<-.5); 
flowers(h,rim,170,['#ffffff','#9fd4ff','#c9a6ff'],3,mask=lambda x,y:math.hypot(x-cx,y-cyy)>1.55,qr=(.4,.95),clumps=14)
rig(tz=.50,span=8.0,fill=.7,cy=.9,pk=.75,go=.6,world=.36,wcol='#4f6ad0'); render('stars',q)
