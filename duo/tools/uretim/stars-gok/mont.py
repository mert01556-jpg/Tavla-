import sys; from PIL import Image
out=sys.argv[1]; ims=[Image.open(f).convert('RGB') for f in sys.argv[2:]]; h=1100; ims=[i.resize((int(i.width*h/i.height),h),Image.LANCZOS) for i in ims]; W=sum(i.width+8 for i in ims); o=Image.new('RGB',(W,h)); x=0
for i in ims: o.paste(i,(x,0)); x+=i.width+8
o.save(out,quality=88)
