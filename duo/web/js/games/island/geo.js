// Takımadanın coğrafyası: bölgeler, köprüler, yükseklik ve kıyı. Çizimden bağımsız, saf hesap (testte de kullanılır).
import { clamp, lerp } from '../../core/util.js';

/** Dünya karesi: −HALF … +HALF metre. SEA: deniz yüzeyi. U: yapı ızgarası birimi */
export const HALF = 64, SEA = -.62, U = 1.25;
/** Bölgeler. r: yarıçap, kum: kumsal, tas: taşlı zemin, kur: yapı kurulabilir, ek: ekilebilir. kapi: onarılması gereken köprü (yoksa baştan açık) */
export const BOLGE = {
  ev: { ad: 'Ev ve Bahçe', ic: 'home', x: 0, z: -1.2, r: 9.2, seed: 0, kur: 1, ek: 1, kisa: 'Ev' },
  tarla: { ad: 'Bereket Tarlası', ic: 'wheat', x: 40, z: 5, r: 15.5, seed: 1, kur: 1, ek: 1, kisa: 'Tarla', duz: 1 },
  orman: { ad: 'Fısıltı Ormanı', ic: 'trees', x: -39, z: 1, r: 15.5, seed: 2, kur: 1, kisa: 'Orman' },
  koy: { ad: 'Köy Meydanı', ic: 'store', x: 3, z: 39, r: 14, seed: 3, kur: 1, kisa: 'Köy', duz: 1 },
  plaj: { ad: 'İnci Plajı', ic: 'waves', x: -34, z: 38, r: 13.5, seed: 4, kum: 1, kur: 1, kisa: 'Plaj', duz: 1 },
  maden: { ad: 'Kristal Maden', ic: 'pickaxe', x: -36, z: -36, r: 13.5, seed: 5, tas: 1, kur: 1, kisa: 'Maden' },
  otlak: { ad: 'Papatya Otlağı', ic: 'paw-print', x: 38, z: 38.5, r: 13.2, seed: 7, kur: 1, kisa: 'Otlak', duz: 1 },
  tepe: { ad: 'Yıldız Tepesi', ic: 'mountain', x: 38, z: -36, r: 14, seed: 6, tas: .35, kur: 1, kisa: 'Tepe' },
};
export const BIDS = Object.keys(BOLGE);
/** Evin durduğu burun: ev adasına kaynaşan ikinci yuvarlak */
export const EVX = 12.6, EVZ = 11.8, EVR = 9.2, EV_ROT = -2.45;
/** Köprüler: [a, b, onarım listesi?]. Uçlar kıyıya göre hesaplanır. */
export const KOPRU = {
  tarla: { a: [12.5, 4], b: [28, 5], ad: 'Tarla Köprüsü' }, orman: { a: [-6, -1], b: [-28, 0], ad: 'Orman Köprüsü' }, koy: { a: [8.5, 16], b: [5, 28], ad: 'Köy Köprüsü' },
  plaj: { a: [-7, 38.5], b: [-24, 38], ad: 'Plaj Köprüsü', bagis: { odun: 24, lif: 10 } }, orplaj: { a: [-38, 12], b: [-35, 28], ad: 'Sahil Geçidi', bagli: 'plaj' },
  otlak: { a: [40, 14], b: [39, 30], ad: 'Otlak Köprüsü' }, otkoy: { a: [12, 38.5], b: [30, 38.5], ad: 'Papatya Geçidi' },
  maden: { a: [-38, -10], b: [-36, -26], ad: 'Maden Köprüsü', bagis: { odun: 30, tas: 24 } }, tepe: { a: [40, -6], b: [38.5, -26], ad: 'Tepe Köprüsü', bagis: { odun: 40, tas: 30, kulce: 4 } },
};
export const KWID = .74; // köprünün yürünebilir yarı genişliği
/** Otlak çiti: [orta x, orta z, yarı en, yarı boy] */
export const OTLAK = [40, 40, 6.25, 5];
/** İskele: plajdan açığa */
export const ISKELE = { a: [-44, 42], b: [-56.5, 45.5] };

export const n2 = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), h = (a, b) => { let q = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) | 0; q = Math.imul(q ^ (q >>> 13), 1274126177); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; }; return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); };
export const sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const edge = (a, s = 0) => 1 + .055 * Math.sin(a * 3 + .7 + s * 1.9) + .035 * Math.sin(a * 5 + 2.1 + s * 2.7) + .02 * Math.sin(a * 9 + 4 + s);
const smax = (a, b, k) => { const h = clamp(.5 + .5 * (a - b) / k); return lerp(b, a, h) + k * h * (1 - h); };
const CZ = -1.2;
/** Ev adasının kıyısına uzaklık (R: seviyeyle büyüyen yarıçap); >0 içeride. lob=false → yalnız bahçe yuvarlağı */
export const inlandEv = (x, z, R, lob = true) => { const dz = z - CZ, d = R * edge(Math.atan2(dz, x)) - Math.hypot(x, dz); if (!lob) return d; const ex = x - EVX, ez = z - EVZ, e = EVR * edge(Math.atan2(ez, ex), 3) - Math.hypot(ex, ez); return e < -14 ? d : smax(d, e, 3.2); };
export const inlandB = (id, x, z, R) => { if (id === 'ev') return inlandEv(x, z, R); const b = BOLGE[id], dx = x - b.x, dz = z - b.z; return b.r * edge(Math.atan2(dz, dx), b.seed) - Math.hypot(dx, dz); };
/** Noktaya en yakın bölge → [id, kıyıya uzaklık] */
export function bolgeAt(x, z, R) { let best = 'ev', d = inlandEv(x, z, R); if (d > 0) return ['ev', d]; for (const id of BIDS) { if (id === 'ev') continue; const e = inlandB(id, x, z, R); if (e > d) { d = e; best = id; } } return [best, d]; }
export const inlandAll = (x, z, R) => bolgeAt(x, z, R)[1];
/** Yıldız Tepesi'nin basamakları: 0 / 2,5 / 5 m, güneyden rampa */
function terrace(x, z) {
  const b = BOLGE.tepe, dx = x - b.x, dz = z - (b.z - 1.6), d = Math.hypot(dx, dz) + (n2(x * .5, z * .5) - .5) * .5, ramp = (cx, w) => sm(w + .8, w - .2, Math.abs(x - cx));
  let h = 2.5 * sm(9.0, 8.1, d); { const k = ramp(b.x + 1.2, 1.5), t = clamp((b.z + 10.6 - z) / 5.4); if (z > b.z + 4) h = Math.max(h, 2.5 * t * k); }
  let h2 = 2.5 * sm(5.1, 4.3, d); { const k = ramp(b.x - 2.4, 1.4), t = clamp((b.z + 6.0 - z) / 4.6); if (z > b.z - .6 && h > 2.2) h2 = Math.max(h2, 2.5 * t * k); } return h + h2;
}
export function heightB(id, x, z, R, d = inlandB(id, x, z, R)) {
  const b = BOLGE[id]; if (id === 'ev') { const k = sm(0, 2.0, d), flat = 1 - sm(3.2, 5, Math.hypot(x, (z + .2) * 1.25)), fe = 1 - sm(3.6, 5.4, Math.hypot(x - EVX, z - EVZ)), bump = ((n2(x * .45 + 9, z * .45 + 3) - .5) * .26 + (n2(x * 1.3, z * 1.3) - .5) * .05) * (1 - flat) * (1 - fe); return lerp(-1.25 + sm(-6, 0, d) * .82, bump, k) - (1 - k) * k * .15; }
  const k = sm(0, b.kum ? 5.5 : 2.0, d); let h = ((n2(x * .45 + 9, z * .45 + 3) - .5) * (b.duz ? .12 : .26) + (n2(x * 1.3, z * 1.3) - .5) * .05);
  if (id === 'tepe') h += terrace(x, z); else if (id === 'orman') h += .75 * sm(3, 8, d) * sm(.45, .75, n2(x * .11 + 5, z * .11)) ; else if (id === 'maden') h += 1.6 * sm(-1.5, -7.5, (z - b.z) + (x - b.x) * .35) * sm(1.5, 5, d);
  return lerp(-1.25 + sm(-6, 0, d) * .82, h, k) - (1 - k) * k * .15;
}
export const heightAll = (x, z, R) => { const [id, d] = bolgeAt(x, z, R); return heightB(id, x, z, R, d); };
/** Köprü geometrisi: kıyıların 0,9 m içinden başlar */
export function kopruler(R) {
  const out = {}; for (const id in KOPRU) out[id] = yay(KOPRU[id].a, KOPRU[id].b, R, id); out.iskele = { ...yay(ISKELE.a, ISKELE.b, R, 'iskele'), duz: 1 }; return out;
}
function yay(A, B, R, id) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L; let t0 = 0, t1 = L; const inn = t => inlandAll(A[0] + ux * t, A[1] + uz * t, R); for (let t = 0; t < L; t += .1) if (inn(t) < 1.0) { t0 = t; break; } if (id !== 'iskele') for (let t = L; t > t0; t -= .1) if (inn(t) < 1.0) { t1 = t; break; }
  const a = [A[0] + ux * t0, A[1] + uz * t0], b = [A[0] + ux * t1, A[1] + uz * t1]; return { id, a, b, len: t1 - t0, ux, uz, h0: heightAll(a[0], a[1], R), h1: id === 'iskele' ? .12 : heightAll(b[0], b[1], R), yaw: Math.atan2(ux, uz) };
}
/** Köprü üstünde mi? → {y, t, s} | null */
export function kopruUst(k, x, z) { const dx = x - k.a[0], dz = z - k.a[1], t = dx * k.ux + dz * k.uz, s = dx * k.uz - dz * k.ux; if (t < -.35 || t > k.len + (k.duz ? -.1 : .35) || Math.abs(s) > (k.duz ? .98 : KWID)) return null; return { t, s, y: kopruY(k, t) }; }
export const kopruY = (k, t) => { const u = clamp(t / k.len); return k.duz ? lerp(k.h0 + .05, k.h1, sm(0, .18, u)) : lerp(k.h0, k.h1, u) + .06 + Math.sin(Math.PI * u) * Math.min(.9, k.len * .06); };
