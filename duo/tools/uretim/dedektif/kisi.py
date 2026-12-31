import sys; from PIL import Image,ImageDraw
sys.path.insert(0,'.'); from defs import *
A='web/assets/games/detective/people/'; ids=[r[0] for r in rows(PEOPLE)]
W=230;L=ids; e=sys.argv[1]
S=Image.new('RGB',(W*8,(W+4)*7),(60,48,80)); d=ImageDraw.Draw(S)
for i,f in enumerate(L):
    k=e if e!='mix' else EXP[i%6]
    im=Image.open(A+f+'-'+k+'.webp').convert('RGBA').resize((W,W)); S.paste(im,(W*(i%8),(W+4)*(i//8)),im); d.text((W*(i%8)+4,(W+4)*(i//8)+2),f+' '+k,fill='white')
S.save(f'../cache/kisi_{e}.png')
