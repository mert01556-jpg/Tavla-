exec(open('ses2.py').read().split("best=[]")[0].replace("yaz(a,'deniz',1,.5)","0"))
best=[]
D=16*2*fps
for s in range(200*fps,255*fps-D,5): best.append((float(np.abs(L[s:s+300]-L[s+D:s+D+300]).mean()),s/fps))
best.sort(); print(best[:6]); s2=best[0][1]
def dongu(s,d,ad,pk):
    # ince hizalama: çapraz ilinti ile örnek düzeyinde
    x=m.mean(1); a=x[int(s*SR):int((s+1.5)*SR)]; best=max(range(-900,901,6),key=lambda k:float((a*x[int((s+d)*SR)+k:int((s+d)*SR)+k+len(a)]).sum())); D=int(d*SR)+best; S=int(s*SR); c=int(.12*SR); y=m[S:S+D].copy(); k=np.linspace(0,1,c)[:,None]; y[:c]=y[:c]*k+m[S+D:S+D+c]*(1-k); print(ad,best); yaz(y,ad,1.5,pk)
dongu(265.75,48,'muzik',.7); dongu(s2,32,'final',.8)
