from bl import *
def su(z=-.78):
    v=[(-900,-8,z),(900,-8,z),(900,2600,z),(-900,2600,z)]; m=Mt('su'); g=m.new('NewGeometry'); mp=m.new('Mapping'); mp.inputs['Scale'].default_value=(1,.55,1); m.l(g.outputs['Position'],mp.inputs[0])
    n1=m.new('TexNoise'); n1.inputs['Scale'].default_value=.55; n1.inputs['Detail'].default_value=4; n1.inputs['Distortion'].default_value=.6; m.l(mp.outputs[0],n1.inputs[0]); n2=m.new('TexNoise'); n2.inputs['Scale'].default_value=2.6; n2.inputs['Detail'].default_value=3; n2.inputs['Distortion'].default_value=1.2; m.l(mp.outputs[0],n2.inputs[0])
    sm_=m.math('MULTIPLY_ADD',n2.outputs[0],.28,n1.outputs[0]); cd=m.new('CameraData'); fade=m.new('MapRange'); fade.inputs[1].default_value=6; fade.inputs[2].default_value=160; fade.inputs[3].default_value=1; fade.inputs[4].default_value=.35; m.l(cd.outputs['View Distance'],fade.inputs[0])
    b=m.new('Bump'); b.inputs[1].default_value=.34; m.l(fade.outputs[0],b.inputs[0]); m.l(sm_,b.inputs['Height']); m.set(col=lin('#1d2a5c'),rough=.07,ior=1.33,spec=.5,normal=b.outputs[0],emit=lin('#1b2a66'),es=.10); return obj(mesh('su',v,[(0,1,2,3)],[m.m],False))
