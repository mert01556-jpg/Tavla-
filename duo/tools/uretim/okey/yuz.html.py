# taş yüzleri: 9×6 hücre, 192×268 px. çıktı: mürekkep (rgb) + kaplama (alfa) ; kabartma sonra eklenir
CW,CH=192,268; REN=['#cf1f2b','#e08a00','#1459c9','#1d1b26']
import base64; F='web/assets/fonts/baloo-2-latin-wght-normal.woff2'; b=base64.b64encode(open(F,'rb').read()).decode()
SEM=['<path d="M0 17C-22 2-19-16-8-16-3-16 0-12 0-9 0-12 3-16 8-16 19-16 22 2 0 17Z"/>', # kalp
 '<path d="M0-19Q3-4 18 0 3 4 0 19-3 4-18 0-3-4 0-19Z"/>', # yıldız
 '<path d="M0-19C9-6 14 0 14 7A14 14 0 0 1-14 7C-14 0-9-6 0-19Z" transform="translate(0,-1)"/>', # damla
 '<path d="M7-17A17 17 0 1 0 16 8 13.500 13.500 0 0 1 7-17Z"/>'] # hilal
o=[]
for t in range(54):
    x,y=(t%9)*CW,(t//9)*CH; g=[]
    if t<52:
        r,s=divmod(t,13); s+=1; c=REN[r]; w=122 if s<10 else 108
        g.append(f'<text x="96" y="{152 if s<10 else 146}" text-anchor="middle" font-size="{176 if s<10 else 146}" textLength="{"" if s<10 else 146}" lengthAdjust="spacingAndGlyphs" fill="{c}">{s}</text>'.replace('textLength="" lengthAdjust="spacingAndGlyphs" ','')); g.append(f'<g transform="translate(96,206) scale(1.38)" fill="{c}">{SEM[r]}</g>')
    elif t==52: # sahte okey: dört renkli taçlı yıldız
        import math
        for i in range(8):
            a=i*45; g.append(f'<g transform="translate(96,118) rotate({a})"><path d="M0-66C14-44 13-30 0-17-13-30-14-44 0-66Z" fill="{REN[i%4]}"/></g>')
        g.append('<circle cx="96" cy="118" r="12" fill="#e08a00"/><circle cx="96" cy="118" r="78" fill="none" stroke="#1d1b26" stroke-width="5"/>'); g.append('<text x="96" y="236" text-anchor="middle" font-size="42" letter-spacing="2" fill="#1d1b26">OKEY</text>')
    else: # sırt: iki kalp + çerçeve
        g.append('<rect x="24" y="24" width="144" height="220" rx="20" fill="none" stroke="#b98a4a" stroke-width="5"/><rect x="35" y="35" width="122" height="198" rx="13" fill="none" stroke="#b98a4a" stroke-width="2"/>')
        for i in range(4):
            g.append(f'<g transform="translate(96,134) rotate({i*90})"><path d="M0-6C-34-26-28-54-12-54-4-54 0-48 0-43 0-48 4-54 12-54 28-54 34-26 0-6Z" fill="#b98a4a"/></g><g transform="translate(96,134) rotate({i*90+45}) translate(0,-50)"><path d="M0-9L6 0 0 9-6 0Z" fill="#b98a4a"/></g>')
        for a,b2 in ((96,56),(96,212)): g.append(f'<path d="M{a} {b2-8}L{a+7} {b2} {a} {b2+8} {a-7} {b2}Z" fill="#b98a4a"/>')
    o.append(f'<g transform="translate({x},{y})">{"".join(g)}</g>')
open('yuz.html','w').write(f'<style>@font-face{{font-family:B;font-weight:400 800;src:url(data:font/woff2;base64,{b})}}*{{margin:0;background:transparent}}svg{{display:block;font-family:B;font-weight:800}}</style><svg xmlns="http://www.w3.org/2000/svg" width="{CW*9}" height="{CH*6}">{"".join(o)}</svg>')
