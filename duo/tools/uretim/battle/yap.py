import sys; from PIL import Image
o=sys.argv[1]; fs=sys.argv[2:]; w=[Image.open(f) for f in fs]; W=sum(i.width for i in w)+6*len(w); im=Image.new('RGB',(W,max(i.height for i in w)),(40,40,40)); x=0
for i in w: im.paste(i,(x,0)); x+=i.width+6
im.save(o)
