// Bölüm listesi. Kurallar (c alanı): clue ghost|num|mag|mem|deg · cross: ipucu partnerde · mix: yıldızlar iç içe · decoy: yabancı yıldız sayısı
// rot: iki halkayı hizala · drift: gök kaç sn'de bir kayar · sway: gök salınır · cloud: bulut sayısı · back: bulut kaç sn'de geri gelir
// ink: mürekkep çarpanı · planet: gezgin gezegen sayısı · lamp: partnerin feneri · lives: hata hakkı · par: 3 yıldız süresi (tabloda sakin tempo, oyunda onda yedisi) · limit: şafak
const L = (f, title, tag, c) => ({ f, title, tag, c });
export const chapters = [
  { title: 'İlkbahar Göğü', sub: 'İlk çizgiler, ilk altın buluşma', color: '#9be8b4', sky: 'ilkbahar', needStars: 0, levels: [
    L('cnc', 'Yengeç', 'Yıldızdan yıldıza çiz', { clue: 'ghost', lives: 0, par: 70, limit: 0 }),
    L('crb', 'Kuzey Tacı', 'Yeni: altın çizgi', { clue: 'ghost', lives: 0, par: 70, limit: 0 }),
    L('crv', 'Karga', 'Yeni: yabancı yıldızlar', { clue: 'ghost', decoy: 5, lives: 6, par: 65, limit: 0 }),
    L('boo', 'Çoban', 'Yeni: sıra numaraları', { clue: 'num', lives: 6, par: 80, limit: 0 }),
    L('crt', 'Kupa', 'Sırayla: bir sen, bir o', { clue: 'num', decoy: 3, lives: 6, par: 75, limit: 0 }),
    L('leo', 'Aslan', 'Yeni: iz partnerinde', { clue: 'ghost', cross: 1, lives: 6, par: 110, limit: 0 }),
    L('vir', 'Başak', 'İzi görene kulak ver', { clue: 'ghost', cross: 1, decoy: 3, lives: 6, par: 125, limit: 300 }),
    L('hya', 'Suyılanı', 'Uzun yol, sağlam sıra', { clue: 'num', decoy: 2, lives: 6, par: 125, limit: 280 }),
    L('kalp', 'Kalbimiz', 'Özgün figür', { clue: 'ghost', cross: 1, mix: 1, lives: 6, par: 120, limit: 280 }) ] },
  { title: 'Yaz Göğü', sub: 'Samanyolu’nun iki yakası', color: '#7fd4ff', sky: 'yaz', needStars: 12, levels: [
    L('sge', 'Okçuk', 'Yeni: yıldız renkleri', { clue: 'mag', decoy: 5, lives: 6, par: 50, limit: 0 }),
    L('lyr', 'Çalgı', 'Renk ve parlaklık', { clue: 'mag', decoy: 4, lives: 6, par: 75, limit: 240 }),
    L('del', 'Yunus', 'Yeni: bulutlar', { clue: 'ghost', cloud: 2, lives: 6, par: 65, limit: 0 }),
    L('cyg', 'Kuğu', 'Bulutun ardındaki iz', { clue: 'ghost', cross: 1, cloud: 2, lives: 6, par: 115, limit: 280 }),
    L('aql', 'Kartal', 'Rengi partnerin biliyor', { clue: 'mag', cross: 1, decoy: 3, lives: 6, par: 130, limit: 300 }),
    L('lib', 'Terazi', 'Yeni: dönen gök', { clue: 'ghost', rot: 1, lives: 6, par: 75, limit: 0 }),
    L('ser', 'Yılan', 'Bulutlar geri gelir', { clue: 'num', cloud: 2, back: 22, decoy: 3, lives: 6, par: 100, limit: 260 }),
    L('sgr', 'Yay', 'Hizala ve anlat', { clue: 'ghost', cross: 1, rot: 1, lives: 6, par: 140, limit: 300 }),
    L('sco', 'Akrep', 'Kızıl kalbi bul', { clue: 'mag', decoy: 1, lives: 6, par: 135, limit: 280 }),
    L('oph', 'Yılancı', 'Numaralar karşı tarafta', { clue: 'num', cross: 1, cloud: 2, lives: 6, par: 150, limit: 320 }),
    L('her', 'Herkül', 'On iki görev, on yedi çizgi', { clue: 'num', rot: 1, drift: 45, lives: 6, par: 180, limit: 340 }),
    L('kugu', 'Kuğu Çifti', 'Özgün figür', { clue: 'ghost', cross: 1, mix: 1, cloud: 2, lives: 6, par: 160, limit: 320 }) ] },
  { title: 'Sonbahar Göğü', sub: 'Mürekkep, hafıza ve gezginler', color: '#ffb77a', sky: 'sonbahar', needStars: 30, levels: [
    L('ari', 'Koç', 'Yeni: sınırlı mürekkep', { clue: 'ghost', ink: 1.45, decoy: 5, lives: 5, par: 50, limit: 180 }),
    L('psa', 'Güneybalığı', 'Tek damla ziyan olmasın', { clue: 'num', ink: 1.35, decoy: 3, lives: 5, par: 80, limit: 220 }),
    L('cap', 'Oğlak', 'Yeni: hafıza', { clue: 'mem', lives: 6, par: 85, limit: 240 }),
    L('aqr', 'Kova', 'Bulutlu hafıza', { clue: 'mem', cloud: 2, lives: 6, par: 100, limit: 260 }),
    L('peg', 'Kanatlıat', 'Yeni: gezgin gezegen', { clue: 'ghost', planet: 1, decoy: 3, lives: 5, par: 100, limit: 260 }),
    L('per', 'Kahraman', 'Gezegen göz kırpmaz', { clue: 'ghost', cross: 1, planet: 2, lives: 5, par: 130, limit: 280 }),
    L('and', 'Andromeda', 'Partnerin için hatırla', { clue: 'mem', cross: 1, lives: 6, par: 130, limit: 280 }),
    L('cet', 'Balina', 'Harika yıldızın peşinde', { clue: 'mag', ink: 1.35, decoy: 2, lives: 5, par: 140, limit: 280 }),
    L('ucurtma', 'Uçurtmamız', 'Özgün figür', { clue: 'num', cross: 1, planet: 1, lives: 5, par: 150, limit: 300 }),
    L('psc', 'Balıklar', 'Gök kayıyor', { clue: 'ghost', cross: 1, rot: 1, drift: 40, ink: 1.4, lives: 5, par: 210, limit: 380 }),
    L('fincan', 'Sabah Kahvesi', 'Özgün figür', { clue: 'mem', cloud: 2, back: 26, lives: 6, par: 170, limit: 320 }) ] },
  { title: 'Kış Göğü', sub: 'Fener ışığında, soğuk ve berrak', color: '#b9ccff', sky: 'kis', needStars: 48, levels: [
    L('col', 'Güvercin', 'Yeni: kesişmeyen çizgiler', { clue: 'deg', lives: 6, par: 80, limit: 240 }),
    L('cma', 'Büyükköpek', 'Her yıldızın bir sayısı var', { clue: 'deg', lives: 6, par: 120, limit: 280 }),
    L('tau', 'Boğa', 'Yeni: partnerinin feneri', { clue: 'ghost', lamp: 1, lives: 5, par: 120, limit: 280 }),
    L('lep', 'Tavşan', 'Işığı ona tut', { clue: 'num', lamp: 1, decoy: 2, lives: 5, par: 150, limit: 300 }),
    L('aur', 'Arabacı', 'Sayılar ve bulutlar', { clue: 'deg', cloud: 2, back: 24, lives: 6, par: 130, limit: 280 }),
    L('mon', 'Tekboynuz', 'Bir an görünür', { clue: 'mem', cross: 1, planet: 2, lives: 6, par: 130, limit: 280 }),
    L('gem', 'İkizler', 'İki kardeş, iki fener', { clue: 'ghost', cross: 1, lamp: 1, lives: 5, par: 210, limit: 380 }),
    L('anahtar', 'Kalbin Anahtarı', 'Özgün figür', { clue: 'num', cross: 1, mix: 1, cloud: 2, lives: 5, par: 160, limit: 300 }),
    L('eri', 'Irmak', 'Irmağın sonuna kadar', { clue: 'num', ink: 1.25, rot: 1, drift: 45, lives: 5, par: 190, limit: 340 }),
    L('ori', 'Avcı', 'Kışın kralı', { clue: 'mag', planet: 2, cloud: 2, lives: 5, par: 200, limit: 340 }),
    L('yuzuk', 'Söz Yüzüğü', 'Özgün figür', { clue: 'mem', rot: 1, lives: 6, par: 170, limit: 320 }) ] },
  { title: 'Kutup Göğü', sub: 'Gök, tek bir yıldızın çevresinde salınır', color: '#7ff0d0', sky: 'kutup', needStars: 68, levels: [
    L('cas', 'Kraliçe', 'Yeni: salınan gök', { clue: 'ghost', sway: 1, decoy: 4, lives: 5, par: 60, limit: 200 }),
    L('umi', 'Küçükayı', 'Kutup Yıldızı’na bak', { clue: 'mag', sway: 1, decoy: 3, lives: 5, par: 100, limit: 240 }),
    L('cep', 'Kral', 'Salınırken anlat', { clue: 'ghost', cross: 1, sway: 1, planet: 1, lives: 5, par: 130, limit: 270 }),
    L('uma', 'Büyükayı', 'Cezveden kutba', { clue: 'num', sway: 1, cloud: 2, back: 22, lives: 5, par: 200, limit: 340 }),
    L('dra', 'Ejderha', 'İki ayının arasında', { clue: 'ghost', cross: 1, lamp: 1, ink: 1.35, lives: 5, par: 220, limit: 380 }),
    L('gul', 'Kızıl Gül', 'Özgün figür', { clue: 'mem', sway: 1, planet: 1, lives: 6, par: 190, limit: 340 }) ] },
  { title: 'Güney Göğü', sub: 'Ufkun ötesindeki yıldızlar', color: '#ffcf8a', sky: 'guney', needStars: 80, levels: [
    L('cru', 'Güneyhaçı', 'Ortada buluşan kollar', { clue: 'ghost', cross: 1, mix: 1, planet: 2, lives: 5, par: 100, limit: 240 }),
    L('gru', 'Turna', 'Karanlıkta sayılar', { clue: 'num', cross: 1, lamp: 1, lives: 5, par: 160, limit: 300 }),
    L('phe', 'Anka', 'Külden hatırla', { clue: 'mem', cross: 1, rot: 1, drift: 50, lives: 6, par: 170, limit: 320 }),
    L('pav', 'Tavus', 'Yüz göz, on çizgi', { clue: 'mag', cross: 1, sway: 1, cloud: 2, lives: 5, par: 170, limit: 320 }),
    L('cen', 'Erboğa', 'Bilgenin bulmacası', { clue: 'deg', ink: 1.4, planet: 1, lives: 6, par: 170, limit: 320 }),
    L('gemi', 'Kâğıt Gemi', 'Özgün figür', { clue: 'num', cross: 1, mix: 1, sway: 1, lives: 5, par: 160, limit: 300 }),
    L('arg', 'Argo Gemisi', 'Üç takımyıldız, tek gemi', { clue: 'ghost', cross: 1, cloud: 3, back: 24, planet: 2, lives: 5, par: 230, limit: 400 }) ] },
  { title: 'Kalbin Göğü', sub: 'Hiçbir haritada olmayan yıldızlar', color: '#ff9ccb', sky: 'kalp', needStars: 96, levels: [
    L('mektup', 'Aşk Mektubu', 'Satır arasını oku', { clue: 'num', cross: 1, lamp: 1, cloud: 2, lives: 5, par: 210, limit: 380 }),
    L('sonsuz', 'Sonsuzluk', 'Aynı yoldan iki kez', { clue: 'mem', mix: 1, rot: 1, drift: 50, lives: 6, par: 190, limit: 340 }),
    L('yuva', 'Yuvamız', 'Rengiyle, ışığıyla', { clue: 'mag', cross: 1, ink: 1.35, planet: 1, lives: 5, par: 230, limit: 400 }),
    L('ikikalp', 'İki Kalp, Tek Gök', 'Haritanın sonu', { clue: 'mem', cross: 1, mix: 1, sway: 1, cloud: 2, lives: 6, par: 240, limit: 420 }) ] },
];
export const LEVELS = chapters.flatMap((ch, ci) => ch.levels.map(l => ({ ...l, c: { ...l.c, par: Math.round(l.c.par * .14) * 5 }, ch: ci, sky: ch.sky, color: ch.color })));
export const FREE = 0; // "Bizim Takımyıldızımız" bölüm numarası
/** Gök Atlası görünümlü bölüm ekranı (menu.js, yalnız açılınca yüklenir) */
export function renderMenu(el, api) { let off, dead; import('./menu.js').then(m => { if (!dead) off = m.mount(el, api, chapters, LEVELS); }); return () => { dead = true; off?.(); }; }
