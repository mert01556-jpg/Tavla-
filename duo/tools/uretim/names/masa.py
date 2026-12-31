import sys; sys.path.insert(0,'/tmp/duo-uretim/names/art'); from ortak import *
q=float(sys.argv[1]); random.seed(9); M=math
s=sifirla(int(860*q),int(1864*q),int(90*q) if q>=1 else 24); s.world.node_tree.nodes['Background'].inputs[1].default_value=.35
ah=doku(mat('ah','#8a5a34'),'dark_wood',(.16,.16,.16),0,.55,'#a99cd8',.85); al=mat('al','#ffc65c',.22,1)
# birim: görünür alan 4.6 x 9.97 ; üst +y
kutu(9,13,.3,(0,0,-.15),ah,.02)
Z=0
kalem((-1.0,-3.0,.12),(M.pi/2,0,-1.18),'#46c6ee',2.3,.115); kalem((1.05,-3.45,.12),(M.pi/2,0,1.0),'#ff6fae',2.3,.115)
# silgi
kutu(.86,.46,.26,(-1.35,-4.25,.13),mat('s1','#fff4f6',.7,sss=.1),.06,rot=(0,0,.4)); kutu(.5,.48,.28,(-1.5,-4.315,.13),mat('s2','#3b6fe0',.45,coat=.3),.03,rot=(0,0,.4))
# kalemtıraş + talaş
kt=mat('kt','#ffd27a',.25,1); kutu(.44,.32,.26,(1.55,-4.3,.13),kt,.03,rot=(0,0,-.5)); kutu(.4,.08,.02,(1.55,-4.3,.27),mat('bc','#dfe8ff',.2,1),.005,rot=(0,0,-.3))
tl=mat('tl','#f0c58f',.7)
for i in range(16): 
    a=random.uniform(0,6.28); d=random.uniform(.3,.75); bpy.ops.mesh.primitive_torus_add(major_radius=random.uniform(.04,.08),minor_radius=.012,location=(1.5+M.cos(a)*d,-4.35+M.sin(a)*d*.6,.02),rotation=(random.uniform(-.7,.7),random.uniform(-.7,.7),0),major_segments=20,minor_segments=6); koy(bpy.context.object,tl)
# cetvel sol kenar
kutu(.42,3.4,.05,(-2.12,-1.2,.03),mat('ct','#ffd98a',.3,coat=.6),.012,rot=(0,0,.03)); cz=mat('cz','#5a3a18',.6)
for i in range(33): kutu(.2 if i%5==0 else .11,.012,.004,(-2.0-(.045 if i%5==0 else 0),-2.8+i*.1,.058),cz,0,rot=(0,0,.03))
# kalpli not
nt=mat('nt','#ff9cc8',.8); kutu(1.05,1.05,.015,(.25,-4.35,.02),nt,.004,rot=(0,0,.16)); kp=[(16*M.sin(t)**3/16*.28,(13*M.cos(t)-5*M.cos(2*t)-2*M.cos(3*t)-M.cos(4*t))/16*.28) for t in [i*2*M.pi/60 for i in range(60)]]
o=plaka(kp,.006,(.25,-4.33,.04),mat('kk','#e23b74',.6),bev=.004); o.rotation_euler=(0,0,.16)
# ataşlar, yıldız çıkartmalar
def yildiz(x,y,r,c,a):
    P=[(M.cos(i*M.pi/5+a)*(r if i%2==0 else r*.52),M.sin(i*M.pi/5+a)*(r if i%2==0 else r*.52)) for i in range(10)]; o=plaka(P,.02,(x,y,.03),mat('y',c,.25,coat=1),bev=.02); o.rotation_euler=(0,0,0)
yildiz(-.62,-4.0,.17,'#ffd27a',.4); yildiz(-2.0,-3.75,.11,'#8fe3ff',.9); yildiz(1.95,-1.9,.15,'#ffd27a',.2); yildiz(2.08,3.9,.14,'#ff9cc8',.2)
isik('AREA',(-2.5,3,6),430,'#ffdcb0',1.2,(0,-.5,0)); isik('AREA',(-6,-3,3),330,'#58cdf2',2,(-1,-2,0)); isik('AREA',(6,-3,3),260,'#ff7fbc',2,(1,-2.5,0)); isik('AREA',(2,-7,5),70,'#ffcf98',2,(0,-3,0))
cam_orto((0,0,12),(0,0,0),9.97); bpy.context.scene.camera.rotation_euler=(0,0,0)
ciz('masa.png')
