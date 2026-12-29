// Telepati Testi bölüm listesi. Tur harfleri: k=biri cevaplar biri bilir · b=Biz sorusu (ikisi aynı şıkkı arar) · i=Yıldırım (2 şık)
// m=Kim Daha? · c=Karşılıklı (önce kendin, sonra partnerin) · t=Ters Telepati (FARKLI seçin) ;  * altın (iki kat) · ! “Kalbim Emin” hakkı · ~ sisli kart
// go: hedef uyum %, s: soru süresi (sn), r: turlar, c: kategoriler
const L = (title, go, s, r, c, tag) => ({ title, go, s, r, c, tag });
export const chapters = [
  { title: 'İlk Kıvılcım', sub: 'Isınma turları, küçük sırlar', color: '#ff9d7a', needStars: 0, levels: [
    L('Merhaba Kalbim', 20, 25, 'kkkkk', 'gun yemek', 'Biri cevaplar, biri tahmin eder'),
    L('Kahvaltı Sofrası', 25, 24, 'kkkkkk', 'yemek aliskan'),
    L('İkimizin Cevabı', 25, 24, 'kbkbkb', 'gun aliskan', 'Yeni: Biz turu'),
    L('Çakmak Çakmak', 35, 22, 'kiikiik', 'gun komik', 'Yeni: Yıldırım'),
    L('Kahkaha Testi', 30, 22, 'kkbkkbk', 'komik neyapar'),
    L('Altın Kart', 30, 22, 'kik*bik*', 'yemek romantik', 'Yeni: altın tur, iki kat değer'),
    L('Bavulunu Topla', 32, 21, 'kikbkikb', 'seyahat hayal'),
    L('Kıvılcım Finali', 35, 20, 'kikbkik*b*', 'gun yemek romantik', 'Bölüm finali') ] },
  { title: 'Aynı Frekans', sub: 'Kim daha inatçı, kim daha emin?', color: '#ff7fb0', needStars: 8, levels: [
    L('Hangimiz?', 38, 20, 'kmmkmm', 'gun aliskan', 'Yeni: Kim Daha?'),
    L('Kalbim Emin', 32, 20, 'k!k!bk!k!', 'romantik cocuk', 'Yeni: eminsen iki kat'),
    L('Mahalle Günleri', 36, 20, 'kkmkkm', 'cocuk'),
    L('Rüya Defteri', 36, 20, 'k!bk!ik!b', 'hayal neyapar'),
    L('Yan Yana', 42, 19, 'mbimbiim', 'gun'),
    L('Kaybolmuş Harita', 38, 19, 'kk!mkk!b*', 'seyahat komik'),
    L('Tatlı Atışma', 42, 18, 'mk!mk!mik*', 'aliskan komik'),
    L('Frekans Finali', 42, 18, 'kmik!bmik!*', 'gun romantik cocuk', 'Bölüm finali') ] },
  { title: 'Kalp Hafızası', sub: 'Karşılıklı turlar ve sisli kartlar', color: '#c78bff', needStars: 18, levels: [
    L('Karşılıklı', 32, 20, 'ckckc', 'gun yemek', 'Yeni: hem cevapla hem bil'),
    L('Sis Bastı', 36, 20, 'k~bk~ik~', 'neyapar aliskan', 'Yeni: sisli kart'),
    L('Çocuk Kalbi', 38, 19, 'ck!ck!b', 'cocuk hayal'),
    L('Gece Sohbeti', 40, 19, 'ck~mck~m', 'romantik aliskan'),
    L('Mutfak Sırları', 42, 18, 'cik!cik!b', 'yemek'),
    L('Aynı Rüya', 42, 18, 'b~ck!b~cb*', 'hayal romantik'),
    L('Hatırla Bizi', 44, 17, 'ck~!mck~!i', 'aliskan gun cocuk'),
    L('Hafıza Finali', 45, 17, 'ck!~bmik~c*', 'gun romantik hayal', 'Bölüm finali') ] },
  { title: 'Zıt Kutuplar', sub: 'Bazen farklı düşünmek gerekir', color: '#6fd0ff', needStars: 30, levels: [
    L('Ters Telepati', 45, 17, 'titkti', 'komik gun', 'Yeni: bu kez farklı seçin'),
    L('Ters Köşe', 45, 16, 'kt!ktmk', 'neyapar komik'),
    L('Hızlı Kalpler', 48, 13, 'iitiimii', 'gun', 'Süre kısaldı'),
    L('Pusulasız', 44, 15, 'ck~tck~t', 'seyahat neyapar'),
    L('İnatçı Mıknatıslar', 48, 14, 'mtk!mtk!m', 'aliskan romantik'),
    L('Sessiz Anlaşma', 46, 14, 'b~k!cb~k!t', 'romantik hayal'),
    L('Fırtına Öncesi', 48, 13, 'tik!~mtik~*', 'gun komik cocuk'),
    L('Kutup Finali', 50, 13, 'cmtk!ibt~k!*', 'yemek seyahat aliskan', 'Bölüm finali') ] },
  { title: 'Tek Kalp', sub: 'Bakışından anlayanlar için', color: '#ffd27a', needStars: 44, levels: [
    L('Göz Göze', 48, 14, 'ck!cmck!', 'romantik aliskan'),
    L('Nefes Arası', 50, 12, 'k~ik~ik~ib', 'neyapar gun'),
    L('Çifte Altın', 50, 13, 'k*c*k!*b*', 'hayal yemek'),
    L('Zamanın Dışında', 52, 12, 'cb~tcm~k!i', 'cocuk seyahat'),
    L('İki Yarım', 52, 12, 'ck!~mtck!~i', 'komik romantik'),
    L('Yıldız Tozu', 54, 11, 'b~*ck!tib~*m', 'hayal gun'),
    L('Kalpten Kalbe', 55, 11, 'ck!cmtk!~c*i', 'romantik aliskan cocuk'),
    L('Telepati', 58, 11, 'k!cb~tmk!~ick*', 'gun yemek hayal romantik komik seyahat', 'Büyük final') ] },
  { title: 'Serbest Oyunlar', sub: 'İstediğiniz kadar, istediğiniz gibi', color: '#ff9d7a', needStars: 0, levels: [
    { title: 'Klasik', mode: 'klasik', s: 22, tag: '10 tur, sırayla cevap ve tahmin' }, { title: 'Yıldırım', mode: 'yildirim', s: 6, tag: '6 saniye, iki seçenek, aynı taraf' }, { title: 'Kim Daha?', mode: 'kim', s: 14, tag: 'Hangimiz daha…' },
    { title: 'Derin Bağ', mode: 'derin', s: 0, tag: 'Süre yok, sohbet var' }, { title: 'Bizim Sorularımız', mode: 'bizim', s: 25, tag: 'Soruları siz yazın' },
    { title: 'İddia', mode: 'iddia', s: 20, tag: 'Birbirinizi bilin, kaybeden borçlansın' } ] },
];
export const JOURNEY = 40;
export const flat = chapters.flatMap((c, i) => c.levels.map(l => ({ ...l, ch: i, color: c.color })));
/** Yıldız eşikleri: [1★, 2★, 3★] */
export const goals = lv => { const l = flat[lv - 1]; return l?.go ? [l.go, Math.min(82, l.go + 14), Math.min(94, l.go + 28)] : [0, 45, 70]; };
/** Menü: modlar + yolculuk + uyum haritası (ağır kısmı ayrı dosyada) */
export function renderMenu(el, api) { let un, dead; import('./menu.js').then(m => { if (!dead && el.isConnected) un = m.render(el, api); }).catch(e => console.error(e)); return () => { dead = true; un?.(); }; }
