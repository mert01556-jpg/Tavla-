# Saatli Bavul: gövde, kapak (arkadan menteşeli), mandal, saatin ibresi. Yalnız palet renkleri. Ön yüz -Y
import sys; sys.path.insert(0,'/tmp/duo-uretim/v21-sonkat/py'); from kit import *
sifirla(); W,DD,H,K=.62,.40,.245,.095; hep=[]
def bas(): 
    global A; A=Ag()
def bit(ad): k=nesneler(A,{},ad+'_'); assert len(k)==1; k[0].name=ad; hep.append(k[0])
bas()
A.kutu('nar',0,0,0,W,DD,H,.028)
for x in (-.19,.19): A.kutu('ceviz',x,0,-.002,.055,DD+.014,H+.002,.010); A.kutu('pirinc',x,-DD/2-.010,.085,.066,.008,.034,.004)
for sx in (-1,1):
    for sy in (-1,1): A.kutu('pirinc',sx*(W/2-.030),sy*(DD/2-.030),-.004,.075,.075,.052,.016)
A.kutu('eskipirinc',0,0,H-.012,W+.008,DD+.008,.014,.004) # ağız çıtası
A.kutu('krem',.0,-DD/2-.003,.055,.13,.006,.085,.004); A.kutu('petrol',.0,-DD/2-.005,.062,.11,.006,.022,.002); A.kutu('nar',.0,-DD/2-.005,.095,.11,.006,.03,.002) # bagaj etiketi
for x in (-.19,0,.19): A.kutu('pirinc',x,-DD/2-.008,H-.066,.062,.012,.052,.006)
A.kutu('kara',0,.02,H-.03,W-.06,DD-.09,.028,.004)
for s in (-1,1): A.boru('ceviz',[(s*(W/2+.004),-.075,.15),(s*(W/2+.030),-.055,.155),(s*(W/2+.034),0,.156),(s*(W/2+.030),.055,.155),(s*(W/2+.004),.075,.15)],.013,8); [A.kutu('pirinc',s*(W/2+.004),y,.132,.014,.03,.036,.004) for y in (-.075,.075)]
bit('govde')
bas() # menteşe y=0 (arka), z=0
with A.it(0,-DD/2,0):
    A.kutu('nar',0,0,0,W,DD,K,.030)
    for x in (-.19,.19): A.kutu('ceviz',x,0,.0,.055,DD+.014,K+.006,.012)
    for sx in (-1,1):
        for sy in (-1,1): A.kutu('pirinc',sx*(W/2-.030),sy*(DD/2-.030),K-.046,.075,.075,.052,.016)
    A.kutu('eskipirinc',0,0,.0,W+.008,DD+.008,.014,.004)
    # saat: kapağın ortasında, öne eğik
    A.torna('pirinc',0,-.02,K-.002,[(.128,0),(.128,.022),(.120,.030),(.108,.030),(.104,.020)],32); A.torna('krem',0,-.02,K+.012,[(.0001,.004),(.106,.004)][::-1],32)
    for i in range(12): a=2*PI*i/12; r=.090; A.kutu('kara' if i else 'nar',0+r*math.sin(a),-.02+r*math.cos(a),K+.0165,.010 if i%3 else .015,.010 if i%3 else .015,.0015)
    for s in (-1,1): A.torna('pirinc',s*.085,.105,K+.0,[(.0,.052),(.028,.044),(.040,.022),(.042,.0)][::-1],18) # iki çan
bit('kapak')
bas() # mandal: menteşe altta, dil yukarı; ön -Y
A.kutu('altin',0,-.010,-.004,.044,.014,.072,.006); A.boru('pirinc',[(-.026,-.006,0),(.026,-.006,0)],.007,8); A.kutu('pirinc',0,-.018,.046,.036,.010,.016,.004)
bit('mandal')
bas(); A.kutu('kara',0,.034,0,.009,.090,.004,.0015); A.torna('nar',0,0,-.001,[(.012,0),(.012,.007),(0,.007)],12)
bit('ibre')
m=bpy.data.materials.get('palet')
if 'hizli' in sys.argv:
    hep[1].location=(0,DD/2,H); hep[2].location=(0,-DD/2-.014,H-.04); hep[3].location=(0,-.02,H+K+.02); lamba('a',-.6,-1,1.2,30,(1,.8,.6),.1); lamba('b',1,.3,1,8,(.5,.8,1),.1); bak('on-bavul',(0,-1.1,1.0),(0,0,.18),w=500,h=420,fov=38); sys.exit()
aktar('bavul',hep)
