from kit3 import *
q=sys.argv[1]; sc=reset(); rng=random.Random(8)
gr=tex('forrest_ground_01',.5,tint=(.45,.52,.42)); rock=tex('rock_face_03',.42,sat=.5,val=1.0,tint=(.86,.90,.95),bump=1)
pond=lambda x,y:math.hypot((x-.1)/1.15,(y+.55)/.80)
h,rim=island(3.0,2.6,seed=57,top=gr,rock=rock,flat=.04,irregular=.10,hfun=lambda x,y:-.22*max(0,1-pond(x,y)**2)**.6)
stone=tex('monastery_stone_floor',.7,val=1.0,sat=.6,bump=.6); mossy=tex('mossy_rock',.8,val=1.0,bump=.8); wood=tex('dark_wood',.9,val=1.6,sat=1.1,bump=.25,tint=(1,.76,.56)); gold=mat('gold',(1.0,.66,.26),.2,metal=1,coat=.3)
tile=mat('tile',(.80,.66,.44),.30,coat=.45,sss=.06); tb=mat('tileb',(.045,.20,.38),.25,coat=.6); tp=mat('tilep',(.42,.05,.16),.25,coat=.6); tg=mat('tileg',(.85,.45,.10),.25,coat=.7,emit=GO,es=.10); tgr=mat('tilegr',(.10,.36,.20),.25,coat=.6)
ink=mat('ink',lin('#3a2130'),.4); inw=mat('inw',(1,.95,.85),.3,emit=(1,.95,.85),es=.5); lc,lp,lg=glow('lc',(.35,.85,1),2.6),glow('lp',(1,.45,.7),2.4),glow('lg',(1,.80,.36),3.2); go,cy,pk=glow('go',GO,4),glow('cy',CY,4),glow('pk',PK,4); warm=glow('warm',(1,.62,.28),8)
FT=S+'/art/baloo800.ttf'; A=.54
VAL=dict(A=1,B=3,C=4,Ç=4,D=3,E=1,F=7,G=5,Ğ=8,H=5,I=2,İ=1,J=10,K=1,L=1,M=2,N=1,O=2,Ö=7,P=5,R=1,S=2,Ş=4,T=1,U=2,Ü=3,V=7,Y=3,Z=4)
def tl(ch,loc,rot=(0,0,0),body=None,let=None,s=1,top=True,faces='F'):
    body=body or tile; let=let or ink
    def f():
        box(A,A,A,body,bv=.055,seg=5,base=False)
        for fc in faces:
            R={'F':((0,-A/2-.001,0),(90,0,0)),'T':((0,0,A/2+.001),(0,0,0)),'R':((A/2+.001,0,0),(90,0,90)),'L':((-A/2-.001,0,0),(90,0,-90))}[fc]
            t=text(ch,let,.44,.006,.004,FT,loc=R[0],rot=R[1]); 
            n=Euler([math.radians(a) for a in R[1]]).to_matrix()@Vector((.185,-.185,0)); text(str(VAL.get(ch,1)),let,.115,.004,.002,FT,loc=Vector(R[0])+n,rot=R[1])
    return grp(f,loc,rot,s)
G=A*1.01; X0=-2.5*G; Y0=.62; ZB=.10
def cell(c,r,y=Y0): return (X0+c*G,y,ZB+A/2+r*G)
cnt=Vector((0,0,0))
# plinths under both piers
for c in(0,5): x=cell(c,0)[0]; box(.92,.92,.16,stone,(x,Y0,-.05),bv=.04); box(.76,.76,.07,stone,(x,Y0,.05),bv=.025); torus(.36,.012,cy if c==0 else pk,(x,Y0,.125),n=4,sc=1.42).rotation_euler=(0,0,math.pi/4)
j=lambda:rng.uniform(-2.2,2.2)
for i,ch in enumerate('ALP'): tl(ch,cell(0,2-i),(0,0,j()),tb,lc,faces='FL')
for i,ch in enumerate('VET'): tl(ch,cell(5,2-i),(0,0,j()),tp,lp,faces='FR')
for i,ch in enumerate('KELİME'):
    g=i in(0,2,5); tl(ch,cell(i,3),(0,0,j()*.6),tg if g else tile,None if g else ink,faces='FL' if i==0 else 'FR' if i==5 else 'F')
for i,ch in enumerate('Dİ'): tl(ch,cell(2,5-i),(0,0,j()*1.6),tgr,lg,faces='FR')
# suspension: gold rods under the bridge
for z in(3*G+ZB-.035,): tube([(X0-.2,Y0-.16,z),(X0+5*G+.2,Y0-.16,z)],.022,gold,smooth=False); tube([(X0-.2,Y0+.16,z),(X0+5*G+.2,Y0+.16,z)],.022,gold,smooth=False)
tube([(X0+G*.5+(4*G)*t,Y0,ZB+3*G-.05-.0-1.02*(2*t-1)**2) for t in[i/20 for i in range(21)]],.035,gold)
for k in(2,3,4): 
    for s in(-1,1): t=.5+s*(.5-k*.085); zc=ZB+3*G-.05-1.02*(2*t-1)**2; x=X0+G*.5+4*G*t; tube([(x,Y0,zc),(x,Y0,ZB+3*G-.03)],.014,gold,smooth=False)
# flags/heart finial on the tower
x,y,z=cell(2,6); tube([(x,y,z-A/2),(x,y,z+.02)],.018,gold,smooth=False); heart(.17,.09,mat('hg',(1.0,.62,.16),.16,metal=.7,coat=.6,emit=GO,es=1.0),(x,y,z+.12)); plight((x,y-.5,z+.1),GO,5,.1)
# back towers (second row, stepped)
def tow(x,y,w,body,let,s=.72,rot=0,faces='FR'):
    n=len(w)
    for i,ch in enumerate(w): tl(ch,(x,y,ZB-.12+(A/2+(n-1-i)*G)*s),(0,0,rot+j()*1.5),body[i%len(body)],let[i%len(let)],s,faces=faces)
tow(-1.95,1.55,'GÜL',[tile],[ink],.80,14); tow(-.72,1.95,'ŞİİR',[tile,tgr],[ink,lg],.70,8); tow(.85,2.0,'NEFES',[tile,tp],[ink,lp],.72,-8,'FL'); tow(1.95,1.5,'SÖZ',[tile],[ink],.80,-14,'FL')
# stairs of tiles climbing to the bridge on the right front, single letters on the left
def stair(x,y,w,dx,dy,body,let,s,rot):
    for i,ch in enumerate(w):
        for k in range(i+1): tl(ch if k==i else ' ',(x+dx*i,y+dy*i,ZB-.10+(A/2+k*G)*s),(0,0,rot+j()),body,let,s,faces='F')
stair(1.62,-1.12,'AŞK',.36,.40,tile,ink,.66,-12)
# wooden rack with the player's letters on the left front
def rack():
    box(2.05,.34,.10,wood,(0,0,0),bv=.03); box(2.05,.09,.16,wood,(0,-.17,.02),bv=.03); box(2.05,.07,.30,wood,(0,.10,.05),(-14,0,0),bv=.03)
    for i,ch in enumerate('SÖYLE'): 
        o=box(.355,.10,.40,tile,(-.76+i*.38,-.055,.12),(-14,0,0),bv=.03,seg=4); t=text(ch,ink,.30,.004,.003,FT,loc=(-.76+i*.38,-.075,.325),rot=(76,0,0)); t.location=(-.76+i*.38,-.055+math.sin(math.radians(14))*.2-.052*math.cos(math.radians(14)),.12+.2); 
grp(rack,(-1.32,-1.60,.05),(0,0,16),.98)
# loose tiles in front
tl('?',(.42,-2.12,.23),(0,0,-22),tg,None,.72,faces='FT'); tl('H',(1.10,-2.22,.18),(90,0,30),tile,ink,.60,faces='FT'); tl('E',(-.42,-1.86,.12),(0,0,34),tile,ink,.50,faces='FT')
# pond with glowing heart ripple, stepping stones
wat=M('wat'); n=wat.new('TexNoise'); n.inputs['Scale'].default_value=5; b=wat.new('Bump'); b.inputs['Strength'].default_value=.15; wat.link(n.outputs[0],b.inputs['Height']); wat.link(b.outputs[0],wat.b.inputs['Normal']); wat.set(col=(.01,.10,.12),rough=.04,spec=.8,coat=1,emit=(.02,.35,.38),es=.35)
poly([(.1+1.02*math.cos(a)*(1+.05*math.sin(3*a)),-.55+.70*math.sin(a)*(1+.05*math.cos(4*a))) for a in[2*math.pi*i/72 for i in range(72)]],wat.m,-.035)
for i in range(26): a=2*math.pi*i/26+rng.uniform(-.06,.06); put(['rock_moss_set_01','rock_07'][i%2] if 0 else 'rock_moss_set_01',(.1+1.13*math.cos(a),-.55+.79*math.sin(a),-.06),rng.uniform(0,360),size=rng.uniform(.12,.21),idx=rng.randrange(6))
for s_,mm in((.34,go),(.50,cy)): P=[(.1+x*s_,-.60+y*s_*.72,-.022) for x,y in heart_pts(48)]; tube(P+[P[0]],.012,mm)
for x,y in((-.42,-.62),(.62,-.45),(.42,-.95)): sph(.10,mat('lily',(.10,.38,.16),.4) if 'lily' not in bpy.data.materials else bpy.data.materials['lily'],(x,y,-.028),(1,.8,.08),20); sph(.032,pk,(x+.02,y,-.0),n=10)
# light: letters rising from the bridge
for ch,x,z,c,s in(('A',-1.55,3.05,cy,.26),('Ğ',1.62,3.0,pk,.26),('Ü',.95,3.35,go,.22),('Ş',-.98,3.52,go,.20),('Ç',2.12,2.55,pk,.18),('Ö',-2.12,2.52,cy,.18)): text(ch,c,s,.012,.006,FT,loc=(x,.4,z),rot=(80,rng.uniform(-18,18),0))
# trees + planting
K=lambda x,y:(pond(x,y)>1.12 and not(abs(x)<1.95 and .2<y<1.05) and not(-2.6<x<-.3 and -2.05<y<-1.2 and abs(y+1.62-(x+1.42)*.29)<.34))
tree((-2.35,.55,h(-2.35,.55)),1.45,3,.06,cols=('#173f2a','#3a8a48','#a6d068'),n=6500,leaf=.075,blobs=6); tree((2.42,.35,h(2.42,.35)),1.25,5,.055,cols=('#173f2a','#3a8a48','#a6d068'),n=5500,leaf=.075,blobs=6)
grass(h,rim,n=24000,H=.12,seed=4,cols=('#1d5038','#4c9a50','#b8d870'),mask=lambda x,y:1 if K(x,y) else 0)
scatter(['fern_02'],h,rim,12,(.2,.34),seed=5,mask=K,qr=(.72,.97)); scatter(['rock_moss_set_02'],h,rim,7,(.14,.28),seed=7,mask=lambda x,y:K(x,y) and not(abs(x-.4)<.7 and y<-1.6),qr=(.8,.97))
flowers(h,rim,300,['#ffffff','#ffe27a','#9fe0ff','#ffa8cc'],3,mask=lambda x,y:K(x,y) and math.hypot(x-.4,y+2.1)>.5,qr=(.55,.97),clumps=20)
foliage([(rim(a)*.965*math.cos(a),rim(a)*.965*math.sin(a),-.12-.13*k,.10,.10,.10) for a in(3.45,3.8,4.3,4.75,5.2,5.6,5.9) for k in range(5)],3200,.06,('#173f2a','#35803f','#8cc158'),14,.2,'hang')
for x,y in((-.62,-1.32),(1.02,-1.30)): put('Lantern_01',(x,y,h(x,y)),rng.uniform(0,90),size=.36); sph(.04,warm,(x,y,h(x,y)+.16),n=12); plight((x,y-.1,h(x,y)+.22),(1,.55,.22),4,.05)
plight((.1,-.2,.9),(.3,1,.8),16,.3); plight((0,-.6,2.7),(1,.75,.4),16,.3)
sparkles(40,((-1.8,1.8),(-1.0,.8),(.5,3.5)),[go,go,cy,pk],(.008,.02),3)
finish('words',q,dict(span=9.0,tx=-1.25,ty=0,tz=1.86,elev=12),tz=.62,span=8.0,fill=.95,cy=.7,pk=.7,go=.30,world=.38,wcol='#6fa0b8',elev=26)
