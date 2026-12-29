// Ada Defteri: çiftliği adım adım açan küçük hedefler. Durumdan hesaplanır, ödül bir kez alınır (isl/hd/<id>). Eklentiler hedefEkle() ile çoğaltır.
import { EKIN } from './data.js';
export const HEDEF = [
  { id: 'dal', ad: '3 kuru dal topla', d: 'Bahçede ve ormanda kuru dallar var. Yaklaş, düğmeye dokun.', ic: 'trees', n: 3, say: (E, S) => S.count('isl/top/dal') + S.count('isl/top/agac') * 3, al: 20 },
  { id: 'cap', ad: 'Bereket Tarlası’nda 6 kare çapala', d: 'Doğudaki köprüyü geç. Boş toprağa yaklaşınca çapa eline gelir.', ic: 'shovel', n: 6, yer: 'tarla', say: (E, S, f) => Math.max(f.T.size, S.count('isl/ekim')), al: 25 },
  { id: 'ek', ad: '6 tohum ek', d: 'Sürülmüş kareye bak, tohumunu seç ve ek.', ic: 'sprout', n: 6, yer: 'tarla', say: (E, S) => S.count('isl/ekim'), al: 30, es: { 'tohum.domates': 4 } },
  { id: 'has', ad: 'İlk 6 ekini hasat et', d: 'Sulanan ekin iki buçuk kat hızlı büyür. İkiniz de sularsanız daha da hızlanır.', ic: 'shopping-basket', n: 6, yer: 'tarla', say: (E, S) => S.count('isl/hasat'), al: 40, sev: 20 },
  { id: 'kes', ad: 'Ormanda 3 meşe kes', d: 'Batıdaki köprüden Fısıltı Ormanı’na geç. Aynı ağaca birlikte vurursanız fazladan odun çıkar.', ic: 'axe', n: 3, yer: 'orman', say: (E, S) => S.count('isl/top/agac'), al: 40 },
  { id: 'ev1', ad: 'İlk yuvanızı kurun', d: 'Bahçenin arkasındaki çadıra git, odun, taş ve lif bağışla.', ic: 'house', n: 1, yer: 'ev', say: E => +E.bitti('ev/1'), al: 80, sev: 60 },
  { id: 'sip', ad: 'Köyde 2 sipariş teslim et', d: 'Köy meydanındaki panoda adalılar sizi bekliyor.', ic: 'scroll-text', n: 2, yer: 'koy', say: (E, S) => S.count('isl/teslim'), al: 60 },
  { id: 'kopru', ad: 'Maden Köprüsü’nü onar', d: 'Ormanın kuzeyindeki yıkık köprüye odun ve taş bağışla.', ic: 'pickaxe', n: 1, yer: 'orman', say: E => +E.bitti('kopru/maden'), al: 80, sev: 30 },
  { id: 'cit', ad: '12 yapı parçası yerleştir', d: 'İnşa menüsünü aç: çit, yol, duvar… Dilediğin yere kur.', ic: 'hammer', n: 12, say: (E, S) => S.count('isl/yapi') + S.count('isl/plan') * 12, al: 60 },
  { id: 'alet', ad: 'Bir aleti güçlendir', d: 'Köydeki demirciye demir külçe götür.', ic: 'pickaxe', n: 1, yer: 'koy', say: E => +['capa', 'sulama', 'balta', 'kazma'].some(k => E.alet(k) > 1), al: 80, sev: 30 },
  { id: 'kal', ad: 'Bir kusursuz ürün yetiştir', d: 'Can suyunu ikiniz de verin, bir de gübre atın.', ic: 'sparkles', n: 1, yer: 'tarla', say: (E, S) => +(S.list('isl/ilkk/').length > 0), al: 90, sev: 40 },
  { id: 'plan', ad: 'Hazır plandan bir yapı kur', d: 'Kümes, sera ya da çardak: malzemeyi toplayın, gerisi kendiliğinden yükselir.', ic: 'scroll-text', n: 1, say: (E, S) => S.count('isl/plan'), al: 120, sev: 50 },
  { id: 'gez', ad: 'Sekiz bölgenin hepsini gör', d: 'Yıkık köprüleri onardıkça yeni kıyılar açılır.', ic: 'compass', n: 8, say: (E, S) => Math.max(1, S.list('isl/gez/').length), al: 150, sev: 60 },
  { id: 'ev2', ad: 'Evinizi verandalı eve büyütün', d: 'Birlikte 4. seviyede başlar. Tuğla ve cam, üretim tezgâhında yapılır.', ic: 'house', n: 1, yer: 'ev', say: E => +(E.bitti('ev/1') && E.bitti('ev/2')), al: 200, sev: 120 },
  { id: 'cesit', ad: '10 farklı ürün hasat et', d: 'Seviyeniz yükseldikçe pazara yeni tohumlar gelir.', ic: 'wheat', n: 10, yer: 'tarla', say: (E, S) => Object.keys(EKIN).filter(k => S.count('isl/hs/' + k) > 0).length, al: 240, sev: 100 },
  { id: 'ev3', ad: 'Rüya Konağı’nı tamamlayın', d: 'Birlikte 9. seviyede başlar. Balkonu sabah kahvesi için, ikinci katı hayal kurmak için.', ic: 'house', n: 1, yer: 'ev', say: E => +(E.evAsama > 2), al: 500, sev: 300 },
];
export const hedefEkle = h => { HEDEF.push(h); };
export const hedefler = (E, S, farm, yapi) => HEDEF.map(q => { const s = Math.min(q.n, q.say(E, S, farm, yapi)); return { ...q, s, bitti: s >= q.n, alindi: !!S.get('isl/hd/' + q.id, 0) }; });
