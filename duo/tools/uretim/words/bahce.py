from ort import *
import random
pw,samp,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; sc=reset(); sc.cycles.samples=samp; R=random.Random(11); W_,H_=10.0,21.7
gr=tex('forrest_ground_01',.30,tint=(.40,.52,.40),val=.9); moss=tex('mossy_rock',.45,val=1.0,bump=.9); stone=tex('monastery_stone_floor',.5,val=.8,sat=.5,bump=.7,tint=(.66,.74,.90),moss=(.05,.13,.06),mossamt=.28); gold=mat('gold',(1.0,.64,.24),.22,metal=1,coat=.3)
# zemin: hafif dalgalı çimenli toprak
V=[];F_=[]; nx,ny=60,130
hh=lambda x,y:.22*fbm((x*.35,y*.35,1.3),3)
for j in range(ny+1):
    for i in range(nx+1): x=-6.5+13*i/nx; y=-14+28*j/ny; V.append((x,y,hh(x,y)-.1))
for j in range(ny):
    for i in range(nx): a=j*(nx+1)+i; F_.append((a,a+1,a+nx+2,a+nx+1))
mesh('yer',V,F_,gr)
rim=lambda a:1.0
# ortadaki taş avlu (tahtanın altı) ve patika
def tas(x,y,r,rot):
    k=R.randint(6,8); P=[(r*(1+R.uniform(-.13,.13))*math.cos(2*math.pi*i/k+rot),r*KY*(1+R.uniform(-.13,.13))*math.sin(2*math.pi*i/k+rot)) for i in range(k)]; o=extr(P,.20,stone,.07); o.location=(x,y,hh(x,y)-.13+R.uniform(0,.05))
pts=[]; t=0
while t<2600:
    t+=1; x,y=R.uniform(-5.2,5.2),R.uniform(-11.5,11.5); ed=abs(x)/5.0+.18*math.sin(y*1.1+x); 
    if ed>.86+.10*math.sin(y*.7): continue
    r=R.uniform(.42,.72)
    if all(math.hypot(x-a,(y-b))>(r+q)*1.06 for a,b,q in pts): pts.append((x,y,r)); tas(x,y,r,R.uniform(0,6))
yol=lambda x,y:abs(x)>3.7+.45*math.sin(y*.9)
# çim: kenarlarda
import numpy as np
def cim(n,seed,H,cols):
    rng=np.random.default_rng(seed); V=[];F=[];K=[]; C=[np.array(lin(c)) for c in cols]; k=0
    while k<n:
        x=rng.uniform(-5.4,5.4); y=rng.uniform(-11.8,11.8)
        if not yol(x,y) and rng.random()>.10: continue
        k+=1; z=hh(x,y)-.1; h=H*rng.uniform(.5,1.3); a=rng.uniform(0,6.28); l=rng.uniform(.1,.5)*h; w=.018; dx,dy=math.cos(a),math.sin(a); o=len(V)
        V+= [(x-dy*w,y+dx*w,z),(x+dy*w,y-dx*w,z),(x+dx*l*.5+dy*w*.7,y+dy*l*.5-dx*w*.7,z+h*.6),(x+dx*l*.5-dy*w*.7,y+dy*l*.5+dx*w*.7,z+h*.6),(x+dx*l,y+dy*l,z+h)]; F+=[(o,o+1,o+2),(o,o+2,o+3),(o+3,o+2,o+4)]; q=rng.random(); c0=C[0]*(1-q)+C[1]*q; K+=[c0*.7,c0*.7,c0*1.3,c0*1.3,C[2]*(.9+q*.5)]
    fastmesh('cim',np.array(V),F,leaf_mat('cimm',.35),np.clip(np.array(K),0,1)).data.shade_flat()
cim(60000,3,.34,('#1b5136','#2f7d46','#9bd06a'))
# çalılar ve çiçekler köşelerde
B=[]
for x,y,r in((-4.9,10.2,1.3),(4.9,9.4,1.2),(-5.2,7.2,.9),(5.4,5.2,.9),(-5.3,-6.6,1.0),(5.2,-7.2,1.2),(-4.6,-10.4,1.5),(4.6,-10.6,1.3),(-1.6,-11.2,1.0),(1.8,11.0,1.1),(-5.5,2.0,.7),(5.6,-1.0,.7)):
    for q in range(4): B.append((x+R.uniform(-.5,.5)*r,y+R.uniform(-.5,.5)*r,.2+R.uniform(0,.4)*r,r*R.uniform(.5,.8),r*R.uniform(.5,.8),r*.6))
foliage(B,42000,.17,('#123f2f','#2f7d44','#96cf62'),4)
ko=[(-3.9,8.9),(4.0,8.3),(-4.3,5.6),(4.4,-5.4),(-4.3,-8.4),(3.9,-8.9),(-3.3,-10.2),(4.5,2.6),(-4.5,-2.9),(1.2,10.2),(-1.0,-10.6),(4.3,-1.8),(-4.4,.6)]
mk=lambda x,y:any(math.hypot(x-a,y-b)<.85 for a,b in ko)
flowers(lambda x,y:hh(x,y)-.05,lambda a:11.6 if abs(math.sin(a))>.4 else 6.0,420,('#ffffff','#ffd9ea','#ff9fcb','#bfeaff','#ffe7a8'),5,1.0,(.09,.15),(.25,.5),mk,(.1,1.0),26)
# fenerler: solda camgöbeği, sağda pembe, üstte sıcak
def fener(x,y,c,s=1,e=60):
    g=glow('fg%.1f%.1f'%(x,y),c,3.2,.35)
    def f():
        box(.62,.62,.10,stone,(0,0,0),bv=.03); box(.40,.40,.50,g,(0,0,.10),bv=.04); 
        for a in(-1,1):
            for b in(-1,1): box(.07,.07,.56,gold,(a*.22,b*.22,.08),bv=.01)
        box(.78,.78,.10,stone,(0,0,.62),bv=.04,taper=.8); box(.46,.46,.16,stone,(0,0,.72),bv=.04,taper=.4); sph(.07,gold,(0,0,.92))
    grp(f,(x,y,hh(x,y)),(0,0,R.uniform(-15,15)),s); plight((x*.93,y-.55*s,.9),c,e,.3)
fener(-4.1,7.6,CY,1.15,150); fener(4.0,-6.6,PK,1.15,150); fener(-3.9,-7.2,GO,1.0,110); fener(3.2,9.8,GO,.95,80)
for x,y in((-3.4,7.3),(3.4,-7.3),(-3.3,-8.3)): sph(.30,moss,(x,y,.05),(1.2,1,.6),24)
area((-7,8,14),6,(.62,.76,1),1500); area((5,-9,10),9,(.55,.45,1),420); world('#33447c',.42)
cam(W_,H_,pw,0,0,.2); png(sc,ex=1.25); sc.render.film_transparent=False; go(sc,out)
