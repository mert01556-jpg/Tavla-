from kit2 import *
q=sys.argv[1]; sc=reset(); rng=random.Random(9)
rock=tex('rock_face_03',.42,sat=.5,val=1.0,tint=(.92,.82,.95),bump=1); gr=tex('forrest_ground_01',.5,tint=(.4,.45,.4))
h,rim=island(3.0,2.7,seed=41,top=gr,rock=rock,flat=.03,irregular=.08)
wood=tex('dark_wood',.9,val=1.5,sat=1.0,bump=.4,tint=(1,.82,.7)); wood2=tex('rosewood_veneer1',1.1,val=1.25,bump=.2); floor=tex('wooden_floor_02',.55,val=.95,sat=1.0,bump=.4,tint=(1,.8,.65)); plas=tex('decrepit_wallpaper' if os.path.exists(PH+'/t/decrepit_wallpaper') else 'white_plaster_02',.6,val=.55,tint=(.42,.62,.58),bump=.3); brick=tex('stone_block_wall',.8,val=.85,sat=.4,bump=.7)
brass=mat('brass',(.86,.55,.20),.24,metal=1); steel=mat('steel',(.20,.22,.27),.35,metal=.9); warm=glow('warm',(1,.62,.25),6); go=glow('go',GO,5); cy=glow('cy',CY,4); pk=glow('pk',PK,4)
root=bpy.data.objects.new('room',None); link(root); b4=set(bpy.data.objects)
# room in local coords: corner at (0,0), walls along +x and -y ... x in 0..L, y in -L..0, z up
L=3.9; HH=2.55; th=.16
box(L+.12,L+.12,.20,brick,(L/2,-L/2,-.10),bv=.03); box(L,L,.05,floor,(L/2,-L/2,.10),bv=.01); FZ=.15
for i in range(4): box(L+.2,.10,.12,wood,(L/2,-L-.06,.02),bv=.02) if i==0 else None
box(.10,L+.2,.12,wood,(L+.06,-L/2,.02),bv=.02)
def wall(sw):   # sw=0: back wall along x (y=0); sw=1: wall along y (x=0)
    M_=(lambda x,y,z:(x,y,z)) if not sw else (lambda x,y,z:(-y,-x,z)); r=0 if not sw else -90
    return M_,r
# wall A with stepped, broken cut-away top
def bricks_edge(sw):
    n=13
    for i in range(n):
        w=L/n; hh=HH-(0 if i<8 else (i-7)*.24+rng.uniform(-.05,.05)); x=(i+.5)*w; hole=False
        if sw==0 and 4<=i<=7: # arched window bay
            seg=[(0,.85),(2.12,hh)]; 
        else: seg=[(0,hh)]
        for a,b in seg:
            if b-a<.05: continue
            o=box(w*1.002,th,b-a,plas,(x,th/2,a+FZ) if not sw else (-th/2,-x,a+FZ),(0,0,0 if not sw else 90),bv=0); o2=box(w*1.002,.10,b-a+.02,brick,(x,th+.05,a+FZ) if not sw else (-th-.05,-x,a+FZ),(0,0,0 if not sw else 90),bv=0)
        box(w*1.0,th+.17,.07,plas,(x,th/2+.03,hh+FZ) if not sw else (-th/2-.03,-x,hh+FZ),(0,0,0 if not sw else 90),bv=.015)
        # wainscot
        if i<12: box(w*.90,.05,.62,wood,(x,-.02,FZ) if not sw else (.02,-x,FZ),(0,0,0 if not sw else 90),bv=.018); 
    a=(L/2*.96,-.04,FZ+.62) if not sw else (.04,-L/2*.96,FZ+.62); box(L*.92,.09,.06,wood,a,(0,0,0 if not sw else 90),bv=.015)
bricks_edge(0); bricks_edge(1)
# window with moonlight
wx,wz,ww,wh=1.80,FZ+.85,1.2,1.27; sky=M('sky'); sky.n.remove(sky.b); tc=sky.new('TexCoord'); sp=sky.new('SeparateXYZ'); sky.link(tc.outputs['Generated'],sp.inputs[0]); cr=sky.new('ValToRGB'); cr.color_ramp.elements[0].color=(.20,.62,1,1); cr.color_ramp.elements[1].color=(.05,.14,.5,1); sky.link(sp.outputs[2],cr.inputs[0]); e=sky.new('Emission'); e.inputs[1].default_value=1.5; sky.link(cr.outputs[0],e.inputs[0]); sky.link(e.outputs[0],sky.out.inputs[0])
mesh('sky',[(wx-ww/2,.12,wz),(wx+ww/2,.12,wz),(wx+ww/2,.12,wz+wh),(wx-ww/2,.12,wz+wh)],[(0,1,2,3)],sky.m); sph(.13,glow('moon',(1,.93,.75),3.2),(wx+.24,.10,wz+.92),(1,.3,1))
for x in(-.5,-.167,.167,.5): box(.045 if abs(x)<.4 else .09,.10,wh,wood,(wx+x*ww,.03,wz),bv=.01)
for z in(0,.33,.66,1.0): box(ww+.08,.09,.045 if 0<z<1 else .09,wood,(wx,.03,wz+z*(wh-.05)),bv=.01)
box(ww+.24,.26,.06,wood,(wx,-.08,wz-.06),bv=.015)
cur=mat('curtain',(.36,.03,.07),.75,sheen=.6)
for s in(-1,1):
    pts=[(wx+s*(ww/2+.05+.26*t/9),-.10-.035*math.sin(t*2.4)) for t in range(10)]; v=[(x+s*.10*(z<.5)*0,y,wz-.35+z*(wh+.42)) for z in(0,.25,.5,.75,1) for x,y in pts]; mesh('cur',v,[(k*10+i,k*10+i+1,k*10+i+11,k*10+i+10) for k in range(4) for i in range(9)],cur)
tube([(wx-ww/2-.4,-.12,wz+wh+.09),(wx+ww/2+.4,-.12,wz+wh+.09)],.025,brass,smooth=False)
# bookshelves
cols=['#7a2430','#1f4e63','#2c5a3c','#8a5a22','#4a2f66','#b08a4a','#34406e','#6a3a22','#8a8f98']; bm_=[mat('bk%d'%i,lin(c),.45,coat=.2) for i,c in enumerate(cols)]
def shelf(x0,w,hh,sw,dp=.34,rows=5):
    b=set(bpy.data.objects); g=bpy.data.objects.new('sh',None); link(g)
    box(w,.03,hh,wood,(0,-.015,0),bv=.005)
    for s in(-1,1): box(.06,dp,hh,wood,(s*(w/2-.03),-dp/2,0),bv=.012)
    box(w+.10,dp+.06,.08,wood,(0,-dp/2,hh),bv=.02); box(w+.06,dp+.04,.12,wood,(0,-dp/2,0),bv=.02)
    for r in range(rows):
        z=.12+(hh-.14)*r/rows; box(w-.08,dp-.02,.03,wood,(0,-dp/2,z),bv=.005); x=-w/2+.07; top=(hh-.14)/rows
        while x<w/2-.09:
            t=rng.uniform(.030,.062); bh=top*rng.uniform(.62,.88)
            if rng.random()<.07: x+=rng.uniform(.05,.12); continue
            lean=rng.choice([0,0,0,0,rng.uniform(-7,7)]); m=rng.choice(bm_); box(t*.94,dp*.62,bh,m,(x+t/2,-dp*.52,z+.03),(0,lean,0),bv=.006,seg=2)
            for zz in(.22,.78): box(t*.98,.006,.010,brass,(x+t/2,-dp*.52-dp*.312,z+.03+bh*zz),(0,lean,0),bv=0)
            x+=t
    for o in set(bpy.data.objects)-b-{g}: o.parent=g
    g.location=(x0,-.04,FZ) if not sw else (.04,-x0,FZ); g.rotation_euler=(0,0,0 if not sw else math.radians(90)); return g
shelf(.62,1.02,2.10,0); shelf(2.95,.95,1.45,0,rows=4); shelf(.92,1.05,2.10,1); shelf(2.02,1.05,2.10,1); shelf(3.05,.85,1.10,1,rows=3)
# ladder on the left shelf
for s in(-.17,.17): tube([(.98,-1.95+s,FZ),(.42,-1.95+s,FZ+2.05)],.026,wood2,smooth=False)
for i in range(7): t=(i+.7)/7.4; tube([(.98-.56*t,-2.12,FZ+2.05*t),(.98-.56*t,-1.78,FZ+2.05*t)],.018,wood2,smooth=False)
# carpet
cpt=M('carpet'); tc=cpt.new('TexCoord'); ck=cpt.new('TexVoronoi'); ck.inputs['Scale'].default_value=7; ck.inputs['Randomness'].default_value=.0; cpt.link(tc.outputs['Object'],ck.inputs[0]); cr=cpt.new('ValToRGB'); cr.color_ramp.elements[0].color=(.55,.30,.10,1); cr.color_ramp.elements[1].color=(.26,.015,.045,1); cr.color_ramp.elements[0].position=.16; cr.color_ramp.elements[1].position=.24; cpt.link(ck.outputs[0],cr.inputs[0]); cpt.set(col=cr.outputs[0],rough=.9,sheen=.5)
CX,CY_=2.05,-2.05
box(2.35,1.85,.022,mat('cb',(.42,.24,.08),.9),(CX,CY_,FZ+.045),(0,0,0),bv=.01); box(2.15,1.65,.012,cpt.m,(CX,CY_,FZ+.06),bv=.004); FF=FZ+.07
# desk (carved)
dx,dy=1.95,-1.75; box(1.55,.80,.07,wood2,(dx,dy,FF+.70),bv=.025); box(1.45,.70,.10,wood,(dx,dy,FF+.60),bv=.02)
for sx in(-1,1): 
    box(.42,.66,.60,wood,(dx+sx*.50,dy,FF),bv=.02)
    for k in range(3): box(.34,.02,.155,wood2,(dx+sx*.50,dy-.335,FF+.05+k*.185),bv=.01); sph(.018,brass,(dx+sx*.50,dy-.36,FF+.13+k*.185),n=12)
box(.95,.42,.008,mat('leather',(.05,.16,.10),.5),(dx,dy-.10,FF+.772),bv=.003); DZ=FF+.77
# globe
gm=M('globe'); tc=gm.new('TexCoord'); ns=gm.new('TexNoise'); ns.inputs['Scale'].default_value=2.4; ns.inputs['Detail'].default_value=8; gm.link(tc.outputs['Object'],ns.inputs[0]); cr=gm.new('ValToRGB'); cr.color_ramp.interpolation='EASE'; cr.color_ramp.elements[0].position=.50; cr.color_ramp.elements[1].position=.53; cr.color_ramp.elements[0].color=(.03,.24,.34,1); cr.color_ramp.elements[1].color=(.62,.40,.14,1); gm.link(ns.outputs[0],cr.inputs[0]); gm.set(col=cr.outputs[0],rough=.3,coat=.6)
def globe(x,y,z,s):
    lathe([(0,0),(.17,0),(.16,.03),(.05,.05),(.03,.16),(0,.16)],wood2,30,(x,y,z),sc=s); sph(.20,gm.m,(x,y,z+.40*s),s,40,(20,0,40)); torus(.235,.013,brass,(x,y,z+.40*s),(78,18,0),sc=s); torus(.235,.010,brass,(x,y,z+.40*s),(8,0,0),sc=s)
globe(3.25,-1.55,FF+.42,1.45); cyl(.20,.42,wood,(3.25,-1.55,FF),r2=.16)
# lamp: green banker's lamp on desk
lathe([(0,0),(.11,0),(.10,.025),(.025,.04),(.018,.34),(0,.34)],brass,30,(dx-.55,dy+.05,DZ)); lathe([(.17,.0),(.14,.09),(.06,.13),(0,.14)],mat('shade',(.02,.32,.16),.15,coat=1,emit=(.05,.55,.2),es=.6),36,(dx-.55,dy+.05,DZ+.27)); sph(.05,warm,(dx-.55,dy+.05,DZ+.27),n=16); plight((dx-.55,dy-.0,DZ+.22),(1,.60,.25),12,.06)
put('book_encyclopedia_set_01',(dx+.50,dy+.16,DZ),8,size=.24,whole=True,scale=(.8,.8,1)) if 0 else None
for i,(a,b) in enumerate(((0,3),(14,0),(-8,5))): box(.30,.21,.05,bm_[b],(dx+.45,dy+.10,DZ+i*.052),(0,0,a),bv=.01)
put('mantel_clock_01',(dx+.45,dy+.10,DZ+.158),0,size=.17); put('magnifying_glass_01',(dx+.05,dy-.22,DZ+.012),40,size=.30,axis=0)
# open journal with a glowing symbol
pap=mat('pap',lin('#f0dcb0'),.7)
for s in(-1,1): box(.20,.27,.02,pap,(dx-.12+s*.10,dy-.12,DZ+.012),(0,s*-6,0),bv=.006); 
torus(.05,.006,go,(dx-.02,dy-.10,DZ+.045)); 
put('ArmChair_01' if 0 else 'GreenChair_01',(dx-.05,dy-.98,FF),200,size=1.02)
# safe with dial
sx,sy=3.28,-2.75; rz=0
box(.80,.70,.86,steel,(sx,sy,FF+.05),bv=.05,seg=4); box(.64,.05,.70,mat('steel2',(.11,.13,.17),.3,metal=.9),(sx,sy-.355,FF+.13),bv=.02); 
lathe([(0,.03),(.10,.03),(.12,.015),(.125,0),(0,0)],brass,40,(sx+.05,sy-.385,FF+.56),(90,0,0)); torus(.155,.010,go,(sx+.05,sy-.39,FF+.56),(90,0,0))
for k in range(12): a=k*math.pi/6; box(.008,.006,.03,brass,(sx+.05+.138*math.sin(a),sy-.39,FF+.56+.138*math.cos(a)),(0,math.degrees(a),0),bv=0,base=False)
torus(.10,.014,brass,(sx+.05,sy-.43,FF+.30),(90,0,0)); [tube([(sx+.05,sy-.43,FF+.30),(sx+.05+.10*math.cos(a),sy-.43,FF+.30+.10*math.sin(a))],.010,brass,smooth=False) for a in(.5,2.6,4.7)]
for z in(.24,.74): cyl(.03,.14,brass,(sx-.36,sy-.36,FF+z),n=16)
for x_ in(-.33,.33): 
    for y_ in(-.28,.28): cyl(.045,.06,steel,(sx+x_,sy+y_,FF),n=14)
box(.52,.40,.045,bm_[4],(sx,sy+.05,FF+.91),(0,0,10),bv=.01); put('brass_candleholders',(sx+.02,sy+.05,FF+.955),0,size=.42,idx=1); 
for d in(-.115,.0,.115): plight((sx+d,sy+.0,FF+1.48),(1,.6,.25),1.6,.03); sph(.022,warm,(sx+d,sy+.05,FF+1.44),(1,1,1.8),10)
# grandfather clock in the corner of the left wall, chest, scrolls, lantern
put('vintage_grandfather_clock_01',(.30,-.02-.36,FZ),-45+0,size=0.01) if 0 else None
put('treasure_chest',(1.0,-3.25,FF-.01),62,size=.46); plight((1.15,-3.35,FF+.55),(1,.62,.22),3)
put('Lantern_01',(3.55,-3.55,FZ+.05),20,size=.42); plight((3.55,-3.62,FZ+.24),(1,.55,.2),4,.04); sph(.045,warm,(3.55,-3.55,FZ+.22),n=12)
for i,(x,y,r) in enumerate(((1.62,-3.30,-24),)): cyl(.04,.46,pap,(x,y,FF+.03+.02*i),(90,0,r),n=16,bv=.006)
box(.46,.34,.006,pap,(1.75,-3.05,FF+.004),(0,0,-24),bv=.002); torus(.08,.006,cy,(1.75,-3.05,FF+.014)); torus(.045,.005,pk,(1.75,-3.05,FF+.014))
fr=mat('fr',(.25,.13,.04),.35); 
# framed star chart above the low shelf
box(.62,.05,.46,brass,(3.0,-.06,FZ+1.78),bv=.02) if 0 else None
# pendant lamp over the desk
for o in set(bpy.data.objects)-b4-{root}:
    if o.parent is None: o.parent=root
root.rotation_euler=(0,0,math.radians(-45)); root.location=(0,2.62,h(0,0)+.02)
def wp(x,y,z): return root.matrix_world@Vector((x,y,z))
bpy.context.view_layer.update()
pl=wp(wx,-.6,wz+1.0); l=bpy.data.lights.new('moonl','AREA'); l.size=1.1; l.color=(.3,.65,1); l.energy=60; o=link(bpy.data.objects.new('ml',l)); o.location=pl; o.rotation_euler=(wp(2.2,-2.6,0)-pl).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
plight(wp(1.6,-1.2,2.3),(1,.66,.36),70,.35)
out=lambda x,y:abs(x)+abs(y+.12)>2.95
grass(h,rim,n=17000,H=.12,seed=4,cols=('#1d3a34','#3c6a4a','#a8a85a'),mask=lambda x,y:1 if abs(x)+abs(y+.14)>2.76 else 0)
scatter(['fern_02','shrub_sorrel_01'],h,rim,12,(.2,.36),seed=3,mask=out,qr=(.6,.96)); scatter(['rock_moss_set_01'],h,rim,8,(.14,.32),seed=5,mask=out,qr=(.7,.95))
sparkles(22,((-1.6,1.6),(-1.8,1.0),(.8,2.7)),[go],(.007,.016),3)
rig(tz=.18,fill=.8,cy=.75,pk=.55,go=.4,world=.30,wcol='#7a6ab0',elev=27); render('mystery',q)
