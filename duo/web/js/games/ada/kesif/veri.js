// Keşif ve birliktelik: bütün tablolar ve metinler. Kimlikler kayda yazılır, değiştirme; yeni satır ekleyebilirsin.
import { clamp } from '../../../core/util.js';

// ───────── balıklar ───────── yer: iskele | kiyi | gol | acik (tekne) · saat: ada saati aralığı (yoksa hep) · z: güçlük 1–5 · n: bolluk · p: para · dev: iki kişi ister
const B = (ad, yer, saat, z, kg, n, p, d, dev) => ({ ad, yer, saat, z, kg, n, p, d, dev });
export const BALIK = {
  istavrit: B('İstavrit', 'iskele kiyi', 0, 1, [.05, .3], 10, 8, 'İskeleye gelen herkesin ilk arkadaşı.'),
  sardalya: B('Sardalya', 'iskele kiyi acik', 0, 1, [.04, .15], 9, 7, 'Asma yaprağına sarılmayı bekler.'),
  uskumru: B('Uskumru', 'iskele acik', [6, 19], 2, [.2, .9], 7, 14, 'Çizgili pijamasıyla dolaşır.'),
  barbun: B('Barbun', 'kiyi', [6, 20], 2, [.1, .5], 6, 18, 'Kızarınca değil, doğuştan pembe.'),
  cipura: B('Çipura', 'kiyi iskele', [7, 19], 2, [.3, 2.4], 5, 22, 'Alnındaki altın çizgi doğuştan.'),
  levrek: B('Levrek', 'iskele kiyi', [17, 31], 3, [.5, 5.5], 5, 28, 'Gece avlanır, gündüz numara yapar.'),
  lufer: B('Lüfer', 'iskele', [16, 22], 4, [.6, 4], 3, 42, 'Boğazın efendisi, misinanın düşmanı.'),
  palamut: B('Palamut', 'acik', [6, 20], 3, [.8, 3.5], 6, 30, 'Bol olduğu yıl herkes komşusuna götürür.'),
  mercan: B('Mercan', 'acik', [6, 20], 3, [.3, 2], 5, 34, 'Kayalıkların süslüsü.'),
  kalkan: B('Kalkan', 'acik iskele', [19, 31], 4, [2, 10], 2, 70, 'Üstünde düğmeleri var, altında pazarlık.'),
  alabalik: B('Alabalık', 'gol', [6, 21], 2, [.2, 1.6], 8, 18, 'Soğuk suyun benekli dansçısı.'),
  sazan: B('Sazan', 'gol', 0, 2, [.6, 9], 8, 16, 'Her yeme atlar, adı da oradan.'),
  koi: B('Koi', 'gol', [7, 19], 3, [.5, 5], 3, 48, 'Göletin yaşayan tablosu. Şans getirir derler.'),
  yayin: B('Yayın', 'gol', [20, 30], 5, [9, 55], 2, 130, 'Göletin dibindeki bıyıklı efsane.', 1),
  kilicbaligi: B('Kılıç Balığı', 'acik', [16, 30], 5, [20, 110], 1.6, 180, 'Kılıcı var ama kını yok.', 1),
  orkinos: B('Orkinos', 'acik iskele', [6, 17], 5, [40, 190], 1.6, 210, 'Tek kişi çekerse o seni tutar.', 1),
  fenerbaligi: B('Fener Balığı', 'acik iskele', [21, 30], 4, [1, 6], 2, 85, 'Karanlıkta kendi yolunu kendi aydınlatır.'),
  yildiz: B('Yıldız Balığı Prensi', 'iskele gol acik', [22, 29], 4, [1, 3], .8, 160, 'Yalnız gece, yalnız âşıklara görünürmüş.'),
};
export const COP = { cizme: { ad: 'Eski Çizme', p: 1, d: 'Teki sende. Öteki kimde acaba?' }, sise: { ad: 'Şişe', p: 25, d: 'İçinde eski bir not ve birkaç altın var.' } };
export const YER_AD = { iskele: 'iskele', kiyi: 'kumsal', gol: 'gölet', acik: 'tekneyle açık deniz' };
const saatte = (s, h) => !s || (h >= s[0] && h < s[1]) || (h + 24 >= s[0] && h + 24 < s[1]);
export const suda = (yer, h, ikisi) => Object.keys(BALIK).filter(k => { const b = BALIK[k]; return b.yer.includes(yer) && saatte(b.saat, h) && (!b.dev || ikisi); });
export const kgT = k => k < 1 ? Math.round(k * 1000) + ' gr' : k.toFixed(k < 10 ? 2 : 1).replace('.', ',') + ' kg';
export const saatAd = s => !s ? 'günün her saati' : s[0] >= 19 ? 'gece' : s[0] >= 16 ? 'akşamüstü' : s[1] <= 17 ? 'sabahtan öğleye' : 'gündüz';

// ───────── kıyı ve orman buluntuları ─────────
export const BULUNTU = {
  d_minare: { ad: 'Deniz Minaresi', n: 9, p: 5, d: 'Kulağına daya, bizim deniz.', yer: 'kiyi' },
  d_tarak: { ad: 'Tarak Kabuğu', n: 9, p: 5, d: 'Denizkızının saç tarağı.', yer: 'kiyi' },
  d_yildiz: { ad: 'Deniz Yıldızı', n: 6, p: 9, d: 'Düşen yıldızların tatil yeri.', yer: 'kiyi' },
  d_cam: { ad: 'Deniz Camı', n: 6, p: 9, d: 'Dalgalar kırk yılda yontmuş.', yer: 'kiyi' },
  d_mercan: { ad: 'Mercan Dalı', n: 4, p: 14, d: 'Kıyıya vuran minik ağaç.', yer: 'kiyi' },
  d_istiridye: { ad: 'İnci Tanesi', n: 2, p: 40, d: 'Sabreden istiridyenin ödülü.', yer: 'kiyi' },
  d_anahtar: { ad: 'Paslı Anahtar', n: 1.4, p: 25, d: 'Hangi kapının, kimse bilmiyor.', yer: 'kiyi' },
  o_kozalak: { ad: 'Kozalak', n: 9, p: 4, d: 'Çamın bıraktığı kartvizit.', yer: 'orman' },
  o_palamut: { ad: 'Meşe Palamudu', n: 8, p: 5, d: 'İçinde koca bir ağaç uyuyor.', yer: 'orman' },
  o_tuy: { ad: 'Mavi Tüy', n: 5, p: 10, d: 'Alakarga aceleyle çıkmış.', yer: 'orman' },
  d_fosil: { ad: 'Taş Olmuş Kabuk', n: 2.4, p: 22, d: 'Orman bir zamanlar denizmiş.', yer: 'orman' },
  o_yonca: { ad: 'Dört Yapraklı Yonca', n: 1.4, p: 35, d: 'Bir yaprağı şans, üçü sen.', yer: 'orman' },
};
/** Buluntu çıkabilecek noktalar [x, z] */
export const NOKTA = {
  kiyi: [[31.6, 7.6], [33.0, 9.0], [35.2, 7.9], [30.4, 9.6], [28.6, 10.8], [36.6, 8.0], [13.8, 26.6], [11.4, 31.4], [14.6, 25.2], [12.6, 29.0], [6.2, 34.2], [3.4, 34.4], [10.4, 26.0], [32.4, 6.6]],
  orman: [[-29.4, -20.6], [-34.6, -21.4], [-37.2, -16.6], [-27.6, -25.6], [-32.8, -27.8], [-41.4, -23.4], [-24.6, -30.2], [-36.4, -31.0], [-44.0, -15.8], [-28.8, -14.2], [-40.4, -10.4], [-22.6, -22.6], [-19.4, -29.6], [-31.6, -34.0]],
};
export const DILIM = 3 * 3600e3; // buluntular 3 saatte bir tazelenir
export const kac = x => { x = Math.sin(x * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Bu dilimin buluntuları: iki telefonda aynı → [{i, tur, x, z, r}] */
export function buluntular(dilim) {
  const L = []; let i = 0; for (const [yer, n] of [['kiyi', 6], ['orman', 5]]) { const N = NOKTA[yer].map((q, k) => [kac(dilim * 3.7 + k * 11.3 + (yer === 'orman' ? 500 : 0)), q]).sort((a, b) => a[0] - b[0]), T = Object.keys(BULUNTU).filter(k => BULUNTU[k].yer === yer), top = T.reduce((s, k) => s + BULUNTU[k].n, 0);
    for (let k = 0; k < n; k++) { let r = kac(dilim * 7.1 + k * 23.9 + (yer === 'orman' ? 90 : 0)) * top, tur = T[0]; for (const t of T) if ((r -= BULUNTU[t].n) <= 0) { tur = t; break; } const [x, z] = N[k][1]; L.push({ i: i++, tur, x, z, r: kac(dilim + k * 5.7) * 6.28 }); } } return L;
}

// ───────── dürbünle görülenler ───────── gece: 1 gece, 0 gündüz, yoksa hep
export const GORUNTU = {
  yelkenli: { ad: 'Yelkenli', d: 'Ufukta hep aynı turuncu yelken. Bir gün uğrar.', gece: 0 },
  balon: { ad: 'Sıcak Hava Balonu', d: 'İçindekiler el sallıyor olabilir.', gece: 0 },
  balina: { ad: 'Balina Kuyruğu', d: 'Bir göründü, bir kayboldu. İnanan inansın.' },
  yunus: { ad: 'Yunuslar', d: 'Tekneyle hızlanınca yarışa gelirler.', yer: 'tekne' },
  fok: { ad: 'Fok Reis', d: 'Kayalığın tek kiracısı. Aidat ödemez.' },
  kaplumbaga: { ad: 'Kaplumbağa', d: 'Kumsala her gün iner, acelesi hiç yok.', yer: 'kumsal' },
  kalp: { ad: 'Kalp Takımyıldızı', d: 'Gökyüzünde de bir işaret varmış.', gece: 1, yildiz: [[0, -.9], [-.85, -.1], [-.95, .5], [-.5, .85], [0, .45], [.5, .85], [.95, .5], [.85, -.1]] },
  caydanlik: { ad: 'Çaydanlık Takımyıldızı', d: 'Gökte bile çay demleniyor.', gece: 1, yildiz: [[-.5, -.7], [.5, -.7], [.75, .1], [.25, .6], [-.25, .6], [-.6, .2], [-1.05, .45], [-.62, -.25]] },
  martikus: { ad: 'Büyük Martı Takımyıldızı', d: 'Simidini koru.', gece: 1, yildiz: [[-1.1, .4], [-.5, .75], [0, .15], [.5, .75], [1.1, .4], [.35, -.1], [0, -.6], [-.35, -.1]] },
};

// ───────── sırlar ─────────
export const SIR = {
  mantar: { ad: 'Mantar Ezgisi', ipucu: 'Ormandaki mantarlar aynı sırayla şarkı söyler.', d: 'Beş mantar, bir ezgi, bir orman dolusu ateş böceği.' },
  magara: { ad: 'Dört Kristal', ipucu: 'Şelalenin arkasında uyuyan taşlar var.', d: 'Kristaller uyanınca duvarda iki kişilik eski bir resim belirdi.' },
  fener: { ad: 'Fenerden Selam', ipucu: 'Fenerin tepesinden gece ışık salla.', d: 'Işık adanın öbür ucundan bile görünüyor.' },
  fok: { ad: 'Fok Reis', ipucu: 'Güneydoğudaki kayalığa tekneyle yanaş.', d: 'Balık ikram edene kuyruk çırpıyor.' },
  yakamoz: { ad: 'Yakamoz', ipucu: 'Gece tekneyle açıl, suya bak.', d: 'Kürek değen yer yıldız oluyor.' },
  gunbatimi: { ad: 'İki Kişilik Gün Batımı', ipucu: 'Batıdaki bankta gün batımını sonuna kadar izleyin.', d: 'Güneş gitti, siz kaldınız.' },
};

// ───────── hikâye: fenerci Rıfat ile Suna ───────── gun: ilk girişten kaç gün sonra ortaya çıkar
export const HIKAYE = [
  { gun: 0, yer: 'posta kutusu', x: -9.6, z: 8.3, ad: 'Hoş geldiniz', y: 'Bu ada uzun zamandır iki kişilik bekliyor.\nEv biraz yıkık, toprak iyi, komşu yok.\nBir haftada yaptık biz onu. Siz de yaparsınız.', im: 'Fenerci Rıfat' },
  { gun: 1, yer: 'iskele', x: 25.6, z: 28.9, ad: 'Mavi kayık', y: 'Kayığı Suna boyadı. Kırmızı dedim, mavi yaptı.\nİkisi de duruyor işte, küsmedik.', im: 'Rıfat' },
  { gun: 2, yer: 'değirmen', x: 11.9, z: -12.4, ad: 'İlk ekmek', y: 'İlk ekmeğimiz taş gibiydi. Rıfat “çok güzel” dedi, üç dilim yedi.\nO gün anladım bu adada kalacağımızı.', im: 'Suna' },
  { gun: 4, yer: 'gölet kıyısı', x: -7.9, z: -10.2, ad: 'Küs taşı', y: 'Tartışınca ikimiz de bu taşa gelirdik.\nYer dar olduğundan barışmak zorunda kalırdık.', im: 'Suna' },
  { gun: 6, yer: 'orman', x: -33.6, z: -20.2, ad: 'Mantarların şarkısı', y: 'Mantarlara sırayla dokun: mavi, mor, turuncu, mor, mavi.\nBunu kimseye söyleme. Ona söyle.', im: 'Suna' },
  { gun: 9, yer: 'şelale mağarası', x: .9, z: -24.6, ad: 'Duvardaki resim', y: 'O kış geceler uzundu, duvara ikimizi çizdim.\nSuna’nın burnu olmadı, hâlâ konuşur.', im: 'Rıfat' },
  { gun: 12, yer: 'gün batımı bankı', x: -50.2, z: -3.4, ad: 'Kırk yıl', y: 'Kırk yıl aynı banktan aynı güneşe baktık.\nHiçbiri ötekine benzemedi.', im: 'Rıfat' },
  { gun: 16, yer: 'fenerin tepesi', x: 47.6, z: -7.6, ad: 'Işığı size bırakıyoruz', y: 'Artık karşı kıyıda torunlara bakıyoruz.\nGece fenere çıkıp ışığı sallarsanız görürüz.\nAda sizin. Birbirinize iyi bakın.', im: 'Suna ve Rıfat' },
];

// ───────── ortak hazine ───────── yer adını A, yönü ve adımı B okur (her durakta yer değişir)
export const DURAK = [
  ['kuyu', 'suyun iple çekildiği yer'], ['degirmen', 'tekerleğin suyla döndüğü yer'], ['cardak', 'denize bakan masanın yanı'], ['meyvelik', 'elmaların gölgesi'], ['kavsak', 'okların iki yana baktığı direk'], ['gunbatimi', 'güneşin uğurlandığı bank'],
  ['sahil', 'ateşin kuma yakın olduğu kıyı'], ['kopru', 'derenin üstünden geçilen tahta yay'], ['agil', 'çitlerin ardındaki çayır'], ['orman', 'mantarların ışık verdiği ağaçlar'], ['gol', 'şelalenin döküldüğü sakin su'], ['kule', 'merdivenle göğe çıkılan yer'], ['fener', 'kırmızı beyaz kulenin kapısı'],
];
export const YON = [['güneye, denize doğru', 0, 1], ['doğuya, fenere doğru', 1, 0], ['kuzeye, şelaleye doğru', 0, -1], ['batıya, güneşin battığı yana', -1, 0]];

// ───────── ilk dakikalar ─────────
export const ADIM = [
  { id: 'yuru', ik: 'ok', ad: 'Adayı gez', d: 'Sol yanda parmağını sürükle', x: -9.6, z: 8.3 },
  { id: 'mektup', ik: 'zarf', ad: 'Posta kutusunu aç', d: 'Sana bir mektup var', x: -9.6, z: 9.4 },
  { id: 'ev', ik: 'cekic', ad: 'Kulübenizi kurun', d: 'Çekiçler evin önünde', x: -11.7, z: 5.2 },
  { id: 'dost', ik: 'pati', ad: 'Köpekle tanış', d: 'Evin önünde seni bekliyor', x: -9.4, z: 6.6 },
  { id: 'tarla', ik: 'filiz', ad: 'İlk tohumu ek', d: 'Evin aşağısındaki çitli toprak', x: -6.7, z: 18.4 },
  { id: 'balik', ik: 'olta', ad: 'İlk balığını tut', d: 'İskelenin ucunda olta hazır', x: 29.5, z: 24.3 },
  { id: 'ates', ik: 'ates', ad: 'Ateşin başına otur', d: 'Marşmelovlar hazır', x: 9.6, z: 29.6 },
  { id: 'foto', ik: 'kamera', ad: 'Bir fotoğraf çek', d: 'Kalp düğmesi → Fotoğraf', x: 0, z: 0 },
];

// ───────── hazır notlar ─────────
export const NOT = ['Bugün seni çok düşündüm', 'Akşam ateşin başında buluşalım', 'Balıkları sana bıraktım', 'Bu ada sensiz çok sessiz', 'Günün nasıl geçti?', 'Sarılma borcun var', 'Gün batımına yetiş', 'Seni seviyorum'];
/** Yalnızken çıkan küçük sürprizler: şişe metinleri */
export const SISE = ['Biri bu şişeyi iki kişi bulsun diye atmış.', '“Karşı kıyıdan selam. Bizde hava güzel, sizde?”', '“Bunu okuyan, bugün ona bir çay ısmarlasın.”', '“En iyi hazine yanında yürüyen kişi.”', 'Mürekkep dağılmış. Yalnız “…özledim” okunuyor.', '“Bir dilek tut. Tuttun mu? Yarısı onun.”'];

// ───────── ezgiler (telifi dolmuş ya da anonim) ─────────
const N = s => s.trim().split(/\s+/).map(t => { const [n, d] = t.split(':'); if (n === '-') return [0, +d || 1]; const m = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[n[0]] + (n.includes('#') ? 1 : 0) - (n.includes('b') ? 1 : 0) + (+n.slice(-1) - 4) * 12; return [261.63 * 2 ** (m / 12), +d || 1]; });
export const EZGI = [
  { id: 'tuna', ad: 'Mavi Tuna', kim: 'J. Strauss II', bpm: 168, vals: 1, n: N('D4 F#4 A4 A4:2 A5:1 A5:2 F#5:1 F#5:2 D4:1 D4 F#4 A4 A4:2 A5:1 A5:2 G5:1 G5:2 C#4:1 C#4 E4 B4 B4:2 B5:1 B5:2 G5:1 G5:2 C#4:1 C#4 E4 B4 B4:2 B5:1 B5:2 F#5:1 F#5:2 D4:1 D4 F#4 A4 D5:2 D5:1 D5:2 D5:1 E5 F#5 G5 B4:3 E5:3 G5:3 F#5:3 A4:3 F#5:2 E5:1 E5:2 B4:1 A4:3 D5:3') },
  { id: 'elise', ad: 'Elise İçin', kim: 'Beethoven', bpm: 152, n: N('E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:1.5 C4:.5 E4:.5 A4:.5 B4:1.5 E4:.5 G#4:.5 B4:.5 C5:1.5 E4:.5 E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:1.5 C4:.5 E4:.5 A4:.5 B4:1.5 E4:.5 C5:.5 B4:.5 A4:2') },
  { id: 'masal', ad: 'Eski Bir Masal', kim: 'Greensleeves', bpm: 132, vals: 1, n: N('A4:1 C5:2 D5:1 E5:1.5 F5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:2 A4:1 A4:1.5 G#4:.5 A4:1 B4:2 G#4:1 E4:2 A4:1 C5:2 D5:1 E5:1.5 F5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:1.5 B4:.5 A4:1 G#4:1.5 F#4:.5 G#4:1 A4:3') },
  { id: 'nese', ad: 'Neşeye Övgü', kim: 'Beethoven', bpm: 120, n: N('E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2') },
  { id: 'yildiz', ad: 'Küçük Yıldız', kim: 'Geleneksel', bpm: 112, n: N('C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2') },
];

// ───────── masalar ───────── oturaklar (veri.otur sırası), masa yüzü, varsayılan oyun
export const MASA = {
  cardak: { ad: 'Çardak', otur: [0, 1], oyun: 'tavla', x: 26.6, z: -1.3 },
  masa1: { ad: 'Teras', otur: [7, 8], oyun: 'okey', x: 26.6, z: -9.4 },
  masa2: { ad: 'Teras', otur: [9, 10], oyun: 'pisti', x: 38.4, z: -6.2 },
};
export const sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
