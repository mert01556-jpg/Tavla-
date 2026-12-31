// Saatli Bavul'un kuralı ve düşünen tarafı. Çizim, ağ, saat içermez; Node'da da çalışır (dev/denge-kart.mjs).
// Bavul elindeyken her saniye bir anahtar. Yollamak için mandalları açman gerekir; açarken kazanç durur ama saat durmaz. Kimde patlarsa o turda topladıkları ve CEZA kadar anahtar bavulu yollayana geçer.
export const digeri = r => r === 'A' ? 'B' : 'A', UCUS = .7, CEZA = 3, /** Masada herkes cebinde bu kadar anahtarla başlar: ilk patlatan da bir şey kaybetsin, sıralama anlamlı olsun */ CEP = 5, ENAZ = .7;
/** Patlamadan kaç sn önce tıkırtı hızlanır: bilinmez */
export const uyari = (bas, r) => 1 + r() * AYAR[bas].hiz;
/** Basamak: hiz uyarının uzunluk payı (sn), sahte: yalancı hızlanma ihtimali, mandal sayısı, yon: mandalın yönü değişir, bavul sayısı */
export const AYAR = [null, { hiz: 3.4, sahte: 0, mandal: 3, yon: 0, bavul: 1 }, { hiz: 4, sahte: .55, mandal: 3, yon: 0, bavul: 1 }, { hiz: 3.5, sahte: .55, mandal: 4, yon: 1, bavul: 1 }, { hiz: 3.5, sahte: .5, mandal: 3, yon: 1, bavul: 2 }];
export const TUR = { iki: 5, masa: 3 }, sure = (masa, r) => masa ? Math.min(46, 14 - 13 * Math.log(1 - r())) : Math.min(32, 6.5 - 10 * Math.log(1 - r()));
/** kisiler: ['A','B', konukId…]. bavullar[i] = {k: tutan, t: eline geçtiği an, kilit: açmaya başladığı an | null, yol: yolda mı} */
export const yeni = (kisiler, bas) => ({ kisiler, bas, tur: -1, t0: 0, para: Object.fromEntries(kisiler.map(k => [k, kisiler.length > 2 ? CEP : 0])), buTur: Object.fromEntries(kisiler.map(k => [k, 0])), bavul: [], hizli: false, bitti: true, pat: null, sonPat: null });
export function turAc(s, e) { s.tur = e.n; s.t0 = e.z; s.bitti = false; s.hizli = false; s.pat = null; for (const k of s.kisiler) s.buTur[k] = 0; s.bavul = e.b.map(k => ({ k, t: e.z + (e.g || 0), kilit: null, kim: null })); }
/** Bavulun şu ana dek bu elde kazandırdığı (tam anahtar) */
export const kazanc = (b, t) => Math.max(0, Math.floor((b.kilit ?? t) - b.t + 1e-6));
export const elde = (s, k, t) => { let n = s.para[k]; if (s.bitti) return n; n += s.buTur[k]; for (const b of s.bavul) if (b.k === k) n += kazanc(b, t); return n; };
const topla = (s, b, t) => { s.buTur[b.k] += kazanc(b, t); };
export function kilitle(s, i, t) { const b = s.bavul[i]; if (b.kilit == null) b.kilit = Math.max(b.t, t); }
export function yolla(s, i, y, t) { const b = s.bavul[i]; topla(s, b, t); b.kim = b.k; b.k = y; b.t = t + UCUS; b.kilit = null; }
export function patla(s, i, t) { for (const b of s.bavul) { topla(s, b, t); b.t = 1e9; b.kilit = null; } const k = s.bavul[i].k, kay = Math.min(s.para[k] + s.buTur[k], s.buTur[k] + CEZA), al = s.bavul[i].kim || (s.kisiler.length === 2 ? digeri(k) : null); s.pat = { k, kay, kim: al }; s.sonPat = k; for (const q of s.kisiler) s.para[q] += s.buTur[q]; s.para[k] -= kay; if (al) s.para[al] += kay; s.bitti = true; return s.pat; }
/** Kat sonucu: eşitlikte son patlatan geride sayılır */
export const kazanan = s => s.para.A > s.para.B ? 'A' : s.para.B > s.para.A ? 'B' : s.sonPat === 'A' ? 'B' : s.sonPat === 'B' ? 'A' : null;
/* ---------- düşünen taraf: saati bilmez, yalnız tıkırtıyı ve geçen süreyi duyar ---------- */
/** Bavulu kaç saniye tutsun. gecen: turun başından beri; c: cesaret 0..1; geri: geride mi */
export function tut(gecen, masa, c, geri, r) { const alt = masa ? 14 : 10, kal = Math.max(0, alt - gecen); return Math.max(.8, kal * (.35 + .5 * c) * (.6 + .6 * r()) * (masa ? 1 : .35) + (1.2 + 5.5 * c * r()) * (geri ? 1.35 : 1)); }
/** Tıkırtı hızlanınca tepki süresi (sn) */
export const tepki = (zeka, r) => (zeka === 'kolay' ? 1.3 : zeka === 'zor' ? .45 : .8) + r() * (zeka === 'kolay' ? 1.2 : .7);
/** Mandalları açma süresi */
export const acma = (zeka, n, yon, r) => (zeka === 'kolay' ? .75 : zeka === 'zor' ? .44 : .56) * n * (.85 + r() * .4) + (yon ? .25 : 0) + .2;
/** Masada bavul geldiği kişiye geri yollanamaz (ikili düelloda zaten tek yol odur) */
export const olur = (s, i, y) => { const b = s.bavul[i]; return !!b && y !== b.k && s.kisiler.includes(y) && (s.kisiler.length === 2 || y !== b.kim); };
/** Kime yollasın. huy: {hedef, kin}; insanlar oyunun dışında kalmasın diye yarıya yakını insana gider */
export function hedefSec(s, kim, huy, t, r) {
  const l = s.kisiler.filter(k => k !== kim && (s.kisiler.length === 2 || k !== s.bavul.find(b => b.k === kim)?.kim)), ins = l.filter(k => k === 'A' || k === 'B'), sec = x => x[Math.floor(r() * x.length)]; if (l.length === 1) return l[0]; if (huy.kin && l.includes(huy.kin) && r() < .45) return huy.kin; if (ins.length && r() < .42) return sec(ins);
  const p = l.map(k => ({ k, n: elde(s, k, t) + r() * .5 })).sort((a, b) => b.n - a.n), h = huy.hedef, geldi = s.bavul.find(b => b.k === kim)?.kim; return h === 'lider' ? p[0].k : h === 'son' ? p[p.length - 1].k : h === 'kin' && geldi && l.includes(geldi) ? geldi : sec(l);
}
/** Masada en az anahtarı kalan konuk; eşitlikte son patlatan */
export function sonKonuk(s) { const l = s.kisiler.filter(k => k !== 'A' && k !== 'B').sort((a, b) => s.para[a] - s.para[b] || (b === s.sonPat) - (a === s.sonPat)); return l[0] || null; }
