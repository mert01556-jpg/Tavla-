// Okey kuralları: taşlar, dağıtım, hamleler, bitiş denetimi, puan. Çizim ve ağ bilmez; iki telefon aynı hamlelerden aynı masayı kurar.
import { rng } from '../../core/util.js';

// ---------- taşlar ----------
// 0..103: (kopya × 52) + renk × 13 + (sayı − 1); 104 ve 105: sahte okey
export const RENKLER = ['kırmızı', 'sarı', 'mavi', 'siyah'], KIRMIZI = 0, SARI = 1, MAVI = 2, SIYAH = 3;
export const sahte = i => i >= 104, renk = i => (i % 52) / 13 | 0, sayi = i => i % 13 + 1;
/** Göstergenin bir fazlası okeydir (13’ün üstü 1) → tür numarası: renk × 13 + sayı − 1 */
export const okeyTur = g => renk(g) * 13 + sayi(g) % 13;
/** Taşın oyundaki türü (0..51); gerçek okey joker olduğundan −1, sahte okey okeyin yerine geçer */
export const tur = (i, ok) => i >= 104 ? ok : i % 52 === ok ? -1 : i % 52;
export const turAdi = t => `${RENKLER[t / 13 | 0]} ${t % 13 + 1}`;
export const tasAdi = i => sahte(i) ? 'sahte okey' : turAdi(i % 52);
export const PUAN = { normal: 2, okey: 4, cifte: 4, cifteokey: 8, cekil: 2, berabere: 0 };
const KARSI = { A: 'B', B: 'A' };

// ---------- bitiş denetimi ----------
/** Verilen taşların tamamını per ve serilere böler. Joker her taşın yerine geçer; 12-13-1 geçerli, 13-1-2 değil. → [[id…]…] | null */
export function bol(el, ok) {
  const c = Array.from({ length: 52 }, () => []), J = []; for (const i of el) { const t = tur(i, ok); t < 0 ? J.push(i) : c[t].push(i); }
  const cikti = []; let kalan = el.length - J.length, guv = 0;
  // yerler: tür listesi (−2: yalnız joker olabilir). Elde varsa gerçek taş, yoksa joker konur (takas eşdeğerliği: joker saklamak hiçbir zaman zarar vermez)
  const koy = yer => { const al = [], j0 = J.length; for (const t of yer) { if (t >= 0 && c[t].length) { al.push([t, c[t].pop()]); kalan--; } else if (J.length) al.push([-1, J.pop()]); else { for (let k = al.length; k--;) al[k][0] < 0 ? J.push(al[k][1]) : (c[al[k][0]].push(al[k][1]), kalan++); return null; } } return al; };
  const geri = al => { for (let k = al.length; k--;) al[k][0] < 0 ? J.push(al[k][1]) : (c[al[k][0]].push(al[k][1]), kalan++); };
  const dene = yer => { const al = koy(yer); if (!al) return false; cikti.push(al.map(x => x[1])); if (ara()) return true; cikti.pop(); geri(al); return false; };
  const son = () => { // yalnız joker kaldı: var olan bir gruba eklenir
    if (!J.length) return true; for (const g of cikti) { while (J.length && genis(g, J[J.length - 1])) J.pop(); if (!J.length) return true; } return false;
  };
  const genis = (g, j) => { const k = cozum(g, ok); if (!k) return false; if (k.per) { if (g.length >= 4) return false; g.push(j); return true; } if (k.son < 13) { g.push(j); return true; } if (k.ilk > 0) { g.unshift(j); return true; } return false; };
  function ara() {
    if (!kalan) return son(); if (++guv > 60000) return false; let t = 0; while (!c[t].length) t++; const r = t / 13 | 0, s = t % 13;
    // seriler: t’yi içeren 3–5’lik pencereler; 13. sütun “13’ten sonraki 1”
    for (let L = 3; L <= 5; L++) for (let a = Math.max(0, s - L + 1); a <= s && a + L <= 14; a++) { const y = []; for (let k = a; k < a + L; k++) y.push(r * 13 + k % 13); if (dene(y)) return true; }
    if (s === 0) for (let L = 3; L <= 5; L++) { const y = []; for (let k = 14 - L; k < 14; k++) y.push(r * 13 + k % 13); if (dene(y)) return true; }
    // perler: en küçük renk r olduğundan ötekiler r’den büyük ya da joker
    const o = [0, 1, 2, 3].filter(x => x !== r).map(x => x * 13 + s); if (dene([t, o[0], o[1], o[2]])) return true; for (let k = 0; k < 3; k++) if (dene([t, ...o.filter((_, i) => i !== k)])) return true; return false;
  }
  return ara() ? cikti : null;
}
/** Dizilmiş taşlar tek başına geçerli bir grup mu? → {per:true, s} | {r, ilk, son} (ilk/son: 0..13 sütun) | null. Sıra seride önemlidir. */
export function cozum(g, ok) {
  if (g.length < 3) return null; const T = g.map(i => tur(i, ok)), n = T.findIndex(t => t >= 0); if (n < 0) return null;
  if (g.length <= 4) { const s = T[n] % 13, r = new Set(); if (T.every(t => t < 0 || (t % 13 === s && !r.has(t / 13 | 0) && r.add(t / 13 | 0)))) return { per: true, s }; }
  const R = T[n] / 13 | 0; for (const a of [T[n] % 13 - n, T[n] % 13 === 0 ? 13 - n : -9]) { if (a < 0 || a + g.length > 14) continue; if (T.every((t, i) => t < 0 || (t === R * 13 + (a + i) % 13))) return { r: R, ilk: a, son: a + g.length - 1 }; }
  return null;
}
/** Yönü karışık (büyükten küçüğe) dizilmiş serileri de tanır */
export const gecerliGrup = (g, ok) => cozum(g, ok) || cozum([...g].reverse(), ok);
export const ciftMi = (a, b, ok) => { const x = tur(a, ok), y = tur(b, ok); return x < 0 || y < 0 || x === y; };
/** Yedi çift → [[a,b]…] | null */
export function ciftle(el, ok) {
  if (el.length % 2) return null; const m = new Map(), J = [], cik = []; for (const i of el) { const t = tur(i, ok); if (t < 0) J.push(i); else if (m.has(t)) { cik.push([m.get(t), i]); m.delete(t); } else m.set(t, i); }
  for (const i of m.values()) { if (!J.length) return null; cik.push([i, J.pop()]); } if (J.length) cik.push(J); return cik;
}
/** 14 taş bitiyor mu? → {cift, gruplar} | null (ikisi de olursa çok kazandıran çift) */
export function bitis(el, ok) { if (el.length !== 14) return null; const c = ciftle(el, ok); if (c) return { cift: true, gruplar: c }; const g = bol(el, ok); return g && { cift: false, gruplar: g }; }
/** 15 taştan hangisi atılınca biter? → [{i, cift, gruplar, okey}] kazancı büyük olan önce */
export function bitisler(el, ok) {
  if (el.length !== 15) return []; const c = [], gor = new Set(); for (const i of el) { const t = tur(i, ok); if (gor.has(t)) continue; gor.add(t); const b = bitis(el.filter(x => x !== i), ok); if (b) c.push({ i, ...b, okey: t < 0 }); }
  const p = b => PUAN[(b.cift ? 'cifte' : '') + (b.okey ? 'okey' : '') || 'normal']; return c.sort((a, b) => p(b) - p(a));
}

// ---------- el ----------
/** Yeni el: başlayan 15, öbürü 14 taş alır; gösterge destenin son taşıdır (sahte okey gösterge olmaz). tavan: el en çok kaça katlanır (0: katlama yok) */
export function yeniEl(seed, no, tavan = 0, ilkBaslayan = 'A') {
  const d = rng(seed + ':okey:' + no).shuffle(Array.from({ length: 106 }, (_, i) => i)); let k = 105; while (sahte(d[k])) k--; [d[k], d[105]] = [d[105], d[k]];
  const sira = no % 2 ? KARSI[ilkBaslayan] : ilkBaslayan, el = { A: [], B: [] }; el[sira] = d.slice(0, 15); el[KARSI[sira]] = d.slice(15, 29); const gos = d[105];
  return { no, d, gos, ok: okeyTur(gos), el, bas: sira, sira, faz: 'at', p: 29, at: { A: [], B: [] }, attigi: { A: 0, B: 0 }, aldi: { A: [], B: [] }, yerden: null, cekti: null, goster: null, ceza: { A: 0, B: 0 }, tavan, kat: 1, katKim: null, n: 0, bitti: null };
}
export const destede = s => 105 - s.p;
/** Göstergenin eşi elinde ve daha hiç taş atmadı mı? */
export const gosterebilir = (s, r) => !s.bitti && !s.goster && !s.attigi[r] && s.sira === r && s.el[r].some(i => i !== s.gos && i % 52 === s.gos % 52 && !sahte(i));
/** Taş çekmeden önce el ikiye katlanabilir: en az bir taş atmış olmalı, üst üste aynı kişi katlayamaz */
export const katlayabilir = (s, r) => !s.bitti && s.sira === r && s.faz === 'cek' && s.kat < s.tavan && s.katKim !== r && s.attigi[r] > 0 && destede(s) > 0;
export function gecerli(s, r, m) {
  if (!m || s.bitti || s.sira !== r) return false;
  if (m.t === 'k') return katlayabilir(s, r); if (m.t === 'v') return s.faz === 'kat';
  if (m.t === 'c') return s.faz === 'cek' && (m.k === 'y' ? s.at[KARSI[r]].length > 0 : destede(s) > 0);
  if (m.t === 'g') return gosterebilir(s, r);
  if (s.faz !== 'at' || !s.el[r].includes(m.i)) return false;
  if (m.t === 'a') return m.i !== s.yerden; if (m.t === 'y') return true;
  return m.t === 'b' && !!bitis(s.el[r].filter(x => x !== m.i), s.ok);
}
/** Hamleyi uygula → sunum olayları */
export function uygula(s, r, m) {
  const o = KARSI[r]; s.n++;
  if (m.t === 'c') { const yer = m.k === 'y', i = yer ? s.at[o].pop() : s.d[s.p++]; s.el[r].push(i); s.faz = 'at'; s.cekti = i; s.yerden = yer ? i : null; if (yer) s.aldi[r].push(i); return [{ e: 'cek', r, i, yer }]; }
  if (m.t === 'g') { s.goster = r; const i = s.el[r].find(x => x !== s.gos && x % 52 === s.gos % 52 && !sahte(x)); return [{ e: 'goster', r, i }]; }
  if (m.t === 'k') { s.katKim = r; s.sira = o; s.faz = 'kat'; return [{ e: 'katla', r }]; }
  if (m.t === 'v') { if (m.k) { s.kat *= 2; s.sira = o; s.faz = 'cek'; return [{ e: 'kabul', r }]; } s.bitti = { kim: o, tur: 'cekil', tas: null, gruplar: null, puan: PUAN.cekil * s.kat, kat: s.kat }; s.faz = 'son'; return [{ e: 'cekil', r, b: s.bitti }]; }
  if (m.t === 'y') { s.ceza[r]++; return [{ e: 'yanlis', r, i: m.i }]; }
  s.el[r].splice(s.el[r].indexOf(m.i), 1); s.yerden = null;
  if (m.t === 'b') { const b = bitis(s.el[r], s.ok), t = (b.cift ? 'cifte' : '') + (tur(m.i, s.ok) < 0 ? 'okey' : '') || 'normal'; s.bitti = { kim: r, tur: t, tas: m.i, gruplar: b.gruplar, puan: PUAN[t] * s.kat, kat: s.kat }; s.faz = 'son'; return [{ e: 'bitir', r, i: m.i, b: s.bitti }]; }
  s.at[r].push(m.i); s.attigi[r]++; const ev = [{ e: 'at', r, i: m.i, p: m.p }];
  if (!destede(s)) { s.bitti = { kim: null, tur: 'berabere', puan: 0 }; s.faz = 'son'; ev.push({ e: 'berabere' }); } else { s.sira = o; s.faz = 'cek'; } return ev;
}

// ---------- maç ----------
/** Tek elde puan, bitişin değeridir; öbür uzunluklarda herkes `hedef`ten geri sayar */
export const basPuan = h => h > 1 ? { A: h, B: h } : { A: 0, B: 0 };
/** Yan puanlar (gösterge, yanlış bitiş) kimseyi sıfırlamaz: maçı yalnız bitiş kapatır */
export const eksilt = (p, r, n, hedef, bitirir) => hedef > 1 ? { ...p, [r]: Math.max(bitirir ? 0 : Math.min(1, p[r]), p[r] - n) } : p;
export function elPuani(p, b, hedef) { if (!b?.kim) return p; return hedef > 1 ? eksilt(p, KARSI[b.kim], b.puan, hedef, true) : { ...p, [b.kim]: p[b.kim] + b.puan }; }
/** Kısa maçta ×2, uzunda ×4’e kadar */
export const katTavan = (hedef, kat) => hedef > 1 && kat !== 'kapali' ? hedef >= 10 ? 4 : 2 : 0;
/** → kazanan 'A'|'B' | null (sürüyor) */
export function macSonu(p, eller, hedef) { if (hedef > 1) return p.A <= 0 ? 'B' : p.B <= 0 ? 'A' : null; const e = eller[eller.length - 1]; return e?.kim || null; }
