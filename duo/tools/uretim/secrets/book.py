import sys; sys.path.insert(0,'/tmp/duo-uretim/secrets'); from lib import *
mode=sys.argv[1]; q=float(sys.argv[2]); spp=int(sys.argv[3]); out=sys.argv[4]; alpha=mode=='sprite'
s=reset(int((620 if alpha else 1080)*q),int((900 if alpha else 1000)*q),spp,alpha)
lea=pbr('lea','leather_red_02',.55,(.30,.035,.07),.6,1.3); gold=mat('gold',(.9,.6,.24),.22,1); paper=mat('paper',(.85,.74,.55),.85); rib=mat('rib',(.62,.12,.3),.45,0,Sheen_Weight=.6)
if alpha:
    book((0,.12,0),0,leather=lea,gold=gold,paper=paper,ribbon=rib)
    area((-3,4,5),(0,0,0),1.4,320,(1,.68,.42)); area((3.5,-2,4.5),(0,0,0),2,70,(.45,.55,1)); area((0,0,7),(0,0,0),4,110,(1,.8,.6)); cam((0,-1.6,9),(0,.02,.1),65); 
else:
    wood=pbr('wood','wood_table_worn',.16,(.62,.4,.3),.75,.8,math.pi/2); bpy.ops.mesh.primitive_plane_add(size=30); bpy.context.object.data.materials.append(wood)
    book((-.05,-.05,0),-.16,W=1.6,H=2.15,leather=lea,gold=gold,paper=paper,ribbon=rib)
    brass=mat('brass',(.75,.5,.22),.3,1); wax=mat('wax',(.95,.86,.7),.45,0,Subsurface_Weight=.6,Subsurface_Scale=.12)
    from bpy_extras.object_utils import world_to_camera_view as wc
    fl=[]
    for cx,cy,hc,k in((-1.45,.75,.8,1),(-1.72,.2,.45,.8)):
        lathe('dish',[(0,.02),(.3*k,.02),(.36*k,.07),(.38*k,.07),(.36*k,.03),(.3*k,0)],brass,(cx,cy,0)); lathe('candle',[(.13,.03),(.13,hc-.02),(.138,hc+.01),(.12,hc+.015),(.07,hc-.03),(0,hc-.035)],wax,(cx,cy,0)); tube('drip',[(cx+.12,cy-.06,hc),(cx+.137,cy-.06,hc-.13),(cx+.13,cy-.06,hc-.28)],.024,wax); tube('wick',[(cx,cy,hc-.04),(cx+.01,cy,hc+.05),(cx+.02,cy+.01,hc+.08)],.008,mat('wk',(.02,.02,.02))); point((cx,cy-.02,hc+.22),34*k,(1,.55,.2),.05); fl.append((cx+.02,cy,hc+.1))
    pen((1.45,-.75,.07),-2.95,1.45,mat('navy',(.02,.035,.12),.12,0,Coat_Weight=1),gold)
    e2=mat('p2',(.86,.76,.6),.85); rplate('e2',1.5,1.0,.012,.02,e2,(1.35,.95,.01),(0,0,-.35),.003); rplate('e1',1.5,1.0,.012,.02,mat('p3',(.8,.68,.5),.85),(1.5,.55,.03),(0,0,.12),.003); lathe('ws',[(0,.03),(.1,.035),(.15,.03),(.17,.0)],mat('red',(.5,.03,.05),.3,0,Coat_Weight=.5),(1.5,.5,.045))
    import random; random.seed(9); pet=mat('pet',(.62,.06,.12),.55,0,Subsurface_Weight=.3,Subsurface_Scale=.05)
    for x,y in[(-1.1,-.95),(-1.5,-.6),(-1.25,-.2),(1.05,-1.15),(.98,-.35),(-.95,1.2)]:
        n=9; v=[];f=[]
        for i in range(n):
            for j in range(n):
                u=i/(n-1)*2-1; w=j/(n-1)*2-1; rr=(1-.35*max(0,-w)); v.append((u*.13*rr*math.sqrt(max(0,1-w*w*.75)),w*.16,.10*(u*u*.5+w*w*.45)))
        for i in range(n-1):
            for j in range(n-1): f.append((i*n+j,(i+1)*n+j,(i+1)*n+j+1,i*n+j+1))
        me=bpy.data.meshes.new('pt'); me.from_pydata(v,[],f); o=link(bpy.data.objects.new('pt',me)); o.location=(x,y,.02); o.rotation_euler=(random.uniform(-.3,.3),random.uniform(-.3,.3),random.uniform(0,6)); me.materials.append(pet); [setattr(p,'use_smooth',True) for p in me.polygons]
    area((-3.2,3.5,4.5),(0,0,0),1.6,330,(1,.62,.34)); area((0,.2,7),(0,0,0),4,90,(1,.72,.48)); area((5,-3,4),(.3,-.3,0),1.2,130,(.35,.5,1))
    cam((0,-3.6,6.6),(-.05,-.1,.1),52); bpy.context.view_layer.update()
    for p in fl: v=wc(s,s.camera,Vector(p)); print('flame',round(v.x,4),round(1-v.y,4))
render(out)
