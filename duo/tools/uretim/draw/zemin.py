import sys; sys.path.insert(0,'/tmp/duo-uretim/draw')
from ortak import *
S=int(sys.argv[-2]); K=float(sys.argv[-1])
sc=temiz(int(860*K),int(1864*K),S); R=random.Random(5)
sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.10,.12,.34,1); sc.world.node_tree.nodes['Background'].inputs[1].default_value=.55
W,H=8.6,18.64
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=H; co=bpy.data.objects.new('c',cam); co.location=(0,0,20); bpy.context.collection.objects.link(co); sc.camera=co
P=lambda c,b=.3: kagit(c,c,b,9)
def dalga(y0,am,fr,faz,yon,n=160,ek=0):
    p=[]
    for i in range(n+1):
        x=-W/2-1+i/n*(W+2); p.append((x,y0+am*math.sin(x*fr+faz)+am*.45*math.sin(x*fr*2.3+faz*1.7)+ek*(x/W)**2*4))
    e=yon*(H/2+2); return p+[(W/2+1,e),(-W/2-1,e)]
kes([[(-9,-13),(9,-13),(9,13),(-9,13)]],0,P('#1a2358'))
# gok katmanlari (yukari)
for i,(y,c,am,fr,f) in enumerate([(5.0,'#222c6c',.35,.9,.4),(6.25,'#2f3380',.4,1.1,2.1),(7.55,'#433a93',.36,1.3,4.0),(8.75,'#5b46a6',.28,1.5,1.0)]):
    kes([dalga(y,am,fr,f,1,ek=-.55)],.32+i*.34,P(c))
# tepeler (asagi)
for i,(y,c,am,fr,f) in enumerate([(-4.9,'#232a68',.4,.8,1.2),(-6.0,'#33307c',.45,1.0,3.3),(-7.2,'#52378c',.42,1.25,.6),(-8.35,'#7a3f96',.32,1.5,2.6)]):
    kes([dalga(y,am,fr,f,-1,ek=.5)],.32+i*.34,P(c))
def bulut(x,y,z,s,c):
    prof=[(-1.5,0,.42),(-.8,.32,.62),(.05,.5,.78),(.85,.25,.6),(1.5,0,.4)]; pts=[]
    for a in range(0,181,3):
        t=math.radians(180-a); best=0
        for cx,cy,r in prof:
            dx,dy=math.cos(t),math.sin(t); b=dx*cx+dy*cy; d=b*b-(cx*cx+cy*cy-r*r)
            if d>=0: best=max(best,b+math.sqrt(d))
        pts.append((x+s*dx*best,y+s*max(dy*best,-.1)))
    pts+= [(x+s*(1.9-.02*k*k*.0),y-s*.05) for k in range(1)] ; pts+=[(x+s*(1.7-3.4*k/12),y-s*(.16+.05*math.sin(k*1.4))) for k in range(13)]
    return kes([pts],z,P(c),.04)
bulut(-3.6,6.9,1.35,.95,'#cfd8ff'); bulut(-3.0,6.35,1.75,.62,'#f3ecff'); bulut(3.9,5.35,1.1,.72,'#c9b8f5'); bulut(3.5,-5.75,1.6,.8,'#d9b7ee'); bulut(-3.95,-6.6,1.9,.75,'#b9c6ff')
def yildiz(x,y,z,r,c,n=5,ic=.5,rot=0):
    p=[]
    for i in range(n*2):
        a=math.pi/2+rot+i*math.pi/n; q=r*(ic if i%2 else 1); p.append((x+q*math.cos(a),y+q*math.sin(a)))
    o=kes([p],z,P(c,.2),.05,.03); o.rotation_euler.x=0; return o
for x,y,z,r in [(-2.2,8.55,2.0,.26),(1.2,8.75,2.1,.2),(-.6,7.2,1.6,.16),(3.0,7.6,1.9,.23),(.9,6.0,1.2,.15),(-3.7,4.5,.7,.17),(3.9,3.2,.5,.13),(-3.95,1.2,.4,.12),(3.95,-1.8,.4,.14),(-3.9,-3.6,.5,.16),(2.0,-7.3,2.0,.17),(-1.4,-8.2,2.2,.2),(.4,-6.9,1.6,.13)]: yildiz(x,y,z,r,'#ffcf6e',rot=R.uniform(-.4,.4))
# ay
ay=[(2.1+.82*math.cos(a/40*2*math.pi),7.9+.82*math.sin(a/40*2*math.pi)) for a in range(40)]
q=[]; 
for a in range(41): t=math.radians(50+a*260/40); q.append((-.2+.8*math.cos(t),8.0+.8*math.sin(t)))
for a in range(41): t=math.radians(-62-a*(236)/40+ -0); q.append((-.2+.32+.62*math.cos(math.radians(292-a*224/40-0)),8.0+.62*math.sin(math.radians(292-a*224/40))))
kes([q],1.75,P('#ffe2a0',.2),.05,.03)
# kagit kalpler
def kalp(x,y,z,s,c,rot=0):
    p=[]
    for i in range(60):
        t=i/60*2*math.pi; hx=.062*16*math.sin(t)**3; hy=.062*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t)); p.append((x+s*(hx*math.cos(rot)-hy*math.sin(rot)),y+s*(hx*math.sin(rot)+hy*math.cos(rot))))
    kes([p],z,P(c,.2),.05,.03 if len(p)<20 else .008)
kalp(-3.75,-7.95,2.2,.36,'#ff7fb6',.25); kalp(3.75,-8.45,2.3,.3,'#6fdcf5',-.25); kalp(3.9,8.7,2.3,.26,'#ff9ccb',-.3)
alan((-6,9,7),(0,1,0),3.2,1500,(.42,.86,1)); alan((7,2,6.5),(0,-1,0),3.2,1050,(1,.45,.74)); alan((-1,-13,8),(0,-5,0),4,620,(1,.62,.5)); alan((0,2,13),(0,0,0),5,420,(1,.95,.85))
sc.render.filepath='/tmp/duo-uretim/draw/out/zemin%s.png'%('' if K==1 else '_t'); bpy.ops.render.render(write_still=True)
