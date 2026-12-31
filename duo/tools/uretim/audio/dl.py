import json,subprocess,os,urllib.parse,sys
P={p['title']:p for p in json.load(open('pieces.json'))}
for n in sys.argv[1].split('|'):
    p=P[n]; f='dl/'+n.replace(' ','_').replace('/','')+'.mp3'
    if os.path.exists(f): continue
    r=subprocess.run(['curl','-sL','-m','60','-o',f,'-w','%{http_code} %{size_download}',p['url']],capture_output=True,text=True); print(n,r.stdout,p['license'])
