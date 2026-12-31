import sys,os,json; sys.path.insert(0,os.path.dirname(__file__)); from defs import *
D='/tmp/duo-uretim/dedektif/out'; W='web/assets/games/detective/'
import random
from PIL import Image
def size(p): 
    with Image.open(W+p) as i: return i.size
sc={}
for i,t in rows(SCENES):
    j=f'{D}/sc/{i}.json'; e=dict(img=f'scenes/{i}.webp',w=2400,h=1350,title=t)
    if i in UV: e['uv']=f'scenes/{i}-uv.webp'
    if os.path.exists(j): 
        J=json.load(open(j)); e.update(J)
        for a in e['anchors']: a['s']=round(min(.70,max(.40,a['s']*1.38)),2)
    else:
        r=random.Random(i); e['gecici']=True; e['anchors']=[dict(x=round(.04+.92*((k%8)+.5+r.uniform(-.3,.3))/8,3),y=round(.42+.17*(k//8)+r.uniform(-.05,.05),3),s=round(.4+.12*(k//8),2),rot=r.randint(-20,20),z=0,tag='zemin' if k>15 else 'masa' if k>7 else 'raf') for k in range(24)]; e['light']=dict(dir='sol',col='#ffd9a8',amb='#2a3560')
    sc[i]=e
it={}
for r in rows(ITEMS):
    i,n,wh,yer,tg,k=r; w,h=map(int,wh.split(',')); p=f'items/{i}.webp'
    if os.path.exists(W+p): w,h=size(p)
    e=dict(img=p,name=n,w=w,h=h)
    if k: e['close']=f'items/{i}-yakin.webp'
    e['tags']=[yer]+tg.split(); it[i]=e
pe={i:dict(sex=s,age=int(a),look=l,img={x:f'people/{i}-{x}.webp' for x in EXP}) for i,s,a,l in rows(PEOPLE)}
f=lambda n,d:f'export const {n}={{\n'+',\n'.join(f'{json.dumps(k)}:{json.dumps(v,ensure_ascii=False,separators=(",",":"))}' for k,v in d.items())+'\n};\n'
open(W+'manifest.js','w').write('// Dedektif sanat kitaplığı. Üretilen dosya: elle düzenlemeyin. Açıklama: docs/DEDEKTIF_SANAT.md\n// img yolları assets/games/detective/ köküne göredir.\n'+f('scenes',sc)+f('items',it)+f('people',pe))
miss=[p for d in(sc,it) for e in d.values() for p in(e['img'],e.get('uv'),e.get('fg'),e.get('close')) if p and not os.path.exists(W+p)]+[p for e in pe.values() for p in e['img'].values() if not os.path.exists(W+p)]
print(len(sc),len(it),sum('close' in e for e in it.values()),len(pe),'eksik',len(miss)); 
if '-v' in sys.argv: print(miss)
