"""Orta katman: deniz + adamız."""
import sys
from bl import *; from su import su
from mathutils import noise as mn
Q=float(sys.argv[1]) if len(sys.argv)>1 else .4; N=int(sys.argv[2]) if len(sys.argv)>2 else 24; OUT=sys.argv[3] if len(sys.argv)>3 else 'ada'
sc=reset(N,Q,4); dunya(1.0); deniz=su(); ZS=-.78
gunes(-8.6,4.5,2.4,lin('#ffb070'),2); gunes(180+34,30,3.3,lin('#ffc9d2'),30); gunes(180-50,40,1.3,lin('#a9b4ff'),40)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
rg=np.random.default_rng(11)
# ---- arazi: x −7…17, y 26…52
nx,ny=420,420; xs=np.linspace(-9.5,17,nx); ys=np.linspace(23.5,50,ny); X,Y=np.meshgrid(xs,ys)
def fb(x,y,s,o=4): return np.array([[mn.fractal(Vector((a*s,b*s,3.1)),.9,2.0,o) for a in x] for b in y])
n1=fb(xs,ys,.22,4); n2=fb(xs,ys,.9,4)
def yuk(X,Y,n1,n2):
    a=np.arctan2(Y-37,X-4.2); r=np.hypot((X-4.2)/1.12,(Y-37)/.98); R=10.4*(1+.07*np.sin(a*3+1.2)+.045*np.sin(a*5+.4))+n1*.7; d=R-r
    h=-1.7+1.45*sm(-4,0,d)+.95*sm(-.2,3.0,d)+.25*sm(2,5,d)   # kum, sonra çayır
    # tepe: sağ arkada
    q=np.hypot((X-8.2)/1.25,(Y-42.5)/1.0); t=sm(6.0,1.4,q+n1*1.5); h+=t*4.4; h+=t*(1-t)*4*n2*.65
    q2=np.hypot((X-1.2)/1.6,(Y-44.5)); h+=sm(5.0,.8,q2+n1*1.3)*2.1
    # sol burun: fener kayalığı
    q3=np.hypot((X+6.0),(Y-33.6)); h=np.maximum(h,-1.7+sm(2.5,.6,q3+n2*.8)*2.55)
    duz=lambda cx,cy,r,z:None
    return h+n2*.05,d
Z,DD=yuk(X,Y,n1,n2)
DUZ=[(1.6,34.6,3.4,.80),(9.4,35.2,3.1,.80),(9.0,42.6,1.9,4.55),(-6.0,33.6,1.0,.82)]
for cx,cy,r,z in DUZ: w=sm(r+1.4,r,np.hypot(X-cx,Y-cy)); Z=Z*(1-w)+z*w
def zz(x,y):
    i=np.clip((x-xs[0])/(xs[-1]-xs[0])*(nx-1),0,nx-1.001); j=np.clip((y-ys[0])/(ys[-1]-ys[0])*(ny-1),0,ny-1.001); a,b=int(i),int(j); u,v=i-a,j-b; return float((Z[b,a]*(1-u)+Z[b,a+1]*u)*(1-v)+(Z[b+1,a]*(1-u)+Z[b+1,a+1]*u)*v)
g=pbr('leafy_grass',.55,(.95,1.15,.55),1.25,1.15,.9,.8); 
kum=g.tex(PH+'t/coast_sand_05/Diffuse.jpg',False,g.vec,1).outputs[0]; kum=g.mix(kum,(4.4,3.3,2.6),1.0,'MULTIPLY'); kay=g.tex(PH+'t/cliff_side/Diffuse.jpg',False,g.vec,1).outputs[0]; kay=g.mix(kay,(1.05,.92,1.0),1.0,'MULTIPLY'); a=g.attr('is'); s=g.new('SeparateColor'); g.l(a.outputs[0],s.inputs[0]); c=g.mix(g.col,kay,s.outputs[1]); c=g.mix(c,kum,s.outputs[0]); yol=g.mix(kum,(.80,.62,.50),1.0,'MULTIPLY'); c=g.mix(c,yol,s.outputs[2]); g.set(col=c)
gy,gx=np.gradient(Z,ys,xs); eg=np.hypot(gx,gy); kumm=sm(.62,.18,Z+n2*.18)*(1-sm(.9,1.6,eg)*.6); kaym=np.maximum(sm(.75,1.35,eg+n2*.25),sm(2.4,1.6,np.hypot(X+6,Y-33.6)))
P=[(1.6,31.6),(2.4,30.2),(3.6,28.8),(4.4,27.4)]; P2=[(2.4,30.6),(5.5,31.4),(9.4,32.4)]; P3=[(5.2,31.6),(5.9,35),(6.2,38.2),(8.2,40.6)]
def yolu(P,w): 
    d=np.full(X.shape,9.)
    for (x0,y0),(x1,y1) in zip(P[:-1],P[1:]): L=(x1-x0)**2+(y1-y0)**2; t=np.clip(((X-x0)*(x1-x0)+(Y-y0)*(y1-y0))/L,0,1); d=np.minimum(d,np.hypot(X-x0-t*(x1-x0),Y-y0-t*(y1-y0)))
    return sm(w+.18,w-.12,d+n2*.18)
ym=np.maximum.reduce([yolu(P,.42),yolu(P2,.40),yolu(P3,.36)])
V=np.stack([X,Y,Z],-1).reshape(-1,3); id_=np.arange(nx*ny).reshape(ny,nx); Fc=np.stack([id_[:-1,:-1],id_[:-1,1:],id_[1:,1:],id_[1:,:-1]],-1).reshape(-1,4); isk=np.stack([kumm,kaym,ym,np.ones_like(kumm)],-1).reshape(-1,4); obj(mesh('arazi',V,Fc,[g.m],True,None,{'is':isk}))
# ---- yapılar
k_=lambda n,x,y,rot=0,k=1.0,dz=0,**a:koy(n,x,y,zz(x,y)+dz,rot,k,**a)
k_('ev3',1.6,35.0,-24,1.02,isik=1.0); k_('ahir',9.6,35.4,26,.86); k_('gozlemevi',9.0,42.6,10,1.12); k_('fenerkule',-6.0,33.6,20,1.18,isik=1.5); k_('degirmen',13.0,39.0,30,1.35); 
koy('balon',-2.2,47,8.6,20,1.15,isik=2.5)
for x,y,r,k in((-3.3,33.3,10,1.5),(-2.1,31.6,120,1.3),(5.9,31.2,200,1.45),(7.0,30.4,60,1.2),(12.6,31.8,300,1.4),(-3.6,36.5,250,1.6),(13.8,34.4,20,1.6)): k_('palmiye',x,y,r,k,-.05)
for n,x,y,r,k in(('kalpagac',4.75,33.0,0,1.25),('kiraz',-1.6,37.6,0,1.25),('mese',5.4,38.4,40,1.0),('mese',-3.2,40.2,90,1.15),('mese',12.2,42.0,10,1.1),('cam',4.2,43.6,0,1.3),('cam',2.8,44.4,50,1.1),('cam',5.6,45.0,90,1.4),('cam',11.6,43.4,20,1.2),('cam',6.4,42.4,70,1.0),('cam',-.6,43.2,10,1.2),('mese2',13.8,37.6,0,1.1),('kiraz',7.2,37.4,80,1.0),('gul',-.9,31.9,10,.8),('ortanca',3.6,31.8,0,.8),('lavanta',7.3,32.0,0,.9),('gulpembe',.3,31.2,30,.7),('cali',-2.6,35,0,1.1),('cali',11.8,33.2,0,1.0),('lale',5.0,30.6,0,.8),('papatya',2.8,31.9,0,.9),('kayalik1',-4.6,31.7,0,.8),('kayalik2',10.4,28.6,0,.9),('kayalik1',-7.2,32.6,60,.8),('kayalik2',7.6,40.2,0,.9),('kayalik1',10.6,40.6,30,1.0)): k_(n,x,y,r,k,-.03)
for x,y in((.55,30.9),(4.1,30.2),(7.5,33.2),(6.6,36.6),(11.6,31.4),(-2.9,32.4)): k_('sokak',x,y,0,.78,isik=1.6)
for i in range(7): k_('cit',7.9+i*1.0,31.9+.05*i,0,.95 if i%2 else .96,isik=0)
for x,y,r in((8.6,33.0,70),(10.2,32.8,-60)): 0
for x in range(4): koy('iskele',4.6+0*x,26.2-x*1.02+1.2,-.34,90,.80,isik=0)
koy('tekne',6.1,24.4,ZS+.02,65,1.1,isik=0); k_('semsiye',-1.2,30.0,0,.9); k_('sezlong',-1.6,29.8,190,.9); k_('sezlong',-.5,29.8,170,.9); k_('ates',6.4,29.2,0,.9,isik=2); k_('isikdirek',9.0,30.4,0,1.0); 
# ---- kıyıda sıcak ışıklar
for x,y in((-2.4,28.9),(1.4,28.4),(4.2,27.2),(7.6,28.2)): isikk((x,y,zz(x,y)+.9),26,lin('#ffb060'),.3)
# ---- ot
def ot(nn):
    V=[];F_=[];C=[]; h0=[]; 
    xs_=rg.uniform(-5,16,nn*3); ys_=rg.uniform(28,46,nn*3); k=0
    for x,y in zip(xs_,ys_):
        i=int((x-xs[0])/(xs[-1]-xs[0])*(nx-1)); j=int((y-ys[0])/(ys[-1]-ys[0])*(ny-1))
        if kumm[j,i]>.35 or kaym[j,i]>.5 or ym[j,i]>.4 or Z[j,i]<.3: continue
        if any(math.hypot(x-a,y-b)<c for a,b,c in((1.6,35,2.9),(9.6,35.4,2.3))): continue
        z=Z[j,i]; q=rg.uniform(.7,1.3)
        for b in range(3): a=rg.uniform(0,6.28); w=.022*q; t=rg.uniform(.10,.24)*q; dx,dy=math.cos(a)*w,math.sin(a)*w; ox,oy=rg.normal(0,.05,2); l=len(V); V+=[(x+ox-dx,y+oy-dy,z-.02),(x+ox+dx,y+oy+dy,z-.02),(x+ox+rg.normal(0,.05),y+oy+rg.normal(0,.05),z+t)]; F_.append((l,l+1,l+2)); c=np.array(lin(['#5f8f3a','#7aa842','#4b7d3a','#93b550'][rg.integers(4)]))*1.3; C+=[(*c*.5,1),(*c*.5,1),(*c*1.15,1)]
        k+=1
        if k>=nn: break
    m=Mt('ot'); a=m.attr('col').outputs[0]; d=m.new('BsdfDiffuse'); t=m.new('BsdfTranslucent'); m.l(a,d.inputs[0]); m.l(a,t.inputs[0]); x=m.new('MixShader'); x.inputs[0].default_value=.4; m.l(d.outputs[0],x.inputs[1]); m.l(t.outputs[0],x.inputs[2]); m.l(x.outputs[0],m.o.inputs[0]); obj(mesh('ot',V,F_,[m.m],False,None,{'col':C}))
ot(26000 if Q>.6 else 9000)
exec(open(D+'/hayvan.py').read()) if os.path.exists(D+'/hayvan.py') else None
if OUT.startswith('ada'): 
    if os.path.exists(D+'/cift.py') and '--on' in sys.argv: import cift; cift.kur(gizli=True)
yaz(sc,f'{D}/out/{OUT}.exr')
