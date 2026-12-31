"""Üst katman: ışık dizisi (iki tel, cam ampuller). Ampul yerlerini out/ampul.json'a yazar."""
import sys,json
from bl import *
Q=float(sys.argv[1]); N=int(sys.argv[2]); sc=reset(N,Q,3); dunya(.7)
gunes(-30,30,2.2,lin('#ff9a78'),8); Y=.35; D_=Y-CAM[1]; amp=[]
tel=Mt('tel').set(col=lin('#241a33'),rough=.5).m; duy=Mt('duy').set(col=lin('#3a2a44'),rough=.35,metal=.4).m; cam_=Mt('amp').set(col=lin('#ffd9a0'),emit=lin('#ff9a2e'),es=1.9,rough=.1).m; ic=Mt('ic').set(col=lin('#ffffff'),emit=lin('#ffe2a0'),es=3.2).m
def px(x,y,z): return (W/2+F*x/(y-CAM[1]),HOR-F*(z-CAM[2])/(y-CAM[1]))
def ip(x0,z0,x1,z1,sark,n,y,r=.028,kay=0):
    t=np.linspace(0,1,70); P=np.stack([x0+(x1-x0)*t,np.full(70,y),z0+(z1-z0)*t-4*sark*t*(1-t)],1); c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=.0062; s=c.splines.new('POLY'); s.points.add(69)
    for a,b in zip(s.points,P): a.co=(*b,1)
    o=bpy.data.objects.new('t',c); sc.collection.objects.link(o); c.materials.append(tel)
    for i in range(n):
        u=(i+.5+kay)/n; p=np.array([np.interp(u,t,P[:,j]) for j in range(3)]); d=.012
        bpy.ops.mesh.primitive_cylinder_add(radius=.0125,depth=.034,location=(p[0],p[1],p[2]-.017-d),vertices=20); q=bpy.context.object; q.data.materials.append(duy); bpy.ops.object.shade_smooth()
        z=p[2]-.034-d-r*1.05; bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(p[0],p[1],z),segments=32,ring_count=20); q=bpy.context.object; q.scale=(1,1,1.22); q.data.materials.append(cam_); bpy.ops.object.shade_smooth()
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r*.45,location=(p[0],p[1]-r*.8,z),segments=16,ring_count=10); q=bpy.context.object; q.scale=(1,.5,1.3); q.data.materials.append(ic)
        a=px(p[0],p[1],z); amp.append([round(a[0]/W,4),round(a[1]/W,4),round(r*F/(y-CAM[1])/W,4)])
ip(-1.22,2.97,1.22,2.90,.235,10,Y); ip(-1.35,2.80,.42,3.62,.26,7,Y+.5,.026,.55); ip(1.40,2.86,.12,3.62,.20,6,Y+.5,.026,.2)
json.dump(amp,open(D+'/out/ampul.json','w')); sc.render.use_border=True; sc.render.use_crop_to_border=False; sc.render.border_min_x=0; sc.render.border_max_x=1; sc.render.border_min_y=.8; sc.render.border_max_y=1; yaz(sc,f'{D}/out/dizi.exr')
