from ed import sub
sub('secrets',[("tex('leather_red_03',.8,val=.95,sat=1.1,bump=.5)","tex('brown_leather',.8,val=1.9,sat=.7,tint=(1.0,.20,.30),bump=.5)")])
sub('telepathy',[("(0,1.95,2.45),(2.2,1.05,2.25)]","(0,2.05,1.95),(2.2,1.05,2.25)]"),("PT=[(-2.2,1.05,2.25)","PT=[(-2.2,1.05,2.05)"),("(2.2,1.05,2.25)]","(2.2,1.05,2.05)]"),
("plight((x,y-.62,z+.05),c,5,.15)","plight((x,y-1.1,z-.55),c,3.0,.2)"),("heart(.33*s,.17*s,g,(x,y-.17*s,z)","heart(.40*s,.20*s,g,(x,y-.34*s,z)"),
("mat('hc',(.02,.36,.9),.12,coat=1,emit=CY,es=.85); hp=mat('hp',(.95,.05,.30),.12,coat=1,emit=PK,es=.85)","mat('hc',(.0,.22,.85),.14,coat=1,emit=(.0,.35,1),es=.28); hp=mat('hp',(.90,.015,.20),.14,coat=1,emit=(1,.02,.25),es=.28)"),
("lin('#f7e3d4'),1); E_[1].pos","lin('#c9b6ae'),1); E_[1].pos"),("lin('#5fb4e8'),'a'","lin('#2f8ede'),'a'"),("lin('#f07aa8'),'b'","lin('#ee3f80'),'b'"),("cy=.8,pk=.8,go=.8","cy=.7,pk=.7,go=.5"),("glow('go',GO,5); warm","glow('go',GO,3.2); warm"),("emit=GO,es=.75)","emit=GO,es=.35)")])
s=open('sc_telepathy.py').read(); s=s.replace("'#f7e3d4'","'#cdbab2'"); open('sc_telepathy.py','w').write(s)
sub('stars',[("(.42,.60,.78),.26,metal=.85,coat=.5)","(.30,.50,.74),.42,metal=.75,coat=.25,coatr=.3)"),("KX,KY,KZ=1.25,.55,2.55","KX,KY,KZ=1.62,.75,3.02"),("sc_=.98","sc_=.92"),
("o=cyl(.22,.10,wood,(0,0,0),(0,0,0),n=40);","o=cyl(.22,.10,wood,(0,0,0),(0,0,0),n=40); o.name='doorarch';"),("(.35,.8,1),1.6,core=(.05,.3,.7))","(.2,.7,1),.5,core=(.03,.2,.6))"),("+.05,y+math.sin(a)*.05,Z+1.02)","-.0+.045,y+math.sin(a)*.045,Z+1.02)" if 0 else "+.05,y+math.sin(a)*.05,Z+1.02)"),
("o=box(1.0,.72,.02,mat('blk',lin('#33489a'),.85,sheen=.6),(.98,-1.95+.1,h(.98,-1.85)+.05),(0,0,14),bv=.008); ","scatter(['flower_empodium','periwinkle_plant','flower_gazania'],h,rim,34,(.16,.28),seed=33,qr=(.45,.95),mask=lambda x,y:y<-.5); "),
("((.72,-1.35,h","((.78,-1.35,h") if 0 else ("go=.7,world=.34","go=.6,world=.36")])
