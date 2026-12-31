import gzip,json,struct,numpy as np
A='/tmp/duo-uretim/dedektif/dl/npm/ara/package/assets/'
def head(f):
    b=gzip.decompress(open(A+f,'rb').read()); assert b[:4]==b'MHP1'; n=struct.unpack('<I',b[4:8])[0]; return json.loads(b[8:8+n]),b,8+n
if __name__=='__main__':
    for f in ('base.pack','proxies/hair_short02.pack','targets.pack','proxies/eyes_high-poly.pack'):
        h,b,o=head(f); m=h.get('meta',{}); print(f,len(b),o,{k:v for k,v in h.items() if k!='meta'}); print({k:(v if len(str(v))<300 else str(v)[:300]) for k,v in m.items()})
