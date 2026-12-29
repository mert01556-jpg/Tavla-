import sys;from PIL import Image
o,*f=sys.argv[1:];I=[Image.open(x).convert('RGB') for x in f];w=max(i.width for i in I);h=max(i.height for i in I);S=Image.new('RGB',(w*len(I),h))
for k,i in enumerate(I):S.paste(i,(k*w,0))
S.save(o)
