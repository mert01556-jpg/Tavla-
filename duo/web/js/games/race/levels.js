// Gece Sürüşü: bölge ve bölüm adları (menü okur; hafif). Mekanik tanımlar data.js içinde, aynı sırayla.
const c = (title, sub, color, needStars, rows) => ({ title, sub, color, needStars, levels: rows.map(([title, tag]) => ({ title, tag })) });
export const chapters = [
  c('Sahil Yolu', 'Deniz kokusu, iki far, ilk bağ', '#46c8ff', 0, [
    ['Kontak', 'Yan yana sürün, kalpleri toplayın'], ['Şerit Dansı', 'Yeni: trafik'], ['Aynı Anda', 'Yeni: ortak nitro'], ['İkiz Kapı', 'Yeni: herkes kendi kapısına'],
    ['Yakamoz', 'Bağı yüksek tutun'], ['Kalp Avı', 'İki kişilik kalp dizileri'], ['Islak Zemin', 'Yeni: su birikintileri'], ['Kıl Payı', 'Trafiğin dibinden geçin'], ['Marina Ekspresi', 'Sahilin son virajı']]),
  c('Neon Merkez', 'Kuleler arasında, trafiğin içinde', '#c77bff', 12, [
    ['Işıklı Cadde', 'Yeni: hız şeritleri'], ['Yol Ayrımı', 'Yeni: herkes kendi tarafında'], ['Akşam Trafiği', 'Şerit değiştiren araçlar'], ['Rüzgârı Kes', 'Birbirinizin arkasında hızlanın'], ['Bağ Duvarı', 'Yeni: bağınız güçlüyse açılır'],
    ['Çapraz Kapılar', 'Yer değiştirerek ilerleyin'], ['Tabela Yağmuru', 'Dar aralıklar, çok kalp'], ['Devriye', 'Yeni: dronların ışığından kaçın'], ['Merkez Üssü', 'Şehrin en hızlı turu']]),
  c('Boğaz Köprüsü', 'Suyun üstünde, rüzgâra karşı', '#ff7fb8', 28, [
    ['İlk Ayak', 'Yeni: rampalar'], ['Yan Rüzgâr', 'Yeni: esintiye karşı tutunun'], ['Çift Uçuş', 'Birlikte havalanın'], ['İki Yaka', 'Uzun ayrımlar, uzun özlem'], ['Askı Halatı', 'Rüzgârda ikiz kapılar'],
    ['Gece Vapuru', 'Bağı sakin sakin besleyin'], ['Tır Konvoyu', 'Üstlerinden atlayın'], ['Kalpten Kıyıya', 'Rüzgârda kalp avı'], ['Köprünün Tacı', 'Rampa, rüzgâr, kapı']]),
  c('Dağ Tüneli', 'Kayaların içinden geçen neon damar', '#5fe6c0', 48, [
    ['Tünel Ağzı', 'Dar yol, parlak ışıklar'], ['Gözüm Sensin', 'Yeni: onun engelini yalnız sen görürsün'], ['Kaygan Viraj', 'Yeni: yağ lekeleri'], ['Dağ Sisi', 'Yeni: görüş azalıyor'], ['Sağım Solum', 'Yön söyleyerek ilerleyin'],
    ['Kıvrım', 'Sert virajlar, yağlı zemin'], ['Yankı Tüneli', 'Hız ve ikiz kapılar'], ['Kör Nokta', 'Siste birbirinize güvenin'], ['Dağın Kalbi', 'Öğrendiğiniz her şey']]),
  c('Fırtına', 'Gök delindi, bağ tutuyor', '#ffb45e', 72, [
    ['İlk Damla', 'Yeni: yağmurda kayan yol'], ['Göktaşı Gecesi', 'Yeni: düşen taşlar'], ['Kara Bulut', 'Yağmur ve yan rüzgâr'], ['Takip', 'Devriye peşinizde'], ['Kayıp Işıklar', 'Fırtınada kör sürüş'],
    ['Ateş Yolu', 'Göktaşları arasında kapılar'], ['Fırtınanın Gözü', 'Bağı hiç bırakmayın'], ['Son Şimşek', 'Her şey aynı anda'], ['Birlikte Sabaha', 'Uzun yol, tek bağ']]),
  c('Sonsuz Gece', 'Bitmeyen yol, büyüyen rekor', '#ffd27a', 0, [['Sonsuz Gece', 'Süre kapılarına yetişin']]),
];
export const ENDLESS = 46;
export { renderMenu } from './menu.js';
