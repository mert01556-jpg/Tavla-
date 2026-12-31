// Amiral aklı: olasılık haritası + silah seçimi. Bot, otomatik oyuncu ve süre dolunca yapılan atış bunu kullanır. Yalnız kamusal bilgiyle çalışır.
import { TIP, SUB, SILAH, BOS, KARAVANA, ISABET, BATIK, HALE, TEMAS, TEMIZ_R, TEMIZ_S, kareler, komsular, arti, alan3, merkez3, gecerli, atilir, uyar, yerler, filoUretici } from './kural.js';

/** Her kare için “burada gemi var” ağırlığı */
export function harita(K, bat, T, N) {
  const H = new Float64Array(N * N), batmis = new Set(bat.map(b => b[0]));
  T.forEach((t, i) => { if (batmis.has(i)) return; const boy = TIP[t].boy, sub = t === SUB;
    for (const { k, e } of yerler(boy, N)) { let w = 1, his = 0, ok = true;
      for (const x of k) { const s = K[x]; if (s === KARAVANA || s === BATIK || s === HALE || s === TEMIZ_S || s === TEMIZ_R && !sub) { ok = false; break; } if (s === ISABET) his++; if (s === TEMAS) w *= sub ? .4 : 7; }
      if (!ok || his === boy || e.some(n => K[n] === ISABET)) continue; w *= 60 ** his; for (const x of k) if (K[x] !== ISABET) H[x] += w; } }); return H;
}
const enIyi = (a, f) => { let b = null, v = -Infinity; for (const x of a) { const s = f(x); if (s > v) { v = s; b = x; } } return [b, v]; };

/** Hamle seç → {w, c} ya da {w:'sis', i, g}. zor: 'kolay'|'orta'|'zor'. ben: {filo, vur:Set} (sis için) */
export function dusun({ K, bat, en, karsiK }, A, zor, r, { ben, silahsiz, dolu = [], sisYok } = {}) {
  const { N, filo: T } = A, H = harita(K, bat, T, N); for (const c of dolu) H[c] = 0; const hep = [...H.keys()], serbest = hep.filter(c => atilir(K, c) && !dolu.includes(c)); if (!serbest.length) return { w: 'top', c: hep.find(c => atilir(K, c)) ?? 0 };
  if (zor === 'zor') { const S = new Float64Array(N * N), uret = filoUretici(r, K, bat, T, N); let k = 0; for (let q = 0; q < 160 && k < 40; q++) { const f = uret(); if (!f) continue; k++; f.forEach((g, i) => { if (bat.some(b => b[0] === i)) return; for (const c of kareler(TIP[T[i]].boy, g, N)) if (K[c] !== ISABET) S[c]++; }); } if (k > 12) { const m = Math.max(...H) || 1; for (const c of hep) H[c] = dolu.includes(c) ? 0 : S[c] / k + H[c] / m * .35; } }
  const mx = Math.max(...serbest.map(c => H[c])) || 1, gur = zor === 'kolay' ? .95 : zor === 'orta' ? .34 : .05, puan = c => H[c] / mx + r() * gur, yarali = K.includes(ISABET);
  const kul = A.silah && !silahsiz ? { kolay: .3, orta: .7, zor: .95 }[zor] : 0;
  if (kul && r() < kul) {
    // tespit edilmiş gemimi kaçır
    if (!sisYok && ben && en >= SILAH.sis.en && karsiK) { const ad = T.map((_, i) => i).filter(i => { const k = kareler(TIP[T[i]].boy, ben.filo[i], N); return !k.some(c => ben.vur.has(c)) && k.some(c => karsiK[c] === TEMAS || komsular(c, N).some(x => karsiK[x] === TEMAS)); }); if (ad.length) { const i = r.pick(ad), g = sisYeri(i, ben.filo, T, N, karsiK, r); if (g) return { w: 'sis', i, g }; } }
    if (!yarali) {
      if (en >= SILAH.bomba.en) { const [c, v] = enIyi(serbest.concat(hep), c => gecerli(K, N, 'bomba', c) ? arti(c, N).reduce((s, x) => s + H[x], 0) : -1); if (v > 0) return { w: 'bomba', c }; }
      if (en >= SILAH.torpido.en && r() < .6) { const [x, v] = enIyi([...Array(N).keys()], x => { let s = 0; for (let y = 0; y < N; y++) s += H[y * N + x]; return s; }); if (v > 0) return { w: 'torpido', c: (N >> 1) * N + x }; }
      if (en >= SILAH.radar.en && !K.includes(TEMAS) && r() < .5) { const [c] = enIyi(hep.filter(c => merkez3(c, N) === c), c => alan3(c, N).reduce((s, x) => s + H[x], 0)); return { w: 'radar', c }; }
      if (en >= SILAH.sonar.en && !K.includes(TEMAS) && !K.includes(TEMIZ_S) && r() < .35) { const [c] = enIyi(serbest, c => H[c] + r() * mx * .5); return { w: 'sonar', c }; }
    }
  }
  if (zor === 'kolay' && r() < (yarali ? .35 : .6)) return { w: 'top', c: r.pick(serbest) };
  return { w: 'top', c: enIyi(serbest, puan)[0] };
}
/** Sis perdesiyle gidilebilecek yer (vurulmamış karelere, değmeden) */
export function sisYeri(i, filo, T, N, karsiK, r) { const ad = []; for (let c = 0; c < N * N; c++) for (let d = 0; d < 2; d++) if ((c !== filo[i][0] || d !== filo[i][1]) && uyar(i, [c, d], filo, T, N, x => !atilir(karsiK, x))) ad.push([c, d]); if (!ad.length) return null; const uz = ad.filter(g => !kareler(TIP[T[i]].boy, g, N).some(x => karsiK[x] === TEMAS)); return r.pick(uz.length ? uz : ad); }
