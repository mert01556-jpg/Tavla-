# words.txt → dawg (kenar akışı). Kenar: harf(5) son(1) kabul(1) madde(1) hedef
import sys,gzip,struct,collections
ALF='abcçdefgğhıijklmnoöprsştuüvyz'; IX={c:i for i,c in enumerate(ALF)}
def build(words):  # words: [(tuple(ix), flag)] sıralı
    reg={}; nodes=[]  # node: tuple of (c,flag,child)
    stack=[[]] ; prev=(); 
    def freeze(n):
        t=tuple(n); r=reg.get(t)
        if r is None: r=len(nodes); reg[t]=r; nodes.append(t)
        return r
    # stack[k]: k uzunluklu önek düğümünün kenar listesi; son kenar açık: [c,flag,None]
    for w,fl in words:
        k=0
        while k<len(prev) and k<len(w) and prev[k]==w[k]: k+=1
        while len(stack)-1>k:
            n=stack.pop(); c,f,_=stack[-1][-1]; stack[-1][-1]=(c,f,freeze(n) if n else -1)
        for j in range(k,len(w)):
            stack[-1].append((w[j],fl if j==len(w)-1 else 0,None)); stack.append([])
        prev=w
    while len(stack)>1:
        n=stack.pop(); c,f,_=stack[-1][-1]; stack[-1][-1]=(c,f,freeze(n) if n else -1)
    root=freeze(stack[0]); return nodes,root
def encode(nodes,root):
    # kökten başlayarak yerleştir; hedefler düğüm numarası (varint, geriye fark). Düğümler kökten derine: BFS
    # düğümler zaten çocuk-önce sırada: numara = sıra. Her kenar: bayt1 = harf|son<<5|kabul<<6|madde<<7, hedef: 0 yok, else (bu düğüm no - çocuk no) varint
    out=bytearray()
    for i,n in enumerate(nodes):
        for j,(c,f,ch) in enumerate(n):
            out.append(c|(32 if j==len(n)-1 else 0)|(64 if f&1 else 0)|(128 if f&2 else 0))
            d=0 if ch<0 else i-ch
            while d>127: out.append(d&127|128); d>>=7
            out.append(d)
    return struct.pack('<I',len(nodes))+bytes(out)
if __name__=='__main__':
    W=[]
    for l in open(sys.argv[1],encoding='utf8'):
        l=l.strip(); m=l.endswith('*'); l=l.rstrip('*')
        W.append((tuple(IX[c] for c in l),3 if m else 1))
    W.sort(); nodes,root=build(W); assert root==len(nodes)-1
    b=encode(nodes,root); z=gzip.compress(b,9)
    print('kelime',len(W),'düğüm',len(nodes),'kenar',sum(map(len,nodes)),'ham',len(b),'gz',len(z))
    open(sys.argv[2],'wb').write(b)
