import sys; sys.path.insert(0,'/tmp/duo-uretim/artB/src')
from kitb import *
import time
W_='/tmp/duo-uretim/wheel/out'
what=sys.argv[1]; q=sys.argv[2]; sc=reset(); K={'l':.5,'h':1}[q]; SP={'l':14,'h':30}[q]
Y=(0,1,0)
def ortho(w,h,span,loc=(0,-20,0),tgt=(0,0,0),lens=None):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); link(o); sc.camera=o; o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if lens: c.lens=lens
    else: c.type='ORTHO'; c.ortho_scale=span
    sc.render.resolution_x=int(w*K); sc.render.resolution_y=int(h*K)
def go_(name,sp=1):
    sc.render.threads=3; sc.cycles.samples=int(SP*sp); sc.render.filepath=f'{W_}/{name}.exr'; t=time.time(); bpy.ops.render.render(write_still=True); tonpy(sc.render.filepath); print('RENDER',name,round(time.time()-t,1),flush=True)
def world(c,st):
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(*lin(c),1); b.inputs[1].default_value=st
def area(loc,tgt,sx,sy,col,e):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.color=col; l.energy=e; o=bpy.data.objects.new('a',l); link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
gold=mat('gold',(1.0,.60,.17),.17,metal=1.0,coat=.5); gold2=mat('gold2',(.95,.50,.14),.30,metal=1.0); lac=mat('lac',(.10,.018,.13),.14,coat=1,coatr=.05,metal=.2); lac2=mat('lac2',(.22,.03,.20),.16,coat=1,coatr=.05)
wh=mat('wht',(1,.98,.94),.28,coat=.6,emit=(1,.95,.88),es=.22); dkk=mat('dkk',(.012,.006,.03),.22,coat=1,coatr=.06); warm=glow('warm',(1,.66,.30),3.2,.25)
def soft():
    world('#8a78d8',.55); area((0,-7,6.5),(0,0,0),7,3.5,(1,.95,.9),620); area((0,-9,0),(0,0,0),9,9,(1,.95,1),260); area((-6,-4,1.5),(0,0,0),2,5,(.45,.8,1),170); area((6,-4,1.5),(0,0,0),2,5,(1,.5,.75),170)
R=1.5; N=14; SEG=2*math.pi/N
if what=='disk':
    soft()
    L=['BIG','200','ÇAL','400','×2','300','İFLAS','500','GIFT','250','PAS','600','JOKER','800']; C=['#000','#12a5ea','#6a22d6','#ff6a24','#10b07a','#ff4a9e','#000','#ffab14','#d633b4','#4058f2','#efe6ff','#f8344e','#0f9fae','#8a3cf0']
    lathe([(0,.02),(R+.10,.02),(R+.10,-.05),(0,-.05)],gold2,160,rot=(90,0,0))
    def st(s,am,r0,stp,size,mt,wd=1):
        for k,ch in enumerate(s):
            r=r0-stp*k; o=text(ch,mt,size*(1-.05*k),.028,.010,loc=(r*math.sin(am),-.105,r*math.cos(am)),rot=(90,math.degrees(am),0)); o.scale=(wd,1,1)
    glp=glow('ifl',(1,.10,.36),2.0,.12); glit=M('glit'); vo=glit.new('TexVoronoi'); vo.inputs['Scale'].default_value=60; cr=glit.new('ValToRGB'); cr.color_ramp.elements[0].color=(1,.42,.05,1); cr.color_ramp.elements[1].color=(1,.86,.42,1); sp_=glit.new('SeparateColor'); glit.link(vo.outputs['Color'],sp_.inputs[0]); glit.link(sp_.outputs[0],cr.inputs[0]); mr=glit.new('MapRange'); mr.inputs[3].default_value=.12; mr.inputs[4].default_value=.55; glit.link(sp_.outputs[1],mr.inputs[0]); glit.set(col=cr.outputs[0],rough=mr.outputs[0],metal=.9,coat=.4,emit=cr.outputs[0],es=.22); glit=glit.m
    vio=mat('vio',(.16,.015,.30),.25,coat=.8); 
    for i in range(N):
        a0,a1=i*SEG,(i+1)*SEG; am=(a0+a1)/2; s=L[i]
        if s=='BIG':
            for f0,f1,m in((0,.25,dkk),(.25,.75,glit),(.75,1,dkk)): sector(.28,R+.06,a0+SEG*f0,a0+SEG*f1,.05,m,8,-.03)
            for f in(.25,.75): a=a0+SEG*f; tube([(.3*math.sin(a),-.085,.3*math.cos(a)),(R*math.sin(a),-.085,R*math.cos(a))],.008,gold,smooth=False)
            st('3000',am,1.31,.215,.235,vio)
            for f in(.125,.875):
                for k in range(3): a=a0+SEG*f; r=1.34-k*.17; o=poly(star_pts(.030),0,.012,glp,0); T(o,(r*math.sin(a),-.085,r*math.cos(a)),(90,math.degrees(a),0))
        else:
            m=dkk if s=='İFLAS' else paint('p%d'%i,lin(C[i]),.16,.10); sector(.28,R+.06,a0,a1,.05,m,14,-.03)
            if s=='İFLAS': st(s,am,1.31,.205,.25,glp)
            elif s=='JOKER': st(s,am,1.31,.205,.25,mat('jy',(1,.80,.26),.25,coat=.7,emit=(1,.7,.2),es=.25))
            elif s=='PAS': st(s,am,1.24,.30,.36,vio)
            elif s=='ÇAL': st(s,am,1.24,.30,.36,mat('cy_',(.75,.96,1),.25,coat=.7,emit=(.5,.9,1),es=.25))
            elif s=='×2': 
                st('×',am,1.27,.3,.34,wh); st('2',am,.98,.3,.50,mat('jy2',(1,.84,.32),.25,coat=.7,emit=(1,.7,.2),es=.25))
            elif s=='GIFT':
                with grp((1.10*math.sin(am),-.10,1.10*math.cos(am)),(0,math.degrees(am),0),1.12) as g:
                    with grp((0,-.10,0),(18,0,24)):
                        bx=paint('gb',(1,.93,.98),.18,.12); rb=paint('gr',(1,.55,.06),.15,.15); box(.36,.36,.30,bx,(0,0,-.18),bv=.025); box(.41,.41,.10,bx,(0,0,.10),bv=.025); box(.10,.375,.31,rb,(0,0,-.183),bv=.012); box(.375,.10,.31,rb,(0,0,-.183),bv=.012); box(.105,.425,.105,rb,(0,0,.10),bv=.012); box(.425,.105,.105,rb,(0,0,.10),bv=.012)
                        for s_ in(-1,1): torus(.085,.030,rb,(s_*.085,0,.27),(90,s_*35,0),32,10,(1,1,1))
                        sph(.045,rb,(0,0,.22))
            else: st(s,am,1.24,.30,.40,wh)
        a=a0; tube([(.3*math.sin(a),-.085,.3*math.cos(a)),((R+.02)*math.sin(a),-.085,(R+.02)*math.cos(a))],.017,gold,smooth=False); r=R-.055; cyl(.036,.10,gold,(r*math.sin(a),-.07,r*math.cos(a)),(90,0,0),n=20,bv=.0); sph(.048,gold,(r*math.sin(a),-.18,r*math.cos(a)),n=20)
    torus(R+.035,.022,gold,(0,-.085,0),(90,0,0),160,10); torus(.36,.05,gold,(0,-.08,0),(90,0,0),90,12)
    ortho(1024,1024,3.24); go_('disk')
if what=='cember':
    soft()
    lathe([(R+.03,.05),(R+.02,-.16),(R+.05,-.21),(R+.085,-.21),(R+.10,-.17),(R+.10,-.15)],gold,200,rot=(-90,0,0),sc=(1,1,1)); 
    lathe([(R+.10,.15),(R+.10,.12),(R+.24,.12),(R+.24,.15)],lac2,200,rot=(90,0,0)); lathe([(R+.24,.15),(R+.24,.17),(R+.26,.21),(R+.31,.21),(R+.34,.16),(R+.34,-.05)],gold,200,rot=(90,0,0))
    for i in range(28):
        a=2*math.pi*(i+.5)/28; x,z=(R+.17)*math.sin(a),(R+.17)*math.cos(a); torus(.060,.014,gold,(x,-.125,z),(90,0,0),24,8); sph(.052,glow('bl',(1,.74,.42),1.15,.3) if i==0 else bpy.data.materials['bl'],(x,-.15,z),n=20)
    ortho(1100,1100,3.76); go_('cember')
if what=='gobek':
    soft()
    lathe([(0,.34),(.10,.33),(.20,.27),(.30,.20),(.36,.12),(.40,.06),(0,.06)],gold,80,rot=(90,0,0)); torus(.33,.022,gold2,(0,-.19,0),(90,0,0)); heart(.165,.080,paint('hh',(.95,.02,.22),.08,.28),(0,-.355,0),(90,0,0))
    ortho(300,300,.90); go_('gobek',1.5)
if what=='ok':
    soft(); rd=paint('ptr',(1,.03,.22),.10,.22)
    o=poly([(-.15,.12),(-.12,.17),(.12,.17),(.15,.12),(.035,-.40),(0,-.43),(-.035,-.40)],-.05,.05,rd,.028); o.rotation_euler=(math.radians(90),0,0); o2=poly([(-.185,.10),(-.15,.205),(.15,.205),(.185,.10),(.052,-.42),(0,-.465),(-.052,-.42)],-.075,-.045,gold,.012); o2.rotation_euler=(math.radians(90),0,0); sph(.088,gold,(0,-.06,.07),n=32); sph(.04,wh,(0,-.135,.07),n=20)
    ortho(200,340,1.36*.5,(0,-20,-.13),(0,0,-.13)); sc.camera.data.ortho_scale=.80; go_('ok',1.5)
if what=='kabuk':
    world('#5a3aa8',.45); area((0,-7,6.5),(0,0,0),7,3.5,(1,.9,.95),420); area((0,-9,0),(0,0,0),9,9,(1,.9,1),150); area((-6,-3,1),(0,0,0),2,5,(.3,.75,1),320); area((6,-3,1),(0,0,0),2,5,(1,.35,.65),320)
    fan=[]
    for i,c in enumerate(('#4a1590','#a3237f')): fan.append(mat('f%d'%i,lin(c),.22,coat=1,coatr=.05,emit=lin(c),es=.16))
    n=16; A0=0; g3=glow('wb',(1,.70,.34),2.6,.25)
    for i in range(n):
        a0=2*math.pi*(i-.5)/n; a1=2*math.pi*(i+.5)/n; am=(a0+a1)/2; Rr=2.02; cx,cz=Rr*math.sin(am),Rr*math.cos(am); rr=Rr*math.tan((a1-a0)/2)
        P=[(0,0)]+[(cx-rr*math.cos(w)*math.cos(am)+rr*math.sin(w)*math.sin(am),cz+rr*math.cos(w)*math.sin(am)+rr*math.sin(w)*math.cos(am)) for w in np.linspace(0,math.pi,18)]
        o=poly(P,0,.10,fan[i%2],.03,3,60); T(o,(0,.05*(i%2),0),(90,0,0)); e=[(x,-.13,z) for x,z in P[1:]]; tube(e,.024,gold,smooth=False)
        # inner petal line
        e2=[(x*.90,-.115,z*.90) for x,z in P[1:]]; tube(e2,.010,glow('pl%d'%(i%2),((.35,.65,1),(1,.35,.62))[i%2],1.6),smooth=False)
        for w in np.linspace(0,1,6)[1:]: p=e[int(round(w*17))]; sph(.045,g3,(p[0],p[1]-.03,p[2]),n=12)
    ortho(1100,1100,5.0); go_('kabuk',.8)
if what in('zilA','zilB'):
    c,h1=(CY,'#19a8f0') if what=='zilA' else (PK,'#ff3d92'); world('#6a58c8',.45); area((0,-3.2,7),(0,0,0),6,2.2,(1,.97,.97),620); q1=area((-5,-2,2),(0,0,.3),2,3,(.5,.8,1),200); q2=area((5,-2,2),(0,0,.3),2,3,(1,.5,.8),200); q3=area((0,-7,2),(0,0,.4),5,3,(1,.95,1),160); q1.visible_glossy=q2.visible_glossy=q3.visible_glossy=False
    lathe([(0,0),(1.0,0),(1.04,.05),(1.04,.16),(.98,.24),(.86,.26),(.86,.20),(0,.20)],gold,120); lathe([(0,.20),(.84,.20),(.84,.30),(0,.30)],lac,100); torus(.90,.022,glow('zr',c,3.5,.2),(0,0,.262),n=100)
    m=glass('zd',lin(h1),.55,.05,core=tuple(min(1,x*1.1+.06) for x in lin(h1)),ior=1.4,trans=.12); lathe([(.80,.24),(.80,.36),(.77,.50),(.69,.63),(.55,.745),(.36,.82),(.16,.855),(0,.86)],m,120)
    hb=heart(.30,.10,gold,(0,-.40,.74),(38,0,0))
    for i in range(20): a=2*math.pi*i/20; sph(.036,warm,(1.0*math.cos(a),1.0*math.sin(a),.225),n=12)
    e=math.radians(40); ortho(560,460,2.36,(0,-10*math.cos(e),10*math.sin(e)+.34),(0,0,.34)); go_(what,1.4)

if what=='sunucu':
    # Mikro: altin/pembe retro mikrofon, papyonlu
    world('#8a78d8',.5); area((0,-7,6),(0,0,0),5,3,(1,.95,.9),520); area((0,-9,0),(0,0,0),6,6,(1,.95,1),160); area((-5,-3,2),(0,0,.4),2,5,(.35,.8,1),260); area((5,-3,2),(0,0,.4),2,5,(1,.40,.68),260)
    body=paint('mb',(1,.80,.42),.16,.05); body=mat('mb2',(1.0,.66,.24),.20,metal=1,coat=.6); face=paint('mf',(1,.93,.88),.28,.16); grl=mat('grl',(.20,.03,.24),.35,coat=.4); red=paint('bow',(.95,.03,.30),.2,.18); 
    def cap(rx,ry,hz,mt,n=64,dy=0,seg=28,z0=0):
        P=[]
        for i in range(seg+1): a=-math.pi/2+math.pi*i/seg; P.append((rx*max(0,math.cos(a)),(hz if a>0 else -hz)+rx*math.sin(a)))
        o=lathe(P,mt,n); o.scale=(1,ry/rx,1); o.location=(0,dy,z0); return o
    cap(.52,.46,.34,grl,z0=.55); 
    for k in range(-5,6):   # yatay izgara halkalari
        z=.55+k*.105; zz=max(0,abs(z-.55)-.34); r=math.sqrt(max(.0,.53**2-zz**2)); torus(r,.030,body,(0,0,z),(0,0,0),80,10,(1,.885,1))
    for a in(-90,-52,52,90,-128,128,180): 
        w=math.radians(a); pts=[]
        for i in range(25): t=-math.pi/2+math.pi*i/24; rr=.545*math.cos(t); z=.55+(.34 if t>0 else -.34)+.545*math.sin(t); pts.append((rr*math.sin(w),-rr*math.cos(w)*.885,z))
        tube(pts,.034,body)
    # yuz maskesi
    fc=[(.40*math.cos(t)*(1 if True else 1),.31*math.sin(t)) for t in np.linspace(0,2*math.pi,48,endpoint=False)]
    o=sph(1,face,(0,-.33,.60),(.40,.20,.315),48); o2=torus(1,.075,body,(0,-.395,.60),(90,0,0),80,12); o2.scale=(.405,.32,.60)
    # govde
    lathe([(0,-.62),(.20,-.62),(.24,-.58),(.21,-.20),(.30,-.12),(.36,-.05),(.36,.03),(0,.03)],body,72); torus(.345,.030,glow('ng',(1,.36,.62),2.2,.15),(0,0,.0),n=80)
    lathe([(0,-.80),(.44,-.80),(.48,-.76),(.46,-.70),(.26,-.62),(0,-.60)],body,72)
    for s_ in(-1,1):
        o=poly([(0,-.05),(.26*s_,-.17),(.31*s_,-.13),(.31*s_,.13),(.26*s_,.17),(0,.05)],-.055,.055,red,.035,4); T(o,(0,-.36,-.15),(90,0,0))
    o=sph(.075,red,(0,-.40,-.15),(1,.8,1.1),24)
    ortho(420,560,2.36,(0,-10*math.cos(.08),10*math.sin(.08)+.335),(0,0,.335)); sc.camera.data.ortho_scale=2.46; go_('sunucu',1.6)
if what=='perde':
    # portre sahne arkasi: 780x1690, ust: karanlik kubbe + ampul kemeri, yanlarda perde, altta parlak zemin
    world('#3a2a80',.22); W,H=4.0,8.66
    def curtain(sx,col,nm):
        m=mat(nm,col,.42,sheen=.6,coat=.12,emit=col,es=.05); NX,NZ=150,60; v=[];f=[]
        for j in range(NZ+1):
            z=-3.2+(8.2)*j/NZ; u=j/NZ; g=(1-u)
            wdt=1.02-.34*math.exp(-((z-.2)/.9)**2)+.10*math.exp(-((z+3.2)/1.0)**2)
            for i in range(NX+1):
                x=i/NX; fold=math.sin(x*math.pi*2*5.5+.6*math.sin(z*.8))*(.10+.05*math.sin(x*9)); v.append((sx*(2.35-wdt*x*1.0),.2-fold-.10*x,z))
        for j in range(NZ):
            for i in range(NX): b=j*(NX+1)+i; f.append((b,b+1,b+NX+2,b+NX+1))
        o=mesh(nm,v,f,m); torus(.0001,.0001,gold,(50,0,0),n=8,k=4)
        for k in range(26): z=.2+.0; 
        tube([(sx*(2.40),-.10,.24),(sx*2.0,-.16,.17),(sx*(1.66),-.12,.26)],.050,gold)
    curtain(-1,(.10,.05,.42),'pL'); curtain(1,(.42,.03,.26),'pR')
    # arka duvar: dikey seritler
    bk=mat('bk',(.055,.020,.16),.34,coat=.6,coatr=.12); bk2=mat('bk2',(.085,.022,.20),.34,coat=.6,coatr=.12)
    for i in range(17): x=-2.2+i*.275; box(.262,.12,9.4,(bk,bk2)[i%2],(x,1.55,-3.4),bv=.02)
    # ampul kemeri
    wb=glow('wb2',(1,.66,.30),4.2,.25); 
    for R_,yy in((1.90,1.05),):
        pts=[(R_*math.sin(t),yy,.15+R_*1.42*math.cos(t)) for t in np.linspace(-1.95,1.95,80)]; tube(pts,.055 if R_>1.5 else .04,gold)
        for k,t in enumerate(np.linspace(-1.9,1.9,int(30*R_))): sph(.052 if R_>1.5 else .036,wb,(R_*math.sin(t),yy-.07,.15+R_*1.42*math.cos(t)),n=12)
    # zemin + basamak
    fl=mat('fl',(.05,.015,.12),.13,coat=1,coatr=.05); box(9,9,.2,fl,(0,-1.0,-3.0),bv=0)
    cyl(1.95,.16,lac2,(0,.4,-2.9),n=120,bv=.03); torus(1.95,.03,gold,(0,.4,-2.74),n=140); torus(1.70,.012,glow('cg',CY,3,.1),(0,.4,-2.735),n=120); torus(1.60,.012,glow('pg',PK,3,.1),(0,.4,-2.735),n=120)
    for i in range(54): a=2*math.pi*i/54; sph(.028,wb,(1.965*math.cos(a),.4+1.965*math.sin(a),-2.82),n=10)
    for i in range(3): box(6,.12,.02,glow('ln%d'%i,((.2,.6,1),(1,.4,.7),(1,.6,.3))[i],1.4),(0,-1.9-.55*i,-2.895),bv=0)
    area((-2.4,-3.5,4.5),(-1.7,.2,.5),1.2,1.2,(.25,.70,1),330); area((2.4,-3.5,4.5),(1.7,.2,.5),1.2,1.2,(1,.25,.58),330); area((0,-4,5.5),(0,1.0,0),2,2,(1,.75,.95),200); area((0,-2,4.8),(0,1.5,1),2.4,.4,(.75,.45,1),60)
    spot((-1.15,-.4,4.05),(.55,.4,-2.6),(.45,.80,1.0),r=.13,L=6.4,a=.30,wide=1.0); spot((1.15,-.4,4.05),(-.55,.4,-2.6),(1.0,.45,.74),r=.13,L=6.4,a=.30,wide=1.0)
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); link(o); sc.camera=o; o.location=(0,-15.5,1.4); o.rotation_euler=(Vector((0,0,.62))-Vector(o.location)).to_track_quat('-Z','Y').to_euler(); c.sensor_fit='VERTICAL'; c.sensor_height=36; c.lens=36*15.5/8.3; sc.render.film_transparent=False
    sc.render.resolution_x=int(860*K); sc.render.resolution_y=int(1720*K); go_('perde',.8)
