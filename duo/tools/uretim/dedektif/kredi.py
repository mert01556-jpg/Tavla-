import json,re,glob,collections
B='/tmp/duo-uretim/dedektif/'; M=json.load(open(B+'models.json')); T=json.load(open(B+'textures.json')); src=''.join(open(f).read() for f in glob.glob(B+'src/*.py'))
w=set(re.findall(r"[A-Za-z0-9_]+",src)); a=lambda d:collections.defaultdict(list)
def grup(D,k):
    import os
    g=collections.defaultdict(list)
    for n in D:
        if n in w and os.path.isdir(B+f'ph/{k}/{n}'): g[', '.join(D[n]['authors'])].append(n)
    return g
C=[]
for k,D,ad in(('m',M,'3B modeller'),('t',T,'dokular')):
    for y,L in sorted(grup(D,k).items()): C.append(dict(what=f'{ad} (sahne ve nesne çizimlerinde): '+', '.join(sorted(L)),author=y+' / Poly Haven',license='CC0-1.0',url='https://polyhaven.com/'+('models' if k=='m' else 'textures')))
C+=[dict(what='İnsan gövdesi, biçim ve ifade hedefleri (karakter çizimlerinin temeli)',author='MakeHuman ekibi (Data Collection AB, Joel Palmius, Jonas Hauquier)',license='CC0-1.0',url='https://sourceforge.net/projects/makehuman/'),
 dict(what='Saç, giysi, göz, kaş, kirpik, diş ve ten parçaları (ara3d-data 1.4.0)',author='MakeHuman topluluğu: Margaret Toigo, Elvaerwyn, culturalibre, RehmanPolanski, aethelraed, mindfront, wdg',license='CC0-1.0',url='https://www.npmjs.com/package/ara3d-data'),
 dict(what='Sahne düzenleri, belgeler, izler, küçük nesneler, 56 kurgusal karakter; Blender 5.3 Cycles ile işlenmiştir',author='DUO: Kalpten Kalbe',license='Proje içi özgün çalışma',url='')]
json.dump(C,open('web/assets/games/detective/CREDITS.json','w'),ensure_ascii=False,indent=1); print(len(C),sum(len(v) for v in grup(M,'m').values()),sum(len(v) for v in grup(T,'t').values()))
