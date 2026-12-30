import sys; sys.path.insert(0,'/tmp/duo-uretim/v21-sonkat/py'); from kit import *
HIZ='hizli' in sys.argv; sifirla(); A=Ag(); W,Y0,Y1,H=1.7,-2.4,1.6,3.0
A.yuz('dama',[(-W,Y0,0),(W,Y0,0),(W,Y1,0),(-W,Y1,0)]); A.yuz('tavan',[(-W,Y1,H),(W,Y1,H),(W,Y0,H),(-W,Y0,H)]); duvar(A,(-W,Y1),(-W,Y0),H); duvar(A,(W,Y0),(W,Y1),H); duvar(A,(-W,Y0),(W,Y0),H)
# arka duvar: yuvarlak kasa ağzı (r .78, merkez 1.5)
R,Z=.80,1.52; n=40; q=[(R*math.cos(2*PI*i/n),Y1,Z+R*math.sin(2*PI*i/n)) for i in range(n)]
def ker(p): m=max(abs(p[0])/W,abs(p[2]-Z)/((H-Z) if p[2]>Z else Z)); return (p[0]/m,Y1,Z+(p[2]-Z)/m)
for i in range(n): a,b=q[i],q[(i+1)%n]; A.yuz('ahsap',[a,b,ker(b),ker(a)])
for x,z in ((-W,H),(W,H),(W,0),(-W,0)): pass
A.profil('ahsap',(W,Y1,0),(-W,Y1,0),SUPURGE); A.profil('fildisi',(W,Y1,H),(-W,Y1,H),KORNIS)
A.torna('pirinc',0,Y1,Z,[(.80,.0),(.80,-.05),(.86,-.09),(.98,-.09),(1.03,-.05),(1.03,0)],48,'y'); [A.kure('celik',.92*math.cos(a),Y1-.09,Z+.92*math.sin(a),.032,10,6) for a in np.linspace(0,2*PI,16,endpoint=False)]
A.torna('celik',0,Y1,Z,[(.80,-.02),(.80,.16),(.74,.17),(.74,.28),(.70,.29),(.70,.75)][::-1],48,'y'); A.torna('nar',0,Y1,Z,[(.0001,.74),(.70,.74)],32,'y') # iç
A.kutu('kadife',0,Y1+.44,Z-.44,.9,.46,.10,.02) if 0 else A.yuz('kadife',[(-.62,Y1+.26,Z-.34),(.62,Y1+.26,Z-.34),(.62,Y1+.74,Z-.34),(-.62,Y1+.74,Z-.34)]); A.kutu('pirinc',0,Y1+.25,Z-.37,1.28,.03,.05,.008)
for s in (-1,1): # iki sigorta yatağı
    A.torna('pirinc',s*.27,Y1+.48,Z-.335,[(.13,0),(.13,.03),(.11,.045),(.085,.04),(.08,.01),(0,.01)],24)
# yanlarda deri koltuk, dosya dolabı, saat
with A.it(-1.28,.95,0,0): A.kutu('ahsap',0,0,0,.56,.5,1.25,.015); [ (A.kutu('ceviz',.0,-.252,.08+.29*k,.48,.012,.25,.006),A.kutu('pirinc',0,-.265,.19+.29*k,.12,.02,.03,.005)) for k in range(4)]; A.kutu('fildisi',.0,0,1.25,.3,.22,.05,.01); A.kutu('nar',.02,.01,1.30,.28,.2,.045,.008)
with A.it(1.30,1.0,0,0): A.torna('pirinc',0,0,0,[(.0,.0),(.17,0),(.17,.02),(.03,.05),(.02,.1),(.02,1.45),(.03,1.47),(0,1.47)],18); A.torna('petrol',0,0,1.42,[(.24,0),(.13,.26),(.125,.26),(.235,0)],22); A.kure('isik_ayak',0,0,1.50,.055,12,8)
aplik(A,-1.36,Y1,2.0,-PI/2); aplik(A,1.36,Y1,2.0,-PI/2)
# ön masa: iki mühürlük
A.kutu('ahsap',0,-.55,.80,1.7,.72,.07,.02); A.boru('pirinc',[(-.85,-.914,.835),(.85,-.914,.835)],.014,8); A.yuz('kadife',[(-.78,-.86,.873),(.78,-.86,.873),(.78,-.24,.873),(-.78,-.24,.873)]); A.kutu('ahsap',0,-.45,0,1.5,.46,.8,.02); 
for s in (-1,1): A.kutu('pirinc',s*.40,-.55,.873,.50,.40,.008,.003); A.kutu('fildisi',s*.40,-.55,.879,.46,.36,.006,.002)
l=nesneler(A,{'isik_abajur':((1,.58,.24),7),'isik_ayak':((1,.7,.4),12)}); lamba('kasaic',0,Y1+.4,Z+.45,15,(1,.72,.38),.08); lamba('kasaic2',0,Y1+.1,Z+.1,5,(1,.8,.5),.1); lamba('m',0,-.9,2.5,30,(1,.76,.48),.2); lamba('ay',1.30,1.0,1.56,10,(1,.7,.4),.05)
for s in (-1,1): lamba('ap',s*1.36,Y1-.17,2.18,14,(1,.56,.24),.06)
if HIZ: bak('on-kasa',(0,-1.95,1.92),(0,1.6,1.28),fov=44); sys.exit()
b=[o for o in l if 'isik' not in o.name]; import kit; kit.GOZ[:]=[(0,-1.95,1.92),(0,-1.6,1.6),(-.7,-1.4,1.7),(.7,-1.4,1.7),(0,-1.2,2.2),(0,0,1.5)]; ac(b); pisir('kasa',b,768,40,3); cevre('kasa',0,-.3,1.3); aktar('kasa',l)
