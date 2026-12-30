"""index.html'deki açılış sahnesini yazar (ampul yerleri render'dan gelir)"""
import os
A=open('ampul.html').read().strip(); P='assets/art/acilis/'
KALP='<svg viewBox="0 0 32 30"><path d="M16 29S2 20.500 2 10.300C2 5.200 5.800 2 9.700 2 12.700 2 15 3.800 16 6.300 17 3.800 19.300 2 22.300 2 26.200 2 30 5.200 30 10.300 30 20.500 16 29 16 29Z"/></svg>'
im=lambda n,t:f'<img src="{P}{n}.webp" alt="" draggable="false" decoding="async" fetchpriority="high"'+(f' style="top:{t}%"' if t else '')+'>'
html=f'''<!DUO!>
<!-- Açılış sahnesi: ilk karede görünsün diye burada durur; js/screens/acilis.js canlandırır ve sonunda kaldırır -->
<div id="acilis" role="status" aria-label="DUO açılıyor">
<div class="ac-r">
<div class="ac-gok">{im('gok',0)}</div>
<div class="ac-ada">{im('ada',21.5)}{''.join(f'<i class="ac-pul" style="top:50%;height:23.500%;background:url({P}pul{i}.webp) 0 0/100% 100%"></i>' for i in(1,2,3,4))}</div>
<div class="ac-uc"></div>
<div class="ac-on">{im('on',42)}</div>
<div class="ac-dizi">{im('dizi',0)}{A}</div>
</div>
<div class="ac-golge"></div>
<div class="logo"><div class="lg-1"><span style="--i:0" data-t="D">D</span><span style="--i:1" data-t="U">U</span><span style="--i:2" data-t="O">O</span></div><div class="lg-2" data-t="Kalpten Kalbe">Kalpten Kalbe</div></div>
<div class="ac-ui"><div class="ac-rozet" hidden><i></i><span></span></div>
<div class="ac-sira"><i class="ac-yl"></i><div class="ac-dar"><div class="ac-kn"><i class="ac-dl"></i><i class="ac-dr"></i></div><div class="ac-kb">{KALP}</div><b class="ac-yz">%0</b></div><i class="ac-yr"></i></div>
<div class="ac-soz" aria-live="off"></div></div>
</div>
<script>(function(){{var q=new URLSearchParams(location.search),s;try{{s=sessionStorage.getItem('duo.acildi')}}catch(e){{}}if(q.has('acilis')?0:q.has('dev')||s)document.getElementById('acilis').remove()}})()</script>
<!DUO!>'''.replace('<!DUO!>\n','').replace('\n<!DUO!>','')
p=os.path.realpath("web")+"/index.html"; s=open(p).read(); b='<div id="app"><div id="view" class="fill"></div><div id="ov"></div></div>\n'; i=s.index(b)+len(b); j=s.index('<script type="module"'); s=s[:i]+html+'\n<script type="module" src="js/screens/acilis.js"></script>\n<script type="module" src="js/main.js"></script>\n</body>\n</html>\n'
if 'css/acilis.css' not in s: s=s.replace('<link rel="stylesheet" href="css/duel.css">','<link rel="stylesheet" href="css/duel.css">\n<link rel="stylesheet" href="css/acilis.css">\n<link rel="preload" as="font" type="font/woff2" crossorigin href="assets/fonts/baloo-2-latin-wght-normal.woff2">')
open(p,'w').write(s)
