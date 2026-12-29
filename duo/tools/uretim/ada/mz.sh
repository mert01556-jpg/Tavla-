../venv/bin/python - "$@" <<'P'
import sys
from PIL import Image
a=[Image.open(f'shot/{n}.png').convert('RGB') for n in sys.argv[1:]]
w=sum(i.width for i in a); o=Image.new('RGB',(w,a[0].height)); x=0
for i in a: o.paste(i,(x,0)); x+=i.width
o.save('shot/m.png')
P
