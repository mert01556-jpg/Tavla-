from bird import *
sc=reset(); go=glow('go',GO,3); pm=mat('paper',(1.0,.62,.20),.45,emit=(1,.42,.08),es=.10)
for i,r in enumerate(((48,-18,10),(66,-24,16),(58,-30,-14))): bird((-1.5+1.5*i,0,.5),r,.68,pm,go)
rig(tz=.5,span=4.6,fill=.75,elev=22); render('tb','l')
