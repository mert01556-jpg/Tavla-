import re,os
H=os.path.dirname(os.path.abspath(__file__))
CIRC=str.maketrans('âîûÂÎÛ','aiuAİU')
def low(s): return s.replace('İ','i').replace('I','ı').lower().translate(CIRC)
def read(cat):
    ents=[]; seen={}
    def sil():
        p=f'{H}/isim/sil_{cat}.txt'
        if not os.path.exists(p): return set()
        return {low(x.strip()) for x in re.split(r'[,\n]',open(p,encoding='utf8').read()) if x.strip() and not x.strip().endswith('_')}
    S=sil()
    txt='\n'.join(l for l in open(f'{H}/isim/{cat}.txt',encoding='utf8') if not l.startswith('#'))
    for e in re.split(r'[,\n]',txt):
        e=e.strip()
        if not e or e.endswith('_'): continue
        al=[low(re.sub(r"[’'\-]",' ' if cat in('film','unlu') and '-' in a else '',a)).strip() for a in e.split('=')]
        al=[re.sub(r'[^\w ]','',a) for a in al]; al=[re.sub(r' +',' ',a) for a in al if a]
        if al[0] in S: continue
        al=[a for a in al if a not in S or a==al[0]]
        if al[0] in seen:
            t=ents[seen[al[0]]]; t+= [a for a in al if a not in t]; continue
        for a in al: seen.setdefault(a,len(ents))
        ents.append(al)
    return ents
