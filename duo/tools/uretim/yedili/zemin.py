# Kaldırım masası: python zemin.py <yüzde> <örnek> <çıktı.png> aksam|gece|gunduz   (kamera masa.js'teki CAM/HED/FOV ile aynı)
import sys; sys.path.insert(0,'/tmp/duo-uretim/artA/src'); sys.dont_write_bytecode=True
from kit3 import *
pct,samp,out,vakit=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],sys.argv[4]; sc=reset(); rng=random.Random(5)
sc.render.film_transparent=False; sc.cycles.samples=samp; sc.render.resolution_x=1080; sc.render.resolution_y=1688; sc.render.resolution_percentage=pct
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure={'aksam':-.1,'gece':0,'gunduz':-.25}[vakit]
def W(x,y,z): return Vector((x,-z,y))
cam=bpy.data.cameras.new('c'); co=link(bpy.data.objects.new('c',cam)); co.location=W(0,12.2,6.6); d=W(0,0,.35)-co.location; co.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); cam.sensor_fit='VERTICAL'; cam.angle=math.radians(38); sc.camera=co
# ---- asfalt + tebeşir
m=M('asfalt'); tc=m.new('TexCoord'); mp=m.new('Mapping'); mp.inputs['Scale'].default_value=(.16,)*3; mp.inputs['Rotation'].default_value=(0,0,1.2); m.link(tc.outputs['Object'],mp.inputs[0]); D=PH+'/t/asphalt_02/'
def ti(f,nc=True): t=m.new('TexImage'); t.image=img(D+f,nc); m.link(mp.outputs[0],t.inputs[0]); return t
df=ti('Diffuse.jpg',False); hs=m.new('HueSaturation'); hs.inputs['Saturation'].default_value=.25; hs.inputs['Value'].default_value=1.0; m.link(df.outputs[0],hs.inputs['Color'])
rmp=m.new('RGBToBW'); m.link(hs.outputs[0],rmp.inputs[0]); cr=m.new('ValToRGB'); cr.color_ramp.elements[0].position=.02; cr.color_ramp.elements[1].position=.55; cr.color_ramp.elements[0].color=(*lin('#34346a'),1); cr.color_ramp.elements[1].color=(*lin('#a3a6d8'),1); m.link(rmp.outputs[0],cr.inputs[0])
n1=m.new('TexNoise'); n1.inputs['Scale'].default_value=.5; n1.inputs['Detail'].default_value=4; m.link(tc.outputs['Object'],n1.inputs[0]); mv=m.new('MapRange'); mv.inputs['To Min'].default_value=.78; mv.inputs['To Max'].default_value=1.18; m.link(n1.outputs[0],mv.inputs[0]); mu=m.new('Mix',data_type='RGBA',blend_type='MULTIPLY'); mu.inputs[0].default_value=1; m.link(cr.outputs[0],mu.inputs[6]); m.link(mv.outputs[0],mu.inputs[7])
ch=m.new('TexImage'); ch.image=img(os.path.abspath('tebesir.png')); ch.extension='CLIP'; ch.interpolation='Cubic'; m2=m.new('Mapping'); m2.inputs['Scale'].default_value=(1/8,1/14,1); m2.inputs['Location'].default_value=(.5,6/14,0); m.link(tc.outputs['Object'],m2.inputs[0]); m.link(m2.outputs[0],ch.inputs[0])
dp=ti('Displacement.jpg'); bw=m.new('MapRange'); bw.inputs['From Min'].default_value=.25; bw.inputs['From Max'].default_value=.55; bw.inputs['To Min'].default_value=.62; bw.inputs['To Max'].default_value=1; m.link(dp.outputs[0],bw.inputs[0]); fa=m.new('Math',operation='MULTIPLY'); m.link(ch.outputs['Alpha'],fa.inputs[0]); m.link(bw.outputs[0],fa.inputs[1])
mx=m.new('Mix',data_type='RGBA'); m.link(fa.outputs[0],mx.inputs[0]); m.link(mu.outputs[2],mx.inputs[6]); m.link(ch.outputs['Color'],mx.inputs[7])
bp=m.new('Bump'); bp.inputs['Strength'].default_value=.55; bp.inputs['Distance'].default_value=.05; m.link(dp.outputs[0],bp.inputs['Height']); m.link(bp.outputs[0],m.b.inputs['Normal']); m.set(col=mx.outputs[2],rough=.82,spec=.35)
mesh('yer',[(-9,-7,0),(9,-7,0),(9,4.2,0),(-9,4.2,0)],[(0,1,2,3)],m.m,smooth=False)
# çatlak ve rögar kapağı yerine küçük yama: köşelerde yaprak
# ---- kaldırım taşı (boyalı), üstünde karo
kc=[mat('kr0',lin('#f3e6cf'),.7),mat('kr1',lin('#e8607f'),.62)]; x=-9
for i in range(16): box(1.13,.44,.52,kc[i%2],(x+i*1.16,4.16+.24,-.16),(0,0,rng.uniform(-.6,.6)),bv=.05)
ta=tex('stone_block_wall',.55,sat=.35,val=1.15,tint=(.95,.86,1),bump=.5)
box(20,6,.30,ta,(0,4.16+.47+3,0),bv=.02)
# ---- teneke saksılar
def teneke(x,y,c1,c2,h=.95,w=.72,r=0,cic=None,n=26):
    def f():
        g=mat('tn'+c1,lin(c1),.34,metal=.25,coat=.5); g2=mat('tb'+c2,lin(c2),.4,coat=.4); st=mat('tstl',(.75,.74,.72),.3,metal=1) if 'tstl' not in bpy.data.materials else bpy.data.materials['tstl']
        box(w,w*.8,h,g,(0,0,0),bv=.05); box(w*1.012,w*.812,h*.34,g2,(0,0,h*.32),bv=.045); box(w*1.03,w*.83,.04,st,(0,0,h-.03),bv=.015); box(w*1.03,w*.83,.04,st,(0,0,0),bv=.015); sph(w*.17,mat('tk'+c1,lin('#ffd866'),.4),(0,-w*.405,h*.49),(1,.12,1),24)
        foliage([(rng.uniform(-.16,.16),rng.uniform(-.14,.14),h+.12+rng.uniform(0,.22),.26,.24,.2) for _ in range(5)],1500,.075,('#1f5a38','#3f9a4c','#a4d060'),rng.randint(1,99),.4,'yp')
        if cic:
            cm=mat('cc'+cic,lin(cic),.55,sheen=.3,sss=.1) if 'cc'+cic not in bpy.data.materials else bpy.data.materials['cc'+cic]
            for _ in range(n):
                a=rng.uniform(0,6.28); q=rng.uniform(.05,.36); px,py,pz=q*math.cos(a),q*math.sin(a),h+.2+rng.uniform(.06,.3)
                for k in range(5): b=k*1.257; sph(.034,cm,(px+.036*math.cos(b),py+.036*math.sin(b),pz),(1,1,.55),8)
                sph(.018,bpy.data.materials.get('cor') or mat('cor',lin('#ffe48a'),.5),(px,py,pz+.018),n=8)
    grp(f,(x,y,.30),(0,0,r))
teneke(-2.35,5.12,'#1f7fd0','#fff2d8',1.0,.8,8,'#ff5f86'); teneke(-1.5,5.2,'#e8b01e','#c22b3f',.8,.7,-10,'#ffffff'); teneke(2.62,5.15,'#2f9a63','#fff2d8',.95,.76,-6,'#ffb03c'); teneke(-3.2,5.2,'#c93a5a','#ffe7b0',.85,.74,3,'#d58bff')
# ---- kedi: kıyıda oturur
kedi=mat('kedi',lin('#f0953a'),.8,sheen=.6); put('concrete_cat_statue',(1.62,5.0,.30),rot=20,size=1.0,mtl=kedi)
# ---- gazoz kasası ve şişeler
cam_=mat('sise',(.92,1,.97),.03,trans=1.0,ior=1.45); gaz=mat('gaz',lin('#ffb02e'),.02,trans=.75,ior=1.33,emit=lin('#ff8a12'),es=.22); gaz2=mat('gaz2',lin('#ff5f7a'),.02,trans=.75,ior=1.33,emit=lin('#ff3a5c'),es=.2); kap=mat('kap',lin('#e2314f'),.3,metal=.6,coat=.6); kap2=mat('kap2',lin('#ffd24f'),.3,metal=.6,coat=.6); pip_=mat('pipet',lin('#ffffff'),.5); pipk=mat('pipet2',lin('#ff5f86'),.5)
def sise(x,z,s,liq,etk,rot=0,dolu=.62,kapak=None):
    def f():
        P=[(.0,.0),(.30,.0),(.335,.03),(.34,.12),(.34,.62),(.31,.74),(.20,.94),(.135,1.10),(.125,1.34),(.15,1.36),(.15,1.42),(.128,1.43)]; I=[(.105,1.42),(.105,1.1),(.175,.92),(.285,.73),(.315,.62),(.315,.12),(.30,.06),(0,.06)]
        lathe(P+I,cam_,64); L=[(0,.065),(.298,.065),(.312,.12),(.312,min(.62,dolu)),(0,min(.62,dolu))]; lathe(L,liq,48)
        e=mat('etk'+etk,lin(etk),.5) if 'etk'+etk not in bpy.data.materials else bpy.data.materials['etk'+etk]; lathe([(.342,.2),(.345,.2),(.345,.5),(.342,.5)],e,64); lathe([(.3455,.24),(.347,.24),(.347,.27),(.3455,.27)],pip_,64); lathe([(.3455,.43),(.347,.43),(.347,.46),(.3455,.46)],pip_,64)
        if kapak: lathe([(0,.10),(.15,.10),(.165,.02),(.175,0),(.15,.0)],kapak,40,(0,0,1.36))
        else:
            q=[(0,0,.12),(.03,.02,1.35),(.055,.035,1.62),(.16,.09,1.78)]; tube(q,.032,pip_); 
            for k in range(9): t=.72+k*.03; tube([(q[1][0]+(q[2][0]-q[1][0])*0,.02,1.38+k*.026),(q[1][0]+.002,.021,1.39+k*.026)],.0345,pipk,smooth=False)
    grp(f,(x,-z,0),(0,0,rot),s)
sise(1.98,-2.35,.92,gaz2,'#1f7fd0',40); sise(-1.98,1.0,.92,gaz,'#d8304f',-30)
for x,z,k,r in((-1.38,1.32,kap,0),(1.42,-2.62,kap2,1),(2.35,-.05,kap,0),(-2.62,-.02,kap2,1)): # yere düşmüş kapaklar
    n=21; prof=[(0,.055),(.13,.055),(.155,.04),(.17,0)]; o=lathe(prof,k,n*4,(x,-z,.012),sc=.85); 
    for v in o.data.vertices:
        q=math.hypot(v.co.x,v.co.y)
        if q>.15: a=math.atan2(v.co.y,v.co.x); f_=1+.07*math.cos(a*n); v.co.x*=f_; v.co.y*=f_
# ---- çekirdek külahı ve kabuklar
gz=mat('gazete',lin('#efe6d2'),.85); ck=mat('cek',lin('#1d1a26'),.6); cb=mat('cekb',lin('#f4efe2'),.6)
def cekirdek(x,z,r,t=0,kabuk=False):
    def f(): sph(.05,cb if kabuk else ck,(0,0,.02),(1.0,.5,.28),16); (None if kabuk else [sph(.05,cb,(0,s*.0105,.0208),(.92,.09,.275),12) for s in(-1,1)])
    grp(f,(x,-z,t),(0,0,r),1.25)
def kulah(x,z,r):
    def f():
        n=44; V=[];F=[]
        for j in range(12):
            t=j/11; 
            for i in range(n+1): a=i/n*2*math.pi*1.1; q=.02+.42*t; V.append((-.55+1.15*t+.02*math.sin(a*3),q*math.cos(a)*(1+.004*i),.40*t+.05+q*math.sin(a)*.86-.02*t))
        for j in range(11):
            for i in range(n): a=j*(n+1)+i; F.append((a,a+1,a+n+2,a+n+1))
        mesh('kulah',V,F,gz)
        for i in range(60): a=rng.uniform(0,6.28); q=rng.uniform(0,.34); cekirdek(0,0,0)if 0 else None; e=sph(.05,ck,(.52+rng.uniform(-.10,.05),q*math.cos(a),.42+q*math.sin(a)*.8),(1.25,.62,.36),10,(rng.uniform(0,90),rng.uniform(0,90),rng.uniform(0,180)))
    grp(f,(x,-z,0),(0,0,r),.8)
kulah(2.42,1.25,200)
for _ in range(26): cekirdek(rng.gauss(1.75,.2),rng.gauss(1.22,.18),rng.uniform(0,360),0,rng.random()<.45)
for _ in range(12): cekirdek(rng.gauss(-2.55,.18),rng.gauss(1.25,.2),rng.uniform(0,360),0,rng.random()<.6)
# düşmüş çiçek yaprakları
pt=mat('ptl',lin('#ff9ac0'),.6)
for _ in range(26): sph(.055,pt,(rng.uniform(-3.4,3.4),rng.choice([rng.uniform(2.6,4.5),rng.uniform(-3.5,4.4)]),.014),(1,.7,.12),10,(rng.uniform(-12,12),rng.uniform(-12,12),rng.uniform(0,360)))
# ---- ışık
def area(pos,to,size,power,col,spread=180):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=power; l.color=lin(col); l.spread=math.radians(spread); o=link(bpy.data.objects.new('a',l)); o.location=W(*pos); o.rotation_euler=(W(*to)-o.location).to_track_quat('-Z','Y').to_euler(); return o
def spot(pos,to,e,col,ang,soft=.4,bl=.9):
    l=bpy.data.lights.new('s','SPOT'); l.energy=e; l.spot_size=math.radians(ang); l.spot_blend=bl; l.shadow_soft_size=soft; l.color=lin(col); o=link(bpy.data.objects.new('s',l)); o.location=W(*pos); o.rotation_euler=(W(*to)-o.location).to_track_quat('-Z','Y').to_euler()
def sun(dir_,e,col,ang=1.2): l=bpy.data.lights.new('sun','SUN'); l.energy=e; l.angle=math.radians(ang); l.color=lin(col); o=link(bpy.data.objects.new('sun',l)); o.rotation_euler=(-Vector(dir_)).to_track_quat('Z','Y').to_euler()
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']
if vakit=='aksam':
    bg.inputs[0].default_value=(*lin('#6a5bd0'),1); bg.inputs[1].default_value=.42; spot((0,8.6,-1.2),(0,0,-.6),3600,'#ffcf98',78,.5); area((-8,2.4,-3),(0,0,-1),3,420,'#ff8a4a'); area((7,4,3),(0,0,0),4,170,'#ff7fc0'); area((0,4,-9),(0,.4,-5.5),5,360,'#ffb27a'); area((-6,5,5),(0,0,1),4,120,'#6fc8ff')
elif vakit=='gece':
    bg.inputs[0].default_value=(*lin('#2c3f9a'),1); bg.inputs[1].default_value=.36; spot((-1.2,8.6,-2.2),(-.1,0,-.7),4300,'#ffd9a0',66,.35,.8); area((7,4,1),(0,0,0),4,210,'#5f8dff'); area((-7,4,3),(0,0,0),4,150,'#4fd0ff'); area((3,3,-9),(1,.4,-5.5),4,240,'#ff8ab0')
else:
    bg.inputs[0].default_value=(*lin('#9fc6ff'),1); bg.inputs[1].default_value=.85; sun((-.55,.62,.86) if 0 else (.5,-.45,-.9),4.6,'#ffe9c2',.9)
    lf=mat('golge',(.1,.3,.1),.9)
    for _ in range(620): # kadraj dışında ağaç dalı: yere yaprak gölgesi düşürür
        a=rng.choice([(-2.9,-3.2),(2.7,-3.9),(3.2,1.9),(-3.3,2.7),(-.9,-4.4)]); x,z=rng.gauss(a[0],.75),rng.gauss(a[1],.6); h=rng.uniform(5.2,6.2); sph(.13,lf,(x-h*.5/.9,-z+h*.45/.9,h),(1,.6,.1),8,(rng.uniform(-40,40),rng.uniform(-40,40),rng.uniform(0,360))).visible_camera=False
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGB'; sc.render.image_settings.color_depth='8'; sc.render.filepath=os.path.abspath(out); bpy.ops.render.render(write_still=True); print('BİTTİ',out)
