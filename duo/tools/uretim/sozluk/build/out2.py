import json,re,os,sys,pickle,math,collections,glob
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
from lists import *
DL=H+'/../dl/'; F=pickle.load(open(H+'/fr.pkl','rb'))[0]
A=set('abcçdefgğhıijklmnoöprsştuüvyzqwx ')
AY=set(open(H+'/ayip.txt',encoding='utf8').read().split())
def fr(w): return 10**F[w] if w in F else 0
def rk(ph):  # 0-9
    t=ph.split(); v=min((math.log10(fr(x))+7)/3.4 if fr(x) else 0 for x in t); v=max(0,min(1,v))
    if len(t)>1: v*=.8**(len(t)-1)
    return round(v*9)
out={}
# --- isim
N=json.load(open(DL+'x_turkish-names/package/names.json',encoding='utf8'))
Y=[w for l in open(H+'/isim/isim_yaygin.txt',encoding='utf8') for w in l.split() if not w.endswith('_')]
G={}
for n,g in N.items():
    w=low(n).strip()
    if set(w)<=A and 2<=len(w)<=20 and w not in AY: G[w]=g if w not in G else ('U' if G[w]!=g else g)
yok=[w for w in Y if w not in G]; print('yaygın olup listede olmayan',yok)
el={'eymen':'E','ecrin':'K'}
for w in yok: G[w]=el.get(w,'U')
YS=set(Y); out['isim']=[f"{9 if w in YS else min(6,rk(w))}{g}{w}" for w,g in sorted(G.items()) if w[0]!='ğ']
# --- sehir
D=DL+'x_turkey-neighbourhoods/package/src/data/'
names=json.load(open(D+'cityNamesByCode.json',encoding='utf8')); dist=json.load(open(D+'districtsByCityCode.json',encoding='utf8'))
sh={}
for c,n in names.items(): sh[low(n)]=(9,'il',[])
nd=0
for c,ds in dist.items():
    for d in ds:
        w=low(d if isinstance(d,str) else d.get('name'))
        w=re.sub(r'[^\w ]','',w)
        if w=='merkez': continue
        nd+=1
        if w not in sh: sh[w]=(6,'ilçe:'+low(names[c]),[])
        elif sh[w][1].startswith('ilçe'): sh[w]=(6,sh[w][1]+','+low(names[c]),[])
al={'şanlıurfa':['urfa'],'gaziantep':['antep'],'kahramanmaraş':['maraş'],'afyonkarahisar':['afyon'],'mersin':['içel'],'hatay':['antakya'],'kocaeli':['izmit'],'sakarya':['adapazarı']}
for k,v in al.items(): sh[k][2].extend(x for x in v if x not in sh)
print('il+ilçe',len(sh),nd)
for e in read('sehir_ek'):
    e=[a for a in e if a not in sh or a==e[0]]
    if e[0] in sh: sh[e[0]][2].extend(e[1:]); continue
    ada='türk' if False else 'dünya'
    sh[e[0]]=(max(3,min(8,rk(e[0])+1)),ada,e[1:])
seen={x for k,v in sh.items() for x in [k]+v[2]}
fo=str.maketrans('çğıöşü','cgiosu'); seenf={x.translate(fo) for x in seen}
geo=json.load(open(DL+'x_geo/geonamescache/data/cities15000.json',encoding='utf8')); add=0
import unicodedata
for g in sorted(geo.values(),key=lambda g:-g['population']):
    if g['population']<150000: break
    w=''.join(ch for ch in unicodedata.normalize('NFD',g['name'].replace('ß','ss').replace('ø','o').replace('ł','l').replace('Ł','L')) if not unicodedata.combining(ch)).lower().replace('-',' ').replace("'",'')
    w=re.sub(r' (city|shi)$','',w)
    if not set(w)<=A or len(w)<3 or len(w)>18 or w.translate(fo) in seenf: continue
    seenf.add(w); sh[w]=(1,'dünya',[]); add+=1
sh['yenipazar']=(6,sh['yenipazar'][1],[]); print('geonames',add)
out['sehir']=[f"{r}{w}{''.join('='+x for x in a)}|{t}" for w,(r,t,a) in sh.items()]
# --- ulke
U=read('ulke_ek'); us={x for e in U for x in e}
tr=json.load(open(DL+'x_i18n-iso-countries/package/langs/tr.json',encoding='utf8'))['countries']; eks=[]
for v in tr.values():
    for x in (v if isinstance(v,list) else [v]):
        w=re.sub(r' +',' ',re.sub(r'[^\w ]',' ',low(x))).strip()
        if w not in us and set(w)<=A: eks.append(w); us.add(w)
print('iso ek',len(eks),eks)
out['ulke']=[f"{max(3,min(9,rk(e[0])+3))}{'='.join(e)}" for e in U]+['1'+w for w in eks if len(w)<28]
T0=str.maketrans('çğıöşü','cgiosu'); dz=lambda x:x.translate(T0).replace(' ','')
def hx(p):
    d={}
    for l in open(p,encoding='utf8'):
        l=l.strip()
        if not l or l[0]=='#': continue
        c,r=l.split(':',1); d.setdefault(c,[]).append([x.strip() for x in r.split('=')])
    return d
DZ=hx(H+'/isim/duzelt.txt'); AYRI={'masa','kase','gonye','tarkan'}
def birlestir(c,E):
    E=[list(e) for e in E]
    sil={x[0] for x in DZ.get(c,[]) if len(x)==1}
    E=[[a for a in e if a not in sil] for e in E]; E=[e for e in E if e]
    G=[]; ix={}
    for e in [x for x in DZ.get(c,[]) if len(x)>1]+E:   # düzeltmeler önce: ilk ad onların dediği olur
        hit=None
        for a in e:
            k=dz(a)
            if k in ix and k not in AYRI: hit=ix[k]; break
        if hit is None: hit=len(G); G.append([])
        for a in e:
            if a not in G[hit]: G[hit].append(a)
            ix.setdefault(dz(a),hit)
    if c=='unlu':
        G=[g for g in G if g]; cok={}
        for i,g in enumerate(G):
            for a in g:
                if ' ' in a: cok.setdefault(dz(a.split()[-1]),set()).add(i)
        for i,g in enumerate(G):
            if len(g)>=1 and all(' ' not in a for a in g):
                t=[j for a in g for j in cok.get(dz(a),()) if j!=i]
                if len(set(t))==1: G[t[0]].extend(a for a in g if a not in G[t[0]]); g.clear()
    return [g for g in G if g]
for c in('hayvan','bitki','esya','yemek','meslek','unlu','film'):
    E=birlestir(c,read(c)); r=[]
    for e in E:
        k=rk(e[0]); 
        if c in('unlu','film'): k=max(3,min(9,k+4))
        elif ' ' in e[0]: k=max(2,k)
        else: k=max(3,min(9,k+2))
        r.append(f"{k}{'='.join(e)}")
    out[c]=r
for c,r in out.items():
    cnt=collections.Counter(x.lstrip('0123456789')[(1 if c=='isim' else 0)] for x in r); print(c,len(r),' '.join(f'{l}{cnt[l]}' for l in 'abcçdefghıijklmnoöprsştuüvyz'))
s=json.dumps({k:'\n'.join(v) for k,v in out.items()},ensure_ascii=False,separators=(',',':'))
open(H+'/isim.json','w',encoding='utf8').write(s); import gzip; print(len(s.encode()),len(gzip.compress(s.encode())))
# --- çark
ck=[];cat='';sn=set(); cik={l.strip().lower() for l in open(H+'/cark/cark_cikar.txt',encoding='utf8')}
up=lambda s:s.replace('i','İ').replace('ı','I').upper()
for l in open(H+'/cark/cark.txt',encoding='utf8'):
    l=l.strip()
    if not l: continue
    if l[0]=='@': cat=l[1:]; continue
    n=len(re.sub(r'[^\w]','',l))
    if l.lower() in cik or n<8 or n>40: 
        if l.lower() not in cik: print('kısa/uzun',l); 
        continue
    t=up(l.translate(CIRC)); bad=set(t)-set(up('abcçdefgğhıijklmnoöprsştuüvyz')+' ’')
    if bad: print('HARF',l,bad); continue
    if t in sn: print('yinelenen',l); continue
    sn.add(t); ck.append({'k':cat,'t':t,**({'y':l} if l.translate(CIRC)!=l else {})})
print('çark',len(ck),collections.Counter(c['k'] for c in ck), max(max(len(w) for w in c['t'].split()) for c in ck))
for i,c in enumerate(ck): c['id']=i+1
# --- çizim
cz=open(H+'/cark/cizim.txt',encoding='utf8').read(); Z={};sz=set()
for b in cz.split('@')[1:]:
    n,r=b.split('\n',1); L=[]
    for x in re.split(r'[,\n]',r):
        x=x.strip()
        if not x: continue
        t=x.translate(CIRC)
        if set(t)-set('abcçdefgğhıijklmnoöprsştuüvyz '): print('çizim harf',x); continue
        if t in sz: print('çizim yinelenen',x); continue
        sz.add(t); L.append({'t':t,**({'y':x} if x!=t else {})})
    Z[n]=L
print({k:len(v) for k,v in Z.items()}, max(len(x['t']) for v in Z.values() for x in v))
json.dump(ck,open(H+'/cark.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':')); json.dump(Z,open(H+'/cizim.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
