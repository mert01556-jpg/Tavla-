import sys; sys.path.insert(0,'/tmp/duo-uretim/v21-sonkat/py'); from kit import *
HIZ='hizli' in sys.argv; sifirla(); A=Ag(); W,Y0,Y1,H=2.3,-3.2,3.0,3.9; r=np.random.default_rng(7)
A.yuz('dama',[(-W,Y0,0),(W,Y0,0),(W,Y1,0),(-W,Y1,0)]); A.yuz('tavan',[(-W,Y1,H),(W,Y1,H),(W,Y0,H),(-W,Y0,H)])
duvar(A,(-W,Y1),(-W,Y0),H); duvar(A,(W,Y0),(W,Y1),H); duvar(A,(W,Y1),(-W,Y1),H); duvar(A,(-W,Y0),(W,Y0),H)
A.ekle('hali',[(s*.62,y,.012) for y in (-3.1,1.55) for s in (-1,1)],[(0,1,3,2)],[(0,-3.1/1.9),(1,-3.1/1.9),(0,1.55/1.9),(1,1.55/1.9)])
# sütunlar: petrol mermer görünümlü, pirinç başlıklı
for x in (-1.72,1.72):
    for y in (2.72,): A.torna('petrol',x,y,0,[(.0,0),(.24,0),(.24,.10),(.20,.14),(.19,.2),(.165,3.1),(.19,3.2)],24); A.torna('pirinc',x,y,0,[(.20,.14),(.21,.17),(.195,.2)],24); [A.torna('pirinc',x,y,3.0+k*.16,[(.17+.03*k,0),(.20+.03*k,.04),(.20+.03*k,.13),(.18+.03*k,.16)],24) for k in range(5)]
# anahtar dolabı
kx,ky,kz=1.18,Y1-.16,1.20; n,m=7,4; w=2*kx/n; hh=.235
A.kutu('ahsap',0,Y1-.07,kz-.1,2*kx+.24,.14,m*hh+.34,.02); A.kutu('ahsap',0,ky-.03,kz-.13,2*kx+.34,.28,.07,.015); A.kutu('ahsap',0,ky-.03,kz+m*hh+.02,2*kx+.34,.28,.08,.02); A.kutu('pirinc',0,ky-.17,kz+m*hh+.045,2*kx+.2,.012,.03,.003)
for i in range(n+1): A.kutu('ahsap',-kx+i*w,ky,kz-.06,.022,.2,m*hh+.08)
for j in range(m+1): A.kutu('ahsap',0,ky,kz+j*hh-.012,2*kx,.2,.022)
A.yuz('kadife',[(-kx,Y1-.139,kz),(kx,Y1-.139,kz),(kx,Y1-.139,kz+m*hh),(-kx,Y1-.139,kz+m*hh)])
for i in range(n):
    for j in range(m):
        x=-kx+(i+.5)*w; z=kz+j*hh
        if r.random()<.78: yy=ky-.09; A.torna('pirinc',x,yy,z+.17,[(.018,-.004),(.026,0),(.018,.004)],10,'-y'); A.boru('pirinc',[(x,yy,z+.15),(x,yy,z+.07)],.0055,6); A.kutu('pirinc',x+.012,yy,z+.07,.02,.006,.022); A.kutu('nar' if (i+j)%5==0 else 'fildisi',x-.03,yy+.002,z+.09,.03,.006,.05,.004); A.torna('pirinc',x,yy+.07,z+.19,[(.006,0),(.006,.07)],6,'-y')
        if r.random()<.4: A.kutu('krem',x+.02,ky+.02,z+.004,.13,.1,.012); A.kutu('fildisi',x-.01,ky+.02,z+.017,.12,.09,.008)
# saat ve otel adı
A.torna('pirinc',0,Y1-.05,2.86,[(.30,-.0),(.30,.05),(.26,.07),(.245,.05)],36,'-y'); A.torna('krem',0,Y1-.06,2.86,[(.0001,.03),(.25,.03)][::-1],36,'-y')
for i in range(12): a=2*PI*i/12; A.boru('kara',[(.205*math.sin(a),Y1-.094,2.86+.205*math.cos(a)),(.23*math.sin(a),Y1-.094,2.86+.23*math.cos(a))],.006 if i%3 else .010,5)
for s in (-1,1): # kanat: pervane
    for k in range(7): a=.12+k*.17; R=1.02-.075*k; A.boru('pirinc',[(s*.32*math.cos(a),Y1-.05,2.86+.32*math.sin(a)),(s*R*math.cos(a*.8),Y1-.04,2.86+R*math.sin(a*.8)*.62)],[.017,.008],6)
f=bpy.data.fonts.load(S+'/dl/font/limelight.ttf'); t=bpy.data.curves.new('t','FONT'); t.body='PERVANE  OTELİ'; t.font=f; t.size=.235; t.align_x='CENTER'; t.extrude=.018; t.bevel_depth=.004; o=bpy.data.objects.new('t',t); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); A.ekle('pirinc',[(v.co[0],Y1-.24-v.co[2],2.315+v.co[1]) for v in me.vertices],[tuple(p.vertices) for p in me.polygons]); bpy.data.objects.remove(o); A.kutu('koyupetrol',0,Y1-.13,2.25,2.3,.16,.30,.02)
# BANKO: yuvarlak köşeli, nervürlü ceviz, pirinç kuşaklı, mermer üst
by,bw,bd=1.55,1.22,.36
A.kutu('ahsap',0,by,.0,2*bw,2*bd,1.02,.05); A.kutu('fildisi',0,by,1.02,2*bw+.12,2*bd+.12,.055,.02); 
for i in range(17): x=-bw+.1+i*(2*bw-.2)/16; A.torna('ahsap',x,by-bd-.004,.16,[(.045,0),(.045,.76)],10)
for z in (.12,.92): A.kutu('pirinc',0,by-bd-.012,z,2*bw+.02,.07,.03,.008)
A.kutu('pirinc',0,by-bd-.05,.44,.62,.03,.26,.02); A.kutu('koyupetrol',0,by-bd-.068,.46,.56,.012,.22,.01); 
A.kutu('nar',-.62,by-.02,1.075,.44,.32,.035,.008); A.kutu('fildisi',-.62,by-.02,1.108,.42,.30,.012,.004); A.boru('kara',[(-.45,by-.1,1.13),(-.34,by-.02,1.145)],.007,6) # defter ve kalem
A.torna('ahsap',.02,by-.12,1.075,[(.0,0),(.085,0),(.085,.018),(0,.018)],22) # zil altlığı
with A.it(.80,by+.02,1.075): A.torna('pirinc',0,0,0,[(.0,0),(.10,0),(.10,.015),(.02,.03),(.012,.05),(.012,.30)],18); A.torna('petrol',0,0,.27,[(.155,0),(.09,.13),(.085,.13),(.15,0)],22); A.kure('isik_masa',0,0,.31,.04,12,8)
# palmiye, koltuk, bavul arabası
def palm(x,y):
    A.torna('pirinc',x,y,0,[(.0,0),(.17,0),(.2,.08),(.21,.3),(.19,.32),(.0,.29)],20)
    for k in range(9):
        a=k*2*PI/9+.3; L=.75+.12*(k%3); P=[(x+math.cos(a)*L*u,y+math.sin(a)*L*u,.32+1.25*math.sin(u*1.9)*(1 if k%2 else .84)) for u in np.linspace(0,1,7)]; A.boru('ceviz',P,[.014,.013,.011,.009,.007,.005,.003],5)
        for i in range(2,7):
            for s in (-1,1): p=np.array(P[i]); d=np.array([math.cos(a+s*.95),math.sin(a+s*.95),-.42]); l=.34*(1.05-abs(i-4)*.14); n2=np.array([-d[1],d[0],0])*.024; q=p+d*l; v=[tuple(p),tuple(p+d*l*.5+n2),tuple(q),tuple(p+d*l*.5-n2)]; A.yuz('petrol',v); A.yuz('petrol',v[::-1])
palm(-1.86,1.35); palm(1.9,1.2)
for s in (-1,1):
    with A.it(s*1.62,-.35,0,-s*.55 if 0 else (PI/2 if s<0 else -PI/2)): A.kutu('nar',0,0,.12,.78,.72,.30,.07); A.kutu('nar',0,.30,.2,.78,.2,.72,.08); [A.kutu('nar',q*.36,-.02,.2,.17,.74,.42,.07) for q in (-1,1)]; A.kutu('ahsap',0,0,.03,.74,.68,.1,.02)
# avize
A.boru('pirinc',[(0,.2,H),(0,.2,3.35)],.014,8); A.torna('pirinc',0,.2,3.18,[(.0,0),(.36,.0),(.40,.03),(.40,.07),(.05,.1),(.03,.18)],30); A.torna('isik_avize',0,.2,3.05,[(.001,0),(.13,.012),(.25,.05),(.33,.12)],30)
isk={'isik_masa':((1,.76,.44),14),'isik_avize':((1,.78,.48),5.5),'isik_abajur':((1,.58,.24),7)}
aplik(A,-W,.6,2.1,0); aplik(A,W,.6,2.1,PI); aplik(A,-W,-1.5,2.1,0); aplik(A,W,-1.5,2.1,PI)
l=nesneler(A,isk); lamba('avize',0,.2,2.95,95,(1,.74,.42),.2); lamba('avu',0,.2,3.5,22,(1,.74,.42),.2); lamba('masa',.8,by+.02,1.40,9,(1,.7,.4),.04)
for s in (-1,1): lamba('ap',s*(W-.17),.6,2.28,17,(1,.56,.24),.06); lamba('ap',s*(W-.17),-1.5,2.28,17,(1,.56,.24),.06); lamba('dol',s*.75,Y1-.55,2.2,10,(1,.66,.34),.06)
if HIZ: bak('on-lobi',(0,-2.35,1.62),(0,1.9,1.62),fov=40); sys.exit()
b=[o for o in l if 'isik' not in o.name]; import kit; kit.GOZ[:]=[(0,-2.95,1.62),(0,-2.0,1.62),(0,-.85,1.52),(-.8,-1.6,1.9),(.8,-1.6,1.9),(0,-.5,2.2)]; ac(b); pisir('lobi',b,1024,36,3); cevre('lobi',0,0,1.5); aktar('lobi',l)
