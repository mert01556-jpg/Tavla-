import sys; sys.path.insert(0,'/tmp/duo-uretim/names/art'); from ortak import *
q=float(sys.argv[1]) if len(sys.argv)>1 else 1
# tuval 5.0 x 6.0 birim; ön yüz XZ, orta (0,0)
s=sifirla(int(800*q),int(960*q),int(110*q) if q>=1 else 24,True); cam_orto((0,-12,.0),(0,0,0),6.0)
s.world.node_tree.nodes['Background'].inputs[1].default_value=.8
em=mat('govde','#1f6f78',.22,.0,coat=1); em2=mat('ic','#123a52',.3,coat=.6); al=mat('altin','#ffc65c',.18,1); kr=mat('krem','#fff0cf',.35,coat=.5); amp=mat('amp','#fff1c4',.3,em=5,emc='#ffc561'); ko=mat('koyu','#0d1838',.4)
pem=mat('pem','#ff5f9e',.25,coat=1)
W1=yolrect(2.5,2.06,.34); W2=yolrect(2.9,.62,.2)
dl=[[(x,y+.42) for x,y in W1],[(x,y-1.42) for x,y in W2]]
# gövde: önde iki delikli plaka, arkada yan kalınlık
dis=yolrect(3.86,4.5,.62); dis=[(x,y-.28) for x,y in dis]
plaka(dis,.7,(0,0,0),em,dl,bev=.12)
ic=yolrect(3.36,4.02,.46); plaka([(x,y-.28) for x,y in ic],.1,(0,-.44,0),em2,dl,bev=.04)
cerceve(3.36,4.02,.46,1,(0,-.5,-.28),al,.032)
# pencere çerçeveleri
cerceve(2.62,2.18,.38,1,(0,-.56,.42),al,.085); cerceve(3.0,.72,.24,1,(0,-.56,-1.42),al,.06)
# ampuller
import math
P=yolrect(3.02,2.58,.5,6); per=[]; 
def dolas(P,n):
    L=[0]; 
    for i in range(len(P)): a=P[i]; b=P[(i+1)%len(P)]; L.append(L[-1]+math.dist(a,b))
    o=[]
    for k in range(n):
        t=L[-1]*k/n; i=max(j for j in range(len(P)) if L[j]<=t); a=P[i]; b=P[(i+1)%len(P)]; u=(t-L[i])/max(1e-6,L[i+1]-L[i]); o.append((a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u))
    return o
for i,(x,y) in enumerate(dolas(P,26)):
    sil(.075,.05,(x,-.53,y+.42),al,rot=(math.pi/2,0,0),v=24,bev=.01); top(.056,(x,-.575,y+.42),amp)
# tepe tabela
tb=[(x,y) for x,y in yolrect(2.9,.62,.3)]; plaka(tb,.5,(0,-.12,2.16),pem,bev=.09); cerceve(2.7,.46,.22,1,(0,-.45,2.16),al,.02)
yazi('HARF MAKİNESİ',(0,-.5,2.155),.4,kr,ex=.03,bev=.004)
# taban + ayak
kutu(4.15,1.3,.34,(0,0,-2.62),al,.1); kutu(3.7,1.2,.2,(0,0,-2.85),ko,.06)
for x in (-1.45,1.45): top(.13,(x,-.55,-1.98),al)
# küçük süs: ortada kalp madalyon
kalp=[(16*math.sin(t)**3/16*.17,(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/16*.17) for t in [i*2*math.pi/60 for i in range(60)]]
plaka([(x*1.25,y*1.25) for x,y in kalp],.09,(0,-.55,-2.02),pem,bev=.012)
# kol yuvası (sağda)
sil(.3,.34,(2.02,-.1,-.2),al,rot=(0,math.pi/2,0),bev=.05); kutu(.12,.34,1.3,(2.16,-.12,-.2),ko,.05)
isik('AREA',(-4,-6,5),420,'#ffe2b0',3); isik('AREA',(-6,-3,0),330,'#6fdcf5',2.5); isik('AREA',(6,-3,0),330,'#ff8fc4',2.5); isik('AREA',(0,-7,-3),70,'#a9b8ff',4)
ciz('makine.png')
