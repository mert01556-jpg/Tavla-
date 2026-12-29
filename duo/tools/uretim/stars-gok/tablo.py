import json,re,subprocess
S='/tmp/duo-uretim/stars2/'
R=sorted(sum([json.load(open(S+f'olc_{k}.json')) for k in (1,2,3)],[]),key=lambda r:r['n'])
L=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {LEVELS} from 'web/js/games/stars/levels.js';import {MAPS} from 'web/js/games/stars/maps.js';console.log(JSON.stringify(LEVELS.map((l,i)=>({t:l.title,...MAPS[i]}))))"]))
f=lambda v:str(v).replace('.',',')
T=['| Bölüm | Figür | Bağ | Işık | Şafak (sn) | Süre yıldızı (sn) | Işık yıldızı | Usta % | İyi % | Orta % | Acemi % | Orta 3★ % | İyi 3★ % | Atış (orta) |','|---|---|---|---|---|---|---|---|---|---|---|---|---|---|']
for r in R:
  l=L[r['n']-1]; T.append(f"| {r['n']} | {l['t']} | {r['act']} | {f(r['act']+l['en'])} | {l.get('gece') or '–'} | {l['par']} | {l['hl']} | {r['usta']} | {r['iyi']} | {r['orta']} | {r['acemi']} | {r['orta_3']} | {r['iyi_3']} | {f(r['orta_at'])} |")
print(len(R),'esit',all(r['esit'] for r in R))
O=['| Gök | Usta | İyi | Orta | Acemi | İyi 3★ |','|---|---|---|---|---|---|']
for g in range(6):
  q=R[g*10:g*10+10]; a=lambda k:round(sum(r[k] for r in q)/10); O.append(f"| {g+1} | {a('usta')} | {a('iyi')} | {a('orta')} | {a('acemi')} | {a('iyi_3')} |")
print('\n'.join(O)); print([ (r['n'],r['acemi'],r['orta'],r['iyi'],r['usta'],r['iyi_3']) for r in R])
p='./docs/oyunlar/stars.md'; s=open(p).read()
if 'TABLO' in s: s=s.replace('TABLO','İlk denemede kazanma oranı, gök ortalaması (acemi 12, orta 16, iyi 8 [120 ms gecikmeli], usta 4 oyun/bölüm, kayıt noktası kullanılmadan):\n\n'+'\n'.join(O)+'\n\nBölüm bölüm:\n\n'+'\n'.join(T)); open(p,'w').write(s)
