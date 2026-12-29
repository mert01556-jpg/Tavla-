import sys,os;from PIL import Image
O='/tmp/duo-uretim/wheel/out/'
im=[Image.open(O+n+'_v.png') for n in sys.argv[2:]]; h=420; im=[i.resize((int(i.width*h/i.height),h)) for i in im]
W=sum(i.width for i in im); s=Image.new('RGB',(W,h)); x=0
for i in im: s.paste(i,(x,0)); x+=i.width
s.save(O+sys.argv[1])
