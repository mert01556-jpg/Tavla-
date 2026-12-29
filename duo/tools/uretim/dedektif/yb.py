import sys; from PIL import Image
A='web/assets/games/detective/items/'; L=sys.argv[1].split(','); c=int(sys.argv[2]) if len(sys.argv)>2 else 3; W=1800//c
S=Image.new('RGB',(1800,W*-(-len(L)//c)),(58,50,82))
for i,n in enumerate(L):
  im=Image.open(A+n+'-yakin.webp').convert('RGBA'); im.thumbnail((W-10,W-10)); S.paste(im,(i%c*W+(W-im.width)//2,i//c*W+(W-im.height)//2),im)
S.save('/tmp/duo-uretim/dedektif/cache/yb.png')
