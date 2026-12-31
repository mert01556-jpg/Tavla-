// Çarkıfelek sözleri: çiftin atışması (SOZLER), tepki yelpazesi (TEPKI) ve sunucu Mikro'nun replikleri (sunucuSoz).
import { ek, fmt, hash } from '../../core/util.js';

export const SOZLER = {
  basla: {
    ben: ['Çark benim dilimden anlar', 'Hazır ol, sahne benim', 'Bu gece bütün harfler benden yana', 'Alkışları alayım {ad}', '!Teselli ödülünü seçtin mi?', '!Koltuğuna yaslan, izle öğren'],
    o: ['Işıklar sana, puanlar bana', 'Çarkı çok sevme, vefasızdır', 'Bol şans, lazım olacak', 'Seni izlemek de güzel, yenmek de', '!Sahne senin, ödül benim', '!Kameraya el salla, giderayak'] },
  iflas: {
    ben: ['Para dediğin elinin kiri', 'Gönlüm zengin benim', 'Bu dilimi kim boyadı?', 'Nazar değdi, kesin sen yaptın', 'Baştan başlarız, aşk olsun', '!Gülme, sırada sen varsın', '!Bu çarkın garantisi var mı?'],
    o: ['Olsun, ben seni züğürt de severim', 'Kasada yankı mı var {ad}?', 'Akşam yemeği benden, üzülme', 'Çark sana küstü galiba', 'Gel, omzumda ağla', '!Konkordato ilan edelim mi?', '!Kasanı değil, yüzünü çektim'] },
  pas: {
    ben: ['Mola lazımdı zaten', 'Centilmenlik yaptım, buyur', 'Sıramı sana hediye ettim', 'Çark yoruldu, ben değil', '!İki dakika ödünç, geri alırım'],
    o: ['Teşekkürler, çok naziksin', 'Sıra bana mı geldi? Aa!', 'Pas geçtin, kalbimden geçme', 'Kenara çekil, usta geliyor', '!Trafik kuralı: yol benim', '!Yedek kulübesi şu tarafta'] },
  buyuk: {
    ben: ['Üç bin! Tatil nereye?', 'Altın dilim beni tanıyor', 'Bak bak, iyi bak {ad}', 'Şans değil, bilek!', '!Sana da bozukluk ayırırım', '!Zenginim artık, randevu al'],
    o: ['Yarı yarıya, değil mi canım?', 'Hop, dur, çark yanlış saydı!', 'Bir harf bilemezsen gider o', 'Kalbim durdu, puanın değil', '!Sevinme, daha kasada durmaz', '!Zil elimin altında, bilesin'] },
  cok: {
    ben: ['Harf yağmuru, şemsiyeni aç', 'Hepsi aynı anda selam verdi', 'Ben harfin huyunu bilirim', 'Pano beni seviyor', '!Saymayı bırak, yetişemezsin'],
    o: ['Bu harfi sana ben fısıldadım', 'Şans kapıyı çalmış, girmiş bile', 'Bana da harf bırak {ad}', 'O harfi ben düşünüyordum', '!Pano sana torpil mi geçiyor?', '!Teşekkürler, sözü bana açıyorsun'] },
  iska: {
    ben: ['O harf olmalıydı, itiraz ediyorum', 'Alfabe de çok uzun canım', 'Harf vardı, sıkılıp çıkmış', 'Seni düşünürken şaşırdım', '!Bilerek verdim, ısın biraz'],
    o: ['O harf bu sözde hiç oturmamış', 'Yanlış numara, yine arayın', 'Bir tek o harf yoktu, helal', 'Güzel harfti, yazık oldu', '!Alfabeyi baştan alalım mı?', '!Okuma bayramına yetişiriz'] },
  cal: {
    ben: ['Kalbini çalmıştım, sıra kasada', 'Ortak hesap diye buna derim', 'Ellerim uzun, niyetim güzel', 'Emanete aldım, bende dursun', '!Kasanın şifresi doğum günün müydü?', '!Makbuz ister misin {ad}?'],
    o: ['Polis! Hırsız çok tatlı ama', 'Kasam! Yarısı gitti!', 'Çal bakalım, faiziyle dönecek', 'Çalan sensen, canım feda', '!Güpegündüz soygun bu', '!Parmak izini aldım, yandın'] },
  kat: {
    ben: ['İkiye katladım, seni de severim', 'Matematiği hep sevmişimdir', 'Çarpım tablosu benden yana', '!Seninkini de çarparım, sıfırla'],
    o: ['Katla katla, bana kalacak', 'Bu kasa çok ağır oldu, tutayım', 'Çarpılmışa döndüm {ad}', '!Büyüt sen, ben hasada gelirim'] },
  joker: {
    ben: ['Cebimde bir can daha var', 'Joker bende, rahatım', 'Nazar boncuğumu buldum', 'Bir B planım var artık', '!İflas mı? O ne ki?'],
    o: ['Şans yıldızın fazla mesaide', 'Jokerin varsa benim de zilim var', 'Onu bana hediye etsene', 'Kalbimin jokeri zaten sensin', '!Koltuk değneğini buldun demek'] },
  kurtul: {
    ben: ['Ucuz atlattım, terim soğumadı', 'Jokerim, canım jokerim', 'Bugün batmak yok bana', '!Sevincin yarım kaldı, değil mi?'],
    o: ['Tam sevinecektim, olmadı', 'Dokuz canlısın {ad}', 'Bir dahaki sefere yakalarım', '!Jokerin bitti, şansın da biter'] },
  zil: {
    ben: ['Ben biliyorum! Hem de çok iyi', 'Affedersin, bölüyorum', 'Cevap dilimin ucunda', 'Bu kasa bana yakışır', '!Sen açtın, ben okudum bile'],
    o: ['Dur, daha ısınıyordum!', 'Bildiğini hiç sanmıyorum', 'Kalbim ağzımda, hadi bakalım', 'Bilemezsen puanın bana gelir', '!Zile değil, cevaba bas', '!Blöfse çok fena gülerim'] },
  zilbildi: {
    ben: ['Kasanı ısıttın, ben oturdum', 'Son sözü ben söylerim', 'Teşekkürler, harfleri sen açtın', 'Zamanlama her şeydir {ad}', '!Sen ektin, ben biçtim', '!Paketi de sen yapar mısın?'],
    o: ['Ben de tam söyleyecektim!', 'Bir harf daha açmasaydım keşke', 'Bu kadar hızlı mı düşünüyorsun?', 'Kapkaç resmen, ama şık', '!Bunun rövanşı acı olur', '!Emeğimin üstüne kondun'] },
  zilyanlis: {
    ben: ['Sana hediyem olsun, güle güle harca', 'Parmağım benden hızlı çıktı', 'Zili denedim, çalışıyor', 'Heyecandan bildiğimi unuttum', '!Seni sevindirmek pahalıymış'],
    o: ['Puanlar için teşekkürler canım', 'Zil güzel çaldı, cevap olmadı', 'Bahşişini aldım, yine bekleriz', 'Acele eden puanını döker', '!Bağışların için makbuz keserim', '!Bir de bana sor bari'] },
  cozdu: {
    ben: ['Söz bitti, kasa kapandı', 'Ben bu sözü yaşadım zaten', 'Bildim! Ödül olarak bir öpücük', 'Harfleri değil, seni okuyorum', '!Kasan boş kaldı, sarılayım mı?', '!Sözlük değil, efsane'],
    o: ['Dilimin ucundaydı, yemin ederim', 'Bravo, ama fazla sevinme', 'Bunu bana bir kere sen söylemiştin', 'Alkışım sana, intikamım yarına', '!Kopya mı vardı orada?', '!Sonraki söz bana yazılmış'] },
  yanlis: {
    ben: ['Benimki de güzel bir sözdü', 'Şair burada başka demek istemiş', 'Yeni bir atasözü kazandırdım', 'Harfler yerinde durmuyor ki', '!Jüri taraflı, belli'],
    o: ['Çok yaratıcı, ama yok öyle söz', 'Bunu duvara asalım', 'Dilimize kattığın için sağ ol', 'Yaklaştın, sen hep yaklaş', '!Atasözünün atası üzüldü', '!Türk Dil Kurumu arıyor {ad}'] },
  kehanet: {
    ben: ['Kahve falı değil, deneyim', 'Ben demiştim!', 'İçime doğdu {ad}', 'Üçüncü gözüm açık bugün', '!Nazarım değdi, biliyorum'],
    o: ['Falcı mısın, sevgili mi?', 'Bir de sayısal tuttursan', 'Ağzından yel alsın!', 'Bari hayırlısını söyle', '!Kem göze şiş, al sana çark'] },
  seri: {
    ben: ['Kristal kürem yeni bakımdan çıktı', 'Çarkla aramızda özel bir hat var', 'Üçte üç! Yarını da sorabilirsin', 'Hisleri kuvvetli biriyim {ad}', '!Sen çevir, sonucu ben söylerim', '!İçini de okuyorum, dikkat et'],
    o: ['Bari yarınki havayı da söyle', 'Çarkla gizli gizli mi görüşüyorsun?', 'Falına da mı bakıyorsun bunun?', 'Beni tahmin edemezsin ama', '!Kahveyi ben yapayım, sen bak', '!Medyum {ad} randevuyla çalışır'] },
  altin: {
    ben: ['Altına burnum var', 'Yıldızlı kare, yıldızlı oyuncu', 'Defineyi buldum, haritası sende', 'Altın günü bendeymiş', '!Çeyrek bozdurayım mı {ad}?'],
    o: ['O yıldızı ben sana aşıracaktım', 'Altın sende, gönül bende', 'Gram mı, çeyrek mi?', 'Düğünde takarsın artık', '!Vergi dairesini arıyorum', '!Sarraf mısın mübarek?'] },
  sontur: {
    ben: ['Son tur, son gülen ben', 'Şimdi gerçek oyun başlıyor', 'Kemerini bağla {ad}', '!Teselli konuşmanı hazırla'],
    o: ['Her şey iki kat, kalbim de', 'Buradan da dönerim, izle', 'Önde olmak yorucudur, dinlen', '!Yükseldin, düşüşün ses getirir'] },
  hizli: {
    ben: ['Gözden kaçmaz, benden hiç', 'Parmak hızı, zihin hızı', 'Göz açıp kapayana dek bildim', '!Göz kırptın, kaçırdın'],
    o: ['Ben daha okuyordum!', 'Zilin üstünde mi uyudun?', 'Bir harf daha açılsa benimdi', '!Refleks tamam, tevazu yok'] },
};
export const TEPKI = ['Çevir gelsin!', 'Bir harf, tek harf!', 'Nazar değmesin', 'Zile basıyorum, haberin olsun', 'Kasan bana emanet', 'Çark adil, sen değilsin', 'Bunu biliyorum!', 'Öp de uğur olsun'];

/* ---------- sunucu ---------- */
const S_ = {
  tur1: ['Hoş geldiniz! Ben Mikro. Kura çekildi: ilk çark {r:in}.', 'Işıklar yandı, kalpler çarptı. İlk söz {r:de}!'],
  oz_altin: ['Yıldızlı karenin altında bin puan var. Harfini bulan kapar!', 'Panoda define var {r}! Yıldızlı kareye dikkat.'],
  oz_indirim: ['Sesli harfte sezon sonu: yalnız 100 puan!'],
  oz_zil: ['Bu tur çifte zil! Bir kere yanılmak serbest.'],
  oz_soygun: ['Kasanı kolla! Bu tur Çal dilimi hepsini götürür.'],
  oz_hak: ['Cömert günümdeyim: her sırada dört çevirme!'],
  oz_dolu: ['Kasalara beşer yüz koydum. İflas şimdiden gülümsüyor.'],
  tur: ['Yeni söz, yeni umut. Çark {r:in} elinde!', 'Kasalar sıfırlandı, dostluk değil. Sıra {r:de}.', '{r}, pano senin. {o}, gözün zilde olsun.', 'Kategori: {k}. Buyur {r}, göster bakalım.'],
  sontur: ['Son tur! Bütün puanlar iki kat. {r}, derin nefes al.', 'Dananın kuyruğu burada kopar: her şey çift! Sıra {r:de}.'],
  don: ['Döndür bakalım, kısmet neyse!', 'Çark döndü, başım da döndü.', 'Tık tık tık… Kalbim mi, çark mı?', 'Dönsün! Dünya da dönüyor zaten.', 'Güzel bilek {r}, spor mu yapıyorsun?', 'Bir ihtimal daha var, o da üç bin mi dersin?'],
  donyavas: ['Çarkı okşadın mı, çevirdin mi {r}?', 'Bu ne nezaket! Çark utandı.', 'Yavaş ama kararlı. Severiz.'],
  dongucu: ['Aman çark yerinden çıkıyordu!', 'Bu ne güç {r}! Sigortası var, korkma.', 'Rüzgârı buraya kadar geldi, papyonum kaydı.'],
  puan: ['{p} puan! Bir sessiz harf alalım {r}.', '{p}! Harfin var mı, harfin?', 'İbre {p} dedi. Söz {r:de}.', 'Harf başına {p}. Çok çıkan bir harf söyle!'],
  buyuk: ['ÜÇ BİN! {r}, elin titremesin, bir harf söyle!', 'Altın dilim! Doğru harfi bul, hazine senin.'],
  cal: ['Eller yukarı {o}! {r} doğru harfi bulursa kasanın yarısı gider.', 'Hırsızlık serbest! Tek şart, harf panoda olacak.'],
  kat: ['Kasa ikiye katlanabilir! Yeter ki harf tutsun.', 'Çift puan! {r}, bu harfi iyi düşün.'],
  hediye: ['Hediye geldi: {h}! Kurdelesi bile üstünde.', 'Stüdyodan bir {h} harfi. Güle güle kullan!'],
  jokeral: ['Joker {r:in} cebinde. Kötü günler için sakla.', 'Bir joker! {r}, artık dokuz canlısın.'],
  jokerdolu: ['Cebin dolu {r}, jokerin yerine beş yüz verdik.'],
  jokersor: ['Joker mi, kader mi? Karar senin {r}!', 'Dur, jokerin var! Kullanacak mısın?'],
  jokerok: ['Joker araya girdi, {r} devam ediyor!', 'Paraşüt açıldı! {r} hâlâ sahnede.'],
  jokeryok: ['Jokerini sakladı. Cesur mu, cimri mi, göreceğiz.'],
  iflas: ['{r}, çark sana küstü galiba.', 'İflas! Kasada yalnızca toz kaldı.', 'Puanlar uçtu {r}. El sallayalım.', 'Eyvah! {o}, gülümsemeni gördüm.', 'Kasa boş, gönül dolu olsun {r}.', 'Bu dilimi ben koymadım, yemin ederim.'],
  iflas0: ['İflas, ama kasa zaten boştu. Çarka bir gol!', 'Boş kasaya iflas işlemez. Yine de sıra {o:de}.'],
  pas: ['Pas! {r} dinlensin, sahne {o:in}.', 'Çark “biraz da {o}” dedi.', 'Pas. {r}, bir su iç gel.'],
  tek: ['Bir {h} var. Yerini buldu!', '{h}! Az ama öz.', 'Bir {h} yandı. Kasaya {p}.', 'Güzel seçim. {p} puan {r:in}.'],
  iki: ['İki tane {h}! Kasaya {p}.', '{h}, hem de çift! {p} puan.', 'İki {h}, tek vuruş. Bravo {r}.'],
  cok: ['{n} tane {h}! Pano bayram yerine döndü.', '{h}, {h}, {h}… Say say bitmiyor! {p} puan.', '{r} doğru damarı buldu: {n} harf, {p} puan.'],
  buyukok: ['ÜÇ BİN KASADA! {o}, zili düşünmenin tam vakti.', 'Hazine bulundu! {r:in} kasası ışıl ışıl.'],
  calok: ['{r}, {o:in} kasasını hafifletti: {p} puan!', 'Usta işi! {p} puan el değiştirdi.'],
  calbos: ['{o:in} kasası bomboş çıktı. {p} puan stüdyodan!'],
  katok: ['Kasa katlandı! {r} artık ağır sıklet.', 'Çift dikiş! Kasaya {p} daha.'],
  yok: ['{h} yok. Çok isterdim ama yok.', 'Panoda {h} aradık, bulamadık.', '{h} bugün izinliymiş. Sıra {o:de}.', 'Maalesef {h} yok. {o}, buyur.', '{h} başka bir sözün harfi {r}.', 'Yok! {o} çoktan parmaklarını çıtlatıyor.'],
  sesli: ['Bir {h} aldın, {n} yerde yandı.', 'Parayı verdin, {h} geldi. Dürüst alışveriş!', '{h}! Sesli harf gibisi yok.'],
  sesliyok: ['Para gitti, {h} gelmedi. İade de yok!', '{h} yokmuş. {r}, ticaret zor iş.'],
  coz: ['{r} sözü çözüyor. Çıt çıkmasın!', 'Emin misin {r}? Peki, süre başladı!', 'Büyük an! {r} harfleri diziyor.'],
  zil: ['ZİL! {r} araya girdi, {o:in} kasası tehlikede!', 'Zil çaldı! {r} biliyor mu, blöf mü yapıyor?', 'Durun! {r} bir şey biliyor!'],
  cozdu: ['Doğru! {r} kasayı kapıp gidiyor.', 'Bildi! {r}, alkışlar sana.', 'İşte bu! {r} sözü yerine oturttu.', 'Kusursuz {r}. {p} puan hesabına!'],
  zilbildi0: ['Tam zamanında! {r} zili konuşturdu.', 'Zil altın değerinde! {p} puan birden.'], zilyanlis0: ['Zil güzeldi, cevap değildi. Oyun sürüyor!', 'Olmadı {r}! Neyse ki kaybedecek puan da yoktu.'],
  zilbildi: ['Zil altın değerinde! {r}, kasanın yarısını da kaptı.', 'Tam zamanında! {o} ekti, {r} biçti.'],
  tamam: ['Son harf de yandı, söz {r:in}!', 'Boş kare kalmadı. Kasa {r:in}!'],
  yanlis: ['Olmadı {r}. Güzel sözdü ama bizimki değil.', 'Hayır! {o}, bu ipucu sana yarar.', 'Çok yaklaştın {r}. Belki de hiç.'],
  zilyanlis: ['Blöfmüş! {p} puan {o:e} gitti.', 'Zil güzeldi, cevap değildi. {p} puan {o:in}.'],
  gec: ['{r} pas dedi. Söz {o:de}.', 'Sessiz harf bitti, sinirler gerildi. Sıra {o:de}.'],
  ikram: ['Takıldınız, içim elvermedi: bir {h} benden!', 'Stüdyodan ikram: {h}. Çayı da siz demleyin.'],
  kimse: ['Bu söz ikinizi de yendi. Yarım kasalar sizin olsun.'],
  hiz1: ['Hız finali! Harfler kendi açılır, bilen zile basar. Eller hazır!'],
  hiz: ['Sıradaki söz geliyor. Değer {p} puan!', 'Parmaklar zilin üstüne. {p} puan masada!'],
  hizson: ['Son söz, {p} puan! Bundan sonrası pişmanlık.'],
  hizfark: ['Son söz {p} puan! {o}, erken basarsan fark kapanır.', '{r} önde ama son söz {p} puan. {o}, umut sende!'],
  hizaltin: ['Berabere! Altın söz: bilen kazanır.'],
  hizzil: ['{r} bastı! Süre işliyor.', 'Şimşek gibi! Söyle bakalım {r}.'],
  hizdogru: ['Bildi! {p} puan {r:in}.', 'Göz açıp kapayana dek! {r:e} {p} puan.'],
  hizyanlis: ['Yanlış! {r} biraz beklesin, meydan {o:in}.', 'Olmadı {r}. {o}, şimdi tam sırası!'],
  hizbos: ['Kimse basmadı. Birbirinize mi baktınız?', 'Harfler bitti, zil sustu. Romantik ama puansız.'],
  bitti: ['Gecenin yıldızı {r}! {o}, rövanş için çark hazır.'],
  berabere: ['Berabere! Çark bile karar veremedi.'],
};
/** Sıra, tohum ve kaçıncı kez söylendiğine göre değişir: iki telefonda aynı söz, kolay kolay tekrar etmez. */
export function createReplik(seed, P) {
  const c = {}, ad = r => r ? P[r].name : '';
  return (k, { r, h, n, p, kat } = {}) => { const l = S_[k]; if (!l) return ''; const i = (hash(seed + k) + (c[k] = (c[k] ?? -1) + 1)) % l.length, o = r === 'A' ? 'B' : 'A'; return l[i].replace(/\{(\w)(?::(\w+))?\}/g, (_, a, e) => a === 'r' || a === 'o' ? (e ? ek(ad(a === 'r' ? r : o), e) : ad(a === 'r' ? r : o)) : a === 'h' ? h : a === 'n' ? n : a === 'k' ? kat : fmt(p || 0)); };
}
/** Olaydan replik anahtarı. Döner: [şimdi, sonra] (çark dönerken ve durunca) */
export function replikler(d, S, son) {
  const r = d.r;
  switch (d.t) {
    case 'tur': return [[S.tur === 1 ? 'tur1' : son ? 'sontur' : 'tur', { r, kat: S.k }]];
    case 'cevir': { const v = Math.abs(d.v || 8), y = d.dilim, a = [v < 5.5 ? 'donyavas' : v > 14 ? 'dongucu' : 'don', { r }]; const b = y.t === 'puan' ? ['puan', { r, p: y.v * d.M }] : y.t === 'hediye' ? ['hediye', { r, h: d.h }] : y.t === 'joker' ? [d.dolu ? 'jokerdolu' : 'jokeral', { r }] : d.jokerSor ? ['jokersor', { r }] : y.t === 'iflas' ? [d.giden ? 'iflas' : 'iflas0', { r }] : [y.t, { r }]; return [a, b]; }
    case 'harf': case 'sesli': { const n = d.l.length, y = d.dilim?.t; if (!n) return [[d.t === 'sesli' ? 'sesliyok' : 'yok', { r, h: d.h }]]; if (d.t === 'sesli') return [['sesli', { r, h: d.h, n }]]; if (y === 'buyuk') return [['buyukok', { r }]]; if (y === 'cal') return [[d.calinan ? 'calok' : 'calbos', { r, p: d.para }]]; if (y === 'kat') return [['katok', { r, p: d.para }]]; return [[n === 1 ? 'tek' : n === 2 ? 'iki' : 'cok', { r, h: d.h, n, p: d.para }]]; }
    case 'joker': return [[d.k ? 'jokerok' : 'jokeryok', { r }]];
    case 'gec': case 'coz': case 'zil': case 'hizzil': return [[d.t, { r }]];
    case 'ikram': return [d.h ? ['ikram', { h: d.h }] : ['kimse', {}]];
    case 'cevap': if (d.neden === 'hiz') return [d.ok ? ['hizdogru', { r, p: d.turson.toplam }] : ['hizyanlis', { r }]]; return [d.ok ? [d.neden === 'zil' ? (d.turson.calinan ? 'zilbildi' : 'zilbildi0') : 'cozdu', { r, p: d.turson.toplam }] : d.neden === 'zil' ? [d.ceza ? 'zilyanlis' : 'zilyanlis0', { r, p: d.ceza }] : ['yanlis', { r }]];
    case 'hiz': return [[d.altin ? 'hizaltin' : S.hiz.no === 1 ? 'hiz1' : d.sonmu ? (d.umut ? 'hizfark' : 'hizson') : 'hiz', { p: S.hiz.v, r: S.top.A >= S.top.B ? 'A' : 'B' }]];
    case 'hizbos': return [['hizbos', {}]];
    case 'bitti': return [[S.kazanan ? 'bitti' : 'berabere', { r: S.kazanan }]];
  } return [];
}
