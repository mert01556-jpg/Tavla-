# Kaldırıma tebeşirle çizilmiş resimler: 8×14 birim (x −4…4, z −8…6), 200 px/birim → tebesir.svg. Sonra: node png.mjs tebesir.svg tebesir.png 1600 2800
import math,random
S=200; W,H=8*S,14*S; X=lambda x:(x+4)*S; Y=lambda z:(z+8)*S; rnd=random.Random(7); o=[]
WH,CY,PK,GO,GR='#ffffff','#7fe4ff','#ff9ccb','#ffd866','#9beaa6'
def yol(p,c,w,ek=''): o.append(f'<path d="{p}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {ek}/>')
def el(p,j=3): return 'M'+'L'.join(f'{x+rnd.uniform(-j,j):.1f} {y+rnd.uniform(-j,j):.1f}' for x,y in p)
def cember(cx,cy,r,c,w,j=2,ac=0,tam=1.02): n=64; o.append(f'<path d="{el([(cx+r*math.cos(ac+i/n*2*math.pi*tam)*(1+.006*math.sin(i*.7)),cy+r*math.sin(ac+i/n*2*math.pi*tam)) for i in range(n+1)],j)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')
def yazi(x,y,t,b,c,r=0): o.append(f'<text transform="translate({x},{y}) rotate({r})" font-family="Baloo" font-weight="700" font-size="{b}" fill="none" stroke="{c}" stroke-width="{b*.085:.1f}" stroke-linejoin="round" text-anchor="middle">{t}</text>')
def kalp(x,y,z,c,w=9,r=0): o.append(f'<path transform="translate({x},{y}) rotate({r}) scale({z})" d="M0 44C-14 30 -46 8 -46 -16C-46 -34 -33 -43 -21 -43C-10 -43 -3 -36 0 -28C3 -36 10 -43 21 -43C33 -43 46 -34 46 -16C46 8 14 30 0 44Z" fill="none" stroke="{c}" stroke-width="{w/z}" stroke-linejoin="round"/>')
def yildiz(x,y,r,c,w=8): yol(el([(x+r*math.cos(-math.pi/2+i*4*math.pi/5),y+r*math.sin(-math.pi/2+i*4*math.pi/5)) for i in range(6)],2),c,w)
def cicek(x,y,r,c): [cember(x+r*math.cos(i*1.257),y+r*math.sin(i*1.257),r*.62,c,7,1) for i in range(5)]; cember(x,y,r*.4,GO,8,1)
# oyun halkası: ortada iki sıra çember, dışında güneş gibi ışınlar
cx,cy=X(0),Y(-.9); cember(cx,cy,1.62*S,WH,12); cember(cx,cy,1.72*S,CY,7,ac=1.2,tam=.5); cember(cx,cy,1.72*S,PK,7,ac=1.2+math.pi,tam=.5)
for i in range(28):
    a=i/28*2*math.pi+.05; r0,r1=1.84*S,(2.02 if i%2 else 1.95)*S; yol(el([(cx+r0*math.cos(a),cy+r0*math.sin(a)),(cx+r1*math.cos(a),cy+r1*math.sin(a))],2),[GO,WH][i%2],9)
# sol: seksek, yukarı doğru gider
def kare(x,z,w,h,n,c): yol(el([(X(x),Y(z)),(X(x+w),Y(z)),(X(x+w),Y(z+h)),(X(x),Y(z+h)),(X(x),Y(z))],5),WH,10); yazi(X(x+w/2),Y(z+h/2)+34,n,100,c)
kare(-3.35,3.1,.95,.8,'1',CY); kare(-3.35,2.3,.95,.8,'2',PK)
kare(2.35,3.3,.95,.8,'3',GO); kare(2.35,2.5,.95,.8,'4',GR)
# üst köşeler
yazi(X(-1.55),Y(-3.42),'PİS 7',118,GO,-6); yol(el([(X(-2.35),Y(-3.2)),(X(-1.6),Y(-3.27)),(X(-.8),Y(-3.36))],4),PK,9)
kalp(X(2.28),Y(-3.35),.72,PK,10,8); yol(el([(X(1.75),Y(-3.05)),(X(2.0),Y(-3.2))],2),CY,8); yol(el([(X(2.5),Y(-3.5)),(X(2.9),Y(-3.75)),(X(2.74),Y(-3.76))],2),CY,8); yol(el([(X(2.9),Y(-3.75)),(X(2.88),Y(-3.58))],1),CY,8)
yildiz(X(.62),Y(-3.62),32,CY); cicek(X(-2.75),Y(-2.35),26,PK); yildiz(X(2.72),Y(-1.9),30,GO); cicek(X(2.75),Y(1.55),24,CY); kalp(X(-2.55),Y(1.75),.5,PK,9,-14); yildiz(X(-.35),Y(1.62),24,GR,7); cicek(X(1.35),Y(1.72),18,GO)
yol(el([(X(-2.75+.1*i),Y(.72+.07*math.sin(i*1.6))) for i in range(10)],2),GR,8); yol(el([(X(1.95+.1*i),Y(.55+.07*math.sin(i*1.6))) for i in range(10)],2),PK,8)
F=f'<defs><filter id="t" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".32" numOctaves="4" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="3" seed="9" result="m"/><feColorMatrix in="m" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 -5 3.55" result="k"/><feComposite in="d" in2="k" operator="in"/></filter></defs>'
open('tebesir.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{F}<g filter="url(#t)">{"".join(o)}</g></svg>')
