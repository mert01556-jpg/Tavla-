import requests,sys,os,concurrent.futures as cf
root=sys.argv[1]; s=requests.Session(); s.headers['User-Agent']='art-pipeline/1.0'
def get(url,p):
    if os.path.exists(p) and os.path.getsize(p)>0: return
    os.makedirs(os.path.dirname(p),exist_ok=True)
    for t in range(4):
        try:
            r=s.get(url,timeout=90); r.raise_for_status(); open(p,'wb').write(r.content); return
        except Exception as e: err=e
    print('FAIL',url,err)
def model(n):
    try:
        f=s.get('https://api.polyhaven.com/files/'+n,timeout=60).json()['gltf']['1k']['gltf']
        d=f'{root}/m/{n}/'
        get(f['url'],d+n+'.gltf')
        for k,v in f['include'].items():
            assert '..' not in k; get(v['url'],d+k)
        print('ok',n,sum(v['size'] for v in f['include'].values())//1024,flush=True)
    except Exception as e: print('ERR',n,repr(e),flush=True)
def tex(n,res='1k'):
    try:
        f=s.get('https://api.polyhaven.com/files/'+n,timeout=60).json()
        for key in ('Diffuse','nor_gl','Rough','Displacement','arm'):
            if key in f and res in f[key]:
                e='jpg' if 'jpg' in f[key][res] else 'png'
                get(f[key][res][e]['url'],f'{root}/t/{n}/{key}.{e}')
        print('okt',n,flush=True)
    except Exception as e: print('ERR',n,repr(e),flush=True)
M=sys.argv[2].split(','); T=sys.argv[3].split(',')
with cf.ThreadPoolExecutor(8) as x:
    for m in M:
        if m: x.submit(model,m)
    for t in T:
        if t: x.submit(tex,t)
