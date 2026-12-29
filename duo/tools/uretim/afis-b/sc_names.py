from kitb import *
q=sys.argv[1]; sc=reset(); rng=random.Random(15)
gr=tex('forrest_ground_01',.5,tint=(.5,.60,.42)); rock=tex('rock_face_03',.42,sat=.55,val=1.2,tint=(1.0,.90,.90),bump=1,moss=lin('#4b7a3a'),mossamt=.25)
h,rim=island(3.02,2.6,seed=93,top=gr,rock=rock,flat=.03,irregular=.09)
cy,pk,go=glow('cy',CY,4.0),glow('pk',PK,4.0),glow('go',GO,3.4); warm=glow('warm',(1,.64,.28),7)
gold=mat('gold',(1.0,.58,.15),.15,metal=1,coat=.6,emit=GO,es=.10); brass=mat('brass',(.86,.55,.22),.24,metal=1); wood=tex('rosewood_veneer1',1.1,val=1.5,bump=.2); tin=mat('tin',(.80,.84,.95),.2,metal=1)
B8=S+'/art/baloo800c.ttf'
# ---------- open spiral notebook
NB=(0,-.80,.10); NW,NH=1.76,2.06
pg=M('page'); tc=pg.new('TexCoord'); sp=pg.new('SeparateXYZ'); pg.link(tc.outputs['Object'],sp.inputs[0]); pg.set(col=(.93,.90,.82),rough=.75,emit=(1,.92,.80),es=.03); pg=pg.m
cov=paint('cov',lin('#1c8f86'),.28); ln_=mat('ln',lin('#8db8dc'),.7); rd=mat('rd',lin('#f07a94'),.7); ink=mat('ink',lin('#2a3a8c'),.5); ink2=mat('ink2',lin('#d8386e'),.5)
with grp(NB,(5,0,0)):
    box(NW*2+.26,NH+.16,.07,cov,(0,0,0),bv=.03)
    heads=[('İSİM',('Ada','Arda','Aslı','Alp')),('ŞEHİR',('Ankara','Antalya','Adana','Artvin')),('HAYVAN',('Aslan','Arı','At','Ahtapot')),('BİTKİ',('Ardıç','Ahududu','Armut','Acur'))]
    zf=lambda u:.085+.16*math.sin(min(1,u*1.25)*math.pi)**.8*(1-.35*u)+.03  # page bulge from spine outwards
    for s in(-1,1):
        N=24
        for k_,(inset,dz) in enumerate(((.0,0),(.03,.018),(.06,.036))):
            V=[];F=[]
            for i in range(N+1):
                u=i/N; x=s*(.07+(NW-.09-inset)*u); z=zf(u)*(.55+.45*k_/2)+dz
                for y in(-NH/2+.03+inset*.3,NH/2-.03-inset*.3): V+=[(x,y,z)]
                for y in(-NH/2+.03+inset*.3,NH/2-.03-inset*.3): V+=[(x,y,.04)]
            for i in range(N): b=i*4; F+=[(b,b+4,b+5,b+1),(b+2,b+6,b+4,b),(b+1,b+5,b+7,b+3)]
            b=N*4; F.append((b,b+2,b+3,b+1)); o=mesh('pg',V,F,pg); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
        top=lambda u:zf(u)+.036+.004; X=lambda u:s*(.07+(NW-.15)*u)
        for j in range(9): y=NH/2-.50-.185*j; ribbon([(X(u),y,top(u)) for u in np.linspace(.03,.985,26)],.009,ln_)
        ribbon([(X(u),NH/2-.36,top(u)+.001) for u in np.linspace(.03,.985,26)],.016,rd)
        um=.51; V=[(X(um)-.006,-NH/2+.08,top(um)+.001),(X(um)+.006,-NH/2+.08,top(um)+.001),(X(um)+.006,NH/2-.08,top(um)+.001),(X(um)-.006,NH/2-.08,top(um)+.001)]; mesh('vl',V,[(0,1,2,3)],rd,False)
        for c in range(2):
            hd,ws=heads[(0 if s<0 else 2)+(c if s>0 else 1-c)] ; uc=.27 if c==0 else .76
            sl=(top(uc+.05)-top(uc-.05))/(X(uc+.05)-X(uc-.05)); a=-math.degrees(math.atan(sl))
            text(hd,ink2,.165,.002,0,loc=(X(uc),NH/2-.235,top(uc)+.012),rot=(0,a,0))
            for j,w in enumerate(ws): text(w,ink,.172,.002,0,loc=(X(uc)+rng.uniform(-.03,.03),NH/2-.60-.37*j,top(uc)+.014),rot=(0,a,rng.uniform(-3,3)))
    for i in range(13): y=-NH/2+.14+i*(NH-.28)/12; torus(.105,.017,tin,(0,y,.12),(90,0,0),30,8)
    # ribbon bookmark
    tube([(NW*.55,-NH/2+.02,.10),(NW*.56,-NH/2-.12,.05),(NW*.58,-NH/2-.28,-.02)],.03,pk) if 0 else None
# ---------- the big letter
with grp((-.10,1.02,.0),(-3,0,0),1.0):
    o=text('A',gold,2.85,.20,.045,loc=(0,0,1.13),rot=(90,0,0)); o.data.offset=-.045; 
    for d_,m,r in((.245,go,.0),): text('A',m,1.95,.002,.018,loc=(0,-.232,.68),rot=(90,0,0)) if 0 else None
    cyl(.98,.20,paint('ped',lin('#e03a78'),.2),(0,0,-.02),n=80,bv=.04); cyl(.84,.15,paint('ped2',lin('#ff5f98'),.2),(0,0,.17),n=80,bv=.035); torus(.98,.022,go,(0,0,.165),n=90); torus(.845,.014,go,(0,0,.305),n=90)
plight((-.1,-.3,2.0),(1,.80,.50),14,.35)
# ---------- globe
GX,GY=-1.88,.72; GR=.74
gm=M('globe'); tc=gm.new('TexCoord'); n1=gm.new('TexNoise'); n1.inputs['Scale'].default_value=1.35; n1.inputs['Detail'].default_value=7; n1.inputs['Roughness'].default_value=.55; mp=gm.new('Mapping'); mp.inputs['Location'].default_value=(3.3,1.7,.4); gm.link(tc.outputs['Object'],mp.inputs[0]); gm.link(mp.outputs[0],n1.inputs[0]); cr=gm.new('ValToRGB'); E_=cr.color_ramp.elements; E_[0].color=(*lin('#0c5fc0'),1); E_[0].position=.36; E_[1].color=(*lin('#f3e6b0'),1); E_[1].position=.74
for p,c in((.50,'#29b6ea'),(.515,'#ffe6a0'),(.535,'#6fd35a'),(.62,'#2fa04c'),(.69,'#c9b05a')): x=E_.new(p); x.color=(*lin(c),1)
gm.link(n1.outputs[0],cr.inputs[0]); bp=gm.new('Bump'); bp.inputs['Strength'].default_value=.5; bp.inputs['Distance'].default_value=.04; mr=gm.new('MapRange'); mr.inputs[1].default_value=.51; mr.inputs[2].default_value=.56; gm.link(n1.outputs[0],mr.inputs[0]); gm.link(mr.outputs[0],bp.inputs['Height']); gm.link(bp.outputs[0],gm.b.inputs['Normal']); gm.set(col=cr.outputs[0],rough=.16,coat=.9,coatr=.05,emit=cr.outputs[0],es=.07)
with grp((GX,GY,h(GX,GY)),sc=1.08):
    lathe([(0,0),(.44,0),(.46,.05),(.36,.10),(.16,.14),(.10,.24),(.12,.30),(.07,.36),(0,.36)],wood,48); zc=.36+GR+.10
    with grp((0,0,zc),(0,23,0)): 
        sph(GR,gm.m,(0,0,0),n=64); torus(GR+.085,.030,brass,(0,0,0),(90,0,0),90,10); [cyl(.035,.16,brass,(0,0,s*(GR+.02)-(.0 if s>0 else .06)),n=20) for s in(-1,1)]; [torus(GR*math.cos(a)+.002,.003,mat('grd%d'%i,(1,1,1),.5,alpha=.5),(0,0,GR*math.sin(a)),n=80,k=6) for i,a in enumerate((0,.5,-.5,1.0,-1.0))]
    # little plane with its trail and two pins
    f=lambda t:((GR+.20)*math.cos(-2.75+2.35*t)*1.0,(GR+.20)*math.sin(-2.75+2.35*t),zc-.02+.42*t)
    strand(lambda t:(f(t),mixcol(t,.3),.2+.8*t),.016,2.8,90); p=Vector(f(1)); d=(Vector(f(1))-Vector(f(.97))).normalized()
    with grp() as pl:
        w_=paint('plw',(.95,.96,1),.2); w2=paint('plr',lin('#ff4f86'),.2); sph(.085,w_,(0,0,.0),(.9,.9,2.3),24); box(.62,.12,.024,w2,(0,0,.0),bv=.01); box(.24,.08,.02,w2,(0,0,-.165),bv=.008); box(.02,.13,.10,w2,(0,.06,-.18),bv=.008)
    pl.e.location=p+d*.12; pl.e.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    for a,e_,m in((-1.95,.35,pk),(-1.25,-.05,cy)): d=Vector((math.cos(a)*math.cos(e_),math.sin(a)*math.cos(e_),math.sin(e_))); c=Vector((0,0,zc)); tube([c+d*GR,c+d*(GR+.17)],.010,tin,smooth=False); sph(.052,m,c+d*(GR+.19),n=16)
# ---------- the city: toy houses, Galata and a bridge of lights
CX,CY_=1.62,1.02
cw=[mat('cw%d'%i,lin(c),.55,emit=lin(c),es=.03) for i,c in enumerate(('#ffd9a8','#ff9d8a','#9fd6f0','#f6eedd','#c8a8f0','#a8e0b4'))]; rf=[mat('rf%d'%i,lin(c),.5) for i,c in enumerate(('#e2553f','#c43f52','#3f6fc0','#d8722f'))]; wn=glow('wn',(1,.70,.32),3.4)
def house(x,y,w,d,H,i,rot=0,gable=True):
    with grp((x,y,h(x,y)-.02),(0,0,rot)):
        box(w,d,H,cw[i%6],bv=.015)
        if gable: 
            r_=.34*w+.06; o=mesh('rf',[(-w/2-.05,-d/2-.05,H),(w/2+.05,-d/2-.05,H),(w/2+.05,d/2+.05,H),(-w/2-.05,d/2+.05,H),(0,-d/2-.05,H+r_),(0,d/2+.05,H+r_)],[(0,1,4),(2,3,5),(1,2,5,4),(3,0,4,5),(3,2,1,0)],rf[i%4],False); bevel(o,.012,2); box(.07,.07,.20,cw[3],(w*.22,.02,H+r_*.45),bv=.01); poly(ngon(20,.05),0,.012,wn,0).matrix_world=Matrix.Translation((0,-d/2-.055,H+r_*.42))@Matrix.Rotation(math.radians(90),4,'X')
        else: box(w+.06,d+.06,.05,cw[3],(0,0,H),bv=.012)
        nx=max(1,int(w/.17)); nz=max(1,int(H/.24))
        for a in range(nx):
            for b in range(nz):
                if (a*3+b*5+i)%5==4: continue
                box(.075,.014,.11,wn,((a-(nx-1)/2)*.165,-d/2-.004,.10+b*.22),bv=.01,seg=1)
for a in((-.62,.55,.50,.42,1.05,0),(-.16,.92,.46,.42,1.45,2),(.34,.85,.50,.42,1.15,4),(.80,.45,.46,.42,.92,1),(-.95,-.05,.42,.38,.72,5),(.62,-.10,.50,.40,.66,3)): house(CX+a[0]*.92,CY_+a[1]*.8,*a[2:],rot=rng.uniform(-6,6),gable=a[4]<1.2)
st=tex('stone_block_wall',1.3,val=5.0,sat=.55,bump=.9,tint=(1,.80,.60),ao=False,rough=.8)
with grp((CX-.10,CY_-.02,h(CX,CY_)-.03),sc=1.08):
    lathe([(0,0),(.36,0),(.33,.10),(.31,1.35),(.34,1.38),(.34,1.44),(.30,1.46),(.30,1.66),(.35,1.69),(.35,1.74),(.27,1.76),(0,1.76)],st,48); lathe([(.31,1.75),(.30,1.80),(.05,2.42),(.0,2.44)],mat('gal',lin('#3f6f9c'),.35,metal=.3,coat=.4),48); tube([(0,0,2.40),(0,0,2.62)],.012,brass,smooth=False); sph(.034,go,(0,0,2.64),n=14)
    for i in range(12):
        a=2*math.pi*i/12; box(.085,.02,.12,wn,(.302*math.cos(a),.302*math.sin(a),1.50),(0,0,math.degrees(a)+90),bv=.02,seg=2)
        if i%2==0: [box(.055,.02,.12,wn,(.318*math.cos(a+.25*k),.318*math.sin(a+.25*k),.35+.36*k),(0,0,math.degrees(a+.25*k)+90),bv=.02,seg=2) for k in range(3)]
    torus(.345,.012,warm,(0,0,1.45),n=48,k=8)
# ---------- toy elephant
el=mat('el',lin('#8fb4e8'),.45,coat=.35,sss=.15,sssr=(.2,.2,.3)); el2=mat('el2',lin('#ff9fc0'),.5,coat=.2); iv=mat('iv',(1,.96,.86),.25,coat=.6); bk=mat('bk',(.012,.01,.02),.08,coat=1)
with grp((1.98,-.98,h(1.98,-.98)-.01),(0,0,-62),.92):
    # looks towards -x after rotation; built facing +X
    sph(.42,el,(0,0,.62),(1.22,.98,.95),36)
    for x,y in((-.28,-.20),(-.28,.20),(.26,-.20),(.26,.20)): lathe([(0,0),(.125,0),(.135,.04),(.12,.12),(.115,.45),(0,.45)],el,30,(x,y,0)); [sph(.028,iv,(x+.11*math.cos(a),y+.11*math.sin(a),.035),(1,1,.9),10) for a in(-.6,0,.6)]
    sph(.32,el,(.56,0,.92),(1.0,1.02,1.0),36)
    for s in(-1,1):
        with grp((.50,s*.24,.98),(0,0,s*28)): sph(.30,el,(0,s*.16,-.02),(.22,1.0,1.12),32); sph(.235,el2,(.045,s*.17,-.02),(.18,.95,1.08),28)
        sph(.050,bk,(.80,s*.16,1.00),(.75,1,1.15),18); sph(.016,iv,(.84,s*.15-.012,1.025),n=10); sph(.055,el2,(.77,s*.225,.87),(.6,1,.7),14)
        tube([(.76,s*.12,.80),(.90,s*.14,.74),(1.0,s*.13,.80)],.032,iv,radii=[1.1,.9,.3])
    tube([(.80,0,.90),(.98,0,.80),(1.08,0,.58),(1.18,0,.50),(1.30,0,.62),(1.30,0,.76)],.085,el,radii=[1.3,1.1,.9,.8,.72,.66],bz=6); tube([(-.48,0,.70),(-.62,0,.62),(-.66,0,.46)],.022,el); sph(.04,el2,(-.66,0,.44),(1,1,1.5),12)
    # carries a flower
    p0=Vector((1.30,0,.78)); tube([p0,p0+Vector((.0,0,.16))],.012,mat('stm',(.10,.5,.18),.5)); [sph(.062,paint('ptl',lin('#ffd23a'),.3),p0+Vector((.02,.085*math.cos(a),.22+.085*math.sin(a))),(.5,1,1),14) for a in [2*math.pi*i/6 for i in range(6)]]; sph(.05,paint('pc',lin('#ff7a3a'),.3),p0+Vector((.045,0,.22)),n=14)
# ---------- plants: a big potted sunflower and a leafy one
with grp((-2.10,-.92,h(-2.1,-.92)-.01)):
    lathe([(0,0),(.19,0),(.25,.34),(.29,.35),(.29,.43),(.25,.44),(.24,.40),(0,.38)],paint('pot',lin('#ff7a55'),.35),44); cyl(.235,.02,mat('soil',(.05,.03,.02),.9),(0,0,.385),n=30,bv=0); torus(.262,.012,go,(0,0,.20),n=40,k=8) if 0 else None
    stm=mat('sst',lin('#3f9f3c'),.5); lf=mat('slf',lin('#4fb845'),.45,coat=.2)
    for x,y,H,r,rot in((-.02,0,1.28,.25,(68,0,14)),(-.17,.06,.92,.17,(62,0,-22)),(.17,.05,.80,.15,(66,0,34))):
        tube([(x*.4,y*.4,.38),(x*.9,y,.38+(H-.38)*.55),(x,y,H)],.026,stm); 
        for k,(t,s) in enumerate(((.45,1),(.62,-1))): 
            z=.38+(H-.38)*t; L_=.30*H/1.28; ribbon([(x*.8+s*L_*u,y-.06*u,z+.12*math.sin(u*2.4)) for u in np.linspace(0,1,10)],[.13*math.sin(math.pi*min(1,u*.92+.05))**.8+.004 for u in np.linspace(0,1,10)],lf,up=(0,-.6,1))
        with grp((x,y-.03,H+.02),rot):
            pt=paint('pt',lin('#ffc42e'),.4,.06)
            for ring,(n,rr,tl) in enumerate(((17,1.0,8),(14,.82,24))):
                for i in range(n): 
                    a=360*i/n+ring*11; o=sph(r*.42,pt,(0,0,0),(1.0,.36,.10),14); o.matrix_world=Matrix.Rotation(math.radians(a),4,'Z')@Matrix.Translation((r*rr*.78,0,.02+ring*.02))@Matrix.Rotation(math.radians(-tl),4,'Y')@Matrix.Diagonal((1,.36,.10,1))
            sph(r*.50,mat('sc',lin('#6a3a18'),.7),(0,0,.03),(1,1,.42),30); [sph(.012,mat('sd',lin('#c98a3a'),.6) if 'sd' not in bpy.data.materials else bpy.data.materials['sd'],(r*.42*math.sqrt(i/40)*math.cos(2.4*i),r*.42*math.sqrt(i/40)*math.sin(2.4*i),.03+r*.21*math.sqrt(max(0,1-(i/40)*.72))),n=8) for i in range(40)]
# ---------- pencil and stopwatch (the ticking last seconds)
pencil(Vector((-.95,-2.10,.17)),Vector((-2.07,-2.02,.82)),.075,lin('#ff4f8f'),'n')
with grp((1.02,-2.10,h(1.02,-2.10)+.33),(-20,0,-14)):
    lathe([(0,.10),(.29,.10),(.33,.05),(.33,-.05),(.29,-.10),(0,-.10)],brass,56,rot=(90,0,0)); cyl(.285,.012,mat('dial',(1,.97,.90),.4,emit=(1,.9,.75),es=.12),(0,-.098,0),(90,0,0),n=48,bv=0); o=sector(0,.235,0,1.5,.006,glow('sw',PK,1.3),20,-.112)
    for i in range(12): a=2*math.pi*i/12; tube([(.225*math.sin(a),-.114,.225*math.cos(a)),(.26*math.sin(a),-.114,.26*math.cos(a))],.008,mat('tk',(.05,.04,.12),.4) if 'tk' not in bpy.data.materials else bpy.data.materials['tk'],smooth=False)
    tube([(0,-.122,0),(.22*math.sin(1.5),-.122,.22*math.cos(1.5))],.013,mat('hd',(.05,.04,.12),.3),smooth=False); sph(.025,brass,(0,-.122,0),n=14); cyl(.055,.09,brass,(0,0,.33),n=24); cyl(.075,.05,brass,(0,0,.42),n=24)
R0=lambda x,y:not(abs(x)<1.98 and -1.96<y<.36) and math.hypot(x+.1,y-1.02)>1.0 and math.hypot(x-CX,y-CY_)>.9 and math.hypot(x-GX,y-GY)>.52 
clr=lambda x,y:R0(x,y) and math.hypot(x-1.98,y+.98)>.55 and math.hypot(x+2.1,y+.92)>.36 and math.hypot(x-1.02,y+2.10)>.42 and math.hypot(x+1.2,y+2.05)>.30
grass(h,rim,n=26000,H=.14,seed=4,cols=('#1f6238','#48a850','#bfe46a'),mask=lambda x,y:1 if R0(x,y) else 0)
flowers(h,rim,230,['#ffffff','#ffd27a','#ff9ac0','#9fd4ff'],3,mask=clr,qr=(.6,.97),clumps=17); scatter(['fern_02'],h,rim,7,(.2,.32),seed=5,mask=clr,qr=(.82,.97)); scatter(['rock_moss_set_02'],h,rim,6,(.12,.24),seed=7,mask=clr,qr=(.85,.97))
for x,y,s,sd in((-1.05,2.05,1.55,3),(.62,2.30,1.55,8),(2.55,.28,.95,5)): tree((x,y,h(x,y)),s,sd,.05,cols=('#1f6a45','#4fae4c','#c0e468'),n=5200,leaf=.06,blobs=7)
# floating letters
lc,lp,lg=[mat('L'+n,c,.15,coat=.8,emit=e,es=.75) for n,c,e in(('c',(.03,.45,.95),(.05,.5,1)),('p',(.95,.06,.35),(1,.08,.4)),('g',(1,.52,.08),(1,.5,.08)))]
for c,l,m,s,r in(('B',(-1.35,-.1,2.72),lc,.62,-12),('Z',(.98,.0,3.18),lp,.56,14),('K',(-.62,.1,3.45),lg,.50,8),('Ş',(-2.62,.3,2.55),lp,.46,-16),('M',(.35,.0,3.62),lc,.42,-8),('E',(2.48,.4,2.70),lg,.44,16)): text(c,m,s,.05,.014,loc=l,rot=(90,r,0))
for c,l,m,s,r in ()and(('B',(-.98,-.1,2.55),cy,.42,-12),('Z',(.92,-.2,2.92),pk,.40,14),('K',(-.35,.1,3.15),go,.34,8),('Ş',(-2.55,.3,2.72),pk,.30,-16),('M',(.38,.0,3.42),cy,.28,-8)): text(c,m,s,.03,.012,loc=l,rot=(90,r,0))
plight((1.9,-1.9,1.9),(1,.92,.85),14,.4); plight((-2.0,-1.7,1.9),(1,.92,.85),12,.4)
sparkles(34,((-2.2,2.2),(-.9,.3),(1.4,3.5)),[cy,pk,go],(.008,.020),3)
BAN['names']=dict(span=11.8,tz=1.32,x=.665,elev=19,az=-7)
rig(tz=.66,span=8.1,fill=.90,cy=.6,pk=.6,go=.75,world=.42,wcol='#7088d0'); render('names',q)
