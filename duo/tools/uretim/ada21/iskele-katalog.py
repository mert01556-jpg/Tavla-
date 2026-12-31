# İskelenin kum tarafındaki tahta basamak (döşeme kumdan ~0,8 m yüksek). Yürüme rampası: kesif/index.js
from model import *
from kit import *
def iskelebasamak():
    g=G()
    for s in(-1,1): g.kalas((s*.84,-.05,-1.45),(s*.84,.70,-.04),.09,.2,KOYU)
    for i,(z,y) in enumerate(((-.19,.77),(-.54,.59),(-.89,.41),(-1.24,.23))):
        for k in(0,1): g.kutu((1.9,.07,.165),(0,y-.07,z+.09-k*.18),col=[ACIK,ORTA,'#b58a58','#a67c4c'][(i*2+k)%4],lay=WOOD,sil='')
    return g
ESYA={'iskelebasamak':(iskelebasamak,{'ad':'İskele basamağı','engel':0})}
