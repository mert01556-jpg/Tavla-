from ort import *
samp,px=int(sys.argv[1]),int(sys.argv[2]); only=sys.argv[3] if len(sys.argv)>3 else ''; sc=reset(); sc.cycles.samples=samp
gold=mat('gold',(1.0,.62,.18),.18,metal=1,coat=.5); gy=mat('gy',(1.0,.60,.10),.16,coat=1,emit=GO,es=.35); red=mat('red',(.80,.03,.10),.18,coat=1); siy=mat('siy',(.035,.03,.07),.16,coat=1); gri=mat('gri',(.75,.78,.85),.2,metal=1); bey=mat('bey',(.95,.92,.85),.35,coat=.4); pk=mat('pk',(.95,.16,.42),.18,coat=1,emit=PK,es=.18); cy=mat('cy',(.06,.50,.95),.18,coat=1,emit=CY,es=.2); kum=mat('kum',(1.0,.66,.22),.6,emit=GO,es=.35); cam_=glass('cam',(.7,.92,1.0)) ; wal=tex('dark_wood',.8,val=1.5,sat=1.1,bump=.2,tint=(1,.74,.5)); mor=mat('mor',(.30,.10,.62),.55); fit=mat('fit',(.6,.45,.25),.8); isi=glow('isi',(1,.6,.2),9)
buzm=mat('buzm',(.45,.82,1.0),.08,coat=1,emit=(.25,.7,1),es=.38,trans=.35,ior=1.3); bul=mat('bul',(1.0,.80,.42),.5,sss=.3,emit=GO,es=.35); bul2=mat('bul2',(1.0,.93,.78),.5,sss=.3,emit=GO,es=.12)
def star(r,q,d,m,bv): P=[((r if i%2==0 else r*q)*math.cos(math.pi/2+i*math.pi/5),(r if i%2==0 else r*q)*math.sin(math.pi/2+i*math.pi/5)) for i in range(10)]; return extr(P,d,m,bv)
def ok(pts,w,m,z=.1): return tube([(x,y,z) for x,y in pts],w,m)
def uc(x,y,a,s,m,z=0): P=[(s*1.25,0),(-s*.5,s*.95),(-s*.5,-s*.95)]; o=extr(P,.22,m,.06); o.location=(x,y,z); o.rotation_euler=(0,0,a); return o
def mayin():
    sph(.62,siy,(0,-.08,.1),1,48); cyl(.17,.16,gri,(.36,.46,.35),(-35,38,0),n=30); tube([(.44,.56,.45),(.56,.72,.52),(.72,.74,.5),(.80,.62,.48)],.045,fit); sph(.09,isi,(.82,.58,.48)); star(.24,.45,.06,isi,.0).location=(.82,.58,.46); heart(.30,.12,pk,(-.06,-.20,.70),(0,0,0)); plight((.9,.6,.9),GO,14,.05)
def cal():
    P=[(math.cos(a)*.46,.05+math.sin(a)*.46,.12) for a in [math.pi*i/16 for i in range(17)]]; pts=[(.46,-.62,.12),(.46,-.3,.12)]+P+[(-.46,-.3,.12),(-.46,-.62,.12)]; tube(pts,.21,red); 
    for s in(-1,1): cyl(.225,.24,gri,(s*.46,-.62,.12),(-90,0,0),n=36); 
    for x,y in((-.12,-.80),(.10,-.72),(0,-.5)): sph(.055,isi,(x,y,.15))
def buz():
    r=random.Random(4)
    for i in range(6): a=i*math.pi/3+math.pi/6; o=box(.16,.92,.16,buzm,(0,0,.02),(0,0,math.degrees(a)),bv=.05); 
    for i in range(6):
        a=i*math.pi/3+math.pi/6
        for s in(-1,1): d=.56; box(.11,.30,.13,buzm,(math.cos(a+math.pi/2)*0+math.sin(a)*-d*1+math.cos(a)*0+ -math.sin(a)*0+ (math.cos(a+s*.9)*0),math.cos(a)*d,.03),(0,0,math.degrees(a)+s*48),bv=.035)
    sph(.17,buzm,(0,0,.14),1,8); plight((0,0,1.2),CY,10,.1)
def bulut():
    for x,y,r,m in((-.44,-.12,.34,bul2),(0,.12,.46,bul2),(.42,-.04,.36,bul2),(.12,-.26,.34,bul),(-.18,-.28,.30,bul),(.55,-.26,.22,bul),(-.60,-.26,.22,bul)): sph(r,m,(x,y,0),(1,1,.7),40)
def yarim():
    for s in(-1,1): box(.94,.17,.30,wal,(0,s*.70,-.05),bv=.06); box(.98,.05,.33,gold,(0,s*.60,-.06),bv=.02)
    prof=[(.34,-.56),(.36,-.44),(.30,-.22),(.06,-.03),(.06,.03),(.30,.22),(.36,.44),(.34,.56)]; lathe([(r,z) for r,z in prof],cam_,40,(0,0,.1),(90,0,0)); lathe([(0,-.54),(.31,-.54),(.33,-.42),(.27,-.26),(.10,-.12),(0,-.06)],kum,36,(0,0,.1),(-90,0,0)); lathe([(0,.18),(.18,.18),(.05,.04),(0,.02)],kum,36,(0,0,.1),(-90,0,0)); 
    for s in(-1,1): cyl(.045,1.2,gold,(s*.40,.6,.1),(90,0,0),n=16)
def bahsis():
    for x,y,z,m in((-.34,-.30,0,gold),(.36,-.36,0,gold),(.02,-.10,.12,gold),(-.10,.34,.0,gold),(.42,.18,.06,gold)):
        cyl(.36,.12,m,(x,y,z),(8*x*3,-8*y*3,0),n=44,bv=.03); torus(.28,.022,m,(x,y,z+.125),(8*x*3,-8*y*3,0),n=44,k=8); h=heart(.17,.05,gy,(x,y,z+.13),(8*x*3,-8*y*3,0))
def tekrar():
    P=[(math.cos(a)*.54,math.sin(a)*.54,.1) for a in [math.radians(80-300*i/28) for i in range(29)]]; tube(P,.14,cy); a=math.radians(80); uc(math.cos(a)*.54+.10,math.sin(a)*.54+.02,math.radians(-8),.30,cy,-.02); star(.27,.48,.16,gy,.03).location=(0,-.0,.02)
def takas():
    for s,m in((1,cy),(-1,pk)): P=[(s*-.62,s*.10,.1),(s*-.50,s*.42,.1),(s*-.05,s*.52,.1),(s*.28,s*.40,.1)]; tube(P,.13,m,radii=[.6,.9,1,1]); uc(s*.42,s*.32,math.radians(-26 if s>0 else 154),.30,m,-.02)
def yildiz():
    star(.80,.56,.16,gold,.05); s=star(.66,.56,.14,gy,.05); s.location.z=.12; heart(.17,.06,mat('kk',(1,.95,.80),.2,coat=1),(0,-.02,.31),(0,0,0))
def torba():
    lathe([(0,-.75),(.42,-.72),(.66,-.45),(.66,-.12),(.44,.22),(.24,.40),(.26,.50),(.44,.72),(.38,.74),(.2,.55),(0,.5)],mor,44,(0,0,0),(-90,0,0)).scale=(1,1,1); torus(.26,.05,gold,(0,.42,0),(90,0,0)); heart(.24,.08,gy,(0,-.28,.66),(0,0,0))
import random
area((-3.4,3.8,6.5),2.6,(1,.92,.80),360); area((2.8,-3.5,4),3.5,(1,.8,.62),60); area((-4,-1,2.4),2,(.25,.65,1),70); area((4,.5,2.4),2,(1,.3,.6),70); world('#9098c8',.5); cam(2.0,2.0,px,0,0,.1); png(sc,look='None',ex=.05,vt='Standard')
b0=set(bpy.data.objects)
for f in(mayin,cal,buz,bulut,yarim,bahsis,tekrar,takas,yildiz,torba):
    if only and f.__name__ not in only.split(','): continue
    f(); go(sc,f'{O}/s-{f.__name__}.png')
    for o in set(bpy.data.objects)-b0: bpy.data.objects.remove(o)
