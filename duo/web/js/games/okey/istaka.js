// Istakadaki dizilim: iki sıra, sırayla duran taşlar. Yer tutar, komşular kendiliğinden açılır; grupları tanır.
import { gecerliGrup, ciftMi, tur } from './motor.js';

export const COK = 10; // bir sıraya sıkışarak sığan en çok taş
/** Sıradaki geçerli gruplar → [{a, b, cift}] (a dahil, b hariç). ciftli: ikilileri de say */
export function gruplari(sira, ok, ciftli) {
  const n = sira.length, v = new Array(n + 1).fill(0), sec = new Array(n + 1).fill(null);
  for (let i = n - 1; i >= 0; i--) { v[i] = v[i + 1]; sec[i] = null; if (ciftli) { if (i + 2 <= n && ciftMi(sira[i], sira[i + 1], ok) && 2.1 + v[i + 2] > v[i]) { v[i] = 2.1 + v[i + 2]; sec[i] = i + 2; } } else for (let L = 3; i + L <= n; L++) if (gecerliGrup(sira.slice(i, i + L), ok) && L + .1 + v[i + L] > v[i]) { v[i] = L + .1 + v[i + L]; sec[i] = i + L; } }
  const l = []; for (let i = 0; i < n;) if (sec[i]) { l.push({ a: i, b: sec[i], cift: !!ciftli }); i = sec[i]; } else i++; return l;
}
/** Bir taş bekleyen komşu ikililer (tam grupların dışında kalanlar) → [{a, b, yarim}] */
export function yarimlar(sira, gr, ok) {
  const l = [], dolu = new Array(sira.length).fill(false); for (const g of gr) for (let i = g.a; i < g.b; i++) dolu[i] = true;
  for (let i = 0; i + 1 < sira.length; i++) { if (dolu[i] || dolu[i + 1]) continue; const x = tur(sira[i], ok), y = tur(sira[i + 1], ok); if (x < 0 || y < 0) continue; const s = x % 13, q = y % 13, f = Math.abs(s - q); if ((x / 13 | 0) === (y / 13 | 0) ? f === 1 || f === 2 || (Math.min(s, q) === 0 && f >= 11) : f === 0) { l.push({ a: i, b: i + 2, yarim: true }); i++; } }
  return l;
}
/** Sıradaki taşların merkezleri (birim: taş eni; sol kenardan). en: kullanılabilir genişlik. bos: açılacak yuva */
export function yerler(n, en, gr = [], bos = -1) {
  const m = n + (bos >= 0 ? 1 : 0), adim = m > 1 ? Math.min(1.02, (en - 1) / (m - 1)) : 1.02, kal = Math.max(0, en - 1 - adim * (m - 1)), ara = new Array(n).fill(0); let bosluk = 0;
  if (bos < 0 && gr.length) { const k = new Set(); for (const g of gr) { if (g.a > 0) k.add(g.a); if (g.b < n) k.add(g.b); } const d = Math.min(.26, kal / Math.max(1, k.size)); for (let i = 0; i < n; i++) { if (k.has(i)) bosluk += d; ara[i] = bosluk; } }
  return Array.from({ length: n }, (_, i) => .5 + (i + (bos >= 0 && i >= bos ? 1 : 0)) * adim + ara[i]);
}
/** Istaka x’i (birim) → araya girme sırası */
export function araya(x, n, en) { const m = n + 1, adim = m > 1 ? Math.min(1.02, (en - 1) / (m - 1)) : 1.02; return Math.max(0, Math.min(n, Math.round((x - .5) / adim))); }
/** Eldeki taşlarla dizilimi uyuştur: gidenleri çıkar, yenileri ekle (yer: {r,k} ya da en uygun yuva) */
export function uydur(raf, el, ok, ciftli, akilli = true) {
  const var_ = new Set(el), r = [raf[0].filter(i => var_.has(i)), raf[1].filter(i => var_.has(i))], ic = new Set([...r[0], ...r[1]]); for (const i of el) if (!ic.has(i)) ekle(r, i, ok, ciftli, akilli); return r;
}
/** Yeni taşa en çok yakışan yuva: grup kuruyorsa orası, yoksa akrabasının yanı, yoksa kısa sıranın sonu */
export function ekle(r, i, ok, ciftli, akilli = true) {
  let iyi = null, iv = 0; const olc = s => gruplari(s, ok, ciftli).reduce((a, g) => a + g.b - g.a, 0) * 10; if (akilli) for (let s = 0; s < 2; s++) { if (r[s].length >= 9) continue; const taban = olc(r[s]); for (let k = 0; k <= r[s].length; k++) { const y = [...r[s].slice(0, k), i, ...r[s].slice(k)], v = olc(y) - taban + (ciftli ? 0 : yakin(r[s][k - 1], i, ok) + yakin(i, r[s][k], ok)) - (r[s].length > 7 ? 3 : 0); if (v > iv) { iv = v; iyi = [s, k]; } } }
  if (!iyi) { const s = r[0].length <= r[1].length ? 0 : 1; iyi = [s, r[s].length]; } r[iyi[0]].splice(iyi[1], 0, i); return iyi;
}
const yakin = (a, b, ok) => { if (a == null || b == null) return 0; const x = tur(a, ok), y = tur(b, ok); if (x < 0 || y < 0) return 1; if ((x / 13 | 0) === (y / 13 | 0) && y - x === 1) return 4; if (x % 13 === y % 13 && x !== y) return 3; return 0; };
