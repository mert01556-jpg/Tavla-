from build import *; from cast import CAST; from PIL import Image,ImageDraw
import time
OUT='web/assets/games/detective/people/'
_K={}
def ayar(sc):
    c=sc.cycles; c.adaptive_threshold=.07; c.adaptive_min_samples=5; c.max_bounces=4; c.diffuse_bounces=1; c.glossy_bounces=2; c.transparent_max_bounces=12
def one(id,e,res=600,spp=11,prev=False):
    """normal tam kare; öteki ifadeler yalnız baş bölgesi (gövde aynı) + yumuşak ek"""
    sp=dict(CAST[id],id=id); sc=reset(); I=build(sp,e); stage(sc,I,res,spp); ayar(sc); p=D+f'/cache/k_{os.getpid()}.exr'; f=OUT+f'{id}-{e}.webp'
    if prev: render(sc,p); return grade(p,None)
    nk=J(I['P'],'neck01____head'); from bpy_extras.object_utils import world_to_camera_view as w2; bpy.context.view_layer.update(); yy=w2(sc,sc.camera,Vector(S2B(np.array([[0,nk[1]-.05,nk[2]+.6]]))[0])).y; tek=e!='normal' and id in _K
    cut=max(0,yy-.05)
    if tek: r=sc.render; r.use_border=True; r.use_crop_to_border=False; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=.10,.90,cut,1
    render(sc,p); a=load_exr(p).copy(); a[...,3]=np.clip(a[...,3],0,1)
    if e=='normal': _K.clear(); _K[id]=a; print('kesim',round(cut,3),flush=True)
    elif tek:
        b=_K[id]; Y=1-np.arange(res)/res; X=np.arange(res)/res; m=np.clip((Y-cut-.004)/.035,0,1)[:,None]*np.clip(np.minimum(X-.104,.896-X)/.02,0,1)[None]; m=m[...,None]; a=a*m+b*(1-m)
    q=84
    while True:
        grade(a,f,q)
        if os.path.getsize(f)<40*1024 or q<50: break
        q-=6
def sheet(ids,exps,res,out,spp=6):
    ims=[]
    for i in ids:
        for e in exps:
            try: im=one(i,e,res,spp,True)
            except Exception as x:
                import traceback; print('ERR',i,e,traceback.format_exc()[-400:],flush=True); continue
            bg=Image.new('RGBA',im.size,(30,36,78,255)); bg.alpha_composite(im); ImageDraw.Draw(bg).text((4,4),i if len(exps)==1 else e,fill='white'); ims.append(bg.convert('RGB'))
    c=len(exps) if len(exps)>1 else 7; r=-(-len(ims)//c); S=Image.new('RGB',(c*res,r*res)); [S.paste(m,((j%c)*res,(j//c)*res)) for j,m in enumerate(ims)]; S.save(D+f'/cache/{out}.png'); print('ok',out,flush=True)
if __name__=='__main__':
    ids=list(CAST); m=sys.argv[1]
    if m=='sheet': a,b=map(int,sys.argv[2].split(':')); sheet(ids[a:b],['normal'],270,'cast_%d'%a)
    elif m=='ids': sheet(sys.argv[2].split(','),(sys.argv[3] if len(sys.argv)>3 else 'normal').split(','),int(sys.argv[4]) if len(sys.argv)>4 else 270,'ids',8)
    elif m=='final':
        k,n=map(int,sys.argv[2].split('/')); L=[i for i in ids if len(sys.argv)<4 or i in sys.argv[3].split(',')]
        ON='hanimefendi is_adami dede aktris kaptan kutuphaneci profesor kuyumcu babaanne sosyetik antikaci tiyatrocu banker'.split()
        L=[i for i in L if i in ON]+[i for i in L if i not in ON]
        for j,i in enumerate(L):
            if j%n!=k: continue
            if len(sys.argv)<4 and not os.path.exists(OUT+f'{i}-normal.webp') is False and any(not os.path.exists(OUT+f'{i}-{e}.webp') for e in EXPR): os.remove(OUT+f'{i}-normal.webp')
            for e in EXPR:
                f=OUT+f'{i}-{e}.webp'
                if os.path.exists(f) and len(sys.argv)<4: continue
                t=time.time(); c0=time.process_time(); one(i,e,spp=11 if e=='normal' else 7); print(round(time.process_time()-c0,1),end=' '); print(i,e,os.path.getsize(f)//1024,'KB',round(time.time()-t,1),flush=True)
