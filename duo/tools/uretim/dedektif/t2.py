from build import *
import time
def test(L,exps=('normal',),res=440,spp=16,out='m'):
    ims=[]
    from PIL import Image
    for n,sp in L:
        for e in exps:
            t=time.time(); sc=reset(); I=build(sp,e); stage(sc,I,res,spp); p=D+f'/cache/t_{n}_{e}'; render(sc,p+'.exr'); im=grade(p+'.exr',None); bg=Image.new('RGBA',im.size,(30,36,78,255)); bg.alpha_composite(im); ims.append(bg); print(n,e,round(time.time()-t,1),flush=True)
    c=min(4,len(ims)) if len(exps)==1 else len(exps); r=-(-len(ims)//c); M=Image.new('RGB',(c*res,r*res)); [M.paste(i.convert('RGB'),((k%c)*res,(k//c)*res)) for k,i in enumerate(ims)]; M.save(D+f'/cache/{out}.png')
if __name__=='__main__':
    A=dict(sex='e',age=45,weight=.55,skin='#dba27c',tex='middleage_caucasian_male',hair='short02',hairc='#3a2820',brow=1,outfit='male_elegantsuit01',outfitc='#3b4a63',extra=[('glasses',{}),('mustache',{})])
    B=dict(sex='k',age=28,skin='#eab694',tex='young_caucasian_female',hair='ponytail01',hairc='#5a3322',brow=4,outfit='toigo_female_suit',outfitc='#8a3040',eye='#4f7a4a',extra=[('earring',{}),('scarf',{'col':'#3f8fa0'})])
    C=dict(sex='e',age=68,weight=.6,skin='#d99a72',tex='old_caucasian_male',hair='short02',hairc='#d8d4cc',hairfit=lambda V,I:EX.pressed(.42)(V,I),brow=6,outfit='male_casualsuit01',outfitc='#26406b',extra=[('beard',dict(col='#e4e0d8',length=.42,n=14000)),('beanie',{})])
    E_=dict(sex='k',age=30,skin='#e8b08c',tex='young_caucasian_female',brow=2,outfit='female_casualsuit01',outfitc='#53688c',extra=[('hijab',{})])
    test([('A',A),('B',B),('C',C),('E',E_)])
