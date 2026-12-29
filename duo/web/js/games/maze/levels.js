// Bölüm listesi ve reçeteler. Haritalar data.js içinde hazır gelir (gen/build.mjs üretir, çözücü doğrular); burada yalnız menünün okuduğu hafif bilgiler ve kurallar var.
/* r: [en, boy, {düzenek sayıları}, [harf sayısı alt, üst], ek kurallar]
   düzenek: col renk perdesi · pl plaka kapısı · syl hece kapısı · lv kol kapısı · dbl kolun ikinci (ters) kapısı · por rün geçidi · one tek yön · br zamanlı köprü · rot dönen oda · sl kayan taş
   ek: lg plaka uzatması (sn) · dec sahte harf (oyuncu başına) · hid gizli kelime · mir ayna harf · fog 'A'|'B' sis · gh hayalet */
const L = (title, tag, ...r) => ({ title, tag, r });
export const chapters = [
  { title: 'Fısıldayan Orman', sub: 'Yosunlu taşlar yolu fısıldar', color: '#5fe3c0', needStars: 0, bio: 'orman', levels: [
    L('İlk Adım', 'Yeni: yürü ve topla', 4, 4, {}, [5, 5]),
    L('Renkli Perdeler', 'Yeni: renk perdesi', 4, 5, { col: 2 }, [5, 5]),
    L('Taş Plaka', 'Yeni: plaka ve kapı', 5, 4, { pl: 1, col: 1 }, [5, 6]),
    L('Sen Bana, Ben Sana', 'Karşılıklı plakalar', 5, 5, { pl: 2 }, [5, 6]),
    L('Hece Kapısı', 'Yeni: hece kapısı', 5, 5, { syl: 1, pl: 1, col: 1 }, [5, 6]),
    L('Köklerin Altında', 'İki plaka, iki perde', 5, 5, { pl: 2, col: 2 }, [6, 6]),
    L('Yosunlu Kol', 'Yeni: kol', 5, 5, { lv: 1, pl: 1 }, [6, 7]),
    L('Çatal Yol', 'Kol ve hece kapısı', 5, 5, { lv: 1, syl: 1, pl: 1, col: 1 }, [6, 7]),
    L('Biri Açar, Biri Kapar', 'Yeni: çift yönlü kol', 5, 6, { lv: 1, dbl: 1, pl: 1 }, [6, 7]),
    L('Ormanın Kalbi', 'Biyom finali', 6, 6, { pl: 2, lv: 1, syl: 1, col: 1 }, [7, 8]) ] },
  { title: 'Buz Tapınağı', sub: 'Rün geçitleri soğukta parlar', color: '#8fd8ff', needStars: 10, bio: 'buz', levels: [
    L('Donmuş Eşik', 'Yeni: rün geçidi', 5, 5, { por: 1, pl: 1 }, [5, 7]),
    L('İkiz Kemerler', 'İki geçit çifti', 5, 5, { por: 2, pl: 1 }, [6, 7]),
    L('Kaygan Yol', 'Yeni: tek yön', 5, 5, { one: 2, pl: 1 }, [6, 7]),
    L('Kristal Nöbet', 'Geçit ve plaka', 5, 6, { por: 1, pl: 2 }, [6, 7]),
    L('Işık Köprüsü', 'Yeni: zamanlı köprü', 5, 6, { br: 2, pl: 1 }, [6, 7]),
    L('Buz Sarkıtları', 'Köprü ve kol', 6, 5, { br: 1, lv: 1, pl: 1, one: 1 }, [6, 8]),
    L('Kutup Işığı', 'Hece kapılı geçit', 6, 6, { por: 1, syl: 1, pl: 1, br: 1 }, [7, 8]),
    L('Donmuş Fısıltı', 'Çift yönlü kol', 6, 6, { lv: 1, dbl: 1, por: 1, col: 1 }, [7, 8]),
    L('Kırılgan Denge', 'Üç plaka', 6, 6, { pl: 3, one: 1 }, [7, 8]),
    L('Buzun Kalbi', 'Biyom finali', 6, 6, { por: 1, br: 1, pl: 2, syl: 1 }, [7, 9]) ] },
  { title: 'Çöl Harabesi', sub: 'Kum her şeyi yerinden oynatır', color: '#ffc877', needStars: 22, bio: 'col', levels: [
    L('Kayan Taş', 'Yeni: itilen taş', 5, 5, { sl: 1, pl: 1 }, [6, 7]),
    L('Kervan Yolu', 'Taş ve perde', 5, 6, { sl: 1, pl: 1, col: 2 }, [6, 7]),
    L('Dönen Oda', 'Yeni: dönen oda', 5, 5, { rot: 1, pl: 1 }, [6, 8]),
    L('Güneş Saati', 'Yeni: kum saati plakası', 5, 6, { pl: 2, col: 1 }, [6, 8], { lg: 5 }),
    L('Kum Çarkı', 'Dönen oda ve kol', 6, 6, { rot: 1, lv: 1, pl: 1 }, [6, 8]),
    L('Gömülü Kapı', 'Hece kapısı ve taş', 6, 6, { sl: 1, syl: 1, pl: 1, one: 1 }, [7, 8]),
    L('Serap', 'Geçitler ve kum saati', 6, 6, { por: 2, pl: 2 }, [7, 8], { lg: 5 }),
    L('Vahanın İki Yakası', 'Köprü ve dönen oda', 6, 6, { br: 2, rot: 1, pl: 1 }, [7, 8]),
    L('Unutulmuş Mekanizma', 'Çift kol', 6, 6, { lv: 2, pl: 1, sl: 1 }, [7, 8]),
    L('Çölün Kalbi', 'Biyom finali', 6, 7, { rot: 1, pl: 2, sl: 1, syl: 1 }, [7, 9]) ] },
  { title: 'Mercan Şehri', sub: 'Dipte kelimeler gizlidir', color: '#ff9f9a', needStars: 36, bio: 'mercan', levels: [
    L('Sahte Harfler', 'Yeni: sahte harf', 5, 5, { pl: 2 }, [6, 7], { dec: 2 }),
    L('İnci Avı', 'Sahte harf ve geçit', 5, 6, { por: 1, pl: 1, col: 1 }, [6, 7], { dec: 3 }),
    L('Saklı Kelime', 'Yeni: gizli kelime', 5, 5, { pl: 1, col: 1 }, [5, 6], { hid: 1, dec: 1 }),
    L('Derin Akıntı', 'Tek yönlü akıntılar', 6, 6, { one: 3, pl: 1, lv: 1 }, [6, 8], { dec: 2 }),
    L('Batık Kitaplık', 'Gizli kelime', 6, 5, { lv: 1, pl: 1 }, [5, 7], { hid: 1, dec: 2 }),
    L('Ayna Harfler', 'Yeni: harfini eşin görür', 5, 6, { pl: 1, col: 1 }, [5, 6], { mir: 1 }),
    L('Mercan Çarkı', 'Dönen oda, sahte harf', 6, 6, { rot: 1, pl: 2 }, [7, 8], { dec: 2 }),
    L('Yankılı Koridor', 'Ayna harf ve geçit', 6, 6, { por: 1, pl: 1, lv: 1 }, [6, 7], { mir: 1 }),
    L('İstiridyenin Sırrı', 'Gizli kelime, köprü', 6, 6, { br: 1, pl: 2 }, [6, 8], { hid: 1, dec: 2 }),
    L('Denizin Kalbi', 'Biyom finali', 6, 7, { pl: 2, por: 1, lv: 1, syl: 1 }, [7, 9], { dec: 2 }) ] },
  { title: 'Gökyüzü Bahçesi', sub: 'Biri görür, biri yürür', color: '#b9d2ff', needStars: 50, bio: 'gok', levels: [
    L('Sisin İçinde', 'Yeni: sis, eşin görür', 5, 5, { pl: 1 }, [5, 7], { fog: 'B' }),
    L('Yol Arkadaşı', 'Bu kez sis sende değil', 5, 6, { pl: 1, col: 1 }, [6, 7], { fog: 'A' }),
    L('Bulut Köprüleri', 'Üç zamanlı köprü', 6, 6, { br: 3, pl: 1 }, [7, 8]),
    L('Rüzgâr Gülü', 'İki dönen oda', 6, 6, { rot: 2, pl: 1 }, [7, 8]),
    L('Sisli Geçit', 'Sis ve rün geçidi', 6, 6, { por: 1, pl: 2 }, [6, 8], { fog: 'B' }),
    L('Asma Merdiven', 'Taş, köprü, kol', 6, 6, { sl: 1, br: 1, lv: 1, pl: 1 }, [7, 8]),
    L('Beyaz Karanlık', 'Sis ve kum saati', 6, 6, { pl: 2, one: 1, col: 1 }, [6, 8], { fog: 'A', lg: 5 }),
    L('Fısıltı Bahçesi', 'Gizli kelime, geçit', 6, 6, { por: 1, pl: 1, lv: 1 }, [6, 8], { hid: 1, dec: 2 }),
    L('Bulutların Üstü', 'Sis ve dönen oda', 6, 7, { rot: 1, pl: 2, col: 1 }, [7, 8], { fog: 'B' }),
    L('Göğün Kalbi', 'Biyom finali', 7, 7, { br: 2, por: 1, pl: 2, syl: 1 }, [7, 9], { dec: 2 }) ] },
  { title: 'Ay Mabedi', sub: 'Gölgeler ışığından korkar', color: '#c4a8ff', needStars: 66, bio: 'ay', levels: [
    L('Gölge Bekçisi', 'Yeni: hayalet ve ışık', 5, 6, { pl: 1, col: 1 }, [6, 7], { gh: 1 }),
    L('Işığını Tut', 'İki hayalet', 6, 6, { pl: 2 }, [6, 8], { gh: 2 }),
    L('Ay Çarkı', 'Dönen oda ve hayalet', 6, 6, { rot: 1, lv: 1, pl: 1 }, [7, 8], { gh: 1 }),
    L('Sessiz Ayna', 'Ayna harf, hayalet', 6, 6, { pl: 2, por: 1 }, [6, 7], { mir: 1, gh: 1 }),
    L('Tutulma', 'Sis ve çift yönlü kol', 6, 6, { lv: 1, dbl: 1, pl: 1 }, [6, 8], { fog: 'A' }),
    L('Taşların Dansı', 'İki kayan taş', 6, 7, { sl: 2, pl: 2 }, [7, 8], { gh: 1 }),
    L('Ay Suyu', 'Gizli kelime, hayalet', 6, 6, { por: 1, pl: 2 }, [6, 8], { hid: 1, dec: 2, gh: 1 }),
    L('Gümüş Köprüler', 'Köprü, kol, hayalet', 7, 6, { br: 2, lv: 1, pl: 1, one: 1 }, [7, 9], { gh: 2 }),
    L('Son Fısıltı', 'Sis, geçit, hece', 7, 7, { por: 1, pl: 2, syl: 1 }, [7, 9], { fog: 'B', gh: 1 }),
    L('Ayın Kalbi', 'Büyük final', 7, 7, { pl: 2, rot: 1, por: 1, syl: 1, lv: 1 }, [8, 10], { dec: 2, gh: 2 }) ] },
  { title: 'Zaman Kulesi', sub: 'Usta çiftler için: her şey aynı anda', color: '#ffa8c0', needStars: 84, bio: 'safak', levels: [
    L('Şafak Kapısı', 'Usta: dört düzenek bir arada', 7, 6, { pl: 2, lv: 1, por: 1, col: 1 }, [7, 9], { dec: 1 }),
    L('Çifte Nöbet', 'Usta: üç plaka, iki hayalet', 7, 7, { pl: 3, syl: 1 }, [7, 9], { gh: 2 }),
    L('Dişliler', 'Usta: iki dönen oda', 7, 7, { rot: 2, pl: 1, lv: 1 }, [7, 9], { dec: 2 }),
    L('Sönmüş Fener', 'Usta: sis ve köprüler', 7, 7, { br: 2, pl: 2 }, [7, 8], { fog: 'A', gh: 1 }),
    L('Kumdan Saat', 'Usta: beş saniyelik kapılar', 7, 7, { pl: 3, one: 1, por: 1 }, [7, 9], { lg: 5 }),
    L('Ters Yüz', 'Usta: ayna harf, çift yönlü kol', 7, 7, { lv: 1, dbl: 1, pl: 1, por: 1 }, [6, 8], { mir: 1 }),
    L('Suskun Kule', 'Usta: gizli kelime, hayaletler', 7, 7, { pl: 2, br: 1, por: 1 }, [6, 8], { hid: 1, dec: 2, gh: 2 }),
    L('Taş Vals', 'Usta: iki taş, bir oda', 7, 7, { sl: 2, rot: 1, pl: 1 }, [7, 9], { gh: 1 }),
    L('Son Çan', 'Usta: sis, taş ve kum saati', 7, 7, { sl: 1, pl: 2, syl: 1 }, [7, 9], { fog: 'B', lg: 5, gh: 1 }),
    L('Zamanın Kalbi', 'En büyük sınav', 7, 8, { pl: 3, rot: 1, por: 1, syl: 1, br: 1 }, [8, 10], { dec: 2, gh: 2 }) ] },
];
/** n → {ch: bölüm grubu, lv: bölüm, i: grup içi sıra} */
export function info(n) { let k = n; for (const ch of chapters) { if (k <= ch.levels.length) return { ch, lv: ch.levels[k - 1], i: k }; k -= ch.levels.length; } return info(1); }
export const COUNT = chapters.reduce((s, c) => s + c.levels.length, 0);

/** Giriş ekranı: iş birliği haritası ve Harf Yarışı (ağır kısmı ayrı dosyada) */
export function renderMenu(el, api) { let un, dead; import('./menu.js').then(m => { if (!dead && el.isConnected) un = m.render(el, api); }).catch(e => console.error(e)); return () => { dead = true; un?.(); }; }
