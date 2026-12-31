// Çiftliğin sayıları ve kuralları. Saf veri: tarayıcı ve dünya bilmez, dev/denge.mjs aynı dosyayı kullanır. Süreler gerçek dakika.
export const DK = 60e3, SAAT = 60 * DK, GUN = 24 * SAAT;
/** Simge atlası sırası (tools/uretim/ada21/ciftlik_simge.py) */
export const SIRA = 'marul havuc bugday cilek patates domates misir biber aycicek lavanta karpuz balkabagi elma yumurta sut yun un yag yem salata corba menemen ekmek recel peynir pide borek turta sutlac kabak serbet para ibrik hediye yildiz mama altin mektup top'.split(' ');
/** Ekinler: dk büyüme, tohum bedeli, satış, xp, açıldığı seviye */
export const EKIN = {
  marul: { ad: 'Marul', dk: 4, tohum: 1, sat: 2, xp: 1, lv: 1 }, havuc: { ad: 'Havuç', dk: 20, tohum: 1, sat: 3, xp: 1, lv: 1 }, bugday: { ad: 'Buğday', dk: 60, tohum: 1, sat: 2, xp: 1, lv: 1 },
  cilek: { ad: 'Çilek', dk: 150, tohum: 2, sat: 4, xp: 1, lv: 2 }, patates: { ad: 'Patates', dk: 240, tohum: 2, sat: 4, xp: 2, lv: 3 }, domates: { ad: 'Domates', dk: 330, tohum: 2, sat: 5, xp: 2, lv: 4 },
  misir: { ad: 'Mısır', dk: 420, tohum: 2, sat: 5, xp: 2, lv: 5 }, biber: { ad: 'Biber', dk: 480, tohum: 3, sat: 6, xp: 2, lv: 6 }, aycicek: { ad: 'Ayçiçeği', dk: 600, tohum: 3, sat: 6, xp: 3, lv: 7 },
  lavanta: { ad: 'Lavanta', dk: 720, tohum: 3, sat: 6, xp: 3, lv: 8 }, karpuz: { ad: 'Karpuz', dk: 960, tohum: 4, sat: 8, xp: 3, lv: 9 }, balkabagi: { ad: 'Balkabağı', dk: 1200, tohum: 4, sat: 8, xp: 4, lv: 10 },
};
export const EKINLER = Object.keys(EKIN);
/** Öteki ürünler ve yemekler: satış değeri */
export const URUN = {
  elma: { ad: 'Elma', sat: 2 }, yumurta: { ad: 'Yumurta', sat: 4 }, sut: { ad: 'Süt', sat: 7 }, yun: { ad: 'Yün', sat: 4 }, un: { ad: 'Un', sat: 4 }, yag: { ad: 'Yağ', sat: 8 }, yem: { ad: 'Yem', sat: 2 },
  salata: { ad: 'Çoban salata', sat: 8 }, corba: { ad: 'Çorba', sat: 12 }, menemen: { ad: 'Menemen', sat: 24 }, ekmek: { ad: 'Ekmek', sat: 11 }, recel: { ad: 'Çilek reçeli', sat: 20 }, peynir: { ad: 'Peynir', sat: 19 }, pide: { ad: 'Pide', sat: 30 }, borek: { ad: 'Börek', sat: 42 }, turta: { ad: 'Elmalı turta', sat: 22 }, sutlac: { ad: 'Sütlaç', sat: 24 }, kabak: { ad: 'Kabak tatlısı', sat: 30 }, serbet: { ad: 'Karpuz şerbeti', sat: 22 },
};
export const ad = i => (EKIN[i] || URUN[i])?.ad || i, satis = i => (EKIN[i] || URUN[i])?.sat || 0;
/** Yemekler: malzeme, pişme dakikası, seviye */
export const YEMEK = {
  salata: { m: { marul: 2, havuc: 1 }, dk: 2, lv: 1 }, ekmek: { m: { un: 2 }, dk: 15, lv: 1 }, recel: { m: { cilek: 4 }, dk: 20, lv: 2 }, turta: { m: { un: 2, elma: 3, yumurta: 1 }, dk: 30, lv: 3 }, corba: { m: { patates: 1, havuc: 2 }, dk: 10, lv: 3 }, menemen: { m: { domates: 2, yumurta: 2 }, dk: 8, lv: 4 },
  peynir: { m: { sut: 2 }, dk: 90, lv: 4 }, sutlac: { m: { sut: 2, un: 1 }, dk: 40, lv: 5 }, pide: { m: { un: 2, biber: 1, yumurta: 2, domates: 1 }, dk: 25, lv: 6 }, borek: { m: { un: 2, yag: 1, peynir: 1 }, dk: 45, lv: 7 }, serbet: { m: { karpuz: 2 }, dk: 5, lv: 9 }, kabak: { m: { balkabagi: 2, sut: 1 }, dk: 60, lv: 10 },
};
/** Değirmen: 1 iş = m → c, dakika */
export const OGUT = { un: { m: { bugday: 2 }, c: 1, dk: 1.5, lv: 1 }, yem: { m: { bugday: 1 }, c: 1, dk: 1, lv: 1 }, yag: { m: { aycicek: 1 }, c: 1, dk: 3, lv: 7 } };
/** Hayvanlar: fiyat, seviye, en çok (yavrularla), ürün ve saati. Yem verilince 12 saat iki kat hızlı; vermemek eksiltmez */
export const HAYVAN = {
  tavuk: { ad: 'Tavuk', al: 60, lv: 1, cok: 8, urun: 'yumurta', saat: 5, biri: 2, k: 1, yavru: 'Civciv' }, koyun: { ad: 'Koyun', al: 420, lv: 3, cok: 4, urun: 'yun', saat: 16, biri: 1, k: 1, yavru: 'Kuzu' }, keci: { ad: 'Keçi', al: 300, lv: 2, cok: 3, urun: 'sut', saat: 11, biri: 1, k: 1, yavru: 'Oğlak' }, inek: { ad: 'İnek', al: 900, lv: 4, cok: 3, urun: 'sut', saat: 11, biri: 1, n: 2, k: 1, yavru: 'Buzağı' }, at: { ad: 'At', al: 1400, lv: 5, cok: 2, k: 1, yavru: 'Tay' },
};
export const ADLAR = { tavuk: ['Pamuk', 'Gıdık', 'Zeytin', 'Tarçın', 'Benek', 'Mısır', 'Fındık', 'Susam'], koyun: ['Bulut', 'Kıvırcık', 'Lokum', 'Kartopu'], keci: ['Zıpzıp', 'Badem', 'Çakıl'], inek: ['Papatya', 'Sütlaç', 'Boncuk'], at: ['Rüzgâr', 'Karamel'] };
export const RENK = {
  kopek: [['#e2aa5e', '#c17f3a', '#f7e2b8'], ['#f3e6cf', '#d9b98a', '#fffaf0'], ['#8a5230', '#5c3420', '#e8c9a0'], ['#4a4048', '#2e272e', '#d9a066']], kedi: [['#8d8a92', '#4d4a56', '#fbf5ee'], ['#eda55c', '#c8702e', '#fff2e0'], ['#4a434c', '#322c36', '#fdf6ee'], ['#f5ead8', '#c9a27c', '#fffaf2']],
  inek: [['#fbf3e8', '#3d3234', '#f3b9ac'], ['#fbf0e0', '#a8623a', '#f3b9ac'], ['#c98a56', '#fbeedc', '#f3c3b0']], koyun: [['#f8efe0', '#4b3f43', '#f8efe0'], ['#f6e6cf', '#8a6248', '#f6e6cf'], ['#6a5a58', '#3c3234', '#6a5a58']], keci: [['#efe0c8', '#855a3e', '#fff2e0'], ['#a8744c', '#5c3a28', '#f4e2c8'], ['#5a4c4c', '#f0e4d4', '#e8d8c4']], at: [['#b06a3a', '#4a2c22', '#f4e6d4'], ['#e9ddcb', '#b9a48c', '#fffaf2'], ['#5a3a30', '#2c1e1e', '#f0dcc4']],
  tavuk: [['#d9874a', '#8c4a2a', '#f2cf9c'], ['#fbf0e0', '#d9b48c', '#fffaf0'], ['#8a5038', '#4c2c24', '#e0a878'], ['#c9a06a', '#7a5638', '#f4e0b8']], civciv: [['#ffdc62', '#ffdc62', '#ffdc62']],
};
export const BUYUME = 3 * GUN, DOST_BUYUME = 7 * GUN, YAVRU_SEVGI = 12;
/** Tarla başına 24 kare; ötekiler parayla açılır */
export const TARLA_AC = [0, 150, 900, 2800], KARE = 24, SUT = 6, SAT = 4, SU_HIZ = 1.5, YAGMUR_SAAT = 6;
export const seviyeXp = n => n < 2 ? 0 : Math.round(24 * (n - 1) + 15 * (n - 1) * (n - 1) * (1 + .16 * n)), seviye = xp => { let n = 1; while (n < 40 && xp >= seviyeXp(n + 1)) n++; return n; };
/** 0..1 büyüme. t ekim, s sulama (yoksa 0) */
export const buyume = (k, t, s, now) => { const D = EKIN[k].dk * DK; if (now < t) return 0; return s && s < now ? ((Math.max(s, t) - t) + (now - Math.max(s, t)) * SU_HIZ) / D : (now - t) / D; };
export const kalan = (k, t, s, now) => { const D = EKIN[k].dk * DK, b = buyume(k, t, s, now); return Math.max(0, (1 - b) * D / (s ? SU_HIZ : 1)); };
/** Sırayla rastgele (iki telefonda aynı) */
export const zar = (a, b = 0, c = 0) => { let h = 2166136261 ^ a * 73856093 ^ b * 19349663 ^ c * 83492791; h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const yazi = s => { let h = 7; for (let i = 0; i < s.length; i++) h = Math.imul(h, 31) + s.charCodeAt(i) | 0; return h >>> 0; }; export const tohumla = yazi;
/** Köylüler: ad, yüz rengi, saç, saç biçimi, notları */
export const KOYLU = [
  { ad: 'Zehra Nine', ten: '#f0c4a0', sac: '#e8e4e8', b: 'topuz', n: ['Torunlar geliyor, sofrayı donatayım.', 'Dizim ağrıyor, bunu bana getirsen?', 'Sizin bahçenin tadı başka.'] }, { ad: 'Balıkçı Rıza', ten: '#d9a27a', sac: '#5a5a66', b: 'bere', n: ['Balığın yanına bir şey lazım.', 'Bütün gün denizdeydim, acıktım.', 'Teknede yemeye götüreceğim.'] }, { ad: 'Öğretmen Hanım', ten: '#f4cfae', sac: '#7a3f2a', b: 'uzun', n: ['Yarın sınıfta piknik var!', 'Çocuklara doğayı anlatacağım.', 'Bir demet neşe rica ediyorum.'] },
  { ad: 'Fırıncı Kemal', ten: '#e6b48c', sac: '#3c2c28', b: 'biyik', n: ['Un tükendi, imdat!', 'Sabaha yeni tarif deneyeceğim.', 'Sizin mahsulle daha güzel oluyor.'] }, { ad: 'Minik Defne', ten: '#f6d3b4', sac: '#2e2430', b: 'kuyruk', n: ['Annem söyledi, ben geldim!', 'Tavşanım da istiyor.', 'Harçlığımı biriktirdim!'] }, { ad: 'Kaptan Nevin', ten: '#cf9a72', sac: '#b5532e', b: 'kisa', n: ['Yarın sefere çıkıyorum.', 'Limanda herkes sizi konuşuyor.', 'Yolluk hazırlıyorum.'] },
];
/** Sipariş: yuva ve sıra numarasından doğar; iki telefonda aynıdır. lv: verildiği günkü seviye */
export function siparis(yuva, n, lv, sahip = {}) {
  const r = (i, a = 0) => zar(yuva * 101 + 7, n + 1, i * 13 + a), H = []; for (const e of EKINLER) if (EKIN[e].lv <= lv) H.push([e, 2 + Math.floor(EKIN[e].dk / 700), 10]); if (lv > 1) H.push(['elma', 3, 6]); H.push(['yumurta', 3, 6]); if (sahip.sut) H.push(['sut', 3, 4]); if (sahip.yun) H.push(['yun', 3, 2]); H.push(['un', 3, 4]);
  const Y = Object.keys(YEMEK).filter(y => YEMEK[y].lv <= lv && !(/peynir|sutlac|borek|kabak/.test(y) && !sahip.sut)); const ist = {}; let deger = 0; const kac = n === 0 ? 1 : lv < 3 ? 1 + (r(1) > .5) : 1 + (r(1) > .25) + (r(1) > .80); const yemekli = n > 0 && r(2) < .38;
  if (yemekli) { const y = Y[Math.floor(r(3) * Y.length)], a = 1 + (r(4) > .6 && lv > 3 ? 1 : 0); ist[y] = a; deger += satis(y) * a; }
  for (let i = yemekli ? 1 : 0; i < kac; i++) { const yeni = H.slice(Math.max(0, Math.min(H.length - 9, H.length - 9))), q = yeni[Math.floor(r(5, i) * yeni.length)], ust = Math.min(q[2], 3 + Math.floor(lv * .8)), a = n === 0 ? [4, 6, 3][yuva] : Math.max(1, Math.round(ust * (.5 + .5 * r(6, i)))), id = n === 0 ? ['marul', 'havuc', 'yumurta'][yuva] : q[0]; ist[id] = (ist[id] || 0) + a; deger += satis(id) * a; }
  return { kim: KOYLU[(yuva * 2 + Math.floor(r(7) * 2) + (n & 1) * 2) % KOYLU.length], not: Math.floor(r(8) * 3), ist, para: Math.max(8, Math.round((deger * 1.6 + 6 + lv) / 5) * 5), xp: Math.max(4, Math.round(deger / 6)) };
}
export const SIP_ARA = 25 * DK, SIP_YUVA = 3;
/** Günlük küçük hedefler: [anahtar, adet(lv), yazı, simge] */
export const HEDEF = [['topla', lv => 10 + 2 * Math.min(lv, 10), n => `${n} ürün topla`, 'havuc'], ['sev', () => 3, n => `${n} hayvan sev`, 'yildiz'], ['sip', lv => lv > 2 ? 2 : 1, n => `${n} sipariş gönder`, 'mektup'], ['sula', lv => 8 + Math.min(lv, 8), n => `${n} kare sula`, 'ibrik'], ['pisir', () => 1, n => `${n} yemek yap`, 'ekmek'], ['yumurta', () => 4, n => `${n} yumurta topla`, 'yumurta'], ['oyna', () => 1, () => 'Köpeğinle ya da kedinle oyna', 'top'], ['ikram', () => 1, () => 'Birbirinize yemek ikram edin', 'hediye']];
export const gunluk = (g, lv) => { const L = HEDEF.map((_, i) => i).sort((a, b) => zar(g, a, 3) - zar(g, b, 3)).slice(0, 3); return L.map(i => { const [k, n, y, s] = HEDEF[i], a = n(lv); return { k, n: a, yazi: y(a), s, para: 10 + 3 * Math.min(8, lv) }; }); };
export const gunNo = now => Math.floor((now + 3 * SAAT) / GUN), GUN_HEDIYE = lv => 20 + 5 * Math.min(8, lv);
