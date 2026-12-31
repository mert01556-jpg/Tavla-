# Zeyrek/Zemberek sözlüğü (Apache-2.0) + biçimbilim üreticisi → oynanabilir kelimeler
import pickle,collections,time,sys,json,os
from zeyrek import MorphAnalyzer, tr
from zeyrek.lexicon import RootLexicon
HERE=os.path.dirname(os.path.abspath(__file__))
rd=lambda f:[l.split('#')[0].strip() for l in open(os.path.join(HERE,f),encoding='utf8') if l.split('#')[0].strip()]
def toks(f): return {w for l in rd(f) for w in l.split()}
EKI=[w for l in rd('ek_isim.txt') for w in l.split() if not w.endswith('_')]; EKF=toks('ek_fiil.txt')
m=MorphAnalyzer(); L=RootLexicon.default_text_dictionaries(); it=L.items() if callable(L.items) else L.items
F,roots,plain=pickle.load(open(os.path.join(HERE,'fr.pkl'),'rb'))
A=set('abcçdefgğhıijklmnoöprsştuüvyz'); VOW='aeıioöuü'
nz=tr.normalize_circumflex
AYIP=toks('ayip.txt'); COP=toks('cop.txt'); EK=toks('ek.txt')
def g(i,ms):
    try: return {nz(a.word) for a in m.generate_from_item(i.id_,ms)}
    except ValueError: return set()
CASE=[['Dat'],['Acc'],['Loc'],['Abl'],['Gen'],['Ins']]
N=[[],['A3pl'],['P1sg'],['P2sg'],['P3sg'],['P1pl'],['P2pl'],['P3pl']]+CASE+[['A3pl']+c for c in CASE]+[[p]+c for p in('P1sg','P2sg','P3sg') for c in CASE]+[['A3pl',p] for p in('P1sg','P2sg','P3sg','P1pl','P2pl')]+[['P1pl']+c for c in CASE[:4]]+[['A3pl',p]+c for p in('P1sg','P2sg','P3sg') for c in CASE]
PER=['A1sg','A2sg','A1pl','A2pl','A3pl']
N+=[['P1pl']+c for c in CASE[4:]]+[['P2pl']+c for c in CASE]+[['P3pl']+c for c in CASE]+[['A3pl',p]+c for p in('P1pl','P2pl') for c in CASE]
N+=[l+['Loc','Rel'] for l in([],['A3pl'],['P1sg'],['P2sg'],['P3sg'],['P1pl'],['P2pl'])]+[l+['Loc','Rel','A3pl'] for l in([],['P1sg'],['P1pl'])]+[['Past'],['Narr'],['Cond'],['Zero','Pres','Cop']]
NADJ=[['Zero','Pres',p] for p in('A1sg','A2sg','A1pl','A2pl')]+[['Zero','Past',p] for p in('A1sg','A2sg','A1pl')]
V=[[],['Inf1'],['Neg','Inf1'],['Neg']]
for t in ('Past','Narr','Prog1','Aor','Fut','Desr','Neces'): V+= [[t]]+[[t,p] for p in PER]+[['Neg',t],['Neg',t,'A1sg']]
V+=[['Neg','Past',p] for p in PER]
V+=[['Imp','A3sg'],['Imp','A2pl'],['Imp','A3pl'],['Neg','Imp','A3sg'],['Neg','Imp','A2pl'],['Opt','A1sg'],['Opt','A1pl'],['Opt','A3sg'],['Neg','Opt','A1pl'],['Neg','Opt','A1sg'],
 ['AfterDoingSo'],['ByDoingSo'],['When'],['WithoutHavingDoneSo'],['AsLongAs'],['Neg','AfterDoingSo'],['Neg','ByDoingSo'],['PresPart'],['Neg','PresPart'],['PresPart','A3pl'],
 ['PastPart','P1sg'],['PastPart','P2sg'],['PastPart','P3sg'],['PastPart','P1pl'],['Inf1','Loc'],['Inf1','Abl'],['Able','Inf1'],['Able','Aor'],['Able','Aor','A1sg'],['Unable','Inf1'],['Unable','Aor'],['Unable','Aor','A1sg'],['Unable','Past'],['Aor','While'],['Prog1','While'],['Neg','Fut','A1sg'],['Able','Past'],['Able','Fut'],['Able','Prog1'],
 ['Inf2'],['Inf2','A3pl'],['Inf2','P1sg'],['Inf2','P2sg'],['Inf2','P3sg'],['Inf2','Dat'],['Inf2','Acc'],['Inf2','Loc'],['Inf2','Abl'],['Inf2','Gen'],['Inf2','Ins']]
KIP=('Prog1','Aor','Fut','Narr','Desr','Neces'); P6=[[]]+[[p] for p in PER]
for t in KIP:
    V+=[[t,'Past']+p for p in P6]+[['Neg',t]+p for p in P6 if p]+[['Neg',t,'Past']+p for p in P6]
    if t not in('Desr','Neces'): V+=[[t,'Cond']+p for p in P6]+[['Neg',t,'Cond']+p for p in P6]
    if t!='Desr' and t!='Narr': V+=[[t,'Narr'],['Neg',t,'Narr']]
V+=[['Past','Cond'],['Neg','Past','Cond'],['SinceDoingSo'],['Unable','ByDoingSo'],['Unable','AfterDoingSo']]
for e in('Able','Unable'):
    V+=[[e,t]+p for t in('Aor','Prog1','Past','Fut') for p in P6]+[[e,t,k]+p for t in('Aor','Prog1','Fut') for k in('Past','Cond') for p in P6[:3]]+[[e,'Desr']+p for p in P6]
    V+=[[e,'PresPart'],[e,'PastPart','P1sg'],[e,'PastPart','P3sg'],[e,'Inf2'],[e,'Inf2','P1sg'],[e,'Inf2','P3sg']]
PO=[[p] for p in('P1sg','P2sg','P3sg','P1pl','P2pl','P3pl')]
for n in([],['Neg']):
    V+=[n+['PresPart']+c for c in CASE]+[n+['PresPart','A3pl']+c for c in [[]]+CASE]
    for pt in('PastPart','FutPart'): V+=[n+[pt]+p+c for p in PO for c in [[]]+CASE]+[n+[pt,'A3pl']+p for p in PO[:5]]+[n+[pt,'A3pl']+p+c for p in PO[:3] for c in CASE[:2]]
    V+=[n+['Inf2']+p+c for p in PO for c in [[]]+CASE]+[n+['Inf2','A3pl']+c for c in CASE]
    V+=[n+['Inf2']+c for c in CASE]+[n+['Inf1','Ins'],n+['Inf1','Loc'],n+['Inf1','Abl']]
    V+=[n+['Opt',p] for p in PER]+[n+['When']]
att=lambda s:s in F or s in roots
def inlen(s): return 2<=len(s)<=15 and set(s)<=A
lem=set(); form={}   # form[s]=set(kök)
base=set()
def addf(s,k):
    if inlen(s): form.setdefault(s,set()).add(k)
def nouns(i,k,pre=()):
    comp=any(a.name=='CompoundP3sg' for a in i.attributes) and not pre
    for ms in (N+NADJ if i.primary_pos.name=='Adjective' and not pre or pre and pre[-1] in('With','Without') else N):
        for s in g(i,list(pre)+ms):
            if s.endswith('sinki') and 0: continue
            if comp and (s.startswith(k+'s') or s.startswith(k+'lar') or s.startswith(k+'ler') or s.startswith(k+'y') and 0): continue
            addf(s,k)
def verbs(i,k,pre=()):
    for ms in V:
        for s in g(i,list(pre)+ms): addf(s,k)
have={nz(i.lemma) for i in it if i.secondary_pos.name not in('ProperNoun','Abbreviation')}
yeni=[w for w in EKI+sorted(EKF) if w not in have]
BIL=[('böceği','böcek'),('balığı','balık'),('kuşu','kuş'),('çiçeği','çiçek'),('kurbağası','kurbağa'),('aygırı','aygır'),('kestanesi','kestane'),('tavşanı','tavşan'),('bülbülü','bülbül'),('ağacı','ağaç'),('gülü','gül'),('üzümü','üzüm'),('otu','ot'),('kılıcı','kılıç'),('kadayıf','')]
def satir(w):
    for a,b in BIL:
        if b and w.endswith(a) and len(w)>len(a)+1: return f'{w} [A:CompoundP3sg; Roots:{w[:-len(a)]}-{b}]'
    if w=='kemalpaşa': return w
    if w[-1]=='t': return w+' [A:NoVoicing]'
    return w
open(os.path.join(HERE,'ek.dict'),'w',encoding='utf8').write('\n'.join(map(satir,yeni))+'\n')
m.add_dictionary(os.path.join(HERE,'ek.dict'))
L2=RootLexicon.from_lines([satir(w) for w in yeni]); it=list(it)+list(L2.items() if callable(L2.items) else L2.items)
print('eklenen',len(yeni))
sec=('ProperNoun','Abbreviation','RomanNumeral')
bad=lambda w:w in AYIP or w in COP
items=[i for i in it if i.secondary_pos.name not in sec and i.primary_pos.name not in('Punctuation','Duplicator') and set(nz(i.lemma))<=A and not any(a.name in('Vulgar',) for a in i.attributes)]
real=collections.Counter()
for i in items:
    k=nz(i.lemma)
    if any(a.name=='Dummy' for a in i.attributes): continue
    if len(k)<2 or bad(k): continue
    base.add(k)
print('taban',len(base))
for i in items:
    k=nz(i.lemma); p=i.primary_pos.name; dummy=any(a.name=='Dummy' for a in i.attributes)
    if dummy: # zeytinyağ → yalnız çoğul
        o=nz(i.ref_item.lemma) if i.ref_item is not None else None
        if o in base:
            for ms in N:
                if ms and ms[0]=='A3pl' or ms==['P3pl']:
                    for s in g(i,ms): addf(s,o)
        continue
    if k not in base: continue
    if p in('Noun','Adjective','Numeral','Pronoun'): nouns(i,k)
    elif p=='Verb': verbs(i,k)
infl=set(form)
# türetmeler: yalnızca derlemde ya da yazım sözlüğünde görülenler
DN={'Agt':1,'Ness':1,'With':1,'Without':1,'Agt+Ness':1,'With+Ness':0,'Without+Ness':1,'Dim':1,'Ly':1,'Related':0,'JustLike':0,'Rel':0}
DNV=['Become','Acquire','Become+Caus','Become+Pass','Acquire+Caus']
DV=['Pass','Caus','Caus+Pass','Recip','Reflex','Caus+Caus']
DVN={'Inf3':1,'Agt':1,'Agt+Ness':1,'ActOf':1,'NotState':0,'Pass+Inf3':1,'FeelLike':0}
der={}
def okd(s,name,k,flag):
    if not inlen(s) or bad(s) or s in base: return False
    f=F.get(s,-9)
    if name in('Related','JustLike','FeelLike'):
        if s in infl: return False
        if name=='Related': return f>-6.89 and len(s)>=6
        return f>-9 and len(s)>=7
    if name=='Dim':
        return s not in infl and s[-3:] in('cık','cik','cuk','cük','çık','çik','çuk','çük') and (f>-9 or s in roots and len(s)>=6 and F.get(k,-9)>-5.6)
    if f>-9: return len(s)>=5 or f>-6.6
    return bool(flag) and s in roots and len(s)>=7 and F.get(k,-9)>-6.6
for i in items:
    k=nz(i.lemma); p=i.primary_pos.name
    if k not in base or any(a.name=='Dummy' for a in i.attributes): continue
    if p in('Noun','Adjective','Numeral'):
        for n,fl in DN.items():
            pre=n.split('+')
            for s in g(i,pre):
                if okd(s,n,k,fl):
                    der[s]=n; nouns(i,s,pre) if n not in('Ly','Rel') else addf(s,s)
    if p in('Noun','Adjective'): vs=DNV
    elif p=='Verb':
        vs=DV
        for n,fl in DVN.items():
            pre=n.split('+')
            for s in g(i,pre):
                if okd(s,n,k,fl): der[s]=n; nouns(i,s,pre)
    else: vs=[]
    for n in vs:
        pre=n.split('+')
        for s in g(i,pre+['Inf1']):
            if inlen(s) and not bad(s) and s not in base and (att(s)): der[s]=n; verbs(i,s,pre)
for w in EK:
    base.add(w); addf(w,w)
lem={w for w in base|set(der) if inlen(w)}
for w in lem: addf(w,w)
for w in list(form):
    if w in COP: lem.discard(w); form[w].discard(w)
    if w in AYIP: del form[w]; lem.discard(w)
    else:
        form[w]={k for k in form[w] if k not in AYIP}
        if not form[w]: del form[w]; lem.discard(w)
print('madde',len(lem),'türemiş',len(der),'biçim',len(form))
# yaygınlık
amb=form; P=collections.defaultdict(float)
for s,ks in form.items():
    if s in F:
        p=10**F[s]
        if s in lem: P[s]+=p
        else:
            for k in ks: P[k]+=.6*p/len(ks)
pickle.dump((form,lem,der,dict(P),base),open(os.path.join(HERE,'out.pkl'),'wb'))
with open(os.path.join(HERE,'words.txt'),'w') as f:
    for w in sorted(form): f.write(w+('*' if w in lem else '')+'\n')
print(collections.Counter(der.values()))
