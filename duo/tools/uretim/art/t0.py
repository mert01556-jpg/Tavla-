from kit import *
sc=reset()
top=tex('forrest_ground_01',.5,tint=(.5,.62,.4)); rock=tex('rock_face_03',.42,sat=.7,val=1.3,bump=1.0,moss=lin('#4b7a3a'),mossamt=.25)
h,rim=island(top=top,rock=rock,seed=3)
grass(h,rim,n=30000)
scatter(['flower_empodium','shrub_sorrel_01','fern_02'],h,rim,14,(.25,.5),seed=2)
rig(); render('t0',sys.argv[1])
