import sys; sys.path.insert(0,'/tmp/duo-uretim/names/art'); from ortak import *
# kol topuzu 160x160 ve dur düğmesi (yukarı/basılı) 
s=sifirla(180,180,96,True); cam_orto((0,-8,0),(0,0,0),1.2); s.world.node_tree.nodes['Background'].inputs[1].default_value=.8
r=mat('t','#ff4f6e',.14,coat=1); top(.5,(0,0,0),r); isik('AREA',(-3,-5,4),160,'#fff0d8',1.4); isik('AREA',(-4,-1,-1),120,'#6fdcf5',1.5); isik('AREA',(4,-1,-1),140,'#ff8fc4',1.5); ciz('topuz.png')
for ad,z in (('dur0',.0),('dur1',-.2)):
    s=sifirla(900,420,96,True); cam_orto((0,-9,5.6),(0,0,.02),5.4); s.world.node_tree.nodes['Background'].inputs[1].default_value=.7
    al=mat('a','#ffc65c',.2,1); kr=mat('k','#ff3f52',.2,coat=1); ko=mat('ko','#141f4a',.35,coat=.5)
    kutu(5.1,1.72,.3,(0,0,-.32),ko,.14); kutu(4.8,1.5,.22,(0,0,-.1),al,.1)
    o=kutu(4.4,1.14,.62,(0,0,.16+z),kr,.24,8); 
    isik('AREA',(0,-7,3),160,'#ffe0d0',3); isik('AREA',(-3,-4,6),420,'#fff0d8',2); isik('AREA',(-6,-2,2),240,'#6fdcf5',2); isik('AREA',(6,-2,2),240,'#ff8fc4',2); ciz(ad+'.png')
