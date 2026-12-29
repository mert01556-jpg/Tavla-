import pickle,collections,time,random
from zeyrek import MorphAnalyzer, tr
from zeyrek.lexicon import RootLexicon
m=MorphAnalyzer(); L=RootLexicon.default_text_dictionaries(); it=L.items() if callable(L.items) else L.items
F,roots,plain=pickle.load(open('fr.pkl','rb')); D=pickle.load(open('D.pkl','rb'))
def g(i,ms):
    try: return {a.word for a in m.generate_from_item(i.id_,ms)}
    except ValueError as e: print(e); return set()
A=set('abcçdefgğhıijklmnoöprsştuüvyz')
ok=[i for i in it if i.secondary_pos.name not in('ProperNoun','Abbreviation','RomanNumeral') and set(tr.normalize_circumflex(i.lemma))<=A]
by=collections.defaultdict(list)
for i in ok: by[tr.normalize_circumflex(i.lemma)].append(i)
print(g(by['güzel'][0],['A3pl']), g(by['güzel'][0],['P3sg']), g(by['üç'][0],['Loc']),g(by['üç'][0],['P3sg']), g(by['zeytinyağı'][0],['A3pl']))
DN=[['Agt'],['Ness'],['With'],['Without'],['Agt','Ness'],['With','Ness'],['Without','Ness'],['Dim'],['Ly'],['Become','Inf1'],['Acquire','Inf1'],['Become','Caus','Inf1'],['Related'],['JustLike'],['Rel']]
DV=[['Pass','Inf1'],['Caus','Inf1'],['Caus','Pass','Inf1'],['Caus','Caus','Inf1'],['Recip','Inf1'],['Reflex','Inf1'],['Inf3'],['Agt'],['Agt','Ness'],['FeelLike'],['NotState'],['ActOf'],['Pass','Inf3'],['AsLongAs'],['AorPart']]
t=time.time(); res=collections.defaultdict(dict)
for i in ok:
    p=i.primary_pos.name
    for ms in (DN if p in('Noun','Adjective') else DV if p=='Verb' else []):
        for s in g(i,ms):
            if s not in D: res['+'.join(ms)][s]=i.lemma
print(time.time()-t)
random.seed(5)
for k,v in res.items():
    a=[s for s in v if s in F]; b=[s for s in v if s in roots and s not in F]
    a2=[s for s in a if F[s]>-6.89]
    print('##',k,len(v),'F',len(a),'F2',len(a2),'dic only',len(b)); print('  F:',random.sample(a,min(25,len(a)))); print('  dic:',random.sample(b,min(25,len(b))))
