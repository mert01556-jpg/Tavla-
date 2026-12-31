import sys
from PIL import Image
t=sys.argv[1];ks=sys.argv[2].split(',');ims=[Image.open(f'shots/{t}-{k}.png') for k in ks];w,h=ims[0].size
o=Image.new('RGB',(w*len(ims),h))
for i,m in enumerate(ims):o.paste(m,(w*i,0))
if o.width>1700:o=o.resize((1700,int(1700*h/o.width)))
o.save('shots/s.png')
