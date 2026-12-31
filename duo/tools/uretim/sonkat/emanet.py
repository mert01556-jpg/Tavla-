# Emanet odası (Saatli Bavul): raflar dolusu bavul, uzun masa, arkada emanet gişesi ve dev saat. Masa üstü z=.84; masa y -.66..1.80, x ±.60
import sys; sys.path.insert(0,'/tmp/duo-uretim/v21-sonkat/py'); from kit import *
HIZ='hizli' in sys.argv; sifirla(); A=Ag(); W,Y0,Y1,H=2.0,-2.4,3.4,3.4; r=np.random.default_rng(21)
A.yuz('dama',[(-W,Y0,0),(W,Y0,0),(W,Y1,0),(-W,Y1,0)]); A.yuz('tavan',[(-W,Y1,H),(W,Y1,H),(W,Y0,H),(-W,Y0,H)])
duvar(A,(-W,Y1),(-W,Y0),H,0,'kadife',tav=False); duvar(A,(W,Y0),(W,Y1),H,0,'kadife',tav=False); duvar(A,(W,Y1),(-W,Y1),H); duvar(A,(-W,Y0),(W,Y0),H)
RENK=['nar','ceviz','petrol','eskipirinc','lacivert','bakir','krem']
def bavul(x,y,z,w,d,h,a=0): # d: derinlik; ön -Y
    c=RENK[r.integers(len(RENK))]; k='ceviz' if c!='ceviz' else 'kara'
    with A.it(x,y,z,a):
        A.kutu(c,0,0,0,w,d,h,.022); [A.kutu(k,s*w*.28,0,-.0015,.035,d+.008,h+.004) for s in (-1,1)]
        for s in (-1,1): A.kutu('pirinc',s*w*.28,-d/2-.006,h*.62-.02,.040,.010,.036); [A.kutu('pirinc',s*(w/2-.022),-d/2+.016,zz,.050,.046,.034) for zz in (h-.032,)]
        if r.random()<.55: A.boru(k,[(-.05,-d/2-.004,h*.42),(-.04,-d/2-.030,h*.42),(.04,-d/2-.030,h*.42),(.05,-d/2-.004,h*.42)],.009,4,False)
        if r.random()<.6: A.kutu('fildisi',w*.10,-d/2-.012,h*.12,.05,.003,.075)
L=4.4
for s in (-1,1): # yan raflar
    with A.it(s*(W-.24),1.10,0,PI/2 if s<0 else -PI/2):
        for q in range(6): A.kutu('ahsap',-L/2+q*L/5,0,0,.05,.46,2.62)
        for z in (.10,.78,1.42,2.04,2.58): A.kutu('ahsap',0,0,z,L,.46,.035); A.kutu('pirinc',0,-.234,z+.006,L,.006,.022)
        for j,z in enumerate((.135,.815,1.455,2.075,2.615)):
            for q in range(5):
                x=-L/2+(q+.5)*L/5; h=0
                while h<.30 and r.random()<(.93 if h==0 else .72): hh=r.uniform(.16,.25); w=r.uniform(.50,.76); bavul(x+r.uniform(-.03,.03),.01+r.uniform(-.02,.02),z+h,w,.36,hh,r.uniform(-.05,.05)); h+=hh+.003
# ARKA: emanet gişesi
A.kutu('ahsap',0,Y1-.28,0,2.5,.56,1.02,.02); A.kutu('fildisi',0,Y1-.30,1.02,2.62,.66,.05,.015); A.kutu('pirinc',0,Y1-.62,1.03,2.58,.012,.03,.004)
for k in range(4): x=(k-1.5)*.60; A.kutu('ceviz',x,Y1-.565,.14,.50,.014,.72,.01); A.torna('pirinc',x,Y1-.572,.50,[(.0,.02),(.04,.018),(.06,.0)],16,'-y')
for i in range(-11,12):
    if abs(i)>2: A.boru('pirinc',[(i*.105,Y1-.40,1.07),(i*.105,Y1-.40,1.62)],.010,5,False)
for z in (1.62,1.35): [A.boru('pirinc',[(s*.28,Y1-.40,z),(s*1.22,Y1-.40,z)],.014,6) for s in (-1,1)]
A.boru('pirinc',[(-.29,Y1-.40,1.07)]+[(-.29*math.cos(a),Y1-.40,1.50+.24*math.sin(a)) for a in np.linspace(0,PI,11)]+[(.29,Y1-.40,1.07)],.020,8)
with A.it(-.80,Y1-.36,1.07): A.torna('pirinc',0,0,0,[(.0,0),(.07,0),(.075,.02),(.06,.05),(.02,.065),(.012,.08),(0,.08)],18) # zil
with A.it(.80,Y1-.34,1.07): bavul(0,0,0,.46,.26,.16,.2)
f=bpy.data.fonts.load(S+'/dl/font/limelight.ttf'); t=bpy.data.curves.new('t','FONT'); t.body='EMANET'; t.font=f; t.size=.25; t.align_x='CENTER'; t.extrude=.016; t.bevel_depth=.003; o=bpy.data.objects.new('t',t); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); A.kutu('koyupetrol',0,Y1-.10,1.72,1.7,.12,.32,.02); A.ekle('altin',[(v.co[0],Y1-.175-v.co[2],1.795+v.co[1]) for v in me.vertices],[tuple(p.vertices) for p in me.polygons]); bpy.data.objects.remove(o)
A.torna('pirinc',0,Y1-.02,2.52,[(.43,-.0),(.43,.07),(.40,.10),(.36,.11),(.345,.07)],44,'-y'); A.torna('krem',0,Y1-.04,2.52,[(.0001,.03),(.35,.03)][::-1],44,'-y') # saat; akrep ve yelkovanı oyun koyar
for i in range(12): a=2*PI*i/12; A.boru('kara' if i else 'nar',[(.285*math.sin(a),Y1-.076,2.52+.285*math.cos(a)),(.325*math.sin(a),Y1-.076,2.52+.325*math.cos(a))],.008 if i%3 else .014,5)
aplik(A,-1.10,Y1,2.15,-PI/2); aplik(A,1.10,Y1,2.15,-PI/2)
# MASA
TZ=.80; MW,MY0,MY1=.60,-.70,1.82; MD=(MY1-MY0); MC=(MY0+MY1)/2
A.kutu('ahsap',0,MC,TZ-.09,2*MW,MD,.13,.03); A.kutu('pirinc',0,MC,TZ-.045,2*MW+.012,MD+.012,.022,.004)
A.kutu('pirinc',0,MC,TZ+.036,2*MW-.12,MD-.12,.006,.001); A.yuz('bordo',[(-MW+.075,MY0+.075,TZ+.0435),(MW-.075,MY0+.075,TZ+.0435),(MW-.075,MY1-.075,TZ+.0435),(-MW+.075,MY1-.075,TZ+.0435)])
for sx in (-1,1):
    for y in (MY0+.18,MC,MY1-.18): A.torna('ahsap',sx*(MW-.12),y,0,[(.035,0),(.05,.08),(.032,.14),(.055,.4),(.065,.6),(.05,.71)],10)
# yerde bavullar
for x,y in ((-1.25,-1.1),(1.28,-1.0)): bavul(x,y,0,.62,.36,.26,.3*x); bavul(x,y+.01,.263,.50,.30,.19,-.2*x)
isk={'isik_abajur':((1,.58,.24),7)}; l=nesneler(A,isk)
for y,g in ((-.05,48),(1.25,62)): lamba('tepe',0,y,2.42,g,(1,.75,.44),.07)
for s in (-1,1): lamba('ap',s*1.10,Y1-.17,2.33,13,(1,.56,.24),.06); lamba('raf',s*.9,1.2,3.05,20,(1,.72,.44),.25); lamba('raf2',s*.85,.0,.35,5,(.4,.75,.75),.3)
lamba('gise',0,Y1-.75,2.0,10,(1,.76,.48),.08); lamba('dolgu',0,-2.1,2.6,10,(.8,.8,.7),.5)
if HIZ: bak('on-emanet',(0,-1.95,2.45),(0,.75,1.0),fov=50); sys.exit()
b=[o for o in l if 'isik' not in o.name]; import kit; kit.GOZ[:]=[(0,-1.95,2.45),(0,-2.1,1.75),(0,-1.2,1.6),(0,-.4,2.3),(-.5,-1.6,1.9),(.5,-1.6,1.9),(0,-1.0,1.3)]; ac(b); pisir('emanet',b,1024,40,3); cevre('emanet',0,.3,1.4); aktar('emanet',l)
