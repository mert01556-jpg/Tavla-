# Taş Sür masası: tepeden (ortografik) sırlı çini masa, kenarlarda limon, limonata, keten. python masa.py <gunduz|aksam> <genişlik px> <örnek>
import sys; sys.path.insert(0,'/tmp/duo-uretim/artA/src')
from kit3 import *
T_,W_,SP=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); sc=reset(); rng=random.Random(3); G=T_=='gunduz'
XW,YH=13.0,28.0
pal=['#127a80','#0f6d78','#1a8784','#0d6470','#259087','#147488'] if G else ['#163c6e','#123362','#1c4a7c','#0f2c58','#235684','#17406f']
def glaz(c,i):
    m=M('gz%d'%i); n=m.new('TexNoise'); n.inputs['Scale'].default_value=1.7; n.inputs['Detail'].default_value=4; tc=m.new('TexCoord'); oi=m.new('ObjectInfo'); ad=m.new('VectorMath',operation='ADD'); m.link(tc.outputs['Object'],ad.inputs[0]); m.link(oi.outputs['Location'],ad.inputs[1]); m.link(ad.outputs[0],n.inputs[0]); r=m.new('ValToRGB'); a=np.array(lin(c)); r.color_ramp.elements[0].position=.32; r.color_ramp.elements[1].position=.72; r.color_ramp.elements[0].color=(*(a*.74),1); r.color_ramp.elements[1].color=(*np.minimum(1,a*1.22+.012),1); m.link(n.outputs[0],r.inputs[0])
    m.set(col=r.outputs[0],rough=.16,coat=.5,coatr=.06); b=m.new('Bump'); b.inputs['Strength'].default_value=.22; b.inputs['Distance'].default_value=.12; m.link(n.outputs[0],b.inputs['Height']); m.link(b.outputs[0],m.b.inputs['Normal']); return m.m
MT=[glaz(c,i) for i,c in enumerate(pal)]; orn=[mat('or0',lin('#e9e2cf') if G else lin('#8fa6c8'),.2,coat=.5),mat('or1',lin('#e8b13c'),.25,coat=.5)]
P=.93; nx,ny=int(XW/P)+3,int(YH/P)+3
box(XW+4,YH+4,.2,mat('gr',lin('#d8cdb4') if G else lin('#55607c'),.95),(0,0,-.30),bv=0)
for i in range(nx):
    for j in range(ny):
        x,y=(i-(nx-1)/2)*P,(j-(ny-1)/2)*P; o=box(P*.93,P*.93,.14,rng.choice(MT),(x,y,-.14),(rng.uniform(-.7,.7),rng.uniform(-.7,.7),rng.uniform(-.6,.6)),bv=.035,seg=3)
        if (i%4==0 and j%4==0) or (i%4==2 and j%4==2): # dört köşeli yıldız kakma
            q=extr([((.24 if k%2==0 else .085)*math.sin(k*math.pi/4),(.24 if k%2==0 else .085)*math.cos(k*math.pi/4)) for k in range(8)],.006,orn[0]); q.location=(x,y,.001)
leafm=leaf_mat('lf',.25)
def yaprak(x,y,a,s,z=.05,c='#4f8f2c'):
    n=9; V=[];F=[];K=[]; col=np.array(lin(c))
    for i in range(n+1):
        t=i/n; w=.30*math.sin(math.pi*t)**.75*s
        for k in(-1,0,1): V.append((t*s*1.25,k*w,z+.05*s*math.sin(math.pi*t)+abs(k)*.05*s)); K.append(col*(1.0+.35*(k==0)+rng.uniform(-.08,.08)))
        if i: b=(i-1)*3; F+=[(b,b+3,b+4,b+1),(b+1,b+4,b+5,b+2)]
    o=fastmesh('yp',np.array(V),np.array(F),leafm,np.clip(np.array(K),0,1)); o.location=(x,y,0); o.rotation_euler=(0,0,math.radians(a)); return o
tone('lemon',1.9,1.35,tint=(1,.93,.55))
def lem(x,y,z,a,s): put('lemon',(x,y,z+s*.42),a,size=s,tilt=(82,0),center=True)
def limon(x,y,a,s=1.55,yp=1):
    lem(x,y,0,a,s*.86)
    if yp: yaprak(x+.35*s*math.cos(math.radians(a+70)),y+.35*s*math.sin(math.radians(a+70)),a+40,s*.62); yaprak(x+.3*s*math.cos(math.radians(a+70)),y+.3*s*math.sin(math.radians(a+70)),a+95,s*.5,c='#6aa63a')
rind=mat('rind',(1,.60,.05),.4,coat=.2); pith=mat('pith',(1,.92,.66),.6); pulp=M('pulp'); pulp.set(col=(1,.74,.18),rough=.18,coat=.6,sss=.2); pulp=pulp.m
def dilim(x,y,z=0,s=.62,rot=0):
    def f():
        cyl(s,.12,rind,n=60,bv=.02); cyl(s*.93,.125,pith,n=60,bv=.0)
        for k in range(9): a0=2*math.pi*k/9+.05; a1=2*math.pi*(k+1)/9-.05; Q=[(s*.10*math.cos((a0+a1)/2),s*.10*math.sin((a0+a1)/2))]+[(s*.84*math.cos(a0+(a1-a0)*t/8),s*.84*math.sin(a0+(a1-a0)*t/8)) for t in range(9)]; o=extr(Q,.012,pulp,.004); o.location=(0,0,.124)
    return grp(f,(x,y,z),(0,0,rot))
gl=mat('gl',(.96,.99,1),.02,trans=1,ior=1.25,spec=.6); lq=mat('lq',(1.0,.80,.24),.06,trans=.25,ior=1.2,coat=.7,emit=(1,.62,.08),es=.10); ice=mat('ice',(.95,.98,1),.05,trans=.75,ior=1.2,coat=.4)
def bardak(x,y,c):
    lathe([(0,.10),(.60,.10),(.70,1.5),(0,1.5)],lq,60,(x,y,0)); lathe([(0,0),(.66,0),(.70,.1),(.80,1.9),(.75,1.9),(.66,.2)],gl,60,(x,y,0))
    for k in range(3): box(.36,.36,.36,ice,(x-.2+.28*k,y+.12*(-1)**k,1.36),(20*k,15,30*k),bv=.06)
    tube([(x+.1,y-.1,.3),(x+.35,y+.2,1.8),(x+.95,y+.75,2.9)],.075,c); dilim(x-.42,y+.45,1.62,.50)
lin_=tex('rough_linen',.42,val=1.25 if G else .8,sat=.7,tint=(1,.97,.9),bump=.4,ao=False)
def bez(x,y,a,w,h):
    n=46; V=[];F=[]
    for i in range(n+1):
        for j in range(n+1): u,v=(i/n-.5)*w,(j/n-.5)*h; V.append((u+.10*math.sin(v*1.3),v+.08*math.sin(u*1.7),.035+.05*(math.sin(u*2.1+v*.8)+1)*.5+.09*max(0,math.sin(u*.9-v*1.6))**3))
    F=[(i*(n+1)+j,(i+1)*(n+1)+j,(i+1)*(n+1)+j+1,i*(n+1)+j+1) for i in range(n) for j in range(n)]; o=mesh('bez',V,F,lin_); o.location=(x,y,0); o.rotation_euler=(0,0,math.radians(a)); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.05
    for s in(-1,1): pass
# uzak uç (üst): keten + kâse dolusu limon; yakın uç (alt): limonlar, dilim, bardak
bez(-4.3,11.2,14,6.4,5.4); put('wooden_bowl_02',(-4.0,10.9,.10),0,size=1.2)
for x,y,z,a in((-4.7,11.2,.75,20),(-3.5,11.3,.8,130),(-4.1,10.2,.8,70),(-4.0,11.0,1.45,200)): lem(x,y,z-.3,a,1.15)
bardak(3.6,11.4,mat('sp',(.9,.18,.42),.3,coat=.6)); limon(5.2,9.2,30); limon(.2,12.4,160); dilim(1.6,10.0,0,.66)
limon(-5.55,4.2,60,1.35); limon(5.75,1.2,200,1.3,0); 
bez(4.4,-11.6,-12,6.2,5.0); limon(-5.2,-9.3,20); limon(-3.7,-9.9,110,1.5,0); dilim(-5.0,-11.2,0,.72); limon(4.6,-9.7,220); dilim(3.0,-10.4,.12,.66); dilim(2.6,-11.4,.12,.62,20); bardak(5.0,-12.0,mat('sm',(.06,.52,.85),.3,coat=.6)); limon(-1.0,-11.4,75); limon(-2.6,-12.6,10)
for i in range(26): 
    s=rng.choice((-1,1)); y=rng.uniform(-13.5,13.5); x=s*rng.uniform(4.9,6.4) if abs(y)<8.6 else rng.uniform(-6.3,6.3); yaprak(x,y,rng.uniform(0,360),rng.uniform(.45,.8),.03,rng.choice(['#4f8f2c','#6aa63a','#3d7a2a']))
if not G:
    for x,y in((-1.3,9.7),(1.2,-9.9)): put('Lantern_01',(x,y,.05),30,size=2.2); sph(.20,glow('w%f'%x,(1,.62,.25),26),(x,y,1.0)); plight((x,y,2.7),(1,.56,.22),900,.35)
# ışık: güneş sol-üst arkadan (oyundaki yön ışığıyla aynı)
l=bpy.data.lights.new('s','SUN'); l.energy=3.4 if G else .35; l.angle=math.radians(2.2); l.color=(1,.93,.80) if G else (.6,.75,1); o=bpy.data.objects.new('s',l); link(o); o.rotation_euler=(Vector((.42,-.36,-1))).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.80,1,1) if G else (.10,.16,.36,1); w.node_tree.nodes['Background'].inputs[1].default_value=.95 if G else .55
if not G:
    a=bpy.data.lights.new('a','AREA'); a.size=9; a.energy=1500; a.color=(1,.80,.55); o=bpy.data.objects.new('a',a); link(o); o.location=(0,0,11); o.visible_glossy=False
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=YH; o=bpy.data.objects.new('c',c); link(o); o.location=(0,0,30); c.clip_end=60; sc.camera=o
sc.render.film_transparent=False; sc.render.resolution_x=W_; sc.render.resolution_y=int(W_*YH/XW); sc.cycles.samples=SP; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGB'; sc.render.image_settings.color_depth='8'; sc.render.filepath=S+f'/tassur/doku/masa-{T_}.png'
bpy.ops.render.render(write_still=True)
