// Oyunların tanıtım bilgileri (menü, hazırlık ekranı). Oyun kodu yalnızca açılınca yüklenir: ./<id>/index.js
export const GAMES = [
  { id: 'race', no: 1, title: 'Gece Sürüşü', sub: 'Neon Bağı', tag: 'Yan yana sür, bağı koparma', c1: '#38c8ff', c2: '#c04cff', sky: ['#0a1038', '#2a1452'], roles: { A: 'Mavi araç', B: 'Pembe araç' },
    how: ['Parmağını sağa sola kaydır, aracın şeridini seç.', 'Partnerinle yakın kal: aranızdaki neon bağ puanı katlar.', 'Nitro dolunca ikiniz aynı anda dokunun!'] },
  { id: 'maze', no: 2, title: 'Kelime Labirenti', sub: 'Ortak Hece', tag: 'Biri yolu açar, biri harfi toplar', c1: '#5fe3c0', c2: '#7aa8ff', sky: ['#06231f', '#0d3a44'], roles: { A: 'Camgöbeği yol', B: 'Pembe yol' },
    how: ['Gitmek istediğin taşa dokun ya da kaydır, kendi rengindeki harfleri sırayla topla.', 'Plakada dur, kolu çek: partnerinin yolunu sen açarsın.', 'Kelime tamamlanınca altın kalp taşında buluşun.'] },
  { id: 'beat', no: 3, title: 'Kalp Ritmi', sub: 'Senkron Beat', tag: 'İki kalp, tek ritim', c1: '#5ad7ff', c2: '#ff6fb5', sky: ['#140c33', '#3a1140'], roles: { A: 'Mavi şerit', B: 'Pembe şerit' },
    how: ['Nota halkaya değince o sütuna dokun.', 'Uzun notada basılı tut, kayan notada izi takip et.', 'Altın “İkili Ritim” notalarına ikiniz aynı anda basın.'] },
  { id: 'mystery', no: 4, title: 'Gizem Odası', sub: 'İki Bakış', tag: 'İpucu sende, kilit onda', c1: '#ffc46b', c2: '#7f8cff', sky: ['#14100c', '#2d2233'], roles: { A: 'Odadaki araştırmacı', B: 'Arşivci' },
    how: ['Biriniz odada kilitleri bulur, diğeriniz masada belgeleri okur.', 'Kod ancak iki parça birleşince çıkar: konuşun, fotoğraf gönderin.', 'Roller her vakada yer değiştirir.'] },
  { id: 'telepathy', no: 5, title: 'Telepati Testi', sub: 'Kalp Kalbe', tag: 'Birbirinizi ne kadar tanıyorsunuz?', c1: '#ff9d7a', c2: '#ff5fa0', sky: ['#1c1238', '#4a1844'], roles: { A: 'Oyuncu 1', B: 'Oyuncu 2' },
    how: ['Biriniz kendisi için cevaplar, diğeriniz tahmin eder.', 'Aynı şıkkı seçerseniz seri büyür, puan katlanır.', 'Takılırsan “İpucu İste”: her oyunda tek kelimelik bir hak var.'] },
  { id: 'worlds', no: 6, title: 'Boyutlar Arası', sub: 'İki Dünya', tag: 'Işık ve Gölge, tek yol', c1: '#7fe9ff', c2: '#b06bff', sky: ['#1b4a7a', '#241042'], roles: { A: 'Işık boyutu', B: 'Gölge boyutu' },
    how: ['Paralel iki dünyada, sol başparmağınla yürü.', 'Senin kolun partnerinin köprüsünü açar.', 'İkiniz de geçide varınca iki dünya birleşir.'] },
  { id: 'stars', no: 7, title: 'Yıldız Haritası', sub: 'Gökyüzü Çizgisi', tag: 'Takımyıldızları birlikte çizin', c1: '#9fc4ff', c2: '#ffd98a', sky: ['#050a24', '#14245a'], roles: { A: 'Batı göğü', B: 'Doğu göğü' },
    how: ['Yıldızların yarısı sende, yarısı partnerinde parlar.', 'Yıldızdan yıldıza çizgi çek, şekli tamamlayın.', 'Son çizgiyi iki uçtan aynı anda çekin: ortada buluşunca takımyıldız altına döner.'] },
  { id: 'secrets', no: 8, title: 'Sırlar Defteri', sub: 'Doğruluk & Cesaret', tag: 'Kart çek, anlat, gülümse', c1: '#ffb98f', c2: '#e86a8a', sky: ['#2b1626', '#5a2a3a'], roles: { A: 'Oyuncu 1', B: 'Oyuncu 2' },
    how: ['Sırayla kart çekin: doğruluk ya da cesaret.', 'Yanıtını yaz, söyle ya da görevi yap.', 'Beğendiğiniz anlar ortak deftere işlenir.'] },
  { id: 'wave', no: 9, title: 'Ortak Dalga', sub: 'Ses ve Frekans', tag: 'Aynı perdede buluşun', c1: '#6fd0ff', c2: '#ff9a8a', sky: ['#0a1236', '#3a1650'], roles: { A: 'Mavi dalga', B: 'Pembe dalga' },
    how: ['Parmağını yukarı aşağı kaydır ya da mırıldan: dalgan seni izler.', 'İki dalga üst üste gelince ışık kuşu ilerler.', 'Kristallere çarpmadan mağarayı geçin.'] },
  { id: 'island', no: 10, title: 'Rüya Adamız', sub: 'Bizim Köşemiz', tag: 'Birlikte büyüttüğünüz ada', c1: '#ffc98a', c2: '#8fd6a0', sky: ['#3a2a66', '#e08a6a'], roles: { A: 'Ada sahibi', B: 'Ada sahibi' }, hub: true,
    how: ['Kazandığınız sevgi puanlarıyla adanızı birlikte süsleyin.', 'Her gün ortak sandığa ikiniz de dokunun.', 'Yere dokunup yürüyün, partnerinize dokunup sarılın.'] },
];
export const gameById = id => GAMES.find(g => g.id === id) || (id === '_test' ? { id, title: 'Test', sub: '', roles: { A: 'A', B: 'B' }, how: [], hub: true } : undefined);
