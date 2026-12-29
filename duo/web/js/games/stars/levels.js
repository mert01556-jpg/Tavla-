// Bölüm listesi. 6 gök × 10 bölüm; her göğün onuncusu tutulma. Kurallar (c alanı):
// link: atılacak bağ sayısı (fazlası baştan çizili gelir) · bol: bağ sayısının üstündeki ışık payı · gece: şafağa kalan sn · par: 3. yıldız süresi · pre: nişan izi (sn)
// p gezegen · r raylı gezegen · d uyuyan dev · k kara delik · c beyaz cüce · b asteroit (1 küme, 2 yıldızı saran kuşak) · g ışık kapısı · m ayna aylar · h solucan deliği
// n nabızlı yıldız · y salınan yıldız · o kör yıldız · v ışık duvarı · s bulutsu · hid hedefi partner görür · dial gök kadranı (dw: kendi dönüşü °/sn) · met meteor aralığı sn · itki uçuşta itki hakkı · boss tutulma
const L = (f, title, tag, c) => ({ f, title, tag, c });
export const chapters = [
  { title: 'İlkbahar Göğü', sub: 'İlk fırlatış, ilk yakalayış', color: '#9be8b4', sky: 'ilkbahar', needStars: 0, levels: [
    L('cnc', 'Yengeç', 'Biri fırlatır, öbürü yakalar', { link: 4 }),
    L('crb', 'Kuzey Tacı', 'Yeni: kusursuz yakalayış', { link: 6 }),
    L('crv', 'Karga', 'Yeni: gezegen çekimi', { link: 5, p: 2 }),
    L('boo', 'Çoban', 'Yeni: raylı gezegen', { link: 6, r: 1, p: 1 }),
    L('crt', 'Kupa', 'Yeni: uçuşta itki', { link: 6, b: [1], p: 1, itki: 1 }),
    L('leo', 'Aslan', 'Yeni: hedefi partnerin görür', { link: 7, hid: 1, r: 1, itki: 1 }),
    L('vir', 'Başak', 'Yeni: nabızlı yıldızlar', { link: 7, n: 3, p: 1, itki: 1 }),
    L('hya', 'Suyılanı', 'Uzun yol, uzun zincir', { link: 8, r: 1, n: 2, b: [1], itki: 1 }),
    L('fincan', 'Sabah Kahvesi', 'Özgün figür', { link: 8, hid: 1, r: 1, p: 1, n: 2, itki: 1 }),
    L('kalp', 'Kalbimiz', 'Tutulma: Gölge Ay', { boss: 1, link: 9, p: 1, itki: 1 }) ] },
  { title: 'Yaz Göğü', sub: 'Işık kapıları ve uyuyan devler', color: '#7fd4ff', sky: 'yaz', needStars: 12, levels: [
    L('sge', 'Okçuk', 'Yeni: ışık kapısı', { link: 3, g: 2, itki: 1 }),
    L('lyr', 'Çalgı', 'Yeni: asteroit kuşağı', { link: 6, b: [2, 1], itki: 1 }),
    L('del', 'Yunus', 'Yeni: uyuyan dev', { link: 5, d: 1, b: [1], itki: 1 }),
    L('cyg', 'Kuğu', 'Kapının ardındaki hedef', { link: 7, g: 2, p: 1, hid: 1, itki: 1 }),
    L('aql', 'Kartal', 'Kuşağın içinden', { link: 7, b: [2, 1], r: 1, itki: 1 }),
    L('lib', 'Terazi', 'Yeni: kara delik', { link: 5, k: 1, p: 1, itki: 1 }),
    L('sgr', 'Yay', 'Devi uyandır, oku eğ', { link: 8, d: 2, n: 2, itki: 1 }),
    L('sco', 'Akrep', 'Kızıl kalbin çevresinde', { link: 8, k: 1, g: 1, b: [1], itki: 1 }),
    L('gemi', 'Kâğıt Gemi', 'Özgün figür', { link: 8, hid: 1, d: 1, k: 1, r: 1, itki: 1 }),
    L('kugu', 'Kuğu Çifti', 'Tutulma: Kapılı Taç', { boss: 2, link: 9, g: 1, p: 1, itki: 1 }) ] },
  { title: 'Sonbahar Göğü', sub: 'Bulutsular, ışık duvarı, meteorlar', color: '#ffb77a', sky: 'sonbahar', needStars: 28, levels: [
    L('ari', 'Koç', 'Yeni: tek gözlü bulutsu', { link: 3, s: 2, k: 1, p: 1, itki: 1 }),
    L('psa', 'Güneybalığı', 'Sisin içindeki kapı', { link: 7, s: 2, g: 1, p: 1, itki: 1 }),
    L('cap', 'Oğlak', 'Yeni: ışık duvarı', { link: 7, v: 1, p: 1, itki: 1 }),
    L('aqr', 'Kova', 'Önce hangi çizgi?', { link: 7, v: 1, r: 1, itki: 1 }),
    L('peg', 'Kanatlıat', 'Yeni: meteor yağmuru', { link: 8, met: 17, p: 1, itki: 1 }),
    L('per', 'Kahraman', 'Yağmur altında tarif', { link: 7, met: 16, b: [1], hid: 1, itki: 1 }),
    L('and', 'Andromeda', 'Duvarlar ve gizli hedef', { link: 6, v: 1, hid: 1, p: 2, itki: 1 }),
    L('cet', 'Balina', 'Birinin gördüğünü öbürü görmez', { link: 8, s: 2, k: 1, d: 1, itki: 1 }),
    L('psc', 'Balıklar', 'İki balık, tek ip', { link: 9, met: 18, v: 1, n: 2, itki: 1 }),
    L('ucurtma', 'Uçurtmamız', 'Tutulma: Taş Yağdıran', { boss: 3, link: 9, met: 15, p: 1, itki: 1 }) ] },
  { title: 'Kış Göğü', sub: 'Kör yıldızlar ve ayna aylar', color: '#b9ccff', sky: 'kis', needStars: 46, levels: [
    L('col', 'Güvercin', 'Yeni: kör yıldızlar', { link: 5, o: 2, p: 1, itki: 1 }),
    L('cma', 'Büyükköpek', 'Yeni: ayna aylar', { link: 7, m: 1, itki: 1 }),
    L('tau', 'Boğa', 'Aylar ve kapılar', { link: 7, m: 1, g: 1, itki: 1 }),
    L('lep', 'Tavşan', 'Yeni: salınan yıldızlar', { link: 7, y: 4, p: 1, itki: 1 }),
    L('aur', 'Arabacı', 'Doğru sırayı bulun', { link: 7, o: 2, v: 1, p: 1, itki: 1 }),
    L('mon', 'Tekboynuz', 'Sisin ardında kımıltı', { link: 6, y: 3, k: 1, s: 2, itki: 1 }),
    L('gem', 'İkizler', 'İki kardeş, iki ay', { link: 8, m: 1, d: 1, hid: 1, itki: 1 }),
    L('eri', 'Irmak', 'Irmağın sonuna kadar', { link: 9, y: 4, b: [1], met: 19, itki: 1 }),
    L('ori', 'Avcı', 'Kışın kralı', { link: 9, o: 2, hid: 1, m: 1, n: 2, itki: 1 }),
    L('yuzuk', 'Söz Yüzüğü', 'Tutulma: Ayna Gölge', { boss: 4, link: 9, m: 1, itki: 1 }) ] },
  { title: 'Dönen Gök', sub: 'Kadranı çevir, geceyi döndür', color: '#7ff0d0', sky: 'kutup', needStars: 66, levels: [
    L('cas', 'Kraliçe', 'Yeni: gök kadranı', { link: 4, dial: 'B', p: 2, b: [1], itki: 1 }),
    L('umi', 'Küçükayı', 'Kapıyı hizala', { link: 6, dial: 'A', g: 1, p: 1, itki: 1 }),
    L('cep', 'Kral', 'Dönen duvarlar', { link: 7, dial: 'B', v: 1, k: 1, itki: 1 }),
    L('uma', 'Büyükayı', 'Gök kendi de dönüyor', { link: 8, dial: 'A', dw: 5, p: 2, itki: 1 }),
    L('dra', 'Ejderha', 'Karanlıkta dönen kuyruk', { link: 8, dial: 'B', s: 2, k: 1, itki: 1 }),
    L('ser', 'Yılan', 'Aynalar arasında', { link: 7, dial: 'A', m: 1, itki: 1 }),
    L('oph', 'Yılancı', 'Yağmurda dönen gök', { link: 8, dial: 'B', met: 18, p: 1, b: [1], itki: 1 }),
    L('her', 'Herkül', 'On iki görevden dokuzu', { link: 9, dial: 'A', hid: 1, d: 1, k: 1, itki: 1 }),
    L('anahtar', 'Kalbin Anahtarı', 'Özgün figür', { link: 8, dial: 'B', o: 2, n: 2, p: 1, itki: 1 }),
    L('gul', 'Kızıl Gül', 'Tutulma: Dönen Karanlık', { boss: 5, link: 9, dial: 'A', dw: 4, p: 1, itki: 1 }) ] },
  { title: 'Ufkun Ötesi', sub: 'Güney yıldızları ve kalbin göğü', color: '#ffcf8a', sky: 'guney', needStars: 86, levels: [
    L('cru', 'Güneyhaçı', 'Yeni: solucan deliği', { link: 5, h: 1, b: [1], itki: 1 }),
    L('gru', 'Turna', 'Delikten deliğe', { link: 7, h: 1, k: 1, itki: 1 }),
    L('phe', 'Anka', 'Yeni: iten beyaz cüce', { link: 7, c: 2, itki: 1 }),
    L('pav', 'Tavus', 'Yüz göz, bir hedef', { link: 8, c: 1, h: 1, hid: 1, itki: 1 }),
    L('cen', 'Erboğa', 'Bilgenin sırası', { link: 8, h: 1, v: 1, o: 2, itki: 1 }),
    L('arg', 'Argo Gemisi', 'Fırtınada yelken', { link: 9, met: 16, k: 1, g: 1, itki: 1 }),
    L('mektup', 'Aşk Mektubu', 'Satır arasını oku', { link: 8, c: 1, d: 1, s: 2, hid: 1, itki: 1 }),
    L('sonsuz', 'Sonsuzluk', 'Dönen iki halka', { link: 9, dial: 'B', dw: -5, h: 1, k: 1, itki: 1 }),
    L('yuva', 'Yuvamız', 'Bildiğiniz her şey', { link: 9, r: 1, g: 1, n: 2, met: 18, hid: 1, itki: 1 }),
    L('ikikalp', 'İki Kalp, Tek Gök', 'Son tutulma', { boss: 6, link: 10, r: 1, y: 3, met: 16, itki: 1 }) ] },
];
export const LEVELS = chapters.flatMap((ch, ci) => ch.levels.map(l => ({ ...l, ch: ci, sky: ch.sky, color: ch.color })));
LEVELS[59].sky = LEVELS[58].sky = LEVELS[57].sky = LEVELS[56].sky = LEVELS[9].sky = 'kalp';
export const FREE = 0; // "Bizim Takımyıldızımız" bölüm numarası
/** Gök Atlası görünümlü bölüm ekranı (menu.js, yalnız açılınca yüklenir) */
export function renderMenu(el, api) { let off, dead; import('./menu.js').then(m => { if (!dead) off = m.mount(el, api, chapters, LEVELS); }); return () => { dead = true; off?.(); }; }
