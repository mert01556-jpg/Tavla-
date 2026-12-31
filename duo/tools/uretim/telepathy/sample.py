import sys, json, math, re, xml.etree.ElementTree as ET
from svgelements import Path, Circle, Ellipse, Rect, SimpleLine, Polyline, Polygon, Shape, SVG, Move
L='/tmp/duo-uretim/npm/node_modules/lucide-static/icons/'
out={}
def samp(p):
    res=[]
    for sub in p.as_subpaths():
        sub=Path(sub); pts=[]
        for seg in sub:
            if isinstance(seg,Move): continue
            if seg.start is None or seg.end is None: continue
            n=max(1,math.ceil(seg.length(error=1e-3)/.2)) if type(seg).__name__ not in('Line','Close') else max(1,math.ceil(math.dist(seg.start,seg.end)/.5))
            for i in range(n+1):
                q=seg.point(i/n); t=(round(q.x,3),round(q.y,3))
                if not pts or math.dist(pts[-1],t)>.02: pts.append(t)
        if not pts: m=sub.first_point; pts=[(m.x,m.y)] if m else []
        if len(pts)==1: pts.append(pts[0])
        if pts: res.append(pts)
    return res
for n in open(sys.argv[1]).read().split():
    if n=='zzz':
        out[n]=[[(3,12.5),(9,12.5),(3,21),(9,21)],[(11.5,7.5),(16.5,7.5),(11.5,14),(16.5,14)],[(18,2.5),(22,2.5),(18,7.5),(22,7.5)]]; out[n]=[[tuple(a[i][k]+(a[i+1][k]-a[i][k])*j/8 for k in(0,1)) for i in range(3) for j in range(8+(i==2))] for a in out[n]]; continue
    S=[]
    for e in SVG.parse(L+n+'.svg',ppi=96).elements():
        if isinstance(e,Shape):
            p=Path(e); p.reify() if hasattr(p,'reify') else 0; S+=samp(p)
    out[n]=S
json.dump(out,open(sys.argv[2],'w'))
