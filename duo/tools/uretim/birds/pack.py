from PIL import Image
import json,os
A='/tmp/duo-uretim/birds/out/';S='/tmp/duo-uretim/birds/out/';D='web/assets/games/birds/'
def L(p):return Image.open(p).convert('RGBA')
def bb(im,t=30):return im.getchannel('A').point(lambda v:255 if v>t else 0).getbbox()
def uni(ims):
    b=[bb(i) for i in ims];return (min(x[0] for x in b),min(x[1] for x in b),max(x[2] for x in b),max(x[3] for x in b))
def rs(im,w):return im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
it=[]
for i in range(3):
    im=L(A+f'spike{i}.png');b=bb(im,40);it.append((f'spike{i}',rs(im.crop((0,0,im.width,b[3])),220)))
for i,w in((0,520),(1,520),(2,420)):it.append((f'boss{i}',rs(L(A+f'boss{i}.png'),w)))
it.append(('ring',rs(L(A+'ring.png'),380)))
for i in range(3):
    im=L(A+f'clus{i}.png');b=bb(im,40);it.append((f'clus{i}',rs(im.crop((0,b[1],im.width,im.height)),270)))
it+=[('heart',rs(L(A+'heart.png'),260)),('core',rs(L(A+'core.png'),260))]
B=[L(S+f'bird{i}.png') for i in range(16)];b=uni(B);print('bird',b)
for i in range(16):it.append((f'bird{i}',rs(B[i].crop(b),220)))
B=[L(S+f'bat{i}.png') for i in range(8)];b=uni(B)
for i in range(8):it.append((f'bat{i}',rs(B[i].crop(b),170)))
B=[L(S+f'queen{i}.png') for i in range(6)];b=uni(B)
for i in range(6):it.append((f'queen{i}',rs(B[i].crop(b),380)))
for n,w in(('fun',230),('pad',280),('rock0',300),('rock1',300),('prism',170),('head',420),('seg',190),('fboss',480)):
    im=L(S+n+'.png');it.append((n,rs(im.crop(bb(im)),w)))
im=L(S+'wall.png');b=bb(im);it.append(('wall',rs(im.crop((b[0],0,b[2],im.height)),150)))
W=2048;it.sort(key=lambda a:-a[1].height);pos={}
# basit raf + boşluk doldurma (skyline)
sky=[0]*(W//4)
for n,im in it:
    w=(im.width+9)//4;h=im.height+6;best=None
    for x in range(0,len(sky)-w+1):
        y=max(sky[x:x+w])
        if best is None or y<best[0]:best=(y,x)
    y,x=best
    for k in range(x,x+w):sky[k]=y+h
    pos[n]=(x*4+2,y+2,im)
Hh=(max(sky)+15)//16*16;at=Image.new('RGBA',(W,Hh),(0,0,0,0));uv={}
for n,(x,y,im) in pos.items():at.paste(im,(x,y));uv[n]=[round((x+.5)/W,5),round((y+.5)/Hh,5),round((x+im.width-.5)/W,5),round((y+im.height-.5)/Hh,5),im.width,im.height]
at.save(D+'atlas.webp',quality=84,method=6,alpha_quality=90);json.dump(uv,open(D+'atlas.json','w'),separators=(',',':'))
for n in('far','mid','ceil','floor'):
    os.system(f'cp web/assets/games/wave/{n}.webp {D}')
print(at.size);os.system('ls -la '+D)
