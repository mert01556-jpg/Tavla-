from sc1 import *
KASA=['cardboard_box_01','plastic_crate_01','plastic_crate_03','wooden_bucket_01']
ANT=BIB+['vintage_oil_lamp@.8','vintage_telephone_wall_clock@.7','seadogs_compass@1.6','vintage_binocular','Camera_01:0@1.2','vintage_radio_transceiver:0@.8','brass_goblets:1','brass_pot_01@.6','ornate_medieval_dagger','carved_wooden_elephant@2','marble_bust_01@.6','horse_head@.6','pocket_watch@1.5','ukulele' if 0 else 'Ukulele_01@.8','vintage_microscope','sungka_board','cassette_player','treasure_chest@.35','wooden_lantern_01@.6','bronze_shark_statue@.4']
# ================================================================= YATAK ODASI
def yatak_odasi():
    begin('yatak_odasi',9,cam=(0,-7.4,2.5),look=(0,-1.7,.9),fov=62); room(7.8,4.6,3.1,T_('quatrefoil_jacquard_fabric',.9,val=.40,sat=.55,hue=.42,tint=(.8,.75,1)),T_('wood_floor_worn',.5,val=.72),dado=T_('white_planks_clean',.8,val=.55,tint=(.85,.80,1)),dadoh=.9)
    P('GothicBed_01',(-.35,-1.15,0),0,scale=1.12); cloth(.0,-1.6,.72,'#c9b8d0',.8); P('throw_pillows_01',(-.7,-.55,.68),10,idx=1); s=surf(-1.0,.4,-1.9,-.8,.70,'masa',4,.12); fill(s,[opb,paper,cloth,'throw_pillows_01:0@.7'],4)
    for x in(-1.65,1.05): P('ClassicNightstand_01',(x,-.35,0),0); s=surf(x-.27,x+.27,-.54,-.14,.70,'masa',2,.02); occ(s,x,-.28,.10); shade(x,-.26,.70,.45,'#f0b0a0',pw=24); fill(s,[mug,stack,'alarm_clock_01',jar,'round_spectacles'],3)
    window('b',2.35,.95,1.35,1.75,curtain='#6a2f5a',panes=(2,4),light=110); window('l',-2.0,.95,1.2,1.75,curtain='#6a2f5a',light=50); picture('b',-.35,2.05,1.0,.6,2,'manzara'); picture('b',-2.6,1.6,.55,.7,0,'portre'); door('r',-3.0)
    P('GothicCommode_01',(-2.9,-.36,0),0); s=surf(-3.45,-2.35,-.62,-.12,1.21,'raf',5,.04); fill(s,BIB+[candle,jar],8,60); P('chinese_screen_panels',(3.35,-.8,0),-25,1.7)
    # tuvalet masası
    P('ClassicConsole_01',(3.45,-2.15,0),-90,scale=.8); s=surf(3.25,3.68,-2.7,-1.6,.76,'masa',4,.02); P('ornate_mirror_01',(3.72,-2.15,1.0),-90); fill(s,[jar,bottle,'brass_vase_04','standing_picture_frame_02',coins,'brass_goblets:0@.7',jar],8); point((3.3,-2.15,1.5),WARM,12)
    P('chinese_stool',(2.7,-2.2,0),0); P('Rockingchair_01',(-2.75,-2.1,0),62); P('painted_wooden_stool',(1.9,-1.2,0),0)
    rug(-.2,-2.75,4.2,2.0,'#4a2f5a','#a05a6a','#e0c08a'); 
    s=surf(-3.4,3.3,-4.7,-.7,.012,'zemin',24); [occ(s,a,b,c) for a,b,c in((-.35,-1.15,1.15),(-1.65,-.35,.35),(1.05,-.35,.35),(-2.9,-.4,.6),(3.45,-2.15,.65),(2.7,-2.2,.35),(-2.75,-2.1,.55),(3.3,-.8,.5),(1.9,-1.2,.25))]
    fill(s,[cloth,cloth,lambda x,y,z:cloth(x,y,z,'#3f6a8a',.4),lambda x,y,z:cloth(x,y,z,'#d8c8a0',.35),paper,paper,opb,stack,'rubber_boots:0','rubber_boots:1','wicker_basket_01','throw_pillows_01:0@.8',boxy,coins,'baseball_01',pencil],28)
    P('vintage_suitcase',(-2.3,-4.0,0),22,fg=True,scale=1.1); P('treasure_chest',(1.9,-4.15,0),-10,fg=True,scale=.9); P('Ottoman_01',(-.2,-4.5,0),8,fg=True,scale=.85); plant(3.6,-4.0,0,'potted_plant_01',3,1.0,fg=True); plant(-3.7,-3.5,0,'potted_plant_02',2,.7,fg=True); P('wicker_basket_02',(.95,-4.45,0),0,idx=0,scale=1.6,fg=True)
    P('Chandelier_03',(0,-2.4,2.1),0); point((0,-2.4,2.4),WARM,60,.25); area((0,-5.8,3.0),(0,-1,.4),(1,.78,.62),80,2.8); area((-3.7,-4.5,2.4),(0,-1.5,.6),CYN,34,1.4); area((3.7,-4.5,2.4),(0,-1.5,.6),PNK,34,1.4)
    steps([(1.2,-4.4),(1.4,-3.2),(1.5,-2.2),(2.2,-1.2)]); trace('el',2.3,0,.98,-10,.26,'b',seed=2); trace('sicrama',-1.2,-3.4,s=.85,col=(.3,.7,1),seed=8); trace('surukle',.1,-3.5,rot=80,s=1.0,col=(.3,.7,1)); trace('yazi',-1.7,0,1.35,0,.7,'b',col=(1,.4,.9),seed=5); trace('el',-2.8,0,1.0,20,.24,'b',seed=4)
# ================================================================= OTEL LOBİSİ
def otel_lobi():
    begin('otel_lobi',11,cam=(0,-7.8,2.5),look=(0,-1.7,1.0),fov=64); room(9.0,5.0,3.6,T_('velour_velvet',.6,val=.32,sat=.75,hue=.50),T_('floor_tiles_06',.4,val=1.15,tint=(1,.9,.82)),dado=T_('dark_paneled_wood',.55,val=2.6),dadoh=1.15,trim=wood(1.4))
    s=counter(.2,-1.15,3.6,.7,1.12,T_('wooden_panels',.6,val=1.5),T_('marble_01',.8,val=1.1),n=8); occ(s,-1.2,-1.1,.2); shade(-1.25,-1.1,1.12,.45,'#5fae8a',pw=26); lathe([(0,0),(.055,0),(.05,.02),(.035,.045),(0,.055)],mm('pirinc',(.75,.48,.18),.25,metal=1),28,(.55,-1.35,1.12)); P('CashRegister_01',(1.45,-1.05,1.12),0,.42); occ(s,1.45,-1.05,.3); fill(s,[opb,paper,paper,pencil,'binder_notebook',mug,'vintage_stapler',stack,'brass_vase_01@.6'],12)
    # anahtar rafı
    m=wood(1.5); box(2.6,.12,1.35,m,(.2,-.10,1.35),bv=.02); br=mm('pirinc',(.75,.48,.18),.25,metal=1)
    for i in range(8):
        for j in range(4):
            x,z=-.95+i*.33,1.42+j*.31; box(.27,.10,.25,mm('gozic',(.05,.02,.02),.9),(x,-.125,z),bv=.004); 
            if G.r.random()<.7: cyl(.028,.012,br,(x,-.19,z+.13),(90,0,0),n=14,bv=0); box(.022,.012,.10,br,(x,-.185,z+.015),bv=.003); G.manual.append((x+.33*.0,-.20,z+.02,'raf')) if G.r.random()<.12 else None
            else: box(.10,.05,.14,mm('zrf',(.75,.68,.55),.8),(x,-.18,z+.01),(0,8,0),bv=0)
    P('wall_clock',(.2,-.12,2.85),0,.45); picture('b',-2.5,1.6,1.1,.75,1,'manzara'); picture('b',2.75,1.6,1.1,.75,2,'deniz'); door('l',-1.6); window('b',-3.85,1.0,.95,2.0,curtain='#7a2430',light=80); window('b',3.95,1.0,.95,2.0,curtain='#7a2430',light=60)
    P('sofa_03',(-3.15,-2.1,0),62,scale=.85); P('ArmChair_01',(3.05,-1.6,0),-48); P('chinese_sofa',(3.5,-3.0,0),-80,scale=.8); P('chinese_tea_table',(-1.9,-2.75,0),0); s=surf(-2.25,-1.55,-3.1,-2.4,.50,'masa',4,.06); fill(s,[opb,mug,paper,'brass_goblets:0',coins,'cigarette_case'],6)
    P('round_wooden_table_02',(2.1,-2.5,0),0); s=surf(1.8,2.4,-2.8,-2.2,.75,'masa',3); fill(s,['brass_vase_03',stack,mug,paper,candle],5)
    rug(-.1,-3.0,4.4,2.3,'#7a1f2c','#1f2f4a'); 
    e=P('modular_street_seating',(-20,0,0),0) if 0 else None
    # bagaj arabası
    g=mm('pirinc',(.75,.48,.18),.25,metal=1); 
    def cart():
        box(1.0,.55,.06,mm('kirmizi',(.35,.02,.04),.85,sheen=.4),(0,0,.22),bv=.02)
        for a in(-1,1): tube([(a*.47,-.24,.25),(a*.47,-.24,1.35),(a*.40,-.12,1.62),(a*.40,.12,1.62),(a*.47,.24,1.35),(a*.47,.24,.25)],.018,g); [cyl(.08,.04,mm('teker',(.02,.02,.02),.6),(a*.4,b*.2+.02,.10),(90,0,0),n=20) for b in(-1,1)]
        tube([(-.40,0,1.62),(.40,0,1.62)],.018,g,smooth=False)
    grp(cart,(-.55,-2.35,0),14); P('vintage_suitcase',(-.62,-2.38,.28),14,scale=.95,idx=3); P('vintage_suitcase',(-.6,-2.2,.28),20,scale=.8); P('treasure_chest',(-.5,-2.4,.84),14,scale=.4)
    s=surf(-4.0,3.9,-5.1,-1.7,.012,'zemin',24); [occ(s,a,b,c) for a,b,c in((-3.15,-2.1,1.05),(3.05,-1.6,.6),(3.5,-3.0,1.0),(-1.9,-2.75,.5),(2.1,-2.5,.45),(-.55,-2.35,.6))]
    fill(s,[paper,paper,opb,stack,'vintage_suitcase:0@.7',cloth,coins,boxy,'wicker_basket_01','throw_pillows_01:0@.8',pencil,'cigarette_pack','brass_vase_04','postcard_set_01:3',lambda x,y,z:cloth(x,y,z,'#c9a24a',.3)],26)
    P('vintage_suitcase',(1.35,-4.3,0),-22,fg=True,scale=1.15); P('Ottoman_01',(-1.4,-4.6,0),10,fg=True,scale=.9); P('potted_plant_01',(-3.9,-4.0,0),0,1.2,idx=0,fg=True); P('potted_plant_02',(3.9,-4.5,0),0,.8,idx=1,fg=True); P('chinese_stool',(.1,-4.75,0),0,fg=True,scale=.8); P('potted_plant_01',(-4.0,-.7,0),0,1.3,idx=3); P('calathea_orbifolia_01',(4.0,-.8,0),0,.8,idx=0)
    P('Chandelier_02',(0,-2.7,2.55),0); point((0,-2.7,2.5),WARM,90,.3); area((0,-6.2,3.3),(0,-1,.5),(1,.78,.55),110,3); area((-4.2,-4.8,2.6),(0,-1.5,.6),CYN,40,1.4); area((4.2,-4.8,2.6),(0,-1.5,.6),PNK,36,1.4)
# ================================================================= OTEL ODASI
def otel_oda():
    begin('otel_oda',13,cam=(0,-7.4,2.5),look=(0,-1.7,.9),fov=62); room(7.6,4.6,3.0,T_('plastered_wall_03',.5,val=.62,tint=(.62,.86,.95)),T_('dirty_carpet',.9,val=2.6,tint=(.85,.45,.5)),dado=T_('walnut_veneer',.7,val=.7),dadoh=.8)
    P('old_bed_frame',(1.7,-1.15,0),0,scale=1.12); box(1.0,1.95,.26,mm('yatak',(.62,.58,.52),.9),(1.7,-1.2,.42),bv=.08); cloth(1.75,-1.65,.68,'#2f5a7a',1.0); P('throw_pillows_01',(1.7,-.42,.62),0,idx=1,scale=.9); s=surf(1.25,2.15,-2.0,-.8,.72,'masa',4); fill(s,[paper,cloth,opb],3)
    P('painted_wooden_nightstand',(.75,-.38,0),0,scale=1.05); s=surf(.52,.98,-.6,-.15,.65,'masa',2,.02); occ(s,.75,-.28,.1); shade(.78,-.25,.65,.45,pw=26); fill(s,[mug,bottle,'cigarette_pack'],2); P('ClassicNightstand_01',(2.85,-.38,0),0); s=surf(2.6,3.1,-.55,-.2,.70,'masa',2,.02); P('vintage_telephone_wall_clock',(2.85,-.12,1.25),0) ; fill(s,[stack,'alarm_clock_01',jar],3)
    window('b',-1.35,.9,1.6,1.8,curtain='#8a5a2a',blind=True,light=120); picture('b',1.7,1.65,.95,.6,2,'deniz'); P('fancy_picture_frame_01',(2.95,-.04,1.95),0,.42); door('l',-2.7); P('hanging_picture_frame_01',(-2.75,-.03,1.35),0)
    P('SchoolDesk_01',(-20,0,0),0) if 0 else None; s=table(-1.4,-.55,1.7,.65,.76,T_('walnut_veneer',.8,val=.9),n=5); occ(s,-2.0,-.45,.15); lamp(-2.0,-.42,.76,rot=150,size=.5,pw=20); P('Television_01',(-.9,-.4,.76),-12,.38); occ(s,-.9,-.4,.3); fill(s,OFIS,10); P('dining_chair_02',(-1.5,-1.25,0),165)
    P('painted_wooden_cabinet',(3.35,-2.3,0),-90); s=surf(3.12,3.6,-2.8,-1.8,1.18,'raf',4,.02); fill(s,['vintage_suitcase:0@.6',boxy,'brass_vase_04',bottle,'cardboard_box_01@.7'],5); P('ArmChair_01',(-2.85,-1.7,0),55); P('CoffeeTable_01',(-.7,-2.75,0),4,scale=.85); s=surf(-1.25,-.15,-3.05,-2.45,.45,'masa',6,.04); fill(s,[bottle,'brass_goblets:0@.7',paper,paper,coins,'cigarette_case','portable_cassette_player:0',mug,'chess_set:3'],10)
    P('vintage_suitcase',(1.0,-2.95,0),12,scale=1.1); box(.70,.52,.16,mm('acikb',(.16,.07,.03),.7),(1.05,-3.0,.02),(0,0,12),bv=.02); s=surf(.75,1.35,-3.2,-2.8,.18,'masa',2,.02); fill(s,[lambda x,y,z:cloth(x,y,z,'#d8c8a0',.35),cloth],3)
    s=surf(-3.4,3.3,-4.7,-.9,.012,'zemin',24); [occ(s,a,b,c) for a,b,c in((1.7,-1.2,1.0),(-1.4,-.5,.8),(-1.5,-1.3,.3),(3.35,-2.3,.55),(-2.85,-1.7,.55),(-.7,-2.75,.65),(1.0,-3.0,.45))]
    fill(s,[cloth,lambda x,y,z:cloth(x,y,z,'#e0dccf',.4),paper,paper,paper,coins,bottle,'rubber_boots:0','baseball_01',opb,'cigarette_pack','plastic_bottle_gallon@.8',boxy,'postcard_set_01:5','gamepad@.5',pencil],28)
    P('metal_trash_can',(2.45,-3.8,0),10,.55,fg=True); P('vintage_suitcase',(-2.4,-4.1,0),-18,fg=True,scale=1.15); P('Ottoman_01',(.1,-4.5,0),0,fg=True,scale=.8); P('cardboard_box_01',(1.35,-4.35,0),25,fg=True); plant(-3.55,-3.7,0,'potted_plant_01',3,1.1,fg=True); P('CoffeeCart_01',(-20,0,0),0) if 0 else None; plant(3.5,-4.2,0,'calathea_orbifolia_01',1,.8,fg=True)
    area((-1.35,-.35,2.2),(-1.0,-3,0),(1,.25,.5),60,1.0); pendant(-.2,-2.5,2.2,pw=90,c='#6a4a2a',r=.24); area((0,-5.8,2.9),(0,-1,.4),(1,.78,.62),70,2.8); area((3.7,-4.5,2.4),(0,-1.5,.6),PNK,30,1.4); area((-3.7,-4.5,2.4),(0,-1.5,.6),CYN,30,1.4)
    steps([(-1.9,-4.4),(-1.9,-3.4),(-2.2,-2.6),(-.6,-1.6)]); trace('el',-.35,0,1.3,-12,.26,'b',seed=2); trace('sicrama',2.2,-2.7,s=.85,col=(.3,.7,1),seed=9); trace('surukle',.4,-2.2,rot=70,s=1.0,col=(.3,.7,1)); trace('yazi',.55,0,1.5,0,.6,'b',col=(1,.4,.9),seed=6); trace('parmak',-.6,-2.8,.47,s=.2)
# ================================================================= TREN VAGONU
def tren():
    begin('tren',15,cam=(0,-6.6,2.0),look=(0,-1.4,1.0),fov=64); w=T_('lacquered_cherry_wood',.6,val=3.0); br=mm('pirinc',(.75,.48,.18),.25,metal=1); room(8.6,3.4,2.65,w,T_('dirty_carpet',.8,val=2.0,tint=(.35,.6,.9)),dado=T_('wooden_panels',.7,val=1.6),dadoh=.85,trim=T_('wood_table_001',.8,val=1.8),ceil=mm('tv',lin('#c9b48a'),.7))
    for x in(-3.1,-1.03,1.03,3.1): window('b',x,1.02,1.25,1.05,curtain='#1f4a5a',panes=(1,1),city=False,moon=x<0 and x>-2,light=55,frame=T_('wood_table_001',.8,val=2.0),sky=sky_mat((.03,.06,.22),(.10,.22,.45),1.3))
    for x in(-2.07,0,2.07): box(.10,.08,1.5,br,(x,-.06,.95),bv=.01); lathe([(.05,0),(.07,.09),(.05,.14)],glow('aplik%d'%x,(1,.62,.28),7),24,(x,-.17,1.78)); point((x,-.32,1.85),WARM,16,.05)
    # bagaj filesi
    for z in(2.22,): 
        for y in(-.12,-.26,-.40): tube([(-4.2,y,z),(4.2,y,z)],.012,br,smooth=False)
        for i in range(17): tube([(-4.2+i*.525,-.05,z+.02),(-4.2+i*.525,-.42,z)],.008,br,smooth=False)
        s=surf(-4.1,4.1,-.38,-.10,z+.015,'raf',8,.02); fill(s,['vintage_suitcase:0@.6','vintage_suitcase:0@.7',boxy,'fishermans_hat','cardboard_box_01@.6','wicker_basket_01@.8',lambda x,y,z:cloth(x,y,z,'#8a5a2a',.3)],13,40,1.0)
    # koltuklar karşılıklı + masalar
    ve=mm('kadife',(.30,.02,.05),.85,sheen=.7); ve2=mm('kadife2',(.03,.16,.20),.85,sheen=.7)
    def seat(x,rot,mt):
        def f():
            box(1.15,.55,.22,mt,(0,0,.26),bv=.07); box(1.15,.18,.85,mt,(0,.26,.40),bv=.07); box(1.25,.7,.24,T_('wood_table_001',.8,val=1.6),(0,.02,.02),bv=.02)
            for i in range(4):
                for j in range(2): sph(.016,br,(-.42+.28*i,.165,.62+.3*j))
            for a in(-1,1): box(.09,.62,.42,T_('wood_table_001',.8,val=1.8),(a*.6,0,.26),bv=.03)
        return grp(f,(x,-.95,0),rot)
    for x,r,m in((-3.55,90,ve),(-1.75,-90,ve),(-.55,90,ve2),(1.25,-90,ve2),(2.45,90,ve),(4.0,-90,ve)): seat(x,r,m)
    for x in(-2.65,.35,3.2):
        s=table(x,-.95,.8,.95,.76,T_('wood_table_001',.9,val=2.2),n=5,leg=.06); fill(s,[tcup,plate,paper,bottle,opb,mug,candle,'brass_goblets:0@.8',coins,stack,'cigarette_case','brass_vase_03'],9)
    P('vintage_suitcase',(1.75,-1.9,0),-20,scale=.95); P('treasure_chest',(-1.15,-2.0,0),10,scale=.7); P('folding_wooden_stool',(-3.2,-2.35,0),20); P('Ukulele_01',(2.9,-1.95,0),30,tilt=(-70,0),size=.7)
    s=surf(-3.9,3.9,-4.5,-1.7,.012,'zemin',26); [occ(s,a,b,c) for a,b,c in((1.75,-1.9,.42),(-1.15,-2.0,.42),(-3.2,-2.35,.35),(2.9,-1.95,.2))]
    fill(s,[paper,paper,opb,stack,cloth,coins,bottle,boxy,'fishermans_hat','rubber_boots:0','cigarette_pack','food_apple_01','postcard_set_01:4','standing_picture_frame_02','vintage_binocular',pencil,'baseball_01','brass_goblets:1',lambda x,y,z:cloth(x,y,z,'#2f6a5a',.35)],34)
    P('vintage_suitcase',(-2.3,-3.55,0),16,fg=True,scale=1.2); P('CoffeeCart_01',(-20,0,0)) if 0 else None; P('wicker_basket_01',(.9,-3.9,0),0,fg=True,scale=1.6); P('vintage_suitcase',(2.7,-3.6,0),-25,fg=True,scale=1.2,idx=0); P('metal_trash_can',(-.6,-4.0,0),0,.5,fg=True); P('wooden_crate_01',(3.7,-3.4,0),70,fg=True)
    for x in(-2.7,.35,3.2): P('lantern_chandelier_01',(x,-1.3,2.05),0,.55); point((x,-1.3,2.15),WARM,34,.12)
    area((0,-5.2,2.5),(0,-.8,.5),(1,.76,.52),80,3,1.2); area((-4,-3.6,2.1),(0,-1.2,.6),CYN,30,1.2); area((4,-3.6,2.1),(0,-1.2,.6),PNK,30,1.2)
    steps([(-3.4,-3.4),(-1.6,-2.8),(.2,-2.6),(2.2,-2.7)]); trace('el',2.05,0,1.15,0,.24,'b',seed=2); trace('sicrama',.4,-2.3,s=.8,col=(.3,.7,1),seed=3); trace('parmak',.3,-1.1,.78,s=.2); trace('ok',-.0,0,1.05,0,.4,'b',col=(1,.4,.9)); trace('el',-2.6,-1.0,.78,30,.22,seed=6)
