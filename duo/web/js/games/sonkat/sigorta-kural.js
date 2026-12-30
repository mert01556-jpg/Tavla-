// Son Sigorta'nın kuralı: 8 kapalı sigorta, lambalar, sıra. Gizli içler burada tutulmaz; hakem her takışta sonucu bildirir. Node'da da çalışır.
export const YUVA = 8, digeri = r => r === 'A' ? 'B' : 'A';
/** Basamak → kaç sigortanın içine bakılır, çift hatlı var mı, canlı sayısı aralıkla mı söylenir */
export const AYAR = [null, { bak: 2, cift: 0, aralik: 0 }, { bak: 1, cift: 0, aralik: 0 }, { bak: 1, cift: 1, aralik: 0 }, { bak: 1, cift: 1, aralik: 1 }];
/** Hakemin gizli dizilişi: 0 boş, 1 canlı, 2 çift hatlı. r: () => 0..1 */
export function dizilis(bas, r) { const a = AYAR[bas], n = a.aralik ? 3 + Math.floor(r() * 3) : 3 + Math.floor(r() * 2), l = Array.from({ length: YUVA }, (_, i) => i < n ? 1 : 0); if (a.cift) l[0] = 2; for (let i = YUVA - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }
/** Herkese söylenen sayı: {az, cok, cift} */
export const ilan = (ic, bas) => { const n = ic.filter(Boolean).length; return AYAR[bas].aralik ? { az: 3, cok: 5, cift: 1 } : { az: n, cok: n, cift: AYAR[bas].cift }; };
/** kur: {lamba:{A,B}, bas:'A'|'B', esya} */
export const yeni = kur => ({ lamba: { ...kur.lamba }, basla: kur.bas, sira: kur.bas, esya: { A: { ...kur.esya?.A }, B: { ...kur.esya?.B } }, bant: { A: 0, B: 0 }, pano: 0, bos: new Array(YUVA).fill(false), ac: new Array(YUVA).fill(-1), ilan: null, cikan: 0, n: 0, kazanan: null });
export function panoAc(s, il) { if (s.ilan) { s.pano++; s.basla = digeri(s.basla); s.sira = s.basla; } s.bos = new Array(YUVA).fill(false); s.ac = new Array(YUVA).fill(-1); s.ilan = il; s.cikan = 0; return s; }
/** Takış: i. sigorta y'nin yuvasına; c içindeki. Döner: {kim, y, i, c, kayip, bant, tekrar, bitti, kazanan} */
export function tak(s, { i, y, c }) {
  const kim = s.sira; s.bos[i] = true; s.ac[i] = c; s.n++; let kayip = 0, bant = 0; if (c) { s.cikan++; if (s.bant[y]) { s.bant[y] = 0; bant = 1; } else { kayip = Math.min(c, s.lamba[y]); s.lamba[y] -= kayip; } }
  const tekrar = !c && y === kim; if (!tekrar) s.sira = digeri(kim); if (s.lamba[y] <= 0) s.kazanan = digeri(y); return { kim, y, i, c, kayip, bant, tekrar, kazanan: s.kazanan };
}
/** Kalan canlı sayısı (en az, en çok) */
export const kalan = s => ({ az: Math.max(0, (s.ilan?.az || 0) - s.cikan), cok: Math.max(0, (s.ilan?.cok || 0) - s.cikan), kap: s.bos.filter(x => !x).length });
