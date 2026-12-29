from kit3 import *
q=sys.argv[1]; sc=reset(); rng=random.Random(41)
gr=tex('forrest_ground_01',.5,tint=(.45,.48,.42)); rock=tex('rock_face_03',.42,sat=.5,val=1.0,tint=(.92,.86,.95),bump=1)
h,rim=island(3.0,2.6,seed=151,top=gr,rock=rock,flat=.03,irregular=.08)
wood=tex('dark_wood',.9,val=1.5,sat=1.1,bump=.25,tint=(1,.72,.54)); rose=tex('rosewood_veneer1',1.2,val=1.35,sat=1.2,bump=.10,tint=(1,.66,.48)); floor=tex('wooden_floor_02',.55,val=.72,sat=1.0,bump=.4,tint=(1,.76,.62)); brick=tex('stone_block_wall',.8,val=.85,sat=.4,bump=.7,tint=(1,.9,.9)); plas=tex('white_plaster_02',.6,val=.42,tint=(.30,.62,.52),bump=.25)
brass=mat('brass',(.95,.58,.20),.22,metal=1); gold=mat('gold',(1.0,.66,.26),.2,metal=1,coat=.3); mop=pearl(); blk=mat('blk',(.012,.013,.02),.35); warm=glow('warm',(1,.62,.28),9)
go,cy,pk=glow('go',GO,4),glow('cy',CY,6),glow('pk',PK,6); cloth=velvet('cloth',(.006,.20,.085),(.4,1,.7)); clothd=velvet('clothd',(.004,.13,.055),(.4,1,.7))
FZ=.15; root=bpy.data.objects.new('room',None); link(root); b4=set(bpy.data.objects)
L=3.9; HH=1.95; th=.16
box(L+.12,L+.12,.20,brick,(L/2,-L/2,-.10),bv=.03); box(L,L,.05,floor,(L/2,-L/2,.10),bv=.01); box(L+.2,.10,.12,wood,(L/2,-L-.06,.02),bv=.02); box(.10,L+.2,.12,wood,(L+.06,-L/2,.02),bv=.02)
for sw in(0,1):
    n=13
    for i in range(n):
        w=L/n; hh=HH-(0 if i<7 else (i-6)*.24); x=(i+.5)*w; r=0 if not sw else 90
        if hh<.3: hh=.30
        P=lambda x_,off:(x_,off,FZ) if not sw else (-off,-x_,FZ)
        box(w*1.002,th,hh,plas,P(x,th/2),(0,0,r),bv=0); box(w*1.002,.10,hh+.02,brick,P(x,th+.05),(0,0,r),bv=0); p=P(x,th/2+.03); box(w,th+.17,.07,wood,(p[0],p[1],FZ+hh),(0,0,r),bv=.015)
        if hh>.75: p=P(x,-.02); box(w*.90,.05,.62,wood,p,(0,0,r),bv=.018)
    a=(L*.40,-.04,FZ+.62) if not sw else (.04,-L*.40,FZ+.62); box(L*.78,.09,.06,wood,a,(0,0,0 if not sw else 90),bv=.015)
# neon sign on the right wall (y=0 plane, faces -y)
def neon8():
    cyl(.52,.05,blk,(0,0,0),(90,0,0),n=64); torus(.50,.024,cy,(0,-.05,0),(90,0,0),n=80); torus(.42,.012,pk,(0,-.05,0),(90,0,0),n=80); text('8',glow('g8',(1,.62,.18),1.5),.78,.01,.001,BF,loc=(0,-.06,-.02),rot=(90,0,0))
grp(neon8,(2.02,-.06,FZ+1.13)); plight((2.02,-.45,FZ+1.3),(.4,.6,1),7,.2)
tube([(x,-.05,FZ+1.27+.22*math.sin((x-2.3)*9)*0+dz) for x,dz in((2.25,-.10),(2.25,.30))],.018,pk,smooth=False); 
def shelf():
    box(.95,.20,.04,wood,(0,-.10,0),bv=.01)
    for i,(c,hh) in enumerate((('#1f8a5a',.26),('#c8742a',.22),('#2a6ad8',.28),('#d83a6a',.24),('#e0b040',.21))): gm=glass('bt%d'%i,lin(c),.35,.05); lathe([(0,0),(.045,0),(.05,.02),(.05,hh*.55),(.018,hh*.75),(.018,hh),(0,hh)],gm,20,(-.36+i*.18,-.10,.04))
grp(shelf,(3.12,-.02,FZ+.80),(0,0,0),.92); tube([(2.25,-.05,FZ+.98)],.01,pk,smooth=False) if 0 else None
for o in[o for o in bpy.data.objects if o.type=='CURVE' and o.name.startswith('tube') and o not in b4 and len(o.data.splines[0].points)==2 and abs(o.data.splines[0].points[0].co.x-2.25)<1e-4]: bpy.data.objects.remove(o,do_unlink=True)
# cue rack on the left wall (x=0 plane, faces +x)
def cue(l=1.5,s=1.0,a=(.72,.42,.16),b=(.05,.02,.02),ring=None):
    m1=mat('cuea%d'%rng.randrange(9999),a,.2,coat=.8); m2=mat('cueb%d'%rng.randrange(9999),b,.2,coat=.9); return lambda:(lathe([(0,0),(.030*s,0),(.027*s,l*.32)],m2,16),lathe([(.027*s,l*.32),(.013*s,l*.975)],m1,16),lathe([(.013*s,l*.975),(.013*s,l*.992),(0,l*.992)],mop,14),lathe([(.0125*s,l*.992),(.011*s,l),(0,l+.006)],mat('chalk',(.05,.3,.75),.8) if 'chalk' not in bpy.data.materials else bpy.data.materials['chalk'],14),torus(.028*s,.005,ring or gold,(0,0,l*.32),n=20,k=6),torus(.030*s,.004,ring or gold,(0,0,l*.05),n=20,k=6),torus(.029*s,.004,ring or gold,(0,0,l*.18),n=20,k=6))
box(.07,1.15,.10,wood,(.05,-1.35,FZ+.72),bv=.015); box(.09,1.15,.06,wood,(.06,-1.35,FZ+1.50),bv=.015)
for i,(c) in enumerate(('#7a1f2a','#14507a','#1f5a3a','#5a2a7a','#7a4a14')): grp(cue(1.38,1.25,(.75,.46,.20),lin(c)),(.10,-1.80+i*.225,FZ+.60),(0,-1.5,0))
# framed photo with a heart on the left wall
box(.05,.62,.62,wood,(.03,-2.45,FZ+.80),bv=.02); box(.02,.50,.50,mat('ph',lin('#241a4a'),.4),(.07,-2.45,FZ+.86),bv=0); heart(.15,.05,mat('phh',lin('#ff4f90'),.3,emit=PK,es=.5),(.09,-2.45,FZ+1.09),(90,0,90))
# rug
rug=M('rug'); tc=rug.new('TexCoord'); ck=rug.new('TexVoronoi'); ck.inputs['Scale'].default_value=6; ck.inputs['Randomness'].default_value=0; rug.link(tc.outputs['Object'],ck.inputs[0]); cr=rug.new('ValToRGB'); cr.color_ramp.elements[0].color=(.60,.30,.08,1); cr.color_ramp.elements[1].color=(.20,.015,.07,1); cr.color_ramp.elements[0].position=.14; cr.color_ramp.elements[1].position=.2; rug.link(ck.outputs[0],cr.inputs[0]); rug.set(col=cr.outputs[0],rough=.95,sheen=.5)
for o in set(bpy.data.objects)-b4-{root}:
    if o.parent is None: o.parent=root
root.rotation_euler=(0,0,math.radians(-45)); root.location=(0,2.62,h(0,0)+.02); Z=FZ+h(0,0)+.02
# ----- table, own frame: long axis x
TL,TW_,TZ=3.05,1.55,.66; BR=.088
def ball(n,x,y,rx=0,ry=0,rz=0):
    cols={1:'#ffb400',2:'#1257e0',3:'#e01830',4:'#6a1fb0',5:'#ff6a10',6:'#0c8a48',7:'#8a1420'}; c=(.90,.86,.78) if n==0 else (.008,.008,.012) if n==8 else lin(cols[(n-1)%8+1])
    m=M('ball%d'%n); 
    if n>8:
        tc=m.new('TexCoord'); s=m.new('SeparateXYZ'); m.link(tc.outputs['Object'],s.inputs[0]); a=m.new('Math',operation='ABSOLUTE'); m.link(s.outputs[2],a.inputs[0]); g=m.new('Math',operation='LESS_THAN'); g.inputs[1].default_value=.56*BR; m.link(a.outputs[0],g.inputs[0]); mx=m.new('Mix',data_type='RGBA'); m.link(g.outputs[0],mx.inputs[0]); mx.inputs[6].default_value=(.88,.84,.76,1); mx.inputs[7].default_value=(*c,1); m.set(col=mx.outputs[2],rough=.06,coat=1,spec=.7)
    else: m.set(col=c,rough=.06,coat=1,spec=.7)
    def f():
        sph(BR,m.m,n=40)
        if n: 
            w=mat('bw',(.88,.84,.76),.08,coat=1) if 'bw' not in bpy.data.materials else bpy.data.materials['bw']; b=mat('bk',(.01,.01,.015),.2) if 'bk' not in bpy.data.materials else bpy.data.materials['bk']
            k=10; q_=.50; V=[(0,-BR*1.004,0)]; F=[]
            for a in range(1,k+1):
                t=q_*a/k
                for i in range(32): u=2*math.pi*i/32; V.append((BR*1.004*math.sin(t)*math.cos(u),-BR*1.004*math.cos(t),BR*1.004*math.sin(t)*math.sin(u)))
            for i in range(32): F.append((0,1+i,1+(i+1)%32)); [F.append((1+(a-1)*32+i,1+a*32+i,1+a*32+(i+1)%32,1+(a-1)*32+(i+1)%32)) for a in range(1,k)]
            mesh('bs',V,F,w); text(str(n),b,.082 if n<10 else .066,.001,0,BF,loc=(0,-BR*1.012,0),rot=(90,0,0))
    return grp(f,(x,y,TZ+BR+.004),(rx,ry,rz))
YAW=26
def table():
    P=rrect(TL+.34,TW_+.34,.13); o=extr(P,.18,rose,.03); o.location=(0,0,TZ-.19); o=extr(rrect(TL+.18,TW_+.18,.10),.12,wood,.02); o.location=(0,0,TZ-.26); 
    o=extr(rrect(TL-.0,TW_-.0,.02),.012,cloth); o.location=(0,0,TZ-.007)
    # rails and cushions with pocket gaps
    pr=.115; seg=TL/2
    for s in(-1,1):
        for t in(-1,1): 
            o=extr([(pr*.95,0),(seg-pr*.95,0),(seg-pr*1.7,.10),(pr*1.45,.10)],.075,clothd,.012); o.location=(0,0,TZ+.0); 
            for v in o.data.vertices: v.co.x*=t; v.co.y=s*(TW_/2-v.co.y)
            box(seg-2*pr+.10,.17,.085,rose,(t*seg/2,s*(TW_/2+.085),TZ+.0),bv=.02)
            for k in(1,2,3): poly([(t*(seg*k/4)+a*.026,s*(TW_/2+.09)+b*.026) for a,b in((-1,0),(0,-1),(1,0),(0,1))],mop,TZ+.0865)
        o=extr([(pr*.95,0),(TW_-pr*.95,0),(TW_-pr*1.7,.10),(pr*1.7,.10)],.075,clothd,.012); o.location=(0,0,TZ)
        for v in o.data.vertices: a,b=v.co.x,v.co.y; v.co.x=s*(TL/2-b); v.co.y=a-TW_/2
        box(.17,TW_-2*pr+.10,.085,rose,(s*(TL/2+.085),0,TZ),bv=.02)
        for k in(1,2,3): poly([(s*(TL/2+.09)+a*.026,-TW_/2+TW_*k/4+b*.026) for a,b in((-1,0),(0,-1),(1,0),(0,1))],mop,TZ+.0865)
    for x in(-1,0,1):
        for y in(-1,1):
            c=(x*(TL/2+(.02 if x else 0)),y*(TW_/2+(.02 if x else .05))); cyl(.115,.012,mat('hole',(.002,.002,.003),.9) if 'hole' not in bpy.data.materials else bpy.data.materials['hole'],(*c,TZ-.004),n=36,bv=0)
            lathe([(.108,.0),(.108,.10),(.150,.10),(.160,.085),(.160,.0)],brass,40,(*c,TZ+.004)); lathe([(.10,0),(.09,-.16),(.05,-.22),(0,-.23)],mat('net',(.10,.05,.03),.7) if 'net' not in bpy.data.materials else bpy.data.materials['net'],28,(*c,TZ-.10))
    for x in(-1,1):
        for y in(-1,1): lathe([(0,0),(.10,0),(.11,.04),(.06,.09),(.055,.14),(.12,.24),(.13,.32),(.08,.38),(.13,.42),(0,.42)],rose,32,(x*TL*.41,y*TW_*.36,0))
    tube([(-TL/2-.06,-TW_/2-.172,TZ-.06),(TL/2+.06,-TW_/2-.172,TZ-.06)],.010,gold,smooth=False); tube([(-TL/2-.172,-TW_/2-.06,TZ-.06),(-TL/2-.172,TW_/2+.06,TZ-.06)],.010,gold,smooth=False)
    # balls: a broken rack on the right, cue ball left
    fx=.52; d=BR*2.04; Y=-YAW
    ids=[1,9,2,10,8,3,11,4,12,5]; k=0
    for r_ in range(4):
        for i in range(r_+1): ball(ids[k],fx+r_*d*.87,(i-r_/2)*d,-32,0,Y+rng.uniform(-14,14)); k+=1
    ball(6,-.10,.50,-32,0,Y+10); ball(13,.30,-.52,-32,0,Y-8); ball(7,-.98,.46,-32,0,Y); ball(14,1.30,-.50,-32,0,Y)
    cx,cy_=-.66,-.18; ball(0,cx,cy_)
    A=math.atan2(-cy_-.0,fx-cx); dx,dy=math.cos(A),math.sin(A); s0=(cx-dx*(BR+.05),cy_-dy*(BR+.05)); e=grp(cue(1.75,1.35,(.78,.48,.20),(.30,.02,.05),gold),(s0[0]-dx*1.78,s0[1]-dy*1.78,TZ+.30)); e.rotation_euler=(Vector((dx,dy,-.105))).to_track_quat('Z','Y').to_euler()
    for i in range(1,13): t=BR+.03+i*.077; sph(.014,go,(cx+dx*t,cy_+dy*t,TZ+BR),n=10) if t<math.hypot(fx-cx,cy_)-BR*1.4 else None
    torus(BR*1.35,.007,go,(cx,cy_,TZ+.012),n=40,k=6)
grp(table,(.04,-.66,Z),(0,0,YAW),1.13)
# hanging lamp: brass bar, three green glass shades, aligned with the table
sh=mat('shade',(.012,.26,.12),.12,coat=1,emit=(.05,.65,.25),es=.30)
def lamp():
    tube([(-1.12,0,.46),(1.12,0,.46)],.028,brass,smooth=False); [sph(.05,brass,(s*1.14,0,.46),n=16) for s in(-1,1)]
    for x in(-.6,.6): tube([(x,0,.46),(x*.45,0,1.16)],.012,brass,smooth=False)
    tube([(-.3,0,1.16),(.3,0,1.16)],.02,brass,smooth=False); 
    for x in(-.82,0,.82):
        tube([(x,0,.46),(x,0,.30)],.016,brass,smooth=False); lathe([(0,.31),(.05,.30),(.07,.24),(.17,.19),(.27,.08),(.30,-.01),(.285,-.01),(.25,.07),(.15,.16),(0,.18)],sh,48,(x,0,0)); torus(.293,.012,brass,(x,0,-.01),n=48,k=8); sph(.07,glow('bulb',(1,.72,.40),12) if 'bulb' not in bpy.data.materials else bpy.data.materials['bulb'],(x,0,.05),n=18); plight((x,0,-.06),(1,.72,.42),17,.10)
grp(lamp,(-.05,-.45,Z+2.16),(0,0,YAW))
# gallows for the lamp from the corner
iron=mat('iron',(.02,.02,.03),.75); tube([(-.05,-.45,Z+3.32),(-.03,.6,Z+3.46),(0,2.0,Z+3.05),(0,2.42,Z+1.7)],.040,iron); sph(.07,brass,(0,2.42,Z+2.06),n=18)
# stool + tea, chalk
x,y=-1.78,.22; lathe([(0,0),(.20,0),(.18,.04),(.05,.08),(.05,.44),(.24,.50),(.25,.54),(0,.54)],rose,36,(x,y,Z)); tea((x,y,Z+.545),.92,rot=30); steam((x,y,Z+1.0),.35,.9)
x,y=1.90,.50; lathe([(0,0),(.20,0),(.18,.04),(.05,.08),(.05,.50),(.20,.55),(0,.55)],brass,36,(x,y,Z)); sph(.25,mat('stool',lin('#c82a68'),.6,sheen=.5,coat=.2),(x,y,Z+.58),(1,1,.32),30)
out=lambda x,y:abs(x)+abs(y+.14)>2.78
grass(h,rim,n=17000,H=.12,seed=4,cols=('#1d4234','#3f7a4e','#a8b85a'),mask=lambda x,y:1 if out(x,y) else 0)
scatter(['fern_02','shrub_sorrel_01'],h,rim,12,(.2,.36),seed=3,mask=out,qr=(.6,.96)); scatter(['rock_moss_set_01'],h,rim,8,(.14,.32),seed=5,mask=out,qr=(.7,.95))
flowers(h,rim,130,['#ffd27a','#fff0d8','#7ff0c0'],5,mask=out,qr=(.75,.97),clumps=11)
for x,y in((-.62,-2.15),(.62,-2.15)): put('Lantern_01',(x,y,h(x,y)),rng.uniform(0,90),size=.38); sph(.04,warm,(x,y,h(x,y)+.17),n=12); plight((x,y-.1,h(x,y)+.22),(1,.55,.22),4,.05)
plight((0,-2.6,1.7),(1,.8,.6),22,.4)
sparkles(24,((-1.6,1.6),(-1.6,1.0),(.9,2.6)),[go],(.007,.016),3)
finish('pool',q,dict(span=7.2,tx=-1.2,ty=-.3,tz=1.28,elev=20),tz=.52,span=8.0,fill=.8,cy=.7,pk=.6,go=.35,world=.30,wcol='#5a8a8a',elev=29)
