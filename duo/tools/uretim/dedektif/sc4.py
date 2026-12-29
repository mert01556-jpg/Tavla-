from sc3 import *
def isik(pw=85,warm=(1,.78,.58),cy=34,pk=30,h=3.0,x=3.8):
    area((0,-5.9,h),(0,-1,.5),warm,pw,2.8); area((-x,-4.5,2.4),(0,-1.5,.6),CYN,cy,1.4); area((x,-4.5,2.4),(0,-1.5,.6),PNK,pk,1.4)
def pools(z,m): G.pools.setdefault('zemin',[]).extend(z); G.pools.setdefault('masa',[]).extend(m)
CAM=dict(cam=(0,-7.4,2.5),look=(0,-1.7,.95),fov=63)
def chalk(w,h,lines,loc,name,bg='#22302c',fg=(235,230,215),frame=True,rot=0):
    """yazı taklidi çizgili tahta/levha; okunur sözcük yok"""
    p=DD+f'/cache/tahta_{name}.png'; W=512; H=int(512*h/w); r=np.random.default_rng(len(name)*7); I=np.ones((H,W,3),np.uint8)*np.array([int(bg[i:i+2],16) for i in(5,3,1)],np.uint8); y=int(H*.12)
    for k in range(lines):
        x=int(W*.1); e=W*.62*(.6+.4*r.random())
        while x<e: L=int(r.uniform(14,46)); pts=np.array([[x+i*4,y+int(r.normal(0,4))] for i in range(L//4+2)]); cv2.polylines(I,[pts],False,fg[::-1],3,cv2.LINE_AA); x+=L+14
        cv2.line(I,(int(W*.80),y),(int(W*.9),y+int(r.integers(-3,3))),fg[::-1],3,cv2.LINE_AA); y+=int(H*.80/lines)
    cv2.imwrite(p,I); m=M('tahta'+name); t=m.new('TexImage'); t.image=img(p); m.set(col=t.outputs[0],rough=.85)
    def f():
        o=mesh('tahta',[(-w/2,-.03,0),(w/2,-.03,0),(w/2,-.03,h),(-w/2,-.03,h)],[(0,1,2,3)],m.m); u=o.data.uv_layers.new(); [setattr(u.data[i],'uv',c) for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)])]
        if frame:
            for z in(0,h): box(w+.08,.05,.05,wood(1.3),(0,-.025,z-.025),bv=.01)
            for s in(-1,1): box(.05,.05,h,wood(1.3),(s*w/2,-.025,0),bv=.01)
    return grp(f,loc,rot)
def boru(pts,r=.05,c=(.30,.16,.08)): return tube(pts,r,mm('boru%.2f'%c[0],c,.45,metal=.8),smooth=False)
def post(x,y,h=.45,r=.07): return cyl(r,h,wood(1.2),(x,y,0))
# ================================================================= ÇATI KATI
def cati():
    begin('cati',25,**CAM); w=T_('raw_plank_wall',.55,val=.55,tint=(1,.80,.66)); room(8.4,4.6,3.3,w,T_('old_wood_floor',.5,val=.85),trim=wood(1.2),crown=False)
    rp=T_('roof_planks',.6,val=.7,tint=(1,.82,.7))
    for s in(-1,1):
        box(3.2,7.6,.08,rp,(s*3.35,-3.2,2.05),(0,s*46,0),bv=0)
        for i in range(5): box(3.3,.14,.18,wood(1.3),(s*3.25,-.35-i*1.25,2.05),(0,s*46,0),bv=.02)
    for i in range(5): box(5.2,.16,.2,wood(1.3),(0,-.35-i*1.25,2.95),bv=.02)
    window('b',0,1.0,1.5,1.35,panes=(4,3),curtain=None,light=170); 
    for x,sd in((-1.35,4),(1.3,2)): picture('b',x,1.15,.55,.7,sd,'portre')
    P('GothicCabinet_01',(-2.55,-.4,0),0,1.9); P('vintage_wooden_drawer_01',(2.5,-.45,0),0,1.4); P('spinning_wheel_01',(1.3,-1.05,0),-20); P('Rockingchair_01',(-2.7,-2.0,0),58); P('vintage_grandfather_clock_01',(3.35,-1.1,0),-60,1.8); P('chinese_screen_panels',(-1.3,-.8,0),10,1.45); P('old_bed_frame',(2.95,-2.3,0),-78,scale=.7)
    P('treasure_chest',(-.1,-.75,0),4,scale=1.1); P('treasure_chest',(.55,-2.2,0),-24); s=table(-1.0,-2.1,1.3,.8,.62,wood(1.2),n=6); fill(s,ANT,9); P('horse_statue_01',(2.0,-1.7,0),30,scale=3.2); P('standing_picture_frame_01',(-3.2,-1.1,0),60,scale=2.6)
    for x,y,k in((-1.75,-1.35,.5),(1.75,-.45,.4),(3.6,-3.1,.55),(-3.5,-3.0,.5)): crate(x,y,0,k,G.r.uniform(-20,20))
    rug(-.2,-3.0,3.2,1.6,'#5a2a3a','#2f3f5a'); pools(['vintage_suitcase:0','vintage_suitcase:0@.8','old_tyre@.6','spinning' if 0 else 'fishermans_hat','brass_vase_01@.6','horse_head@.7',cloth,cloth,stack,opb,paper,'Ukulele_01','boombox@.7','treasure_chest@.35','cardboard_box_01','wooden_lantern_01@.8','bull_head@.8','lion_head@.7'],ANT+[candle])
    P('vintage_suitcase',(-2.1,-4.1,0),18,fg=True,scale=1.2); P('cardboard_box_01',(1.9,-4.2,0),-15,fg=True,scale=1.1); P('Megaphone_01',(.2,-4.4,0),30,fg=True,scale=1.1); P('ornate_mirror_01',(3.1,-3.9,0),-30,fg=True,scale=.9); P('wooden_barrels_01',(-3.4,-4.0,0),0,idx=0,scale=.65,fg=True)
    P('hanging_industrial_lamp',(0,-2.2,2.3),0,.6); point((0,-2.2,2.15),WARM,110,.12); P('wooden_lantern_01',(-.6,-.6,.72),0,scale=.8); point((-.6,-.75,1.0),WARM,14,.05); isik(70,cy=40,pk=26); area((0,-.3,2.2),(-.5,-3.5,0),(.45,.65,1),120,1.0)
# ================================================================= BODRUM
def bodrum():
    begin('bodrum',27,**CAM); w=T_('old_stone_wall',.5,val=.55,tint=(.8,.9,1)); room(8.2,4.6,2.95,w,T_('concrete_floor_worn_001',.45,val=.55),trim=wood(.9),crown=False,beams=6)
    boru([(-4,-.18,2.45),(-1.2,-.18,2.45),(-1.2,-.18,.0)],.06); boru([(4.1,-.2,2.6),(.9,-.2,2.6),(.9,-.2,1.7),(4.1,-.2,1.7)],.05,(.10,.22,.20)); P('barrel_stove',(-1.9,-.75,0),0,1.25); point((-1.9,-1.15,.5),(1,.36,.08),28,.08); boru([(-1.9,-.75,1.2),(-1.9,-.75,2.9)],.09,(.05,.05,.05))
    for x in(-3.3,): shelf('b',x,1.4,2.2,5,pool=ALET+[bottle,jar,jar],books=0)
    P('steel_frame_shelves_02',(2.2,-.42,0),0,2.0); [fill(surf(1.35,3.05,-.62,-.2,z,'raf',3),MUT+ALET,7) for z in(.62,1.17,1.72)] if 0 else None; shelf('b',2.6,2.4,2.0,4,pool=[bottle,bottle,jar,boxy,'wine_bottles_01:0','can_rusted'],books=0); P('steel_frame_shelves_02',(-30,0,0)) if 0 else None
    for i,(x,y) in enumerate(((3.45,-1.4),(3.5,-2.15),(-3.55,-1.6))): P('wine_barrel_01',(x,y,0),30*i,.95)
    # merdiven
    for i in range(7): box(1.1,.32,.08,wood(1.2),(.2,-.15-.24*i,1.75-.25*i),bv=.01)
    [box(.07,2.6,.16,wood(1.0),(.2+s*.55,-.95,.85),(46,0,0),bv=.01) for s in(-1,1)]; door('b',.2,h=.95) if 0 else None
    s=table(-1.2,-2.35,1.8,.9,.8,T_('rough_wood',.9,val=1.3),n=8); fill(s,ALET+[candle,paper,bottle,mug],14); P('utility_box_01',(1.45,-.12,1.15),0,.55) if 0 else P('power_box_01',(1.35,-.1,1.05),0,.5); P('old_military_compressor',(1.6,-2.0,0),24,.95); P('hand_truck',(-3.6,-2.7,0),50,1.15); P('wooden_ladder_02',(1.2,-.5,0),0,1.7) if 0 else None
    pools(ALET+['trashbag@.8','old_tyre@.8','wooden_bucket_01','plastic_crate_01',bottle,bottle,rope,paper,'can_rusted','metal_jerrycan@.8','cardboard_box_01','wooden_crate_01@.5','gas' if 0 else 'cement_bag@.6','rusted_wheel_rim_01'],ALET+[candle,jar])
    crate(-2.0,-4.15,0,.55,12,fg=True); P('wine_barrel_01',(2.4,-4.0,0),0,.72,fg=True); P('trashbag',(.35,-4.45,0),0,fg=True,scale=.9); P('metal_jerrycan_green',(-3.35,-3.9,0),0,fg=True,scale=1.2,idx=0); P('propane_tank',(3.4,-3.7,0),0,fg=True,scale=1.1)
    for x in(-1.6,1.7): P('caged_hanging_light',(x,-2.1,2.0),0,.55) if 0 else pendant(x,-2.0,2.15,pw=95,c='#2a3a3a',r=.22)
    isik(60,cy=44,pk=34); steps([(1.9,-4.3),(1.0,-3.4),(.5,-2.8),(.2,-2.0)]); trace('el',.55,0,1.25,-12,.26,'b',seed=2); trace('sicrama',2.6,-2.9,s=.9,col=(.3,.7,1),seed=5); trace('surukle',-.4,-3.4,rot=20,s=1.1,col=(.3,.7,1)); trace('yazi',-1.55,0,1.35,0,.55,'b',col=(1,.4,.9),seed=7); trace('parmak',-1.0,-2.4,.82,s=.2); trace('ok',-2.6,-3.2,.02,40,.5,col=(1,.4,.9))
# ================================================================= SERA
def sera():
    begin('sera',29,**CAM); fr=mm('serademir',(.10,.24,.20),.45,metal=.5); room(8.4,4.6,3.4,T_('whitewashed_brick',.6,val=.6,tint=(.9,1,.95)),T_('terracotta_floor_tiles',.5,val=.85),trim=fr,crown=False)
    sk=sky_mat((.03,.10,.26),(.12,.42,.50),1.3,'serag')
    for x in(-3.15,-1.05,1.05,3.15): window('b',x,.9,1.95,2.2,frame=fr,panes=(3,4),curtain=None,city='bahce',moon=x>2,light=60,sky=sk)
    for y in(-1.2,-3.1): window('l',y,.9,1.7,2.2,frame=fr,panes=(3,4),curtain=None,city='bahce',moon=False,light=30,sky=sk); window('r',y,.9,1.7,2.2,frame=fr,panes=(3,4),curtain=None,city='bahce',moon=False,light=30,sky=sk)
    for i in range(6): box(.08,7,.10,fr,(-4.2+1.68*i,-3,3.2),bv=.01)
    BIT=['potted_plant_01:0@.5','potted_plant_02:0','potted_plant_02:1','potted_plant_02:2','planter_pot_clay@.7','potted_plant_04:2','planter_pot_clay','watering_can_metal_01@.7','fern_02:1@.6','garden_gloves_01','trowel_01','seeding_tray_01','ceramic_vase_01@.7','small_oil_can_01','calathea_orbifolia_01:1@.6','celandine_01:0','flower_empodium:1',jar,'garden_gnome@.5']
    s=counter(-2.7,-.55,2.7,.75,.85,T_('wood_planks',.7,val=.8,tint=(.8,1,.9)),n=6); fill(s,BIT,14); s=counter(2.7,-.55,2.7,.75,.85,T_('wood_planks',.7,val=.8,tint=(.8,1,.9)),n=6); fill(s,BIT,14)
    s=table(-.3,-2.15,2.1,1.0,.80,T_('weathered_planks',.8,val=1.0),n=8); fill(s,BIT+['trowel_01',paper,mug,'measuring_tape_01'],14); P('pachira_aquatica_01',(0,-.6,0),0,1.9); 
    for x,y,n,i,z in((-3.75,-1.5,'anthurium_botany_01',0,1.0),(3.75,-1.6,'potted_plant_01',3,1.2),(-3.7,-2.7,'potted_plant_01',0,1.25),(3.7,-2.7,'calathea_orbifolia_01',2,.8),(1.6,-1.3,'potted_plant_01',2,1.0),(-1.7,-1.2,'fern_02',0,.8)): plant(x,y,0,n,i,z,G.r.uniform(0,360))
    P('planter_box_01',(2.3,-2.4,0),-20,1.1,axis=0); P('planter_box_03',(-2.5,-2.5,0),24,1.0); P('wooden_ladder',(1.2,-.75,0),-10,1.7); P('garden_gnome',(1.35,-3.0,0),-10,.6); P('painted_wooden_bench',(3.0,-3.4,0),-50) if 0 else None
    pools(BIT+['compost_bag_02@.8','wooden_bucket_01','garden_sprinkler_01','garden_gnome@.7','rubber_boots:0','rubber_boots:1','wicker_basket_01',rope,'planter_pot_clay','plastic_crate_01','watering_can_metal_01','garden_hose_wall_mounted_01:0' if 0 else 'garden_gloves_01','metal_toolbox@.8'],BIT)
    P('watering_can_metal_01',(-.9,-4.35,0),30,fg=True,scale=1.2); P('planter_box_03',(1.7,-4.2,0),-10,.85,fg=True); P('compost_bags',(-2.5,-4.2,0),20,.8,fg=True); plant(3.7,-4.1,0,'potted_plant_01',3,1.0,fg=True); plant(-3.9,-3.9,0,'fern_02',2,.9,fg=True); P('wooden_bucket_02',(.5,-4.55,0),0,fg=True,scale=.7)
    for x0,y0,w_,n_,zt in((2.3,-2.4,1.1,7,.36),(-2.5,-2.5,.85,8,.66),(1.7,-4.2,.70,7,.56)): # saksı kasalarını doldur
        for _ in range(n_): 
            nm,i_=G.r.choice((('fern_02',1),('calathea_orbifolia_01',1),('nettle_plant',0),('periwinkle_plant',0),('flower_empodium',1),('shrub_sorrel_01',0))); P(nm,(x0+G.r.uniform(-.36,.36)*w_,y0+G.r.uniform(-.13,.13),zt),G.r.uniform(0,360),G.r.uniform(.30,.48),idx=i_,axis=2)
    for x in(-2.0,0,2.0): pendant(x,-1.9,2.5,pw=60,c='#d8c8a0',r=.18,col=(1,.72,.42))
    isik(75,cy=60,pk=30)
# ================================================================= KAHVEHANE
def kahvehane():
    begin('kahvehane',31,**CAM); room(8.4,4.7,3.2,T_('yellow_plaster',.5,val=.62,tint=(1,.86,.66)),T_('old_mosaic_floor',.6,val=.8),dado=T_('wood_plank_wall',.6,val=1.1,tint=(.55,.9,.85)),dadoh=1.1,beams=5)
    window('b',-2.7,1.2,1.5,1.45,panes=(3,2),curtain='#7a2f2a',light=90); door('b',3.35,glass_='#c98a3a'); picture('b',-1.35,1.55,.6,.75,2,'portre','#6a4a2a'); picture('b',2.25,1.7,.7,.5,1,'deniz'); P('wall_clock',(-.0,-.06,2.35),0,.42); P('Television_01',(3.8,-1.9,2.1),-70,.55); box(.5,.7,.05,wood(1.2),(3.9,-1.9,2.05),bv=.01)
    s=counter(.55,-.62,2.3,.65,1.05,T_('blue_painted_planks',.8,val=1.0),T_('marble_01',.8),n=7); shelf('b',.55,2.2,.75,2,pool=['tea_set_01:0','tea_set_01:4','jug_01','brass_pot_01@.7',jar,jar,bottle,mug,tcup],books=0,z0=1.35,dp=.28)
    br=mm('bakir',(.62,.24,.09),.22,metal=1); lathe([(0,0),(.16,0),(.17,.03),(.14,.06),(.17,.12),(.18,.34),(.15,.40),(.07,.44),(.06,.50),(.10,.53),(.10,.56),(0,.57)],br,40,(1.35,-.6,1.05)); occ(s,1.35,-.6,.22); fill(s,[tcup,tcup,plate,'tea_set_01:3','tea_set_01:6','brass_pot_01@.6',jar,mug,coins,'brass_goblets:0@.6'],14); point((1.3,-1.0,1.7),WARM,20,.08)
    TAV=[tcup,tcup,tcup,'chess_set:3',paper,coins,plate,'cigarette_pack','cigarette_case','vintage_lighter',mug,'postcard_set_01:1']
    def tavla(x,y,z):
        t=T_('rosewood_veneer1' if 1 else '',.9,val=1.0)
        def f():
            box(.42,.32,.035,t,(0,0,0),bv=.006); m1=mm('tk1',(.55,.36,.16),.5); m2=mm('tk2',(.18,.05,.03),.5)
            for s in(-1,1):
                for i in range(12): x0=-.19+i*.0335+(.008 if i>5 else 0); mesh('hane',[(x0-.013,s*.15,.0365),(x0+.013,s*.15,.0365),(x0,s*.045,.0365)],[(0,1,2) if s<0 else (0,2,1)],m1 if (i+(s>0))%2 else m2,smooth=False)
            for i in range(16): cyl(.0125,.009,mm('pul%d'%(i%2),(.85,.78,.62) if i%2 else (.10,.03,.02),.4),(-.19+.0335*G.r.randrange(12),G.r.choice([-1,1])*(.14-.026*(i%4)),.036),n=18,bv=.002)
        return grp(f,(x,y,z),G.r.uniform(-20,20)) and .27
    for x,y in((-2.2,-1.75),(1.7,-1.9),(-.35,-2.65)):
        box(.8,.8,.045,T_('wood_table_001',.9,val=1.6),(x,y,.71),bv=.012); [box(.06,.06,.71,wood(1.4),(x+a*.33,y+b*.33,0),bv=.006) for a in(-1,1) for b in(-1,1)]; s=surf(x-.38,x+.38,y-.38,y+.38,.755,'masa',5,.03); r_=tavla(x,y+.05,.755); occ(s,x,y+.05,.24); fill(s,TAV,9)
        for a in(35,150,270): P('painted_wooden_chair_01',(x+.74*math.cos(math.radians(a)),y+.70*math.sin(math.radians(a)),0),a+90+G.r.uniform(-15,15),.92)
    P('barrel_stove',(-3.55,-1.0,0),30,1.1); point((-3.4,-1.4,.5),(1,.4,.1),20,.06); boru([(-3.55,-1.0,1.0),(-3.55,-1.0,3.1)],.08,(.05,.05,.05)); P('coat' if 0 else 'wooden_stool_01',(3.3,-1.1,0),0)
    pools([paper,'postcard_set_01:5','cigarette_pack',cloth,'fishermans_hat',bottle,'wooden_bucket_01','cardboard_box_01','plastic_crate_01','brass_goblets:1','wooden_stool_02',stack,'tea_set_01:4'],TAV)
    P('wooden_stool_01',(-1.7,-4.25,0),0,fg=True,scale=1.2); P('painted_wooden_chair_01',(2.45,-3.9,0),150,.95,fg=True); P('plastic_crate_03',(.75,-4.45,0),12,fg=True); P('potted_plant_01',(-3.7,-3.9,0),0,1.0,idx=3,fg=True); P('wooden_bucket_02',(3.7,-3.7,0),0,.6,axis=0,fg=True)
    for x in(-2.2,0,2.2): pendant(x,-1.9,2.3,pw=62,c='#7a2a2a',r=.2)
    isik(85,(1,.74,.48))
# ================================================================= RESTORAN
def restoran():
    begin('restoran',33,**CAM); room(8.6,4.8,3.4,T_('quatrefoil_jacquard_fabric',.7,val=.42,sat=.8,tint=(.9,.55,.6)),T_('herringbone_parquet',.45,val=.7,tint=(1,.75,.6)),dado=T_('dark_paneled_wood',.6,val=2.3),dadoh=1.05)
    window('b',-3.1,.95,1.3,1.9,curtain='#7a1f2c',light=80); window('b',3.1,.95,1.3,1.9,curtain='#7a1f2c',light=60); picture('b',-1.7,1.6,.8,.6,3,'natur'); picture('b',1.75,1.6,.8,.6,2,'manzara')
    s=counter(0,-.75,2.5,.6,1.08,T_('dark_paneled_wood',.6,val=2.6),T_('marble_01',.8),n=6); fill(s,['wine_bottles_01:0','wine_bottles_01:1','wine_bottles_01:2','brass_goblets:0@.8',bottle,plate,'brass_vase_03','CashRegister_01@.7',candle],12); shelf('b',0,2.2,1.5,4,pool=[bottle,bottle,bottle,'wine_bottles_01:2','brass_goblets:0@.8',jar],books=0,z0=1.0,dp=.26)
    lin_=mm('ortu',(.78,.74,.70),.9,sheen=.3); YE=[plate,plate,'brass_goblets:0@.75','brass_goblets:0@.75','wine_bottles_01:3','fish_knife:0','fish_knife:1','brass_vase_04','food_pomegranate_01','lemon','croissant','carrot_cake','strawberry_chocolate_cake','hamburger_buns:0' if 0 else 'food_apple_01',candle,cloth,paper]
    for x,y in((-2.45,-1.9),(2.4,-1.9),(-.15,-2.7)):
        lathe([(0,.75),(.55,.75),(.565,.745),(.58,.70),(.60,.45),(.64,.18)],lin_,64,(x,y,0)); cyl(.05,.75,wood(1),(x,y,0)); s=surf(x-.4,x+.4,y-.4,y+.4,.757,'masa',6,.0); P('brass_candleholders',(x,y,.757),30,idx=1,scale=.9); occ(s,x,y,.07); point((x,y-.05,1.25),WARM,9,.03); fill(s,YE,12)
        for a in(20,160,275): P('dining_chair_02',(x+.86*math.cos(math.radians(a)),y+.82*math.sin(math.radians(a)),0),a+90+G.r.uniform(-20,20))
    P('CoffeeCart_01',(3.55,-3.0,0),-70,1.15) if 0 else P('CoffeeCart_01',(1.15,-1.55,0),15,.95); P('vintage_cabinet_01',(-3.95,-1.7,0),90,1.7); P('chinese_screen_panels',(3.75,-1.3,0),-50,1.7)
    pools([cloth,lambda x,y,z:cloth(x,y,z,'#e0dcd2',.35),plate,bottle,'brass_goblets:0','fish_knife:0','wine_bottles_01:0','brass_vase_03',paper,'croissant','brass_pan_01','wooden_crate_01@.4','jug_01','food_apple_01','lemon','brass_candleholders:1'],YE)
    P('wine_barrel_01',(-3.4,-3.9,0),0,.8,fg=True); P('dining_chair_02',(1.8,-4.15,0),200,fg=True); P('wooden_crate_01',(-1.7,-4.35,0),15,.55,axis=0,fg=True); plant(3.7,-4.1,0,'potted_plant_01',0,1.15,fg=True); P('wicker_basket_01',(.2,-4.55,0),0,fg=True,scale=1.3)
    P('Chandelier_02',(0,-2.0,2.45),0); point((0,-2.0,2.75),WARM,85,.25); isik(85,(1,.72,.50),30,36)
# ================================================================= PASTANE
def pastane():
    begin('pastane',35,**CAM); room(8.2,4.6,3.1,T_('painted_plaster_wall',.5,val=1.0,tint=(.95,.55,.62)),T_('checkered_pavement_tiles',.6,val=1.4,tint=(1,.9,.9)),dado=T_('long_white_tiles',.7,val=1.0,tint=(.7,.95,.92)),dadoh=1.2,trim=T_('white_planks_clean',.8,val=1.0,tint=(1,.92,.86)))
    TT=['carrot_cake','strawberry_chocolate_cake','croissant','croissant','hamburger_buns:0','hamburger_buns:1','bananas:0','lemon','food_lychee_01','food_apple_01','food_kiwi_01',plate,'wooden_bowl_01','CheeseBox_01','wooden_cutting_board@.8',jar,jar]
    def kek(x,y,z,s=.13,c='#e8a0b0'):
        m=mm('krema'+c,lin(c),.5,coat=.2); cyl(s,s*.75,m,(x,y,z+.015),n=40,bv=.02); plate(x,y,z,s*1.35,'#f2ece0'); 
        for i in range(8): a=i*.785; sph(s*.16,mm('krem2',(.9,.84,.76),.5),(x+s*.78*math.cos(a),y+s*.78*math.sin(a),z+s*.80),(1,1,.8),14); 
        for i in range(4): a=i*1.57; sph(s*.12,mm('visne',(.45,.01,.03),.12,coat=1),(x+s*.35*math.cos(a),y+s*.35*math.sin(a),z+s*.86),n=14)
        return s*1.4
    K=[lambda x,y,z:kek(x,y,z,.13,'#e8a0b0'),lambda x,y,z:kek(x,y,z,.12,'#6a3a22'),lambda x,y,z:kek(x,y,z,.11,'#f0dca8'),lambda x,y,z:kek(x,y,z,.10,'#9fd0c0')]; TT+=K
    s=counter(1.2,-1.25,3.8,.7,1.0,T_('white_planks_clean',.8,val=.9,tint=(.65,.95,.92)),T_('marble_01',.8),n=9); P('CashRegister_01',(2.7,-1.2,1.0),0,.42); occ(s,2.7,-1.2,.3); fill(s,TT,18)
    for x in(-.1,2.35): shelf('b',x,2.2,1.35,3,pool=TT+[jar,jar,'brass_vase_04'],books=0,z0=1.25,dp=.32,mt=T_('white_planks_clean',.8,val=.9,tint=(1,.88,.84)))
    s=counter(-2.95,-.5,2.0,.7,.92,T_('white_planks_clean',.8,val=.9,tint=(1,.75,.78)),T_('kitchen_wood',.8,val=1.3),n=6); fill(s,MUT+TT,14); window('b',-3.0,1.3,1.3,1.3,panes=(3,2),curtain='#e8a0a8',light=100); chalk(.8,.95,7,(1.1,-.02,1.35) if 0 else (4.05,-1.7,1.3),'pasta',rot=-90)
    for x,y in((-2.3,-2.2),(.1,-2.75),(2.6,-2.6)):
        lathe([(0,0),(.24,0),(.22,.03),(.035,.06),(.035,.70),(.38,.72),(.39,.74),(0,.745)],T_('marble_01',.9),40,(x,y,0)); s=surf(x-.3,x+.3,y-.3,y+.3,.747,'masa',4,.0); fill(s,[tcup,plate,'carrot_cake','strawberry_chocolate_cake','brass_vase_04',paper,K[0],mug,'croissant'],6)
        for a in(30,190): P('painted_wooden_chair_02',(x+.68*math.cos(math.radians(a)),y+.62*math.sin(math.radians(a)),0),a+90,.9)
    pools(['wicker_basket_01','cardboard_box_01','wooden_crate_01@.45','plastic_crate_01',cloth,paper,'croissant',plate,'food_apple_01','lemon','wooden_spoon','wooden_bowl_01','pot_enamel_01','jug_01','fish_knife:0',lambda x,y,z:cloth(x,y,z,'#e8a0b0',.35)],TT+[tcup])
    crate(-2.1,-4.2,0,.5,14,fg=True); P('wicker_basket_01',(1.4,-4.4,0),0,fg=True,scale=1.5); P('painted_wooden_stool',(3.5,-3.9,0),0,fg=True); plant(-3.7,-3.9,0,'potted_plant_01',3,.95,fg=True); P('cardboard_box_01',(-.3,-4.6,0),-10,fg=True,scale=.8); P('compost_bag_02',(-20,0,0)) if 0 else None
    for x in(-2.4,0,2.4): pendant(x,-1.8,2.25,pw=70,c='#e8b0a8',r=.2)
    isik(85,(1,.82,.66),36,40)
