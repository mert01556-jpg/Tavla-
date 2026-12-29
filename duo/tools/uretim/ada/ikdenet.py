import re,glob,sys
g='web/js/'
have=set(re.findall(r'"([a-z0-9-]+)": ?"',open(g+'games/island/icons.js').read()))
have|=set(re.findall(r"['\"]?([a-z0-9-]+)['\"]?\s*:\s*['\"`]<?",open(g+'core/icons.js').read()))
use=set()
for f in glob.glob(g+'games/island/*.js'):
    s=open(f).read()
    use|=set(re.findall(r"(?:aic|icon)\('([a-z0-9-]+)'",s))|set(re.findall(r"ic: '([a-z0-9-]+)'",s))
s=open(g+'games/island/defter.js').read(); use|=set(re.findall(r"^\s*\['\w+', '[^']+', '([a-z0-9-]+)'",s,re.M))|set(re.findall(r"\], \['\w+', '[^']+', '([a-z0-9-]+)'",s))|set(re.findall(r"\w+: \['([a-z0-9-]+)', n",s))|set(re.findall(r"\d, '([a-z0-9-]+)', ",s))
print('EKSIK',sorted(use-have))
