import json,sys,urllib.request,os,ssl
def J(u): return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'asset-fetch/1.0'})))
def dl(u,p):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    if os.path.exists(p): return
    open(p,'wb').write(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'asset-fetch/1.0'})).read())
for a in sys.argv[1:]:
    k,n=a.split(':'); f=J('https://api.polyhaven.com/files/'+n)
    if k=='m':
        g=f['gltf']['1k']['gltf']; dl(g['url'],f'ph/{n}/{n}.gltf')
        for r,v in g['include'].items(): dl(v['url'],f'ph/{n}/{r}')
    elif k=='t':
        for m in ['Diffuse','nor_gl','Rough','Displacement']:
            if m in f: dl(f[m]['2k']['jpg']['url'],f'ph/{n}/{m}.jpg')
    elif k=='h': dl(f['hdri']['1k']['hdr']['url'],f'ph/{n}.hdr')
    print(a,'ok')
