from kitb import *
q=sys.argv[1]; sc=reset(); rng=random.Random(5)
gr=tex('dark_rock',.6,val=.9,sat=.4,tint=(.75,.6,1.0),bump=.8); rock=tex('rock_face_03',.42,sat=.35,val=1.1,tint=(.80,.66,1.0),bump=1)
h,rim=island(3.02,2.65,seed=23,top=gr,rock=rock,flat=.03,irregular=.09)
cy,pk,go=glow('cy',CY,2.8),glow('pk',PK,2.8),glow('go',GO,3.2); vi=glow('vi',(.45,.22,1.0),3.0); warm=glow('warm',(1,.64,.28),5.5); wht=glow('wht',(1,.97,.92),1.5)
gold=mat('gold',(1.0,.60,.18),.16,metal=1,coat=.5); lac=mat('lac',(.030,.018,.095),.12,coat=1,coatr=.04,metal=.3); lac2=mat('lac2',(.11,.045,.30),.18,coat=1,coatr=.05,metal=.2); sil=mat('sil',(.55,.52,.80),.2,metal=1)
Y0=-.05
def hexa(r,z0,z1,m,bv=.04): return poly([(x,y*1.0+Y0) for x,y in ngon(6,r,0)],z0,z1,m,bv)
hexa(2.66,-.05,.16,lac2,.05); hexa(2.36,.15,.36,lac,.05); Z=.362
def hexring(r,z,rad,m,parts=None):
    P=[(x,y+Y0,z) for x,y in ngon(6,r,0)]; tube(P,rad,m,cyclic=True,smooth=False) if parts is None else [tube([Vector(P[i]),Vector(P[(i+1)%6])],rad,mm,smooth=False) for i,mm in parts]
# hexagon corner order starts at +x, counter-clockwise: left half cyan, right half pink
SP=[(0,pk),(1,go),(2,cy),(3,cy),(4,go),(5,pk)]
hexring(2.665,.10,.026,None,SP); hexring(2.36,.345,.020,None,SP); hexring(1.62,Z+.004,.012,vi)
# star/hex inlay on the floor
for a in range(6): t=math.pi/3*a; tube([(1.62*math.cos(t),1.62*math.sin(t)+Y0,Z+.003),(2.30*math.cos(t),2.30*math.sin(t)+Y0,Z+.003)],.008,vi,smooth=False)
for i in range(6):
    A,B=[Vector((x,y+Y0,.26)) for x,y in (ngon(6,2.385,0)[i],ngon(6,2.385,0)[(i+1)%6])]
    for k in range(9): sph(.028,warm,A.lerp(B,(k+.7)/9.4),n=10)
# ---- big halo screen
SC=Vector((0,1.42,2.22)); 
scr=M('scr'); tc=scr.new('TexCoord'); ln=scr.new('VectorMath',operation='LENGTH'); scr.link(tc.outputs['Object'],ln.inputs[0]); mr=scr.new('MapRange'); mr.inputs[2].default_value=1.75; scr.link(ln.outputs['Value'],mr.inputs[0]); cr=scr.new('ValToRGB'); E_=cr.color_ramp.elements; E_[0].color=(.35,.12,.85,1); E_[1].color=(.02,.012,.10,1); x=E_.new(.45); x.color=(.10,.035,.40,1); scr.link(mr.outputs[0],cr.inputs[0]); scr.set(col=(.02,.015,.06),rough=.15,coat=1,emit=cr.outputs[0],es=.60)
cyl(1.72,.12,scr.m,(0,SC.y+.12,SC.z),(90,0,0),n=110,bv=.03); torus(1.76,.065,lac2,(0,SC.y+.05,SC.z),(90,0,0),n=120); 
for s,m in((-1,cy),(1,pk)): tube([(s*1.76*math.sin(a),SC.y-.03,SC.z+1.76*math.cos(a)) for a in np.linspace(.03,2.35,60)],.026,m); tube([(s*1.90*math.sin(a),SC.y+.05,SC.z+1.90*math.cos(a)) for a in np.linspace(.10,2.2,60)],.010,m)
# radial rays + dots on the screen
for i in range(32):
    a=2*math.pi*(i+.5)/32; r0,r1=1.18,1.30+.22*(i%2); tube([(r0*math.sin(a),SC.y-.01,SC.z+r0*math.cos(a)),(r1*math.sin(a),SC.y-.01,SC.z+r1*math.cos(a))],.012,go if i%4==0 else vi,smooth=False)
for i in range(26): a=2*math.pi*(i+.5)/26; sph(.036,warm,(1.62*math.sin(a),SC.y-.02,SC.z+1.62*math.cos(a)),n=12) if SC.z+1.62*math.cos(a)>.9 else None
for s in(-1,1): box(.20,.26,1.25,lac2,(s*1.32,SC.y+.12,Z-.05),(0,s*14,0),bv=.04)
# ---- question crystal: faceted gem with a glowing question mark inside
QC=Vector((0,.12,2.06))
gm=M('gem'); gm.set(col=(.62,.50,1.0),rough=.02,trans=1.0,ior=1.04,coat=.4); lw=gm.new('LayerWeight'); lw.inputs[0].default_value=.25; cr=gm.new('ValToRGB'); cr.color_ramp.elements[0].color=(.02,.008,.12,1); cr.color_ramp.elements[1].color=(.42,.28,1.0,1); gm.link(lw.outputs['Facing'],cr.inputs[0]); gm.set(emit=cr.outputs[0],es=.50); gm=gm.m
def gem(c,r,H,n=8,m=gm,rot=0):
    rings=[(r*.52,H*.40),(r,H*.17),(r*1.0,-H*.03)]; v=[];f=[]
    for k,(rr,z) in enumerate(rings): v+=[(rr*math.cos(2*math.pi*(i+.5*(k%2))/n),rr*math.sin(2*math.pi*(i+.5*(k%2))/n),z) for i in range(n)]
    v+=[(0,0,H*.44),(0,0,-H*.60)]; T_,B_=3*n,3*n+1
    for k in range(2):
        for i in range(n):
            j=(i+1)%n; a,b,c_,d=k*n+i,k*n+j,(k+1)*n+i,(k+1)*n+j
            f+= [(a,b,c_),(b,d,c_)] if k%2==0 else [(a,b,d),(a,d,c_)]
    for i in range(n): j=(i+1)%n; f+=[(T_,i,j),(B_,2*n+j,2*n+i)]
    o=mesh('gem',v,f,m,False); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); 
    E=[(Vector(e.verts[0].co),Vector(e.verts[1].co)) for e in bm.edges]; bm.free(); T(o,c,(0,0,rot)); R_=Matrix.Rotation(math.radians(rot),3,'Z'); return [(R_@a+Vector(c),R_@b+Vector(c)) for a,b in E]
ed=gem(QC,.92,1.95,8,gm,11)
eg=glow('edge',(.62,.50,1.0),1.15)
for a,b in ed: tube([a,b],.0095,eg,smooth=False,bz=1)
o=text('?',glow('qm',(1,.52,.10),2.2),1.45,.06,.0,loc=(0,QC.y-.10,QC.z+.06),rot=(90,0,0))
plight(QC+Vector((0,-1.15,.2)),(1,.72,.40),6,.25); plight(QC+Vector((0,0,-1.0)),(.5,.25,1),12,.2)
torus(1.12,.014,cy,QC,(70,18,0),n=110,k=8); torus(1.20,.011,pk,QC,(72,-20,0),n=110,k=8)
for a,m,tilt in((2.4,cy,(70,18)),(5.6,pk,(72,-20))): 
    R_=Euler((math.radians(tilt[0]),math.radians(tilt[1]),0)).to_matrix(); sph(.055,m,QC+R_@Vector(((1.12 if m is cy else 1.2)*math.cos(a),(1.12 if m is cy else 1.2)*math.sin(a),0)),n=16)
lathe([(0,0),(.62,0),(.62,.06),(.50,.12),(.34,.17),(.30,.28),(.40,.36),(.43,.42),(0,.42)],lac2,60,(0,QC.y,Z)); torus(.62,.016,go,(0,QC.y,Z+.05),n=70); torus(.42,.016,vi,(0,QC.y,Z+.41),n=60); beam((0,QC.y,Z+.42),(0,QC.y,Z+1.6),.34,.62,(.55,.30,1.0),1.5,.55)
# ---- two podiums
def podium(s,m,c,nm):
    pc=paint('pd'+nm,c,.14,.10); 
    with grp((s*1.62,-.78,Z),(0,0,s*26),1.08):
        poly([(-.40,-.24),(.40,-.24),(.46,.10),(.34,.28),(-.34,.28),(-.46,.10)],0,.10,lac2,.03); poly([(-.31,-.17),(.31,-.17),(.36,.09),(.26,.22),(-.26,.22),(-.36,.09)],.09,.92,lac,.03)
        poly([(-.42,-.27),(.42,-.27),(.48,.12),(.34,.28),(-.34,.28),(-.48,.12)],.90,1.02,pc,.035)
        fr=box(.44,.03,.62,glow('pf'+nm,c,1.0),(0,-.175,.19),bv=.03); box(.37,.03,.55,lac,(0,-.186,.225),bv=.02); heart(.135,.05,m,(0,-.215,.50),(90,0,0)); 
        for k in(-1,1): tube([(k*.32,-.185,.10),(k*.32,-.185,.90)],.013,m,smooth=False)
        tube([(-.42,-.275,.96),(.42,-.275,.96)],.014,wht,smooth=False)
        lathe([(0,0),(.20,0),(.20,.04),(.16,.06),(0,.06)],sil,40,(-.0,-.02,1.02)); lathe([(0,.17),(.07,.16),(.12,.11),(.135,.05),(.135,0),(0,0)],paint('bz'+nm,c,.10,.95),40,(0,-.02,1.07)); torus(.165,.012,m,(0,-.02,1.08),n=40,k=8)
        with grp((.29*-s,.06,1.02)): tube([(0,0,0),(0,-.02,.18),(0,-.10,.27)],.012,sil); sph(.042,lac,(0,-.12,.29),n=16); torus(.03,.007,m,(0,-.115,.285),(35,0,0),n=20,k=6)
        # score plate
        box(.62,.05,.24,lac,(0,.20,1.12),(-12,0,0),bv=.03); text({-1:'120',1:'150'}[s],m,.20,.004,.0,loc=(0,.160,1.245),rot=(78,0,0)) 
    plight((s*1.62-.0,-1.55,Z+1.55),c,2.6,.2)
podium(-1,cy,CY,'c'); podium(1,pk,PK,'p')
# ---- answer tiles A B C D floating beside the crystal
TC=[('A',-2.02,.45,2.72,lin('#1ea8f0'),14),('C',-2.26,.35,1.98,lin('#ffb020'),18),('B',2.02,.45,2.72,lin('#ff4a94'),-14),('D',2.26,.35,1.98,lin('#2fd08a'),-18)]
for c,x,y,z,col,r in TC:
    with grp((x,y,z),(0,0,r)): 
        o=poly(ngon(6,.37,math.pi/6),-.05,.05,gold,.03); o.rotation_euler=(math.radians(90),0,0); o=poly(ngon(6,.315,math.pi/6),.03,.085,paint('t'+c,col,.12,.28),.03); o.rotation_euler=(math.radians(90),0,0); text(c,wht,.40,.014,.006,loc=(0,-.10,0),rot=(90,0,0))
# lightning bolts, spotlights
for x,z,s,m,r in((-1.02,3.62,.50,go,10),(1.08,3.56,.50,go,-10)): 
    with grp((x,.55,z),(0,r,0),s*.9): o=poly([(-.02,.45),(.20,.45),(.08,.10),(.26,.10),(-.12,-.50),(.0,-.04),(-.18,-.04)],-.05,.05,m,.02,2); o.rotation_euler=(math.radians(90),0,0)
spot((-2.30,.98,.62),(-1.4,.9,4.6),CY,.15,3.9,a=.55,wide=.60); spot((2.30,.98,.62),(1.4,.9,4.6),PK,.15,3.9,a=.55,wide=.60)
# little steps, crystals, meadow
for i in range(3): box(1.05,.22,.12*(3-i),lac2,(0,Y0-2.19-.19*i,-.03),bv=.02); tube([(-.52,Y0-2.295-.19*i,.12*(3-i)-.03),(.52,Y0-2.295-.19*i,.12*(3-i)-.03)],.011,go,smooth=False)
gc,gp=glass('gc',CY,.36,core=(.02,.16,.5)),glass('gp',PK,.32,core=(.35,.02,.25))
for x,y,m,n in((-1.92,-1.92,gc,6),(1.92,-1.92,gp,6),(-2.72,-.35,gc,5),(2.74,-.30,gp,5),(-2.35,1.40,gc,5),(2.35,1.40,gp,5)): cluster((x,y,h(x,y)),m,n,(.25,.78),(.05,.11),.2,seed=int(x*10+y*7)+90)
def R0(x,y):
    y-=Y0; return max(abs(y)/.866,abs(x)*1.0+abs(y)*.577)>2.72 and not(abs(x)<.6 and y<-1.9)
grass(h,rim,n=17000,H=.12,cols=('#1b2a5e','#4452a8','#a98af0'),seed=4,mask=lambda x,y:1 if R0(x,y) else 0)
flowers(h,rim,190,['#9fdcff','#ff9ad0','#ffe0a0','#d0b0ff'],3,mask=R0,qr=(.75,.97),clumps=16)
sparkles(50,((-2.4,2.4),(-.9,.8),(.9,3.9)),[cy,pk,go],(.008,.022),3)
BAN['quiz']=dict(span=11.8,tz=1.78,x=.665,elev=14,az=-7)
rig(tz=.70,span=8.1,fill=.70,cy=.65,pk=.62,go=.6,world=.34,wcol='#6a50c8'); render('quiz',q)
