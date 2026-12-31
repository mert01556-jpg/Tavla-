import json,glob,os; from PIL import Image,ImageDraw
A='web/assets/games/detective/scenes/'; T=[]
for f in sorted(glob.glob('../out/sc/*.json')):
    i=os.path.basename(f)[:-5]; 
    if not os.path.exists(A+i+'.webp'): continue
    d=json.load(open(f)); im=Image.open(A+i+'.webp').convert('RGB')
    for n,a in enumerate(d['anchors']):
        if a['tag']=='duvar':
            x,y=int(a['x']*2400),int(a['y']*1350); c=im.crop((x-150,y-150,x+150,y+150)).resize((220,220)); q=ImageDraw.Draw(c); q.ellipse((95,95,125,125),outline=(255,0,0),width=3); q.text((4,4),f'{i} {n}',fill=(255,255,0)); T.append(c)
S=Image.new('RGB',(220*8,220*-(-len(T)//8))); [S.paste(c,(k%8*220,k//8*220)) for k,c in enumerate(T)]; S.save('../cache/duvar.png'); print(len(T))
