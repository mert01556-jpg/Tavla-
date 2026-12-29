import sys; from PIL import Image
o=sys.argv[1]; I=[Image.open(f).convert('RGB') for f in sys.argv[2:]]; h=844; I=[i.resize((round(i.width*h/i.height),h)) if i.height>h else i for i in I]; W=sum(i.width for i in I)+6*len(I); c=Image.new('RGB',(W,h),(90,90,90)); x=0
for i in I: c.paste(i,(x,0)); x+=i.width+6
c.save(o)
