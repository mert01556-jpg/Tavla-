import traceback; from mk import *; import esya
I={}
for n,f in esya.ALL.items():
    try: I[n]=f()
    except Exception: print('HATA',n); traceback.print_exc(limit=3)
pack(I,'out/esya.bin')
