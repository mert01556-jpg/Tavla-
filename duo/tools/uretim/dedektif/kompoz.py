import sys,json,os,random
from PIL import Image,ImageDraw,ImageChops
W='web/assets/games/detective/'; from defs import *
id=sys.argv[1]; J=json.load(open(f'../out/sc/{id}.json')); B=Image.open(W+f'scenes/{id}.webp').convert('RGBA'); I={r[0]:r for r in rows(ITEMS)}; L=[i for i in I if os.path.exists(W+f'items/{i}.webp')]; r=random.Random(3); r.shuffle(L); fgp=W+f'scenes/{id}-fg.webp'
A=sorted(J['anchors'],key=lambda a:a['y']); P=[]
def koy(a,i):
    im=Image.open(W+f'items/{i}.webp').convert('RGBA'); s=min(.70,max(.40,a['s']*1.38)); im=im.resize((max(1,int(im.size[0]*s)),max(1,int(im.size[1]*s))),Image.LANCZOS); duz=I[i][3]=='duz'
    if duz: im=im.rotate(-a['rot'],expand=True,resample=Image.BICUBIC)
    c=tuple(int(a['c'][k:k+2],16) for k in(1,3,5)); rgb=ImageChops.multiply(im.convert('RGB'),Image.new('RGB',im.size,c)); rgb.putalpha(im.getchannel('A')); x,y=a['x']*2400,a['y']*1350; B.alpha_composite(rgb,(max(0,int(x-im.size[0]/2)),max(0,int(y-(im.size[1]/2 if duz else im.size[1]))))); P.append((x,y,i))
kul=set()
for z in(1,0):
    for a in A:
        if a['z']!=z: continue
        K=[i for i in L if i not in kul and (a['tag']!='duvar' or 'belge' in I[i][4])]
        if K: kul.add(K[0]); koy(a,K[0])
    if z and os.path.exists(fgp): B.alpha_composite(Image.open(fgp).convert('RGBA').resize(B.size))
if len(sys.argv)>2:
    d=ImageDraw.Draw(B)
    for x,y,i in P: d.ellipse((x-60,y-60,x+60,y+60),outline=(90,255,160,255),width=4); d.text((x+40,y-50),i,fill='white')
B.convert('RGB').resize((1600,900),Image.LANCZOS).save('../cache/kompoz.png'); print(len(A),sorted(round(a['s'],2) for a in A))
