import sys;sys.path.insert(0,'/tmp/duo-uretim/birds')
from common import *
OUT='/tmp/duo-uretim/birds/out/'
def L(k=1.,f=1.2):sun((1,.6,-.35),(1,0,0),3.1*k);sun((-1,.6,-.35),(0,1,0),3.1*k);sun((0,1,.35),(0,0,1),f)
def skin(col=.42,rim=.8,rough=.45,spots=0.,sc=6.,thr=.62):
    def f(nt,n,l):
        o=n.new('ShaderNodeOutputMaterial');b=n.new('ShaderNodeBsdfPrincipled');b.inputs['Base Color'].default_value=(col,col,col*.7,1);b.inputs['Roughness'].default_value=rough
        lw=n.new('ShaderNodeLayerWeight');lw.inputs['Blend'].default_value=.35;m=n.new('ShaderNodeMath');m.operation='MULTIPLY';m.inputs[1].default_value=rim;l.new(lw.outputs['Facing'],m.inputs[0]);e=n.new('ShaderNodeEmission');e.inputs[0].default_value=(.06,.06,1,1);last=m
        tc=n.new('ShaderNodeTexCoord');t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc;t.inputs['Detail'].default_value=5;l.new(tc.outputs['Object'],t.inputs['Vector']);bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.35;bp.inputs['Distance'].default_value=.06;l.new(t.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
        if spots:
            v=n.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=sc*.55;l.new(tc.outputs['Object'],v.inputs['Vector']);lt=n.new('ShaderNodeMapRange');lt.inputs[1].default_value=.30;lt.inputs[2].default_value=.20;lt.inputs[3].default_value=0;lt.inputs[4].default_value=spots;l.new(v.outputs['Distance'],lt.inputs[0]);a2=n.new('ShaderNodeMath');a2.operation='ADD';l.new(m.outputs[0],a2.inputs[0]);l.new(lt.outputs[0],a2.inputs[1]);last=a2
        l.new(last.outputs[0],e.inputs[1]);a=n.new('ShaderNodeAddShader');l.new(b.outputs[0],a.inputs[0]);l.new(e.outputs[0],a.inputs[1]);l.new(a.outputs[0],o.inputs[0])
    return mat('skin',f)
def glow(k=1.4):
    def f(nt,n,l):
        o=n.new('ShaderNodeOutputMaterial');e=n.new('ShaderNodeEmission');e.inputs[0].default_value=(.35,.35,1,1);e.inputs[1].default_value=k;l.new(e.outputs[0],o.inputs[0])
    return mat('gl',f)
def ell(m,loc,s,rot=(0,0,0),seg=28):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=16,location=loc,rotation=rot);o=bpy.context.object;o.scale=s;o.data.materials.append(m);bpy.ops.object.shade_smooth();return o
def tube(m,P,r0,r1,K=8):
    V=[];F=[];n=len(P)
    for i in range(n):
        t=(Vector(P[min(n-1,i+1)])-Vector(P[max(0,i-1)])).normalized();u=t.cross(Vector((0,1,.01))).normalized();w=t.cross(u);r=r0+(r1-r0)*i/(n-1)
        for k in range(K):a=2*math.pi*k/K;V.append(tuple(Vector(P[i])+u*math.cos(a)*r+w*math.sin(a)*r))
    for i in range(n-1):
        for k in range(K):j=(k+1)%K;F.append((i*K+k,i*K+j,(i+1)*K+j,(i+1)*K+k))
    return link('t',V,F,m,True)
def lathe(m,prof,K=48,loc=(0,0,0),wob=0.):
    V=[];F=[]
    for r,z in prof:
        for k in range(K):a=2*math.pi*k/K;w=1+wob*math.sin(a*5+z*3);V.append((math.cos(a)*r*w+loc[0],math.sin(a)*r*w+loc[1],z+loc[2]))
    for i in range(len(prof)-1):
        for k in range(K):j=(k+1)%K;F.append((i*K+k,i*K+j,(i+1)*K+j,(i+1)*K+k))
    o=link('l',V,F,m,True);q=o.modifiers.new('s','SUBSURF');q.levels=q.render_levels=1;return o
def bat(ph,queen=False):
    m=skin(.34,.75);mm=skin(.22,.42,.6,0,3.);up=math.cos(ph);a=.18+.78*up;fold=.5-.5*math.cos(ph-.9)
    ell(m,(0,0,-.02),(.30,.26,.36));ell(m,(0,-.10,.33),(.25,.22,.22))
    for sd in(-1,1):
        ell(m,(sd*.17,-.05,.60),(.075,.05,.22),(0,sd*.32,0));ell(skin(.6,.3),(sd*.165,-.10,.57),(.04,.03,.14),(0,sd*.32,0))
        sh=Vector((sd*.2,.02,.12));el=sh+Vector((sd*math.cos(a+.35)*.62,.06,math.sin(a+.35)*.62));b=a*1.15-.15-fold*.35;wr=el+Vector((sd*math.cos(b)*.55,.02,math.sin(b)*.55))
        tube(m,[sh,el,wr],.055,.03);tips=[]
        for i in range(4):
            an=b+.42-(i*.62)*(1-.25*fold)-.1*up;ln=[1.0,1.02,.92,.80][i]*(1-.18*fold);mid=wr+Vector((sd*math.cos(an+.12)*ln*.55,-.10,math.sin(an+.12)*ln*.55));tp=wr+Vector((sd*math.cos(an-.10)*ln,.04,math.sin(an-.10)*ln));tube(m,[wr,mid,tp],.026,.008,6);tips.append((mid,tp))
        tail=Vector((sd*.12,.05,-.34));V=[];F=[]
        def quadstrip(p0,p1,q0,q1,n=8,sag=.13):
            # p0→p1 kenar 1, q0→q1 kenar 2; dış kenarı içeri çekik
            b0=len(V)
            for i in range(n+1):
                t=i/n
                for j in range(n+1):
                    s=j/n;A=p0(t);B=q0(t);c=A.lerp(B,s);bul=math.sin(math.pi*s);inn=(p0(0).lerp(q0(0),.5)-c);c=c+inn*(bul*sag*t**3)+Vector((0,-.10*bul*t,0));V.append(tuple(c))
            for i in range(n):
                for j in range(n):k=b0+i*(n+1)+j;F.append((k,k+1,k+n+2,k+n+1))
        def bz(w,md,tp):return lambda t:(w*(1-t)*(1-t)+(md*2-(w+tp)*.5)*2*t*(1-t)+tp*t*t)
        for i in range(3):quadstrip(bz(wr,*tips[i]),None,bz(wr,*tips[i+1]),None,8,.30)
        bd=lambda t:sh.lerp(tail,t);quadstrip(bz(wr,*tips[3]),None,lambda t:(el.lerp(sh.lerp(tail,.55),t)),None,8,.26);quadstrip(lambda t:el.lerp(sh.lerp(tail,.55),t),None,lambda t:sh.lerp(tail,t),None,8,.1)
        o=link('mem',V,F,mm,True);q=o.modifiers.new('so','SOLIDIFY');q.thickness=.012
    for sd in(-1,1):crystal(glow(.9),.022,.11,5,3,loc=(sd*.06,-.31,.24),rot=(math.pi,0,0))
    if queen:
        c=crysmat()
        for i in range(5):u=(i-2)/2;crystal(c,.06,.42-.16*abs(u),6,i+3,.35,.8,loc=(u*.17,-.05,.50-.05*abs(u)),rot=(.12,u*.42,i))
        for i in range(7):u=(i-3)/3;crystal(c,.05,.24,6,i+13,.35,.8,loc=(u*.24,-.22,.10-.06*(1-abs(u))),rot=(math.pi*.72,u*.6,i))
want=sys.argv[1:]
if 'bat' in want:
    for fr in range(8):
        s=reset(240,240,4.5,20);s.camera.location=(0,-60,6);s.camera.rotation_euler=(Vector((0,0,.12))-s.camera.location).to_track_quat('-Z','Y').to_euler();L(1.15);bat(2*math.pi*fr/8);render(OUT+f'bat{fr}.png')
if 'queen' in want:
    for fr in range(6):
        s=reset(460,460,4.5,28);s.camera.location=(0,-60,6);s.camera.rotation_euler=(Vector((0,0,.12))-s.camera.location).to_track_quat('-Z','Y').to_euler();L(1.2);bat(2*math.pi*fr/6,True);render(OUT+f'queen{fr}.png')
def shroom(m,g,sc=1.,loc=(0,0,0),flat=1.,cry=None):
    lathe(m,[(.30*sc,-.05),(.24*sc,.25*sc),(.19*sc,.6*sc),(.17*sc,.95*sc)],loc=loc,wob=.05)
    lathe(g,[(.17*sc,.92*sc),(.45*sc,.90*sc*1.0),(.78*sc,.84*sc),(.80*sc,.86*sc)],loc=loc)
    lathe(m,[(.80*sc,.82*sc),(.86*sc,.90*sc),(.80*sc,(.90+.24*flat)*sc),(.60*sc,(.90+.50*flat)*sc),(.34*sc,(.90+.66*flat)*sc),(.12*sc,(.90+.71*flat)*sc),(.001,(.90+.72*flat)*sc)],loc=loc,wob=.02)
if 'fun' in want:
    # lazer mantarı: tabanı altta, ışını tepeden çıkar
    s=reset(320,320,2.7,48);s.camera.location=(0,-60,9);s.camera.rotation_euler=(Vector((0,0,.98))-s.camera.location).to_track_quat('-Z','Y').to_euler();L(1.1);m=skin(.62,.55,.35,1.1,4.6);g=glow(1.1);shroom(m,g);shroom(m,g,.45,(-.78,-.2,0));shroom(m,g,.34,(.72,-.3,0));c=crysmat()
    crystal(c,.15,.62,6,4,.4,.8,loc=(0,-.02,1.42));P=[([(x,.1*math.sin(x*4+q),.0+.1*math.sin(x*3+q*2)) for x in np.linspace(-1.15,1.15,12)],[.17*(1-abs(x)/1.4)+.05 for x in np.linspace(-1.15,1.15,12)]) for q in range(3)];strands(P,.045,rockmat(1.2,.5),.1,2.4,1,3);render(OUT+'fun.png')
    # zıplatan mantar: yayvan
    s=reset(384,256,3.3,48);s.camera.location=(0,-60,12);s.camera.rotation_euler=(Vector((0,0,.55))-s.camera.location).to_track_quat('-Z','Y').to_euler();L(1.1);m=skin(.72,.6,.3,1.3,3.2);g=glow(1.3)
    lathe(m,[(.42,-.1),(.36,.2),(.34,.42)],wob=.05);lathe(g,[(.34,.40),(.9,.40),(1.36,.42)]);lathe(m,[(1.36,.36),(1.48,.46),(1.40,.62),(1.05,.80),(.55,.90),(.2,.92),(.001,.92)],wob=.02);shroom(m,g,.36,(-1.2,-.7,-.05));shroom(m,g,.28,(1.25,-.7,-.05));render(OUT+'pad.png')
if 'rock' in want:
    for v in range(2):
        s=reset(384,384,3.2,48);L();rr=random.Random(5+v*7);m=rockmat(1.1,.6);P=[]
        for q in range(9):
            a=q*2.4;P.append(([(math.cos(a)*.55*k-.0,math.sin(a*1.7)*.4,math.sin(a)*.5*k) for k in np.linspace(-1,1,8)],[.62*(1-abs(k)**3*.55) for k in np.linspace(-1,1,8)]))
        strands(P,.05,m,.24,1.5,1,3);c=crysmat()
        for k in range(9):
            a=k*.7+v;crystal(c,.12,rr.uniform(.55,.95),6,k+v*20,.3,.8,loc=(math.cos(a)*.56,-.3,math.sin(a)*.54),rot=(rr.uniform(.2,.6),math.pi/2-a+rr.uniform(-.2,.2),0))
        render(OUT+f'rock{v}.png')
if 'prism' in want:
    # kesme kristali: iki ucu sivri elmas
    s=reset(256,320,2.0,64);L(1.);c=crysmat();N=8;V=[];F=[]
    for z,r in((-.98,.02),(-.32,.52),(.26,.60),(.52,.44),(.98,.02)):
        for k in range(N):a=2*math.pi*(k+.5*(abs(z)<.4 and z>0))/N;V.append((math.cos(a)*r,math.sin(a)*r,z))
    for i in range(4):
        for k in range(N):j=(k+1)%N;F.append((i*N+k,i*N+j,(i+1)*N+j,(i+1)*N+k))
    link('p',V,F,c);render(OUT+'prism.png')
if 'wall' in want:
    # kristal duvar parçası: dikey döşenir (yükseklik 2 birim)
    s=reset(256,384,2.0,48);L();c=crysmat();rr=random.Random(9);H=3.0
    for k in range(13):
        z=(k/13-.5)*H;x=rr.uniform(-.28,.28);y=rr.uniform(-.3,.3);a=rr.uniform(-.75,.75)+(math.pi if k%2 else 0);h=rr.uniform(.75,1.15);sd=rr.randint(0,999);r=rr.random()*6
        for d in(-H,0,H):crystal(c,.21,h,6,sd,.3,.85,loc=(x,y,z+d-math.cos(a)*h*.4),rot=(0,a,r))
    render(OUT+'wall.png')
if 'head' in want:
    # fırtına yılanı başı: sola bakar
    s=reset(480,400,3.6,56);s.camera.location=(-10,-58,4);s.camera.rotation_euler=(Vector((0,0,.05))-s.camera.location).to_track_quat('-Z','Y').to_euler();L(1.05);m=skin(.55,.55,.3,0,5.);c=crysmat();g=glow(1.2)
    ell(m,(.45,0,.05),(.72,.5,.5));ell(m,(-.25,0,.12),(.78,.36,.27),(0,-.10,0));ell(m,(-.15,0,-.30),(.72,.32,.13),(0,.30,0));ell(m,(1.15,0,0),(.55,.42,.42))
    for sd in(-1,1):
        ell(m,(.05,sd*.33,.36),(.28,.12,.13),(0,.25,0))
        for i in range(6):crystal(g,.028,.17,5,i,.4,.8,loc=(-.9+i*.19,sd*.22,.03-.01*i),rot=(math.pi,0,0));crystal(g,.024,.13,5,i,.4,.8,loc=(-.72+i*.19,sd*.2,-.32-.055*i+.08),rot=(0,0,0))
        for i in range(3):crystal(c,.11-.02*i,.95-.18*i,6,i+5,.3,.75,loc=(.55+.2*i,sd*(.30+.06*i),.34-.12*i),rot=(-sd*.35,1.05+.22*i,0))
    for i in range(7):crystal(c,.10,.46-.03*i,6,i+31,.35,.8,loc=(.0+i*.24,0,.50-.02*i-.01*i*i),rot=(0,.55+.06*i,i))
    render(OUT+'head.png')
    s=reset(256,256,2.4,48);L(1.05);m=skin(.55,.55,.3,0,5.);c=crysmat();ell(m,(0,0,0),(.62,.55,.55))
    for i in range(3):crystal(c,.15,.62-.1*i,6,i+3,.35,.8,loc=(.12+i*.2-.2,0,.42-.04*i),rot=(0,.55,i));crystal(c,.10,.4,6,i+9,.35,.8,loc=(i*.22-.15,-.1,-.42),rot=(math.pi,-.6,i))
    render(OUT+'seg.png')
if 'fboss' in want:
    s=reset(560,560,3.6,56);s.camera.location=(0,-60,7);s.camera.rotation_euler=(Vector((0,0,1.15))-s.camera.location).to_track_quat('-Z','Y').to_euler();L(1.1);m=skin(.6,.5,.35,1.2,2.6);g=glow(.9)
    lathe(m,[(.74,-.1),(.70,.2),(.60,.6),(.56,.95),(.58,1.2)],wob=.04);lathe(g,[(.5,1.2),(1.0,1.17),(1.5,1.1),(1.55,1.12)]);lathe(m,[(1.5,1.05),(1.66,1.18),(1.6,1.5),(1.32,1.95),(.9,2.28),(.45,2.44),(.001,2.48)],wob=.03);c=crysmat()
    for i in range(6):u=(i-2.5)/2.5;crystal(c,.12,.62-.2*abs(u),6,i+3,.35,.8,loc=(u*.8,-.1,2.32-.42*u*u),rot=(0,u*.75,i))
    for x,k in((-1.25,.42),(1.28,.5),(-.95,.26),(.98,.28)):shroom(m,g,k,(x,-.5,-.05))
    render(OUT+'fboss.png')
