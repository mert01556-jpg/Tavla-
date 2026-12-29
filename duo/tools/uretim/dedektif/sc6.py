from sc5 import *
OCAM=dict(cam=(0,-7.6,2.7),look=(0,-1.2,1.05),fov=64)
def iskele_tahta(x0,x1,y0,y1,z=0,mt=None,w=.17):
    m=mt or T_('weathered_planks',.8,val=.95,tint=(1,.85,.72)); x=x0
    while x<x1: ww=w*G.r.uniform(.92,1.05); box(ww-.012,y1-y0+G.r.uniform(-.08,.08),.05,m,(x+ww/2,(y0+y1)/2,z-.05+G.r.uniform(-.006,.006)),bv=.006,seg=1); x+=ww
def acik_isik(warm=90,h=3.2,x=4.2): area((0,-6.4,h),(0,-1,.5),(1,.76,.52),warm,3); area((-x,-5.0,2.8),(0,-1.4,.6),CYN,70,1.6); area((x,-5.0,2.8),(0,-1.4,.6),PNK,56,1.6); area((0,8,9),(0,-1,0),(.42,.58,1),700,7)
def tekne(x,y,z,rot=0,c1='#2f6f8f',c2='#e8dcc0',L=3.2,fg=False,oda=False):
    """boyalı ahşap kayık (kendi modelimiz)"""
    m1=mm('tk'+c1,lin(c1),.45,coat=.3); m2=mm('tk'+c2,lin(c2),.5,coat=.2); ic=T_('oak_wood_planks',.8,val=.9)
    def f():
        n,k=25,9; t=np.linspace(-1,1,n); V=[]
        for a in t:
            b=.62*(1-abs(a)**2.6)**.7+.02; sh=.55+.28*abs(a)**2.2*(1 if a>0 else .7)
            for j in range(k): u=-1+2*j/(k-1); V.append((a*L/2,b*math.copysign(abs(u)**.62,u),sh*(abs(u)**2.6)*1.0+.10*(abs(a)**3)))
        F=[(i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1) for i in range(n-1) for j in range(k-1)]; o=mesh('kayik',V,F,m1); s=o.modifiers.new('k','SOLIDIFY'); s.thickness=.05; s.offset=1; s.material_offset=0; o.modifiers.new('s','SUBSURF').render_levels=1
        for s_ in(-1,1): tube([(a*L/2,s_*(.62*(1-abs(a)**2.6)**.7+.03),.55+.28*abs(a)**2.2*(1 if a>0 else .7)+.10*abs(a)**3+.01) for a in t],.035,m2); tube([(a*L/2*.985,s_*(.62*(1-abs(a)**2.6)**.7*.97+.035),.40+.28*abs(a)**2.2*(1 if a>0 else .7)+.10*abs(a)**3) for a in t[2:-2]],.022,mm('tkk',lin('#c8402c'),.5))
        for a in(-.45,.05,.5): box(.22,1.12*(1-abs(a)**2.6)**.7,.04,ic,(a*L/2,0,.40),bv=.01)
        box(L*.62,.5,.03,ic,(0,0,.08),bv=.005); [tube([(-.9+q,-.25,.46),(.9+q,-.35+.5*q,.50)],.022,ic,smooth=False) for q in(0,.18)]
    g=grp(f,(x,y,z),rot)
    if fg: FG(g)
    return g
def fener_direk(x,y,h=3.0,pw=80):
    m=mm('fdemir',(.03,.05,.05),.5,metal=.6); lathe([(0,0),(.16,0),(.14,.10),(.07,.18),(.05,.5),(.04,h-.4),(.08,h-.36),(.05,h-.3),(.14,h-.22),(.17,h),(0,h)],m,28,(x,y,0)); lathe([(.12,0),(.17,.26),(.0,.27)],glow('fcam',(1,.68,.32),7),20,(x,y,h)); lathe([(.24,0),(.10,.12),(.02,.20),(0,.24)],m,28,(x,y,h+.26)); point((x,y-.3,h+.1),WARM,pw,.14)
# ================================================================= İSKELE
def iskele():
    begin('iskele',49,**OCAM); outdoor(mm('dip',(.01,.03,.05),.9),w=40); bpy.data.objects['zemin'].location.z=-1.2 if 'zemin' in bpy.data.objects else 0; ay(6,8.5); su(-9,25.5,-.55,amp=.10,w=60); siluet(24.5,1.2,4.6)
    iskele_tahta(-4.9,4.9,-7.2,-.9); iskele_tahta(-1.1,1.1,-.9,5.5); 
    for x in(-4.6,-2.6,2.6,4.6): lathe([(0,-1.5),(.13,-1.5),(.12,.75),(.14,.80),(.10,.86),(0,.87)],wood(1.0),24,(x,-.95,0)); [tube([(x+.135*math.cos(a),-.95+.135*math.sin(a),.45+.012*a) for a in np.linspace(0,18,60)],.018,mm('halat',(.42,.30,.16),.9))]
    for x in(-1.2,1.2):
        for y in(1.2,3.4,5.4): lathe([(0,-1.5),(.10,-1.5),(.10,.8),(0,.82)],wood(1.0),20,(x,y,0))
    tekne(-3.2,.35,-.55,8,'#2f6f8f'); tekne(3.4,.6,-.55,-14,'#b8402c','#f0e2c0'); P('ocean_buoy',(6.5,8,-.6),0,2.4); P('lateral_sea_marker',(-9,14,-.6),0,4.5)
    # balıkçı kulübesi köşesi
    P('wooden_barrels_01',(-3.9,-1.7,0),20,idx=0); P('Barrel_01',(4.1,-1.6,0),0,.85); s=table(3.0,-1.75,1.3,.7,.72,T_('weathered_planks',.8,val=1.0),n=6); fill(s,['fish_knife:0',balik,balik,'vintage_oil_lamp@.7',mug,rope,'wooden_bowl_01',paper,'fishermans_hat'],9); point((3.0,-1.9,1.3),WARM,20,.05); sepet_balik(-1.9,-1.9,0); ag(-.6,-1.9); sepet_balik(1.5,-2.5,0); P('lifebuoy',(-4.6,-1.12,.35),0,.62,tilt=(-8,0)); P('painted_wooden_bench',(-3.0,-2.6,0),18,1.2,axis=0)
    crate(-3.7,-3.6,0,.55,14); P('ladder_sectioned_01',(0,0,-3)) if 0 else None; pools(DENIZ+[balik,balik,'plastic_jerrycan','wine_bottles_01:0','plastic_crate_02@.8'],[mug,bottle,balik,rope,candle,'vintage_flashlight'])
    ag(-1.8,-4.3,0,.62,(.42,.12,.08)); P('wooden_barrels_01',(3.7,-4.0,0),40,idx=1,scale=.8,fg=True); crate(1.7,-4.5,0,.5,-12,fg=True); P('plastic_crate_01',(-3.3,-4.55,0),12,fg=True,scale=1.2); P('wooden_bucket_02',(.1,-4.75,0),0,.6,axis=0,fg=True); P('life_jacket',(2.7,-3.4,0),30,.5)
    fener_direk(-4.35,-3.0,3.0,95); fener_direk(1.9,-1.05,2.9,75); acik_isik(80)
# ================================================================= BALIKÇI TEKNESİ
def balikci():
    begin('balikci',51,**OCAM); outdoor(mm('dip',(.01,.03,.05),.9),w=40); bpy.data.objects['zemin'].location.z=-2.5; ay(-7,8.5); su(1.2,25.5,-.9,amp=.16,w=60); siluet(24.5,.6,2.6,x0=2)
    iskele_tahta(-4.6,4.6,-7.2,.9,mt=T_('wood_floor_deck',.8,val=.85)); bl=T_('blue_painted_planks',.8,val=1.0); wh=mm('beyazb',lin('#e6dfcf'),.5,coat=.2)
    # kaptan kulübesi + küpeşte
    box(3.0,1.8,2.35,T_('white_planks_clean',.8,val=.95,tint=(1,.95,.86)),(-1.3,.2,0),bv=.03); box(3.4,2.3,.14,bl,(-1.3,.1,2.35),bv=.04); G_w=G.w
    for x in(-2.2,-.45):
        box(1.05,.05,.75,bl,(x,-.72,1.15),bv=.015); box(.92,.05,.62,glow('kcam',(1,.66,.32),.75),(x,-.735,1.215),bv=.005); box(.03,.06,.62,bl,(x,-.745,1.215),bv=0)
    for x in(-2.2,-.45): # yarım perde, pencere önünde kupa ve fener gölgesi
        v=[(x-.44+.88*t/40,-.772+.010*math.sin(t*1.7),zz) for zz in(1.525,1.225) for t in range(41)]; mesh('tul',v,[(t,t+1,42+t,41+t) for t in range(40)],mm('kabinperde',lin('#a8483a'),.9,sheen=.4)); box(.92,.02,.02,mm('pirinc',(.75,.48,.18),.25,metal=1),(x,-.775,1.52),bv=0)
        lm=mm('golgeic',(.10,.03,.02),.9); box(.92,.04,.022,bl,(x,-.75,1.66),bv=0); box(.10,.004,.12,lm,(x-.22,-.763,1.545),bv=0); box(.07,.004,.17,lm,(x+.24,-.763,1.545),bv=0); sph(.055,lm,(x+.24,-.763,1.74),(1,.04,1),12)
    point((-1.3,-1.3,1.7),WARM,40,.2); P('lifebuoy',(-1.32,-.80,1.5),0,.55); 
    for s in(-1,1):
        box(.12,7.5,.75,wh,(s*4.5,-2.9,0),bv=.03); box(.20,7.5,.07,bl,(s*4.5,-2.9,.75),bv=.02)
    box(2.1,.12,.75,wh,(1.3+.0,.85,0),bv=.03); box(9.0,.12,.75,wh,(0,.95,0),bv=.03); box(9.0,.20,.07,bl,(0,.95,.75),bv=.02)
    # direk, vinç, ışık dizisi
    m=T_('dark_wood',.9,val=1.5); lathe([(0,0),(.11,0),(.07,4.6),(0,4.6)],m,24,(1.35,-.2,0)); tube([(1.35,-.2,3.2),(3.6,-1.0,3.9)],.05,m,smooth=False); tube([(3.6,-1.0,3.9),(3.6,-1.0,1.4)],.012,mm('halat',(.42,.30,.16),.9),smooth=False); ag(3.55,-1.1,.0,.7,(.42,.12,.08))
    for a,b in(((-3.0,-.6,2.9),(1.35,-.2,4.2)),((1.35,-.2,4.2),(4.4,-2.6,2.2))):
        pts=[tuple(np.array(a)*(1-t)+np.array(b)*t-np.array([0,0,.5*math.sin(math.pi*t)])) for t in np.linspace(0,1,14)]; tube(pts,.008,mm('kablo',(.02,.02,.02),.6))
        for q in pts[1:-1:2]: sph(.05,glow('ampul2',(1,.66,.30),9),(q[0],q[1],q[2]-.06),n=12); point((q[0],q[1]-.05,q[2]-.15),WARM,5,.05)
    P('ship' if 0 else 'wooden_crate_02',(3.5,-2.6,0),-14,1.0); sepet_balik(.9,-1.5,0); sepet_balik(2.2,-1.35,0); sepet_balik(1.6,-1.75,0); P('wine_barrel_01',(-3.7,-1.5,0),0,.85); P('old_military_compressor' if 0 else 'portable_generator',(2.35,-.3,0),-10,.75); s=table(-.9,-2.5,1.6,.75,.66,T_('weathered_planks',.8,val=1.0),n=6); fill(s,[balik,balik,'fish_knife:0','vintage_oil_lamp@.7',mug,rope,'seadogs_compass@1.6',paper,'wooden_cutting_board',bottle],10)
    pools(DENIZ+[balik,balik,balik],[balik,mug,bottle,rope,candle,'vintage_flashlight']); ag(-2.8,-3.2,0,.65); sepet_balik(1.2,-3.4,0)
    P('plastic_crate_03',(-1.6,-4.5,0),10,fg=True,scale=1.2); P('wooden_barrels_01',(3.7,-4.1,0),0,idx=0,scale=.75,fg=True); P('metal_jerrycan',(.2,-4.7,0),-18,fg=True,scale=1.2); crate(-3.6,-4.3,0,.55,14,fg=True); P('wooden_bucket_02',(2.0,-4.6,0),0,.55,axis=0,fg=True)
    acik_isik(80)
# ================================================================= YAT
def yat():
    begin('yat',53,**OCAM); outdoor(mm('dip',(.01,.03,.05),.9),w=40); bpy.data.objects['zemin'].location.z=-2.5; ay(7,8.8); su(1.4,25.5,-1.0,amp=.10,w=60); siluet(24.5,1.0,4.4)
    iskele_tahta(-5,5,-7.2,1.2,mt=T_('wood_floor_deck',.9,val=1.05,tint=(1,.82,.62)),w=.13); wh=mm('beyazy',lin('#f0ece2'),.25,coat=.7); kr=mm('krom',(.62,.66,.70),.12,metal=1); ku=mm('lacivert',lin('#22406a'),.85,sheen=.4); kr2=mm('kremk',lin('#e9e0cc'),.85,sheen=.3)
    box(4.2,1.7,2.25,wh,(0,.7,0),bv=.18); box(3.6,.05,1.0,mm('kcam2',(.02,.05,.08),.04,metal=.6,coat=1),(0,-.165,.95),bv=.01); [box(.05,.07,1.0,wh,(x,-.175,.95),bv=.01) for x in(-.9,0,.9)]; box(5.0,2.4,.12,wh,(0,.4,2.25),bv=.05); point((0,-.7,2.1),WARM,60,.3); [sph(.05,glow('spot',(1,.8,.5),8),(x,-.6,2.24),n=12) for x in(-1.8,-.9,0,.9,1.8)]
    # U koltuk
    for x,y,w,d in((-3.3,-1.7,.85,2.6),(3.3,-1.7,.85,2.6)): box(w,d,.40,wh,(x,y,0),bv=.05); box(w-.06,d-.06,.16,kr2,(x,y,.40),bv=.06); box(.22,d,.55,ku,(x+math.copysign(.36,x),y,.45),bv=.08); [box(.42,.16,.38,mm('yst%d'%i,lin(['#2f8f8a','#e4825a','#f0d9a0'][i]),.9,sheen=.4),(x+math.copysign(.1,x),y-.8+i*.75,.57),(20,0,G.r.uniform(-20,20)),bv=.07) for i in range(3)]
    s=surf(-3.65,-3.0,-2.8,-.5,.56,'masa',4); s=surf(3.0,3.65,-2.8,-.5,.56,'masa',4)
    box(1.7,.95,.06,T_('lacquered_cherry_wood',.8,val=2.4),(0,-1.75,.60),bv=.02); cyl(.07,.6,kr,(0,-1.75,0)); s=surf(-.82,.82,-2.2,-1.3,.66,'masa',7); fill(s,['brass_goblets:0@.75','brass_goblets:0@.75','wine_bottles_01:0','wine_bottles_01:1','food_lemon' if 0 else 'lemon','bananas:0','food_pomegranate_01',plate,'cigarette_case','round_spectacles',paper,mug,'vintage_binocular','strawberry_chocolate_cake','Camera_01:0','chess_set:3'],14)
    # vardavela
    for s_ in(-1,1):
        for y in np.linspace(-5,1,7): tube([(s_*4.6,y,0),(s_*4.6,y,.9)],.018,kr,smooth=False)
        for z in(.45,.9): tube([(s_*4.6,-6,z),(s_*4.6,1.1,z)],.016,kr,smooth=False)
    P('lifebuoy',(4.52,-3.4,.35),-90,.6); P('lifebuoy',(-4.52,-3.3,.35),90,.6)
    # dümen
    box(.9,.5,1.0,wh,(-1.75,-1.1,0),bv=.08) if 0 else None; P('ship' if 0 else 'bronze_shark_statue',(1.55,-.55,0),20,.7); P('CoffeeCart_01',(-1.75,-.75,0),0,.9); P('chinese_tea_table',(1.9,-2.6,0),0,.6)
    pools([cloth,lambda x,y,z:cloth(x,y,z,'#e0dcd2',.5),lambda x,y,z:cloth(x,y,z,'#2f8f8a',.45),rope,rope,'life_jacket@.6','wine_bottles_01:2','brass_goblets:1','plastic_crate_02@.7','vintage_suitcase:0','fishermans_hat','wicker_basket_01','lambis_shell@1.6','modified_thermos','round_spectacles','Megaphone_01','signal_flashlight:0','ukulele' if 0 else 'Ukulele_01','boombox@.7','dirty_football','plastic_jerrycan'],['brass_goblets:0@.75',bottle,plate,mug,'lemon','round_spectacles',paper])
    P('Ottoman_01',(-1.7,-4.3,0),0,.75,fg=True); P('wicker_basket_01',(.6,-4.6,0),0,fg=True,scale=1.5); P('vintage_suitcase',(2.5,-4.2,0),-20,fg=True,scale=1.1); plant(-3.9,-4.0,0,'potted_plant_01',3,1.0,fg=True); P('life_jacket',(3.8,-4.2,0),0,.55,fg=True)
    for x in np.linspace(-4.4,4.4,12): sph(.045,glow('ampul2',(1,.66,.30),9),(x,-.65,2.75-.25*math.cos(x*1.4)),n=12)
    acik_isik(100)
# ================================================================= SAHİL BARAKASI
def baraka():
    begin('baraka',55,**CAM); room(8.0,4.6,3.0,T_('wood_planks_grey',.6,val=.85,tint=(.78,.95,1)),T_('weathered_planks',.6,val=.8),trim=T_('blue_painted_planks',.8,val=.9),beams=5)
    window('b',-1.0,1.05,1.9,1.35,panes=(3,2),curtain='#3f7f8a',city=False,light=140,frame=T_('white_planks_clean',.8,val=.9)); door('b',2.2,col=T_('blue_painted_planks',.7,val=1.0)); 
    P('lifebuoy',(-2.75,-.10,1.55),0,.7); P('picke' if 0 else 'garden_hose_wall_mounted_01',(-20,0,0),0) if 0 else None; ag(-3.4,-.5,0,.6); shelf('b',3.35,1.1,1.9,4,pool=DENIZ[:1]+[jar,bottle,'lambis_shell@1.6','oil_tin','vintage_oil_lamp@.6',rope,boxy],books=.05,dp=.36,mt=T_('weathered_planks',.8,val=.9))
    # duvarda olta kamışları
    for i in range(4): tube([(-3.8+.10*i,-.08,.3),(-3.55+.12*i,-.10,2.7)],.010,mm('kamis',(.30,.16,.06),.4),smooth=False)
    s=table(-1.0,-.55,2.1,.7,.80,T_('weathered_planks',.8,val=1.0),n=7); fill(s,['vintage_radio_transceiver:0','vintage_oil_lamp@.8','seadogs_compass@1.6',mug,paper,rope,'fish_knife:0','lambis_shell@1.5',bottle,'vintage_binocular',candle,'vintage_flashlight'],14)
    P('vintage_day_bed',(2.9,-1.9,0),-90,1.85,axis=0); cloth(2.8,-1.9,.45,'#c8a24a',.8); s=table(.15,-2.35,1.4,.85,.70,T_('rough_wood',.9,val=1.4),n=7); fill(s,[balik,balik,'wooden_cutting_board','fish_knife:0',mug,'wooden_bowl_01','lemon','vintage_oil_lamp@.7',rope,'croissant',coins],11); P('painted_wooden_chair_02',(-.75,-2.2,0),80,.9); P('barrel_stove',(-3.35,-1.75,0),70,1.0); point((-3.0,-1.9,.5),(1,.36,.08),24,.06); P('wooden_barrels_01',(1.5,-.75,0),0,idx=0,scale=.8)
    pools(DENIZ+[balik,paper,'trashbag@.7'],['lambis_shell@1.3',mug,bottle,rope,candle,balik]); sepet_balik(-2.4,-3.1,0); P('dead' if 0 else 'wicker_basket_01',(2.0,-3.2,0),0,scale=1.2)
    P('wooden_barrels_01',(-3.5,-4.0,0),0,idx=1,scale=.7,fg=True); P('plastic_crate_01',(1.2,-4.5,0),-12,fg=True,scale=1.2); P('wooden_bucket_02',(-.9,-4.5,0),0,.58,axis=0,fg=True); P('life_jacket',(3.3,-3.8,0),0,.6,fg=True); P('metal_jerrycan',(-2.2,-4.3,0),20,fg=True,scale=1.2)
    for x in(-1.4,1.5): P('lantern_chandelier_01',(x,-2.0,2.2),0,.55); point((x,-2.0,2.3),WARM,60,.14)
    isik(75,(1,.76,.52),44,34)
# ================================================================= DAĞ EVİ
def dag_evi():
    begin('dag_evi',57,**CAM); room(8.2,4.7,3.4,T_('wood_plank_wall',.55,val=.85,tint=(1,.80,.62)),T_('oak_wood_planks',.5,val=.7,tint=(1,.8,.62)),trim=wood(1.4),beams=5)
    st=T_('stacked_stone_wall',.6,val=.85); box(2.3,.5,3.3,st,(0,-.2,0),bv=.03); box(1.15,.06,.95,mm('is',(.01,.008,.007),.95),(0,-.44,.12),bv=0); box(2.5,.72,.12,wood(1.6),(0,-.32,1.25),bv=.03); box(1.6,.5,.10,st,(0,-.65,0),bv=.02)
    for i in range(5): cyl(.05,.75,mm('odun',(.10,.05,.025),.9),(-.38+.12*i,-.52,.14+.06*(i%2)),(0,90,20*(i%3)-20),n=10)
    for i in range(12): sph(.035+.035*G.r.random(),glow('kor',(1,.26,.04),9),(G.r.uniform(-.38,.38),-.50,.20+.14*G.r.random()),(1,.7,1.9),10)
    point((0,-.75,.5),(1,.38,.09),95,.15); s=surf(-1.15,1.15,-.62,-.08,1.37,'raf',5); fill(s,['mantel_clock_01','wooden_candlestick',candle,'brass_diya_lantern','horse_statue_01','carved_wooden_elephant@1.6','brass_candleholders:0','standing_picture_frame_02'],9,60); P('bull_head',(0,-.52,2.15),0,.75)
    window('b',-2.6,1.0,1.35,1.5,panes=(2,3),curtain='#8a2f2a',city=False,light=110); window('b',2.7,1.0,1.35,1.5,panes=(2,3),curtain='#8a2f2a',city=False,moon=False,light=90)
    kr=T_('gingham_check',.9,val=.9); P('sofa_03',(-2.6,-1.95,0),58,2.2,axis=0); P('Rockingchair_01',(2.35,-1.65,0),-42,1.05); P('industrial_coffee_table' if 0 else 'CoffeeTable_01',(-.1,-2.3,0),0,1.35,axis=0); s=surf(-.7,.5,-2.6,-2.0,.42,'masa',6); fill(s,[mug,mug,opb,'chess_set:3',candle,'wooden_bowl_01',paper,'food_pomegranate_01','brass_goblets:0@.7',coins],10)
    P('vintage_wooden_drawer_01',(3.75,-2.4,0),-90,1.3); shelf('l',-3.2,1.2,2.1,5,pool=BIB,books=.6) if 0 else P('wooden_bookshelf_worn',(-3.85,-3.2,0),90,1.9)
    for i in range(10): cyl(.06,.42,T_('jolcham_oak_bark_01',.5,val=1.0),(1.55+.13*(i%4)+.06*(i//4%2),-.55,.06+.11*(i//4)),(90,0,0),n=14,bv=.004)
    P('wooden_axe',(2.15,-.5,.02),30,.7,tilt=(0,80)); P('spinning_wheel_01',(3.4,-.9,0),-30,.95); lathe([(0,.006),(1.25,.006),(1.27,.012),(1.2,.026),(0,.028)],T_('gingham_check',.5,val=.8,tint=(1,.6,.5)),50,(-.1,-2.6,0))
    pools([cloth,lambda x,y,z:cloth(x,y,z,'#b8402c',.5),lambda x,y,z:cloth(x,y,z,'#e0d6c0',.45),'rubber_boots:0','rubber_boots:1','wicker_basket_01','wooden_lantern_01@.8','hatchet','wooden_bucket_01','throw_pillows_01:0@.7',stack,paper,rope,'vintage_suitcase:0@.8','modified_thermos','vintage_binocular@1.4','Ukulele_01','wooden_stool_02','garden_gloves_01'],BIB+[mug,candle])
    P('wicker_basket_01',(1.3,-4.4,0),0,fg=True,scale=1.7); P('treasure_chest',(-1.9,-4.2,0),14,.85,axis=0,fg=True); P('wooden_stool_01',(3.0,-4.0,0),0,fg=True,scale=1.2); P('wooden_bucket_02',(-.2,-4.6,0),0,.55,axis=0,fg=True); plant(-3.9,-4.3,0,'fern_02',1,.9,fg=True)
    P('lantern_chandelier_01',(-1.9,-2.0,2.4),0,.7); point((-1.9,-2.0,2.5),WARM,60,.16); P('lantern_chandelier_01',(1.9,-2.0,2.4),0,.7); point((1.9,-2.0,2.5),WARM,60,.16); isik(80,(1,.74,.48),36,28)
# ================================================================= GECE SOKAĞI
def sokak():
    begin('sokak',59,cam=(0,-8.4,2.7),look=(0,-1.6,1.25),fov=64); outdoor(T_('cobblestone_floor_08',.35,val=.8,tint=(.85,.92,1.1)),w=26,d=22); ay(-9,13,21,.8); siluet(20,4,8)
    def ev(x,w,h,duv,renk,kapi=False,dukkan=None):
        box(w,3,h,duv,(x,1.6,0),bv=.02); box(w+.1,.12,.12,mm('kornis',lin('#c8bca8'),.8),(x,.04,h-.2),bv=.02); mesh('cat',[(x-w/2-.15,-.05,h),(x+w/2+.15,-.05,h),(x+w/2+.15,1.6,h+.9),(x-w/2-.15,1.6,h+.9)],[(0,1,2,3)],T_('roof_planks',.6,val=.6))
        n=max(1,int(w/1.5))
        for k in range(n):
            wx=x-w/2+(k+.5)*w/n
            for z in(2.75,):
                on=G.r.random()<.7; box(.85,.08,1.25,wood(1.2),(wx,.06,z),bv=.01); box(.70,.05,1.08,glow('pw1',(1,.60,.26),.85) if on else mm('kcamk',(.03,.06,.14),.08,coat=1),(wx,.03,z+.08),bv=0); box(.03,.06,1.08,wood(1.2),(wx,.015,z+.08),bv=0); box(.70,.06,.03,wood(1.2),(wx,.015,z+.65),bv=0); [box(.34,.05,1.2,mm('pancur'+renk,lin(renk),.6),(wx+s*.62,.03,z),(0,0,s*-14),bv=.01) for s in(-1,1)]
                box(.9,.22,.16,mm('saksi',lin('#8a4a2a'),.8),(wx,-.12,z-.18),bv=.02)
                for i in range(34): sph(G.r.uniform(.026,.045),mm('ylp%d'%(i%3),lin(['#2f6a3a','#4a8a4a','#245a3a'][i%3]),.7),(wx+G.r.uniform(-.40,.40),-.13+G.r.uniform(-.09,.09),z-.01+G.r.uniform(0,.075)),(1.5,1,.5),8,(G.r.uniform(-50,50),G.r.uniform(-50,50),G.r.uniform(0,180)))
                for i in range(15): # beş yapraklı küçük çiçekler
                    cx,cy,cz=wx+G.r.uniform(-.39,.39),-.15+G.r.uniform(-.09,.05),z+.07+G.r.uniform(0,.06); fm=mm('cic%d'%(i%4),lin(['#e4526e','#f0a83a','#f2e4ea','#c84a9a'][i%4]),.6); sph(.010,mm('cgoz',lin('#f0c23a'),.6),(cx,cy-.016,cz),1,8)
                    for t in range(5): sph(.016,fm,(cx+.019*math.cos(t*1.257),cy-.006,cz+.019*math.sin(t*1.257)),(1,.45,1),8)
                if on: # içeriden perde ve eşya gölgesi
                    pm=mm('icperde',lin(['#d8a878','#c98a6a'][k%2]),.9,sheen=.5); em=glow('icp%d'%(k%2),(.80,.36,.13) if k%2 else (.85,.42,.18),.42)
                    for q in(-1,1):
                        v=[]; F=[]
                        for zz,ww in((1.06,.33),(.62,.24),(.40,.13),(.0,.17)):
                            for t in range(9): v.append((wx+q*(.35-ww*t/8),.002-.008*math.cos(t*2.4),z+.08+zz))
                        F=[(r*9+t,r*9+t+1,(r+1)*9+t+1,(r+1)*9+t) for r in range(3) for t in range(8)]; mesh('perde',v,F,em)
                    lm=mm('golgeic',(.10,.03,.02),.9)
                    if G.r.random()<.5: box(.13,.004,.12,lm,(wx+.05,.001,z+.08),bv=0); [sph(.05,lm,(wx+.05+.075*math.cos(t),.0,z+.27+.06*math.sin(t)),(1,.05,1.3),10) for t in range(6)]
                    else: box(.03,.004,.16,lm,(wx-.05,.001,z+.08),bv=0); mesh('abaj',[(wx-.17,.0,z+.22),(wx+.07,.0,z+.22),(wx+.01,.0,z+.40),(wx-.11,.0,z+.40)],[(0,1,2,3)],lm,smooth=False)
    ev(-3.6,3.4,4.3,T_('yellow_plaster',.5,val=.7,tint=(1,.75,.55)),'#3f6a5a'); ev(0,3.6,4.9,T_('painted_plaster_wall',.5,val=.7,tint=(.6,.85,.95)),'#7a3a3a'); ev(3.6,3.4,4.1,T_('red_brick_03',.5,val=.8),'#2f4a6a')
    # dükkân
    box(3.0,.14,2.1,wood(1.5),(0,-.02,.1),bv=.02); box(1.7,.05,1.35,glow('vitrin',(1,.62,.28),.50),(-.5,-.10,.65),bv=0); box(.8,.06,1.9,T_('wooden_panels',.6,val=1.2),(1.0,-.10,.1),bv=.01); s=surf(-1.3,.3,-.35,-.12,.62,'raf',4); box(1.8,.34,.05,wood(1.5),(-.5,-.22,.57),bv=.01); fill(s,['ceramic_vase_01@.8','brass_vase_03','mantel_clock_01','horse_statue_01','brass_goblets:0','carved_wooden_elephant@1.8'],6,40)
    for z_ in(1.02,1.42): # vitrin rafları
        box(1.62,.12,.03,wood(1.5),(-.5,-.17,z_),bv=.004); s2=surf(-1.28,.28,-.23,-.12,z_+.03,'raf',0); fill(s2,['ceramic_vase_01@.55','brass_vase_03@.6','jug_01@.7','book_encyclopedia_set_01:2@.8','horse_statue_01@.7','brass_goblets:0@.8','tea_set_01:4@.8','alarm_clock_01',jar,'carved_wooden_elephant'],8,40)
    for i in range(9): mesh('tente',[(-1.6+i*.355,-.05,2.55),(-1.6+(i+1)*.355,-.05,2.55),(-1.6+(i+1)*.355,-1.0,2.15),(-1.6+i*.355,-1.0,2.15)],[(0,1,2,3)],mm('ten%d'%(i%2),lin(['#b8322a','#efe6d4'][i%2]),.85),smooth=False)
    point((-.5,-.8,1.4),WARM,45,.2); door('b',-3.6,col=T_('blue_painted_planks',.7,val=.8)); door('b',3.6,col=T_('wooden_panels',.6,val=1.2),glass_='#ffb050')
    fener_direk(-2.0,-1.5,3.1,130); fener_direk(3.0,-3.2,3.1,120); P('korean_public_payphone_01',(1.95,-.35,.0),0,1.75) if 0 else P('utility_box_01',(1.95,-.35,0),0,1.1); P('fire_hydrant',(-2.75,-2.3,0),20,.75); P('modular_street_seating',(-20,0,0)) if 0 else None; P('painted_wooden_bench',(.6,-1.5,0),0,1.3,axis=0); P('trashbag',(4.1,-1.0,0),0); P('metal_trash_can',(3.4,-.75,0),0,.85); P('trashbag',(2.75,-.7,0),70,scale=.9); P('wooden_barrels_01',(-4.3,-1.1,0),0,idx=0,scale=.85); crate(-1.35,-.75,0,.45,8); P('exterior_aircon_unit',(4.3,-.12,2.0),0,.75); plant(-1.75,-.45,0,'potted_plant_01',3,.9); plant(1.45,-.45,0,'potted_plant_01',0,.9); P('outdoor_table_chair_set_01',(-3.4,-3.2,0),20,1.0) if 0 else None
    pools([paper,paper,paper,'cardboard_box_01','cardboard_box_01@.7','trashbag@.6',bottle,bottle,'wine_bottles_01:0','plastic_crate_01','plastic_crate_03','rubber_duck_toy@.6','dirty_football','cigarette_pack','can_rusted','fishermans_hat',cloth,'vintage_suitcase:0','wooden_crate_01@.45','rusted_wheel_rim_01','baseball_01','wicker_basket_01','postcard_set_01:4','old_tyre@.8','stone_01'],[paper,'cigarette_pack',bottle,mug])
    P('water_manhole_cover',(.9,-3.6,.0),0,.75,axis=0,idx=0); P('concrete_road_barrier' if 0 else 'cardboard_box_01',(-2.6,-5.0,0),18,fg=True,scale=1.2); P('trashbag',(3.7,-4.9,0),0,fg=True,scale=1.1); crate(1.6,-5.2,0,.5,-14,fg=True); P('plastic_crate_02',(-.4,-5.4,0),10,fg=True); P('potted_plant_01',(-4.3,-4.6,0),0,1.2,idx=3,fg=True)
    acik_isik(75,3.6,4.8); w_=G.w; G.w=0; steps([(.9,-5.4),(.3,-4.4),(-.8,-3.6),(-1.2,-1.6)]); trace('el',.55,-.02,1.55,-10,.28,'b',seed=2); trace('sicrama',1.9,-3.4,s=1.0,col=(.3,.7,1),seed=15); trace('surukle',-2.1,-4.2,rot=16,s=1.3,col=(.3,.7,1)); trace('yazi',2.65,.01,1.5,0,.7,'b',col=(1,.4,.9),seed=5); trace('ok',-3.2,-3.0,.02,70,.6,col=(1,.4,.9)); trace('el',-2.75,.01,1.35,12,.26,'b',seed=6)
# ================================================================= PARK
def park():
    begin('park',61,cam=(0,-8.2,2.7),look=(0,-1.4,1.05),fov=64); outdoor(T_('leafy_grass',.35,val=.75,tint=(.75,.95,.85)),w=28,d=24); ay(7,10,23.4,.9); siluet(23,1.5,5)
    yol=T_('cobblestone_floor_04',.35,val=.85); v=[]; n=30
    for i in range(n): y=-10+i*.75; x=1.3*math.sin(y*.32)+.2; v+=[(x-1.0,y,.012),(x+1.0,y,.012)]
    mesh('yol',v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n-1)],yol); G.r.seed(5)
    for x,y,s_ in((-6.2,3.5,5.2),(6.0,4.6,5.6),(-9,9,7),(10,10,7.5),(2.5,12,7),(-3,13,6.5)): P('island_tree_02' if x*y<0 else 'tree_small_02',(x,y,0),G.r.uniform(0,360),s_)
    for x,y,n_,k in((-4.5,1.0,'shrub_02',2.0),(4.6,1.2,'shrub_01',2.2),(-2.8,3.0,'shrub_04',1.3),(3.0,3.4,'shrub_03',1.5),(-5,-1.6,'fern_02',1.0),(5,-2.0,'fern_02',1.1),(-1.9,5,'shrub_02',1.8),(1.5,6,'shrub_01',2)): P(n_,(x,y,0),G.r.uniform(0,360),k,idx=0)
    for i in range(46):
        x,y=G.r.uniform(-5.5,5.5),G.r.uniform(-4.6,3); 
        if abs(x-1.3*math.sin(y*.32)-.2)<1.15: continue
        P(G.r.choice(['grass_medium_01','grass_medium_02','flower_gazania','flower_empodium','dandelion_01','celandine_01','periwinkle_plant']),(x,y,0),G.r.uniform(0,360),idx=G.r.randrange(5),scale=1.2)
    P('painted_wooden_bench',(-2.0,-.6,0),12,1.6,axis=0); s=surf(-2.6,-1.4,-.75,-.35,.45,'masa',3); P('wooden_picnic_table',(2.9,-1.3,0),-14,2.4,axis=1); P('garden_gnome',(-3.6,-.3,0),20,.65); P('stone_fire_pit',(-20,0,0)) if 0 else None; P('tree_stump_01',(-3.6,-2.6,0),0,.9,axis=0); P('concrete_cat_statue',(4.4,-.4,0),-20,.7); P('metal_trash_can',(-.55,-.5,0),0,.85); fener_direk(-3.0,-1.4,3.1,150); fener_direk(1.75,.6,3.1,130)
    # uçurtma
    mesh('ucurt',[(3.9,-2.5,.1),(4.35,-2.35,.55),(4.0,-2.2,1.05),(3.6,-2.3,.6)],[(0,1,2,3)],mm('ucr',lin('#e4526e'),.7),smooth=False); tube([(3.9,-2.5,.1),(3.7,-2.9,.03),(3.95,-3.2,.03),(3.6,-3.5,.03)],.012,mm('ucr2',lin('#f0a83a'),.7))
    pools([paper,paper,'wicker_basket_01','dirty_football','baseball_01','american_football@.6',bottle,'cardboard_box_01@.8',cloth,lambda x,y,z:cloth(x,y,z,'#c8402c',.6),'fishermans_hat','rubber_duck_toy@.6','stone_01','rock_09','bark_debris_01:0','watering_can_metal_01','trowel_01','garden_gloves_01','plastic_thermos','boombox@.7','Ukulele_01','food_apple_01','planter_pot_clay','vintage_suitcase:0@.8','postcard_set_01:4','baseball_bat@.8'],['food_apple_01',plate,mug,'croissant','lemon','modified_thermos',paper,'wine_bottles_01:1'])
    P('wicker_basket_01',(1.9,-4.9,0),0,fg=True,scale=1.6); P('fern_02',(-3.9,-4.7,0),0,1.0,axis=0,idx=1,fg=True); P('tree_stump_02',(-1.7,-5.1,0),0,.8,axis=0,fg=True); P('planter_box_03',(4.2,-4.5,0),-20,.9,fg=True); P('rock_07',(.4,-5.2,0),0,fg=True,scale=1.5)
    acik_isik(70,3.6,4.8)
# ================================================================= KAPTAN KÖŞKÜ
def kaptan():
    begin('kaptan',63,**CAM); br=mm('pirinc',(.75,.48,.18),.25,metal=1); w=T_('lacquered_cherry_wood',.6,val=2.4); room(8.2,4.4,2.85,w,T_('wood_floor_deck',.6,val=.8),dado=T_('wood_table_001',.6,val=1.3),dadoh=.95,trim=T_('wood_table_001',.8,val=1.8),beams=4)
    sk=sky_mat((.03,.07,.26),(.14,.30,.55),1.3,'denizg')
    for x in(-2.75,-.92,.92,2.75): window('b',x,1.15,1.5,1.15,frame=T_('wood_table_001',.8,val=2.0),panes=(1,1),curtain=None,city=False,moon=x==2.75,light=65,sky=sk); box(1.42,.01,.30,mm('denizs',(.02,.08,.14),.12,coat=1),(x,-.02,1.17),bv=0)
    # konsol
    s=counter(0,-.55,6.6,.75,.98,T_('dark_paneled_wood',.6,val=2.3),T_('wood_table_001',.8,val=1.8),n=9); 
    for i,x in enumerate((-2.9,-2.4,2.3,2.8)): cyl(.17,.03,br,(x,-.30,1.24),(90,0,0),n=32); cyl(.145,.01,mm('kadran',(.86,.82,.70),.4),(x,-.335,1.24),(90,0,0),n=32,bv=0); box(.01,.006,.11,mm('ibre',(.6,.03,.03),.4),(x,-.35,1.24),(0,40*i-50,0),bv=0); occ(s,x,-.30,.2)
    fill(s,['seadogs_compass@1.8','vintage_radio_transceiver:0','vintage_binocular',mug,paper,opb,'vintage_oil_lamp@.7','signal_flashlight:0','Megaphone_01',stack,'vintage_flashlight','brass_diya_lantern'],16)
    # dümen
    def dumen():
        lathe([(0,0),(.22,0),(.20,.06),(.10,.12),(.09,.85),(.13,.92),(.13,1.02),(0,1.05)],T_('wood_table_001',.8,val=1.8),32,(0,0,0)); ce=(0,-.16,1.05); W=T_('lacquered_cherry_wood',.8,val=3.2)
        torus(.40,.035,W,ce,(90,0,0)); torus(.40,.012,br,(0,-.20,1.05),(90,0,0)); cyl(.09,.10,br,(0,-.11,1.05),(90,0,0))
        for k in range(8): a=k*math.pi/4; tube([(0,-.16,1.05),(.62*math.cos(a),-.16,1.05+.62*math.sin(a))],.018,W,smooth=False); sph(.034,W,(.60*math.cos(a),-.16,1.05+.60*math.sin(a)),(1,1,1),16)
    grp(dumen,(0,-1.45,0),0); P('chinese' if 0 else 'WoodenChair_01',(-20,0,0)) if 0 else None
    s=table(-2.6,-2.25,1.7,1.0,.78,T_('wood_table_001',.8,val=1.8),n=7); 
    m=mm('harita',(.80,.70,.50),.9); box(1.1,.72,.004,m,(-2.6,-2.2,.78),(0,0,6),bv=0); [tube([(-3.0+.2*i,-2.45+.1*j,.788),(-2.9+.2*i,-2.30+.1*j,.788),(-2.75+.2*i,-2.35+.12*j,.788)],.0035,mm('murekkep',(.05,.04,.06),.8),bz=1) for i in range(4) for j in range(3)]; fill(s,['seadogs_compass@1.8',pencil,'magnifying_glass_01',coins,mug,'vintage_binocular',candle,paper],9)
    P('mid_century_lounge_chair',(2.55,-1.85,0),-52,1.1); P('treasure_chest',(1.5,-2.9,0),-14,.85,axis=0); P('vintage_cabinet_01',(3.85,-2.9,0),-90,1.75); shelf('l',-1.1,1.2,2.1,5,pool=BIB+['seadogs_compass@1.6',bottle,'lambis_shell@1.4'],books=.5); P('lifebuoy',(3.98,-1.35,1.45),-90,.62); P('ship' if 0 else 'wooden_barrels_01',(-1.35,-1.2,0),0,idx=0,scale=.6)
    pools(DENIZ+[paper,paper,stack,'vintage_suitcase:0','Megaphone_01'],['seadogs_compass@1.6',mug,paper,pencil,'lambis_shell'])
    P('vintage_suitcase',(-1.9,-4.15,0),16,fg=True,scale=1.2); P('wooden_barrels_01',(3.5,-3.9,0),0,idx=0,scale=.65,fg=True); P('metal_jerrycan',(-3.5,-3.8,0),0,fg=True,scale=1.2); P('wooden_bucket_02',(.2,-4.5,0),0,.55,axis=0,fg=True); P('life_jacket',(1.9,-4.2,0),20,.55,fg=True)
    for x in(-2.3,2.3): P('lantern_chandelier_01',(x,-1.9,2.1),0,.6); point((x,-1.9,2.2),WARM,60,.14)
    isik(80,(1,.76,.52),44,30)
# ================================================================= DENİZ FENERİ
def fener():
    begin('fener',65,**CAM); room(8.0,4.7,4.0,T_('whitewashed_brick',.5,val=.72,tint=(.9,.96,1)),T_('monastery_stone_floor',.45,val=.75),trim=T_('blue_painted_planks',.8,val=.9),crown=False)
    # döner merdiven
    lathe([(0,0),(.13,0),(.11,.1),(.10,4.0),(0,4.0)],mm('fdemir2',(.08,.20,.24),.45,metal=.5),24,(2.2,-1.15,0)); dm=T_('metal_plate_02',.8,val=.9)
    for i in range(16):
        a=math.radians(200+i*24); z=.24+i*.235; o=mesh('basamak',[(0,-.05,0),(1.05,-.24,0),(1.05,.24,0),(0,.05,0),(0,-.05,.05),(1.05,-.24,.05),(1.05,.24,.05),(0,.05,.05)],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6)],dm,smooth=False); T(o,(2.2,-1.15,z),(0,0,math.degrees(a))); tube([(2.2+1.0*math.cos(a),-1.15+1.0*math.sin(a),z),(2.2+1.0*math.cos(a),-1.15+1.0*math.sin(a),z+.85)],.012,mm('pirinc',(.75,.48,.18),.25,metal=1),smooth=False)
    tube([(2.2+1.0*math.cos(math.radians(200+i*24)),-1.15+1.0*math.sin(math.radians(200+i*24)),1.09+i*.235) for i in range(16)],.022,mm('pirinc',(.75,.48,.18),.25,metal=1))
    # Fresnel lambası
    def fres():
        br=mm('pirinc',(.75,.48,.18),.25,metal=1); lathe([(0,0),(.42,0),(.40,.08),(.16,.16),(.14,.62),(.36,.72),(.38,.80),(0,.80)],br,40); gl=mm('fresn',(.75,.95,1),.04,trans=.75,coat=1)
        for i in range(9): z=.86+i*.115; rr=.30+.07*math.sin((i+.5)/9*math.pi); torus(rr,.035,gl,(0,0,z),n=48,k=10)
        lathe([(0,.86),(.10,.90),(.13,1.25),(.10,1.65),(0,1.75)],glow('fisik',(1,.80,.42),14),24); [tube([(.40*math.cos(a),.40*math.sin(a),.80),(.40*math.cos(a),.40*math.sin(a),1.95)],.016,br,smooth=False) for a in np.linspace(0,6.283,7)[:-1]]; lathe([(.44,1.95),(.40,2.02),(.12,2.2),(0,2.24)],br,40)
    grp(fres,(-.35,-.95,0),0); point((-.35,-1.6,1.5),(1,.80,.45),130,.2)
    window('b',-2.75,1.35,1.1,1.5,panes=(2,3),curtain=None,city=False,light=110,frame=T_('white_planks_clean',.8,val=.9)); window('l',-2.6,1.35,1.1,1.5,panes=(2,3),curtain=None,city=False,moon=False,light=60,frame=T_('white_planks_clean',.8,val=.9)); picture('b',.95,1.6,.7,.5,2,'deniz')
    s=table(-2.75,-.6,1.9,.75,.78,T_('blue_painted_planks',.8,val=1.0),n=7); fill(s,['vintage_radio_transceiver:0','seadogs_compass@1.8',opb,paper,paper,'vintage_oil_lamp@.7',mug,'vintage_binocular@1.3',stack,'lambis_shell@1.5'],13); P('painted_wooden_chair_02',(-2.5,-1.4,0),170,.9); s=table(-1.2,-2.55,1.3,.75,.6,T_('weathered_planks',.8,val=1.0),n=6); fill(s,[mug,'wooden_bowl_01','croissant',rope,paper,'seadogs_compass@1.6','fish_knife:0',candle],9)
    P('vintage_day_bed',(3.35,-2.9,0),-90,1.6,axis=0) if 0 else P('ArmChair_01',(-3.3,-2.6,0),66); P('wooden_barrels_01',(3.6,-.8,0),0,idx=0); P('treasure_chest',(1.3,-2.75,0),-18,.85,axis=0); crate(3.3,-2.4,0,.6,12); ag(.5,-3.3,0,.5)
    pools(DENIZ+['picke' if 0 else 'signal_flashlight:0',paper,stack],['lambis_shell@1.3',mug,paper,'seadogs_compass@1.6',candle])
    P('wooden_bucket_02',(-.9,-4.5,0),0,.58,axis=0,fg=True); P('vintage_suitcase',(1.8,-4.2,0),-18,fg=True,scale=1.15); P('wooden_barrels_01',(-3.5,-4.0,0),0,idx=1,scale=.65,fg=True); P('lifebuoy',(3.4,-3.9,0),-20,.7,fg=True,tilt=(-16,0)); P('metal_jerrycan',(.4,-4.6,0),10,fg=True,scale=1.1)
    isik(75,(1,.78,.55),54,36); point((2.0,-2.2,2.6),WARM,40,.2)
