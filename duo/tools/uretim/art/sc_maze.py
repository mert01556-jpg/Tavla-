from kit2 import *
q=sys.argv[1]; sc=reset(); rng=random.Random(12)
fl=tex('mossy_cobblestone',.62,val=.95,sat=.85,bump=.9,tint=(.80,.95,.90),moss=lin('#3d6b2e'),mossamt=.12)
wl=[tex('mossy_stone_wall',.55,val=1.25,sat=.55,bump=.8,tint=(.86,.95,.93),moss=lin('#4d8a35'),mossamt=.50),tex('rock_boulder_cracked',.7,val=1.1,sat=.35,bump=.7,tint=(.82,.92,.92),moss=lin('#5c9a3a'),mossamt=.36)]
rock=tex('rock_face_03',.42,sat=.5,val=1.1,tint=(.80,.95,.92),bump=1,moss=lin('#4b7a3a'),mossamt=.30)
h,rim=island(3.05,2.7,seed=8,top=fl,rock=rock,flat=.0,irregular=.09)
cy,pk,go=glow('cy',CY,3.6),glow('pk',PK,3.8),glow('go',GO,3.6)
# maze on a 45° grid: recursive backtracker
N=7; c=.60; vis={(0,0)}; op=set(); st=[(0,0)]
while st:
    x,y=st[-1]; nb=[(x+dx,y+dy) for dx,dy in((1,0),(-1,0),(0,1),(0,-1)) if 0<=x+dx<N and 0<=y+dy<N and (x+dx,y+dy) not in vis]
    if not nb: st.pop(); continue
    n=rng.choice(nb); vis.add(n); op.add(frozenset([(x,y),n])); st.append(n)
for _ in range(7): # a few loops
    x,y=rng.randrange(N-1),rng.randrange(N-1); op.add(frozenset([(x,y),(x+1,y)]))
A=math.radians(45); ca,sa=math.cos(A),math.sin(A)
def W(gx,gy): x,y=(gx-N/2)*c,(gy-N/2)*c; return x*ca-y*sa,x*sa+y*ca
top=[]
def wall(g0,g1,hh):
    (x0,y0),(x1,y1)=W(*g0),W(*g1); L=math.hypot(x1-x0,y1-y0); a=math.degrees(math.atan2(y1-y0,x1-x0)); k=2; z=0
    for r in range(2):
        rh=hh/2
        for i in range(k+(r%2)):
            n=k+(r%2); w=L/n; t=(i+.5)/n; box(w*.96,.17*rng.uniform(.95,1.12),rh*rng.uniform(.94,1.0),rng.choice(wl),(x0+(x1-x0)*t,y0+(y1-y0)*t,r*rh),(rng.uniform(-1.5,1.5),rng.uniform(-1.5,1.5),a+rng.uniform(-3,3)),bv=.022,seg=2)
    top.append(((x0+x1)/2,(y0+y1)/2,hh,a))
for x in range(N+1):
    for y in range(N+1):
        for d in((1,0),(0,1)):
            X,Y=x+d[0],y+d[1]
            if X>N or Y>N: continue
            if d==(1,0): a,b=(x,y-1),(x,y); edge=y in(0,N)
            else: a,b=(x-1,y),(x,y); edge=x in(0,N)
            if frozenset([a,b]) in op: continue
            if edge and ((d==(1,0) and y==0 and x==3) or (d==(0,1) and x==0 and y==3)): continue   # entrances (front)
            if edge and ((d==(1,0) and y==N and x==3) or (d==(0,1) and x==N and y==3)): continue   # arches (back)
            wall((x,y),(X,Y),.33 if y<3 and x<3 else .36 if not edge else .44)
for x in range(N+1):
    for y in range(N+1):
        if (x in(0,N) and y in(0,N)): px,py=W(x,y); box(.36,.36,.62,wl[0],(px,py,0),(0,0,45),bv=.04); box(.44,.44,.09,wl[1],(px,py,.6),(0,0,45),bv=.03); sph(.09,[cy,pk][x>y] if x!=y else go,(px,py,.80),n=16) if y or x else None
# solved path through the grid, half cyan half pink
from collections import deque
def path(a,b):
    Q=deque([a]);P={a:None}
    while Q:
        u=Q.popleft()
        if u==b: break
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
            v=(u[0]+dx,u[1]+dy)
            if v not in P and frozenset([u,v]) in op: P[v]=u; Q.append(v)
    o=[];u=b
    while u: o.append(u); u=P[u]
    return o[::-1]
mid=(3,3)
def trail(cells,m,ext):
    pts=[(*W(x+.5,y+.5),.025) for x,y in cells]; pts=[(*W(*ext),.025)]+pts; tube(pts,.026,m,smooth=False); 
    for i,p in enumerate(pts[1:-1]): 
        if i%3==1: cyl(.075,.02,m,(p[0],p[1],.01),n=24,bv=0)
trail(path((0,3),mid),cy,(-.45,3.5)); trail(path((3,0),mid),pk,(3.5,-.45))
trail(path((3,6),mid),cy,(3.5,6.7)); trail(path((6,3),mid),pk,(6.7,3.5))
mx,my=W(3.5,3.5); cyl(.23,.05,wl[1],(mx,my,0)); torus(.19,.02,go,(mx,my,.06)); heart(.21,.10,go,(mx,my,.52),(90,0,0)); plight((mx,my-.1,.5),GO,16)
# arches at the two back sides
pc=portal_mat('pc',(.0,.10,.35),(.25,.9,1.0),2.0); pp=portal_mat('pp',(.25,.0,.2),(1.0,.35,.75),2.0)
for (gx,gy),rot,p,ru in(((3.5,7.05),45,pc,cy),((7.05,3.5),-45,pp,pk)):
    x,y=W(gx,gy); arch((x,y,0),(0,0,rot),wl[0],.62,1.25,.34,.22,p,ru,seed=int(gx*3)); plight((x+(0.3 if x<0 else -.3),y-.45,.55),CY if ru is cy else PK,22,.2)
# letters standing on the walls / floating over cells
word='KALPSEVGİ'; k=0; used=[]
for L,(gx,gy),m in zip('SEVGİKALP',((1.5,1.5),(.5,4.5),(2.5,5.5),(4.5,.5),(5.5,2.5),(1.5,3.5),(5.5,5.5),(3.5,1.5),(4.5,4.5)),(cy,cy,cy,pk,pk,go,go,go,pk)):
    x,y=W(gx,gy); box(.40,.11,.40,mat('tile%s'%L,(.05,.07,.10),.35,coat=.6),(x,y,.40),(0,0,0),bv=.045); text(L,m,.40,.012,.003,loc=(x,y-.072,.585),rot=(90,0,0)); torus(0.001,.0005,m,(x,y,0)); cyl(.10,.015,m,(x,y,.012),n=24,bv=0); plight((x,y-.16,.42),{cy:CY,pk:PK,go:GO}[m],1.6)
# vegetation
grass(h,rim,n=26000,H=.13,seed=2,cols=('#184a33','#3b8a48','#a3cf62'),mask=lambda x,y:(1 if abs(x)+abs(y)>N*c*.7071+.16 else (.10 if mn.noise(Vector((x*2,y*2,3)))>.12 else 0)))
V=[];rs=np.random.default_rng(4)
bl=[(x+rng.uniform(-.1,.1),y+rng.uniform(-.1,.1),hh+.005,.13,.10,.045) for x,y,hh,a in top if rng.random()<.42 and y<.3]; foliage(bl,5200,.045,('#1c4a2c','#4c9440','#a9d267'),7,.2,'ivy')
bl=[(x,y-.09,hh*rng.uniform(.4,.9),.09,.05,.16) for x,y,hh,a in top if rng.random()<.22 and y<.3]; foliage(bl,2200,.045,('#1c4a2c','#3f8a40','#8fc45a'),9,.2,'ivy2')
out=lambda x,y:abs(x)+abs(y)>N*c*.7071+.3
scatter(['fern_02'],h,rim,16,(.22,.42),seed=5,mask=out,qr=(.7,.96)); scatter(['flower_empodium','periwinkle_plant'],h,rim,14,(.2,.3),seed=6,mask=out,qr=(.7,.98)); scatter(['rock_moss_set_01','rock_moss_set_02'],h,rim,12,(.14,.34),seed=8,mask=out,qr=(.75,.97),axis=2)
for x,y,s in((-2.35,.95,1.35),(2.4,.95,1.25),(-1.80,2.28,1.05),(1.85,2.25,1.15)): tree((x,y,0),s,int(abs(x*10))+int(y*3),.05,cols=('#143d33','#2e7d56','#86c46a'),n=6000,leaf=.06,blobs=7)
flowers(h,rim,170,['#ffffff','#ff9ac8','#9fe0ff','#ffe07a'],3,mask=out,qr=(.7,.96),clumps=16)
# hanging vines from the rim
for i in range(26):
    a=rng.uniform(math.pi*1.02,math.pi*1.98); r=rim(a)*1.0; x,y=r*math.cos(a),r*math.sin(a); L=rng.uniform(.3,1.0); foliage([(x*.985,y*.985,-.12-L*t,.035,.035,L*.2) for t in(.1,.35,.6,.85)],int(150*L),.05,('#1c4a2c','#3f8a40','#8fc45a'),100+i,.1,'vine')
sparkles(40,((-2.6,2.6),(-2.2,2.2),(.4,2.0)),[cy,pk,go],(.008,.02),3)
rig(tz=.0,fill=.85,cy=.85,pk=.8,go=.9,world=.42,wcol='#4a86a0'); render('maze',q)
