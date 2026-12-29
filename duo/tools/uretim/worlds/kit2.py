src=open('/tmp/duo-uretim/worlds/kit.py').read(); a_,TAIL_=src.split('# ───── yaz:')
exec(compile(a_,'kit','exec'))
RED=(.55,.10,.10); WOOD=(.52,.33,.20); WOOD2=(.40,.25,.16); DARK=(.16,.13,.24)
def rune(m,x,y,z,s=1,k=0,mt=Matrix()):
    P=[[(0,.0,.05,.30),(-.09,.05,.05,.14),(.09,-.05,.05,.14)],[(0,.09,.24,.045),(0,-.09,.24,.045),(0,0,.05,.22)],[(-.08,0,.045,.26),(.08,0,.045,.26),(0,0,.2,.045)]][k%3]
    for (dx,dz,w,h) in P: m.add(box(w*s,.025,h*s,.006,1),WHITE,0,1,0,mt@T(x+dx*s,y,z+dz*s-h*s/2),ao=False)
# tek yönlü döşeme: 1 birim, üstü z=0
m=M('plank'); R=random.Random(3)
for i,(x,w) in enumerate(((-.25,.5),(.25,.5))): m.add(box(w*.98,1.5,.17,.03,2,1,.008,i+2),jit(ST,R),1,0,.45,T(x,0,-.17))
m.add(box(1.0,.12,.09,.015,1),MET,2,0,0,T(0,-.7,-.24)); m.add(box(.05,.03,.05,.008,1),WHITE,0,.9,0,T(0,-.77,-.21),ao=False); m.add(rock(.3,5,(1.3,1.6,.6),2),(.6,.54,.54),1,0,.2,T(0,.05,-.27),smooth=28); m.done(ground=False)
# dökülen taş
m=M('crum'); R=random.Random(6)
for i,(x,y,w,d) in enumerate(((-.3,-.35,.38,.72),(.17,-.42,.56,.58),(-.17,.38,.62,.7),(.33,.28,.32,.8))): m.add(box(w*.95,d*.95,.2,.05,2,1,.03,i+7),jit((.74,.62,.52),R,.14),1,0,.1,T(x,y,-.21,R.uniform(-.05,.05),R.uniform(-.05,.05),R.uniform(-.06,.06)))
m.add(box(.8,1.2,.05,.01,1),WHITE,0,.55,0,T(0,0,-.17),ao=False); m.done(ground=False)
# kapı dilimi 1×1
m=M('dseg'); m.add(box(.92,.62,.97,.05,2,1,.01,2),jit(ST2,random.Random(1)),1,0,.12); m.add(box(1.0,.7,.12,.025,2),MET,2,0,0,T(0,0,.0)); m.add(box(1.0,.7,.1,.025,2),MET,2,0,0,T(0,0,.9)); rune(m,0,-.325,.52,1.25,0); m.done(ground=False)
m=M('dframe'); 
for sx in(-1,1): m.add(box(.16,.9,1,.03,2,1,.006,4),MET2,2,0,0,T(sx*.52,0,0)); m.add(box(.03,.02,.8,.005,1),WHITE,0,.8,0,T(sx*.52,-.46,.1),ao=False)
m.done(ground=False)
# sandıklar .86
def frame(m,s,t,col,mt=2):
    h=s/2-t/2
    for a in(-1,1):
        for c in(-1,1): m.add(box(t,t,s,.015,1),col,mt,0,0,T(a*h,c*h,0)); m.add(box(s,t,t,.015,1),col,mt,0,0,T(0,a*h,(c+1)*h)); m.add(box(t,s,t,.015,1),col,mt,0,0,T(a*h,0,(c+1)*h))
m=M('crate'); R=random.Random(4)
for i in range(4): m.add(box(.19,.74,.76,.018,1,1,.006,i),jit(WOOD,R,.16),1,0,0,T((i-1.5)*.195,0,.05))
for sg in(-1,1): m.add(box(.1,.045,.86,.012,1),WOOD2,1,0,0,T(0,-.385,.43,0,sg*.72,0)@T(0,0,-.43))
frame(m,.86,.11,(.86,.56,.22)); m.add(lathe([(.15,0),(.15,.05),(.12,.07)],18),GOLD,2,.05,0,T(0,-.40,.43,pi/2)); m.add(lathe([(.08,0),(.08,.02)],14),WHITE,0,1,0,T(0,-.47,.43,pi/2),ao=False); m.done(ground=False)
m=M('cube'); m.add(box(.62,.62,.62,.04,2),WHITE,0,.55,0,T(0,0,.12),ao=False); frame(m,.86,.12,MET2)
for a in range(4): 
    k=T(0,0,0,0,0,a*pi/2); m.add(torus(.2,.035,20,6),GOLD,2,.1,0,k@T(0,-.34,.43,pi/2)); m.add(lathe([(.13,0),(.13,.03)],16),WHITE,0,1,0,k@T(0,-.34,.43,pi/2),ao=False)
m.done(ground=False)
m=M('mcube'); frame(m,.86,.09,GOLD); m.done(ground=False)
m=M('mpane'); m.add(box(1.06,.7,.05,.012,1),(.78,.93,1),5,.35,0,T(0,0,-.025),ao=False); m.add(box(1.1,.07,.09,.015,1),GOLD,2,.1,0,T(0,-.36,-.045)); m.add(box(1.1,.07,.09,.015,1),GOLD,2,.1,0,T(0,.36,-.045)); m.done(ground=False)
m=M('mstand'); m.add(lathe([(.16,0),(.16,.1),(.1,.16),(.1,.5)],12),MET,2,0,0,T(0,.0,0,-pi/2)); m.add(lathe([(.2,0),(.2,.08),(.15,.1)],16),MET2,2,0,0,T(0,-.38,0,pi/2)); m.add(lathe([(.1,0),(.1,.03)],14),WHITE,0,1,0,T(0,-.47,0,pi/2),ao=False); m.done(ground=False)
# kollar, düğmeler (dar, 1 birim)
m=M('lev'); m.add(box(.72,.7,.12,.03,2,1,.01,1),ST2,1,0,.5); m.add(box(.56,.54,.34,.045,2,1,.012,2),ST,1,0,.2,T(0,0,.11)); m.add(box(.66,.62,.1,.03,2),MET,2,0,0,T(0,0,.44)); m.add(torus(.13,.03,18,6),MET2,2,0,0,T(0,-.28,.29,pi/2)); m.add(lathe([(.09,0),(.09,.02)],14),WHITE,0,1,0,T(0,-.29,.29,pi/2),ao=False); m.done()
m=M('btnb'); m.add(box(.74,.72,.12,.03,2,1,.01,1),ST2,1,0,.5); m.add(lathe([(.27,.1),(.24,.18),(.22,.42),(.31,.5),(.33,.58),(.3,.6)],16,.004),ST,1,0,.15); m.add(torus(.3,.03,24,6),GOLD,2,.1,0,T(0,0,.6)); 
for i in range(12): m.add(box(.02,.02,.06,.004,1),WHITE,0,.8,0,T(0,0,0,0,0,i*pi/6)@T(0,-.335,.5),ao=False)
m.done()
m=M('btnt'); m.add(lathe([(.22,0),(.22,.07),(.19,.12),(.08,.145),(.005,.15)],22),WHITE,0,1,0,ao=False,smooth=60); m.done(ground=False)
m=M('seal'); m.add(box(.76,.74,.12,.03,2,1,.01,1),ST2,1,0,.4); m.add(box(.5,.44,.5,.045,2,1,.01,3,.86),ST,1,0,.1,T(0,0,.11)); m.add(box(.66,.56,.1,.03,2),GOLD,2,.05,0,T(0,0,.58)); 
bm=bmesh.new(); pts=[]
for i in range(26): t=i/26*2*pi; pts.append((.16*math.sin(t)**3*1.25,(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/16*.17*1.1))
fr=[bm.verts.new((x,-.06,z)) for x,z in pts]; bk=[bm.verts.new((x,.06,z)) for x,z in pts]; cf=bm.verts.new((0,-.1,.02)); cb=bm.verts.new((0,.1,.02)); n=len(pts)
for i in range(n): j=(i+1)%n; bm.faces.new((fr[i],fr[j],cf)); bm.faces.new((bk[j],bk[i],cb)); bm.faces.new((fr[j],fr[i],bk[i],bk[j]))
bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); m.add(bm,WHITE,0,1,0,T(0,0,.98),ao=False,smooth=40); m.done()
m=M('plat'); m.add(box(.98,1.0,.07,.02,2),MET,2,0,0,T(0,0,-.02)); m.done(ground=False)
m=M('platt'); m.add(box(.8,.82,.07,.02,2),MET2,2)
for i in range(4): m.add(box(.6,.035,.012,.003,1),WHITE,0,1,0,T(0,0,.066,0,0,i*pi/2)@T(0,-.31,0),ao=False)
m.done(ground=False)
# ezici
m=M('crush'); m.add(box(.99,1.1,.86,.05,2,2,.014,3),(.44,.40,.52),1,0,0,T(0,0,.14)); m.add(box(1.0,1.16,.14,.025,2),MET,2,0,0,T(0,0,.2)); m.add(box(1.0,1.16,.12,.025,2),MET,2,0,0,T(0,0,.84))
for i in range(3):
    for j in range(3): bm=bmesh.new(); vs=[bm.verts.new((x*.13,y*.15,0)) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))]+[bm.verts.new((0,0,-.26))]; [bm.faces.new((vs[(k+1)%4],vs[k],vs[4])) for k in range(4)]; m.add(bm,MET2,2,.0,0,T((i-1)*.32,(j-1)*.36,.2),smooth=10)
for sx in(-1,1): m.add(box(.2,.03,.09,.01,1),WHITE,0,1,0,T(sx*.2,-.56,.55,0,sx*.35,0),ao=False)
m.done(ground=False)
m=M('chain'); 
for i in range(4): m.add(torus(.075,.022,10,5),MET2,2,0,0,T(0,0,i*.25+.12,pi/2 if i%2 else 0,0 if i%2 else pi/2,0))
m.done(ground=False)
# bekçi böceği
m=M('bug'); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=.33)
for v in bm.verts: v.co.z*=.82; v.co+=noise.noise_vector(v.co*4)*.02
m.add(bm,DARK,2,0,0,T(0,0,.32),smooth=70)
for i in range(7): a=i*2.4; r=.16 if i else 0; m.add(crystal(.05,.2,5,.6,i),(1,.35,.4),0,.55,0,T(math.cos(a)*r,math.sin(a)*r+.04,.52,-math.sin(a)*.5*(i>0),math.cos(a)*.5*(i>0)),ao=False,smooth=8)
for sx in(-1,1): 
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=.095); m.add(bm,WHITE,0,1,0,T(sx*.13,-.27,.36,0,0,0,(1,.6,1.25)),ao=False,smooth=60)
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=1,radius=.038); m.add(bm,(.02,.02,.05),2,0,0,T(sx*.115,-.335,.36),ao=False,smooth=60)
    for j in range(3): m.add(lathe([(.035,0),(.045,.1),(.02,.17)],6),DARK,2,0,0,T(sx*(.12+j*.07),(j-1)*.17,.0,0,sx*-.25))
m.done(ao=.35,ground=False)
# lazer kaynağı (+x yönüne bakar) ve alıcı, merkez kökte
m=M('las'); m.add(box(.5,.62,.5,.07,2,1,.006,1),MET,2,0,0,T(-.18,0,-.25)); m.add(lathe([(.25,0),(.27,.05),(.2,.18),(.2,.3),(.25,.33),(.22,.36)],18),MET2,2,0,0,T(-.0,0,0,0,pi/2)); m.add(torus(.23,.03,20,6),GOLD,2,.1,0,T(.33,0,0,0,pi/2)); m.add(lathe([(.17,0),(.15,.06),(.02,.1)],16),WHITE,0,1,0,T(.3,0,0,0,pi/2),ao=False)
for sz in(-1,1): m.add(box(.34,.02,.05,.006,1),WHITE,0,.9,0,T(-.18,-.32,sz*.15-.025),ao=False)
m.done(ground=False)
m=M('rcv'); m.add(torus(.36,.06,28,8),MET2,2,0,0,T(0,0,0,pi/2)); 
for i in range(6): m.add(box(.1,.2,.17,.02,1),GOLD,2,.08,0,T(0,0,0,0,i*pi/3,0)@T(0,0,.33))
m.done(ground=False)
m=M('rcvc'); m.add(crystal(.17,.56,6,.45,2),WHITE,0,1,0,T(0,0,-.28),ao=False,smooth=10); m.done(ground=False)
# yarık halkası (kameraya bakar)
m=M('rift'); m.add(torus(.56,.075,36,8),ST,1,0,.15,T(0,0,0,pi/2)); m.add(torus(.475,.02,36,5),WHITE,0,1,0,T(0,-.05,0,pi/2),ao=False)
for i in range(8): m.add(box(.13,.2,.13,.025,1),MET2,2,0,0,T(0,0,0,0,i*pi/4,0)@T(0,0,.5)); m.add(box(.03,.02,.08,.004,1),WHITE,0,1,0,T(0,0,0,0,i*pi/4,0)@T(0,-.115,.525),ao=False)
m.done(ground=False)
# rüzgâr ızgarası
m=M('vent'); m.add(box(.98,1.1,.12,.03,2),MET,2,0,0,T(0,0,-.05)); m.add(box(.78,.88,.03,.01,1),WHITE,0,.7,0,T(0,0,.05),ao=False)
for i in range(5): m.add(box(.8,.06,.07,.012,1),MET2,2,0,0,T(0,(i-2)*.19,.05,.5))
m.done(ground=False)
# diken kümesi
m=M('thorn'); R=random.Random(21)
for i in range(13):
    x=-.42+.84*((i*.618)%1); y=-.55+i/12*1.05; h=R.uniform(.34,.62) if i%3 else .66; m.add(crystal(R.uniform(.055,.085),h,5,.75,i),(.62,.13,.16),0,.0,0,T(x,y,-.04,R.uniform(-.28,.28),R.uniform(-.32,.32)),smooth=10,cfun=lambda p,n:(.42+.5*max(0,p.z),.08+.30*max(0,p.z-.1),.13+.1*max(0,p.z),min(1,max(0,p.z-.12)*2.2)))
m.add(rock(.42,41,(1.1,1.3,.28),2),(.36,.24,.30),1,0,0,T(0,0,.0),smooth=28); m.done(ao=.4,ground=False)
# kontrol noktası
m=M('totem'); m.add(box(.8,.7,.12,.03,2,1,.01,1),ST2,1,0,.5); m.add(box(.4,.38,.62,.035,2,1,.01,2,.8),ST,1,0,.2,T(0,0,.11)); rune(m,0,-.185,.42,1.0,2); m.add(lathe([(.14,0),(.3,.1),(.33,.2),(.28,.2),(.2,.12)],16),MET,2,0,0,T(0,0,.72)); m.add(torus(.31,.025,24,6),GOLD,2,.1,0,T(0,0,.92)); m.done()
m=M('flame'); m.add(crystal(.13,.5,6,.55,1),WHITE,0,1,0,ao=False,smooth=8)
for i in range(4): a=i*pi/2+.4; m.add(crystal(.06,.26,5,.55,i),WHITE,0,.8,0,T(math.cos(a)*.13,math.sin(a)*.13,.02,-math.sin(a)*.4,math.cos(a)*.4),ao=False,smooth=8)
m.done(ground=False)
# hareketli platform dilimi (1 birim) ve uçları
m=M('mseg'); R=random.Random(5); m.add(box(.98,1.3,.2,.035,2,1,.01,3),jit(ST,R),1,0,.3,T(0,0,-.2)); m.add(box(1.0,1.36,.08,.02,2),MET,2,0,0,T(0,0,-.17)); m.add(box(.5,.03,.04,.006,1),WHITE,0,1,0,T(0,-.69,-.15),ao=False); m.add(rock(.36,12,(1.2,1.3,.75),2),(.6,.54,.54),1,0,0,T(0,0,-.3),smooth=28); m.add(crystal(.1,.34,6,.6,3),WHITE,0,.9,0,T(0,-.1,-.48,pi),ao=False); m.done(ground=False)
# renkli taş bloğu (kristal)
m=M('ston'); m.add(box(.96,1.2,.9,.09,2,1,.03,8),WHITE,4,1,0,T(0,0,.08),ao=False,smooth=20); m.done(ground=False)
m=M('stonc'); m.add(box(1.0,1.24,.08,.02,2),MET2,2,0,0,T(0,0,.92)); m.add(box(.8,1.0,.02,.005,1),WHITE,0,.7,0,T(0,0,.985),ao=False); m.done(ground=False)
# bekçi: dev taş maske
m=M('boss'); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=4,radius=1.5)
for v in bm.verts:
    p=v.co; p.x*=.95; p.y*=.55; p.z*=1.12
    if p.z<-.2: p.x*=1-.28*min(1,(-p.z-.2)); 
    for sx in(-1,1):
        d=math.hypot(p.x-sx*.52,(p.z-.22)*1.3)
        if p.y<0 and d<.42: p.y+=.34*(1-d/.42)**.6
    if p.y<0 and abs(p.z-.72)<.2: p.y-=.16*(1-abs(p.z-.72)/.2)
    if p.y<0 and abs(p.x)<.16 and -.45<p.z<.55: p.y-=.2*(1-abs(p.x)/.16)
    p+=noise.noise_vector(p*1.7)*.06
m.add(bm,(.50,.46,.60),1,0,.35,smooth=38)
for sx in(-1,1):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=.2); m.add(bm,WHITE,0,1,0,T(sx*.52,-.56,.2,0,sx*.25,0,(1.35,.6,.72)),ao=False,smooth=60)
    pts=[(sx*1.15,.1,.95),(sx*1.65,.0,1.45),(sx*1.75,-.1,2.1),(sx*1.45,-.2,2.6)]
    bm=bmesh.new(); rows=[]
    for i,q in enumerate(pts): r=(.3,.24,.16,.03)[i]; rows.append([bm.verts.new((q[0]+math.cos(k*pi/4)*r,q[1]+math.sin(k*pi/4)*r,q[2])) for k in range(8)])
    for p,q in zip(rows,rows[1:]): [bm.faces.new((p[k],p[(k+1)%8],q[(k+1)%8],q[k])) for k in range(8)]
    bm.normal_update(); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); m.add(bm,(.70,.62,.52),1,0,.1,smooth=60); m.add(torus(.31,.05,18,6),GOLD,2,.1,0,T(sx*1.2,.09,1.02,0,sx*.6,0))
for i in range(5): m.add(box(.17,.12,.3-.05*abs(i-2),.03,1,1,.01,i),(.82,.78,.74),1,0,0,T((i-2)*.2,-.72+.03*abs(i-2)**1.5,-.86+.04*abs(i-2)))
m.add(box(1.1,.05,.09,.01,1),WHITE,0,.9,0,T(0,-.66,-.92),ao=False); m.add(lathe([(.2,0),(.2,.08),(.13,.12)],6),GOLD,2,.15,0,T(0,-.86,.98,pi/2)); m.add(lathe([(.12,0),(.10,.05)],6),WHITE,0,1,0,T(0,-.97,.98,pi/2),ao=False)
for sx in(-1,1):
    for j in range(3): m.add(box(.05,.03,.26,.006,1),WHITE,0,.9,0,T(sx*(.92+j*.13),-.56+j*.12,-.1-j*.18,0,sx*.3,sx*.5),ao=False)
m.done(ao=.6,dist=1.2,ground=False)
m=M('icic'); m.add(crystal(.2,.95,6,.7,4),WHITE,0,.8,0,T(0,0,.95,pi),ao=False,smooth=8); m.add(rock(.26,51,(1,1,.6),2),(.5,.45,.6),1,0,0,T(0,0,.92),smooth=28); m.done(ground=False)
for k in ('lever','lever_h','dial','dial_t','plate','plate_t','ped','sock','altar','gate','door','lift','platp','rotc','roth','emit','mir','mir_t','recv','recv_c','prism','prism_c','key','obel'): 
    if k!='lever_h': MODELS.pop(k,None)
exec(compile('# '+TAIL_,'kit2','exec'))
