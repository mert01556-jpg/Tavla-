import sys,glob,os
from PIL import Image
P='web/assets/games/detective/people/'; EX='normal mutlu gergin kizgin uzgun saskin'.split(); ids=sys.argv[1].split(',') if len(sys.argv)>1 and ',' in sys.argv[1] or len(sys.argv)>1 and not sys.argv[1].isdigit() else None
A=sorted({os.path.basename(f).rsplit('-',1)[0] for f in glob.glob(P+'*.webp')},key=lambda i:os.path.getmtime(max(glob.glob(P+i+'-*.webp'),key=os.path.getmtime)))
ids=ids or A[-int(sys.argv[1]) if len(sys.argv)>1 else 0:]; s=int(sys.argv[2]) if len(sys.argv)>2 else 230; k=2 if len(ids)>5 else 1; S=Image.new('RGB',(6*s*k,-(-len(ids)//k)*s),(40,44,84))
for j,i in enumerate(ids):
    for e,x in enumerate(EX):
        f=P+f'{i}-{x}.webp'
        if os.path.exists(f): im=Image.open(f).convert('RGBA').resize((s,s),Image.LANCZOS); S.paste(im,(e*s+(j%k)*6*s,j//k*s),im)
S.save('../cache/kisi.png'); print(ids)
