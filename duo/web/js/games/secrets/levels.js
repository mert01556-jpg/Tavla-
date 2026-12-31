// Sırlar Defteri bölüm listesi. Bölüm no = deste × derinlik × oturum uzunluğu:  n = deste*9 + (derinlik-1)*3 + uzunluk + 1
export const LEN = [8, 12, 20], LENNAME = ['Kısa mola', 'Akşam sohbeti', 'Uzun gece'], DEPTH = ['Kıvılcım', 'Alev', 'Yürek'], DEPTHSUB = ['Hafif ve neşeli kartlar', 'Biraz daha içten kartlar', 'En derin, en gerçek kartlar'];
/** id, ad, açıklama, renk, gereken toplam yıldız, dosya */
export const DECKS = [
  { id: 'i', art: 'w', file: 'isinma', name: 'Isınma', sub: 'Günün içinden, hafif ve gülümseten kartlar', color: '#f0a35e', need: 0 },
  { id: 'k', art: 'k', file: 'komik', name: 'Komik', sub: 'Kahkaha garantili sorular ve taklitler', color: '#4fc0bb', need: 0 },
  { id: 'e', art: 'e', file: 'derin', name: 'Derin Sohbet', sub: 'Acele yok, yargı yok. Merakla dinleyin', color: '#7f9bea', need: 3 },
  { id: 'r', art: 'r', file: 'romantik', name: 'Romantik', sub: 'Kalbinizi hızlandıracak ince dokunuşlar', color: '#ff7f9f', need: 6 },
  { id: 'h', art: 'h', file: 'hayal', name: 'Hayallerimiz', sub: 'Yakın planlar, uzak düşler', color: '#a996f0', need: 10 },
  { id: 'o', art: 'o', file: 'cocukluk', name: 'Çocukluk Albümü', sub: 'Tanışmadan önceki hâliniz', color: '#8ecb86', need: 18 },
  { id: 'g', art: 'g', file: 'gece', name: 'Gece Yarısı', sub: 'Saat geç, sesler alçak, cümleler gerçek', color: '#8fa4e8', need: 30 },
  { id: 'n', art: 'n', file: 'oyun', name: 'Oyun Gecesi', sub: 'Hızlı, hareketli, bol düellolu', color: '#ff8a70', need: 45 },
  { id: 'm', art: 'm', file: 'altin', name: 'Altın Mühür', sub: 'Birbirini ezbere bilenlere', color: '#ffd27a', need: 64 },
  // Doğruluk mu, cesaret mi? üçlemesi (menüde en önde durur; bölüm numaraları değişmesin diye listenin sonunda)
  { id: 'f', art: 'f', file: 'flort', name: 'Flört Gecesi', sub: 'İlk buluşma heyecanı, tatlı kışkırtmalar', color: '#ff6fa8', need: 0, dc: 1 },
  { id: 'q', art: 'q', file: 'cilgin', name: 'Çılgın Gece', sub: 'Karın ağrıtan itiraflar, utanmaz görevler', color: '#b48bff', need: 0, dc: 1 },
  { id: 'j', art: 'j', file: 'gozukara', name: 'Gözü Kara', sub: 'Kaçamak cevap yok, yürek isteyen kartlar', color: '#ff9a5c', need: 8, dc: 1 },
];
/** Menüdeki sıra: yeni üçleme önde */
export const SIRA = [9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8];
export const levelOf = (deck, depth, len) => deck * 9 + (depth - 1) * 3 + len + 1;
export const parts = n => { const i = Math.max(0, Math.min(DECKS.length * 9 - 1, (n | 0) - 1)); return { deck: i / 9 | 0, depth: (i % 9 / 3 | 0) + 1, len: i % 3 }; };
export const chapters = DECKS.map(d => ({ title: d.name, sub: d.sub, color: d.color, needStars: d.need, levels: DEPTH.flatMap(p => LEN.map(n => ({ title: `${d.name}: ${p}`, tag: `${n} kart`, adiyla: true }))) }));
/** Deste/oturum seçimi ve ortak defter (ağır kısmı ayrı dosyada) */
export function renderMenu(el, api) { let un, dead; import('./menu.js').then(m => { if (!dead && el.isConnected) un = m.render(el, api); }).catch(e => console.error(e)); return () => { dead = true; un?.(); }; }
