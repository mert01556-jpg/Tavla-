from sc2 import *
# ================================================================= ANTİKACI
def antikaci():
    begin('antikaci',17,cam=(0,-7.3,2.5),look=(0,-1.7,1.0),fov=63); room(8.0,4.6,3.2,T_('green_rough_planks',.7,val=.9,tint=(.8,1,.85)),T_('old_wooden_floor_01',.45,val=.8),trim=T_('wood_table_001',.8,val=1.6),beams=4)
    for x,w in((-3.2,1.3),(-1.8,1.3),(1.9,1.3),(3.3,1.2)): shelf('b',x,w,2.5,5,pool=ANT,books=.22,dp=.4)
    window('b',.05,1.05,1.9,1.55,panes=(5,3),curtain=None,light=110); s=surf(-.9,1.0,-.42,-.06,.98,'raf',5); box(2.2,.45,.06,wood(1.5),(.05,-.25,.92),bv=.015); fill(s,ANT,10,80); P('GothicCommode_01',(.05,-.42,0),0,.92)
    picture('l',-2.0,1.5,.8,.6,3,'manzara'); picture('l',-1.0,1.7,.6,.75,4,'portre'); picture('l',-2.9,1.6,.55,.7,7,'portre'); P('wall_clock',(3.92,-1.4,2.2),-90,.5); P('vintage_telephone_wall_clock',(3.88,-2.1,1.7),-90,.7); door('r',-3.0,glass_='#3f7f8a')
    s=counter(1.9,-2.0,2.3,.75,1.0,T_('wooden_panels',.6,val=1.4),n=8); P('CashRegister_01',(2.55,-1.95,1.0),0,.48); occ(s,2.55,-1.95,.34); occ(s,1.15,-1.85,.18); lamp(1.15,-1.82,1.0,rot=160,size=.55,pw=22); fill(s,ANT+[paper,'magnifying_glass_01',coins,coins],10)
    s=table(-1.9,-1.9,1.9,.95,.72,wood(1.3),n=8); fill(s,ANT+['tea_set_01:8','tea_set_01:0','chess_set:3',coins],16)
    P('vintage_grandfather_clock_01',(-3.55,-1.35,0),90); P('spinning_wheel_01',(3.4,-3.0,0),-50); P('Rockingchair_01',(-3.15,-2.9,0),60); P('chinese_screen_panels',(3.5,-.95,0),-70,1.6) if 0 else None; P('wooden_barrels_01',(.25,-2.2,0),0,idx=0,scale=.6); s=surf(.05,.45,-2.4,-2.0,.56,'masa',2); P('Camera_01',(.25,-2.2,.56),20,scale=1.3)
    rug(-.4,-3.1,3.6,1.7,'#5a2a1a','#1f4a4a'); s=surf(-3.6,3.5,-4.7,-.9,.012,'zemin',24); [occ(s,a,b,c) for a,b,c in((1.9,-2.0,1.15),(-1.9,-1.9,.95),(-3.55,-1.35,.35),(3.4,-3.0,.55),(-3.15,-2.9,.55),(.25,-2.2,.35),(-3,-.4,.5),(0,-.5,.7),(3,-.4,.5))]
    fill(s,ANT+['old_tyre@.6','rusted_wheel_rim_01','brass_pot_02','katana_stand_01','wicker_basket_01',stack,paper,paper,'boombox@.6','filmstrip_projector_8mm','wooden_candlestick','brass_pan_01','carved_wooden_plate','cannon_01@.3' if 0 else boxy],36)
    P('treasure_chest',(-1.9,-4.0,0),12,fg=True); P('bull_head',(-1.9,-4.05,.62),0,fg=True,scale=.9) if 0 else None; P('boombox',(.7,-4.3,0),-12,fg=True,scale=.8); P('vintage_suitcase',(2.2,-4.05,0),-20,fg=True,scale=1.1); P('ship_pinnace',(-20,0,0)) if 0 else None; P('horse_head',(-.6,-4.45,0),20,fg=True,scale=1.0); P('antique_ceramic_vase_01',(3.55,-4.2,0),0,1.0,fg=True); P('brass_vase_01',(-3.4,-4.1,0),0,.95,fg=True)
    P('Chandelier_02',(-1.6,-2.4,2.3),0); point((-1.6,-2.4,2.6),WARM,70,.25); P('lantern_chandelier_01',(1.9,-2.4,2.35),0,.7); point((1.9,-2.4,2.5),WARM,55,.2); area((0,-5.7,3.0),(0,-1,.5),(1,.76,.52),95,2.8); area((-3.8,-4.4,2.4),(0,-1.5,.6),CYN,34,1.4); area((3.8,-4.4,2.4),(0,-1.5,.6),PNK,28,1.4)
    steps([(-.3,-4.5),(-.2,-3.4),(.4,-2.9),(.7,-1.5)]); trace('el',1.0,-1.8,1.01,20,.24,seed=2); trace('sicrama',-2.2,-3.1,s=.85,col=(.3,.7,1),seed=11); trace('ok',2.4,-3.2,.02,120,.6,col=(1,.4,.9)); trace('parmak',-1.6,-2.0,.74,s=.2); trace('surukle',1.6,-3.6,rot=15,s=1.0,col=(.3,.7,1))
# ================================================================= ATÖLYE
def atolye():
    begin('atolye',19,cam=(0,-7.3,2.5),look=(0,-1.7,.95),fov=63); room(8.0,4.6,3.2,T_('raw_plank_wall',.55,val=.62,tint=(1,.82,.66)),T_('wood_planks',.5,val=.75),trim=wood(1.3),beams=5)
    s=counter(-1.9,-.55,3.6,.85,.92,T_('rough_wood',.8,val=1.5,tint=(1,.8,.6)),T_('kitchen_wood',.8,val=1.4),n=10); fill(s,ALET,20); P('bench_vice_01',(-3.2,-.85,.92),0,idx=2,scale=1.3); 
    # takım panosu
    pn=T_('plywood' if 0 else 'hessian_230',.7,val=1.0); box(3.3,.04,1.15,pn,(-1.9,-.03,1.35),bv=.01)
    TL=['cross_pein_hammer','handsaw_wood','adjustable_wrench','pipe_wrench','hatchet','rusted_hacksaw','combination_wrench','wooden_hammer_01','crowbar_01','machete@.6','bolt_cutters_01@.6','wooden_axe@.7','screwdriver','pliers','ratchet_wrench','tongue_groove_pliers']
    for i,n in enumerate(TL):
        x=-3.35+(i%8)*.41; z=2.0-(i//8)*.56; nm,idx,sc=item(n); e=ext(nm); up=int(np.argmax(e)); k=.40/float(e[up])*(1 if e[up]>.3 else .8); q=P(nm,(x,-.10,z),0,scale=k); q.rotation_euler=(0,0,math.radians(0 if e[0]>e[1] else 90)) if up==2 else (math.radians(90),0,0) if up==1 else (0,math.radians(90),0); 
        bpy.context.view_layer.update(); mn=np.min([[(c.matrix_world@Vector(b))[j] for j in range(3)] for c in q.children for b in c.bound_box],0); mx=np.max([[(c.matrix_world@Vector(b))[j] for j in range(3)] for c in q.children for b in c.bound_box],0); q.location+=Vector((x-(mn[0]+mx[0])/2,-.06-mx[1],z-(mn[2]+mx[2])/2-.05)); cyl(.008,.05,mm('civi',(.4,.4,.42),.3,metal=1),(x,-.03,mx[2]-mn[2]+z-(mn[2]+mx[2])/2-.05+mn[2]),(90,0,0),n=10,bv=0)
    window('b',1.35,1.15,1.6,1.4,panes=(4,2),curtain=None,light=120); shelf('b',3.15,1.3,2.3,5,pool=ALET,books=.05,dp=.42,back=False); P('drill_press_01',(.55,-.5,.92),0,.75); P('small_wooden_table_01',(.6,-.5,0),0,scale=(.9,1.2,1.73))
    s=surf(1.0,2.2,-.45,-.1,.0,'zemin',1)
    # tezgâh + yarım gövde (yapım aşamasında sandalye)
    s=table(.3,-2.35,2.2,1.0,.82,T_('rough_wood',.9,val=1.6,tint=(1,.82,.62)),n=9,leg=.11); fill(s,ALET+[pencil,paper,mug,'hand_plane_no4'],16); 
    P('painted_wooden_chair_02',(-2.6,-2.1,0),40,scale=.9); P('metal_tool_chest',(2.75,-1.75,0),-20,scale=1.3); P('wooden_stool_01',(1.9,-2.9,0),0); P('old_drill_press',(3.55,-1.9,0),-90); P('portable_generator',(-3.35,-1.9,0),70); P('wooden_ladder',(3.6,-.9,0),-60)
    for i in range(9): box(.12+.05*G.r.random(),.03,2.2+.5*G.r.random(),T_('oak_wood_planks',.8,val=1.1),(-3.8+.02*i,-.95-.07*i,0),(0,-7,8*G.r.random()),bv=.004)
    sw=mm('talas',(.55,.33,.14),.95); v=np.random.default_rng(3); n=2600; q=v.uniform((-3,-4.4),(3.2,-1.2),(n,2)); a=v.uniform(0,6.28,n); L=v.uniform(.012,.045,n); W=L*.35; V=np.stack([np.stack([q[:,0]+dx*L*np.cos(a)-dy*W*np.sin(a),q[:,1]+dx*L*np.sin(a)+dy*W*np.cos(a),.006+.008*v.random(n)*(1+dx)],1) for dx,dy in((-1,-1),(1,-1),(1,1),(-1,1))],1).reshape(-1,3); fastmesh('talas',V,np.arange(n*4).reshape(-1,4),sw)
    s=surf(-3.4,3.3,-4.6,-1.1,.012,'zemin',24); [occ(s,a,b,c) for a,b,c in((.3,-2.35,1.15),(-2.6,-2.1,.45),(2.75,-1.75,.5),(1.9,-2.9,.3),(3.55,-1.9,.4),(-3.35,-1.9,.5))]
    fill(s,ALET+['wooden_bucket_01','can_rusted',paper,'metal_toolbox','hand_plane_no4','old_tyre@.7','paint' if 0 else 'oil_tin','russian_food_cans_01@2','modular_electric_cables:2@2'],34)
    P('metal_toolbox',(-1.7,-4.1,0),18,fg=True,scale=1.3); crate(2.1,-4.0,0,.55,-14,fg=True); P('wooden_bucket_02',(.4,-4.35,0),0,fg=True,scale=.8); P('sledgehammer_01',(-.55,-4.3,0),30,fg=True,tilt=(-78,0)); P('old_tyre',(-3.3,-3.9,0),30,fg=True,scale=1.1); P('metal_jerrycan',(3.4,-4.0,0),-20,fg=True,scale=1.2); P('propane_tank',(3.0,-3.0,0),0,scale=1)
    for x in(-1.9,.4,2.7): pendant(x,-1.6,2.35,pw=75,c='#3f5a3a',r=.24)
    area((0,-5.7,3.0),(0,-1,.5),(1,.78,.55),85,2.8); area((-3.8,-4.4,2.4),(0,-1.5,.6),CYN,34,1.4); area((3.8,-4.4,2.4),(0,-1.5,.6),PNK,26,1.4)
# ================================================================= TİYATRO KULİSİ
def tiyatro():
    begin('tiyatro',21,cam=(0,-7.4,2.5),look=(0,-1.7,1.0),fov=63); room(8.4,4.6,3.4,T_('painted_worn_brick',.5,val=.42,tint=(.85,.62,.8)),T_('dark_wooden_planks',.45,val=1.0),trim=wood(1.2))
    br=mm('pirinc',(.75,.48,.18),.25,metal=1); gl=glow('ampul',(1,.70,.40),9)
    # ışıklı makyaj masaları
    for x in(-2.55,.0):
        s=table(x,-.42,1.9,.6,.78,T_('white_planks_clean',.8,val=.8,tint=(1,.75,.8)),n=6); fill(s,[jar,bottle,jar,'brass_vase_04',cloth,'standing_picture_frame_02',coins,paper,mug,candle,'ceramic_vase_04@.6','brass_goblets:1@.7'],14)
        box(1.5,.05,1.15,wood(1.6),(x,-.06,1.0),bv=.02); mr=mm('ayna',(.75,.82,.88),.03,metal=1); box(1.28,.02,.94,mr,(x,-.095,1.10),bv=.004)
        for i in range(8): sph(.038,gl,(x-.70+i*.2,-.12,2.10),n=14)
        for i in range(5):
            for q in(-1,1): sph(.038,gl,(x+q*.70,-.12,1.12+i*.2),n=14)
        area((x,-.2,1.7),(x,-2.5,.6),WARM,38,1.2); P('chinese_stool',(x+.1,-1.15,0),0,scale=.95)
    # kostüm askısı
    def rack():
        for a in(-1,1): tube([(a*.95,0,.05),(a*.95,0,1.85)],.02,br,smooth=False); box(.05,.55,.04,br,(a*.95,0,.03),bv=.01)
        tube([(-1,0,1.85),(1,0,1.85)],.02,br,smooth=False)
        for i in range(11):
            c=['#8a1f3a','#1f5a6a','#c9a24a','#4a2f6a','#2f6a4a','#d8c8b0','#a03a1f','#26304f','#c06a8a','#5a3a1f','#7a8aa0'][i]; x=-.84+i*.168; m=mm('kos'+c,lin(c),.75,sheen=.6); n=16; v=[]
            for zz,w in((1.72,.02),(1.66,.20),(1.45,.21),(1.15,.17),(.80,.24),(.42,.30)):
                for k in range(n): t=6.283*k/n; f=1+.12*math.sin(5*t+i)*(zz<1.3); v.append((x+.055*math.cos(t)*f*(1.0+.5*(zz<1)),w*math.sin(t)*f,zz))
            o=mesh('kos',v,[(r*n+k,r*n+(k+1)%n,(r+1)*n+(k+1)%n,(r+1)*n+k) for r in range(5) for k in range(n)],m); o.modifiers.new('s','SUBSURF').render_levels=1
            tube([(x,0,1.72),(x,0,1.84),(x+.02,.02,1.87)],.006,br)
    grp(rack,(2.75,-.75,0),-8); s=surf(1.9,3.5,-1.0,-.5,.012,'zemin',2)
    # perde
    pc=mm('sahnep',(.34,.015,.04),.85,sheen=.8)
    # aynalarda görünen salon perdesi (yalnız yansımada)
    V=[(-7+.07*i,-8.7+.16*math.sin(i*.9),zz) for zz in(-.2,5.2) for i in range(201)]; ap=mesh('aynaperde',V,[(i,i+1,202+i,201+i) for i in range(200)],mm('aynap',(.42,.03,.05),.9,sheen=.6)); ap.visible_camera=ap.visible_diffuse=ap.visible_shadow=ap.visible_transmission=False; area((0,-6.9,3.2),(0,-8.7,1.6),WARM,45,2)
    for s_ in(-1,1):
        pts=[(s_*(4.1-.16*t/1.0*.55),-1.6-.18*math.sin(t*1.5)-.10*t) for t in range(9)]; v=[(a,b,z) for z in(0,.8,1.7,2.6,3.4) for a,b in pts]; o=mesh('perde',v,[(k*9+i,k*9+i+1,k*9+i+10,k*9+i+9) for k in range(4) for i in range(8)],pc); o.modifiers.new('s','SUBSURF').render_levels=2
    # duvarda maskeler, afişler
    for i,(x,c,mo) in enumerate(((1.35,'#e0b04a',1),(1.72,'#c9d0dc',-1))):
        m=mm('mask'+c,lin(c),.3,metal=.6); lathe([(0,.07),(.09,.055),(.145,.01),(.15,0)],m,32,(x,-.05,2.15),(90,0,0),(1,1.35,1)); d=mm('kara',(.01,.01,.015),.6); [box(.055,.02,.026,d,(x+q*.055,-.125,2.18),(0,-mo*q*18,0),bv=.008) for q in(-1,1)]; tube([(x-.06,-.125,2.05+.0),(x,-.13,2.05-mo*.045),(x+.06,-.125,2.05)],.012,d)
    picture('b',1.5,1.15,.55,.75,5,'soyut','#2a2024'); picture('b',-1.28,1.2,.42,.62,9,'portre'); picture('b',3.4,2.0,.6,.8,11,'portre')
    P('chinese_screen_panels',(-3.7,-1.25,0),40,1.8); P('ArmChair_01',(2.6,-2.1,0),-50); P('GothicCommode_01',(-20,0,0)) if 0 else None; P('treasure_chest',(-2.9,-2.35,0),35,scale=1.05); cloth(-2.8,-2.4,.66,'#4a2f6a',.6); s=table(.75,-2.45,1.3,.8,.74,wood(1.3),n=7); fill(s,['marble_bust_01@.7','ornate_medieval_dagger','brass_goblets:0',opb,paper,paper,candle,cloth,'antique_ceramic_vase_01@.6',mug],10); P('Megaphone_01',(-1.15,-2.35,0),30); P('flood' if 0 else 'portable_searchlight',(-.4,-1.9,0),20,scale=1.6)
    P('wooden_ladder_02',(3.75,-1.55,0),-80,2.0); P('horse_statue_01',(1.8,-1.35,0),20,scale=3.0)
    rug(-.6,-3.2,3.2,1.6,'#4a2f5a','#8a2f4a','#e0b04a'); s=surf(-3.7,3.6,-4.6,-1.3,.012,'zemin',24); [occ(s,a,b,c) for a,b,c in((-2.5,-1.1,.35),(.1,-1.1,.35),(2.6,-2.1,.6),(-2.9,-2.35,.55),(.75,-2.45,.75),(-1.15,-2.35,.25),(-.4,-1.9,.25),(1.8,-1.35,.3),(-3.7,-1.2,.5))]
    fill(s,[cloth,lambda x,y,z:cloth(x,y,z,'#c9a24a',.35),lambda x,y,z:cloth(x,y,z,'#1f5a6a',.4),paper,paper,opb,stack,'fishermans_hat','rubber_boots:0',boxy,'Ukulele_01','wicker_basket_01','brass_goblets:2','wooden_handle_saber@.7','kite' if 0 else 'baseball_01',jar,'cardboard_box_01',coins],34)
    P('wooden_barrels_01',(-3.3,-3.8,0),0,idx=0,scale=.7,fg=True); P('vintage_suitcase',(2.0,-4.1,0),20,fg=True,scale=1.15); P('marble_bust_01',(-1.6,-4.35,0),0,fg=True,scale=1.0); crate(.4,-4.35,0,.45,8,fg=True); P('portable_searchlight',(3.45,-3.9,0),150,fg=True,scale=2.0); P('modular_electric_cables',(.9,-3.3,0),0,idx=2,scale=2.5)
    area((0,-5.8,3.2),(0,-1,.5),(1,.74,.58),70,2.8); spot((-3.8,-4.4,3.2),(0,-1.6,.4),PNK,260,40); spot((3.9,-4.4,3.2),(-.6,-1.8,.4),CYN,240,40); point((2.7,-1.6,2.5),WARM,50,.2)
# ================================================================= MÜZE
def muze():
    begin('muze',23,cam=(0,-7.8,2.5),look=(0,-1.7,1.05),fov=63); mb=T_('marble_01',.5,val=.95); room(9.0,5.0,3.8,T_('painted_plaster_wall',.4,val=.42,tint=(.55,.75,.95)),T_('floor_tiles_06',.35,val=1.25,tint=(.95,.95,1.1)),dado=T_('large_floor_tiles_02',.6,val=.8),dadoh=.7,trim=mb)
    for x in(-3.1,-1.05,1.05,3.1): lathe([(.20,0),(.24,.0),(.24,.12),(.17,.20),(.15,.3),(.14,3.3),(.18,3.42),(.24,3.5),(.24,3.62),(0,3.62)],mb,40,(x,-.22,0))
    picture('b',-2.08,1.35,1.35,1.05,1,'manzara'); picture('b',2.08,1.35,1.35,1.05,2,'deniz'); picture('b',0,1.6,1.15,1.3,0,'portre'); picture('l',-1.6,1.4,1.1,.85,6,'natur'); picture('r',-1.6,1.4,1.1,.85,3,'soyut')
    for x in(-2.08,0,2.08): spot((x,-1.6,3.6),(x,0,1.8),WHT,90,42)
    gc=mm('camekan',(.8,.9,1),.02,trans=.96,coat=0); 
    def case(x,y,w,d,hh,things,n):
        s=counter(x,y,w,d,.82,T_('wood_table_001',.7,val=1.3),mm('kadifea',(.03,.05,.16),.95,sheen=.5),n=n); br=mm('pirinc',(.75,.48,.18),.25,metal=1)
        for a in(-1,1):
            for b in(-1,1): box(.022,.022,hh,br,(x+a*w/2,y+b*d/2,.82),bv=0)
            box(w,.022,.022,br,(x,y+a*d/2,.82+hh),bv=0); box(.022,d,.022,br,(x+a*w/2,y,.82+hh),bv=0)
        for t in things: fill(s,[t],1,60)
        point((x,y,.82+hh-.06),WHT,9,.05); return s
    case(-2.6,-1.75,1.5,.6,.55,['brass_vase_02@.8','carved_wooden_elephant@2','seadogs_compass@2','brass_diya_lantern@1.3','ornate_medieval_dagger','sungka_board','pocket_watch@2',coins],3)
    case(0,-2.35,1.7,.7,.60,['antique_ceramic_vase_01','ceramic_vase_01','ornate_medieval_dagger','horse_head@.7',coins,'brass_goblets:0','lion_head@.7'],3)
    case(2.6,-1.75,1.5,.6,.55,['bronze_shark_statue@.6','carved_wooden_plate','brass_pot_01','vintage_binocular','seadogs_compass@2','horse_statue_01',coins],3)
    def ped(x,y,h,n,sz,r=0): box(.42,.42,h,mb,(x,y,0),bv=.02); P(n,(x,y,h),r,sz)
    ped(-3.9,-.9,1.0,'marble_bust_01',.62,30); ped(3.9,-.9,1.0,'lion_head',.6,-30); ped(-1.35,-1.05,.85,'concrete_cat_statue',.5); ped(1.35,-1.05,.85,'horse_statue_01',.55); P('dutch' if 0 else 'bronze_ray_statue',(3.65,-3.0,0),-30,scale=1.2); P('kite_shield' if 0 else 'katana_stand_01',(-3.7,-2.6,.0),60,scale=1.6); P('antique_katana_01',(-3.7,-2.6,.33),60,scale=1,tilt=(0,90))
    # şeritli bariyer
    br=mm('pirinc',(.75,.48,.18),.25,metal=1); rp=mm('kirmizihalat',(.4,.01,.03),.7,sheen=.5); q=[(-2.6,-3.3),(-1.3,-3.45),(0,-3.5),(1.3,-3.45),(2.6,-3.3)]
    for a,b in q: lathe([(0,0),(.15,0),(.14,.03),(.02,.05),(.02,.9),(.045,.93),(.03,.98),(0,.99)],br,28,(a,b,0))
    for (a,b),(c,d) in zip(q[:-1],q[1:]): 
        if a!=-0.0 or 1: tube([((a*(1-t)+c*t),(b*(1-t)+d*t),.88-.55*t*(1-t)*1.6) for t in np.linspace(0,1,9)],.022,rp)
    s=surf(-4.0,3.9,-5.1,-1.2,.012,'zemin',24); [occ(s,a,b,c) for a,b,c in((-2.6,-1.75,.8),(0,-2.35,.95),(2.6,-1.75,.8),(-3.9,-.9,.35),(3.9,-.9,.35),(-1.35,-1.05,.3),(1.35,-1.05,.3),(3.65,-3,.55),(-3.7,-2.6,.4))]
    fill(s,[paper,paper,paper,opb,cloth,coins,'fancy_picture_frame_01@.8','standing_picture_frame_02',stack,boxy,'cardboard_box_01','ornate_medieval_dagger','ceramic_vase_02','measuring_tape_01','lubricant_spray',mug,'binder_notebook','vintage_flashlight','carved_wooden_plate','postcard_set_01:2'],30)
    P('modular_wooden' if 0 else 'painted_wooden_bench',(-1.7,-4.5,0),180,fg=True); s=surf(-2.2,-1.2,-4.7,-4.3,.45,'masa',2); crate(1.4,-4.45,0,.6,-10,fg=True); P('ceramic_vase_01',(1.35,-4.4,.47),0,.5,fg=True); P('antique_ceramic_vase_01',(3.6,-4.4,0),0,1.0,fg=True); P('WetFloorSign_01',(.2,-4.7,0),10,fg=True,scale=.9); plant(-4.0,-4.3,0,'potted_plant_01',0,1.15,fg=True); plant(4.1,-3.7,0,'potted_plant_01',3,1.1,fg=True)
    area((0,-3.0,3.7),(0,-2.4,0),(.72,.84,1),150,3.4); area((0,-6.4,3.3),(0,-1,.5),(1,.80,.60),95,3); area((-4.3,-4.8,2.6),(0,-1.5,.6),CYN,46,1.4); area((4.3,-4.8,2.6),(0,-1.5,.6),PNK,46,1.4)
