import sys; sys.path.insert(0,'pylib')
from fontTools.ttLib import TTFont; from fontTools.merge import Merger
d='node_modules/@fontsource/cinzel/files/'
for a in ('latin','latin-ext'): f=TTFont(d+f'cinzel-{a}-700-normal.woff2'); f.flavor=None; f.save(f'cz-{a}.ttf')
try: Merger().merge(['cz-latin.ttf','cz-latin-ext.ttf']).save('cinzel.ttf'); print('ok')
except Exception as e: print('ERR',e)
