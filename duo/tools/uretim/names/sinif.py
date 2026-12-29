import sys; sys.path.insert(0,'/tmp/duo-uretim/names/art'); from ortak import *
q=float(sys.argv[1]); random.seed(4)
s=sifirla(int(860*q),int(1864*q),int(90*q) if q>=1 else 24); s.world.node_tree.nodes['Background'].inputs[1].default_value=.35
# birim: tahta düzlemi y=0; masa öne doğru
ah=doku(mat('ah','#8a5a34'),'dark_wood',(.35,.35,.35),math.pi/2,.5,'#ffd2a8',.55); ah2=doku(mat('ah2','#8a5a34'),'dark_wood',(.3,.3,.3),0,.6,'#ffc79a',.5)
duv=mat('duv','#26345f',.85); al=mat('al','#ffc65c',.22,1)
# duvar
kutu(16,.2,16,(0,.35,3),duv,0)
# kara tahta: tebeşir tozlu
th=mat('th','#1d4a4a',.75); N=th.node_tree.nodes; L=th.node_tree.links; b=N['Principled BSDF']; tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.35,1,1.3); mp.inputs['Rotation'].default_value=(0,.5,0); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=2.4; no.inputs['Detail'].default_value=9; no.inputs['Roughness'].default_value=.62; cr=N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.3; cr.color_ramp.elements[0].color=hexc('#143e44'); cr.color_ramp.elements[1].position=.85; cr.color_ramp.elements[1].color=hexc('#2b6463'); L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],no.inputs[0]); L.new(no.outputs[0],cr.inputs[0]); L.new(cr.outputs[0],b.inputs['Base Color'])
kutu(4.0,.08,6.6,(0,.18,5.2),th,.02)
for x in (-1.98,1.98): kutu(.2,.24,7.0,(x,.12,5.2),ah,.05)
for z in (1.8,8.6): kutu(4.16,.26,.24,(0,.1,z),ah2,.05)
kutu(4.1,.5,.1,(0,-.12,1.68),ah2,.04)
te=[mat('t%d'%i,c,.9) for i,c in enumerate(['#ffffff','#ffd98a','#ff9cc8','#8fe3ff'])]
for i,x in enumerate((-1.6,-1.25,1.2,1.6)): sil(.05,.34,(x,-.22,1.79),te[i],rot=(0,math.pi/2,random.uniform(-.3,.3)),v=20,bev=.01)
kutu(.62,.24,.2,(-.6,-.14,1.83),mat('sil','#d9486f',.9),.05)
# ampul dizisi (üst)
amp=mat('amp','#fff1c4',.3,em=9,emc='#ffb84f'); tel=mat('tel','#141b3d',.6)
import math as M
c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=.018; sp=c.splines.new('POLY'); K=[]
for i in range(41):
    u=i/40*2-1; seg=(u+1)*1.5; f=(seg%1); K.append((u*3.4,-.25,6.62-.5*M.sin(M.pi*f)))
sp.points.add(40)
for i,p in enumerate(K): sp.points[i].co=(*p,1)
o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); c.materials.append(tel)
for i in range(2,40,4): x,y,z=K[i]; sil(.045,.1,(x,y,z-.06),tel,v=16,bev=0); top(.085,(x,y,z-.17),amp,(1,1,1.2))
# masa
kutu(12,3.4,.36,(0,-1.75,.0),ah,.06); kutu(11.6,.1,4,(0,-3.2,-2.15),ah2,.03); [kutu(1.95,.1,1.25,(x,-3.28,-1.0),ah,.05) for x in (-1.03,1.03)]; [top(.09,(x,-3.42,-1.0),al) for x in (-1.72,1.72)]; kutu(12,.14,.08,(0,-3.42,-.05),al,.03)
Z=.18
# küre (sol)
mavi=mat('deniz','#2f7fd0',.25,coat=.8); N=mavi.node_tree.nodes; L=mavi.node_tree.links; no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=1.9; no.inputs['Detail'].default_value=4; cr=N.new('ShaderNodeValToRGB'); cr.color_ramp.interpolation='CONSTANT'; cr.color_ramp.elements[0].color=hexc('#2b83d6'); cr.color_ramp.elements[1].position=.53; cr.color_ramp.elements[1].color=hexc('#5fc48a'); tc=N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'],no.inputs[0]); L.new(no.outputs[0],cr.inputs[0]); L.new(cr.outputs[0],N['Principled BSDF'].inputs['Base Color'])
gx,gy=-1.62,-.9; top(.55,(gx,gy,Z+1.02),mavi); torna([(0,0),(.42,0),(.44,.05),(.2,.12),(.07,.22),(.06,.42)],(gx,gy,Z),al)
bpy.ops.mesh.primitive_torus_add(major_radius=.64,minor_radius=.035,location=(gx,gy,Z+1.02),rotation=(M.pi/2,0,0),major_segments=64); koy(bpy.context.object,al)
# kitaplar (sağ)
bx,by=1.62,-.9; z=Z
for w,h,cr_,r in ((1.35,.24,'#d9486f',.05),(1.2,.2,'#2f9fe0',-.12),(1.05,.26,'#e9a43a',.1)):
    kutu(w,.92,h,(bx,by,z+h/2),mat('kp',cr_,.45,coat=.3),.035,rot=(0,0,r)); kutu(w-.06,.9,h-.08,(bx+.03,by-.04,z+h/2),mat('sy','#fff1d6',.8),.01,rot=(0,0,r)); z+=h
# elma
el=mat('el','#e8324a',.22,coat=.8); pr=[(0,.06),(.1,.02),(.2,.03),(.29,.14),(.33,.3),(.31,.46),(.22,.57),(.1,.575),(.03,.52),(0,.49)]; torna(pr,(bx-.05,by-.02,z),el); sil(.018,.2,(bx-.04,by-.02,z+.6),mat('sap','#5a3a20',.7),rot=(.1,.2,0),v=10,bev=0); top(.13,(bx+.08,by-.02,z+.66),mat('yp','#6cc46a',.5),(1.2,.5,.2)).rotation_euler=(0,-.5,.2)
# öne düşmüş kalemler
kalem((-1.5,-2.8,Z+.1),(M.pi/2,0,1.15),'#4cc7ee',1.5,.09); kalem((1.55,-2.85,Z+.1),(M.pi/2,0,-1.0),'#ff6fae',1.5,.09)
isik('AREA',(0,-5,8.5),520,'#ffdca6',2.4,(0,0,3)); isik('AREA',(-6,-4,4),520,'#58cdf2',2.5,(-1,0,2)); isik('AREA',(6,-4,4),520,'#ff7fbc',2.5,(1,0,2)); isik('AREA',(0,-8,1.0),150,'#ffcf98',3,(0,-1,.5)); isik('POINT',(0,-1.0,3.2),70,'#ffd49a',.4)
cam((0,-15.6,2.9),(0,0,2.35),62)
ciz('sinif.png')
