# Örnek katalog: yeni modüller kendi katalog dosyasını bunun gibi yazar (docs/oyunlar/ada.md → “Eşya”).
import model as M
from kit import *
def saksi():
    g=G(); g.lathe([(.0,0),(.16,0),(.21,.30),(.24,.32),(.24,.36),(.19,.36),(.18,.31),(0,.31)],n=10,col='#c9744a',lay=PLAS); return g
def lamba():
    g=G(); g.kutu((.05,1.3,.05),(0,0,0),col='#4a382e',lay=WOOD); g.kutu((.26,.05,.26),(0,.0,0),col='#4a382e',lay=WOOD); g.cyl(.17,.24,(0,1.38,0),n=10,col='#ffe3ad',em=.8); g.light((0,1.35,0),1.,4.2,'#ffbf72'); return g
ESYA={'bank':(M.bank,{'ad':'Bank'}),'saksi':(saksi,{'ad':'Saksı','engel':{'r':.24}}),'lamba':(lamba,{'ad':'Ayaklı lamba','engel':{'r':.18}}),'ciceklik':(lambda:M.cicektarh(2,('#ff8fa8','#ffd35e','#ffffff'),.55,8),{'ad':'Çiçek tarhı','engel':0}),'sandik':(M.sandik,{'ad':'Sandık'})}
