// Oyunların tanıtım bilgileri (menü, hazırlık ekranı). Oyun kodu yalnızca açılınca yüklenir: ./<id>/index.js
// kind: 'kapisma' (birbirine karşı, vs:true) | 'takim' (birlikte) | 'biz' (çift). pk: ilerleme anahtarı (içeriği baştan yazılan oyunda eski yıldızlar sayılmasın diye).
// elAdi: sonuçtaki bölüm parçalarının adı ('el', 'raunt', 'tur'…; yoksa 'el').
// yon: 'yatay' → maç başlayınca telefon yan döner (core/yon.js); her telefon “Yatay / Dik” seçebilir.
// saklar: (bölüm, seçimler) => maç yarım kalınca saklanıyor mu (çıkış ve kopma metinleri buna göre).
// duello: birlikte oynanan oyunun içindeki kapışma kipi: { mi(bölüm, seçimler), ad, how, pics, elAdi, ozet(seçimler) }. Kabuk bu kipte “Pes et”, skor ve doğru anlatımı gösterir.
// ozel: (bölüm, seçimler) => bölüm dışı kiplerin hazır ekranındaki adı { ad, alt }.
// anlat: (seçimler) => seçime göre değişen anlatım { how, pics } ya da null (kapatılan jokerleri anlatmasın).
export const KINDS = [{ id: 'kapisma', title: 'Kapışma', sub: 'Birbirinize karşı', icon: 'swords' }, { id: 'takim', title: 'Takım', sub: 'Birlikte başarın', icon: 'users' }, { id: 'biz', title: 'Biz', sub: 'Size özel', icon: 'heart' }];
export const GAMES = [
  { id: 'race', elAdi: 'yarış', no: 1, kind: 'kapisma', vs: true, title: 'Gece Sürüşü', sub: 'Neon Düello', tag: 'Yan yana değil, burun buruna', c1: '#38c8ff', c2: '#c04cff', sky: ['#0a1038', '#2a1452'], roles: { A: 'Mavi araç', B: 'Pembe araç' },
    how: ['Kaydırarak direksiyonu kullan, virajda drift yap, nitroyu doldur.', 'Partnerine omuz at, tuzağa düşür. Darbe yiyen rövanş için fırsat kollar!', 'Bitişe ilk varan yarışı alır.'] },
  { id: 'tavla', no: 2, kind: 'kapisma', vs: true, yon: 'yatay', title: 'Tavla', sub: 'Şeşbeş', tag: 'Zar tut, laf sok, mars et', c1: '#ffc877', c2: '#e0795a', sky: ['#24130f', '#4a2418'], roles: { A: 'Oyuncu 1', B: 'Oyuncu 2' },
    how: ['Pullarını evine topla, ilk bitiren oyunu alır.', 'Açıkta kalan pulu kır, kapılarla yolunu kes.', 'Hiç pul toplayamayan mars olur: iki sayı!'] },
  { id: 'hockey', elAdi: 'tur', no: 3, kind: 'kapisma', vs: true, title: 'Masa Hokeyi', sub: 'Neon Buz', tag: 'Parmağın kadar hızlısın', c1: '#58e6ff', c2: '#ff5fa8', sky: ['#06122e', '#2a0f3c'], roles: { A: 'Mavi raket', B: 'Pembe raket' },
    how: ['Raketini parmağınla sürükle, diske vur.', 'Diski karşı kaleye sok, kendi kaleni koru.', 'Buzdaki güçleri cebine at, tam zamanında kullan: turbo, çift disk, buz duvarı.'] },
  { id: 'words', elAdi: 'tur', saklar: (n, p) => p?.mod !== 'hizli', no: 4, kind: 'kapisma', vs: true, title: 'Kelime Kapışması', sub: 'Harf Harf', tag: 'Aynı tahtada iki söz ustası', c1: '#8fe07a', c2: '#4fb7a5', sky: ['#0c2a22', '#1c4a3c'], roles: { A: 'Oyuncu 1', B: 'Oyuncu 2' },
    how: ['Yedi harfinden kelime kur, tahtaya diz. Hızlı türde aynı harflerle yarışırsınız.', 'Renkli kareler harfi ya da kelimeyi katlar.', 'Yıldızlı karelerdeki sürprizleri kap, partnerine tuzak bırak.'] },
  { id: 'pisti', no: 5, kind: 'kapisma', vs: true, title: 'Pişti', sub: 'Kap Kaç', tag: 'Üstü al, piştiyi yapıştır', c1: '#ff7d7d', c2: '#ffd27a', sky: ['#2a0d18', '#51202c'], roles: { A: 'Oyuncu 1', B: 'Oyuncu 2' },
    how: ['Yerdeki kartın eşini at, desteyi topla.', 'Tek kartın üstüne eşini atarsan pişti: 10 puan!', 'Vale her şeyi alır. Hileli türde kartı kapalı atıp “Eşi bende!” diye blöf yap.'] },
  { id: 'pool', no: 6, kind: 'kapisma', vs: true, title: 'Bilardo', sub: 'Sekiz Top', tag: 'Bir istaka, bir hesap', c1: '#59d08c', c2: '#ffcf6e', sky: ['#06241a', '#16382c'], roles: { A: 'Oyuncu 1', B: 'Oyuncu 2' },
    how: ['Nişan al, gücü ayarla, bırak.', 'Kendi grubundaki topları bitir: düz ya da çizgili.', 'En son siyah 8’in cebini söyle, sok, masayı kapat.'] },
  { id: 'okey', no: 7, kind: 'kapisma', vs: true, yon: 'yatay', title: 'Okey', sub: 'İkili Masa', tag: 'Istakanı diz, okeyi bekle', c1: '#6fe0c0', c2: '#ffcf6e', sky: ['#08281f', '#1d4030'], roles: { A: 'Oyuncu 1', B: 'Oyuncu 2' },
    how: ['Taşlarını seri ya da renkli per olarak diz.', 'Her sırada bir taş çek, bir taş at.', 'Elini bitiren kazanır; okey atarak bitiren iki katını alır.'] },
  { id: 'penalty', no: 8, kind: 'kapisma', vs: true, title: 'Penaltı Kapışması', sub: 'On İkiden', tag: 'Bir şut, bir kurtarış', c1: '#7fe36a', c2: '#5aa8ff', sky: ['#06203a', '#12402f'], roles: { A: 'Oyuncu 1', B: 'Oyuncu 2' },
    how: ['Şutta kaydır: yön, güç ve falso parmağında.', 'Kalede köşeyi sez, tam zamanında uç.', 'Beşer atıştan sonra eşitlik sürerse altın gol!'] },
  { id: 'wheel', elAdi: 'tur', no: 9, kind: 'kapisma', vs: true, title: 'Çarkıfelek', sub: 'Çevir Bakalım', tag: 'Çark döner, laf döner', c1: '#ffd166', c2: '#ff6fa8', sky: ['#2a1046', '#541f58'], roles: { A: 'Oyuncu 1', B: 'Oyuncu 2' },
    how: ['Çarkı çevir, bir harf söyle, puanı kap.', 'Bildiğin an sözü çöz; sıra onda bile olsa zile bas, kasaya ortak ol.', 'İflasa dikkat: elindeki puan bir anda gider!'] },
  { id: 'four', no: 10, kind: 'kapisma', vs: true, title: 'Dörtle', sub: 'Dört Yan Yana', tag: 'Bir hamle önde ol', c1: '#ff8f6b', c2: '#6fdcf5', sky: ['#101a44', '#2a2a66'], roles: { A: 'Oyuncu 1', B: 'Oyuncu 2' },
    how: ['Sırayla taş bırak, taş en alta düşer.', 'Dört taşını yatay, dikey ya da çapraz diz.', 'Karma’da kaybeden, sıradaki elin kuralını seçer: sis, buz, güç taşları…'] },
  { id: 'battle', elAdi: 'savaş', no: 11, kind: 'kapisma', vs: true, title: 'Amiral Battı', sub: 'Gizli Filo', tag: 'Sakla, bul, batır', c1: '#5fc4ff', c2: '#ff9a6a', sky: ['#041a33', '#0f3350'], roles: { A: 'Oyuncu 1', B: 'Oyuncu 2' },
    how: ['Filonu gizlice yerleştir.', 'Sırayla ateş et; vurursan bir atış daha.', 'Radar, torpido ve bombayla partnerinin filosunu bul.'] },
  { id: 'quiz', elAdi: 'raunt', no: 12, kind: 'kapisma', vs: true, title: 'Bilgi Düellosu', sub: 'Hızlı Beyin', tag: 'Bilen değil, önce bilen', c1: '#a58bff', c2: '#ffc46b', sky: ['#170f3c', '#3a1f5e'], roles: { A: 'Oyuncu 1', B: 'Oyuncu 2' },
    how: ['Aynı soru, aynı an: doğruyu önce seç.', 'Seri yaptıkça puanın katlanır.', 'Jokerlerini partnerine at: dondur, karıştır, sis bas. Finalde puanını ortaya koy!'],
    anlat: p => p?.joker === 'kapali' ? { how: ['Aynı soru, aynı an: doğruyu önce seç.', 'Seri yaptıkça puanın katlanır.', 'Joker yok, yalnız bilgi ve hız konuşur. Finalde puanını ortaya koy!'], pics: ['quSec', 'quSeri', 'kartSec'] } : null },
  { id: 'draw', elAdi: 'tur', no: 13, kind: 'kapisma', vs: true, title: 'Çiz Bakalım', sub: 'Parmak Ressamı', tag: 'Kötü çiz, çok gül', c1: '#ff9ed1', c2: '#8fd3ff', sky: ['#2a1c4a', '#4a2f66'], roles: { A: 'Oyuncu 1', B: 'Oyuncu 2' },
    how: ['Bir kelime seç ve çiz; yazı yazmak yok.', 'Partnerin canlı izler, harfleri dizip tahmin eder.', 'Çabuk bilen çok kazanır. Jetonun varsa ona tuzak at: Ters El, Deprem, Tek Çizgi…'],
    anlat: p => p?.sabotaj === 'kapali' ? { how: ['Bir kelime seç ve çiz; yazı yazmak yok.', 'Partnerin canlı izler, harfleri dizip tahmin eder.', 'Tuzak yok, yalnız kalem konuşur. Çabuk bilen çok kazanır.'] } : null },
  { id: 'names', no: 14, kind: 'kapisma', vs: true, title: 'İsim Şehir', sub: 'Harf Yarışı', tag: 'Dur diyen kapar', c1: '#ffd98a', c2: '#7fd0a8', sky: ['#1a2440', '#34506a'], roles: { A: 'Oyuncu 1', B: 'Oyuncu 2' },
    how: ['Harf çıkar, sütunları doldurmaya başla.', 'İlk bitiren “Dur!” der, son saniyeler başlar.', 'Aynı cevap 5, farklı 10, yalnız sende varsa 20 puan. Her elin ayrı sürprizi var.'] },
  { id: 'detective', saklar: () => true, no: 15, kind: 'takim', title: 'Dedektif', sub: 'Katil Kim?', tag: 'İki dedektif, elli dosya', c1: '#ffc46b', c2: '#7f8cff', sky: ['#14100c', '#2d2233'], roles: { A: 'Dedektif', B: 'Dedektif' },
    how: ['Olay yerini birlikte arayın, delilleri toplayın.', 'Şüphelileri beraber sorgulayın: biriniz sorar, biriniz yalanı yakalar.', 'Parçaları birleştirin, doğru kişiyi suçlayın.'] },
  { id: 'worlds', no: 16, kind: 'takim', pk: 'worlds2', title: 'Boyutlar Arası', sub: 'İki Dünya', tag: 'Işık ve Gölge, tek yol', c1: '#7fe9ff', c2: '#b06bff', sky: ['#1b4a7a', '#241042'], roles: { A: 'Işık boyutu', B: 'Gölge boyutu' },
    how: ['Işık ve Gölge: her biriniz kendi dünyanızda yürürsünüz.', 'Birinin açtığı yol ötekinin hayatını kurtarır; zamanlamayı konuşun.', 'İkiniz de geçide varmadan kimse çıkamaz.'] },
  { id: 'birds', elAdi: 'tur', ozel: (n, p) => p?.mode === 'sonsuz' ? { ad: 'Sonsuz Mağara', alt: 'Bu haftanın mağarası: ne kadar derine?' } : null, duello: { mi: (n, p) => p?.mode === 'vs', ad: 'Kapışma', pics: ['biUc', 'biKap', 'raCarp'], ozet: p => [['swords', +p.tur > 1 ? `${p.tur} tur` : 'Tek tur'], ['link', p.bag === 'serbest' ? 'Bağ yok' : 'Bağlı uçuş']], how: ['Basılı tut yüksel, bırak süzül. Düğmeyle atıl.', 'Işığı ilk kapan alır: 45 saniyede en çok toplayan turu kazanır.', 'Partnerini yolundan it, kementle ışığını çal. Düşen puan kaybeder.'] }, no: 17, kind: 'takim', title: 'Işık Kuşları', sub: 'Kristal Mağara', tag: 'Biri düşerse öbürü tutar', c1: '#6fd0ff', c2: '#ff9a8a', sky: ['#0a1236', '#3a1650'], roles: { A: 'Mavi kuş', B: 'Pembe kuş' },
    how: ['Basılı tut yüksel, bırak süzül. Düğmeyle atıl.', 'Işık bağı ikinizi tutar: biri çarparsa öbürü yanına uçup kaldırır.', 'Altın kristalleri gergin bağla kesin, her bölgenin sonunda bekçiyi yenin.'] },
  { id: 'telepathy', duello: { mi: (n, p) => n === 46, ad: 'İddia', pics: ['kartSec', 'choose', 'borc'], ozet: () => [['heart-handshake', 'Kaybeden borçlanır']], how: ['İkiniz de iddia kartınızı seçin: kaybeden o borcu öder.', 'Partnerinin ne cevap verdiğini bil, puanı kap.', 'Onu daha iyi tanıyan kazanır. Borç, İddia defterine yazılır.'] }, no: 18, kind: 'biz', title: 'Telepati Testi', sub: 'Kalp Kalbe', tag: 'Birbirinizi ne kadar tanıyorsunuz?', c1: '#ff9d7a', c2: '#ff5fa0', sky: ['#1c1238', '#4a1844'], roles: { A: 'Oyuncu 1', B: 'Oyuncu 2' },
    how: ['Biriniz kendisi için cevaplar, diğeriniz tahmin eder.', 'Aynı şıkkı seçerseniz seri büyür, puan katlanır.', 'Takılırsan “İpucu İste”: her oyunda tek kelimelik bir hak var.'] },
  { id: 'secrets', no: 19, kind: 'biz', title: 'Sırlar Defteri', sub: 'Doğruluk & Cesaret', tag: 'Kart çek, anlat, gülümse', c1: '#ffb98f', c2: '#e86a8a', sky: ['#2b1626', '#5a2a3a'], roles: { A: 'Oyuncu 1', B: 'Oyuncu 2' },
    how: ['Sırayla kart çekin: doğruluk ya da cesaret.', 'Yaz, sesinle anlat ya da görevi yap; partnerin cevabını mühürler.', 'Beğendiğiniz anlar ortak deftere işlenir.'] },
  { id: 'island', no: 20, kind: 'biz', hub: true, title: 'Rüya Adamız', sub: 'Bizim Köşemiz', tag: 'Birlikte büyüttüğünüz ada', c1: '#ffc98a', c2: '#8fd6a0', sky: ['#3a2a66', '#e08a6a'], roles: { A: 'Ada sahibi', B: 'Ada sahibi' },
    how: ['Tarlanı ek, hayvanlarını besle, balık tut, köyün siparişlerini yetiştir.', 'Duvarından çatısına kendi evinizi kurun, içini döşeyin.', 'Köprüleri onarıp yeni bölgeleri açın. Partnerine dokun: sarıl, dans et, el ele yürü.'] },
];
export const gameById = id => GAMES.find(g => g.id === id) || (id === '_test' ? { id, title: 'Test', sub: '', roles: { A: 'A', B: 'B' }, how: [], hub: true } : undefined);
/** İlerleme anahtarı */
export const keyOf = id => gameById(id)?.pk || id;
