export const chapters = [
  { title: 'Kilitli Kütüphane', sub: 'Akçakıyı’da otuz yıldır açılmayan kapılar', color: '#ffc46b', needStars: 0, levels: [
    { title: 'Saat Kulesinin Gizli Kodu', tag: 'Semboller, saat ve kasa' }, { title: 'Kayıp Mektup', tag: 'Yeni: mor ışık' }, { title: 'Yarım Madalyon', tag: 'Karanlık oda, el feneri' } ] },
  { title: 'Gece Treni', sub: '1936 kışı, son vagon', color: '#e58a7a', needStars: 4, levels: [
    { title: 'Gece Treni', tag: 'Yeni: yırtık fiş ve Mors' }, { title: 'Yedi Numaralı Vagon', tag: 'Yeni: vanalar, radyo, müzik' }, { title: 'Durmuş Saat', tag: 'Yeni: dişli tablası' } ] },
  { title: 'Deniz Feneri', sub: 'On iki yıl yanan bir ışık', color: '#7f8cff', needStars: 9, levels: [
    { title: 'Fener Bekçisi', tag: 'Yeni: teleskop ve aynalar' }, { title: 'Fırtına Gecesi', tag: 'Şimşek, telsiz, işaretler' }, { title: 'Sahaf', tag: 'Yeni: terazi ve karo yolu' } ] },
  { title: 'Buluşma', sub: 'Bütün mektuplar yerini buluyor', color: '#ff8fc4', needStars: 14, levels: [
    { title: 'Sahafın Sırrı', tag: 'Beş kilit, bir itiraf' }, { title: 'Sekizi Kırk Yedi Geçe', tag: 'Kuleyi yeniden çalıştır' }, { title: 'İki Bakış', tag: 'Final: roller yer değiştirir' } ] },
];
// Araştırmacı/arşivci her vakada yer değiştirir: tek sayılı vakada A, çift sayılıda B odadadır. (Hazır ekranı isterse level.roles okur.)
{ let n = 0; for (const c of chapters) for (const l of c.levels) l.roles = ++n % 2 ? { A: 'Odadaki araştırmacı', B: 'Arşivci' } : { A: 'Arşivci', B: 'Odadaki araştırmacı' }; }
