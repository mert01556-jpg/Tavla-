from sc4 import *
def outdoor(zemin,sky=None,w=30,d=26,ufuk=None,yildiz=True):
    """açık hava: geniş zemin + gökyüzü perdesi"""
    G.w,G.d,G.h=w,d,8; mesh('zemin',[(-w,-14,0),(w,-14,0),(w,d,0),(-w,d,0)],[(0,1,2,3)],zemin); mesh('gokp',[(-60,d,-2),(60,d,-2),(60,d,34),(-60,d,34)],[(0,1,2,3)],sky or sky_mat((.012,.03,.13),(.16,.22,.50),1.0,'gokp'))
    if yildiz:
        g=glow('yildiz',(1,.95,.85),3.5); [sph(G.r.uniform(.03,.07),g,(G.r.uniform(-24,24),d-.3,G.r.uniform(5,16)),n=8) for _ in range(90)]
def ay(x,z,d=25,r=1.0): sph(r,glow('ayy',(1,.95,.82),4),(x,d,z),n=32); area((x*.5,d*.5,z+3),(0,0,0),(.50,.66,1),900,6)
def siluet(y,h0,h1,c=(.02,.03,.08),x0=-22,x1=22,pen=True):
    """iki katlı şehir silueti; pencereler düzenli ızgarada, bir kısmı yanık"""
    r=G.r; W=dict(a=([],[]),b=([],[]))
    for kat,(dy,k,cc) in enumerate(((1.6,1.35,tuple(min(1,q*2.6+.012) for q in c)),(0,1,c))):
        m=mm('silu%.2f_%d'%(y,kat),cc,.95); q=x0-r.uniform(0,1.5)
        while q<x1:
            bw=r.uniform(1.0,2.4); bh=r.uniform(h0,h1)*k; box(bw,.5,bh+3,m,(q+bw/2,y+dy,-3),bv=0); t=r.random()
            if t<.28: mesh('cati',[(q-.05,y+dy-.3,bh),(q+bw+.05,y+dy-.3,bh),(q+bw/2,y+dy-.3,bh+.6)],[(0,1,2)],m,smooth=False)
            elif t<.45: box(bw*.4,.3,.35,m,(q+bw*.4,y+dy,bh),bv=0); box(.04,.04,.9,m,(q+bw*.45,y+dy,bh),bv=0)
            elif t<.55: cyl(bw*.22,.45,m,(q+bw*.5,y+dy,bh),n=12,bv=0)
            if pen and kat==1:
                n=max(2,int(bw/.36)); 
                for a in range(n):
                    for b in range(int((bh-.25)/.44)):
                        if r.random()<.36: V,F=W['b' if r.random()<.18 else 'a']; X=q+(a+.5)*bw/n; Z=.25+b*.44; l=len(V); V+=[(X-.07,y-.28,Z),(X+.07,y-.28,Z),(X+.07,y-.28,Z+.20),(X-.07,y-.28,Z+.20)]; F.append((l,l+1,l+2,l+3))
            q+=bw+r.uniform(-.05,.15)
    for k,col in(('a',(1,.62,.25)),('b',(.45,.85,1))):
        if W[k][0]: mesh('pencere_'+k,*W[k],glow('silpen'+k,col,2.2),smooth=False)
def su(y0,y1,z=-.35,col=(.02,.10,.16),w=30,amp=.05,rough=.10):
    n,k=150,90; X,Y=np.meshgrid(np.linspace(-w/2,w/2,n),np.linspace(y0,y1,k)); r=np.random.default_rng(4); Z=np.zeros_like(X)
    for i in range(14): a=r.uniform(0,6.28); f=r.uniform(1.2,7); Z+=np.sin((X*np.cos(a)+Y*np.sin(a))*f+r.uniform(0,6))/f
    V=np.stack([X,Y,z+Z*amp*.95],-1).reshape(-1,3); I=np.arange(n*k).reshape(k,n); F=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4); return fastmesh('su',V,F,mm('su',col,rough,coat=.6))
DENIZ=['fishermans_hat','rubber_boots:0','rubber_boots:1','wooden_bucket_01','plastic_crate_01','plastic_crate_03',rope,rope,'vintage_oil_lamp@.8','lambis_shell@1.5','metal_jerrycan@.8','wicker_basket_01',bottle,'cardboard_box_01@.8','plastic_bottle_gallon','metal_toolbox@.8','fish_knife:0','life_jacket@.6','wooden_lantern_01@.8','oil_tin','seadogs_compass@1.5','vintage_flashlight','hatchet','garden_gloves_01',cloth]
def balik(x,y,z):
    m=mm('balik%d'%G.r.randrange(3),lin(G.r.choice(['#8fa6b8','#7f98a0','#a8b4b8'])),.18,metal=.5,coat=.6); L=G.r.uniform(.16,.26); a=G.r.uniform(0,360)
    def f():
        o=sph(L/2,m,(0,0,L*.09),(1,.32,.22),20); mesh('kuyruk',[(-L*.42,0,L*.09),(-L*.72,L*.16,L*.05),(-L*.62,0,L*.07),(-L*.72,-L*.16,L*.05)],[(0,1,2),(0,2,3)],m,smooth=False); sph(L*.022,mm('gozb',(.01,.01,.01),.1),(L*.36,-L*.03,L*.175),n=10)
    grp(f,(x,y,z),a); return L*.4
def sepet_balik(x,y,z,fg=False):
    P('plastic_crate_01',(x,y,z),G.r.uniform(-20,20),fg=fg); [balik(x+G.r.uniform(-.10,.10),y+G.r.uniform(-.07,.07),z+.11+.02*i) for i in range(7)]; return .3
def ag(x,y,z=0,r=.5,c=(.10,.34,.36)):
    """yığın balık ağı + mantar şamandıralar"""
    m=mm('ag%.2f'%c[0],c,.9); q=np.random.default_rng(int(x*10+99)); 
    for k in range(26): a=q.uniform(0,6.28); pts=[(x+r*q.uniform(.1,1)*math.cos(a+t*q.uniform(.6,1.4)),y+r*.8*q.uniform(.1,1)*math.sin(a+t),z+max(.012,(.30*(1-(t/6.3)))*q.uniform(.1,1))) for t in np.linspace(0,6.3,12)]; tube(pts,.007,m,bz=1)
    for k in range(7): a=q.uniform(0,6.28); sph(.05,mm('mantarb',(.75,.22,.06),.6),(x+r*.8*math.cos(a),y+r*.7*math.sin(a),z+.05),(1,1,.8),14)
    return r
# ================================================================= HASTANE
def hastane():
    begin('hastane',37,**CAM); room(8.0,4.6,3.0,T_('painted_plaster_wall',.5,val=1.1,tint=(.72,.95,.92)),T_('interior_tiles',.42,val=1.1,tint=(.66,.88,.98)),dado=mm('sirke',lin('#3f8a86'),.6),dadoh=1.05,trim=mm('beyazt',lin('#dfe8e4'),.6))
    door('b',-2.9,w=1.1,col=mm('kapih',lin('#d9e2dd'),.5),glass_='#9fe0ff'); door('b',3.1,w=1.1,col=mm('kapih',lin('#d9e2dd'),.5),glass_='#ffd9a0'); window('b',1.35,1.05,1.3,1.4,panes=(2,1),curtain=None,blind=True,light=80,frame=mm('beyazt',lin('#dfe8e4'),.6)); P('wall_clock',(-1.9,-.06,2.15),0,.38); P('fire_alarm',(-3.75,-.05,1.4),0,idx=0); chalk(1.1,.7,8,(-.55,-.03,1.35),'nobet',bg='#e9efe9',fg=(40,60,90))
    s=counter(-.7,-.85,2.3,.6,1.05,mm('hdolap',lin('#e6ece8'),.5),mm('hust',lin('#3f8a86'),.35,coat=.4),n=7); TI=[paper,'clipboard','binder_notebook','medical_tape@1.4','medical_box:0@.6','plastic_thermos',mug,'cleaner_tin_01',jar,bottle,'vintage_microscope','office_notepads:2','small_plastic_torch','stationery_supplies']; fill(s,TI,16); P('classic_laptop',(-1.3,-.85,1.05),190,.36)
    # sedye
    def sedye():
        c=mm('krom',(.62,.66,.70),.18,metal=1); [tube([(a*.95,b*.32,.12),(a*.95,b*.32,.72)],.018,c,smooth=False) for a in(-1,1) for b in(-1,1)]; [cyl(.07,.035,mm('teker',(.02,.02,.02),.6),(a*.95,b*.32+.017,.075),(90,0,0),n=20) for a in(-1,1) for b in(-1,1)]; box(2.05,.72,.05,c,(0,0,.70),bv=.01); box(1.98,.68,.12,mm('minder',lin('#e9efee'),.8),(0,0,.75),bv=.05); box(.42,.56,.10,mm('yast',lin('#cfe4e6'),.9),(-.72,0,.86),bv=.05); [tube([(-1.0,b*.37,.75),(-1.0,b*.37,1.0),(1.0,b*.37,1.0),(1.0,b*.37,.75)],.014,c,smooth=False) for b in(1,)]
    grp(sedye,(2.0,-1.75,0),-6); cloth(2.35,-1.75,.87,'#5fae b0'.replace(' ',''),.8); s=surf(1.2,2.9,-2.0,-1.5,.87,'masa',3)
    P('wheelchair_01',(-2.75,-1.9,0),35,1.05); P('korean_fire_extinguisher_01',(.75,-.25,0),0,.55); P('vintage_crutches_01',(3.75,-1.0,.0),-90,1.35,tilt=(-8,0)); P('industrial_storage_cart',(-20,0,0)) if 0 else None
    def serum(): c=mm('krom',(.62,.66,.70),.18,metal=1); [tube([(0,0,.06),(.24*math.cos(a),.24*math.sin(a),.03)],.012,c,smooth=False) for a in(0,1.57,3.14,4.71)]; tube([(0,0,.05),(0,0,1.85)],.013,c,smooth=False); tube([(-.14,0,1.80),(0,0,1.86),(.14,0,1.80)],.009,c); box(.13,.05,.24,mm('serumt',(.6,.85,.95),.05,trans=.7,coat=.6),(.14,0,1.52),bv=.02); tube([(.14,0,1.52),(.18,-.03,1.1),(.05,-.05,.7),(.2,-.1,.45)],.005,mm('hortum',(.8,.9,.95),.2))
    grp(serum,(.85,-1.5,0),0)
    for i in range(3): P('plastic_monobloc_chair_01',(3.62,-2.0-.62*i,0),-90) if 0 else None
    table(-.7,-2.65,1.15,.62,.40,mm('sehpa',lin('#dfe8e4'),.45,coat=.3)); s=surf(-1.15,-.25,-2.9,-2.4,.40,'masa',5); fill(s,TI,5); P('metal_stool_01',(-1.75,-2.65,0),0); P('metal_office_desk',(-20,0,0)) if 0 else None; plant(-3.7,-.7,0,'potted_plant_01',0,1.3); plant(3.75,-2.9,0,'pachira_aquatica_01',0,1.1)
    pools([paper,paper,'medical_box:0','medical_box:2','cardboard_box_01','clipboard','plastic_crate_02@.7',cloth,lambda x,y,z:cloth(x,y,z,'#9fd0d0',.35),'multi_cleaner_5_litre:0','all_purpose_cleaner','bleach_bottle','rubber_duck_toy@.6','plastic_broom@.6','dustpan','medical_tape@1.5','stationery_supplies','vintage_suitcase:0@.6','plastic_thermos'],TI)
    P('WetFloorSign_01',(.35,-4.4,0),14,fg=True); P('medical_box',(-2.0,-4.25,0),18,fg=True,scale=1.2,idx=0); P('metal_trash_can',(3.3,-3.9,0),0,.6,fg=True); P('cardboard_box_01',(1.75,-4.35,0),-16,fg=True,scale=.95); plant(-3.8,-4.0,0,'potted_plant_01',3,1.0,fg=True)
    for x in(-2.2,.2,2.6): box(1.3,.24,.05,glow('floresan',(.80,.95,1),5),(x,-2.0,2.93),bv=.01); area((x,-2.0,2.85),(x,-2.0,0),(.78,.94,1),55,1.0)
    isik(60,(1,.84,.70),40,40)
# ================================================================= LABORATUVAR
def laboratuvar():
    begin('laboratuvar',39,**CAM); wt=T_('white_planks_clean',.8,val=.9,tint=(.85,.95,1)); room(8.2,4.6,3.05,T_('beige_wall_001' if 0 else 'painted_plaster_wall',.5,val=.55,tint=(.55,.75,.95)),T_('grey_tiles',.5,val=.85,tint=(.85,.95,1.1)),dado=T_('long_white_tiles',.7,val=.95,tint=(.85,.95,1)),dadoh=1.35,trim=mm('metalt',(.30,.34,.38),.35,metal=.7))
    LB=['chemistry_set:1','chemistry_set:4','chemistry_set:7','chemistry_set:10','chemistry_set:14','chemistry_set:18','chemistry_set:22','bunsen_burner:0','vintage_microscope','industrial_microscope@.8','retro_multimeter:0','circuit_board@.6','moon_rock_01:0@.7','moon_rock_03',jar,jar,bottle,'clipboard',paper,'magnifying_glass_01','lubricant_spray:0','small_plastic_torch','modified_thermos',pencil,'medical_tape@1.4','binoculars:0']
    s=counter(-2.2,-.5,3.6,.75,.95,wt,mm('labust',lin('#26343c'),.3,coat=.4),n=8); P('industrial_microscope',(-3.4,-.5,.95),-20,.5); occ(s,-3.4,-.5,.2); P('chemistry_set',(-2.0,-.5,.95),0,1.5) if 0 else None; fill(s,LB,20); s=counter(2.6,-.5,2.7,.75,.95,wt,mm('labust',lin('#26343c'),.3,coat=.4),n=7); P('classic_laptop',(2.2,-.5,.95),188,.42); occ(s,2.2,-.5,.26); fill(s,LB,15)
    for x in(-3.0,-1.3): shelf('b',x,1.5,1.25,3,pool=LB+[jar,jar,bottle],books=.12,z0=1.45,dp=.3,mt=wt)
    chalk(1.7,1.0,8,(.55,-.03,1.35),'formul',bg='#1f3a38'); window('b',2.7,1.35,1.7,1.2,panes=(3,1),curtain=None,blind=True,light=80,frame=mm('metalt',(.30,.34,.38),.35,metal=.7)); door('l',-2.9,glass_='#7fe0ff')
    # deney düzeneği: renkli balonlar
    def dz(x,y,z):
        for i,(c,rr) in enumerate((('#3fe0b0',.09),('#ff5a9a',.075),('#ffb03a',.085),('#5aa0ff',.07))):
            X=x-.42+i*.28; cm=mm('camb',(.85,.95,1),.03,trans=.92,coat=.4); lathe([(0,0),(rr*.7,.005),(rr,rr*.8),(rr*.75,rr*1.55),(rr*.26,rr*2.0),(rr*.24,rr*3.2),(rr*.34,rr*3.3)],cm,28,(X,y,z)); lathe([(0,.006),(rr*.66,.012),(rr*.92,rr*.78),(rr*.86,rr*1.05),(0,rr*1.05)],glow('siv'+c,lin(c),1.6),24,(X,y,z))
        tube([(x-.42,y,z+.30),(x-.42,y,z+.42),(x-.14,y,z+.44),(x-.14,y,z+.26)],.008,mm('camb2',(.8,.95,1),.05,trans=.6)); point((x,y-.2,z+.2),(.4,1,.8),6,.05)
    s=counter(.2,-2.35,2.9,1.0,.92,wt,mm('labust',lin('#26343c'),.3,coat=.4),n=9); dz(.1,-2.2,.92); occ(s,-.1,-2.2,.18); occ(s,.3,-2.2,.18); occ(s,-.35,-2.2,.16); occ(s,.55,-2.2,.16); fill(s,LB,18)
    P('metal_stool_01',(-1.0,-3.15,0),0,.72); P('metal_stool_02',(1.5,-3.1,0),0,.6); P('tool_cart',(3.3,-2.2,0),-60,1.05); P('drawer_cabinet',(-3.6,-2.2,0),90,1.5) if 0 else P('metal_tool_chest',(-3.55,-2.1,0),70,1.15,axis=0); P('korean_fire_extinguisher_01',(.95,-.35,0),0,.55); P('standing_chalkboard_01',(-20,0,0)) if 0 else None
    pools([paper,paper,'clipboard','cardboard_box_01','plastic_crate_02@.8','medical_box:0@.8','modular_electric_cables:2@2','circuit_board@.7','moon_rock_01:0','small_lpg_tank@.6','multi_cleaner_bottle:0','plastic_thermos','retro_multimeter:0','office_notepads:0','binder_notebook','vintage_radio_transceiver:0','vintage_video_camera','chemistry_set:18'],LB)
    P('industrial_pastic_container',(-1.9,-4.2,0),10,fg=True,scale=.9) ; P('propane_tank',(2.0,-4.1,0),0,fg=True,scale=1.0); P('metal_trash_can',(-3.4,-3.7,0),0,.6,fg=True); P('medical_box',(.3,-4.45,0),-8,idx=0,fg=True); P('potted_plant_01',(3.7,-3.8,0),0,.9,idx=3,fg=True)
    for x in(-2.0,1.8): box(1.5,.26,.05,glow('floresan',(.80,.95,1),5),(x,-2.0,2.97),bv=.01); area((x,-2.0,2.88),(x,-2.0,0),(.72,.92,1),70,1.1)
    isik(55,(1,.80,.64),44,44); steps([(-1.7,-4.4),(-1.9,-3.4),(-2.4,-2.4),(-2.2,-1.4)]); trace('el',.9,-2.6,.94,-20,.24,seed=2); trace('sicrama',1.9,-3.4,s=.9,col=(.3,.7,1),seed=9); trace('surukle',.1,-3.6,rot=8,s=1.1,col=(.3,.7,1)); trace('yazi',1.45,0,1.5,0,.45,'b',col=(1,.4,.9),seed=2); trace('parmak',-.6,-2.6,.94,s=.18); trace('ok',2.7,-1.6,.02,-60,.5,col=(1,.4,.9))
# ================================================================= GARAJ
def garaj():
    begin('garaj',41,cam=(0,-7.9,2.5),look=(0,-1.8,.95),fov=65); room(9.0,5.2,3.2,T_('concrete_wall_004',.45,val=.75,tint=(.9,.95,1)),T_('garage_floor',.4,val=.85),trim=mm('metalt',(.30,.34,.38),.35,metal=.7),crown=False)
    P('covered_car',(1.85,-1.95,0),66,scale=.88); P('rollershutter_door',(1.9,-.20,0),0,idx=0,scale=(2.5,1.1,1.12)); G.w=9.0
    s=counter(-2.7,-.5,3.0,.75,.92,T_('green_metal_rust',.8,val=.9),T_('rough_wood',.8,val=1.4),n=8); fill(s,ALET+['vintage_radio_transceiver:0'],18); shelf('b',-2.7,3.0,.95,2,pool=ALET+['spray_paint_bottles','cleaner_tin_01','oil_tin','multi_cleaner_bottle:0'],books=0,z0=1.5,dp=.32,mt=mm('rafm',(.30,.10,.06),.5,metal=.5))
    P('steel_frame_shelves_03',(-4.05,-2.0,0),90,1.9); P('metal_tool_chest',(-3.3,-2.9,0),50,1.15,axis=0); P('old_tyre',(-1.15,-1.1,0),0); P('old_tyre',(-1.12,-1.12,.19),40); P('old_tyre',(-1.17,-1.08,.38),80); P('rusted_wheel_rim_01',(-.55,-.6,0),0,tilt=(75,0)); P('portable_welding_cart',(.25,-.75,0),-10,1.25); P('korean_fire_extinguisher_01',(-.75,-.25,0),0,.55); P('wooden_ladder_02',(4.2,-1.0,0),-85,2.1)
    s=table(-1.6,-2.45,1.4,.8,.72,T_('rough_wood',.9,val=1.3),n=6); fill(s,ALET+[mug,paper],10)
    pools(ALET+['old_tyre@.8','rusted_wheel_rim_02','metal_jerrycan','metal_jerrycan_green:0@.9','modular_electric_cables:2@2','can_rusted','oil_tin','tire_pump','metal_toolbox','cardboard_box_01','small_lpg_tank@.6','cement_bag@.6',rope,paper,'spray_paint_bottles_02'],ALET)
    P('old_tyre',(-2.6,-4.4,0),0,fg=True,scale=1.25); P('metal_toolbox',(.2,-4.75,0),14,fg=True,scale=1.3); P('metal_jerrycan',(1.9,-4.6,0),-20,fg=True,scale=1.3); P('propane_tank',(3.8,-4.2,0),0,fg=True,scale=1.2); P('Barrel_01',(-4.0,-4.2,0),0,.8,fg=True)
    for x in(-2.6,1.2): P('hanging_industrial_lamp',(x,-2.0,2.45),0,.7); area((x,-2.0,2.4),(x,-2.0,0),WARM,70,.4)
    isik(70,cy=50,pk=44,x=4.2); steps([(-.5,-4.9),(-.3,-3.8),(-.6,-3.0),(.0,-1.8)]); trace('el',-1.0,0,1.25,10,.26,'b',seed=2); trace('sicrama',.9,-3.9,s=1.0,col=(.3,.7,1),seed=12); trace('surukle',-1.9,-3.7,rot=25,s=1.2,col=(.3,.7,1)); trace('yazi',.45,0,1.45,0,.6,'b',col=(1,.4,.9),seed=4); trace('parmak',-1.5,-2.5,.74,s=.2)
# ================================================================= LİMAN DEPOSU
def depo():
    begin('depo',43,cam=(0,-8.2,2.7),look=(0,-1.8,1.05),fov=66); room(10.4,5.6,4.4,T_('corrugated_iron_02',.5,val=.75,tint=(.75,.95,1)),T_('hangar_concrete_floor',.35,val=.8),trim=mm('metalt',(.30,.34,.38),.35,metal=.7),crown=False)
    for x in(-3.9,-1.3,1.3,3.9): box(.22,.25,4.3,mm('kolon',(.35,.12,.05),.5,metal=.5),(x,-.15,0),bv=.02)
    window('b',-2.6,2.5,1.9,1.0,panes=(4,2),curtain=None,light=120,frame=mm('metalt',(.30,.34,.38),.35,metal=.7)); window('b',2.6,2.5,1.9,1.0,panes=(4,2),curtain=None,light=120,frame=mm('metalt',(.30,.34,.38),.35,metal=.7)); P('rollershutter_door',(0,-.22,0),0,idx=0,scale=(2.3,1.1,1.2))
    cs=T_('container_side',.8,val=.8,tint=(1,.45,.35)); box(3.0,1.6,2.1,cs,(-3.7,-1.05,0),bv=.02); box(2.6,1.5,2.0,T_('container_side',.8,val=.8,tint=(.4,.8,1)),(3.9,-1.05,0),bv=.02)
    for x,y,z,k in((-1.75,-1.2,0,.75),(-1.75,-1.2,.583,.6),(2.05,-1.1,0,.8),(2.1,-1.1,.62,.55),(-3.6,-2.6,0,.7),(3.6,-2.7,0,.7),(3.55,-2.65,.545,.5),(.9,-2.2,0,.6),(-4.4,-3.4,0,.65)): crate(x,y,z,k,G.r.uniform(-16,16))
    P('wooden_military_crate',(-1.6,-2.6,0),14,1.35,axis=0); P('old_military_crate',(1.9,-2.9,0),-12,1.15,axis=0); P('hand_truck',(-.55,-1.2,0),-14,1.25); P('Barrel_01',(.6,-1.0,0),0); P('Barrel_02',(1.15,-.7,0),30); P('barrel_03',(-2.9,-3.0,0),0) ; P('industrial_storage_cart',(-.2,-2.7,0),8,1.3); s=surf(-.7,.3,-3.0,-2.4,.62,'masa',2) if 0 else None
    pools(DENIZ+['cardboard_box_01','plastic_crate_02','wooden_crate_01@.45','metal_jerrycan_green:0','ammo_box:0','modular_electric_cables:2@2','crowbar_01','cement_bag@.7',paper,paper,'clipboard','vintage_suitcase:0','ship' if 0 else 'old_tyre'],ALET+['clipboard',paper,bottle,mug])
    crate(-1.9,-4.9,0,.7,16,fg=True); P('Barrel_01',(4.3,-4.4,0),0,fg=True); P('cardboard_box_01',(1.4,-5.0,0),-20,fg=True,scale=1.2); P('wooden_crate_02',(-4.4,-4.7,0),30,1.0,axis=1,fg=True); P('plastic_crate_02',(.1,-5.1,0),8,fg=True); P('lifebuoy',(2.7,-4.6,0),0,.7,fg=True,tilt=(-20,0))
    for x in(-2.6,2.4): P('hanging_industrial_lamp',(x,-2.3,3.1),0,.9); area((x,-2.3,3.0),(x,-2.3,0),WARM,130,.4)
    area((0,-6.4,3.6),(0,-1,.5),(1,.78,.56),110,3); area((-4.8,-5.0,2.8),(0,-1.6,.6),CYN,70,1.6); area((4.8,-5.0,2.8),(0,-1.6,.6),PNK,56,1.6); steps([(.9,-5.2),(.7,-4.2),(.5,-3.4),(1.4,-2.2)]); trace('el',-2.4,-1.87,1.2,0,.28,seed=2) if 0 else trace('el',-1.0,-.05,1.35,8,.3,'b',seed=2); trace('sicrama',-2.6,-4.0,s=1.0,col=(.3,.7,1),seed=13); trace('surukle',-.9,-4.0,rot=-14,s=1.3,col=(.3,.7,1)); trace('yazi',.45,-.06,1.5,0,.7,'b',col=(1,.4,.9),seed=8); trace('ok',2.6,-3.6,.02,60,.6,col=(1,.4,.9))
# ================================================================= OFİS
def ofis():
    begin('ofis',45,**CAM); room(8.2,4.6,3.15,T_('green_rough_planks' if 0 else 'velour_velvet',.6,val=.26,sat=.6,hue=.42),T_('laminate_floor_02',.45,val=.8,tint=(1,.82,.66)),dado=T_('walnut_veneer',.7,val=1.0),dadoh=1.0,trim=T_('walnut_veneer',.8,val=1.1))
    window('b',0,1.05,2.7,1.6,panes=(3,1),curtain=None,blind=True,light=130); 
    for x in(-3.1,3.1): shelf('b',x,1.5,2.5,6,pool=BIB+['book_encyclopedia_set_01:3','binder_notebook','boombox@.5'],books=.72,dp=.34)
    picture('b',-1.85,1.55,.55,.7,1,'portre'); picture('b',1.85,1.6,.55,.6,2,'soyut'); door('l',-2.9)
    P('metal_office_desk',(.1,-2.0,0),0,2.1,axis=0); OD=OFIS+['office_notepads:0','office_notepads:3','vintage_stapler','marble_bust_01@.45','seadogs_compass@1.5']; s=surf(-.9,1.1,-2.45,-1.6,float(ext('metal_office_desk')[2])*2.1/float(max(ext('metal_office_desk'))),'masa',9); P('classic_laptop',(.1,-1.85,s['z']),200,.42); occ(s,.1,-1.85,.27); lamp(-.7,-1.75,s['z'],rot=150,size=.55,pw=26); occ(s,-.7,-1.75,.15); fill(s,OD,18); P('modern_arm_chair_01',(.1,-1.05,0),0,.95)
    P('sofa_02',(-3.25,-2.05,0),80,1.75) if 0 else P('mid_century_lounge_chair',(-2.6,-2.0,0),58); P('modern_arm_chair_01',(2.6,-2.2,0),-55,.95); P('modern_coffee_table_01',(-1.7,-3.0,0),10,1.0,axis=1) ; P('drawer_cabinet',(3.75,-1.6,0),-90,1.35); P('GothicCommode_01',(-20,0,0)) if 0 else None
    pools([paper,paper,paper,'binder_notebook','clipboard',stack,'cardboard_box_01','vintage_suitcase:0@.8','office_notepads:5','postcard_set_01:8','metal_toolbox@.6','plastic_thermos',cloth,'brass_vase_04','dirty_football','stationery_supplies','standing_picture_frame_02','classic_laptop@.5'],OD)
    rug(0,-3.0,3.8,1.9,'#2a3a4a','#6a2a2a'); P('Ottoman_01',(-1.9,-4.4,0),8,.7,fg=True); P('metal_trash_can',(1.6,-4.1,0),0,.55,fg=True); plant(3.75,-3.9,0,'potted_plant_01',0,1.15,fg=True); P('cardboard_box_01',(.1,-4.5,0),-12,fg=True); plant(-3.75,-3.9,0,'pachira_aquatica_01',0,1.1,fg=True)
    P('modern_ceiling_lamp_01',(0,-2.0,2.5),0,.7); point((0,-2.0,2.35),WARM,75,.2); isik(80,(1,.78,.56),40,36)
# ================================================================= SORGU ODASI
def sorgu():
    begin('sorgu',47,**CAM); room(7.8,4.6,3.0,T_('concrete_wall_006',.45,val=.62,tint=(.72,.92,1)),T_('concrete_floor_worn_001',.45,val=.7,tint=(.9,.95,1)),dado=mm('sdado',lin('#28505a'),.6),dadoh=1.0,trim=mm('metalt',(.30,.34,.38),.35,metal=.7),crown=False)
    # tek yönlü ayna
    box(2.6,.06,1.25,mm('metalt',(.30,.34,.38),.35,metal=.7),(-.9,-.02,1.15),bv=.02); box(2.4,.02,1.05,mm('aynas',(.10,.17,.22),.04,metal=.9,coat=1),(-.9,-.06,1.25),bv=0); door('b',2.6,w=1.05,col=mm('kapis',lin('#48626a'),.45,metal=.4),glass_='#ffcf8a'); P('wall_clock',(1.35,-.05,2.15),0,.38); P('security_camera_02',(-3.65,-.2,2.55),-40,.42); 
    # mantar pano: fotoğraf + kırmızı ip
    def pano():
        w,h=2.3,1.25; box(w,.04,h,T_('hessian_230',.8,val=1.0,tint=(1,.78,.5)),(0,-.02,0),bv=.005); [box(w+.08,.06,.05,wood(1.4),(0,-.03,z),bv=.01) for z in(-.03,h-.02)]; pts=[]
        for i in range(17):
            x,z=G.r.uniform(-w/2+.15,w/2-.15),G.r.uniform(.15,h-.15); 
            if any(abs(x-a)<.24 and abs(z-b)<.22 for a,b in pts): continue
            pts.append((x,z)); a=G.r.uniform(-9,9); ww=G.r.uniform(.14,.2); 
            if i%2: box(ww,.004,ww*1.2,mm('polar',(.86,.84,.78),.7),(x,-.045,z-ww*.6),(0,a,0),bv=0); box(ww*.8,.002,ww*.8,mm('polaric%d'%(i%4),lin(['#3a4a5a','#6a4a3a','#2a3a3a','#5a3a4a'][i%4]),.5),(x,-.049,z-ww*.36),(0,a,0),bv=0); sph(ww*.17,mm('yuz%d'%(i%3),lin(['#d8a884','#b07a54','#e8c0a0'][i%3]),.8),(x,-.050,z+ww*.08),(1,.05,1.2),14)
            else: box(ww,.003,ww*1.3,mm('not%d'%(i%3),lin(['#f0e2a8','#e8e4da','#f0b8a8'][i%3]),.9),(x,-.045,z-ww*.65),(0,a,0),bv=0); [box(ww*.7,.001,.004,mm('murekkep',(.05,.04,.06),.8),(x,-.0475,z-ww*.4+j*.032),(0,a,0),bv=0) for j in range(5)]
            sph(.014,mm('raptiye',(.7,.03,.05),.3,coat=1),(x,-.056,z+ww*.5),n=12)
        for a,b in zip(pts[:-1],pts[1:]): tube([(a[0],-.062,a[1]+.08),((a[0]+b[0])/2,-.066,(a[1]+b[1])/2+.06),(b[0],-.062,b[1]+.08)],.0045,mm('ip',(.65,.02,.05),.8))
    grp(pano,(-3.88,-2.2,1.0),90); grp(pano,(3.88,-2.3,1.0),-90)
    s=table(0,-2.1,2.1,1.0,.76,T_('metal_plate_02',.6,val=.9),n=8,leg=.06); SD=[paper,paper,paper,'clipboard','binder_notebook','portable_cassette_player:0',mug,mug,'cigarette_pack','vintage_lighter','vintage_video_camera','postcard_set_01:1','postcard_set_01:4',pencil,'stationery_supplies','vintage_radio_transceiver:0@.8','magnifying_glass_01','plastic_thermos']; fill(s,SD,16); P('metal_stool_03',(-1.3,-2.55,0),70) if 0 else None
    for x,y,a in((-.55,-1.2,170),(.55,-1.2,185),(.1,-3.05,8)): P('SchoolChair_01',(x,y,0),a)
    P('drawer_cabinet',(-3.35,-.55,0),0,1.45); s=surf(-3.7,-3.0,-.75,-.3,1.45*float(ext('drawer_cabinet')[2])/float(max(ext('drawer_cabinet'))),'raf',2); P('metal_office_desk',(-20,0,0)) if 0 else None; P('worn_metal_rack',(1.35,-.4,0),0,1.7) if 0 else shelf('b',1.35,1.1,1.6,4,pool=['cardboard_box_01@.7','binder_notebook','clipboard','ammo_box:0',boxy,'vintage_video_camera'],books=.6,dp=.4,mt=mm('metalraf',(.28,.32,.35),.4,metal=.6))
    pools([paper,paper,paper,'cardboard_box_01','cardboard_box_01@.7','clipboard','binder_notebook','vintage_suitcase:0','plastic_thermos','service_pistol' if 0 else 'medical_box:0@.7','modular_electric_cables:2@2','security_light:0' if 0 else 'signal_flashlight:0','cigarette_pack','postcard_set_01:6','old_military_crate@.6','rubber_boots:0',boxy,'Camera_01:0','Megaphone_01'],SD)
    P('cardboard_box_01',(-2.2,-4.2,0),16,fg=True,scale=1.1); P('metal_trash_can',(1.7,-4.1,0),0,.58,fg=True); P('SchoolChair_01',(-.6,-4.35,0),190,fg=True); P('cardboard_box_01',(3.3,-3.8,0),-20,fg=True,scale=1.2)
    pendant(0,-2.1,2.05,pw=170,c='#2a4a4a',r=.30); isik(46,(1,.80,.60),52,44)
