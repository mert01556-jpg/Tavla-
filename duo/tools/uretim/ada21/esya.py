# Taşınabilir eşya kataloğu (mobilya, çit, tarla ürünü, hayvan yemliği…): her model kendi merkezinde, ışığı kendi içinde pişer.
# Kullanım: python esya.py <katalog.py> <çalışma klasörü>;  node paketle.mjs <çalışma> <çıktı> <node_modules> --esya <ad>  →  <çıktı>/<ad>.bin
# katalog.py: ESYA = {'ad': (kit.G ya da işlev, {'ad':'Görünen ad', 'engel':0|{'r':..}|{'w':..,'d':..}, 'otur':[...]})}. Işık ve oturaklar modelin g.light/g.seat çağrılarından alınır.
import sys, os, json, importlib.util, numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from isin import Sahne
s=importlib.util.spec_from_file_location('katalog',sys.argv[1]); k=importlib.util.module_from_spec(s); s.loader.exec_module(k); OUT=sys.argv[2]+'/ham'; os.makedirs(OUT,exist_ok=True); D={}; oz={}
for ad,(g,o) in k.ESYA.items():
    g=g() if callable(g) else g; L=g.ham(); T=[q['V'][q['F']] for q in L if q is not None]; y0=min(t[...,1].min() for t in T); a=max(t[...,0].max()-t[...,0].min() for t in T)+1; yr=np.array([[[-a,y0-.01,-a],[-a,y0-.01,a],[a,y0-.01,a]],[[-a,y0-.01,-a],[a,y0-.01,a],[a,y0-.01,-a]]])
    S=Sahne(np.concatenate(T+[yr]),np.ones(sum(map(len,T))+2),.3)
    for i,p in enumerate(L):
        if p is None: continue
        t=S.pisir(p['V'],p['N'],[(0,1,0)],32,.8,1,.02,.015); ao=np.where(p['M'][:,1]>.05,1,(.25+.75*t[:,0])*p['M'][:,3]); n=f'{ad}.{"ky"[i]}'
        for q,v in dict(V=p['V'],N=p['N'],C=np.c_[p['C'],ao],M=p['M'],U=p['U'],S=np.ones((len(p['V']),4))).items(): D[f'{n}/{q}']=np.asarray(v,np.float32)
        D[f'{n}/F']=p['F'].astype(np.uint32)
    oz[ad]={**o,**({'isik':[list(l) for l in g.lights]} if g.lights else {}),**({'otur':[list(map(float,x)) for x in g.seats]} if g.seats else {})}; print(ad,sum(len(t) for t in T),'üçgen')
lst=[]
for q,v in D.items(): v.tofile(f'{OUT}/{q.replace("/","_")}.bin'); lst.append([q,str(v.dtype),list(v.shape)])
json.dump(dict(liste=lst,esya=oz),open(OUT+'/veri.json','w'),ensure_ascii=False)
