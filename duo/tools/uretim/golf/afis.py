# Menü adası ve şerit: oyunun kendi 3B eşyalarıyla (assets/games/golf/esya.bin). python w_golf.py l|h|b  ·  sonra python w_golf.py son h|b
import sys,os,struct,json; S=os.environ.get('URETIM','/tmp/duo-uretim'); sys.path[:0]=[S+'/artA/src',S+'/art/src']; sys.dont_write_bytecode=True
if sys.argv[1]=='son':
    q=sys.argv[2]; sys.argv=['x']; from post3 import *
    if q=='b': banner('golf','b',c0='#06182a',c1='#1c4a5a',glowc='#6ad0a0',isl=('island','race','worlds'),seed=31)
    else: g=clean(grade(f'{OUT}/golf_{q}.npy')); bg=np.array([.27,.09,.10],np.float32); cv2.imwrite(f'{OUT}/golf_{q}.png',(np.clip(g[...,:3]*g[...,3:]+bg*(1-g[...,3:]),0,1)*255).astype(np.uint8)); q=='h' and save(g,'golf')
    sys.exit()
q=sys.argv[1]; sys.argv=['x',q]; from kit3 import *
sc=reset(); sc.render.threads_mode='FIXED'; sc.render.threads=2; rng=random.Random(11)
W=os.path.abspath(os.path.join(os.environ.get('DUO','.'),'web/assets/games/golf/esya.bin')); B=open(W,'rb').read(); n=struct.unpack('<I',B[:4])[0]; E={}; p=4+n
for d in json.loads(B[4:4+n]):
    def al(t,k):
        global p
        a=np.frombuffer(B,t,k,p); p+=(a.nbytes+3)&~3; return a
    v=al('<i2',d['v']*3).reshape(-1,3)*(d['m']/32767); al('i1',d['v']*3); c=al('u1',d['v']*4).reshape(-1,4)/255; f=al('<u2' if d['v']<65536 else '<u4',d['i']).reshape(-1,3); E[d['ad']]=(v,c,f)
def vmat(name,rough=.5,es=2.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; a=t.nodes.new('ShaderNodeVertexColor'); a.layer_name='c'; b=t.nodes['Principled BSDF']; t.links.new(a.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=rough; t.links.new(a.outputs[0],b.inputs['Emission Color']); x=t.nodes.new('ShaderNodeMath'); x.operation='MULTIPLY'; x.inputs[1].default_value=es; t.links.new(a.outputs[1],x.inputs[0]); t.links.new(x.outputs[0],b.inputs['Emission Strength']); return m
VM=vmat('esya'); 
def es(ad,loc,rot=0,s=1,m=None,eul=None):
    v,c,f=E[ad]; me=bpy.data.meshes.new(ad); me.from_pydata([(a[0],-a[2],a[1]) for a in v.tolist()],[],f.tolist()); at=me.color_attributes.new('c','FLOAT_COLOR','POINT'); cc=c.copy(); cc[:,:3]=np.where(cc[:,:3]<=.04045,cc[:,:3]/12.92,((cc[:,:3]+.055)/1.055)**2.4); cc[:,:3]=np.clip(cc[:,:3]**1.18*.80,0,1); at.data.foreach_set('color',cc.astype(np.float32).ravel()); me.materials.append(m or VM); me.shade_smooth(); me.update(); o=link(bpy.data.objects.new(ad,me)); o.location=loc; o.rotation_euler=[math.radians(x) for x in (eul or (0,0,rot))]; o.scale=(s,)*3
    try: me.set_sharp_from_angle(angle=math.radians(38))
    except Exception: pass
    return o
gr=tex('forrest_ground_01',.5,tint=(.30,.50,.30)); rock=tex('rock_face_03',.42,sat=.5,val=1.0,tint=(.86,.86,1.02),bump=1); h,rim=island(3.0,2.6,seed=205,top=gr,rock=rock,flat=.02,irregular=.08)
Z=.16; felt=mat('kece',lin('#0b8a45'),.9,sheen=.06); felt2=mat('kece2',lin('#16ad5a'),.9,sheen=.06); krem=mat('krem',lin('#fff3dc'),.35,coat=.5); mer=mat('mercan',lin('#ff7a55'),.35,coat=.5); koyu=mat('delik',(.012,.02,.02),.8); wh=mat('beyaz',(.86,.88,.92),.18,coat=1); go,cy,pk=glow('go',GO,6),glow('cy',CY,6),glow('pk',PK,6); gold=mat('gold',(1.0,.66,.26),.2,metal=1,coat=.3)
# ---- parkur: değirmenin kemerinden öne, sağ öndeki deliğe
P=[(-1.42,1.35),(-1.42,-1.02),(-.88,-1.62),(1.45,-1.62),(1.95,-1.12),(1.95,.02),(1.42,.52),(.30,.52),(.02,.80),(.02,1.35)]
ins=lambda x,y:sum(((a[1]>y)!=(b[1]>y)) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0] for a,b in zip(P,P[1:]+P[:1]))%2==1
def dis(x,y): return min(math.hypot(x-(a[0]+(b[0]-a[0])*t),y-(a[1]+(b[1]-a[1])*t)) for a,b in zip(P,P[1:]+P[:1]) for t in [max(0,min(1,((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2)))])
o=poly(P,felt,Z)
V=[];F=[]; st=.03
for i in range(int(3.6/st)):
    for j in range(int(3.2/st)):
        x,y=-1.5+i*st,-1.7+j*st; k=int(math.floor((x*.55+y*.84+9)/.36))%2
        if k and all(ins(x+a*st,y+b*st) for a,b in((0,0),(1,0),(0,1),(1,1))): b0=len(V); V+=[(x,y,Z+.002),(x+st,y,Z+.002),(x+st,y+st,Z+.002),(x,y+st,Z+.002)]; F.append((b0,b0+1,b0+2,b0+3))
mesh('serit',V,F,felt2)
# kenar: krem ve mercan, yuvarlak
def dolas():
    r=[]
    for a,b in zip(P,P[1:]+P[:1]):
        if a==P[-1]: continue
        L=math.dist(a,b); m=max(1,round(L/.40)); r+=[((a[0]+(b[0]-a[0])*i/m,a[1]+(b[1]-a[1])*i/m),(a[0]+(b[0]-a[0])*(i+1)/m,a[1]+(b[1]-a[1])*(i+1)/m)) for i in range(m)]
    return r
for i,(a,b) in enumerate(dolas()):
    L=math.dist(a,b); box(L+.03,.15,.30,[krem,mer][i%2],((a[0]+b[0])/2,(a[1]+b[1])/2,Z-.10),(0,0,math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))),bv=.045,seg=4)
for a in P[1:-1]: cyl(.088,.30,krem,(a[0],a[1],Z-.10+.0),n=24,bv=.04)
# ---- değirmen
MX,MY=-.70,1.30; es('degirmen',(MX,MY,Z),0,1.42); es('kanat',(MX,MY-.33*1.42,Z+1.16*1.42),0,1.36,eul=(0,24,0)); plight((MX,MY-1.0,Z+.55),(1,.75,.4),4,.1)
# ---- delik, bayrak, ışık halkası
CX,CY_=1.12,-.62; cyl(.150,.02,koyu,(CX,CY_,Z-.012),n=40,bv=0); torus(.158,.014,krem,(CX,CY_,Z+.008),n=48,k=8); torus(.27,.012,go,(CX,CY_,Z+.012),n=64,k=8)
tube([(CX,CY_,Z-.1),(CX,CY_,Z+1.55)],.022,krem,smooth=False,bz=5); sph(.045,gold,(CX,CY_,Z+1.57),n=20)
bf=mat('bayrak',lin('#ff4d6d'),.5,sheen=.5,emit=lin('#ff4d6d'),es=.25); N=16; V=[];F=[]
for i in range(N+1):
    u=i/N; y=math.sin(u*5.4)*.055*u
    for t in(0,1): V.append((CX+.02+u*.66,CY_+y,Z+1.50-t*.46*(1-u*.0)-(u*.02)-(0 if t==0 else 0)))
for i in range(N): F.append((i*2,i*2+1,i*2+3,i*2+2))
fo=mesh('bay',V,F,bf); mo=fo.modifiers.new('s','SOLIDIFY'); mo.thickness=.014; heart(.12,.03,mat('kalp',(.95,.92,.9),.4),(CX+.36,CY_-.035,Z+1.26),(90,0,0)); plight((CX,CY_-.2,Z+.5),GO,3,.1)
# ---- toplar ve yol
def golf(R,loc,m,kusak):   # renkli top, beyaz kuşak
    sph(R,m,loc,n=48); V=[];F=[]; M_=Matrix.Rotation(math.radians(58),3,'X')@Matrix.Rotation(math.radians(24),3,'Y'); K=64; J=9
    for i in range(K):
        for j in range(J): t=-.24+.48*j/(J-1); v=M_@Vector((math.cos(i*2*math.pi/K)*math.cos(t),math.sin(i*2*math.pi/K)*math.cos(t),math.sin(t)))*R*1.012; V.append((loc[0]+v.x,loc[1]+v.y,loc[2]+v.z))
    for i in range(K):
        for j in range(J-1): a,b=i*J+j,((i+1)%K)*J+j; F.append((a,b,b+1,a+1))
    mesh('kus',V,F,kusak)
mc=mat('mc',lin('#28c4f0'),.2,coat=1,emit=lin('#28c4f0'),es=.12); mp=mat('mp',lin('#ff5fa2'),.2,coat=1,emit=lin('#ff5fa2'),es=.12); R1=.185
A=(-.78,-1.02); golf(R1,(A[0],A[1],Z+R1),mc,wh); torus(.33,.012,cy,(A[0],A[1],Z+.014),n=64,k=8); golf(.165,(1.52,-.98,Z+.165),mp,wh)
for i in range(1,11): t=i/11; sph(.036*(1-.3*t),go,(A[0]+.18+(CX-.2-A[0]-.18)*t,A[1]+.04+(CY_-.02-A[1]-.04)*t,Z+.05+.30*math.sin(math.pi*t)*.35),n=14)
es('sopa',(A[0]-.31,A[1]-.07,Z+.17),0,2.15,mat('sopa',lin('#4a63c8'),.22,metal=.75,coat=.8),eul=(0,-10,-78))
# ---- çevre
es('sakura',(1.98,1.25,Z-.05),20,1.45); es('agac',(-2.22,.55,Z-.05),40,1.18); es('agac2',(.72,1.92,Z-.05),0,1.25); es('direkfener',(1.28,.98,Z-.02),0,1.25); es('tasfener',(2.42,-.10,Z-.03),30,1.0); es('bank',(-2.18,-.62,Z-.02),62,1.0); es('kaya',(-1.95,-1.38,Z-.02),0,1.1); es('kaya2',(2.12,-1.52,Z-.02),50,1.0); es('kardan',(1.22,1.62,Z-.02),-14,.95); es('cali',(-1.95,1.55,Z-.02),0,1.2); es('cali',(.62,.92,Z-.02),80,.85); es('deniztopu',(-1.72,-1.78,Z),0,1.0)
plight((1.70,.80,Z+1.25),(1,.55,.25),7,.08); plight((2.42,-.3,Z+.5),(1,.62,.3),3,.08)
gt=mat('direk',lin('#5a3b2a'),.6); warm=glow('warm',(1,.70,.34),9)
for x,y in((-2.45,.02),(2.55,.62)): cyl(.035,2.15,gt,(x,y,0),n=12,bv=.01)
bulbs([(-2.45,.02,2.12),(-1.4,.6,2.62),(MX,MY-.6,2.9)] if 0 else [(-2.45,.02,2.10),(MX-.2,MY+.4,2.75),(.8,1.9,2.55),(2.55,.62,2.10)],warm,gt,r=.036,sag=.16,every=.20)
R0=lambda x,y:not ins(x,y) and dis(x,y)>.13
grass(h,rim,n=26000,H=.15,seed=4,cols=('#1f6a34','#4fae4c','#c2ea78'),mask=lambda x,y:1 if R0(x,y) else 0); flowers(h,rim,340,['#ff6a9a','#ffd27a','#fff0f4','#9f8cff','#7fd8ff'],6,mask=R0,qr=(.80,.97),clumps=18); sparkles(26,((-2.6,2.6),(-2,1.8),(.6,3.2)),[go,cy,pk])
plight((-1.2,-2.4,2.6),(1,.86,.66),30,.5); plight((1.8,2.0,3.0),(1,.5,.75),20,.3); plight((-2.0,2.0,2.0),(.45,.75,1),20,.3)
finish('golf',q,dict(span=8.6,tx=-1.75,ty=0,tz=.95,elev=20),tz=.62,span=7.7,fill=.95,cy=.7,pk=.5,go=.7,world=.45,wcol='#8aa0d8',elev=29)
