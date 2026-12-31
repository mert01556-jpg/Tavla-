import sys; sys.path.insert(0,'/tmp/duo-uretim/v21-sonkat/py'); from kit import *
HIZ='hizli' in sys.argv; sifirla(); A=Ag(); W,Y0,Y1,H=1.75,-2.6,1.7,3.6; r=np.random.default_rng(5)
A.yuz('fayans',[(-W,Y0,0),(W,Y0,0),(W,Y1,0),(-W,Y1,0)]); A.yuz('krem',[(-W,Y1,H),(W,Y1,H),(W,Y0,H),(-W,Y0,H)])
for a,b in (((-W,Y1),(-W,Y0)),((W,Y0),(W,Y1)),((-W,Y0),(W,Y0))): duvar(A,a,b,H,0,'fayans',tav=False)
# kaydırak ağzı: arka duvarda, yüksekte; dışarı taşan eğimli oluk
R,Z=.50,2.45; n=32; q=[(R*math.cos(2*PI*i/n),Y1,Z+R*math.sin(2*PI*i/n)) for i in range(n)]
def ker(p): m=max(abs(p[0])/W,abs(p[2]-Z)/((H-Z) if p[2]>Z else Z)); return (p[0]/m,Y1,Z+(p[2]-Z)/m)
for i in range(n): A.yuz('fayans',[q[i],q[(i+1)%n],ker(q[(i+1)%n]),ker(q[i])])
A.torna('pirinc',0,Y1,Z,[(.50,.02),(.50,-.06),(.55,-.08),(.61,-.05),(.61,0)],36,'y'); A.torna('celik',0,Y1,Z,[(.50,0),(.47,.5),(.46,1.6)][::-1],32,'y',smooth=True)
def oluk(): # yarım boru: ağızdan sepete doğru
    v=[]; m=9; k=12
    for i in range(k+1):
        t=i/k; y=Y1-.02-t*.62; z=Z-.02-.52*t**1.35; 
        for j in range(m+1): a=PI+PI*j/m; v.append((.47*math.cos(a),y,z+.47*math.sin(a)*.95))
    A.ekle('celik',v,[(i*(m+1)+j,i*(m+1)+j+1,(i+1)*(m+1)+j+1,(i+1)*(m+1)+j) for i in range(k) for j in range(m)]+[(i*(m+1)+j,(i+1)*(m+1)+j,(i+1)*(m+1)+j+1,i*(m+1)+j+1) for i in range(k) for j in range(m)],smooth=True)
oluk(); A.boru('pirinc',[(-.47,Y1-.02,Z-.02),(-.47,Y1-.64,Z-.54)],.03,8); A.boru('pirinc',[(.47,Y1-.02,Z-.02),(.47,Y1-.64,Z-.54)],.03,8)
A.kutu('petrol',0,Y1-.03,3.13,1.15,.05,.22,.015); A.kutu('pirinc',0,Y1-.05,3.15,1.09,.03,.18,.01) # tabela yeri
# sepet: tekerlekli büyük bez arabası
sx,sy,sz=.98,.74,.62; cy=.42
for s in (-1,1): A.kutu('eskipirinc',s*sx/2,cy,.16,.05,sy,sz,.012); A.kutu('eskipirinc',0,cy+s*sy/2,.16,sx,.05,sz,.012)
A.kutu('eskipirinc',0,cy,.16,sx,sy,.04,.01); [A.boru('ceviz',[(-sx/2-.02,cy+s*(sy/2+.02),.16+sz),(sx/2+.02,cy+s*(sy/2+.02),.16+sz)],.034,8) for s in (-1,1)]; [A.boru('ceviz',[(s*(sx/2+.02),cy-sy/2-.02,.16+sz),(s*(sx/2+.02),cy+sy/2+.02,.16+sz)],.034,8) for s in (-1,1)]
for z in (.30,.45,.60): A.kutu('ceviz',0,cy-sy/2-.028,z,sx-.04,.012,.03,.004)
for a in (-1,1):
    for b in (-1,1): A.torna('kara',a*.40,cy+b*.30,.085,[(0,-.03),(.08,-.03),(.085,0),(.08,.03),(0,.03)],16,'x')
# sepetin içi: buruşuk çarşaf yığını (iki tümsek)
g=22; v=[]; 
for i in range(g+1):
    for j in range(g+1): x=(i/g-.5)*(sx-.06); y=cy+(j/g-.5)*(sy-.06); u=abs(i/g-.5)*2; w=abs(j/g-.5)*2; v.append((x,y,.62+.20*(1-u**3)*(1-w**3)+.05*math.sin(x*17+y*9)*math.cos(y*21-x*5)+.03*math.sin(x*37+1)*math.sin(y*31)))
A.ekle('beyaz',v,[(i*(g+1)+j,(i+1)*(g+1)+j,(i+1)*(g+1)+j+1,i*(g+1)+j+1) for i in range(g) for j in range(g)],smooth=True)
# askıda pijamalar ve çarşaflar
def ip(y,z,x0=-W,x1=W): A.boru('krem',[(x0,y,z+.05),(x0*.5,y,z),(0,y,z-.02),(x1*.5,y,z),(x1,y,z+.05)],.008,5,False)
def bez(mat,x,y,z,w,h,f=9,dal=.03):
    k=14; m=6; v=[(x+(i/k-.5)*w,y+dal*math.sin(i/k*f+x*7)*(.4+.6*j/m)+.012,z-h*j/m-.02*math.sin(i/k*PI)*(j/m)) for i in range(k+1) for j in range(m+1)]; F=[(i*(m+1)+j,(i+1)*(m+1)+j,(i+1)*(m+1)+j+1,i*(m+1)+j+1) for i in range(k) for j in range(m)]; A.ekle(mat,v,F+[tuple(reversed(f)) for f in F],smooth=True)
def pijama(mat,x,y,z,o=.62): 
    bez(mat,x,y,z,.46*o,.62*o,8,.02); 
    for s in (-1,1): bez(mat,x+s*.31*o,y,z-.02,.2*o,.40*o,4,.02); A.kure('beyaz',x,y-.03,z-.15*o,.012,8,5)
    for k in range(3): A.kure('beyaz',x,y-.035,z-(.14+.16*k)*o,.012,8,5)
ip(1.15,3.02,-W,-.72); ip(1.15,3.02,.72,W); pijama('lacivert',-1.22,1.15,3.0,.9); pijama('nar',1.22,1.15,3.0,.9); ip(.1,2.72,-W,-.8); ip(.1,2.72,.8,W); bez('beyaz',-1.36,.1,2.70,.62,1.0); bez('krem',1.34,.1,2.70,.6,.9)
# kazan ve borular
with A.it(-1.28,1.18,0): A.torna('bakir',0,0,0,[(.0,.0),(.34,.0),(.36,.1),(.36,.95),(.30,1.08),(.12,1.18),(.08,1.24),(0,1.24)],26); [A.torna('pirinc',0,0,z,[(.365,-.02),(.38,0),(.365,.02)],26) for z in (.14,.92)]; A.boru('bakir',[(0,0,1.2),(0,0,2.1),(.0,.3,2.2),(.0,.5,2.2)],.06,10); A.torna('kara',0,-.35,.4,[(0,.03),(.13,.03),(.15,0)],20,'-y'); A.kutu('isik_kor',0,-.372,.36,.13,.02,.06,.004)
with A.it(1.30,1.22,0): A.kutu('krem',0,0,0,.62,.52,.84,.03); A.torna('celik',0,-.262,.42,[(.0,.0),(.17,.0),(.20,.03),(.22,0)],26,'-y'); A.kutu('beyaz',0,0,.86,.50,.42,.10,.03); A.kutu('lacivert',0,0,.96,.46,.40,.08,.03); A.kutu('beyaz',.02,0,1.04,.46,.38,.09,.03)
A.torna('pirinc',0,-.1,3.32,[(.24,0),(.10,.10),(.02,.12),(.02,.28)],20); A.kure('isik_tepe',0,-.1,3.32,.075,12,8)
l=nesneler(A,{'isik_tepe':((1,.86,.6),14),'isik_kor':((1,.35,.08),9)}); lamba('t',0,-.1,3.2,95,(1,.84,.6),.1); lamba('kay',0,Y1+.9,Z+.2,12,(1,.6,.3),.1); lamba('kor',-1.28,.7,.42,4,(1,.4,.1),.05); lamba('on',0,-2.2,2.0,14,(.6,.85,.95),.6)
if HIZ: bak('on-camasir',(0,-2.45,1.75),(0,1.2,1.62),fov=42); sys.exit()
b=[o for o in l if 'isik' not in o.name]; import kit; kit.GOZ[:]=[(0,-2.45,1.75),(-.6,-1.8,1.8),(.6,-1.8,1.8),(0,-1.2,1.4),(0,-1.4,2.4)]; ac(b); pisir('camasir',b,640,40,3.5); cevre('camasir',0,-.6,1.6); aktar('camasir',l)
