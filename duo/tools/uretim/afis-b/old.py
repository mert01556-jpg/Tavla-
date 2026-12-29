# old.py scene q : runs an existing scene source with the banner camera
from kitb import *; import re
n,q=sys.argv[1:3]; sys.argv=[n,q]; s=open(f'{S}/art/src/sc_{n}.py').read(); s=re.sub(r'^from (kit2|bird|kit) import \*','from kitb import *',s,flags=re.M); exec(compile(s,n,'exec'),{'__name__':'__main__'})
