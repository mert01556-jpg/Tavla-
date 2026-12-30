# keçe üstü altın işleme: sekizgen bordür + girih madalyon. 40 px/birim, x -7..7, z -14..10
import math,os; YAN=os.environ.get('YAN')=='1'; S=100 if YAN else 70; X0,Z0=(-11,-7) if YAN else (-7,-14); W,H=(22*S,14*S) if YAN else (14*S,24*S)
P=lambda x,z:((x-X0)*S,(z-Z0)*S); o=[]
def path(pts,w,close=True,extra=''): o.append('<path d="M'+'L'.join(f'{a:.1f} {b:.1f}' for a,b in (P(*p) for p in pts))+('Z' if close else '')+f'" fill="none" stroke="#fff" stroke-width="{w*S:.1f}" stroke-linejoin="miter" {extra}/>')
def octo(i): # içe i kadar
    hx,zf,cx,cz=(9.5,-5.35,7.6,-3.4) if YAN else (5.75,-12.6,3.6,-9.3)
    a=math.atan2(cz-zf,hx-cx) # eğik kenar açısı
    k2=i*math.tan((math.pi/2-a)/2)
    return [(-hx+i,12),(-hx+i,cz+k2),(-cx+i*math.tan(a/2),zf+i),(cx-i*math.tan(a/2),zf+i),(hx-i,cz+k2),(hx-i,12)]
K=.72 if YAN else 1
for q,w in ((.30,.075),(.42,.022),(1.02,.022),(1.12,.05)): path(octo(q*K),w*K,False)
# bordür içi: küçük taş/karo zinciri
pts=octo(.72*K)
def seg(a,b):
    L=math.dist(a,b); n=max(1,round(L/(.62*K))); r=math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))
    for i in range(n):
        t=(i+.5)/n; x,y=P(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
        if i%2==0: o.append(f'<g transform="translate({x:.1f},{y:.1f}) rotate({r:.1f}) scale({K})"><path d="M0 {-.17*S}L{.17*S} 0L0 {.17*S}L{-.17*S} 0Z" fill="none" stroke="#fff" stroke-width="{.032*S}"/><circle r="{.05*S}" fill="#fff"/></g>')
        else: o.append(f'<g transform="translate({x:.1f},{y:.1f}) rotate({r:.1f}) scale({K})"><path d="M0 {.13*S}C{-.32*S} {-.04*S} {-.13*S} {-.24*S} 0 {-.09*S}C{.13*S} {-.24*S} {.32*S} {-.04*S} 0 {.13*S}Z" fill="#fff"/></g>')
for a,b in zip(pts,pts[1:]): seg(a,b)
# madalyon (gösterge çevresi) merkez z=-2.4
cx,cz=P(0,-2.35); g=[]
def star(n,r1,r2,rot=0,w=.03,f='none'): 
    q=[(math.cos(math.radians(rot)+i*math.pi/n)*(r1 if i%2==0 else r2)*S,math.sin(math.radians(rot)+i*math.pi/n)*(r1 if i%2==0 else r2)*S) for i in range(2*n)]; g.append('<path d="M'+'L'.join(f'{a:.1f} {b:.1f}' for a,b in q)+f'Z" fill="{f}" stroke="#fff" stroke-width="{w*S:.2f}" stroke-linejoin="round"/>')
for r,w in ((3.35,.05),(3.22,.018),(2.05,.018),(1.95,.045)): g.append(f'<circle r="{r*S}" fill="none" stroke="#fff" stroke-width="{w*S}"/>')
for i in range(2): # iki kare → sekiz köşeli yıldız
    a=math.radians(45*i); q=[(math.cos(a+k*math.pi/2)*3.2*S,math.sin(a+k*math.pi/2)*3.2*S) for k in range(4)]; g.append('<path d="M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in q)+f'Z" fill="none" stroke="#fff" stroke-width="{.028*S}"/>')
for i in range(16):
    a=i*22.5; r=2.62 if i%2 else 2.5
    g.append(f'<g transform="rotate({a}) translate(0,{-r*S})">'+(f'<path d="M0 {.22*S}C{-.5*S} {-.06*S} {-.2*S} {-.38*S} 0 {-.14*S}C{.2*S} {-.38*S} {.5*S} {-.06*S} 0 {.22*S}Z" fill="#fff"/>' if i%2==0 else f'<path d="M0 {-.26*S}L{.15*S} 0L0 {.26*S}L{-.15*S} 0Z" fill="none" stroke="#fff" stroke-width="{.032*S}"/><circle r="{.045*S}" fill="#fff"/>')+'</g>')
for i in range(32): a=i*11.25; g.append(f'<g transform="rotate({a}) translate(0,{-3.35*S})"><path d="M{-.32*S} 0Q{-.3*S} {-.34*S} 0 {-.4*S}Q{.3*S} {-.34*S} {.32*S} 0" fill="none" stroke="#fff" stroke-width="{.022*S}"/><circle cy="{-.5*S}" r="{.04*S}" fill="#fff"/></g>')
for x,z,k in (((0,-2.2,.6),(-4.2,-2.75,.3),(4.2,-2.0,.3)) if YAN else ((0,-2.35,1),)): cx,cz=P(x,z); o.append(f'<g transform="translate({cx},{cz}) scale({k})">{"".join(g)}</g>')  # yan ekranda iki atık yeri de işlemeli
open('orn-yan.svg' if YAN else 'orn.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{"".join(o)}</svg>')
