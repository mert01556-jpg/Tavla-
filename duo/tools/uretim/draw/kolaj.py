import sys; from PIL import Image
o=sys.argv[1]; fs=sys.argv[2:]; ims=[Image.open(f).convert('RGB') for f in fs]; h=900; ims=[i.resize((int(i.width*h/i.height),h),Image.LANCZOS) for i in ims]
W=sum(i.width+8 for i in ims); c=Image.new('RGB',(W,h),'#888'); x=0
for i in ims: c.paste(i,(x,0)); x+=i.width+8
c.save(o)
