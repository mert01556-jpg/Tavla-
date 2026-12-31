// Sütunlar. Menü de okur; hafif kalsın.
export const KATLAR = [
  { id: 'isim', ad: 'İsim', renk: '#4aa8e8', bir: 'bir isim' }, { id: 'sehir', ad: 'Şehir', renk: '#f0795a', bir: 'bir şehir' }, { id: 'hayvan', ad: 'Hayvan', renk: '#e39a2d', bir: 'bir hayvan' }, { id: 'bitki', ad: 'Bitki', renk: '#4fb070', bir: 'bir bitki' }, { id: 'esya', ad: 'Eşya', renk: '#9a78e0', bir: 'bir eşya' },
  { id: 'ulke', ad: 'Ülke', renk: '#2fa9a4', bir: 'bir ülke' }, { id: 'yemek', ad: 'Yemek', renk: '#e2607f', bir: 'bir yemek' }, { id: 'meslek', ad: 'Meslek', renk: '#5a7fd6', bir: 'bir meslek' }, { id: 'unlu', ad: 'Ünlü', renk: '#d08a1e', bir: 'bir ünlü' }, { id: 'film', ad: 'Film / Dizi', renk: '#b0589c', bir: 'bir film ya da dizi' },
];
export const KAT = Object.fromEntries(KATLAR.map(k => [k.id, k]));
export const HAZIR = [
  { t: 'Klasik', d: 'Mahalle usulü', l: ['isim', 'sehir', 'hayvan', 'bitki', 'esya', 'ulke'] },
  { t: 'Sofralı', d: 'Acıktıranlar', l: ['isim', 'sehir', 'hayvan', 'bitki', 'esya', 'yemek', 'meslek'] },
  { t: 'Magazin', d: 'Dedikodulu', l: ['isim', 'sehir', 'esya', 'yemek', 'meslek', 'unlu', 'film'] },
];
export const VARSAYILAN = HAZIR[0].l, EN_AZ = 5, EN_COK = 8;
/** Kayıttan gelen seçimi temizle; bozuksa klasik */
export function kategoriler(p) { const l = Array.isArray(p?.kat) ? KATLAR.map(k => k.id).filter(k => p.kat.includes(k)) : []; return l.length >= EN_AZ && l.length <= EN_COK ? l : VARSAYILAN; }
