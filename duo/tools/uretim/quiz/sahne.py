# sahne.py kat q : kat = bg | pa | pb ;  q = l|h
import sys; sys.dont_write_bytecode=True
KAT,Q=sys.argv[1],sys.argv[2]; sys.path.insert(0,'/tmp/duo-uretim/artB/src')
from kitb import *
sc=reset(); rng=random.Random(5)
cy,pk,go=glow('cy',CY,2.6),glow('pk',PK,2.6),glow('go',GO,3.0); vi=glow('vi',(.45,.22,1.0),2.2); vid=glow('vid',(.36,.20,.95),.9); warm=glow('warm',(1,.64,.28),5.0); wht=glow('wht',(1,.97,.92),1.5)
gold=mat('gold',(1.0,.60,.18),.16,metal=1,coat=.5); lac=mat('lac',(.030,.018,.095),.12,coat=1,coatr=.04,metal=.3); lac2=mat('lac2',(.11,.045,.30),.18,coat=1,coatr=.05,metal=.2); sil=mat('sil',(.55,.52,.80),.2,metal=1)
Y0=-.05; Z=.362; BG=KAT=='bg'
if BG:
    fl=mat('floor',(.022,.018,.075),.16,coat=1,coatr=.06,metal=.35); box(60,60,.1,fl,(0,0,-.10),bv=0)
    def hexa(r,z0,z1,m,bv=.04): return poly([(x,y+Y0) for x,y in ngon(6,r,0)],z0,z1,m,bv)
    hexa(3.05,-.02,.16,lac2,.05); hexa(2.62,.15,.36,lac,.05)
    SP=[(0,pk),(1,go),(2,cy),(3,cy),(4,go),(5,pk)]
    def hexring(r,z,rad,parts):
        P=[(x,y+Y0,z) for x,y in ngon(6,r,0)]
        for i,mm in parts: tube([Vector(P[i]),Vector(P[(i+1)%6])],rad,mm,smooth=False)
    hexring(3.06,.10,.026,SP); hexring(2.62,.345,.020,SP); hexring(1.62,Z+.004,.012,[(i,vi) for i in range(6)])
    for a in range(6): t=math.pi/3*a; tube([(1.62*math.cos(t),1.62*math.sin(t)+Y0,Z+.003),(2.56*math.cos(t),2.56*math.sin(t)+Y0,Z+.003)],.008,vi,smooth=False)
    for i in range(6):
        A,B=[Vector((x,y+Y0,.26)) for x,y in (ngon(6,2.66,0)[i],ngon(6,2.66,0)[(i+1)%6])]
        for k in range(10): sph(.028,warm,A.lerp(B,(k+.7)/10.4),n=10)
    # zeminde seyirciye doğru açılan çizgiler
    for r,c in((3.9,vid),(5.1,vid)): hexring(r,.006,.013,[(i,c) for i in range(6)])
    for s,m in((-1,cy),(1,pk)):
        P=ngon(6,3.12,0); a=P[4 if s<0 else 5]; tube([(a[0],a[1]+Y0,.006),(a[0]*2.9,a[1]*2.9+Y0,.006)],.016,m,smooth=False)
        P=ngon(6,3.12,0); a=P[3 if s<0 else 0]; tube([(a[0],a[1]+Y0,.006),(a[0]*2.6,a[1]+Y0,.006)],.012,m,smooth=False)
    # halka ekran
    SC=Vector((0,1.42,2.22))
    scr=M('scr'); tc=scr.new('TexCoord'); ln=scr.new('VectorMath',operation='LENGTH'); scr.link(tc.outputs['Object'],ln.inputs[0]); mr=scr.new('MapRange'); mr.inputs[2].default_value=1.75; scr.link(ln.outputs['Value'],mr.inputs[0]); cr=scr.new('ValToRGB'); E_=cr.color_ramp.elements; E_[0].color=(.30,.10,.80,1); E_[1].color=(.02,.012,.10,1); x=E_.new(.45); x.color=(.10,.035,.40,1); scr.link(mr.outputs[0],cr.inputs[0]); scr.set(col=(.02,.015,.06),rough=.15,coat=1,emit=cr.outputs[0],es=.55)
    cyl(1.72,.12,scr.m,(0,SC.y+.12,SC.z),(90,0,0),n=110,bv=.03); torus(1.76,.065,lac2,(0,SC.y+.05,SC.z),(90,0,0),n=120)
    for s,m in((-1,cy),(1,pk)): tube([(s*1.76*math.sin(a),SC.y-.03,SC.z+1.76*math.cos(a)) for a in np.linspace(.03,2.45,60)],.026,m); tube([(s*1.92*math.sin(a),SC.y+.05,SC.z+1.92*math.cos(a)) for a in np.linspace(.10,2.3,60)],.010,m)
    for i in range(26): a=2*math.pi*(i+.5)/26; sph(.036,warm,(1.62*math.sin(a),SC.y-.02,SC.z+1.62*math.cos(a)),n=12) if SC.z+1.62*math.cos(a)>.85 else None
    for s in(-1,1): box(.20,.26,1.25,lac2,(s*1.32,SC.y+.12,Z-.05),(0,s*14,0),bv=.04)
    # kristalin kaidesi
    QY=.35
    lathe([(0,0),(.62,0),(.62,.06),(.50,.12),(.34,.17),(.30,.28),(.40,.36),(.43,.42),(0,.42)],lac2,60,(0,QY,Z)); torus(.62,.016,go,(0,QY,Z+.05),n=70); torus(.42,.016,vi,(0,QY,Z+.41),n=60)
    beam((0,QY,Z+.42),(0,QY,Z+1.9),.34,.70,(.55,.30,1.0),1.1,.40); plight((0,QY-.6,Z+1.4),(.5,.25,1),30,.3)
    # yanlarda ışık perdesi: kavisli dikey çubuklar
    for s,c,nm in((-1,CY,'c'),(1,PK,'p')):
        for k in range(11):
            t=k/10; x=s*(2.35+t*4.3); y=3.2-t*2.4; H=4.6+.7*math.sin(k*1.7); g_=glow('sl%s%d'%(nm,k),tuple(c[i]*(1-t*.55)+(.30,.12,.8)[i]*t*.55 for i in range(3)),.80-.50*t)
            box(.10,.06,H,lac2,(x,y+.06,-.05),bv=.02); box(.035,.02,H*.94,g_,(x,y,.10),bv=0)
    # arka duvar: yumuşak ışıklı lacivert
    w=M('wall'); tc=w.new('TexCoord'); sx=w.new('SeparateXYZ'); w.link(tc.outputs['Object'],sx.inputs[0]); mr=w.new('MapRange'); mr.inputs[1].default_value=-.5; mr.inputs[2].default_value=9; w.link(sx.outputs[2],mr.inputs[0]); cr=w.new('ValToRGB'); E_=cr.color_ramp.elements; E_[0].color=(.20,.075,.42,1); E_[1].color=(.006,.007,.035,1); x=E_.new(.38); x.color=(.045,.026,.17,1); w.link(mr.outputs[0],cr.inputs[0]); w.set(col=(.01,.01,.03),rough=.9,emit=cr.outputs[0],es=.8)
    box(40,.1,16,w.m,(0,5.2,-.1),bv=0)
    # tavan kirişi + spotlar
    for y,z in((1.9,4.92),(1.55,5.16)): tube([(-6,y,z),(6,y,z)],.035,sil,smooth=False)
    for i in range(-14,15): tube([(i*.42,1.9,4.92),(i*.42+.21,1.55,5.16),(i*.42+.42,1.9,4.92)],.014,sil,smooth=False)
    for x,tx,c,a in((-2.3,-1.7,CY,.40),(-3.5,-2.4,CY,.30),(-.95,-.5,(.5,.3,1),.28),(.95,.5,(.5,.3,1),.28),(2.3,1.7,PK,.40),(3.5,2.4,PK,.30)): spot((x,1.4,4.75),(tx,-.9,Z),c,.13,4.7,a=a,wide=.62)
    # yıldız tozu
    sparkles(70,((-3.2,3.2),(-.9,1.0),(.9,4.6)),[cy,pk,go],(.006,.018),3)
def podium(s,m,c,nm):
    pc=paint('pd'+nm,c,.14,.10)
    with grp((s*1.44,-.98,Z),(0,0,s*16),.93):
        poly([(-.40,-.24),(.40,-.24),(.46,.10),(.34,.28),(-.34,.28),(-.46,.10)],0,.10,lac2,.03); poly([(-.33,-.17),(.33,-.17),(.38,.09),(.28,.22),(-.28,.22),(-.38,.09)],.09,.86,lac,.03)
        poly([(-.46,-.29),(.46,-.29),(.52,.12),(.36,.28),(-.36,.28),(-.52,.12)],.84,.97,pc,.035)
        box(.64,.03,.46,glow('pf'+nm,c,1.0),(0,-.175,.31),bv=.03); box(.59,.03,.41,lac,(0,-.186,.335),bv=.02)
        for k in(-1,1): tube([(k*.345,-.185,.10),(k*.345,-.185,.84)],.013,m,smooth=False)
        tube([(-.24,-.19,.20),(.24,-.19,.20)],.010,m,smooth=False)
        tube([(-.46,-.295,.905),(.46,-.295,.905)],.014,wht,smooth=False)
        lathe([(0,0),(.20,0),(.20,.04),(.16,.06),(0,.06)],sil,40,(.24*-s,-.02,.97)); lathe([(0,.15),(.07,.14),(.12,.10),(.135,.05),(.135,0),(0,0)],paint('bz'+nm,c,.10,.95),40,(.24*-s,-.02,1.02)); torus(.165,.012,m,(.24*-s,-.02,1.03),n=40,k=8)
    plight((s*1.44,-1.75,Z+1.45),c,2.6,.2)
if KAT in('bg','pa'): podium(-1,cy,CY,'c')
if KAT in('bg','pb'): podium(1,pk,PK,'p')
rig(tz=.70,span=8.1,fill=.6,cy=.40,pk=.42,go=.3,top=.6,world=.30,wcol='#4a3aa0')
for o in bpy.data.objects:
    if o.type=='LIGHT': o.visible_camera=False; o.visible_glossy=o.name.startswith(('cyan','pink'))
r=bpy.context.scene.render; W,H,sp={'l':(300,475,14),'m':(480,760,28),'h':(960,1520,40)}[Q]; r.resolution_x,r.resolution_y=W,H; r.resolution_percentage=100; bpy.context.scene.cycles.samples=sp
# kamera: ileri bakar, eğim yok; dikey kaydırma ile kadraj. three.js tarafı aynı sayıları kullanır (stage3d.js CAM)
CAMY,CAMZ,VH,CX=-14.0,3.25,10.4,.200   # VH: halka derinliğinde kadraj yüksekliği; CX: halka merkezinin üstten oranı
d=1.42-CAMY; c=bpy.context.scene.camera; c.location=(0,CAMY,CAMZ); c.rotation_euler=(math.radians(90),0,0); c.data.sensor_fit='VERTICAL'; c.data.sensor_height=36; c.data.lens=36*d/VH
hz=CX-(CAMZ-2.22)/VH; c.data.shift_y=-(.5-hz)   # ufuk çizgisi üstten hz oranında
r.film_transparent=not BG; r.filepath=f'/tmp/duo-uretim/quiz/out/{KAT}_{Q}.exr'; import time; t=time.time(); bpy.ops.render.render(write_still=True); tonpy(r.filepath); print('OK',KAT,Q,round(time.time()-t),'s hz',hz,'shift',c.data.shift_y,flush=True)
