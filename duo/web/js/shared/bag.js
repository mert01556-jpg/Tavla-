// Bir çizicinin (WebGLRenderer) dışarıya bıraktığı bağlar. three, karta yüklediği her doku/geometri/malzemeye 'dispose' dinleyicisi takar; o dinleyici çiziciyi,
// çizici de bütün sahneyi tutar. Önbellekte yaşayan bir şey (yüz dokusu, parçacık dokusu, ortak kit parçası) bu yüzden kapanan oyunu bellekte bırakırdı (ada: ziyaret başına 32 MB).
// Burada her çizicinin takılı dinleyicileri bilinir; sahne kapanınca kalanların hepsi sökülür. Yeni bir önbellek eklerken bir şey yapmak gerekmez.
import { EventDispatcher } from 'three';

let acik = null; const P = EventDispatcher.prototype, ekle = P.addEventListener, sok = P.removeEventListener;
P.addEventListener = function (t, f) { if (t === 'dispose' && acik) { let s = acik.get(this); if (!s) acik.set(this, s = new Set()); s.add(f); f.duoBag = acik; } return ekle.call(this, t, f); };
P.removeEventListener = function (t, f) { if (t === 'dispose' && f?.duoBag) { const s = f.duoBag.get(this); if (s?.delete(f) && !s.size) f.duoBag.delete(this); } return sok.call(this, t, f); };

/** Çiziciyi izle → birak(): çizici kapatıldıktan sonra çağrılır, dışarıda kalan dinleyicileri söker. birak.say: şu an karta bağlı nesne sayısı */
export function bagla(r) {
  const m = new Map(); for (const k of ['render', 'compile', 'initTexture', 'initRenderTarget', 'copyTextureToTexture']) { const o = r[k]; if (o) r[k] = function (a, b, c, d, f, g) { const e = acik; acik = m; try { return o.call(this, a, b, c, d, f, g); } finally { acik = e; } }; }
  const birak = () => { for (const [n, s] of m) for (const f of s) sok.call(n, 'dispose', f); m.clear(); }; Object.defineProperty(birak, 'say', { get: () => m.size }); return birak;
}
