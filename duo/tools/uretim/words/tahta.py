# tahta parçaları: hücreler (h.png şeridi), çerçeve (cerceve.png), ıstaka (istaka.png)
import os
from ort import *
sc=reset(); what=sys.argv[1]; samp=int(sys.argv[2]); pw=int(sys.argv[3]); sc.cycles.samples=samp
def stone(name,c1,c2,rough=.42,coat=.35,sc_=3.2,bump=.08,emit=None,es=0,vein=None):
    m=M(name); tc=m.new('TexCoord'); n=m.new('TexNoise'); n.inputs['Scale'].default_value=sc_; n.inputs['Detail'].default_value=7; n.inputs['Distortion'].default_value=.9; m.link(tc.outputs['Object'],n.inputs[0]); r=m.new('ValToRGB'); e=r.color_ramp.elements; e[0].position=.30; e[1].position=.72; e[0].color=(*lin(c1),1); e[1].color=(*lin(c2),1); m.link(n.outputs[0],r.inputs[0]); m.set(col=r.outputs[0],rough=rough,coat=coat)
    if es: m.set(emit=r.outputs[0],es=es)
    b=m.new('Bump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=.02; m.link(n.outputs[0],b.inputs['Height']); m.link(b.outputs[0],m.b.inputs['Normal']); return m.m
brass=mat('brass',(1.0,.62,.24),.26,metal=1); 
if what=='h':
    # 8 hücre yan yana: boş, H2, H3, K2, K3, orta, yıldız, sürpriz yuvası(kapalı)
    C=[('#123f37','#1c5a4c'),('#2f86ad','#5cbfd8'),('#3b3fa0','#6a6fd6'),('#b05a6e','#e592a0'),('#b3372f','#ec7a4c'),('#8a5a18','#e0a446'),('#0d3a3c','#1a5a58')]
    zem=stone('zem','#0b2a26','#12403a',.55,.2)
    n=len(C); K=KY
    for i,(a,b) in enumerate(C):
        x=i*1.0
        # derz: zemin levhası, içine oyulmuş hücre
        S_=[(px_,py*K) for px_,py in rrect(1.0,1.0,.002,8)]; box(1.0,1.0*K,.03,zem,(x,0,-.16),bv=0)
        m=stone('c%d'%i,a,b,.30 if i else .42,.7 if i else .4,emit=1 if i else 0,es=.10 if i else 0)
        # oyuk: kenarı yükselen çerçeve + içeride cam/taş yüzey
        P=[(px_,py*K) for px_,py in rrect(.90,.90,.13,8)]; Q=[(px_,py*K) for px_,py in rrect(.965,.965,.15,8)]
        k=len(P); mesh('ust',[(p[0]+x,p[1],0) for p in S_]+[(p[0]+x,p[1],0) for p in Q],[(j,(j+1)%k,k+(j+1)%k,k+j) for j in range(k)],zem,smooth=False); v=[(p[0]+x,p[1],0) for p in Q]+[(p[0]+x,p[1],-.055) for p in P]; mesh('ovk',v,[(j,(j+1)%k,k+(j+1)%k,k+j) for j in range(k)],zem if not i else stone('k%d'%i,a,a,.35,.5))
        o=extr([(p[0]+x,p[1]) for p in P],.012,m,0); o.location.z=-.055
        # üst levha (delikli): ince kenar çizgisi
        R=[(px_+x,py*K) for px_,py in rrect(.975,.975,.16,8)]
        if i: tube([(p[0],p[1],.004) for p in R],.010,brass,cyclic=True,smooth=False)
    area((-4+n/2,5,8),4,(1,.90,.74),620,(n/2,0,0)).visible_glossy=False; area((n/2,-6,5),7,(1,.8,.62),120,(n/2,0,0)).visible_glossy=False; world('#90a0c8',.45)
    cam(n,1,pw*n,(n-1)/2,0,0); png(sc,look='None',ex=.1,vt='Standard'); go(sc,O+'/h.png')
if what=='c':
    # çerçeve: iç açıklık 10x10 (ekran birimi), dış ~11.1
    N=10.0; F=.36; wal=tex('dark_wood',.30,val=1.15,sat=1.1,bump=.3,tint=(1,.74,.52)); bam=tex('dark_wood',.5,val=2.6,sat=.9,bump=.15,tint=(1,.86,.56))
    ot=N/2+F
    def kiris(l,loc,rz):
        o=extr(None or [(-.5*F,0),(.5*F,0),(.5*F,.42),(.30*F,.56),(-.22*F,.56),(-.5*F,.30)],l,wal,.05); return o
    # dört kiriş: kutu + pah
    for sx in(-1,1): box(F,(N+2*F)*KY,.52,wal,(sx*(N/2+F/2),0,-.16),bv=.09,seg=5)
    for sy in(-1,1): box(N+.02,F*KY*1.0,.52,wal,(0,sy*(N/2+F/2)*KY,-.16),bv=.09,seg=5)
    # pirinç şeritler ve sedef baklavalar
    sed=pearl('sedef')
    for r_,rr in((N/2+.05,.022),(N/2+F-.07,.018)): tube([(x,y*KY,.372) for x,y in rrect(2*r_,2*r_,.05 if r_<N/2+.2 else .16,5)],rr,brass,cyclic=True,smooth=False)
    m=21; 
    for sd in range(4):
        for i in range(1,m):
            t=-N/2+N*i/m; q=N/2+F*.5+.0; x,y=[(t,q),(t,-q),(q,t),(-q,t)][sd]; big=i%3==0; s=.085 if big else .034
            mesh('dm',[(x-s,y*KY,.374),(x,(y-s)*KY,.374),(x+s,y*KY,.374),(x,(y+s)*KY,.374)],[(0,1,2,3)],sed if big else brass,smooth=False)
    # köşeler: pirinç köşebent + camgöbeği/pembe taş
    for sx in(-1,1):
        for sy in(-1,1):
            cx,cy_=sx*(N/2+F/2),sy*(N/2+F/2)*KY; box(F*1.12,F*1.12*KY,.16,brass,(cx,cy_,.27),bv=.06,seg=4); g=mat('gem%d%d'%(sx,sy),CY if sx<0 else PK,.08,coat=1,emit=CY if sx<0 else PK,es=.55); sph(.125,g,(cx,cy_,.42),(1,KY,.6),32); torus(.135,.022,brass,(cx,cy_,.44),n=40,k=8)
    area((-6,8,13),4,(1,.88,.70),2300); area((0,-9,7),8,(1,.8,.62),260); area((-9,0,3),3,(.2,.62,1),380); area((9,0,3),3,(1,.25,.55),380); world('#8090c8',.35)
    cam(10.9,10.9,pw,0,0,.2); png(sc,look='None',ex=.12,vt='Standard'); go(sc,O+'/cerceve.png')
if what=='i':
    # ıstaka: 7 taşlık yatak (taş eni 1), iki uçta bambu bağ
    L=7.9; wal=tex('dark_wood',.33,val=1.25,sat=1.1,bump=.3,tint=(1,.74,.52)); ic=tex('dark_wood',.22,val=.42,sat=.95,bump=.2,tint=(1,.76,.6)); bam=grain=None
    bm_=tex('dark_wood',.6,val=3.0,sat=.85,bump=.12,tint=(1,.84,.50)); rope=mat('rope',(.62,.40,.16),.7)
    box(L,1.42*KY,.18,wal,(0,0,-.22),bv=.09,seg=5); box(L-.36,1.10*KY,.05,ic,(0,.02,-.07),bv=.02,seg=2)
    for yy,r in((-.66*KY,.115),(.66*KY,.10)):
        cyl(r,L-.1,bm_,(-(L-.1)/2,yy,.02),(0,90,0),n=28)
        for i in range(-3,4): torus(r*1.02,.022,bm_,(i*1.13+.3*(yy>0),yy,.02),(0,90,0),n=28,k=8)
    for s in(-1,1):
        box(.30,1.52*KY,.36,wal,(s*(L/2-.12),0,-.2),bv=.09,seg=5)
        for yy,r in((-.66*KY,.115),(.66*KY,.10)):
            for q in range(4): torus(r*1.12,.026,rope,(s*(L/2-.42-q*.05),yy,.02),(0,90,0),n=24,k=8)
        g=mat('gm%d'%s,CY if s<0 else PK,.08,coat=1,emit=CY if s<0 else PK,es=.7); sph(.085,g,(s*(L/2-.12),0,.17),(1,KY,.7),28); torus(.10,.018,brass,(s*(L/2-.12),0,.17),n=32,k=8)
    area((-5,6,9),3,(1,.88,.70),900); area((0,-7,5),6,(1,.8,.62),140); area((-7,0,3),2,(.2,.62,1),120); area((7,0,3),2,(1,.25,.55),120); world('#8090c8',.35)
    cam(8.1,1.86,pw,0,0,0); png(sc,look='None',ex=.12,vt='Standard'); go(sc,O+'/istaka.png')
