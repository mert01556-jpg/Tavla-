// Istakanın dizilimi: her sıra `cap` yuvalı bir dizidir, yuvada taş numarası ya da −1 (boş) durur. Boşluklar oyuncunundur ve korunur; araya giren taş komşuları en yakın boşluğa doğru iter.
import { gecerliGrup, ciftMi, tur } from './motor.js';

export const bosRaf = (sira, cap) => Array.from({ length: sira }, () => new Array(cap).fill(-1));
const adet = l => { let n = 0; for (const i of l) if (i >= 0) n++; return n; };
export const taslari = raf => raf.flat().filter(i => i >= 0);
export const elinde = (raf, i) => raf.some(l => l.includes(i));
/** Taşın yuvası → [sıra, yuva] | null */
export function yuvasi(raf, i) { for (let r = 0; r < raf.length; r++) { const k = raf[r].indexOf(i); if (k >= 0) return [r, k]; } return null; }
export const cikar = (raf, ids) => raf.map(l => l.map(i => ids.includes(i) ? -1 : i));
/** Aralıksız taş dizileri → [[a, b)…] */
export function parcalar(l) { const p = []; for (let i = 0; i < l.length; i++) { if (l[i] < 0) continue; let b = i; while (b < l.length && l[b] >= 0) b++; p.push([i, b]); i = b; } return p; }

/** Sıradaki geçerli gruplar → [{a, b, cift}] (a dahil, b hariç, yuva numarası). ciftli: ikilileri say */
export function gruplari(sira, ok, ciftli) {
  const l = []; for (const [p, q] of parcalar(sira)) {
    const n = q - p, v = new Array(n + 1).fill(0), sec = new Array(n + 1).fill(0);
    for (let i = n - 1; i >= 0; i--) { v[i] = v[i + 1]; if (ciftli) { if (i + 2 <= n && ciftMi(sira[p + i], sira[p + i + 1], ok) && 2.1 + v[i + 2] > v[i]) { v[i] = 2.1 + v[i + 2]; sec[i] = i + 2; } } else for (let L = 3; i + L <= n; L++) { if (!gecerliGrup(sira.slice(p + i, p + i + L), ok)) break; if (L + .1 + v[i + L] > v[i]) { v[i] = L + .1 + v[i + L]; sec[i] = i + L; } } }
    for (let i = 0; i < n;) if (sec[i]) { l.push({ a: p + i, b: p + sec[i], cift: !!ciftli }); i = sec[i]; } else i++;
  } return l;
}
/** Bir taş bekleyen komşu ikililer (tam grupların dışında kalanlar) → [{a, b, yarim}] */
export function yarimlar(sira, gr, ok) {
  const l = [], dolu = i => gr.some(g => i >= g.a && i < g.b);
  for (let i = 0; i + 1 < sira.length; i++) { if (sira[i] < 0 || sira[i + 1] < 0 || dolu(i) || dolu(i + 1)) continue; const x = tur(sira[i], ok), y = tur(sira[i + 1], ok); if (x < 0 || y < 0) continue; const s = x % 13, q = y % 13, f = Math.abs(s - q); if ((x / 13 | 0) === (y / 13 | 0) ? f === 1 || f === 2 || (Math.min(s, q) === 0 && f >= 11) : f === 0) { l.push({ a: i, b: i + 2, yarim: true }); i++; } }
  return l;
}
/** Parmaktaki taşların (blok) sol kenarı `x` yuvasında: yer açılmış sıra → {l, k} | null (sığmıyor). Komşuları en az oynatan yuva seçilir, sıra düzeni bozulmaz. */
export function yerAc(sira, blok, x) {
  const cap = sira.length, n = blok.length, t = []; sira.forEach((i, k) => { if (i >= 0) t.push([i, k]); }); if (t.length + n > cap) return null;
  const orta = x + n / 2, L = t.filter(q => q[1] + .5 < orta).length, R = t.length - L, x0 = Math.round(x); let iyi = null, iv = 1e9;
  for (const d of [0, -1, 1]) {
    const s = Math.max(L, Math.min(cap - n - R, x0 + d)), yer = new Array(t.length); let v = Math.abs(s - x) * .8;
    for (let j = L - 1, lim = s - 1; j >= 0; j--) { yer[j] = Math.min(t[j][1], lim); v += t[j][1] - yer[j]; lim = yer[j] - 1; } for (let j = L, lim = s + n; j < t.length; j++) { yer[j] = Math.max(t[j][1], lim); v += yer[j] - t[j][1]; lim = yer[j] + 1; }
    if (v < iv - 1e-6) { iv = v; iyi = [s, yer]; }
  }
  const l = new Array(cap).fill(-1); t.forEach((q, j) => { l[iyi[1][j]] = q[0]; }); blok.forEach((i, j) => { l[iyi[0] + j] = i; }); return { l, k: iyi[0], itis: iv };
}
/** Taş kümelerini ıstakaya döşe: kümeler bölünmez, aralarında bir boşluk kalır, sıralar dengelenir; tekler kalan yere dağılır. Hiçbir dağılım sığmazsa aralar kapanır */
export function dose(kume, sira, cap) {
  const buyuk = kume.filter(g => g.length > 1), tek = kume.filter(g => g.length === 1).flat(), n = buyuk.length; let iyi = null, iv = 1e9;
  if (n <= 7) for (let m = 0, N = sira ** n; m < N; m++) { // her küme hangi sıraya? (en çok 3^7 deneme)
    const dol = new Array(sira).fill(0); let v = 0; for (let i = 0, q = m; i < n; i++, q = q / sira | 0) { const r = q % sira; dol[r] += buyuk[i].length + (dol[r] ? 1 : 0); v += r * buyuk[i].length * .4; }
    let yer = 0; for (const d of dol) { if (d > cap) { yer = -99; break; } yer += Math.max(0, cap - d - (d ? 1 : 0)); v += d * d * .12; } if (yer < tek.length) continue; if (yer < tek.length * 2) v += 9; if (v < iv) { iv = v; iyi = m; }
  }
  if (iyi !== null) {
    const raf = Array.from({ length: sira }, () => []); for (let i = 0, q = iyi; i < n; i++, q = q / sira | 0) { const l = raf[q % sira]; if (l.length) l.push(-1); l.push(...buyuk[i]); }
    for (const ara of [1, 0]) { const l2 = raf.map(l => [...l]), t = [...tek]; for (let r = sira - 1; r >= 0; r--) { const l = l2[r]; let ilk = true; while (t.length) { const b = l.length && (ara || ilk) ? 1 : 0; if (l.length + b + 1 > cap) break; if (b) l.push(-1); l.push(t.shift()); ilk = false; } } if (!t.length) return l2.map(l => ortala(l, cap)); }
  }
  const raf = bosRaf(sira, cap); kume.flat().slice(0, sira * cap).forEach((i, k) => { raf[k / cap | 0][k % cap] = i; }); return raf;
}
/** Sırayı `cap` yuvaya tamamla; uzun ıstakada diziyi ortaya al */
const ortala = (l, cap) => { const b = cap - l.length, d = cap > 9 ? b >> 1 : 0; return [...new Array(d).fill(-1), ...l, ...new Array(b - d).fill(-1)]; };
/** Dizilimi başka bir ıstaka boyuna taşı (ekran döndü, eski kayıt): sığıyorsa yuvalar korunur, sığmazsa kümeler yeniden akar */
export function boyla(raf, sira, cap) {
  if (raf.length === sira && raf.every(l => l.length === cap)) return raf;
  if (raf.length === sira && raf.every(l => adet(l) <= cap)) return raf.map(l => { const y = l.slice(0, cap); while (y.length < cap) y.push(-1); const p = parcalar(l), son = p.length ? p[p.length - 1][1] : 0; if (son <= cap) { if (l.length < cap && p.length) { const d = (cap - l.length) >> 1; if (d) { y.unshift(...new Array(d).fill(-1)); y.length = cap; } } return y; } return dose(p.map(([a, b]) => l.slice(a, b)), 1, cap)[0]; });
  return dose(raf.flatMap(l => parcalar(l).map(([a, b]) => l.slice(a, b))), sira, cap);
}
/** Eldeki taşlarla dizilimi uyuştur: gidenlerin yuvası boşalır, yeniler en uygun yuvaya girer */
export function uydur(raf, el, ok, ciftli, akilli = true) {
  const v = new Set(el), g = new Set(), r = raf.map(l => l.map(i => i >= 0 && v.has(i) && !g.has(i) ? (g.add(i), i) : -1)); for (const i of el) if (!g.has(i)) ekle(r, i, ok, ciftli, akilli); return r;
}
/** Yeni taşa en çok yakışan yuva: grup kuruyorsa orası, yoksa akrabasının yanı, yoksa boş bir köşe. raf yerinde değişir. */
export function ekle(raf, i, ok, ciftli, akilli = true) {
  let iyi = null, iv = 0; const olc = l => gruplari(l, ok, ciftli).reduce((a, g) => a + g.b - g.a, 0) * 10;
  if (akilli) raf.forEach((l, r) => { const taban = olc(l); for (let k = 0; k < l.length; k++) if (l[k] >= 0) for (const d of [-.2, .2]) { const y = yerAc(l, [i], k + d); if (!y) return; const v = olc(y.l) - taban + (ciftli ? 0 : yakin(y.l[y.k - 1], i, ok) + yakin(i, y.l[y.k + 1], ok)) - y.itis * .3; if (v > iv) { iv = v; iyi = [r, y]; } } });
  if (iyi) { raf[iyi[0]] = iyi[1].l; return [iyi[0], iyi[1].k]; }
  let r = 0, k = -1, en = -1; raf.forEach((l, q) => { let s = l.length; while (s && l[s - 1] < 0) s--; const bos = l.length - s; if (bos > en) { en = bos; r = q; k = s ? Math.min(s + 1, l.length - 1) : l.length >> 1; } }); if (en <= 0 || raf[r][k] >= 0) for (r = 0; r < raf.length; r++) if ((k = raf[r].lastIndexOf(-1)) >= 0) break; if (raf[r]) raf[r][k] = i; return [r, k];
}
const yakin = (a, b, ok) => { if (!(a >= 0 && b >= 0)) return 0; const x = tur(a, ok), y = tur(b, ok); if (x < 0 || y < 0) return 1; if ((x / 13 | 0) === (y / 13 | 0) && y - x === 1) return 4; if (x % 13 === y % 13 && x !== y) return 3; return 0; };
