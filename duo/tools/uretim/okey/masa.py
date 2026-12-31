import sys; sys.path.insert(0,'/tmp/duo-uretim/artA/src'); from kit3 import *
import cam as C
pct,samp,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; mask=len(sys.argv)>4
sc=reset(); sc.render.film_transparent=False; sc.cycles.samples=samp; sc.render.resolution_x=2160 if C.YAN else 1080; sc.render.resolution_y=1080 if C.YAN else 2460; sc.render.resolution_percentage=pct
W=lambda x,y,z:Vector((x,-z,y))
c=bpy.data.cameras.new('c'); co=link(bpy.data.objects.new('c',c)); co.location=W(*C.P); co.rotation_euler=(W(*C.T)-co.location).to_track_quat('-Z','Y').to_euler(); c.sensor_fit='HORIZONTAL'; c.angle=2*math.atan(C.HW); sc.camera=co; c.clip_end=200
c.dof.use_dof=True; c.dof.focus_distance=20.5; c.dof.aperture_fstop=.05*0+ .9; 
HX,ZF,CX,CZ=(9.5,-5.35,7.6,-3.4) if C.YAN else (5.75,-12.6,3.6,-9.3); AC=math.atan2(CZ-ZF,HX-CX); OX,OZ,OW,OH=(-11,-7,22,14) if C.YAN else (-7,-14,14,24)  # köşe kesiği ve işlemenin kapladığı alan
def octo(g): # dışa g
    a=AC; return [(-HX-g,14),(-HX-g,CZ-g*math.tan((math.pi/2-a)/2)),(-CX-g*math.tan(a/2),ZF-g),(CX+g*math.tan(a/2),ZF-g),(HX+g,CZ-g*math.tan((math.pi/2-a)/2)),(HX+g,14)]
# keçe
f=poly([(x,-z) for x,z in octo(.05)][::-1],None); u=f.data.uv_layers.new(name='UVMap')
for l in f.data.loops: v=f.data.vertices[l.vertex_index].co; u.data[l.index].uv=((v.x-OX)/OW,1-((-v.y-OZ)/OH))
m=M('kece'); tc=m.new('TexCoord'); im=m.new('TexImage'); im.image=img(os.path.abspath('orn-yan.png' if C.YAN else 'orn.png')); im.interpolation='Cubic'; m.link(tc.outputs['UV'],im.inputs[0])
n1=m.new('TexNoise'); n1.inputs['Scale'].default_value=1.3; n1.inputs['Detail'].default_value=6; m.link(tc.outputs['Object'],n1.inputs[0]); n2=m.new('TexNoise'); n2.inputs['Scale'].default_value=34; n2.inputs['Detail'].default_value=4; m.link(tc.outputs['Object'],n2.inputs[0])
r=m.new('ValToRGB'); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].position=.72; r.color_ramp.elements[0].color=(*lin('#0c4b38'),1); r.color_ramp.elements[1].color=(*lin('#126049'),1); m.link(n1.outputs[0],r.inputs[0])
def ma(op,a,b): 
    n=m.new('Math',operation=op)
    for i,v in enumerate((a,b)): 
        if hasattr(v,'links'): m.link(v,n.inputs[i])
        else: n.inputs[i].default_value=v
    return n.outputs[0]
fi=m.new('Mix',data_type='RGBA',blend_type='MULTIPLY'); fi.inputs[0].default_value=.5; m.link(r.outputs[0],fi.inputs[6]); fr=m.new('ValToRGB'); fr.color_ramp.elements[0].position=.3; fr.color_ramp.elements[1].position=.62; fr.color_ramp.elements[0].color=(.45,.45,.45,1); fr.color_ramp.elements[1].color=(1,1,1,1); m.link(n2.outputs[0],fr.inputs[0]); m.link(fr.outputs[0],fi.inputs[7])
mx=m.new('Mix',data_type='RGBA'); m.link(ma('MULTIPLY',im.outputs[1],.82),mx.inputs[0]); m.link(fi.outputs[2],mx.inputs[6]); mx.inputs[7].default_value=(*lin('#dca250'),1)
m.set(col=mx.outputs[2],rough=.88,spec=.12,sheen=.7,metal=ma('MULTIPLY',im.outputs[1],.6)); m.b.inputs['Sheen Tint'].default_value=(*lin('#8fe8bc'),1); m.b.inputs['Sheen Roughness'].default_value=.4
bp=m.new('Bump'); bp.inputs['Strength'].default_value=.35; bp.inputs['Distance'].default_value=.03; m.link(ma('ADD',ma('MULTIPLY',n2.outputs[0],.5),im.outputs[1]),bp.inputs['Height']); m.link(bp.outputs[0],m.b.inputs['Normal']); f.data.materials.append(m.m)
# ceviz çerçeve: sekizgen boyunca profil
wood=tex('dark_wood',.16,val=1.25,sat=1.15,bump=.2,tint=(1,.72,.52)); rose=tex('rosewood_veneer1',.17,val=1.5,sat=1.2,bump=.1,tint=(1,.78,.6)); brass=mat('brass',(1.0,.64,.24),.2,metal=1); sed=pearl('sedef')
def rim(prof,mt,name):
    rs=[[W(x,y,z) for x,z in octo(g)] for g,y in prof]; k=len(rs[0]); return mesh(name,[v for q in rs for v in q],[(i*k+j,i*k+j+1,(i+1)*k+j+1,(i+1)*k+j) for i in range(len(rs)-1) for j in range(k-1)],mt,smooth=False)
o=rim([(-.02,-.05),(-.02,.16),(.05,.30),(.16,.36),(.62,.36),(.76,.30),(.84,.16),(.84,-.9),(.6,-1.3)],rose,'cer'); bevel(o,.05,3,angle=50)
rim([(-.03,.0),(-.03,.20),(.0,.24),(.045,.20),(.045,.1)],brass,'pir'); rim([(.30,.355),(.30,.372),(.48,.372),(.48,.355)],mat('siy',(.03,.012,.008),.3,coat=.6),'yiv')
# sedef eşkenarlar çerçevede
pt=octo(.39)
for a,b in zip(pt,pt[1:]):
    L=math.dist(a,b); n=round(L/.42); dx,dz=(b[0]-a[0])/L,(b[1]-a[1])/L
    for i in range(n):
        t=(i+.5)/n*L; x,z=a[0]+dx*t,a[1]+dz*t; s=.15 if i%2==0 else .055; e=.07 if i%2==0 else .055
        mesh('sd',[W(x+dx*s,.378,z+dz*s),W(x-dz*e,.378,z+dx*e),W(x-dx*s,.378,z-dz*s),W(x+dz*e,.378,z-dx*e)],[(0,1,2,3)],sed if i%2==0 else brass,smooth=False)
for (x,z) in octo(.40)[1:5]: lathe([(0,.0),(.34,.0),(.36,.03),(.30,.07),(.16,.09),(.12,.13),(0,.15)],brass,32,W(x,.36,z))
# zemin: çini + bahçe ışığı
if not mask:
    poly([(-26,-2),(26,-2),(26,40),(-26,40)],rep(iznik(),'izn',.42,.35,.4,val=.13),-8.5)
    lm=glow('lm',(1,.50,.18),7); pass
    lam=((-13.6,-10.9),(13.8,-10.9),(-9.2,-13.6),(9.4,-13.6)) if C.YAN else ((-8.6,-20.2),(8.6,-20.2),(-3.4,-24),(3.8,-24))
    for x,z in lam:
        cyl(.55,.18,brass,W(x,-8.4,z)); sph(.42,lm,W(x,-7.6,z),(1,1,1.25),20); torus(.55,.05,brass,W(x,-7.1,z)); torus(.55,.05,brass,W(x,-8.1,z)); plight(W(x,-7.2,z),(1,.6,.28),900,.4)
    if C.YAN: tea(W(5.5,0,-4.35),2.7,rot=35)
    else:
        foliage([(x,-z,-7.4,1.8,1.8,1.4) for x,z in((-12.2,-16.5),(12.2,-16.5),(-12.4,-22),(12.4,-22))],5200,.42,('#0f3326','#2a7044','#7ab356'),5,.35,'cali')
        foliage([(x,-z,-6.6,1.5,1.5,1.0) for x,z in((-12.0,-16.7),(12.1,-17.2))],260,.34,('#ff8fc4','#ffc0dc','#ffe8f2'),8,.8,'cicek')
        tea(W(4.55,0,-6.2),3.3,rot=35); tea(W(-4.45,0,3.5),3.5,rot=-140)
def area(loc,size,col,e,tgt):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.color=col; l.energy=e; o=link(bpy.data.objects.new('a',l)); o.location=W(*loc); o.rotation_euler=(W(*tgt)-o.location).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; o.visible_glossy=True; return o
(area((-3.6,9,-4.5),2,(1,.72,.42),2900,(-3.4,0,-2.6)),area((3.6,9,-4.5),2,(1,.72,.42),2900,(3.4,0,-2.6))) if C.YAN else area((-.8,10,-5.5),1.5,(1,.70,.40),4300,(0,0,-3.4)); area((0,17,1),9,(1,.86,.72),380,(0,0,-1))
D=22 if C.YAN else 15; area((-D,5,-7),5,(.16,.6,1.0),3600,(-3,0,-9)); area((D,5,-7),5,(1.0,.2,.52),3600,(3,0,-9)); area((0,7,-22),7,(1,.6,.3),700,(0,0,-10))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(*lin('#46589c'),1); bg.inputs[1].default_value=.22
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=0
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGB'; sc.render.image_settings.color_depth='16'
if mask:
    for o in list(bpy.data.objects):
        if o.type=='MESH' : o.data.materials.clear(); o.data.materials.append(bpy.data.materials.get('mk1') or glow('mk1',(1,1,1),1)) if o==f else o.data.materials.append(bpy.data.materials.get('mk0') or glow('mk0',(0,0,0),1))
    sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'; sc.cycles.use_denoising=False; c.dof.use_dof=False
sc.render.filepath=os.path.abspath(out); import time; t=time.time(); bpy.ops.render.render(write_still=True); print('BİTTİ',round(time.time()-t),'sn')
