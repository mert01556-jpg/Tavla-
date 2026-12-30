import sys; sys.path.insert(0,'/tmp/duo-uretim/v21-sonkat/py'); from kit import *
HIZ='hizli' in sys.argv; sifirla(); A=Ag()
W,Y0,Y1,H=1.8,-2.6,2.7,3.2
# döşeme, tavan (eğik çatı kirişleri), duvarlar
A.yuz('ahsap',[(-W,Y0,0),(W,Y0,0),(W,Y1,0),(-W,Y1,0)],[(-W/1.4,Y0/1.4),(W/1.4,Y0/1.4),(W/1.4,Y1/1.4),(-W/1.4,Y1/1.4)]); A.yuz('koyupetrol',[(-W,Y1,H),(W,Y1,H),(W,Y0,H),(-W,Y0,H)])
for y in (-1.6,-.5,.6,1.7): A.kutu('ceviz',0,y,H-.22,2*W,.16,.22,.015)
duvar(A,(-W,Y1),(-W,Y0),H,0,'kadife',tav=False); duvar(A,(W,Y0),(W,Y1),H,0,'kadife',tav=False); A.yuz('kadife',[(W,Y0,0),(-W,Y0,0),(-W,Y0,H),(W,Y0,H)])
# arka duvar: kemerli büyük pencere
w,z0,z1=1.35,.78,2.05; n=20; ark=[(w*math.cos(PI*i/n),Y1,z1+.82*math.sin(PI*i/n)) for i in range(n+1)]
A.yuz('koyupetrol',[(-W,Y1,0),(W,Y1,0),(W,Y1,z0),(-W,Y1,z0)][::-1][::-1]); A.yuz('koyupetrol',[(w,Y1,z0),(W,Y1,z0),(W,Y1,H),(w,Y1,H)]); A.yuz('koyupetrol',[(-W,Y1,z0),(-w,Y1,z0),(-w,Y1,H),(-W,Y1,H)])
for i in range(n): a,b=ark[i],ark[i+1]; A.yuz('koyupetrol',[a,(a[0],Y1,H),(b[0],Y1,H),b])
A.boru('pirinc',[(w+.03,Y1-.02,z0)]+[(p[0]*1.022,Y1-.02,p[2]+.02) for p in ark]+[(-w-.03,Y1-.02,z0)],.045,8); A.kutu('ahsap',0,Y1-.1,z0-.06,2*w+.3,.26,.06,.015)
for x in (-.45,.45): A.boru('kara',[(x,Y1+.02,z0),(x,Y1+.02,z1+.82*math.sqrt(1-(x/w)**2))],.017,6)
for z in (1.42,z1): A.boru('kara',[(-w,Y1+.02,z),(w,Y1+.02,z)],.017,6)
A.boru('kara',[(p[0]*.62,Y1+.02,z1+(p[2]-z1)*.62) for p in ark],.013,6)
# otelin tabelası: içeriden bakınca ters okunur
f=bpy.data.fonts.load(S+'/dl/font/limelight.ttf'); t=bpy.data.curves.new('t','FONT'); t.body='OTEL'; t.font=f; t.size=1.12; t.align_x='CENTER'; t.extrude=.05; t.bevel_depth=0; o=bpy.data.objects.new('t',t); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
def cev(v): return (-v[0]*.98,Y1+.75-v[2],1.40+v[1])
A.ekle('kara',[cev(v.co) for v in me.vertices],[tuple(reversed(p.vertices)) for p in me.polygons]); bpy.data.objects.remove(o)
t.extrude=0; t.fill_mode='NONE'; t.bevel_depth=.013; t.bevel_resolution=1; t.resolution_u=3; o=bpy.data.objects.new('t',t); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); A.ekle('isik_neon',[(lambda c:(c[0],c[1]-.09,c[2]))(cev(v.co)) for v in me.vertices],[tuple(p.vertices) for p in me.polygons],smooth=True); bpy.data.objects.remove(o)
for z in (1.34,2.26): A.boru('kara',[(-1.6,Y1+.86,z),(1.6,Y1+.86,z)],.02,6)
for x in (-1.1,0,1.1): A.boru('kara',[(x,Y1+.88,.2),(x,Y1+.88,2.6)],.02,6)
# mermer elektrik panoları: iki yanda; ibreler, bıçak şalterler, bakır baralar
def pano(s):
    x=s*(W-.05)
    with A.it(x,0,0,PI if s>0 else 0):
        for y in (-.2,1.02) if s<0 else (.2,-1.02):
            with A.it(0,y,0):
                A.kutu('eskipirinc',.02,0,.55,.05,1.06,2.0,.01); A.kutu('fildisi',.045,0,.60,.05,.96,1.9,.012)
                for k,(yy,zz) in enumerate([(-.26,2.18),(.26,2.18)]): A.torna('kara',.07,yy,zz,[(0,.05),(.12,.05),(.135,.035),(.14,0)],24,'x'); A.torna('krem',.071,yy,zz,[(.0001,.052),(.112,.052)],24,'x'); A.boru('nar',[(.126,yy,zz-.05),(.126,yy+.055,zz+.055)],.005,5)
                for j in range(4):
                    yy=-.33+j*.22; A.boru('bakir',[(.085,yy,.72),(.085,yy,1.92)],.011,6); 
                    for zz in (.86,1.42): A.kutu('pirinc',.085,yy,zz,.03,.05,.05,.006); A.kutu('pirinc',.085,yy,zz+.27,.03,.05,.05,.006); up=(j*7+int(zz*10))%3>0; A.boru('pirinc',[(.10,yy,zz+.03),(.115 if up else .26,yy,zz+(.30 if up else .19))],.012,6); q=(.13 if up else .30,yy,zz+(.36 if up else .22)); A.boru('kara',[(q[0]-.015,q[1],q[2]-.06),q],.02,8)
                A.kutu('pirinc',.075,0,2.34,.02,.5,.07,.006)
                for j in range(3): A.kure('isik_kirmizi' if j==0 else 'isik_yesil',.09,-.12+.12*j,1.98,.022,10,6)
pano(-1); pano(1)
# kablolar: panolardan tavana, tavandan masaya
r=np.random.default_rng(4)
for s in (-1,1):
    for k in range(6): y=-.7+k*.36; A.boru('kara',[(s*(W-.09),y,2.6),(s*(W-.12),y+.02,2.95),(s*(W-.35),y*.8,3.02+.02*k),(s*.5,y*.5,3.0),(s*.12,y*.2,3.06)],.016,6,False)
# asansör makarası: köşede dev volan
with A.it(-1.35,2.1,0,.5):
    A.torna('celik',0,0,.62,[(.50,-.06),(.56,-.06),(.56,.06),(.50,.06),(.50,-.06)],36,'y'); [A.boru('celik',[(0,0,.62),(.5*math.cos(a),0,.62+.5*math.sin(a))],.026,6) for a in np.linspace(0,2*PI,6,endpoint=False)]; A.torna('pirinc',0,-.1,.62,[(0,.0),(.09,.0),(.09,.2),(0,.2)],16,'y'); A.kutu('kara',0,.1,0,.5,.3,.42,.03)
with A.it(1.35,2.15,0,-.4): # sandalye yığını, bavul, kova
    A.kutu('nar',0,0,.02,.72,.3,.46,.03); A.kutu('eskipirinc',0,0,.5,.52,.26,.32,.025); A.kutu('ceviz',.03,0,.84,.4,.22,.2,.02)
# MASA: ceviz, pirinç kuşak, petrol deri; ortada mermer sigorta tablası
TZ=.80; tw,td=1.44,1.62
A.kutu('ahsap',0,0,TZ-.09,tw,td,.09,.02); A.boru('pirinc',[(-tw/2,-td/2-.004,TZ-.045),(tw/2,-td/2-.004,TZ-.045)],.016,8); A.boru('pirinc',[(-tw/2,td/2+.004,TZ-.045),(tw/2,td/2+.004,TZ-.045)],.016,8); A.boru('pirinc',[(-tw/2-.004,-td/2,TZ-.045),(-tw/2-.004,td/2,TZ-.045)],.016,8); A.boru('pirinc',[(tw/2+.004,-td/2,TZ-.045),(tw/2+.004,td/2,TZ-.045)],.016,8)
A.kutu('pirinc',0,0,TZ,tw-.10,td-.10,.004,.001); A.yuz('kadife',[(-tw/2+.06,-td/2+.06,TZ+.006),(tw/2-.06,-td/2+.06,TZ+.006),(tw/2-.06,td/2-.06,TZ+.006),(-tw/2+.06,td/2-.06,TZ+.006)])
for sx in (-1,1):
    for sy in (-1,1): A.torna('ahsap',sx*(tw/2-.12),sy*(td/2-.14),0,[(.035,0),(.045,.08),(.03,.14),(.05,.4),(.06,.6),(.04,.71)],12)
A.kutu('pirinc',0,0,TZ+.004,1.0,.50,.03,.012); A.kutu('fildisi',0,0,TZ+.028,.96,.46,.012,.004) # tabla
for i in range(8): # sekiz yatak
    x,y=(i%4-1.5)*.225,(.5-(i//4))*.215; A.torna('pirinc',x,y,TZ+.04,[(.082,0),(.082,.010),(.074,.014),(.066,.010),(.064,.002),(.0,.002)],24)
for s in (-1,1): # oyuncu yuvası + lamba rayı
    y=s*.42; A.torna('pirinc',0,y,TZ+.006,[(.135,0),(.135,.012),(.118,.02)],28); A.torna('fildisi',0,y,TZ+.006,[(.118,.0),(.118,.045),(.105,.055),(.085,.052),(.075,.02),(.0,.02)],28); A.torna('pirinc',0,y,TZ+.012,[(.07,0),(.07,.016),(.055,.018),(.05,.01),(0,.01)],20)
    yy=s*.655; A.kutu('ahsap',0,yy,TZ+.004,1.16,.135,.045,.012); A.kutu('pirinc',0,yy,TZ+.047,1.10,.09,.008,.003)
    for k in range(5): A.torna('pirinc',(k-2)*.222,yy,TZ+.055,[(.05,0),(.05,.03),(.043,.036),(.040,.03),(.0,.03)],18)
    A.boru('kara',[(0,y+s*.11,TZ+.02),(0,y+s*.15,TZ+.018),(0,yy-s*.06,TZ+.02)],.012,6)
# tepe lambası: masanın üstünde emaye abajur
A.boru('kara',[(0,.05,3.0),(0,.05,2.62)],.012,6); A.torna('petrol',0,.05,2.36,[(.36,0),(.35,.01),(.2,.12),(.09,.18),(.05,.26),(0,.27)],28); A.torna('beyaz',0,.05,2.355,[(.0,.17),(.09,.165),(.19,.11),(.345,.0)],28); A.kure('isik_tepe',0,.05,2.42,.065,14,8)
# partnerin sandalyesi
with A.it(0,1.22,0): A.kutu('ahsap',0,.0,.40,.50,.46,.06,.015); A.kutu('nar',0,-.01,.45,.44,.40,.05,.02); [A.boru('ahsap',[(a*.21,b*.19,.4),(a*.23,b*.21,0)],[.026,.018],8) for a in (-1,1) for b in (-1,1)]; [A.boru('ahsap',[(a*.21,.2,.44),(a*.22,.27,1.12)],.022,8) for a in (-1,1)]; A.kutu('ahsap',0,.265,.98,.46,.04,.16,.015); A.kutu('nar',0,.245,.62,.36,.04,.32,.015)
isk={'isik_neon':((1,.22,.16),13),'isik_kirmizi':((1,.1,.05),6),'isik_yesil':((.2,1,.5),4),'isik_tepe':((1,.8,.5),16)}; l=nesneler(A,isk)
# manzara (yalnız pişirme için hafif mavi ışık)
lamba('ay',.6,Y1+.5,2.6,26,(.45,.62,1),.4); lamba('nn',0,Y1+.55,1.75,40,(1,.24,.18),.35); lamba('tepe',0,.05,2.35,54,(1,.74,.42),.07); lamba('dolgu',0,-2.2,2.4,9,(.5,.8,.8),.5)
for s in (-1,1): lamba('pan',s*1.35,.3,2.75,13,(1,.66,.34),.08)
if HIZ: bak('on-cati',(0,-1.62,2.02),(0,.22,1.0),fov=44); sys.exit()
b=[o for o in l if 'isik' not in o.name]; import kit; kit.GOZ[:]=[(0,-1.62,2.02),(0,-2.1,1.75),(0,-1.2,1.6),(0,-.4,2.4),(-.6,-1.6,1.9),(.6,-1.6,1.9),(0,-1.0,1.3)]; ac(b); pisir('cati',b,1024,40,3.5); cevre('cati',0,0,1.25); aktar('cati',l)
