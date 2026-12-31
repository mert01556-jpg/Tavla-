import json; from PIL import Image, ImageDraw
J=json.load(open('tr.json')); im=Image.new('RGB',(1300,680),'#0b1230'); d=ImageDraw.Draw(im)
for i,t in enumerate(J):
    P=t['P']; a=min(p[0] for p in P);b=max(p[0] for p in P);c=min(p[1] for p in P);e=max(p[1] for p in P); S=280/max(b-a,e-c); ox=(i%4)*320+20;oy=(i//4)*330+35
    f=lambda p:((p[0]-a)*S+ox,(p[1]-c)*S+oy)
    d.line([f(p) for p in P],fill='#66ccff',width=4)
    for q in t['cuts']: d.line([f(p) for p in P[int(q['a']/4):int(q['b']/4)]],fill='#ffcc33',width=4)
    for k,s in t['ev']:
        x,y=f(P[min(len(P)-1,int(s/4))]); d.text((x-3,y-6),k,fill='white')
    x,y=f(P[0]); d.ellipse((x-6,y-6,x+6,y+6),fill='red'); d.text((ox,oy-25),f"{t['id']} {t['lap']} {t['len']}",fill='white')
im.save('tr.png')
