from ort import *
import os
sc=reset(); samp=int(sys.argv[1]); px=int(sys.argv[2]); only=sys.argv[3] if len(sys.argv)>3 else ''; sc.cycles.samples=samp
def grain(name,c1,c2,sx=2.2,sy=26,rough=.34,coat=.35,bump=.06,sss=0,emit=None):
    m=M(name); tc=m.new('TexCoord'); mp=m.new('Mapping'); mp.inputs['Scale'].default_value=(sy,sx,3); m.link(tc.outputs['Object'],mp.inputs[0]); n=m.new('TexNoise'); n.inputs['Scale'].default_value=1.0; n.inputs['Detail'].default_value=6; n.inputs['Distortion'].default_value=.5; m.link(mp.outputs[0],n.inputs[0]); r=m.new('ValToRGB'); e=r.color_ramp.elements; e[0].position=.32; e[1].position=.70; e[0].color=(*lin(c1),1); e[1].color=(*lin(c2),1); m.link(n.outputs[0],r.inputs[0]); m.set(col=r.outputs[0],rough=rough,coat=coat,sss=sss)
    b=m.new('Bump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=.02; m.link(n.outputs[0],b.inputs['Height']); m.link(b.outputs[0],m.b.inputs['Normal']); return m.m
SK=dict(
 fildisi=(grain('f1','#f3dcae','#fff0d2',1.1,7,.27,.5,.02,.10),grain('f2','#a8702c','#d9a354')),
 bambu=(grain('b1','#c98f42','#ecc37c',1.4,30,.36,.3,.10),grain('b2','#6e4219','#9c6428')),
 gece=(grain('g1','#141b3e','#232c60',2.0,3,.16,.9,.01),grain('g2','#b8842f','#f0c25e',rough=.22)),
 gul=(grain('r1','#f2b3c2','#ffe0e4',2.0,3.4,.20,.7,.01,.15),grain('r2','#a8505e','#cf7d85')))
EN=dict(A=mat('ea',(.02,.42,.72),.22,coat=.7,emit=(.05,.55,.9),es=.22),B=mat('eb',(.80,.07,.30),.22,coat=.7,emit=(.95,.12,.4),es=.20),N=mat('en',(.16,.07,.025),.4,coat=.3))
gold=mat('gold',(1.0,.64,.22),.22,metal=1,coat=.3); ALT=mat('altin',(1.0,.60,.16),.20,metal=1,coat=.6)
W=.93
def tas(sk,yan,arka):
    top,mid=SK[sk] if sk!='altin' else (ALT,SK['fildisi'][1]); ob=[]
    if arka: top,mid=mid,top
    ob.append(box(W,W*KY,.13,EN[yan],(0,0,0),bv=.05,seg=5)); ob.append(box(W-.012,(W-.012)*KY,.12,mid,(0,0,.105),bv=.02,seg=2)); ob.append(box(W,W*KY,.27,top,(0,0,.19),bv=.075,seg=7))
    if arka: # kakma kalp ve ince çerçeve
        h=heart(.21,.05,EN[yan],(0,.0,.455),(0,0,0)); h.scale[1]*=KY; ob.append(h); r=[(x,y*KY) for x,y in rrect(.70,.70,.13,6)]; ob.append(tube([(x,y,.459) for x,y in r],.012,gold,cyclic=True,smooth=False))
    return ob
area((-3.4,3.8,6.5),2.6,(1,.90,.74),330); area((2.8,-3.5,4),3.5,(1,.80,.62),46); area((-4,-1,2.4),2,(.25,.65,1),42); area((4,.5,2.4),2,(1,.3,.6),40); world('#c8b8b0',.40)
cam(1.36,1.36,px,0,0,.30); png(sc,look='None',ex=float(os.environ.get('EX','-.25')),vt='Standard')
for sk in('fildisi','bambu','gece','gul','altin'):
    for yan in('A','B','N'):
        for arka in(0,1):
            k=f'{sk}-{yan}{"r" if arka else ""}'
            if (yan=='N')!=(sk=='altin') and not(yan=='N' and 0): 
                if not (sk=='altin'): continue
            if sk=='altin' and arka: continue
            if only and only not in k: continue
            ob=tas(sk,yan,arka); go(sc,f'{O}/t-{k}.png')
            for o in ob: bpy.data.objects.remove(o)
