import math
S=200; W,H=8*S,14*S; cx,cz=4*S,(6-.9)*S
o=[]
def tulip(s=1,c='#fff',fill=True):
    return f'<g transform="scale({s})"><path d="M0 0C-2 -9 -13 -14 -12 -30C-11 -42 -7 -49 -3 -55C-6 -44 -4 -36 0 -30C4 -36 6 -44 3 -55C7 -49 11 -42 12 -30C13 -14 2 -9 0 0Z" fill="{c}"/><path d="M0 -26C-5 -36 -4 -50 0 -62C4 -50 5 -36 0 -26Z" fill="{c}"/></g>'
def leaf(s=1,f=1,c='#fff'):
    return f'<path transform="scale({s*f},{s})" d="M0 0C6 -10 22 -14 26 -34C28 -42 24 -50 20 -54C22 -40 10 -30 4 -20C1 -14 0 -8 0 0Z" fill="{c}"/>'
def carn(s=1,c='#fff'):
    p=''
    for i in range(-3,4):
        a=i*22; p+=f'<path transform="rotate({a})" d="M0 0C-5 -12 -8 -22 -6 -30L-3 -26L0 -33L3 -26L6 -30C8 -22 5 -12 0 0Z" fill="{c}"/>'
    return f'<g transform="scale({s})">{p}<circle r="4.5" fill="{c}"/></g>'
g='#fff'
# madalyon
o.append(f'<g transform="translate({cx},{cz})">')
for r,w in ((318,5),(306,2),(214,2.4),(204,5)): o.append(f'<circle r="{r}" fill="none" stroke="{g}" stroke-width="{w}"/>')
for i in range(16):
    a=i*22.5
    if i%2==0: o.append(f'<g transform="rotate({a}) translate(0,-222)">{leaf(.95,1)}{leaf(.95,-1)}{tulip(1.18)}</g>')
    else: o.append(f'<g transform="rotate({a}) translate(0,-232)">{carn(1.5)}<path d="M0 0V-6" stroke="#fff" stroke-width="3"/></g>')
for i in range(48):
    a=i*7.5; o.append(f'<g transform="rotate({a}) translate(0,-318)"><path d="M-14 0Q-14 -20 0 -20Q14 -20 14 0" fill="none" stroke="#fff" stroke-width="3"/><circle cy="-28" r="3.6" fill="#fff"/></g>')
# iç yıldız
for i in range(8):
    a=i*45; o.append(f'<g transform="rotate({a})"><path d="M0 -190L26 -112L0 -78L-26 -112Z" fill="none" stroke="#fff" stroke-width="3"/><g transform="translate(0,-100)">{tulip(.9)}</g></g><g transform="rotate({a+22.5}) translate(0,-150)">{carn(.8)}</g>')
o.append('<circle r="58" fill="none" stroke="#fff" stroke-width="3"/>')
o.append(''.join(f'<g transform="rotate({i*60}) translate(0,-6)">{tulip(.68)}</g>' for i in range(6))+'</g>')
# kenar bordürü: x ±3.25, z -4.15.., köşe r 2.4
def rr(ins,w,extra=''):
    x0=(4-3.25+ins)*S; x1=(4+3.25-ins)*S; y0=(6-4.15+ins)*S; r=(2.4-ins)*S
    return f'<path d="M{x0} {H+50}V{y0+r}A{r} {r} 0 0 1 {x0+r} {y0}H{x1-r}A{r} {r} 0 0 1 {x1} {y0+r}V{H+50}" fill="none" stroke="#fff" stroke-width="{w}" {extra}/>'
o.append(rr(.16,7)); o.append(rr(.24,2.5)); o.append(rr(.62,2.5)); o.append(rr(.68,5))
# bordür içi motif
ins=.43; x0=(4-3.25+ins)*S; x1=(4+3.25-ins)*S; y0=(6-4.15+ins)*S; r=(2.4-ins)*S
pts=[]
def add(L,f):
    n=max(1,round(L/64)); 
    for i in range(n): pts.append(f((i+.5)/n))
add(x1-r-(x0+r),lambda t:(x0+r+t*(x1-x0-2*r),y0,0))
arc=r*math.pi/2
add(arc,lambda t:(x1-r+r*math.sin(t*math.pi/2),y0+r-r*math.cos(t*math.pi/2),t*90)); add(arc,lambda t:(x0+r-r*math.sin(t*math.pi/2),y0+r-r*math.cos(t*math.pi/2),-t*90))
yb=y0+r
add(H-yb,lambda t:(x1,yb+t*(H-yb),90)); add(H-yb,lambda t:(x0,yb+t*(H-yb),-90))
for i,(x,y,a) in enumerate(pts):
    if i%2: o.append(f'<g transform="translate({x},{y}) rotate({a}) translate(0,16)">{leaf(.5,1)}{leaf(.5,-1)}{tulip(.6)}</g>')
    else: o.append(f'<g transform="translate({x},{y}) rotate({a+180}) translate(0,14)">{carn(.86)}</g>')
open('orn.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{"".join(o)}</svg>')
