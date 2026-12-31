# ıstaka: önden, hafif yukarıdan ortografik. 1 birim = taş eni; ekran eni = 8.6 birim
import sys; sys.path.insert(0,'/tmp/duo-uretim/artA/src'); from kit3 import *
pw,samp,out,taraf=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],sys.argv[4]
sc=reset(); sc.cycles.samples=samp; E=math.radians(22); EN=17.6; HI=3.85
# kesit (y: derine +, z: yukarı). alt basamak zemini z=.52 y∈[-.62,.02]; üst basamak z=2.02 y∈[.42,1.0]
S0=dict(aon=-.62,az=.36,uon=.40,uz=1.84)   # iki basamak arası (ekranda 1.752 birim) orta sıra olarak yinelenebilir: masa.js 2 ya da 3 sıra kurar
wood=tex('dark_wood',.33,val=.8,sat=1.05,bump=.25,tint=(1,.72,.54)); rose=tex('dark_wood',.24,val=1.0,sat=1.0,bump=.2,tint=(1,.74,.58)); ic=tex('dark_wood',.2,val=.34,sat=.95,bump=.15,tint=(1,.76,.64)); brass=mat('brass',(1.0,.64,.24),.2,metal=1); sed=pearl('sedef'); siy=mat('siy',(.03,.012,.008),.3,coat=.6)
L=EN+.3
box(L,.62+.5,S0['az'],rose,(0,-.62+.56,0),bv=.05,seg=4)                      # alt basamak
box(L,.30,1.24,ic,(0,.21,S0['az']),(-7,0,0),bv=.02)                        # alt sırtlık
box(L,.86,.34,rose,(0,.40+.40,S0['uz']-.34),bv=.05,seg=4)                 # üst basamak
box(L,.26,1.60,ic,(0,1.10,S0['uz']),(-7,0,0),bv=.02); box(L,.36,.14,rose,(0,1.28,S0['uz']+1.36),(-7,0,0),bv=.07,seg=5)
def lip(y,z0,h):
    box(L,.012,h,siy,(0,y-.004,z0),bv=0)
    for z in(z0,z0+h): tube([(-L/2,y-.008,z),(L/2,y-.008,z)],.012,brass,smooth=False)
    n=66; p=L/n
    for i in range(n):
        x=-L/2+p*(i+.5); s,e,mt=(.105,h*.36,sed) if i%2==0 else (.03,h*.13,brass); mesh('d',[(x-s,y-.014,z0+h/2),(x,y-.014,z0+h/2-e),(x+s,y-.014,z0+h/2),(x,y-.014,z0+h/2+e)],[(0,1,2,3)],mt,smooth=False)
lip(-.622,S0['az']-.27,.18); lip(.362,S0['uz']-.27,.18)
gl=glow('gl',CY if taraf=='A' else PK,2.2); tube([(-L/2,-.635,.055),(L/2,-.635,.055)],.022,gl,smooth=False)
for s in(-1,1): # yan kapaklar
    o=extr([(-.70,0),(1.55,0),(1.75,3.36),(1.36,3.44),(1.02,2.40),(.36,2.12),(.30,.86),(-.62,.70)],.22,wood,.045); o.rotation_euler=(math.pi/2,0,math.pi/2); o.location=(s*(EN/2-.06)-.11,0,0)
    for y,z in((-.36,.32),(.74,1.80)): sph(.07,brass,(s*(EN/2-.17),y,z),(.6,1,1),18)
# ışık
def area(loc,size,col,e,tgt=(0,0,1.8)):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.color=col; l.energy=e; o=link(bpy.data.objects.new('a',l)); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
[area((x,-6,9),3.4,(1,.76,.5),1250,(x*.92,0,1.5)) for x in (-6.6,-.6,5.4)]; area((0,-9,2),9,(1,.86,.74),260); area((-12.5,-3,4),3,(.18,.62,1),420,(-8,0,1.5)); area((12.5,-3,4),3,(1,.22,.52),420,(8,0,1.5))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(*lin('#5a64a0'),1); bg.inputs[1].default_value=.25
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=EN; c.sensor_fit='HORIZONTAL'; co=link(bpy.data.objects.new('c',c)); sc.camera=co
sy=lambda y,z:z*math.cos(E)+y*math.sin(E)   # ekran yükseltisi
alt=sy(-.66,-.02); ust=sy(1.40,S0['uz']+1.50); print('yükseklik',ust-alt); HI=ust-alt; mid=(alt+ust)/2
co.location=(0,-20*math.cos(E),mid/math.cos(E)+20*math.sin(E)); co.rotation_euler=(math.pi/2-E,0,0)
fr=lambda y,z:round((ust-sy(y,z))/HI,4); print('ORAN en/boy',EN/HI,'ayak alt',fr(-.12,S0['az']),'ayak üst',fr(.86,S0['uz']),'alt basamak önü',fr(-.62,.5),'üst basamak önü',fr(.40,S0['uz']))
sc.render.resolution_x=pw; sc.render.resolution_y=round(pw*HI/EN)
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.1
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.image_settings.color_depth='8'
sc.render.filepath=os.path.abspath(out); bpy.ops.render.render(write_still=True)
