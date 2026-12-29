import sys,re; sys.path.insert(0,'.')
import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lists import *
W={l.strip().rstrip('*') for l in open('words.txt',encoding='utf8')}
for c in ('hayvan','bitki','esya','yemek','meslek'):
    E=read(c); m=sorted({a for e in E for a in e if ' ' not in a and a not in W}); print('##',c,len(E),len(m),' '.join(m))
    t=sorted({t for e in E for a in e if ' ' in a for t in a.split() if t not in W}); print('   parça:',' '.join(t))
for f in ('cark/cizim.txt','cark/cark.txt'):
    s=low('\n'.join(l for l in open(f,encoding='utf8') if l[0]!='@')); print('##',f,' '.join(sorted({t for t in re.split(r'[^\w]+',s) if t and t not in W})))
s=open('web/js/games/maze/words.js',encoding='utf8').read(); print('## maze',' '.join(w for w in re.findall(r'^([a-zçğıöşü]+)\|',s,re.M) if w not in W))
for c in ('ulke_ek','sehir_ek','unlu','film'): print(c,len(read(c)))
