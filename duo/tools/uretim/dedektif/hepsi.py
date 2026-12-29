import sys; from PIL import Image,ImageDraw
sys.path.insert(0,'.'); from defs import *
A='web/assets/games/detective/scenes/'; ids=[r[0] for r in rows(SCENES)]
if len(sys.argv)>3: ids=[i for i in ids if i in UV]; suf='-uv'
else: suf=''
a,b=int(sys.argv[1]),int(sys.argv[2]); L=ids[a:b]; W=960;H=540
S=Image.new('RGB',(W*2,H*-(-len(L)//2))); d=ImageDraw.Draw(S)
for i,f in enumerate(L):
    S.paste(Image.open(A+f+suf+'.webp').convert('RGB').resize((W,H)),(W*(i%2),H*(i//2))); d.text((W*(i%2)+6,H*(i//2)+4),f,fill='yellow')
S.save(f'../cache/h{a}{suf}.png')
