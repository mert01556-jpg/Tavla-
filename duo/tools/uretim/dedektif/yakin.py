import sys,glob,os; from PIL import Image,ImageDraw
A='web/assets/games/detective/items/'; k=sys.argv[1]; a,b=map(int,sys.argv[2].split(':')); W=int(sys.argv[3]); N=int(sys.argv[4])
L=sorted(f for f in glob.glob(A+'*.webp') if f.endswith('-yakin.webp')==(k=='y')); print(len(L)); L=L[a:b]; S=Image.new('RGB',(W*N,W*-(-len(L)//N)),(58,54,82)); d=ImageDraw.Draw(S)
for i,f in enumerate(L):
    im=Image.open(f).convert('RGBA'); im.thumbnail((W-8,W-20)); x,y=i%N*W,i//N*W; S.paste(im,(x+(W-im.width)//2,y+(W-14-im.height)//2),im); d.text((x+4,y+W-13),os.path.basename(f)[:-5].replace('-yakin','')+f' {os.path.getsize(f)//1024}',fill=(255,240,200))
S.save('../cache/yakin.png')
