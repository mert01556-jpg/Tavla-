from kit2 import *
q=sys.argv[1]; sc=reset(); rng=random.Random(5)
gr=tex('forrest_ground_01',.5,tint=(.6,.62,.42)); rock=tex('rock_face_03',.42,sat=.75,val=1.35,tint=(1.0,.88,.80),bump=1,moss=lin('#5f8f3c'),mossamt=.32)
hill=lambda x,y:.16*math.exp(-((x-.2)**2+(y-.5)**2)/1.5)-.20*math.exp(-(((x-1.55)/.62)**2+((y+1.05)/.46)**2)**2)
h,rim=island(3.05,2.6,seed=91,top=gr,rock=rock,flat=.04,irregular=.11,hfun=hill)
cy,pk,go=glow('cy',CY,6),glow('pk',PK,6),glow('go',GO,5); warm=glow('warm',(1,.60,.24),11); wwin=glow('wwin',(1,.62,.26),4.5)
wood=tex('oak_wood_planks',.8,val=1.0,sat=1.0,bump=.5,tint=(1,.80,.62)); dwood=tex('dark_wood',1,val=1.5,tint=(1,.8,.65),bump=.4); pla=tex('white_plaster_02',.7,val=1.25,sat=.8,tint=(1,.94,.84),bump=.3); roof=tex('roof_planks',.6,val=1.1,tint=(.95,.50,.42),bump=.7); st=tex('stone_block_wall',.9,val=1.2,sat=.6,tint=(1,.95,.88),bump=.8,moss=lin('#5f8f3c'),mossamt=.2); wire=mat('wire',(.02,.02,.03),.6); brass=mat('brass',(.86,.55,.22),.24,metal=1); rope=mat('rope',lin('#b99566'),.8)
# the great tree
bk=tex('jolcham_oak_bark_01',1.3,val=1.25,bump=1.0,tint=(1,.86,.74)); tx,ty=.30,.65; tz=h(tx,ty)
bl=tree((tx,ty,tz-.03),4.15,11,.29,bark=bk,cols=('#1b4a34','#45903f','#b8cf5e'),n=52000,leaf=.085,blobs=14,spread=1.22,cr=.30)
foliage([(b[0],b[1],b[2],b[3]*1.05,b[4]*1.05,b[5]*1.05) for b in bl],1500,.075,('#f08ab0','#ffb4cc','#ffe0ea'),12,.93,'bloss')
# swing hanging from a side bough
sx,sy=-.98,-.05; sz=h(sx,sy)+.42; bough=[(tx-.10,ty-.05,tz+1.55),(-.35,.35,tz+1.98),(-.95,.02,tz+2.13),(-1.55,-.20,tz+2.18)]; tube(bough,.12,bk,radii=[1.3,1.0,.75,.35])
for d in(-.34,.34):
    X=sx+d; tube([(X,sy+.0,tz+2.10),(X+.0,sy-.02,sz+.30)],.017,rope,smooth=False); 
    for dy in(-.13,.13): tube([(X,sy-.02,sz+.32),(X,sy-.02+dy,sz+.05)],.014,rope,smooth=False)
box(.86,.36,.045,wood,(sx,sy-.02,sz),bv=.015); box(.86,.03,.26,wood,(sx,sy+.17,sz+.10),(8,0,0),bv=.012); cu=mat('cu1',lin('#ff9fbe'),.85,sheen=.6); cu2=mat('cu2',lin('#8fd0f0'),.85,sheen=.6)
box(.78,.31,.06,mat('seat',lin('#fff0e0'),.9,sheen=.5),(sx,sy-.03,sz+.045),bv=.028)
for x,m,r in((-.22,cu2,14),(.22,cu,-14)): o=box(.27,.09,.25,m,(sx+x,sy+.09,sz+.10),(-16,0,r),bv=.045,seg=4)
# string lights: spokes from the tree to posts and around the crown
posts=[(-2.35,-.55),(-1.35,-1.95),(.55,-2.35),(2.45,-.35)]; PT=[]
for x,y in posts: z=h(x,y); tube([(x,y,z-.05),(x,y,z+1.18)],.026,wood,smooth=False); PT.append((x,y,z+1.18)); sph(.045,brass,(x,y,z+1.20))
bulbs([PT[0],PT[1],PT[2],PT[3]],warm,wire,.036,.24,.23)
an=(tx-.02,ty-.36,tz+1.55); bulbs([PT[1],an],warm,wire,.034,.22,.24); bulbs([an,PT[3]],warm,wire,.034,.25,.24)
crown=[(tx+1.62*math.cos(a),ty+1.45*math.sin(a),tz+2.35+.16*math.sin(a*3)) for a in np.linspace(math.pi*1.02,math.pi*1.98,6)]; bulbs(crown,warm,wire,.038,.16,.22)
jar=glass('jar',(.9,.95,1.0),.02,.05,core=(.02,.02,.03),ior=1.2,trans=1)
for x,y,L in((-1.45,-.20,.42),(-.05,-.55,.55),(1.15,-.35,.50),(1.75,.15,.38),(-.62,-.55,.34)):
    zt=tz+2.45; z=zt-L-.25; tube([(x,y,zt+.2),(x,y,z+.20)],.006,wire,smooth=False); lathe([(0,0),(.065,.0),(.075,.02),(.075,.13),(.055,.16),(.055,.18)],jar,24,(x,y,z)); torus(.057,.012,brass,(x,y,z+.18)); sph(.038,warm,(x,y,z+.075),(1,1,1.4),12); plight((x,y-.13,z+.08),(1,.58,.24),5,.05)
plight((tx,ty-.9,tz+1.7),(1,.60,.28),20,.35)
# cottage
root=bpy.data.objects.new('ho',None); link(root); b4=set(bpy.data.objects); W,D,H=1.05,.92,.72
box(W+.12,D+.12,.12,st,(0,0,-.05),bv=.03); box(W,D,H,pla,(0,0,.06),bv=.015)
gv=[(-W/2,0,H+.06),(W/2,0,H+.06),(0,0,H+.60)]
for y in(-D/2+.02,D/2-.02): o=mesh('gab',[(a,y,c) for a,_,c in gv]+[(a,y+.04,c) for a,_,c in gv],[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)],pla,False)
for s in(-1,1):
    L=.86; 
    for r in range(6):
        for c in range(8): t=(r+.5)/6; x=s*(t*(W/2+.16)); z=H+.67-t*(W/2+.16)*1.03; box(.15,(D+.30)/8*.95,.035,roof,(x,-D/2-.15+(c+.5)*(D+.30)/8,z+.02),(0,s*46+s*4,rng.uniform(-3,3)),bv=.010,seg=1)
    tube([(s*.02,-D/2-.16,H+.68),(s*(W/2+.18),-D/2-.16,H+.10)],.030,dwood,smooth=False)
tube([(0,-D/2-.17,H+.72),(0,D/2+.17,H+.72)],.034,dwood,smooth=False)
for x in(-W/2,W/2): box(.06,.06,H+.02,dwood,(x,-D/2,.06),bv=.01)
box(W,.04,.05,dwood,(0,-D/2-.01,H+.02),bv=.008)
box(.27,.05,.48,dwood,(-.20,-D/2-.01,.06),bv=.012); sph(.016,brass,(-.11,-D/2-.05,.30)); box(.36,.18,.05,st,(-.20,-D/2-.10,.0),bv=.015)
def win(x,y,z,w,hh,r=0):
    e=bpy.data.objects.new('w',None); link(e); bb=set(bpy.data.objects); box(w,.03,hh,wwin,bv=0); 
    for a in(-1,1): box(.03,.05,hh+.05,dwood,(a*w/2,0,-.02),bv=.005)
    for z_ in(-.02,hh/2-.01,hh-.01): box(w+.05,.05,.028,dwood,(0,0,z_),bv=.005)
    box(.018,.045,hh,dwood,bv=0); box(w+.10,.10,.035,dwood,(0,-.04,-.05),bv=.008)
    for o in set(bpy.data.objects)-bb-{e}: o.parent=e
    e.location=(x,y,z); e.rotation_euler=(0,0,math.radians(r))
win(.22,-D/2-.01,.30,.25,.26); win(W/2+.01,-.02,.30,.28,.26,90); win(-W/2-.01,.0,.30,.28,.26,-90); o=cyl(.085,.03,wwin,(0,-D/2-.0,H+.27),(90,0,0),n=30,bv=0); torus(.09,.016,dwood,(0,-D/2-.02,H+.27),(90,0,0))
box(.17,.17,.62,st,(.30,.18,H+.28),bv=.02); box(.22,.22,.05,st,(.30,.18,H+.88),bv=.012)
for k in range(4): sph(.05+.022*k,mat('smk%d'%k,(1,.95,.95),.9,alpha=.30-.05*k),(.30+.05*k,.18,H+1.0+.14*k),n=16)
for o in set(bpy.data.objects)-b4-{root}: 
    if o.parent is None: o.parent=root
hx,hy=-1.75,1.05; root.location=(hx,hy,h(hx,hy)+.03); root.rotation_euler=(0,0,math.radians(24)); root.scale=(1.12,)*3; plight((hx+.25,hy-.95,h(hx,hy)+.5),(1,.60,.26),10,.1)
# mini observatory on the right
ox,oy=2.05,.95; oz=h(ox,oy); dm=mat('dm',(.30,.48,.72),.42,metal=.7,coat=.2,coatr=.3)
cyl(.46,.10,st,(ox,oy,oz-.02),n=40,bv=.02); cyl(.38,.50,pla,(ox,oy,oz+.07),n=50,bv=.01); torus(.39,.028,brass,(ox,oy,oz+.57)); o=sph(.385,dm,(ox,oy,oz+.58),n=48); 
for k in range(5): a=math.pi*k/5; tube([(ox+.39*math.cos(e)*math.cos(a),oy+.39*math.cos(e)*math.sin(a),oz+.58+.39*math.sin(e)) for e in np.linspace(0,math.pi,18)],.008,brass,smooth=False,bz=1)
dv=Vector((-.35,-.62,.62)).normalized(); o=box(.17,.05,.46,mat('slit',(.01,.015,.04),.5),bv=.0,base=False); o.location=Vector((ox,oy,oz+.58))+dv*.365; o.rotation_euler=dv.to_track_quat('-Y','Z').to_euler(); o=lathe([(0,0),(.055,0),(.055,.5),(.075,.52),(.075,.62),(.055,.62),(0,.60)],brass,30); o.location=Vector((ox,oy,oz+.58))+dv*.10; o.rotation_euler=dv.to_track_quat('Z','Y').to_euler()
box(.15,.04,.30,wwin,(ox-.10,oy-.375,oz+.10),(0,0,-14),bv=.01); plight((ox-.1,oy-.62,oz+.3),(1,.6,.26),3,.05)
# pond with a little pier, lilies
w=M('water'); w.set(col=(.02,.13,.20),rough=.04,spec=.9,coat=1); ns=w.new('TexNoise'); ns.inputs['Scale'].default_value=8; bp=w.new('Bump'); bp.inputs['Strength'].default_value=.10; w.link(ns.outputs[0],bp.inputs['Height']); w.link(bp.outputs[0],w.b.inputs['Normal']); o=cyl(1,.02,w.m,(1.55,-1.05,-.085),n=60,bv=0); o.scale=(.66,.50,1)
for i in range(20): a=2*math.pi*i/20; x,y=1.55+.68*math.cos(a),-1.05+.52*math.sin(a); put('rock_moss_set_02',(x,y,h(x,y)-.05),rng.uniform(0,360),size=rng.uniform(.10,.19),idx=i)
for i in range(6): box(.13,.42,.03,wood,(1.02+.0+i*.075-.10,-1.05+.05*i*.2,.03),(0,0,0),bv=.006) if 0 else None
for x,y,s in((1.40,-1.15,.08),(1.72,-.92,.07),(1.62,-1.22,.06)): cyl(s,.008,mat('lily%d'%int(x*100),(.12,.42,.16),.4),(x,y,-.062),n=20,bv=0); heart(.03,.02,pk,(x+.02,y,-.03),(60,0,0)) if s>.06 else None
# stone path from the front to the swing and the house
for i,(x,y) in enumerate(((-.05,-2.35),(-.18,-1.98),(-.38,-1.62),(-.66,-1.28),(-.98,-.95),(-1.28,-.55),(-1.45,-.12),(-1.52,.28))): cyl(rng.uniform(.17,.22),.06,st,(x,y,h(x,y)-.012),(0,0,i*37),n=8,bv=.022)
# heart shaped flower bed, lanterns, bench chest
def bed(x,y,s,cols_,sd):
    bs=[]; 
    for px,py in heart_pts(26): bs.append((x+px*s,y+py*s*.9)); put('rock_moss_set_02',(x+px*s,y+py*s*.9,h(x,y)-.02),rng.uniform(0,360),size=.085,idx=rng.randrange(7))
    fl=[(x+px*s*k,y+py*s*.9*k,h(x,y)+.09,.075,.075,.05) for px,py in heart_pts(12) for k in(.25,.55,.82)]; foliage(fl,900,.06,('#1f5232','#3f8a3e','#7fb850'),sd,.1,'bdl'); foliage([(a,b,c+.05,.06,.06,.03) for a,b,c,_,_,_ in fl],700,.055,cols_,sd+1,.3,'bdf')
bed(.62,-1.45,.40,('#e8407e','#ff86b0','#ffd0e0'),31)
for x,y,s in((-1.95,-1.05,.42),(.15,-2.12,.36),(2.2,-.45,.40),(-.45,-.72,.34)): put('Lantern_01',(x,y,h(x,y)-.01),rng.uniform(0,360),size=s); sph(.042,warm,(x,y,h(x,y)+s*.42),n=12); plight((x,y-.13,h(x,y)+s*.6),(1,.56,.22),5,.05)
put('treasure_chest',(1.35,-.22,h(1.35,-.22)-.01),-28,size=.34); 
pth=lambda x,y:min(math.hypot(x-a,(y-b)) for a,b in((-.05,-2.35),(-.18,-1.98),(-.38,-1.62),(-.66,-1.28),(-.98,-.95),(-1.28,-.55),(-1.45,-.12),(-1.52,.28)))>.20 and math.hypot((x-1.55)/.72,(y+1.05)/.56)>1 and math.hypot(x-ox,y-oy)>.45
grass(h,rim,n=30000,H=.125,seed=4,cols=('#28663a','#5fa845','#dce070'),mask=lambda x,y:1 if pth(x,y) else 0)
scatter(['flower_empodium','periwinkle_plant','flower_gazania'],h,rim,46,(.16,.30),seed=3,qr=(.35,.95),mask=pth); scatter(['fern_02'],h,rim,7,(.2,.36),seed=5,qr=(.72,.96),mask=pth); scatter(['rock_moss_set_01'],h,rim,7,(.12,.28),seed=7,qr=(.8,.95),mask=pth)
lav=[(x,y,h(x,y)+.22,.026,.026,.11) for x,y in((rng.gauss(-2.25,.2),rng.gauss(-.05,.22)) for _ in range(46)) if math.hypot(x,y)<2.8]; foliage(lav,2200,.032,('#5a35b0','#9a6be8','#dcb4ff'),13,.1,'lav')
for i in range(22):
    a=rng.uniform(math.pi*1.05,math.pi*1.95); r=rim(a); x,y=r*math.cos(a),r*math.sin(a); L=rng.uniform(.25,.9); foliage([(x*.985,y*.985,-.12-L*t,.035,.035,L*.2) for t in(.1,.35,.6,.85)],int(150*L),.05,('#1f5232','#4f9a3e','#a4c85a'),100+i,.1,'vine')
flowers(h,rim,420,['#ff86b4','#ffffff','#ffd25a','#b48cff','#ff6f6f'],3,mask=pth,qr=(.3,.96),clumps=24,hh=(.13,.28),size=(.04,.066))
sparkles(34,((-2.4,2.4),(-2.0,.4),(.25,2.2)),[go],(.008,.018),3)
a=rig(tz=.78,span=8.0,fill=.95,cy=.8,pk=.8,go=1.2,world=.42,wcol='#a07ac0'); a('dusk',(-3.5,-5.0,5.0),2.2,(1.0,.72,.48),400,(0,0,1)); render('island',q)
