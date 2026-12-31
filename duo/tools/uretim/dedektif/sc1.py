from sahne import *
BIB=['brass_vase_01@.6','brass_vase_03','brass_vase_04','ceramic_vase_01','ceramic_vase_02','ceramic_vase_03','ceramic_vase_04','antique_ceramic_vase_01','horse_statue_01','carved_wooden_elephant@1.6','concrete_cat_statue','brass_candleholders:0','brass_goblets:0','mantel_clock_01','alarm_clock_01','standing_picture_frame_02',frame_s,'wooden_candlestick','brass_diya_lantern','lion_head@.6','carved_wooden_plate']
OFIS=[paper,paper,paper,pencil,pencil,stack,opb,mug,'magnifying_glass_01','vintage_stapler','binder_notebook','clipboard','cigarette_case','cigarette_pack','vintage_lighter','measuring_tape_01','stationery_supplies',coins]
MUT=[jar,jar,bottle,plate,mug,'food_apple_01','lemon','yellow_onion','food_avocado_01','food_pomegranate_01','wooden_bowl_01','wooden_bowl_02','wooden_spoon','wooden_cutting_board','brass_pan_01','pot_enamel_01','croissant','jug_01','brass_pot_01','metal_jug','fish_knife','bananas:0','food_kiwi_01','food_lime_01']
ALET=['adjustable_wrench','cross_pein_hammer','crowbar_01','flathead_screwdriver','screwdriver','pliers','pipe_wrench','tongue_groove_pliers','measuring_tape_01','hatchet','rusted_hacksaw','handsaw_wood','small_oil_can_01','lubricant_spray','spray_paint_bottles','can_rusted','oil_tin','ratchet_wrench','combination_wrench','brass_blowtorch','vintage_hand_drill','Drill_01','leather_cleaner_can','wooden_hammer_01','bench_vice_01:4','hand_plane_no4','propane_torch','medical_tape','cleaner_tin_01',boxy,jar]
YER=['old_tyre',paper,paper,cloth,stack,'cardboard_box_01','wooden_bucket_01','trashbag','dirty_football',bottle,'rubber_duck_toy']
def side(x,y,h=.62,w=.5,d=.45,**k): return table(x,y,w,d,h,**k)
# ================================================================= KÖŞK SALONU
def kosk_salon():
    begin('kosk_salon',3,cam=(0,-7.5,2.5),look=(0,-1.7,.92),fov=64); wp=T_('floral_jacquard',.55,val=1.9,sat=1.2,tint=(.62,.95,.90)); room(8.2,4.8,3.3,wp,T_('herringbone_parquet',.45,val=.8,tint=(1,.8,.62)),dado=T_('dark_paneled_wood',.6,val=2.4),beams=0)
    # şömine
    mb=T_('marble_01',.6,val=1.0,tint=(1,.92,.85)); box(1.7,.38,.12,mb,(0,-.2,1.12),bv=.02); box(1.95,.46,.06,mb,(0,-.23,1.24),bv=.015); [box(.3,.34,1.12,mb,(s*.68,-.17,0),bv=.02) for s in(-1,1)]; box(1.1,.02,1.12,T_('painted_worn_brick',.5,val=.18),(0,-.10,0),bv=0); box(.96,.03,.05,mm('demir',(.02,.02,.022),.5,metal=.6),(0,-.36,.10),bv=.004); [box(.018,.018,.24,mm('demir',(.02,.02,.022),.5,metal=.6),(-.42+.105*i,-.36,.02),bv=.003) for i in range(9)]; box(1.9,.55,.05,mb,(0,-.35,0),bv=.01)
    for i in range(5): cyl(.045,.6,mm('odun',(.10,.05,.025),.9),(-.3+.1*i,-.22,.08+.05*(i%2)),(0,90,20*(i%3)-20),n=10)
    for i in range(9): sph(.03+.03*G.r.random(),glow('kor',(1,.26,.04),9),(G.r.uniform(-.32,.32),-.24,.13+.1*G.r.random()),(1,.7,1.8),10)
    point((0,-.35,.35),(1,.36,.08),60,.12)
    s=surf(-.92,.92,-.44,-.05,1.30,'raf',5); P('mantel_clock_01',(0,-.22,1.30)); occ(s,0,-.22,.2); fill(s,['brass_candleholders:0','brass_vase_03','horse_statue_01','ceramic_vase_04','standing_picture_frame_02'],7,60)
    picture('b',0,1.95,1.25,.85,1,'manzara'); P('fancy_picture_frame_02',(-1.55,-.05,1.75),0,.75); picture('b',1.5,1.75,.6,.78,3,'portre'); picture('b',-2.35,1.35,.55,.4,2,'deniz')
    window('b',-3.2,1.0,1.1,1.75); window('l',-2.2,1.0,1.2,1.75,light=60); door('r',-2.6)
    P('vintage_grandfather_clock_01',(2.35,-.28,0)); shelf('b',3.3,1.35,2.5,6,pool=BIB+[bottle,jar],books=.6)
    rug(0,-2.4,4.6,2.6,'#6a1f2c','#1f3352'); 
    P('Sofa_01',(-2.25,-1.75,0),62,scale=1.1); P('throw_pillows_01',(-2.35,-1.8,.45),50,idx=0,scale=.8); P('ArmChair_01',(2.0,-1.45,0),-38); P('GreenChair_01',(1.0,-.95,0),-14)
    P('gothic_coffee_table',(-.15,-2.15,0),0,scale=.9); s=surf(-.75,.45,-2.7,-1.6,.52,'masa',6,.1); P('tea_set_01',(-.4,-2.0,.52),20); occ(s,-.4,-2.0,.25); fill(s,[opb,paper,'brass_goblets:0','cigarette_case','magnifying_glass_01',mug,coins,'chess_set:3'],9)
    P('ClassicConsole_01',(-1.75,-.36,0),0); s=surf(-2.45,-1.05,-.6,-.1,.95,'masa',5); fill(s,BIB[1:]+[bottle,stack],10,60); 
    P('ClassicNightstand_01',(3.55,-1.6,0),-90); s=surf(3.3,3.75,-1.85,-1.35,.70,'masa',3); occ(s,3.6,-1.6,.12); shade(3.6,-1.6,.70,.5,pw=26); fill(s,[stack,mug,paper],3)
    P('chess_set',(2.95,-2.55,.55),20); P('small_wooden_table_01',(2.95,-2.55,0),10); 
    s=surf(2.5,3.4,-2.8,-2.3,.53,'masa',2); 
    plant(-3.65,-.55,0,'potted_plant_01',0); plant(1.95,-.4,0,'potted_plant_04',2,.35); shade(-3.55,-2.9,0,.55,floor=True,pw=40)
    s=surf(-3.6,3.6,-4.7,-.7,.012,'zemin',22); [occ(s,a,b,c) for a,b,c in((-2.25,-1.75,.75),(2,-1.45,.55),(1,-.95,.45),(-.15,-2.15,.75),(-1.75,-.4,.6),(2.95,-2.55,.5),(3.5,-1.6,.35),(-3.6,-.55,.35),(2.35,-.3,.4),(3.3,-.3,.6),(-3.55,-2.9,.2))]
    fill(s,[paper,paper,stack,opb,cloth,'wicker_basket_01','throw_pillows_01:1','brass_goblets:1',bottle,coins,'rubber_duck_toy@.6',boxy,'ukulele' if 0 else 'Ukulele_01',pencil,'violin' if 0 else 'baseball_01'],24)
    # ön plan
    e=P('Ottoman_01',(-2.35,-4.05,0),25,fg=True); e2=P('vintage_suitcase',(2.55,-4.0,0),-18,idx=0,fg=True); P('vintage_suitcase',(2.55,-4.05,0),-18,fg=True); P('WoodenTable_02',(.95,-4.35,0),0,fg=True); s=surf(.82,1.08,-4.48,-4.22,.42,'masa',1); P('wicker_basket_01',(-1.0,-4.35,0),10,fg=True,scale=1.2); plant(3.75,-4.1,0,'calathea_orbifolia_01',0,.75,fg=True); plant(-3.75,-4.2,0,'fern_02',1,.6,fg=True)
    P('Chandelier_01',(0,-2.3,2.35),0); point((0,-2.3,2.55),WARM,70,.25); area((0,-5.6,3.0),(0,-1,.4),(1,.78,.56),75,2.6); area((3.9,-4.2,2.4),(0,-1.5,.6),PNK,28,1.4)
    steps([(-.4,-4.5),(.6,-3.4),(1.4,-2.6),(1.7,-.6)]); trace('el',1.25,0,1.25,-15,.28,'r',seed=1); trace('sicrama',-.9,-3.35,s=.75,col=(.3,.7,1),seed=2); trace('surukle',.2,-3.55,rot=30,s=.9,col=(.3,.7,1)); trace('el',-1.0,0,1.05,10,.24,'b'); trace('yazi',2.0,0,1.18,0,.6,'b',col=(1,.4,.9))
    G.kw=dict(exp=1.0)
# ================================================================= KÜTÜPHANE
def kutuphane():
    begin('kutuphane',5,cam=(0,-7.5,2.5),look=(0,-1.7,1.0),fov=64); room(8.4,4.8,3.4,T_('wood_table_001',.4,val=1.0),T_('wooden_floor_02',.4,val=.62,tint=(1,.78,.6)),dado=None,beams=5)
    PL=BIB+[stack,boxy,'vintage_oil_lamp@.7','round_spectacles','vintage_binocular@1','seadogs_compass@1.4']
    for x in(-3.35,-2.12,2.12,3.35): shelf('b',x,1.2,2.85,7,pool=PL,books=.78,dp=.34)
    for y in(-1.0,-2.3): shelf('l',y,1.2,2.85,7,pool=PL,books=.8,dp=.34); shelf('r',y,1.2,2.85,7,pool=PL,books=.8,dp=.34)
    window('b',0,1.0,1.7,1.95,panes=(4,4),curtain='#7a2f22',light=130); picture('b',-1.18,1.6,.45,.6,5,'portre'); picture('b',1.18,1.6,.45,.6,6,'portre',)
    box(2.0,.5,.45,wood(1.2),(0,-.3,0),bv=.015); s=surf(-.95,.95,-.52,-.08,.46,'raf',4); fill(s,[stack,'throw_pillows_01:1@.7',opb,cloth,boxy],5)
    rug(0,-2.5,4.4,2.5,'#1f4a44','#5a1f2c')
    s=table(.1,-2.35,2.3,1.05,.78,wood(1.5),n=8); occ(s,-.75,-2.1,.2); lamp(-.75,-2.05,.78,'desk_lamp_arm_01',150,.55,30); fill(s,OFIS+['marble_bust_01@.6','seadogs_compass@1.5','vintage_oil_lamp@.6',candle],20)
    P('modern_arm_chair_01' if 0 else 'mid_century_lounge_chair',(-2.35,-2.2,0),70); P('WoodenChair_01' if 0 else 'dining_chair_02',(.35,-1.5,0),170); P('chinese_armchair',(1.95,-1.5,0),-40,1.25)
    P('wooden_ladder_02',(2.75,-.75,0),0,2.2); P('marble_bust_01',(-1.3,-.35,.95),0); cyl(.17,.95,T_('marble_01',.8),(-1.3,-.35,0),bv=.02); P('marble_bust_01',(1.3,-.35,.95),-10); cyl(.17,.95,T_('marble_01',.8),(1.3,-.35,0),bv=.02)
    side(2.75,-2.6,.6,.55,.5,n=2); shade(2.85,-2.5,.6,.5,'#5fae8a',pw=30); stack(2.62,-2.72,.6); shade(-3.3,-3.3,0,.55,floor=True,pw=45)
    s=surf(-3.6,3.6,-4.8,-.75,.012,'zemin',22); [occ(s,a,b,c) for a,b,c in((.1,-2.35,1.15),(-2.35,-2.2,.65),(1.95,-1.5,.55),(2.75,-.8,.6),(2.75,-2.6,.4),(-1.3,-.35,.2),(1.3,-.35,.2),(-3.3,-3.3,.2))]
    fill(s,[stack,stack,stack,opb,opb,paper,paper,paper,cloth,'wicker_basket_01',boxy,pencil,'round_spectacles','magnifying_glass_01'],34)
    None; P('treasure_chest',(2.2,-4.15,0),-14,fg=True,scale=.85); P('standing_picture_frame_01',(-1.4,-4.3,0),80,fg=True,scale=1.5); plant(-3.8,-4.2,0,'potted_plant_01',3,.95,fg=True); P('Ottoman_01',(.7,-4.5,0),12,fg=True,scale=.75); plant(3.9,-4.1,0,'potted_plant_02',1,.7,fg=True)
    pendant(0,-2.4,2.45,col=WARM,pw=120,c='#1f4a34',r=.34); area((0,-5.8,3.1),(0,-1,.5),(1,.76,.52),95,2.8); area((-3.9,-4.4,2.4),(0,-1.5,.6),CYN,30,1.4); area((3.9,-4.4,2.4),(0,-1.5,.6),PNK,24,1.4)
    steps([(2.4,-4.6),(1.6,-3.6),(-1.2,-3.5),(-1.6,-1.2)]); trace('el',-.2,0,1.2,0,.3,'b'); trace('ok',-2.75,0,1.35,90,.35,'b',col=(1,.4,.9)); trace('sicrama',1.6,-3.0,s=.8,col=(.3,.7,1),seed=4); trace('parmak',.6,-2.3,.80,s=.22); trace('yazi',-1.0,-4.1,s=.7,col=(1,.4,.9),seed=3)
# ================================================================= MUTFAK
def mutfak():
    begin('mutfak',7,cam=(0,-7.4,2.5),look=(0,-1.7,.92),fov=62); tl=T_('long_white_tiles',.7,val=1.0,tint=(.80,.92,.95)); room(8.0,4.6,3.1,T_('painted_plaster_wall',.5,val=.9,tint=(.86,.80,.62)),T_('checkered_pavement_tiles',.62,val=1.35),dado=tl,dadoh=1.55,trim=T_('blue_painted_planks',.9,val=.8),beams=4)
    cw=T_('blue_painted_planks',.8,val=1.15,tint=(.85,1,1)); tp=T_('oak_wood_planks',.8,val=1.0)
    s=counter(-2.75,-.36,2.3,.62,.92,cw,tp,n=6); fill(s,MUT,16); s=counter(2.55,-.36,2.7,.62,.92,cw,tp,n=6); occ(s,2.5,-.36,.32); fill(s,MUT,14)
    # evye
    box(.62,.44,.02,mm('evye',(.5,.55,.6),.25,metal=1),(2.5,-.36,.925),bv=.01); box(.54,.36,.015,mm('evyeic',(.05,.06,.07),.3,metal=1),(2.5,-.36,.935),bv=.01); tube([(2.5,-.12,.94),(2.5,-.12,1.25),(2.5,-.2,1.32),(2.5,-.33,1.28),(2.5,-.34,1.2)],.016,mm('krom',(.6,.65,.7),.12,metal=1))
    # ocak + davlumbaz
    P('electric_stove',(-.55,-.42,0),0,1.0); box(1.25,.7,.12,cw,(-.55,-.36,1.95),bv=.02); box(.9,.55,1.0,cw,(-.55,-.30,2.07),bv=.02,taper=.6); P('pot_enamel_01',(-.75,-.4,1.0),20,scale=1.3); P('vintage_electric_kettle',(-.32,-.42,1.0),30,.28); area((-.55,-.5,1.9),(-.55,-.5,.9),WARM,18,.6)
    window('b',.75,1.25,1.05,1.25,curtain='#c98a3a',panes=(2,2),light=80); 
    for x,w in((-2.75,2.1),(2.75,2.2)):
        for z in(1.55,1.95): box(w,.26,.035,tp,(x,-.15,z),bv=.006); s=surf(x-w/2,x+w/2,-.26,-.06,z+.036,'raf',5,.03); fill(s,[jar,jar,jar,plate,mug,bottle,'brass_pot_01@.7','ceramic_vase_04@.7','jug_01@.9','wooden_bowl_02','brass_vase_04'],13,60)
    m=mm('dem',(.05,.05,.06),.4,metal=.8); tube([(-1.5,-.18,1.62),(.05,-.18,1.62)],.014,m,smooth=False)
    # kasalar, dolap
    P('painted_wooden_cabinet_02' if 0 else 'vintage_cabinet_01',(3.6,-1.95,0),-90,2.0); P('wooden_display_shelves_01',(-3.75,-1.9,0),0); 
    s=surf(-3.9,-3.55,-2.4,-1.4,1.56,'raf',2); fill(s,[jar,'brass_pot_01',bottle],4)
    s=table(-.1,-2.35,2.5,1.15,.80,T_('kitchen_wood',.9,val=1.35),n=10); fill(s,MUT+[cloth,'strawberry_chocolate_cake','carrot_cake','CheeseBox_01',tcup,'hamburger_buns:0',paper],26)
    P('painted_wooden_chair_01',(-1.75,-2.6,0),70); P('painted_wooden_chair_01',(1.6,-2.3,0),-75); P('painted_wooden_stool',(.4,-3.45,0),15); P('wooden_stool_01',(-2.6,-1.35,0),0); s=surf(-2.8,-2.4,-1.55,-1.15,.45,'masa',1)
    s=surf(-3.5,3.4,-4.6,-.85,.012,'zemin',20); [occ(s,a,b,c) for a,b,c in((-.1,-2.35,1.2),(-1.75,-2.6,.4),(1.6,-2.3,.4),(.4,-3.45,.3),(-2.6,-1.35,.3),(3.3,-1.95,.8),(-3.7,-1.9,.6),(-.55,-.6,.6))]
    fill(s,['yellow_onion','food_apple_01','lemon','wicker_basket_02:0','wooden_bucket_01',cloth,paper,'brass_pot_02','plastic_crate_01',bottle,'wooden_spoon','mousetrap@1.5','metal_jug','food_pomegranate_01','all_purpose_cleaner','dustpan','bleach_bottle'],24)
    crate(-2.7,-4.05,0,.55,20,fg=True); P('food_pears_asian_01',(-2.7,-4.05,.45),0,scale=2,fg=True); P('wicker_basket_01',(-1.6,-4.3,0),-10,fg=True,scale=1.4); P('bananas',(-1.6,-4.3,.08),0,idx=2,scale=1.3,fg=True); P('wooden_barrels_01',(2.9,-4.0,0),0,idx=0,fg=True,scale=.72); P('cement_bag',(1.6,-4.35,0),20,fg=True,scale=.8); P('metal_trash_can',(-3.75,-3.9,0),30,.75,fg=True); plant(3.9,-4.3,0,'potted_plant_01',1,.8,fg=True)
    P('wooden_broom',(3.62,-3.0,0),0,tilt=(0,-9)); pendant(-.1,-2.35,1.95,pw=130,c='#8a2f2a',r=.28); area((0,-5.6,2.9),(0,-1,.5),(1,.80,.58),100,2.8); area((-3.8,-4.2,2.3),(0,-1.5,.6),CYN,26,1.4)
    trace('sicrama',.9,-3.05,s=.9,col=(.3,.7,1),seed=6); trace('surukle',2.0,-3.2,rot=-20,s=1.1,col=(.3,.7,1)); steps([(-.6,-4.5),(-1.1,-3.5),(-2.2,-2.9),(-2.4,-1.8)]); trace('el',1.75,0,1.35,12,.26,'b'); trace('el',-.9,-2.2,.83,40,.24,seed=3); trace('parmak',2.0,-.62,.95,s=.16)
