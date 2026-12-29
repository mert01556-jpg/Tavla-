import struct,json,numpy as np; from PIL import Image,ImageDraw
O='web/assets/games/battle/'; b=open(O+'filo.bin','rb').read(); n=struct.unpack('<I',b[:4])[0]; H=json.loads(b[4:4+n]); B=b[4+n:]
S=4; px=44; ims=[]
for k in ['ucak','zirhli','muhrip','denizalti','hucum']:
    h=H[k]; dt=np.dtype([('p','<i2',3),('c','u1'),('_','u1'),('n','i1',3),('_2','i1'),('k','u1',3),('_3','u1')]); v=np.frombuffer(B,dt,h['v'],h['o']); ix=np.frombuffer(B,'<u2',h['i'],h['o']+h['v']*16).reshape(-1,3); P=v['p']/32767*h['s']
    W=int(h['L']*px+8)*S; HH=46*S; im=Image.new('L',(W,HH),0); d=ImageDraw.Draw(im); f=lambda p:(W/2+p[0]*px*S,HH-3*S-(p[1]-.0)*px*S*1.25)
    tri=sorted(ix.tolist(),key=lambda t:sum(P[i][2] for i in t))
    for t in tri:
        c=v['c'][t[0]]; g=255 if c in(4,5) else 150+int(60*max(0,(v['n'][t[0]][1]/127))) ; q=[f(P[i]) for i in t]
        if min(P[i][1] for i in t)<-.02 and k!='denizalti': q=[f((P[i][0],max(-.02,P[i][1]))) for i in t]
        d.polygon(q,fill=g)
    im=im.resize((W//S*2//1 if 0 else W//2,HH//2),Image.LANCZOS); o=Image.new('RGBA',im.size,(255,255,255,0)); o.putalpha(im); o.save(O+f'sil-{k}.webp',quality=90,method=6); ims.append(im)
c=Image.new('L',(max(i.width for i in ims),sum(i.height+6 for i in ims)),20); y=0
for i in ims: c.paste(i,(0,y),i); y+=i.height+6
c.save('sil.png'); print([i.size for i in ims])
