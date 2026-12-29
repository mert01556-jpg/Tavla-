from kit3 import *
q=sys.argv[1]; sc=reset(); rng=random.Random(61)
def wet(name,sc_,**k):
    t=tex(name,sc_,**k); n=t.node_tree.nodes; b=next(x for x in n if x.type=='BSDF_PRINCIPLED'); b.inputs['Coat Weight'].default_value=.9; b.inputs['Coat Roughness'].default_value=.07; return t
cob=wet('cobblestone_floor_08',.55,val=.55,sat=.35,tint=(.72,.82,1.05),bump=.9); rock=tex('rock_face_03',.42,sat=.4,val=.95,tint=(.86,.86,1.05),bump=1)
h,rim=island(3.0,2.6,seed=191,top=cob,rock=rock,flat=.015,irregular=.07,edge=.12)
slab=wet('monastery_stone_floor',.55,val=.62,sat=.35,tint=(.80,.86,1.05),bump=.6); brick=tex('stone_block_wall',1.0,val=1.25,sat=.7,tint=(1.0,.70,.62),bump=.9); brick2=tex('stone_block_wall',.9,val=.55,sat=.4,tint=(.72,.78,1.0),bump=.7); trim=tex('white_plaster_02',.7,val=.60,tint=(.80,.76,.80),bump=.2); wood=tex('dark_wood',1.0,val=1.2,sat=1.1,bump=.25,tint=(1,.72,.55)); green=tex('dark_wood',1.0,val=.9,sat=.5,tint=(.30,.62,.58),bump=.2)
brass=mat('brass',(.95,.58,.20),.22,metal=1); iron=mat('iron',(.03,.035,.05),.35,metal=.7,coat=.4); gold=mat('gold',(1.0,.66,.26),.2,metal=1,coat=.3); blk=mat('blk',(.010,.011,.018),.45)
go,cy,pk,warm=glow('go',GO,4),glow('cy',CY,4.5),glow('pk',PK,4.5),glow('warm',(1,.62,.28),10)
am_=glow('amb',(1,.50,.10),5); ams=glow('ambs',(1,.60,.16),1.5)
# curb around the pavement
SW=[(-2.35,2.2),(-2.55,1.15),(-.98,-.42),(.98,-.42),(2.55,1.15),(2.35,2.2)]
SW=[(x*.98,y) for x,y in SW]; o=extr([p for p in SW],.13,slab,.03); o.location=(0,0,-.04); SZ=.09
# ---------- building
def win(w,hh,lit=2.2,blind=False,arch=False,c1=(1,.50,.16),c2=(1,.78,.42),fig=None,frame=None,n=(2,3)):
    fr=frame or green
    def f():
        g=M('wl%d'%rng.randrange(10**6)); g.n.remove(g.b); tc=g.new('TexCoord'); s=g.new('SeparateXYZ'); g.link(tc.outputs['Generated'],s.inputs[0]); r=g.new('ValToRGB'); r.color_ramp.elements[0].color=(*c1,1); r.color_ramp.elements[1].color=(*c2,1); g.link(s.outputs[2],r.inputs[0]); e=g.new('Emission'); e.inputs[1].default_value=lit; g.link(r.outputs[0],e.inputs[0]); g.link(e.outputs[0],g.out.inputs[0])
        mesh('gl',[(-w/2,.03,0),(w/2,.03,0),(w/2,.03,hh),(-w/2,.03,hh)],[(0,1,2,3)],g.m,smooth=False)
        if fig: fig()
        if blind:
            for i in range(int(hh/.055)): box(w*.98,.030,.010,mat('slat',(.10,.055,.03),.5) if 'slat' not in bpy.data.materials else bpy.data.materials['slat'],(0,-.005,.03+i*.055),(28,0,0),bv=0)
        for i in range(n[0]+1): box(.045 if 0<i<n[0] else .075,.09,hh,fr,(-w/2+w*i/n[0],-.02,0),bv=.008)
        for i in range(n[1]+1): box(w+.06,.085,.04 if 0<i<n[1] else .075,fr,(0,-.02,hh*i/n[1]-.02),bv=.008)
        box(w+.26,.20,.07,trim,(0,-.06,-.10),bv=.015); box(w+.22,.13,.12,trim,(0,-.03,hh+.03),bv=.02); box(.16,.17,.18,trim,(0,-.05,hh+.02),bv=.02)
    return f
def hatman():
    s=mat('sil',(.012,.010,.018),.9) if 'sil' not in bpy.data.materials else bpy.data.materials['sil']; k=lambda P: T(poly(P,s),(0,0.018,0),(90,0,0))
    el=lambda cx,cy_,a,b,n=30:[(cx+a*math.cos(2*math.pi*i/n),cy_+b*math.sin(2*math.pi*i/n)) for i in range(n)]
    k(el(.02,.16,.21,.27)); k(el(0,.46,.085,.11)); k(el(0,.545,.19,.028)); k([(-.115,.55),(.115,.55),(.10,.66),(.03,.645),(-.03,.67),(-.095,.655)]); k([(.07,.43),(.17,.40),(.18,.43),(.20,.43),(.20,.37),(.165,.365),(.07,.41)])
F1=1.28; TOP=2.62; Lw=1.72
def facade(L,ground,upper,extra=None):
    def f():
        box(L,.30,TOP,brick,(L/2,.15,0),bv=0); box(L+.02,.36,.22,brick2,(L/2,.15,0),bv=.02); box(L+.02,.40,.10,trim,(L/2,.14,F1),bv=.025); box(L+.04,.46,.08,trim,(L/2,.13,TOP-.10),bv=.02); box(L+.08,.56,.09,trim,(L/2,.13,TOP),bv=.025); box(L,.30,.20,brick,(L/2,.18,TOP+.09),bv=.01); box(L+.03,.38,.06,trim,(L/2,.18,TOP+.29),bv=.015)
        for i in range(int(L/.2)): box(.07,.12,.09,trim,(.1+i*.2,-.10,TOP-.19),bv=.01)
        for x,z,fn in ground+upper: grp(fn,(x,-.035,z))
        if extra: extra()
    return f
def shopin():
    # evidence wall seen through the shop window
    for x,z in((-.30,.45),(.05,.55),(.33,.40),(-.10,.22),(.24,.16)): box(.16,.012,.13,mat('pp%d'%rng.randrange(999),(.75,.70,.60),.6),(x,.012,z),(0,rng.uniform(-9,9),0),bv=0)
    tube([(-.30,.0,.55),(.05,.0,.64),(.33,.0,.50),(.24,.0,.27),(-.10,.0,.33),(-.30,.0,.55)],.007,mat('rs',(.8,.01,.02),.5),smooth=False)
def awning(w,c1,c2):
    def f():
        n=8; 
        for i in range(n):
            x0=-w/2+w*i/n; x1=x0+w/n; m=(mat('aw1',c1,.7) if 'aw1' not in bpy.data.materials else bpy.data.materials['aw1']) if i%2 else (mat('aw2',c2,.7) if 'aw2' not in bpy.data.materials else bpy.data.materials['aw2']); xm=(x0+x1)/2
            mesh('aw',[(x0,0,.30),(x1,0,.30),(x1,-.42,.04),(x0,-.42,.04),(x1,-.425,-.05),(xm,-.425,-.085),(x0,-.425,-.05)],[(0,1,2,3),(3,2,4,5,6)],m,smooth=False)
    return f
grp(facade(Lw,[(.92,.36,win(1.12,.70,1.5,fig=shopin,n=(3,1)))],[(.48,1.56,win(.52,.78,.5,c1=(.10,.22,.42),c2=(.16,.38,.65))),(1.22,1.56,win(.52,.78,1.9,blind=True))],lambda:grp(awning(1.36,(.42,.03,.05),(.72,.62,.48)),(.92,-.03,1.02))),(-.60-Lw*math.cos(math.pi/4),.20+Lw*math.sin(math.pi/4),SZ),(0,0,-45))
grp(facade(Lw,[(.62,.36,win(.72,.74,1.7,blind=True,n=(2,2))),(1.36,.36,win(.42,.74,.45,c1=(.10,.22,.42),c2=(.16,.38,.65)))],[(.50,1.56,win(.52,.78,.5,c1=(.10,.22,.42),c2=(.16,.38,.65))),(1.24,1.56,win(.52,.78,1.8,c1=(1,.45,.14)))]),(.60,.20,SZ),(0,0,45))
def front():
    x=.60
    box(.62,.10,1.02,wood,(x,-.03,.08),bv=.015); box(.74,.12,.08,trim,(x,-.05,1.13),bv=.02); [box(.07,.14,1.10,trim,(x+s*.355,-.05,.06),bv=.015) for s in(-1,1)]; box(.92,.34,.08,slab,(x,-.16,0),bv=.02)
    g=mat('dg',(1,.7,.35),.3,emit=(1,.60,.24),es=1.5); box(.40,.02,.44,g,(x,-.085,.56),bv=.005); [box(.40,.03,.03,wood,(x,-.09,.56+.14*k),bv=.005) for k in(1,2)]; box(.03,.03,.44,wood,(x,-.09,.56),bv=.005); box(.40,.02,.28,wood,(x,-.085,.18),bv=.01); sph(.032,brass,(x+.24,-.11,.60),n=14)
    text('221',gold,.09,.004,.002,BF,loc=(x,-.10,1.17),rot=(90,0,0))
grp(facade(1.20,[],[(.60,1.52,win(.74,.88,2.2,fig=hatman,n=(2,1),c1=(1,.55,.20),c2=(1,.80,.45)))],front),(-.60,.196,SZ+.006))
RF=[(-.60,.4),(.60,.4),(.60+Lw*.707,.2+Lw*.707+.1),(1.2,2.15),(-1.2,2.15),(-.60-Lw*.707,.2+Lw*.707+.1)]; o=extr(RF,.05,brick2); o.location=(0,0,SZ+TOP+.10)
box(2.4,.16,TOP,brick2,(0,2.12,SZ),bv=.01)
# hanging sign over the door: DEDEKTIF
def sign():
    box(1.34,.10,.32,blk,bv=.03,base=False); P=rrect(1.28,.26,.05); tube([(x,-.06,z) for x,z in P+[P[0]]],.010,cy,smooth=False); text('DEDEKTİF',ams,.265,.006,.001,BF,loc=(0,-.062,-.005),rot=(90,0,0))
grp(sign,(0,.02,SZ+1.47)); 
# neon magnifier on the roof
def nm(): torus(.30,.026,cy,(0,0,0),(90,0,0),n=60); tube([(.215,0,-.215),(.50,0,-.50)],.040,pk,smooth=False); tube([(-.15,0,.03),(-.05,0,.15),(.06,0,.18)],.014,cy); 
grp(nm,(-.05,.45,SZ+TOP+.98),(0,0,0),1.15); tube([(-.05,.47,SZ+TOP+.1),(-.05,.47,SZ+TOP+.62)],.025,iron,smooth=False); tube([(.45,.47,SZ+TOP+.1),(.45,.47,SZ+TOP+.50)],.020,iron,smooth=False)
# chimney, tank, cat
box(.30,.30,.62,brick,(-1.12,1.35,SZ+TOP+.12),bv=.02); box(.38,.38,.07,trim,(-1.12,1.35,SZ+TOP+.74),bv=.015); 
grp(lambda:(lathe([(0,.35),(.26,.35),(.26,.80),(.30,.80),(0,1.05)],wood,28),[tube([(.2*a,.2*b,0),(.18*a,.18*b,.36)],.02,iron,smooth=False) for a in(-1,1) for b in(-1,1)],[torus(.265,.010,iron,(0,0,z),n=30,k=6) for z in(.45,.62,.76)]),(1.10,1.40,SZ+TOP+.12),(0,0,0),.95)
def cat():
    sph(.085,blk,(0,0,.09),(1,1.1,1.25),18); sph(.062,blk,(0,-.05,.235),n=16); [lathe([(.026,0),(0,.06)],blk,8,(s*.035,-.05,.275)) for s in(-1,1)]; [sph(.012,go,(s*.024,-.108,.243),n=8) for s in(-1,1)]; tube([(.05,.08,.04),(.16,.10,.03),(.20,.05,-.06),(.18,.02,-.16)],.018,blk)
grp(cat,(.92,.72,SZ+TOP+.35),(0,0,20),1.25)
# ---------- wet street: puddles with ripples
pud=M('pud'); n=pud.new('TexNoise'); n.inputs['Scale'].default_value=7; b=pud.new('Bump'); b.inputs['Strength'].default_value=.05; pud.link(n.outputs[0],b.inputs['Height']); pud.link(b.outputs[0],pud.b.inputs['Normal']); pud.set(col=(.03,.05,.11),rough=.03,spec=1.0,coat=1,emit=(.03,.10,.25),es=.35)
rip=mat('rip',(.6,.75,1),.2,emit=(.5,.75,1),es=.35)
PD=[(-.45,-1.50,.62,.34,1),(1.62,-.62,.50,.30,2),(-1.95,-.35,.46,.30,3),(.85,-2.28,.42,.20,4)]
for x,y,a,b_,s in PD:
    zz=max(h(x+u*a*.8,y+w*b_*.8) for u in(-1,0,1) for w in(-1,0,1))+.018; poly([(x+a*math.cos(t)*(1+.12*math.sin(3*t+s)+.06*math.sin(5*t)),y+b_*math.sin(t)*(1+.12*math.cos(2*t+s))) for t in[i*math.pi/30 for i in range(60)]],pud.m,zz)
    for k in range(2): cx,cy2=x+rng.uniform(-.4,.4)*a,y+rng.uniform(-.4,.4)*b_; [torus(r_,.004,rip,(cx,cy2,zz+.003),n=36,k=6) for r_ in(.05,.10)]
# ---------- evidence board on an easel, left front
RS=mat('string',(.85,.01,.03),.5,emit=(1,.02,.05),es=.25)
def evid():
    W,H=1.55,1.08; cork=tex('forrest_ground_01',3.0,val=1.6,sat=1.0,tint=(1.0,.62,.36),bump=.2,vary=.05,ao=False)
    for s in(-1,1): tube([(s*.55,.0,-.62),(s*.42,.03,H+.10)],.035,wood,smooth=False)
    tube([(0,.55,-.62),(0,.04,H*.9)],.03,wood,smooth=False)
    box(W+.12,.07,H+.12,wood,(0,0,-.06),bv=.02); box(W,.03,H,cork,(0,-.03,0),bv=0); Y=-.052
    def ph_(x,z,w,hh,r,kind):
        e=box(w,.008,hh,mat('phw%d'%kind,(.80,.76,.68),.5),(x,Y,z-hh/2),(0,r,0),bv=0)
        cc=[('#253a78','#f0c8a0'),('#7a2448','#f0c8a0'),('#24504a','#e8b080'),('#5a4a20','#d8a070')][kind%4]
        def f():
            box(w*.84,.006,hh*.68,mat('phb%d'%kind,lin(cc[0]),.4),(0,-.006,hh*.24),bv=0); s1=mat('pf%d'%kind,lin(cc[1]),.6); s2=mat('pd%d'%kind,(.02,.02,.04),.6); sph(w*.17,s1,(0,-.010,hh*.60),(1,.06,1.2),16); sph(w*.30,s2,(0,-.009,hh*.30),(1,.04,.55),16)
            if kind%2: sph(w*.20,s2,(0,-.0095,hh*.72),(1.1,.05,.6),16)
            else: box(w*.52,.006,w*.05,s2,(0,-.014,hh*.72),bv=0); box(w*.30,.006,w*.18,s2,(0,-.014,hh*.72),bv=0)
        g=grp(f,(x,Y,z-hh/2),(0,r,0))
    K=[(-.55,.80,.30,.36,-6,0),(-.05,.86,.30,.36,4,1),(.52,.76,.30,.36,-4,2),(-.42,.30,.28,.33,7,3)]
    for k in K: ph_(*k)
    # map, notes, question mark
    box(.52,.006,.40,mat('map',(.55,.62,.48),.6),(.28,Y,.10),(0,5,0),bv=0); [tube([(.08,Y-.008,z0),(.30,Y-.008,z0+.06),(.50,Y-.008,z0-.02)],.006,mat('road%d'%i,c,.6),bz=1) for i,(z0,c) in enumerate(((.20,(.75,.35,.1)),(.33,(.15,.35,.7)),(.42,(.7,.65,.5))))]; torus(.06,.010,RS,(.34,Y-.012,.28),(90,0,0),n=30,k=6)
    for x,z,c,r in((-.05,.42,(.95,.72,.15),5),(-.12,.14,(.25,.70,.85),-7),(.66,.30,(.95,.35,.55),6)): box(.17,.006,.16,mat('nt%d'%int(100*x),c,.6),(x,Y,z-.08),(0,r,0),bv=0); [tube([(x-.055,Y-.007,z+.035-k*.035),(x+.05,Y-.007,z+.033-k*.035)],.004,blk,smooth=False,bz=1) for k in range(3)]
    pins=[(-.55,.96),(-.05,1.02),(.52,.92),(-.42,.445),(.34,.28),(-.05,.49),(.66,.37)]
    for a,b in((0,1),(1,2),(0,3),(3,4),(1,4),(2,4),(2,6),(3,5)): A=(pins[a][0],Y-.035,pins[a][1]); B=(pins[b][0],Y-.035,pins[b][1]); tube([A,B],.0085,RS,smooth=False,bz=2)
    for i,(x,z) in enumerate(pins): sph(.026,mat('pin%d'%(i%3),[(.9,.02,.05),(.05,.4,.95),(1,.6,.1)][i%3],.2,coat=1),(x,Y-.03,z),n=14)
    # fedora hung on the corner
    ft=mat('felt',(.10,.075,.07),.85,sheen=.5)
    grp(lambda:(lathe([(0,.0),(.13,0),(.27,-.012),(.30,.012),(.27,.012),(.150,.018),(.142,.05),(.128,.17),(.09,.20),(0,.175)],ft,44),torus(.146,.018,mat('band',(.42,.02,.05),.5),(0,0,.045),sc=(1,1,1.4),n=44,k=8)),(.62,-.02,H+.09),(6,-14,0),1.05)
    # clip lamp
    tube([(-.60,-.02,H+.06),(-.62,-.16,H+.22),(-.52,-.34,H+.24)],.014,brass); lathe([(.10,0),(.06,.09),(.02,.12),(0,.12)],brass,28,(-.50,-.36,H+.16),(-28,0,0)); sph(.045,warm,(-.50,-.345,H+.17),n=12); plight((-.46,-.42,H+.08),(1,.70,.38),7,.05)
grp(evid,(-1.42,-1.02,.66),(-7,0,20),1.0)
# ---------- giant magnifier, right front, over glowing footprints
def mag():
    torus(.50,.052,brass,n=72,k=16); torus(.50,.016,gold,(0,0,.045),n=72,k=8); gl=M('lens'); gl.set(col=(.75,.92,1),rough=.01,trans=1.0,ior=1.10,coat=1.0,emit=(.25,.65,1),es=.05); sph(.49,gl.m,(0,0,0),(1,1,.10),48)
    cyl(.045,.12,brass,(.52,0,0),(0,90,0),n=24); lathe([(0,0),(.052,0),(.060,.10),(.075,.40),(.070,.70),(.05,.76),(0,.77)],wood,32,(.62,0,0),(0,90,0)); [torus(r_,.012,gold,(x,0,0),(0,90,0),n=32,k=8) for x,r_ in((.64,.056),(1.02,.076),(1.33,.070))]
grp(mag,(1.12,-1.52,.60),(60,-34,-8),.92)
fp=glow('fp',CY,1.8); fpk=glow('fpk',PK,1.8)
def shoe(x,y,r,s,m):
    z=h(x,y)+.022; P=[(.050*math.cos(a)*(1 if math.sin(a)>0 else .8),.045+.085*math.sin(a)) for a in[i*math.pi/12 for i in range(24)]]; grp(lambda:(poly(P,m),poly([(.036*math.cos(a),-.105+.036*math.sin(a)) for a in[i*math.pi/10 for i in range(20)]],m)),(x,y,z),(0,0,r),s)
for i in range(7): t=i/6; x=.55-.62*t+.09*(-1)**i; y=-2.35+1.50*t; shoe(x+.55,y,18,1.05,fp) if i<4 else None
# numbered markers
yl=mat('yl',(1.0,.55,.02),.4,coat=.4,emit=(1,.5,.02),es=.18)
for n_,x,y,r in((1,.30,-2.05,8),(2,.72,-1.02,-10),(3,-.55,-2.20,-6)):
    z=h(x,y)+.01; grp(lambda:(mesh('mk',[(-.13,-.09,0),(.13,-.09,0),(.13,.09,0),(-.13,.09,0),(-.10,0,.27),(.10,0,.27)],[(0,1,5,4),(1,2,5),(2,3,4,5),(3,0,4)],yl,smooth=False),text(str(n_),blk,.22,.003,.002,BF,loc=(0,-.052,.12),rot=(71.5,0,0))),(x,y,z),(0,0,r),1.0)
# ---------- police tape on posts
tp=TX+'/tape.png'; W_=1536; im=Image.new('RGB',(W_,128),(255,196,20)); d=ImageDraw.Draw(im); f_=ImageFont.truetype(BF,92)
d.text((W_/2-40,66),'OLAY YERİ  •  GİRMEYİN',font=f_,fill=(24,18,20),anchor='mm')
for x in(0,W_-90): 
    for k in range(3): d.polygon([(x+k*44-10,128),(x+k*44+14,128),(x+k*44+44,0),(x+k*44+20,0)],fill=(24,18,20))
im.save(tp); tpm=imgmat(tp,'tape',.35,.6,.30)
def tape(A,B,z=.52,sag=.05,rep_=1,w=.125):
    A,B=Vector(A),Vector(B); n=30; v=[];f=[]
    for i in range(n+1): t=i/n; p=A.lerp(B,t); s=sag*4*t*(1-t); tw=.02*math.sin(t*9); v+=[(p.x,p.y+tw,z-s-w/2),(p.x,p.y-tw,z-s+w/2)]
    f=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)]; o=mesh('tape',v,f,tpm); u=o.data.uv_layers.new(name='UVMap')
    for l in o.data.loops: vi=l.vertex_index; u.data[l.index].uv=((vi//2)/n,vi%2)
PT=[(-2.42,-1.28),(-.98,-2.52),(.98,-2.55),(2.40,-1.30)]
for x,y in PT: z=h(x,y); cyl(.13,.05,iron,(x,y,z-.02),n=28); tube([(x,y,z),(x,y,z+.70)],.026,mat('post',(.85,.30,.02),.35,coat=.5) if 'post' not in bpy.data.materials else bpy.data.materials['post'],smooth=False); sph(.045,am_,(x,y,z+.73),n=14)
for a,b in zip(PT[:-1],PT[1:]): tape((*a,0),(*b,0))
# ---------- two detectives under umbrellas in front of the door
def tec(c,cl,g):
    coat=mat('coat%s'%c,lin(cl),.7,sheen=.2); um=mat('um%s'%c,lin(c),.30,coat=.6,sheen=.2,emit=g,es=.10); sh_=mat('trs',(.02,.02,.035),.7) if 'trs' not in bpy.data.materials else bpy.data.materials['trs']
    def f():
        for s in(-1,1): cyl(.045,.22,sh_,(s*.06,0,0),n=16,bv=.01); sph(.055,blk,(s*.06,-.03,.03),(1,1.5,.6),14)
        lathe([(0,.14),(.18,.14),(.165,.24),(.115,.42),(.125,.52),(.135,.62),(.10,.70),(.05,.73),(0,.73)],coat,30,sc=(1,.80,1)); torus(.118,.016,sh_,(0,0,.42),sc=(1,.80,1),n=30,k=8); sph(.09,mat('skn',lin('#f0c09a'),.6) if 'skn' not in bpy.data.materials else bpy.data.materials['skn'],(0,0,.81),n=18); lathe([(0,0),(.09,0),(.165,-.01),(.18,.006),(.10,.012),(.09,.10),(0,.09)],coat,30,(0,0,.86))
        tube([(.12,0,.62),(.18,-.08,.50),(.14,-.16,.62)],.035,coat); tube([(.14,-.16,.55),(.10,-.12,1.18)],.010,gold,smooth=False)
        k=8; V=[(0,0,.26)];F=[]; R=.47
        for j in range(1,9):
            t=j/8
            for i in range(k*6): a=2*math.pi*i/(k*6); sc_=1-.10*t**2*abs(math.sin(a*k/2)); V.append((R*t*sc_*math.cos(a),R*t*sc_*math.sin(a),.26*(1-t**2.1)-.02*t*abs(math.sin(a*k/2))))
        n=k*6; F=[(0,1+i,1+(i+1)%n) for i in range(n)]+[(1+(j-1)*n+i,1+j*n+i,1+j*n+(i+1)%n,1+(j-1)*n+(i+1)%n) for j in range(1,8) for i in range(n)]
        o=mesh('um',V,F,um); T(o,(.10,-.10,1.02),(8,0,0)); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.008; tube([(.10,-.07,1.27),(.10,-.06,1.36)],.012,gold,smooth=False)
        for i in range(k): a=2*math.pi*i/k; T(tube([V[1+(j-1)*n+int(i*6)] for j in range(1,9)],.006,gold,bz=1),(.10,-.10,1.024),(8,0,0))
    return f
grp(tec('#2a9cf0','#8a6a48',CY),(-.30,-.62,h(-.30,-.62)),(0,0,14),1.0); grp(tec('#ff4a94','#5a4a60',PK),(.42,-.66,h(.42,-.66)),(0,0,-160 if 0 else -12),.96)
# ---------- street lamp with cone of light
def slamp():
    lathe([(0,0),(.15,0),(.15,.10),(.09,.16),(.07,.40),(.045,.46),(.035,1.9),(.06,1.94),(.03,2.0),(0,2.0)],iron,28); tube([(0,0,1.9),(0,-.02,2.25),(-.12,-.02,2.42),(-.34,-.02,2.42),(-.42,-.02,2.30)],.028,iron); torus(.10,.012,iron,(-.10,-.02,2.18),(90,0,0),n=30,k=8)
    lathe([(0,.20),(.05,.18),(.09,.10),(.21,.02),(.22,-.01),(.19,0),(.07,.08),(0,.10)],iron,36,(-.42,-.02,2.12)); sph(.085,warm,(-.42,-.02,2.13),(1,1,1.1),18); plight((-.42,-.02,2.0),(1,.66,.32),130,.08)
grp(slamp,(2.18,-.28,h(2.1,-.2)),(0,0,8),1.05)
bm_=M('cone'); bm_.n.remove(bm_.b); e=bm_.new('Emission'); e.inputs[0].default_value=(1,.68,.34,1); t_=bm_.new('BsdfTransparent'); mx=bm_.new('MixShader'); at=bm_.new('VertexColor',layer_name='Col'); lw=bm_.new('LayerWeight'); lw.inputs[0].default_value=.5; inv=bm_.new('Math',operation='SUBTRACT'); inv.inputs[0].default_value=1; bm_.link(lw.outputs['Facing'],inv.inputs[1]); mu=bm_.new('Math',operation='MULTIPLY'); bm_.link(inv.outputs[0],mu.inputs[0]); bm_.link(at.outputs[0],mu.inputs[1]); bm_.link(mu.outputs[0],mx.inputs[0]); bm_.link(t_.outputs[0],mx.inputs[1]); bm_.link(e.outputs[0],mx.inputs[2]); bm_.link(mx.outputs[0],bm_.out.inputs[0])
V=[];C=[];F=[]; bx,by=2.18-.44,-.35
for k in range(12):
    t=k/11; r_=.20+.62*t
    for i in range(40): a=2*math.pi*i/40; V.append((bx+r_*math.cos(a),by+r_*math.sin(a),2.18-2.1*t)); C.append([.34*(1-t)**1.2]*3)
    if k: F+=[((k-1)*40+i,k*40+i,k*40+(i+1)%40,(k-1)*40+(i+1)%40) for i in range(40)]
o=fastmesh('cone',np.array(V),F,bm_.m,np.array(C)); o.visible_shadow=False
# crates, bin, hydrant, newspaper
grp(lambda:(lathe([(0,0),(.12,0),(.12,.05),(.085,.07),(.085,.34),(.10,.35),(.10,.38),(.07,.45),(0,.48)],mat('hyd',(.62,.03,.03),.25,coat=.8),28),[cyl(.04,.08,mat('hyd2',(.62,.03,.03),.25,coat=.8),(s*.08,0,.24),(0,s*90,0),n=18) for s in(-1,1)]),(-2.30,-.05,h(-2.3,-.05)),(0,0,0),1.0)
# rain
rn=M('rain'); rn.n.remove(rn.b); e=rn.new('Emission'); e.inputs[0].default_value=(.62,.80,1,1); e.inputs[1].default_value=1.1; t_=rn.new('BsdfTransparent'); mx=rn.new('MixShader'); mx.inputs[0].default_value=.40; rn.link(t_.outputs[0],mx.inputs[1]); rn.link(e.outputs[0],mx.inputs[2]); rn.link(mx.outputs[0],rn.out.inputs[0])
V=[];F=[]; R2=random.Random(77)
for i in range(330):
    x,y,z=R2.uniform(-2.9,2.9),R2.uniform(-2.4,2.0),R2.uniform(.3,4.0); 
    if math.hypot(x,y)>2.85: continue
    L_=R2.uniform(.12,.32); w=.0042; dx=.10*L_; o_=len(V); V+=[(x-w,y,z),(x+w,y,z),(x+dx+w,y,z+L_),(x+dx-w,y,z+L_)]; F.append((o_,o_+1,o_+2,o_+3))
o=fastmesh('rain',np.array(V),F,rn.m); o.visible_shadow=False
for i in range(60): a=R2.uniform(0,6.28); r_=R2.uniform(.8,2.7); x,y=r_*math.cos(a),r_*math.sin(a); 
# greenery at the rim
R0=lambda x,y:math.hypot(x,y)>rim(math.atan2(y,x))*.90 and y<1.2
scatter(['fern_02'],h,rim,9,(.18,.30),seed=6,mask=R0,qr=(.92,.98)); foliage([(rim(a)*.965*math.cos(a),rim(a)*.965*math.sin(a),-.10-.13*k,.11,.10,.10) for a in(3.3,3.6,3.95,4.4,4.75,5.1,5.5,5.85,6.1) for k in range(4)],3600,.06,('#143a34','#2a7058','#6fb088'),14,.2,'hang')
plight((0,-1.2,1.9),(.60,.72,1),46,.5); plight((-1.5,-.6,2.3),(.45,.65,1),16,.3); plight((1.0,-.5,2.3),(1,.55,.45),12,.3)
finish('detective',q,dict(span=7.8,tx=-1.3,ty=0,tz=1.42,elev=16),tz=.66,span=8.2,fill=.62,cy=.75,pk=.6,go=.16,world=.36,wcol='#4a68c0',elev=26)
