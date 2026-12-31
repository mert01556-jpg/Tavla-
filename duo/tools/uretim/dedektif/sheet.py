from t2 import *
from PIL import Image,ImageDraw
import glob
k=sys.argv[1]; res=230; L=[]
B=dict(sex='k',age=30,skin='#e8b08c',tex='young_caucasian_female',brow=10,hairc='#6b4028',outfit='female_casualsuit01',outfitc='#53688c'); M=dict(sex='e',age=40,skin='#dba27c',tex='middleage_caucasian_male',brow=1,hairc='#4a3024',hair='short04',outfit='male_casualsuit01',outfitc='#53688c')
if k=='hair': L=[(h,{**B,'hair':h}) for h in [os.path.basename(p)[5:-5] for p in sorted(glob.glob(mh.A+'proxies/hair_*'))]]
if k=='outfit': L=[(h,{**(B if ('female' in h or 'dress' in h or 'kimono' in h or 'tunic' in h) else M),'outfit':h,'outfitc':None,'H':5.6,'cy':-.9}) for h in [os.path.basename(p)[7:-5] for p in sorted(glob.glob(mh.A+'proxies/outfit_*'))]]
if k=='brow': L=[(str(h),{**B,'hair':'ponytail01','brow':h,'H':2.2,'cy':.6}) for h in range(1,13)]+[('m%d'%h,{**M,'brow':h,'H':2.2,'cy':.6}) for h in range(1,13)]
ims=[]
for n,sp in L:
    try:
        sc=reset(); I=build(sp,'normal'); stage(sc,I,res,6); p=D+'/cache/s'+k; render(sc,p+'.exr'); im=grade(p+'.exr',None); bg=Image.new('RGBA',im.size,(30,36,78,255)); bg.alpha_composite(im); ImageDraw.Draw(bg).text((4,4),n,fill='white'); ims.append(bg.convert('RGB'))
    except Exception as e: print('ERR',n,repr(e),flush=True)
c=8; r=-(-len(ims)//c); S=Image.new('RGB',(c*res,r*res)); [S.paste(i,((j%c)*res,(j//c)*res)) for j,i in enumerate(ims)]; S.save(D+f'/cache/sheet_{k}.png')
