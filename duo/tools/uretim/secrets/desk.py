import sys; sys.path.insert(0,'/tmp/duo-uretim/secrets'); from lib import *
q=float(sys.argv[1]); spp=int(sys.argv[2]); out=sys.argv[3]
s=reset(int(1080*q),int(2340*q),spp)
# birim: genişlik 4, yükseklik 8.67
wood=pbr('wood','wood_table_worn',.16,(.62,.4,.3),.75,.8,math.pi/2)
bpy.ops.mesh.primitive_plane_add(size=30); bpy.context.object.data.materials.append(wood)
pad=pbr('pad','leather_red_02',.55,(.2,.04,.085),.62,1.15); gold=mat('gold',(.86,.58,.24),.24,1); stitch=mat('st',(.8,.62,.4),.7)
brown=pbr('brown','brown_leather',.6,(.55,.36,.3),.8,1); paper=mat('paper',(.86,.76,.58),.85)
P=rplate('pad',3.72,5.35,.04,.16,pad,(0,.70,.03),bev=.022)
z=.075; W,H=3.72,5.35
def rect(w,h,r,cx=0,cy=.70):
    o=[]
    for x,y,a0 in[(w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)]:
        for i in range(9): a=math.radians(a0+i*90/8); o.append((cx+x+r*math.cos(a),cy+y+r*math.sin(a)))
    return o
tube('gl',[(x,y,z) for x,y in rect(W-.34,H-.34,.1)],.008,gold,True,True); tube('gl2',[(x,y,z) for x,y in rect(W-.42,H-.42,.16)],.0035,gold,True,True)
# dikiş
pr=rect(W-.12,H-.12,.12); 
def along(pr,step,ln):
    d=0; pts=pr+[pr[0]]; segs=[]; cum=[0]
    for a,b in zip(pts,pts[1:]): cum.append(cum[-1]+math.dist(a,b))
    def at(t):
        for i in range(len(pts)-1):
            if cum[i+1]>=t: k=(t-cum[i])/max(1e-6,cum[i+1]-cum[i]); return (pts[i][0]+(pts[i+1][0]-pts[i][0])*k,pts[i][1]+(pts[i+1][1]-pts[i][1])*k)
        return pts[-1]
    t=0
    while t<cum[-1]-ln: segs.append((at(t),at(t+ln))); t+=step
    return segs
c=bpy.data.curves.new('st','CURVE'); c.dimensions='3D'; c.bevel_depth=.008; c.materials.append(stitch); link(bpy.data.objects.new('st',c))
for a,b in along(pr,.085,.055):
    sp=c.splines.new('POLY'); sp.points.add(2); sp.points[0].co=(*a,z-.012,1); sp.points[1].co=((a[0]+b[0])/2,(a[1]+b[1])/2,z,1); sp.points[2].co=(*b,z-.012,1)
for sx in(-1,1):
    for sy in(-1,1): flat('h',heart(.075),.004,gold,(sx*(W/2-.36),.70+sy*(H/2-.36),z))
# mumlar (sol üst)
brass=mat('brass',(.75,.5,.22),.3,1); wax=mat('wax',(.95,.86,.7),.45,0,Subsurface_Weight=.6,Subsurface_Scale=.12)
cx,cy=-1.5,3.2
lathe('dish',[(0,.02),(.34,.02),(.4,.07),(.42,.07),(.4,.03),(.33,0)],brass,(cx,cy,0)); lathe('cup',[(.12,.02),(.13,.16),(.15,.17),(.15,.02)],brass,(cx,cy,0))
hc=.56; lathe('candle',[(.115,.05),(.115,hc-.02),(.122,hc+.01),(.105,hc+.015),(.06,hc-.03),(0,hc-.035)],wax,(cx,cy,0)); tube('drip',[(cx+.11,cy-.05,hc),(cx+.125,cy-.05,hc-.15),(cx+.12,cy-.05,hc-.32)],.022,wax); tube('drip2',[(cx-.02,cy-.122,hc),(cx-.02,cy-.132,hc-.1),(cx-.02,cy-.125,hc-.2)],.018,wax)
tube('wick',[(cx,cy,hc-.04),(cx+.01,cy,hc+.05),(cx+.02,cy+.01,hc+.08)],.008,mat('wk',(.02,.02,.02)))
point((cx,cy-.02,hc+.2),60,(1,.55,.2),.05)
# mektuplar + kalem + gözlük + çay (alt)
env=mat('env',(.8,.66,.5),.8); red=mat('red',(.5,.03,.05),.3,0,Coat_Weight=.5)
e=rplate('e1',1.7,1.15,.012,.02,env,(-1.45,-3.35,.02),(0,0,.42),.003); 
fl=flat('fl',[(-.84,.56),(.84,.56),(.05,-.1),(-.05,-.1)],.004,mat('env2',(.74,.6,.45),.8),(-1.45,-3.35,.035),(0,0,.42)); lathe('ws',[(0,.03),(.1,.035),(.15,.03),(.17,.0)],red,(-1.47,-3.42,.045))
rplate('e2',1.6,1.1,.012,.02,mat('p2',(.88,.8,.66),.85),(-1.8,-2.75,.01),(0,0,.15),.003)
pen((1.8,-2.9,.07),-2.75,1.5,mat('navy',(.02,.035,.12),.12,0,Coat_Weight=1),gold)

gltf('dandelion_01',(1.75,3.9,.05),2.3,.9,(0,1.2)) if 0 else None
# gül yaprakları
import random; random.seed(4); pet=mat('pet',(.62,.06,.12),.55,0,Subsurface_Weight=.3,Subsurface_Scale=.05)
for x,y in[(1.3,3.95),(.95,4.05),(1.75,3.72),(-1.75,-2.35),(-.75,-2.35),(.95,-2.3),(.4,-2.45),(-.2,-2.75),(.75,-2.95),(1.0,3.85)]:
    n=9; v=[];f=[]
    for i in range(n):
        for j in range(n):
            u=i/(n-1)*2-1; w=j/(n-1)*2-1; rr=(1-.35*max(0,-w)); v.append((u*.13*rr*math.sqrt(max(0,1-w*w*.75)),w*.16,.10*(u*u*.5+w*w*.45)))
    for i in range(n-1):
        for j in range(n-1): f.append((i*n+j,(i+1)*n+j,(i+1)*n+j+1,i*n+j+1))
    me=bpy.data.meshes.new('pt'); me.from_pydata(v,[],f); o=link(bpy.data.objects.new('pt',me)); o.location=(x,y,.05); o.rotation_euler=(random.uniform(-.3,.3),random.uniform(-.3,.3),random.uniform(0,6)); me.materials.append(pet); [setattr(p,'use_smooth',True) for p in me.polygons]
# ışık
area((-3.2,5.5,5.5),(0,.8,0),1.6,620,(1,.62,.34)); area((0,1.2,8),(0,1,0),4,190,(1,.72,.48))
# ay ışığı + pencere gölgesi
sun=bpy.data.lights.new('m','SPOT'); sun.energy=900; sun.color=(.35,.5,1); sun.spot_size=.9; sun.shadow_soft_size=.06; o=link(bpy.data.objects.new('m',sun)); o.location=(7,-1.5,7); o.rotation_euler=(Vector((.6,-2.6,0))-Vector((7,-1.5,7))).to_track_quat('-Z','Y').to_euler()
blk=mat('blk',(0,0,0),1); d=(Vector((.6,-2.6,0))-Vector((7,-1.5,7))).normalized(); cc=Vector((7,-1.5,7))+d*2.2; qn=d.to_track_quat('Z','Y')
for a,b,wx,wy in[(0,0,.07,3),(0,0,3,.07),(1.35,0,1.5,4),(-1.35,0,1.5,4),(0,1.45,4,1.4),(0,-1.45,4,1.4)]:
    p=rbox('w',wx,wy,.02,.001,1,m=blk); p.rotation_euler=qn.to_euler(); p.location=cc+qn@Vector((a,b,0)); p.visible_camera=False
cam((0,-2.6,14.2),(0,-.12,0),42)
bpy.context.view_layer.update()
from bpy_extras.object_utils import world_to_camera_view as wc
for n,p in dict(flame=(cx+.02,cy,hc+.1),padTL=(-W/2,.70+H/2,.07),padBR=(W/2,.70-H/2,.07)).items(): v=wc(s,s.camera,Vector(p)); print(n,round(v.x,4),round(1-v.y,4))
render(out)
