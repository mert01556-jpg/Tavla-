// Karma modun el kuralları: ad, bir satırlık anlatım, süre ve kurulum. Saf veri; iki telefon aynı tohumdan aynı sonuca varır.
export const KURAL = {
  klasik: { ad: 'Klasik', buyuk: 'KLASİK EL', ac: ['Dört taşı ', 'yan yana', ' dizen alır'], kisa: 'Dördü dizen alır', sure: 25 },
  guclu: { ad: 'Güçlü', buyuk: 'GÜÇLÜ EL', ac: ['Üç dizen ', 'güç taşı', ' kazanır'], kisa: 'Üç dizen güç taşı kazanır', sure: 28 },
  hizli: { ad: 'Acele', buyuk: 'ACELE EL', ac: ['Her taş için ', 'yalnız 5 saniye', ' var'], kisa: 'Taş başına 5 saniye', sure: 5 },
  sis: { ad: 'Sisli', buyuk: 'SİSLİ EL', ac: ['Taşlar sise girer, ', 'kimindi, aklında tut'], kisa: 'Eski taşların rengi silinir', sure: 25 },
  cek: { ad: 'Alttan Çek', buyuk: 'ALTTAN ÇEK', ac: ['İstersen ', 'kendi en alt taşını', ' çek, sütun insin'], kisa: 'Alttan taşını çekebilirsin', sure: 28 },
  kaya: { ad: 'Buz Taşı', buyuk: 'BUZ TAŞLARI', ac: ['Buz taşları ', 'kimsenin değil', ', çevresinden dolan'], kisa: 'Sahipsiz taşlar araya girer', sure: 25 },
};
const OZEL = ['sis', 'cek', 'guclu', 'kaya', 'hizli'];
/** Sahipsiz taş dizilişleri [sütun, adet]: hepsi iki yana eşit */
const DIZI = [[[1, 1], [5, 1]], [[0, 1], [3, 1], [6, 1]], [[2, 1], [4, 1]], [[2, 2], [4, 2]], [[0, 2], [6, 2]], [[1, 1], [5, 1], [3, 2]], [[3, 2]], [[1, 2], [5, 2]]];
const kar = (l, r) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
export const dizilis = r => DIZI[r() * DIZI.length | 0];
/** İlk elin kuralı: uzun maç klasikle ısınır, tek ellik maç doğrudan özel kuralla açılır */
export const ilkKural = (rng, hedef) => hedef > 1 ? 'klasik' : kar(OZEL, rng('kural'))[0];
/** Kaybedenin önüne gelen iki kural. gecmis: oynanan ellerin kuralları; oynanmamışlar öne geçer, son oynanan gelmez */
export function secenekler(rng, gecmis) {
  const s = kar(OZEL, rng('kural')), son = gecmis[gecmis.length - 1], kez = k => gecmis.filter(x => x === k).length;
  return s.filter(k => k !== son).map((k, i) => [k, kez(k) * 10 + (i + gecmis.length * 2) % 5]).sort((a, b) => a[1] - b[1]).slice(0, 2).map(x => x[0]);
}
