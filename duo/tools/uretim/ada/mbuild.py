import sys,pickle,os,re,time,traceback
from mk import pack
def go(ALL,ad):
    f=f'out/{ad}.pkl'; I=pickle.load(open(f,'rb')) if os.path.exists(f) else {}
    for n,fn in ALL.items():
        if (sys.argv[2:] and not any(re.fullmatch(p,n) for p in sys.argv[2:])) or (not sys.argv[2:] and n in I): continue
        try: I[n]=fn(); 
        except Exception: print('HATA',n); traceback.print_exc(limit=5)
    I={n:I[n] for n in ALL if n in I}; pickle.dump(I,open(f,'wb')); print(ad,len(I),'/',len(ALL)); return I
if __name__=='__main__':
    import importlib; m=importlib.import_module(sys.argv[1]); I=go(m.D,sys.argv[1]); pack(I,f'out/{sys.argv[1]}.bin')
