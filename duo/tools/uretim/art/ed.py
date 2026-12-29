import re
def sub(f,prs):
    s=open(f'sc_{f}.py').read()
    for a,b in prs:
        assert a in s,(f,a[:60]); s=s.replace(a,b)
    open(f'sc_{f}.py','w').write(s)
