import pickle,collections
from zeyrek.lexicon import RootLexicon
from zeyrek import tr
L=RootLexicon.default_text_dictionaries(); it=L.items() if callable(L.items) else L.items
F,roots,plain=pickle.load(open('fr.pkl','rb'))
print(collections.Counter((i.primary_pos.name,i.secondary_pos.name) for i in it).most_common(60))
print(collections.Counter(a.name for i in it for a in i.attributes))
A=set('abcçdefgğhıijklmnoöprsştuüvyz')
D=collections.defaultdict(list)
for i in it:
    if i.secondary_pos.name in('ProperNoun','Abbreviation','RomanNumeral') or i.primary_pos.name in('Punctuation',): continue
    w=tr.normalize_circumflex(i.lemma)
    if set(w)<=A and not any(a.name=='Dummy' for a in i.attributes): D[w].append((i.primary_pos.name[:4],'E' if any(a.name=='Ext' for a in i.attributes) else ''))
print(len(D))
for n in (1,2,3): print(n,' '.join(w+('*' if all(x[1] for x in D[w]) else '')+('' if any(x[0] in('Noun','Adje','Verb') for x in D[w]) else '/'+D[w][0][0])+('' if w in F else '?') for w in sorted(D) if len(w)==n))
pickle.dump(dict(D),open('D.pkl','wb'))
