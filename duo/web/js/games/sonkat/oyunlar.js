// Son Kat'ın kat oyunları: ad, tek cümlelik kural, hangi biçimlerde oynandığı ve dosyası. Hafif: kurulum ekranı da bunu okur.
// bicim: 'karsi' ikiniz karşı karşıya • 'masa' herkes kendi başına, konuklarla • 'omuz' ikiniz konuklara karşı.
export const OYUNLAR = {
  sigorta: { ad: 'Son Sigorta', cumle: 'Sigortayı kendine ya da ona tak: canlıysa takılanın lambası patlar.', kisa: 'Kimin lambası söner?', ic: 'zap', bicim: ['karsi'], yukle: () => import('./sigorta.js') },
  papaz: { ad: 'Papaz Kaçtı', cumle: 'Rakibinin elinden bir kart çek, papazı çekme.', kisa: 'Yüzünü okuyabilir mi?', ic: 'crown', bicim: ['karsi'], yukle: () => import('./papaz.js') },
  cek: { ad: 'Birini Çek', cumle: 'İki elini de göster, sonra birini çek: kalan eller dövüşür.', kisa: 'Taş, kâğıt, makas; eksi bir', ic: 'hand', bicim: ['karsi'], yukle: () => import('./cek.js') },
  bavul: { ad: 'Saatli Bavul', cumle: 'Bavul elindeyken kazanırsın, patlarsa kaybedersin: ne zaman yollayacaksın?', kisa: 'Açgözlü olan yanar', ic: 'briefcase-business', bicim: ['karsi', 'masa'], yukle: () => import('./bavul.js') },
  davul: { ad: 'Davul Zurna', cumle: 'Davul çalarken koş, susunca kıpırdama.', kisa: 'Dönmüyorum, rahat ol', ic: 'drum', bicim: ['karsi', 'omuz'], yukle: () => import('./davul.js') },
  cam: { ad: 'Cam Koridor', cumle: 'Her adımda iki camdan biri çürük ve çürüğü o seçti.', kisa: 'Sana güvenebilir mi?', ic: 'footprints', bicim: ['karsi'], yukle: () => import('./cam.js') },
};
/** Dört zorluk basamağının adı (yanan ampul sayısıyla gösterilir) */
export const BASAMAK = ['', 'Giriş katı', 'Asma kat', 'Üst kat', 'Çatı katı'];
/** Kazananın ertesi gece için seçtiği ev kuralları */
export const KURALLAR = {
  yari: { ad: 'Acele Servis', d: 'Bütün süreler kısalır.', ic: 'timer' },
  karanlik: { ad: 'Karanlık Gece', d: 'Işıklar kısık, sayaçlar suskun.', ic: 'moon' },
  cift: { ad: 'Çifte Kat', d: 'Seçmeli katta kaybeden 2 sigorta verir.', ic: 'layers' },
  soz: { ad: 'Yalan Yasak', d: 'Kasada sözünü bozan 1 sigorta öder.', ic: 'gavel' },
  kor: { ad: 'Kör Defter', d: 'Kimin kaç sigortası var, finale dek gizli.', ic: 'eye-off' },
  kalabalik: { ad: 'Dolu Otel', d: 'Masaya iki konuk daha oturur.', ic: 'users' },
  ters: { ad: 'Ters Köşe', d: 'Seçmeli katı geride kalan değil, önde olan seçer.', ic: 'repeat' },
  cep: { ad: 'Dolu Cepler', d: 'İkiniz de finale Fener ve Bantla girersiniz.', ic: 'flashlight' },
};
