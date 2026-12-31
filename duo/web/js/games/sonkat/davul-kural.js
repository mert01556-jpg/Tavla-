// Davul Zurna'nın kuralı: koşu fiziği, basamak ayarları, puanlama ve konukların koşusu. Çizim, ağ, saat içermez; Node'da da çalışır (dev/denge-hareket.mjs).
export const ADIM = 30, METRE = .34, TUR_SN = 40, OMUZ_SN = 70, GIRIS = 3, HALAT = 4, YALAN = 2;
/** Basamak: v hız (adım/sn), kay bırakınca kayma (sn), don dönüşün süresi: gözler ancak o zaman açılır, hos hoşgörü, geri yakalanınca kayıp, cal en az çalma süresi, bak en uzun bakış, tempo müziğin hızlanması, kas bakışta burun kaşınır */
export const AYAR = [null,
  { v: 2.5, kay: .28, don: .64, hos: .12, geri: 8, cal: 1.0, bak: 1.8, tempo: 0, kas: 0 },
  { v: 2.7, kay: .32, don: .58, hos: .12, geri: 8, cal: .9, bak: 1.8, tempo: .22, kas: 0 },
  { v: 2.8, kay: .50, don: .74, hos: .12, geri: 8, cal: .9, bak: 1.8, tempo: .22, kas: 0 },
  { v: 2.9, kay: .50, don: .72, hos: .12, geri: 8, cal: .9, bak: 2.0, tempo: .3, kas: 1 },
];
export const ESIK = .3, YALAN_SN = .46;
/** Koşucu: {x, v}. Basılıyken hızlanır, bırakınca kay süresinde durur. Zamana bağlı; her kare süresinde aynı yolu verir */
export function yuru(r, a, bas, dt, vk = 1) {
  const V = a.v * vk; if (bas) { const t = .16, v0 = r.v, k = Math.exp(-dt / t); r.v = V + (v0 - V) * k; r.x += V * dt + (v0 - V) * t * (1 - k); }
  else if (r.v > 0) { const g = a.v / a.kay, s = Math.min(dt, r.v / g); r.x += r.v * s - g * s * s / 2; r.v = Math.max(0, r.v - g * dt); }
  if (r.x > ADIM) r.x = ADIM; return r;
}
/** İki turun sonucu: {A:{x, sn|null, yak}, B:…} → kazanan | null */
export function kazanan(s) { const A = s.A, B = s.B, va = A.sn != null, vb = B.sn != null; if (va && vb) return Math.abs(A.sn - B.sn) < .05 ? null : A.sn < B.sn ? 'A' : 'B'; if (va !== vb) return va ? 'A' : 'B'; if (Math.abs(A.x - B.x) > .1) return A.x > B.x ? 'A' : 'B'; return A.yak === B.yak ? null : A.yak < B.yak ? 'A' : 'B'; }

/* ---------- omuz omuza: konukların koşusu. Yalnız dönüş satırlarından hesaplanır, iki telefonda birebir aynıdır ---------- */
/** Konuğun i. dönüşteki zarı: gec yola çıkışı, tep duruşu, yak yakalandı mı. fark: ikilinin önde olduğu adım (geride eksi). Konuklar gerideyken toparlanır, öndeyken gevşer: kat son adımlarda belli olur */
export const konukZar = (r, cesaret, bas, fark = 0) => { const f = fark < -10 ? -10 : fark > 10 ? 10 : fark, y = r() < Math.max(.01, .06 + cesaret * .13 + bas * .02 - (f > 0 ? f * .03 : f * .10)); return { gec: Math.max(.06, .28 + r() * .3 + (1 - cesaret) * .16 - (f > 0 ? f * .05 : f * .11)), tep: (y ? .75 : .2) + r() * .16, yak: y }; };
/** donler: [{t, te, g:[zar…]}]; no: konuğun sırası; T0: turun başı → adım. V: hızı */
export function konukYer(t, donler, no, T0, V, a, geri = 5) {
  let x = 0, b = T0; for (let i = 0; i < donler.length; i++) { const d = donler[i], z = d.g[no]; x += V * Math.max(0, Math.min(t, d.t + z.tep) - b - z.gec); if (x >= ADIM) return ADIM; if (t < d.t) return x; if (z.yak && t > d.t + a.don + .15) x = Math.max(0, x - geri * Math.min(1, (t - d.t - a.don - .15) / .8)); if (d.te == null || t < d.te) return x; b = d.te; }
  return Math.min(ADIM, x + V * Math.max(0, t - b - .3));
}
/** Konuk hızı: basamak ve huy */
export const konukHiz = (cesaret, bas) => AYAR[bas].v * (1.06 + cesaret * .08 - (bas < 2 ? .06 : 0));
