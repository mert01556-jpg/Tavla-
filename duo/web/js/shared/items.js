// Rüya Adası eşya kataloğu: ada, mağaza ve hediyeler buradan okur. price: sevgi puanı (0 = armağan), lv: ortak seviye kilidi.
//   m: ada.bin içindeki model · act: dokununca ne olur · flat: çimin üstüne serilir, yürünür · on: güvertede de durur
import { OUTFITS, ACCESSORIES, HAIR_STYLES, HAIRS, lookFor } from './looks.js';
import { SKINS as CARS, DEFAULT as CAR0 } from '../games/race/skins.js';

export const CATS = [
  { id: 'agac', name: 'Ağaçlar', stall: 'Koru Tezgâhı', ic: 'trees', c: '#7fd68a' }, { id: 'cicek', name: 'Çiçekler', stall: 'Çiçekçi', ic: 'flower-2', c: '#ff9fc4' },
  { id: 'isik', name: 'Işıklar', stall: 'Fenerci', ic: 'lamp', c: '#ffd27a' }, { id: 'oturma', name: 'Oturma', stall: 'Keyif Köşesi', ic: 'armchair', c: '#f0b48a' },
  { id: 'dost', name: 'Dostlar', stall: 'Minik Patiler', ic: 'paw-print', c: '#ffb870' }, { id: 'yapi', name: 'Yapılar', stall: 'Düş Mimarı', ic: 'house', c: '#a9b8ff' },
  { id: 'yol', name: 'Yollar', stall: 'Taş Ustası', ic: 'footprints', c: '#d8c4a8' }, { id: 'su', name: 'Su', stall: 'Pınar Başı', ic: 'droplets', c: '#6fdcf5' },
  { id: 'sus', name: 'Süsler', stall: 'Meraklı Raflar', ic: 'gem', c: '#c79bff' }, { id: 'mevsim', name: 'Özel Günler', stall: 'Bayram Yeri', ic: 'party-popper', c: '#ff8f9f' },
  { id: 'kiyafet', name: 'Kıyafet', stall: 'Terzi', ic: 'shirt', c: '#ff8fc4' }, { id: 'araba', name: 'Araba', stall: 'Boya Atölyesi', ic: 'car', c: '#8fc4ff' },
];
const I = (cat, rows) => rows.map(([id, name, price, lv, d, o]) => ({ id, name, cat, price, lv, d, m: id, ...o }));
export const ITEMS = [
  ...I('agac', [
    ['kiraz', 'Kiraz Ağacı', 180, 1, 'İlk rüzgârda pembe bir yağmur başlatır.'], ['limon', 'Limon Ağacı', 120, 1, 'Saksısıyla gelir, kokusu bedava.', { on: 1 }], ['cam', 'Gümüş Çam', 160, 2, 'Kışın karı en güzel o taşır.'], ['hus', 'Huş Korusu', 200, 3, 'Üç ince gövde, bir avuç hışırtı.'],
    ['palmiye', 'Palmiye', 220, 4, 'Kıyıya en çok o yakışır.'], ['akcaagac', 'Akçaağaç', 240, 6, 'Adanın kalıcı sonbaharı.'], ['sogut', 'Salkım Söğüt', 320, 9, 'Altına saklanan iki kişiyi kimseye söylemez.'], ['kalpagac', 'Kalp Ağacı', 520, 14, 'Yaprakları kalp biçiminde budanmış, sevgiyle beslenir.']]),
  ...I('cicek', [
    ['papatya', 'Papatya Öbeği', 60, 1, 'Seviyor, sevmiyor… Hep seviyor.', { walk: 1 }], ['saksi', 'Saksı Üçlüsü', 80, 1, 'Güverteye renk katan üç kafadar.', { on: 1 }], ['planter', 'Menekşe Saksısı', 70, 1, 'Mor menekşeler gölgede de açar.', { on: 1 }], ['lale', 'Lale Tarhı', 140, 2, 'Baharın en gösterişli selamı.'],
    ['lavanta', 'Lavanta Tarhı', 150, 2, 'Yanından geçenin omzuna koku bırakır.'], ['karma', 'Kır Çiçeği Tarhı', 160, 3, 'Acı bakla, sardunya ve ışıldayan mavi çiçekler.'], ['gul', 'Krem Gül Tarhı', 190, 3, 'Geceleri hafifçe parlayan güller.'], ['aycicegi', 'Ayçiçekleri', 130, 4, 'Beşi de güneşe döner.'],
    ['gulpembe', 'Pembe Gül Tarhı', 210, 5, 'İlk buluşma pembesi.'], ['ortanca', 'Ortanca Çalısı', 170, 6, 'Bir dalda mavi, bir dalda pembe.'], ['mantar', 'Işıldayan Mantarlar', 340, 11, 'Karanlık çökünce kendi ışıklarını yakarlar.']]),
  ...I('isik', [
    ['fener', 'Güverte Feneri', 60, 1, 'Cam fener, içinde sıcak bir alev.', { on: 1 }], ['fener2', 'Pirinç Fener', 80, 1, 'Kısa boylu, geniş yürekli.', { on: 1 }], ['mumyolu', 'Mum Yolu', 90, 1, 'Yedi mum, tek bir yön.', { on: 1, walk: 1 }], ['kavanoz', 'Kavanoz Lamba', 110, 2, 'Bir kavanoz dolusu akşamüstü.'],
    ['isikdirek', 'Ampul Kemeri', 180, 3, 'İki direk arasına asılmış küçük bir kutlama.', { walk: 1 }], ['kagitfener', 'Kâğıt Fenerler', 190, 4, 'Rüzgârla konuşan üç renk.'], ['sokak', 'Sokak Lambası', 170, 5, 'Altında vedalaşmak zordur.'], ['ates', 'Ateş Çukuru', 230, 6, 'Kestane, battaniye ve uzun sohbetler.'], ['neonkalp', 'Neon Kalp', 420, 12, 'Adanın en iddialı tabelası.', { on: 1 }]]),
  ...I('oturma', [
    ['kutuk', 'Kütük Tabureler', 70, 1, 'İki tabure, bir sehpa. Hepsi aynı ağaçtan.', { act: 'sit' }], ['bank', 'Bahçe Bankı', 120, 1, 'İki kişilik. Hep iki kişilik.', { act: 'sit', on: 1 }], ['sezlong', 'Çift Şezlong', 140, 2, 'Biri mavi, biri pembe.', { act: 'sit' }], ['piknik', 'Piknik Örtüsü', 150, 2, 'Sepeti hazır, kareli örtüsü serili.', { act: 'sit', game: 'pisti', walk: 1, flat: 1 }],
    ['masa', 'Çay Masası', 220, 4, 'Taze güller ve iki fincan.', { act: 'sit', game: 'tavla', on: 1 }], ['hamak', 'Hamak', 260, 5, 'Yan yana sığarsınız, söz.', { act: 'sit' }], ['koltuk', 'Hasır Koltuk', 300, 8, 'Bahçeye taşınmış bir oturma odası.', { act: 'sit', game: 'quiz', on: 1 }], ['yumurta', 'Yumurta Salıncak', 380, 10, 'Kitap okumanın resmî yeri.', { act: 'sit', on: 1 }]]),
  ...I('dost', [
    ['kedi', 'Tekir', 250, 2, 'Çağırınca gelmez, istediğinde sokulur.', { act: 'pet', say: 'mırıldanıyor' }], ['kus', 'Mavi Kuş', 140, 1, 'Her sabah aynı şarkı, hep yeni.', { act: 'pet', say: 'cıvıldıyor' }], ['tavsan', 'Pamuk', 220, 3, 'Havuç gördüğünde üç kez zıplar.', { act: 'pet', say: 'burnunu oynatıyor' }], ['kopek', 'Badem', 300, 4, 'Adım attığınız her yere gelir.', { act: 'pet', say: 'kuyruk sallıyor' }],
    ['ordek', 'Vakvak', 200, 5, 'Paytak yürür, ciddi bakar.', { act: 'pet', say: 'vaklıyor' }], ['kaplumbaga', 'Ağırbaş', 260, 7, 'Acelesi yok, çünkü zaten evde.', { act: 'pet', say: 'gülümsüyor' }], ['kedi2', 'Duman', 340, 9, 'Gri tüylü, bal gözlü bir gece bekçisi.', { act: 'pet', say: 'mırıldanıyor' }], ['kus2', 'Pembe Kuş', 220, 8, 'Mavi Kuş’un en yakın arkadaşı.', { act: 'pet', say: 'cıvıldıyor' }], ['kopek2', 'Karamel', 380, 13, 'Gözünde bir yama, kalbinde bir ada.', { act: 'pet', say: 'kuyruk sallıyor' }]]),
  ...I('yapi', [
    ['teleskop', 'Teleskop', 0, 1, 'Yıldızları birlikte okuyun.', { act: 'game', game: 'stars', one: 1 }], ['gozlemevi', 'Gözlemevi', 0, 1, 'Kubbe açılınca gökyüzü içeri girer.', { act: 'game', game: 'stars', one: 1, k: .85 }], ['sinema', 'Açık Hava Sineması', 0, 1, 'Perdede hep sizin filminiz var.', { act: 'cinema', one: 1, k: .9 }], ['araba', 'Araba Meydanı', 0, 1, 'Seçtiğiniz boyayla parlayan arabanız.', { act: 'game', game: 'race', one: 1, k: .92, walk: 0 }],
    ['gramofon', 'Gramofon', 260, 2, 'Plağı değiştirin, adanın havası değişsin.', { act: 'music', one: 1, on: 1 }], ['cadir', 'Falcı Çadırı', 420, 3, 'Aklınızdan geçeni partneriniz bilir mi?', { act: 'game', game: 'telepathy', one: 1 }], ['kursu', 'Sırlar Köşkü', 460, 4, 'Defter açık, kalem hazır.', { act: 'game', game: 'secrets', one: 1 }], ['kulube', 'Sırlı Kulübe', 560, 6, 'Işığı yanıyor, masasında çözülmemiş bir dosya var.', { act: 'game', game: 'detective', one: 1 }],
    ['labirent', 'Çit Labirenti', 520, 7, 'İçinde iki yol var, ikisi de birbirine çıkar.', { act: 'game', game: 'maze', one: 1 }], ['magara', 'Kristal Mağara', 640, 9, 'Işık kuşları geceyi burada geçirir.', { act: 'game', game: 'birds', one: 1 }], ['kapi', 'Dünyalar Kapısı', 780, 11, 'Bir adım ötesi başka bir dünya.', { act: 'game', game: 'worlds', one: 1 }]]),
  ...I('yol', [
    ['tas', 'Basamak Taşı', 15, 1, 'Yan yana dizin, yolunuz çıksın.', { flat: 1, walk: 1, k: .66 }], ['ahsapyol', 'Ahşap Yol', 25, 1, 'Altı tahta, düz bir niyet.', { flat: 1, walk: 1 }], ['cakil', 'Çakıl Yol', 20, 2, 'Ayak sesini sever.', { flat: 1, walk: 1 }], ['tugla', 'Tuğla Yol', 30, 3, 'Eski bir mahalleden getirildi.', { flat: 1, walk: 1 }], ['kalptas', 'Kalp Taşı', 60, 5, 'Üstüne basınca hafifçe ısınır.', { flat: 1, walk: 1 }]]),
  ...I('su', [['kusbanyosu', 'Kuş Banyosu', 130, 2, 'Küçük misafirler için küçük bir havuz.'], ['golet', 'Nilüfer Göleti', 360, 6, 'Vakvak’ın hayalindeki ev.'], ['cesme', 'Kalpli Çeşme', 480, 10, 'Suyu hiç kesilmez, dilek kabul eder.'], ['selale', 'Mini Şelale', 720, 16, 'Kayaların arasından sızan serin bir ses.']]),
  ...I('sus', [
    ['cit', 'Çiçekli Çit', 40, 1, 'Beyaz boyalı, sarmaşıklı.'], ['posta', 'Posta Kutusu', 90, 1, 'İçinde hep bir mektup varmış gibi durur.'], ['bisiklet', 'Bisiklet', 200, 3, 'Sepeti çiçek dolu.'], ['kemer', 'Gül Kemeri', 340, 5, 'Altından el ele geçilir.', { walk: 1, k: 1.35 }], ['kuyu', 'Dilek Kuyusu', 380, 7, 'Bir dilek fısıldayın, fener olup yükselsin.', { act: 'wish' }],
    ['degirmen', 'Yel Değirmeni', 460, 8, 'Rüzgârı un ufak eder.'], ['tekne', 'Kürekli Kayık', 320, 9, 'Kıyıya çekilmiş, akşamı bekliyor.', { act: 'sit' }], ['kalpheykel', 'Kalp Heykeli', 420, 12, 'Fotoğraf çektirmek zorunludur.'], ['ucurtma', 'Uçurtma', 160, 4, 'İpi sizde, aklı bulutlarda.'], ['balon', 'Sıcak Hava Balonu', 900, 18, 'Demirli duruyor. Şimdilik.'], ['fenerkule', 'Deniz Feneri', 1100, 22, 'Uzaktakine “buradayım” demenin en parlak yolu.']]),
  ...I('mevsim', [
    ['hediye', 'Hediye Yığını', 120, 1, 'İçinde ne olduğunu söylemek yasak.', { on: 1 }], ['balonlar', 'Kalp Balonlar', 160, 2, 'Yıl dönümleri ve sıradan salılar için.', { on: 1 }], ['semsiye', 'Plaj Şemsiyesi', 180, 3, 'Yazın resmî gölgesi.', { act: 'sit' }], ['kabak', 'Gülen Kabaklar', 200, 4, 'Korkutmaya çalışıyorlar, beceremiyorlar.', { on: 1 }], ['hilal', 'Hilal Fener', 260, 5, 'Ramazan akşamlarının yumuşak ışığı.', { on: 1 }], ['kardanadam', 'Kardan Adam', 220, 5, 'Güneşte bile erimez, denedik.'], ['yilbasi', 'Yılbaşı Ağacı', 380, 6, 'Dibinde üç paket, tepesinde bir yıldız.']]),
];
const byId = new Map(ITEMS.map(i => [i.id, i])); export const itemById = id => byId.get(id);

/** Terzi: kombin, aksesuar, saç. id: 'o/boy/dj' */
export const WEAR = ['boy', 'girl'].flatMap(k => [
  ...OUTFITS[k].map((o, i) => ({ id: `o/${k}/${o.id}`, slot: 'outfit', kind: k, ref: o.id, name: o.name, price: o.price, lv: o.price >= 1500 ? 15 : o.price >= 600 ? 7 : o.price >= 400 ? 3 : 1, cat: 'kiyafet', d: 'Kombin', i })),
  ...ACCESSORIES[k].map((o, i) => ({ id: `a/${k}/${o.id}`, slot: 'acc', kind: k, ref: o.id, name: o.name, price: o.price, lv: o.price >= 900 ? 12 : o.price >= 300 ? 4 : 1, cat: 'kiyafet', d: 'Aksesuar', i })),
  ...HAIR_STYLES[k].map((o, i) => ({ id: `h/${k}/${o.id}`, slot: 'hairStyle', kind: k, ref: o.id, name: o.name, price: o.price || 0, lv: 1, cat: 'kiyafet', d: 'Saç modeli', i })),
  ...HAIRS.map((o, i) => ({ id: `c/${k}/${o.id}`, slot: 'hair', kind: k, ref: o.id, color: o.color, name: o.name, price: o.price || 0, lv: 1, cat: 'kiyafet', d: 'Saç rengi', i })),
]);
export const CARSKINS = CARS.map(c => ({ ...c, cat: 'araba', lv: c.price >= 600 ? 8 : c.price >= 300 ? 4 : 1, d: 'Araba boyası' }));

/** Eşya sahipliği ve görünüm: hepsi ortak kasada, çevrimdışı da birleşir. S: store */
export const wearOwned = (S, w) => !w.price || !!S.get('isl/own/' + w.id, 0);
export const carOwned = (S, id) => !CARS.find(c => c.id === id)?.price || !!S.get('g/race/own/' + id, 0);
export const carOf = (S, role) => CARS.find(c => c.id === S.get('g/race/skin' + role, CAR0[role])) || CARS[0];
/** Adadaki ortak araba: en son seçilen boyayla parlar, iki telefonda aynı görünür */
export const carShared = S => { const e = S.list('g/race/skin')[0]; return CARS.find(c => c.id === e?.v) || carOf(S, 'A'); };
const GIRL = ['elif', 'mira'], BOY = ['can', 'deniz'];
/** Oyuncunun kayıtlı seçimi {kind, outfit, hairStyle, hair, skin, eyes, acc} */
export function lookData(S, role, avatar) { const v = S.get('isl/look/' + role, null) || {}; return { kind: GIRL.includes(avatar) ? 'girl' : BOY.includes(avatar) ? 'boy' : role === 'B' ? 'girl' : 'boy', outfit: 'gunluk', acc: '', ...v }; }
/** createChibi'ye verilecek görünüm */
export function lookOf(S, role, avatar, over) {
  const v = { ...lookData(S, role, avatar), ...over }, o = {}; for (const k of ['hairStyle', 'hair', 'skin', 'eyes']) if (v[k]) o[k] = v[k]; const l = lookFor(v.kind, v.outfit, o); if (v.acc && ACCESSORIES[v.kind].some(a => a.id === v.acc)) l.accessory = [...(l.accessory || []).filter(a => (a.type || a) !== v.acc), v.acc]; return l;
}
/** Baştan gelen yerleşim: [kimlik, eşya, x, z, açı] (ada merkezine göre metre, radyan) */
export const DEFAULTS = [
  ['d-karma', 'karma', -1.95, 2.85, .3], ['d-gul', 'gul', 1.95, 2.9, -.35], ['d-f1', 'fener', -1.45, 1.0, .3], ['d-f2', 'fener2', -1.02, 1.3, .1], ['d-f3', 'fener', 1.55, .3, -.2], ['d-pl', 'planter', -2.0, .5, 0],
  ['d-goz', 'gozlemevi', -4.0, -7.0, 0], ['d-tel', 'teleskop', -2.75, -4.4, .6], ['d-sin', 'sinema', 4.2, -6.0, -.35], ['d-sez', 'sezlong', 4.15, -1.1, 3.0], ['d-car', 'araba', 2.95, -3.5, -.55],
  ['d-t1', 'tas', .28, 2.45, 0], ['d-t2', 'tas', -.28, 2.85, 1.3], ['d-t3', 'tas', .26, 3.3, 2.6], ['d-t4', 'tas', -.22, 3.8, 3.9], ['d-t5', 'tas', .24, 4.3, 5.2], ['d-t6', 'tas', -.2, 4.85, .3], ['d-t7', 'tas', .2, 5.4, 1.6], ['d-cit1', 'cit', -4.5, 2.2, .7], ['d-pos', 'posta', 1.25, 5.3, -.3],
];
/** Yerleşim birleşimi → [{id, t, x, z, r, inv}] ; hediyeler ve satın alınanlar dahil */
export function layout(S) {
  const out = [], seen = new Set(); const add = (id, v) => { if (seen.has(id)) return; seen.add(id); if (v && v.t && itemById(v.t)) out.push({ id, t: v.t, x: v.x, z: v.z, r: v.r || 0, inv: v.x == null }); };
  for (const e of S.list('isl/i/')) add(e.id, e.v); for (const [id, t, x, z, r] of DEFAULTS) add(id, { t, x, z, r }); return out;
}
export const countOf = (S, t) => layout(S).filter(i => i.t === t).length;
