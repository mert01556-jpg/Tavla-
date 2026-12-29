# yaygınlık (0-15) hesapla
import pickle,math,re,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lists import *
form,lem,der,P,base=pickle.load(open('out.pkl','rb'))
gun=set()  # gündelik sözcükler: kendi listelerimizden
for c in('hayvan','bitki','esya','yemek','meslek'):
    for e in read(c):
        if ' ' not in e[0]: gun.add((e[0]))
cz=open('cark/cizim.txt',encoding='utf8').read()
z=[ [x.strip() for x in re.split(r'[,\n]',b.split('\n',1)[1])] for b in cz.split('@')[1:]]
kolay={low(x) for x in z[0]+z[1]}
mz=set(re.findall(r'^([a-zçğıöşü]+)\|',open('web/js/games/maze/words.js',encoding='utf8').read(),re.M))
def sc(w):
    p=P.get(w,0); v=0
    if p>0: v=(math.log10(p)+7)/3.1
    v=max(0,min(1,v))
    if w in kolay or w in mz: v=max(v,.72)
    elif w in gun: v=max(v,.45)
    return v
L=sorted(lem,key=lambda w:['abcçdefgğhıijklmnoöprsştuüvyz'.index(c) for c in w])
N=[round(sc(w)*15) for w in L]
import collections; print(sorted(collections.Counter(N).items()))
import random; random.seed(4)
for k in (1,3,5,7,9,11,13,15): print(k,' '.join(random.sample([w for w,n in zip(L,N) if n==k],25)))
b=bytearray()
for i in range(0,len(N),2): b.append(N[i]|((N[i+1] if i+1<len(N) else 0)<<4))
import struct
d=open('w.dawg','rb').read()
open('kelime.bin','wb').write(b'SZL1'+struct.pack('<II',len(d),len(N))+d+bytes(b))
print(len(d),len(b))
