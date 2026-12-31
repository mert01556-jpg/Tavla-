from kit import *
sc=reset(); names=sys.argv[2].split(',')
n=len(names); c=math.ceil(math.sqrt(n))
for i,k in enumerate(names):
    e=put(k,(i%c*2.2,-(i//c)*2.2,0),20,whole=True,size=1); R=ph(k); a=np.min([r[2] for r in R],0); b=np.max([r[3] for r in R],0); q=1.8/max(b-a); e.scale=(q,)*3
    text(k,glow('w%d'%i,(1,1,1),1),.17,.001,0,loc=(i%c*2.2,-(i//c)*2.2-1.0,.02))
rig(world=1.2,span=c*2.4,elev=40); cam=sc.camera; cam.location+=Vector(((c-1)*1.1,-(c-1)*1.1,0)); 
for o in bpy.data.objects:
    if o.type=='LIGHT': o.location*=c/2; o.data.energy*=c*c/3; o.data.size*=c/2
render('cs'+sys.argv[3],'m')
