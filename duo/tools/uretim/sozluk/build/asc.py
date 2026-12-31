import pickle,itertools,collections
F,_,_=pickle.load(open('fr.pkl','rb')); L=[l.strip() for l in open('lem.txt',encoding='utf8')]
T=str.maketrans('çğıöşü','cgiosu'); by=collections.defaultdict(list)
for w in L: by[w.translate(T)].append(w)
out=[]
for k,v in by.items():
    if len(v)<2: continue
    v.sort(key=lambda w:-F.get(w,-9)); 
    for w in v[1:]:
        if F.get(w,-9)<F.get(v[0],-9)-.8 and len(w)>4: out.append(w+'<'+v[0])
print(len(out),' '.join(out))
# imlâ ikizleri: tek harf farkı çift ünsüz
S=set(L); print(' '.join(w+'<'+w[:i]+w[i+1:] for w in L for i in range(1,len(w)) if w[i]==w[i-1] and w[:i]+w[i+1:] in S and len(w)>6))
