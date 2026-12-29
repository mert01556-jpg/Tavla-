import re,json,sys
D='lucide_dl/package/icons/'; P='web/js/games/island/icons.js'
s=open(P).read(); out=[]
for n in sys.argv[1:]:
    if f'"{n}":' in s: continue
    try: t=open(D+n+'.svg').read()
    except FileNotFoundError: print('yok',n); continue
    b=re.search(r'<svg[^>]*>(.*)</svg>',t,re.S).group(1); b=re.sub(r'\s*\n\s*','',b).replace(' />','/>'); out.append(json.dumps(n)+': '+json.dumps(b))
i=s.index('};\nexport function aic'); s=s[:i]+(', '+', '.join(out) if out else '')+s[i:]; open(P,'w').write(s); print(len(out),'ikon')
