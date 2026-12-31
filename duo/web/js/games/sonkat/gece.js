// Gecenin kuralları: katların planı, sigorta hesabı, finalin lambaları. Çizim, ağ, saat içermez; Node'da da çalışır (dev/denge.mjs).
import { KURALLAR } from './oyunlar.js';
export const BAS_SIGORTA = 5, digeri = r => r === 'A' ? 'B' : 'A';
const kis = (v, a, b) => v < a ? a : v > b ? b : v;
/** Bir katın zorluğu. secim: 'rahat' | 'oto' | 'sert'; n: birlikte geçirilen gece sayısı */
export function basamakBul(secim, n, i, son) { if (secim === 'rahat') return 1; if (secim === 'sert') return son ? 4 : kis(2 + i, 2, 4); return kis(1 + Math.floor(n / 3) + (i > 2 && n > 1 ? 1 : 0), 1, 4); }
/** Gecenin planını kurar. s: {gece:'tam'|'kisa'|'tek', oyun, basamak}; k: çiftin kaydı {n, kural, ilk, son:[son gecelerin düelloları]}; r: rng */
export function planla(s, k, r) {
  const n = k.n || 0, z = (i, son) => basamakBul(s.basamak, n, i, son), kural = KURALLAR[k.kural] && s.gece !== 'tek' ? k.kural : null;
  if (s.gece === 'tek') return { tek: 1, kural: null, konuk: [], katlar: [0, 1, 2].map(i => ({ tur: s.bicim || 'karsi', oyun: s.oyun, bas: s.basamak > 0 ? +s.basamak : s.basamak === 'rahat' ? 1 : s.basamak === 'sert' ? 3 : kis(1 + i + Math.floor(n / 4), 1, 4) })) };
  const eski = k.son || [], taze = l => { const y = l.filter(x => !eski.slice(0, 2).includes(x)); return r.shuffle(y.length ? y : l); };
  const ilk = ['papaz', 'cek', 'cam', 'davul', 'bavul'].includes(k.ilk) ? k.ilk : taze(['papaz', 'cek'])[0], K = r.shuffle(Object.keys(KONUK_BAS)).slice(0, kural === 'kalabalik' ? 6 : 4), uzun = s.gece !== 'kisa';
  const kalan = taze(['papaz', 'cek', 'cam', ...(uzun ? [] : ['davul', 'bavul'])].filter(x => x !== ilk)), iki = kalan.slice(0, 2); if (iki.length < 2) iki.push(['cam', 'papaz', 'cek'].find(x => x !== ilk && x !== iki[0]));
  const l = [{ tur: 'karsi', oyun: ilk }]; if (uzun) l.push({ tur: 'masa', oyun: 'bavul' }, { tur: 'omuz', oyun: 'davul' }); l.push({ tur: 'kasa', oyun: 'kasa' }, { tur: 'karsi', secmeli: iki, oyun: null }, { tur: 'son', oyun: 'sigorta' });
  l.forEach((x, i) => { x.bas = z(i, x.tur === 'son'); }); return { kural, konuk: K, katlar: l };
}
/** Konukların geceye başladığı sigorta sayısı */
export const KONUK_BAS = { nazmiye: 2, cevat: 2, pelin: 2, ferit: 2, rifat: 2, selim: 2, ikizler: 2, tarcin: 2 };
/** Kasa kararının sonucu. a, b: 'paylas' | 'kap' */
export const kasaSonuc = (a, b) => a === 'paylas' && b === 'paylas' ? { A: 1, B: 1, konuk: 0 } : a === 'kap' && b === 'kap' ? { A: 0, B: 0, konuk: 1 } : a === 'kap' ? { A: 2, B: 0, konuk: 0 } : { A: 0, B: 2, konuk: 0 };
/** Plan + kat sonuçları → gecenin durumu. Sonuç: {k: kazanan|null, p:{A,B}, cik:[elenen konuklar], g: konuklara karşı kazanıldı mı, e:{A,B} emek, sec:{A,B}, soz:{A,B}, oyun} */
export function hesapla(plan, sonuc) {
  const s = { sig: { A: BAS_SIGORTA, B: BAS_SIGORTA }, kat: { A: 0, B: 0 }, cikan: [], fark: [] };
  for (let i = 0; i < sonuc.length && sonuc[i]; i++) {
    const p = plan.katlar[i], r = sonuc[i], d = { A: 0, B: 0 }; if (plan.tek || p.tur === 'son') { if (r.k) s.kat[r.k]++; s.fark.push(d); continue; }
    const mum = { A: s.sig.A <= 0, B: s.sig.B <= 0 }, kaz = { A: false, B: false };
    if (p.tur === 'karsi' || p.tur === 'masa') { if (r.k) { const o = digeri(r.k); d[o] -= p.secmeli && plan.kural === 'cift' ? 2 : 1; kaz[r.k] = true; s.kat[r.k]++; } }
    else if (p.tur === 'omuz') { if (!r.g) d.A = d.B = -1; else { kaz.A = kaz.B = true; const e = r.e || {}, k = (e.A || 0) > (e.B || 0) ? 'A' : (e.B || 0) > (e.A || 0) ? 'B' : null; if (k) { d[k]++; s.kat[k]++; } } }
    else if (p.tur === 'kasa') { const x = kasaSonuc(r.sec.A, r.sec.B); d.A += x.A; d.B += x.B; if (plan.kural === 'soz') for (const q of ['A', 'B']) if (r.soz?.[q] === 'paylas' && r.sec[q] === 'kap') d[q]--; }
    for (const q of ['A', 'B']) { if (mum[q] && kaz[q] && d[q] <= 0) d[q] = 1; const y = Math.max(0, s.sig[q] + d[q]); d[q] = y - s.sig[q]; s.sig[q] = y; }
    for (const c of r.cik || []) if (!s.cikan.includes(c)) s.cikan.push(c); s.fark.push(d);
  }
  return s;
}
/** Seçmeli katın oyununu kim seçer */
export const secen = (plan, s, r) => { const f = s.sig.A - s.sig.B; if (!f) return r() < .5 ? 'A' : 'B'; const geri = f > 0 ? 'B' : 'A'; return plan.kural === 'ters' ? digeri(geri) : geri; };
/** Finale giriş: önde olan 5, geride kalan 4 lamba ve ilk sıra onun; iki ve fazla fark varsa geridekine Fener. Eşitlikte 5-5; ilk iki basamakta ilk hamle üstün olduğundan ikinci oynayan bir Fener alır. */
export function finalKur(plan, s, r) { const f = s.sig.A - s.sig.B, cep = plan.kural === 'cep', e = { A: { fener: cep ? 1 : 0, bant: cep ? 1 : 0 }, B: { fener: cep ? 1 : 0, bant: cep ? 1 : 0 } }; if (!f) { const b = r() < .5 ? 'A' : 'B'; if ((plan.katlar?.at(-1)?.bas || 1) < 3) e[digeri(b)].fener++; return { lamba: { A: 5, B: 5 }, bas: b, esya: e }; } const o = f > 0 ? 'A' : 'B', g = digeri(o); if (Math.abs(f) > 1) e[g].fener++; return { lamba: { [o]: 5, [g]: 4 }, bas: g, esya: e }; }
/** Ertesi gece için kazanana sunulan üç ev kuralı (son kullanılan gelmez) */
export const kuralAday = (r, son) => r.shuffle(Object.keys(KURALLAR).filter(k => k !== son)).slice(0, 3);
