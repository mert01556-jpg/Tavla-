# XOX arka planı: ay ışığında göl (dikey, tam ekran). python gol.py <genişlik> <örnek>
import sys; sys.path[:0]=['/tmp/duo-uretim/artA/src','/tmp/duo-uretim/artB/src']
from kit3 import *
W_,SP=int(sys.argv[1]),int(sys.argv[2]); sc=reset(); rng=random.Random(12); HT=int(W_*2.2)
CAMZ=1.55; warm=glow('warm',(1,.70,.30),14)
# su: koyu, hafif dalgalı ayna
wm=M('su'); wm.set(col=(.003,.012,.035),rough=.05,coat=1,coatr=.03,spec=.9); tc=wm.new('TexCoord'); prev=None
for sx,sy,st in((.55,2.4,.16),(2.2,9,.05)):
    mp=wm.new('Mapping'); mp.inputs['Scale'].default_value=(sx,sy,1); wm.link(tc.outputs['Object'],mp.inputs[0]); ns=wm.new('TexNoise'); ns.inputs['Scale'].default_value=1; ns.inputs['Detail'].default_value=2; wm.link(mp.outputs[0],ns.inputs[0]); bp=wm.new('Bump'); bp.inputs['Strength'].default_value=st; bp.inputs['Distance'].default_value=.12; wm.link(ns.outputs[0],bp.inputs['Height'])
    if prev: wm.link(prev.outputs[0],bp.inputs['Normal'])
    prev=bp
wm.link(prev.outputs[0],wm.b.inputs['Normal']); poly([(-60,-12),(60,-12),(60,46),(-60,46)],wm.m,0)
# uzak kıyı: üç kat sırt + çam siluetleri, uzaklaştıkça mavi sise karışır
def sirt(y,h0,h1,c,sd,agac,ah):
    r=np.random.default_rng(sd); ph=r.uniform(0,6.28,6); f=lambda x:h0+(h1-h0)*(.5+.22*math.sin(x*.16+ph[0])+.18*math.sin(x*.37+ph[1])+.10*math.sin(x*.9+ph[2]))*(.35+.65*min(1,abs(x)/9))
    m=mat('sr%d'%sd,(0,0,0),1,emit=lin(c),es=1); P=[(-34,-.5)]+[(x,f(x)) for x in np.linspace(-34,34,200)]+[(34,-.5)]; o=extr(P,.02,m); o.rotation_euler=(math.pi/2,0,0); o.location=(0,y,0)
    V=[];F=[]
    for i in range(agac):
        x=r.uniform(-20,20); H=ah*r.uniform(.55,1.25)*(.55+.45*min(1,abs(x)/7)); z=f(x)-.15; n=7
        for k in range(n): a=z+H*k/n*.9; b=z+H*min(1,(k+1.75)/n); w=H*.20*(1-k/n)**.9+.02; j=r.uniform(-.02,.02)*H; q=len(V); V+=[(x-w,y-.03,a+j),(x+w,y-.03,a-j),(x,y-.03,b)]; F.append((q,q+1,q+2))
    me=bpy.data.meshes.new('ag'); me.from_pydata(V,[],F); me.materials.append(m); link(bpy.data.objects.new('ag',me))
sirt(44,1.2,6.2,'#33477f',3,90,1.5); sirt(33,.6,3.6,'#1d2c5e',5,130,1.7); sirt(24,.25,1.5,'#0d1738',8,120,2.0)
# gökyüzü: büyük düzlem, dikey geçiş + yıldızlar + ay halesi
sk=bpy.data.materials.new('sky'); sk.use_nodes=True; nt=sk.node_tree; nt.nodes.clear(); out=nt.nodes.new('ShaderNodeOutputMaterial'); em=nt.nodes.new('ShaderNodeEmission'); nt.links.new(em.outputs[0],out.inputs[0]); g=nt.nodes.new('ShaderNodeNewGeometry'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(g.outputs['Position'],sp.inputs[0]); mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=0; mr.inputs[2].default_value=62; nt.links.new(sp.outputs[2],mr.inputs[0]); cr=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(mr.outputs[0],cr.inputs[0]); e=cr.color_ramp.elements
for i,(p,c) in enumerate(((0,'#6a6fb4'),(.12,'#4c55a0'),(.30,'#29357c'),(.58,'#141c52'),(1,'#080d2e'))): (e[i] if i<2 else e.new(p)).color=(*lin(c),1); (e[i] if i<2 else [x for x in e if abs(x.position-p)<1e-4][0]).position=p
MX,MZ=-7.2,50; vm=nt.nodes.new('ShaderNodeVectorMath'); vm.operation='DISTANCE'; vm.inputs[1].default_value=(MX,60,MZ); nt.links.new(g.outputs['Position'],vm.inputs[0]); h2=nt.nodes.new('ShaderNodeMapRange'); h2.inputs[1].default_value=2; h2.inputs[2].default_value=17; h2.inputs[3].default_value=1; h2.inputs[4].default_value=0; nt.links.new(vm.outputs['Value'],h2.inputs[0]); pw=nt.nodes.new('ShaderNodeMath'); pw.operation='POWER'; pw.inputs[1].default_value=2.6; nt.links.new(h2.outputs[0],pw.inputs[0]); mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='ADD'; mx.inputs[0].default_value=1; nt.links.new(cr.outputs[0],mx.inputs[6]); sc_=nt.nodes.new('ShaderNodeVectorMath'); sc_.operation='SCALE'; sc_.inputs[0].default_value=(.20,.27,.52); nt.links.new(pw.outputs[0],sc_.inputs['Scale']); nt.links.new(sc_.outputs[0],mx.inputs[7]); nt.links.new(mx.outputs[2],em.inputs[0])
me=bpy.data.meshes.new('sky'); me.from_pydata([(-70,60,-1),(70,60,-1),(70,60,110),(-70,60,110)],[],[(0,1,2,3)]); me.materials.append(sk); link(bpy.data.objects.new('sky',me))
mo=M('moon'); mo.set(col=(0,0,0),rough=1,es=1.25); no=mo.new('TexNoise'); no.inputs['Scale'].default_value=.55; no.inputs['Detail'].default_value=5; r_=mo.new('ValToRGB'); r_.color_ramp.elements[0].position=.40; r_.color_ramp.elements[1].position=.62; r_.color_ramp.elements[0].color=(.50,.58,.80,1); r_.color_ramp.elements[1].color=(.94,.96,1,1); mo.link(no.outputs[0],r_.inputs[0]); mo.set(emit=r_.outputs[0]); sph(2.35,mo.m,(MX,59,MZ),(1,1,.84),48)
st=glow('st',(.85,.92,1),2.2); s2=glow('st2',(.8,.88,1),.8)
for i in range(520):
    x,z=rng.uniform(-27,27),7+rng.random()**.85*58
    if math.hypot(x-MX,z-MZ)>4: sph(rng.uniform(.022,.055)*(1.7 if i%23==0 else 1),st if i%3 else s2,(x,58.5,z),n=6)
# ön plan: sazlar, nilüferler, iskele ucu ve fener
rd=mat('reed',(.03,.13,.11),.5,coat=.3); rd2=mat('reed2',(.06,.22,.15),.45,coat=.3); ct=mat('cat',(.07,.028,.015),.8)
for s in(-1,1):
    for i in range(38):
        x=s*(1.55+rng.random()**1.5*1.9); y=rng.uniform(-4.6,-2.2); H=rng.uniform(.8,2.0)*(1.15 if abs(x)>2.2 else .75); l=(s*rng.uniform(-.30,.16),rng.uniform(-.1,.1)); P=[(x,y,-.05),(x+l[0]*.25,y+l[1]*.3,H*.5),(x+l[0],y+l[1],H)]
        if i%5==0: tube(P,.013,rd,smooth=True); t=Vector(P[2]); sph(.04,ct,t-Vector((0,0,.02)),(1,1,3.4),14); tube([t+Vector((0,0,.10)),t+Vector((0,0,.24))],.006,rd2,smooth=False)
        else: tube(P,.024,rng.choice([rd,rd2]),radii=[1,.8,.05])
pad=mat('pad',(.012,.085,.055),.3,coat=.5); pet=mat('pet',(.85,.50,.70),.4,sss=.2,emit=(1,.3,.55),es=.10); petw=mat('petw',(.80,.86,.98),.4,sss=.2,emit=(.5,.7,1),es=.10)
def lily(x,y,r,a,fl=None):
    P=[(0,0)]+[(r*math.cos(t),r*math.sin(t)) for t in np.linspace(.22,6.06,34)]; o=extr(P,.014,pad); o.location=(x,y,.006); o.rotation_euler=(0,0,a)
    if fl:
        for n,(k,t,rr) in enumerate(((9,24,.70),(8,48,.60),(6,70,.46))):
            for i in range(k): g=sph(r*.5*rr,fl,(0,0,0),(1.0,.36,.12),14); w=2*math.pi*i/k+n*.35; g.location=(x+math.cos(w)*r*.26*(1-n*.25),y+math.sin(w)*r*.26*(1-n*.25),.05+r*.16*n+.02); g.rotation_euler=(0,-math.radians(t),w)
        sph(r*.12,warm,(x,y,.09+r*.22),n=12)
for x,y,r,a,f in((-1.05,-3.3,.30,.4,pet),(-1.62,-2.7,.22,2,None),(-.52,-3.75,.20,4,None),(1.25,-2.6,.27,1.2,petw),(1.7,-3.3,.24,3.1,None),(.75,-2.1,.18,5,None),(-.9,-1.6,.17,2.2,None),(.2,-2.75,.15,.9,None),(-1.9,-1.2,.2,3,None),(1.9,-.8,.22,3,None),(-.4,-.6,.14,3,None)): lily(x,y,r,a,f)
wd=tex('dark_wood',.9,val=1.6,sat=1.0,bump=.25,tint=(1,.82,.66))
for k in range(6): box(1.10,.20,.05,wd,(1.0,-5.75+k*.215,.16),(0,0,rng.uniform(-1.5,1.5)),bv=.015)
for x in(.51,1.49):
    for y in(-5.1,-4.72): cyl(.05,.55,wd,(x,y,.06),n=14,bv=.01)
put('Lantern_01',(1.30,-4.85,.19),20,size=.52); sph(.055,warm,(1.30,-4.85,.43),n=12); plight((1.22,-5.02,.56),(1,.52,.20),9,.05); plight((1.3,-4.7,1.1),(1,.55,.25),6,.2)
l=bpy.data.lights.new('ay','SUN'); l.energy=.8; l.angle=.03; l.color=(.62,.76,1); o=bpy.data.objects.new('ay',l); link(o); o.rotation_euler=(Vector((-.35,-.9,-.75))).to_track_quat('-Z','Y').to_euler()
plight((0,-6.5,3.2),(.5,.62,1),26,1.2)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.15,.36,1); w.node_tree.nodes['Background'].inputs[1].default_value=.35
c=bpy.data.cameras.new('c'); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=18/math.tan(math.radians(20)); c.clip_end=200; o=bpy.data.objects.new('c',c); link(o); o.location=(0,-9,CAMZ); o.rotation_euler=(math.pi/2,0,0); c.shift_y=(.635-.5)*2.2; sc.camera=o
sc.render.film_transparent=False; sc.render.resolution_x=W_; sc.render.resolution_y=HT; sc.cycles.samples=SP; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGB'; sc.render.image_settings.color_depth='8'; sc.render.filepath=S+'/xox/doku/gol.png'
bpy.ops.render.render(write_still=True)
