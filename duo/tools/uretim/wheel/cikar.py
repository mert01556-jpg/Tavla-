from post import *; import sys
A='web/assets/games/wheel/'
J=dict(disk=lambda:save('disk',A+'cark.webp',(900,900),86),cember=lambda:save('cember',A+'cember.webp',(1000,1000),84),kabuk=lambda:save('kabuk',A+'kabuk.webp',(1000,1000),80,ex=.6),gobek=lambda:save('gobek',A+'gobek.webp',(280,280),88),ok=lambda:save('ok',A+'ok.webp',None,90),zilA=lambda:save('zilA',A+'zil-a.webp',(560,460),88),zilB=lambda:save('zilB',A+'zil-b.webp',(560,460),88),sunucu=lambda:save('sunucu',A+'mikro.webp',(264,352),90))
def perde():
    g,_=grade('perde',.78,1.15,1.05,.9); Image.fromarray((g*255).astype(np.uint8)).resize((860,1720),Image.LANCZOS).save(A+'sahne.webp','WEBP',quality=78,method=6); Image.fromarray((g*255).astype(np.uint8)).save(O+'perde_v.png')
def bul(): # donus bulanikligi: ayni diskin aci boyunca ortalamasi
    im=Image.open(A+'cark.webp').resize((512,512),Image.LANCZOS); a=np.asarray(im).astype(np.float32); a[...,:3]*=a[...,3:]/255; pm=Image.fromarray(a.astype(np.uint8),'RGBA'); s=np.zeros_like(a); N=25
    for k in range(N): s+=np.asarray(pm.rotate((k/(N-1)-.5)*22,Image.BICUBIC)).astype(np.float32)
    s/=N; al=s[...,3:]; s[...,:3]=np.clip(s[...,:3]/np.maximum(al/255,1e-3),0,255); Image.fromarray(s.astype(np.uint8),'RGBA').save(A+'cark-b.webp','WEBP',quality=74,method=6)
J['perde']=perde; J['bul']=bul
for n in sys.argv[1:]: J[n]()
