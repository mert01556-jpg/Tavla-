// Konular. Kurulum ekranı da kullanır; soru bankasını yüklemez.
/** Kategoriler: k → {ad, r: renk, ic: ikon adı (ikon.js)} */
export const KAT = {
  genel: { ad: 'Genel Kültür', r: '#a58bff', ic: 'kure' }, turkiye: { ad: 'Türkiye', r: '#ff6b6b', ic: 'ayyildiz' }, cografya: { ad: 'Coğrafya', r: '#46b6f2', ic: 'pusula' }, tarih: { ad: 'Tarih', r: '#e0a458', ic: 'sutun' },
  bilim: { ad: 'Bilim', r: '#5fe3c0', ic: 'atom' }, sinema: { ad: 'Sinema-Dizi', r: '#ff8a5c', ic: 'klaket', taht: 'Sinema' }, muzik: { ad: 'Müzik', r: '#ff7fd0', ic: 'nota' }, spor: { ad: 'Spor', r: '#7fe06a', ic: 'kupa' },
  yemek: { ad: 'Yemek', r: '#ffb03a', ic: 'tencere' }, doga: { ad: 'Doğa', r: '#4cc27a', ic: 'yaprak' }, teknoloji: { ad: 'Teknoloji', r: '#59c8f5', ic: 'cip' }, edebiyat: { ad: 'Edebiyat', r: '#d59bff', ic: 'tuy' },
  bunu: { ad: 'Bunu Biliyor muydun?', kisa: 'Biliyor muydun?', taht: 'Merak', r: '#ffd23f', ic: 'ampul' },
};
/** “Tarih tahtı” gibi kullanılan ad */
export const tahtAd = k => KAT[k].taht || KAT[k].ad;
export const KATLAR = Object.keys(KAT);
