// Yaşayan ışık: ada saatini (iki telefonda aynı) renklere çevirir. Bir ada günü 24 dakikadır: sabah 4, gündüz 6, altın akşam 7, gece 7.
import { THREE } from '../../shared/gfx3d.js';
import { clamp } from '../../core/util.js';
export const GUN_MS = 24 * 60e3;
const S = [[0, 6], [4, 10], [10, 16.6], [17, 19.7], [18.4, 21], [23, 29], [24, 30]]; // dakika → saat (6 = gün doğumu)
const C = h => new THREE.Color(h);
/** saat · güneş görünürlük ağırlıkları (sabah, öğle, altın, gün batımı) · güneş yönü · güneş, gök, yer · ufuk, güneş yanı ufku, orta gök, tepe · gece · yıldız · bulut ışığı, bulut gölgesi · sis · ışıma */
const K = [
  { h: 5.2, w: [0, 1, 0, 0], d: [.30, .60, -.44], g: '#4f6ab0', gk: 1.0, k: '#33457f', y: '#1f2440', u: '#3d4a86', ug: '#6a5a96', o: '#2a3a78', t: '#101a48', n: .95, yl: .8, b: '#5a68a8', bg: '#2c3568', s: .0062, e: .62 },
  { h: 6.4, w: [1, 0, 0, 0], d: [.86, .16, .48], g: '#ff9e6e', gk: .75, k: '#8a86b8', y: '#5a4a58', u: '#f0b8a4', ug: '#ffc890', o: '#c4a0c0', t: '#5f7fc0', n: .32, yl: .08, b: '#ffc4a4', bg: '#a08ab4', s: .0085, e: .58 },
  { h: 8, w: [1, 0, 0, 0], d: [.80, .38, .42], g: '#ffd9a8', gk: 1.02, k: '#8fa6cc', y: '#6c6350', u: '#d8e2e6', ug: '#ffeccb', o: '#9cc8e8', t: '#4a8fd6', n: 0, yl: 0, b: '#fff6ea', bg: '#aebcd8', s: .0062, e: .45 },
  { h: 11, w: [0, 1, 0, 0], d: [.28, .86, .42], g: '#fff0d2', gk: .92, k: '#93b0d6', y: '#7c7758', u: '#cfe6f0', ug: '#e8f4f4', o: '#86c4ec', t: '#3a86d8', n: 0, yl: 0, b: '#ffffff', bg: '#b4c6de', s: .0042, e: .40 },
  { h: 15, w: [0, 1, 0, 0], d: [.10, .84, .52], g: '#ffedc8', gk: .93, k: '#93aed2', y: '#7c7758', u: '#d4e6ec', ug: '#f2f0de', o: '#88c2e8', t: '#3d84d2', n: 0, yl: 0, b: '#ffffff', bg: '#b4c4da', s: .0042, e: .40 },
  { h: 17, w: [0, 0, 1, 0], d: [-.74, .42, .52], g: '#ffc27c', gk: 1.16, k: '#8c9cc4', y: '#7a6248', u: '#ecd0ac', ug: '#ffd690', o: '#c0b8c4', t: '#5a8ac4', n: .02, yl: 0, b: '#ffe6c2', bg: '#b89aa8', s: .0055, e: .52 },
  { h: 18.6, w: [0, 0, 1, 0], d: [-.80, .28, .50], g: '#ffa85c', gk: 1.24, k: '#8a8cb8', y: '#7c5a44', u: '#f2b888', ug: '#ffcc78', o: '#e0a490', t: '#5f7ab4', n: .12, yl: 0, b: '#ffd09a', bg: '#b07a8c', s: .0060, e: .62 },
  { h: 19.8, w: [0, 0, 0, 1], d: [-.90, .15, .38], g: '#ff8248', gk: 1.05, k: '#7a74ac', y: '#6a4646', u: '#ee9474', ug: '#ffb35c', o: '#b8769c', t: '#46549a', n: .42, yl: .12, b: '#ff9c78', bg: '#7c5486', s: .0062, e: .72 },
  { h: 20.6, w: [0, 0, 0, .5], d: [-.93, .06, .34], g: '#d8607a', gk: .40, k: '#565a9c', y: '#3c3250', u: '#9a6494', ug: '#e08a74', o: '#5c5290', t: '#26306e', n: .78, yl: .5, b: '#a8709c', bg: '#4c4478', s: .0062, e: .74 },
  { h: 21.4, w: [0, .9, 0, 0], d: [.28, .62, -.42], g: '#5470bc', gk: .85, k: '#36477f', y: '#22274a', u: '#41508e', ug: '#54609e', o: '#2a3878', t: '#0e1744', n: 1, yl: 1, b: '#5a6cb0', bg: '#2a3468', s: .0060, e: .74 },
  { h: 28, w: [0, 1, 0, 0], d: [.30, .60, -.44], g: '#5a78c4', gk: .95, k: '#384a86', y: '#22284a', u: '#3e4c8a', ug: '#48589a', o: '#293878', t: '#0d1643', n: 1, yl: 1, b: '#5a6cb0', bg: '#2a3468', s: .0060, e: .74 },
].map(k => ({ ...k, w: new THREE.Vector4(...k.w), d: new THREE.Vector3(...k.d).normalize(), g: C(k.g), k: C(k.k), y: C(k.y), u: C(k.u), ug: C(k.ug), o: C(k.o), t: C(k.t), b: C(k.b), bg: C(k.bg) })); K.push({ ...K[0], h: 29.2 });
export const EVRE = h => h < 7 ? 'sabah' : h < 11 ? 'sabah' : h < 16.6 ? 'gunduz' : h < 20.4 ? 'aksam' : h < 29.9 ? 'gece' : 'sabah';
const kar = x => { x = Math.sin(x * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function createGun({ ctx, stage, U, kayit }) {
  const { scene, composer } = stage, gunes = stage.sun({ pos: [-10, 5, 6], size: 7.5, intensity: 1, map: 1024, bias: -.0004, normalBias: .02 }), gokI = new THREE.HemisphereLight('#fff', '#888', 1), lamba = new THREE.PointLight('#ffb765', 0, 7, 1.4); gunes.shadow.camera.near = .5; gunes.shadow.camera.far = 40; gunes.shadow.camera.updateProjectionMatrix(); scene.add(gokI, lamba); stage.ada_gunes = gunes; U.uGm.value = gunes.shadow.matrix;
  const A = { a: null, b: null, k: 0 }, tmp = new THREE.Color(), dir = new THREE.Vector3(); let t0 = kayit.al('gun', null)?.t0, saat = 18, sec = 0, zor = null, yag = 0, bul = 0, ruz = 1;
  const simdi = () => ctx.now(), dk = () => { const x = ((simdi() - t0) / GUN_MS) % 1; return (x < 0 ? x + 1 : x) * 24; };
  const saatOf = m => { let i = 1; while (i < S.length - 1 && S[i][0] < m) i++; const [a, b] = S[i - 1], [c, d] = S[i]; return b + (d - b) * (m - a) / (c - a); }, dkOf = h => { if (h < 6) h += 24; let i = 1; while (i < S.length - 1 && S[i][1] < h) i++; const [a, b] = S[i - 1], [c, d] = S[i]; return a + (c - a) * (h - b) / (d - b); };
  /** ada saatini h yap (iki telefonda birden) */
  const atla = h => { t0 = simdi() - dkOf(h) / 24 * GUN_MS; kayit.yaz('gun', { t0 }); guncel(); };
  /** hava: gün numarasından; iki telefonda aynı. Yağmur öğleden sonra, kısa ve sıcak */
  const hava = () => { const g = Math.floor((simdi() - t0) / GUN_MS), m = dk(); return { yagmur: kar(g) < .22 ? clamp(1 - Math.abs(m - 7.2) / 1.5) : 0, bulut: .35 + kar(g + 40) * .5, ruzgar: .7 + kar(g + 90) * .7, gun: g }; };
  function guncel() {
    saat = zor ?? saatOf(dk()); let h = saat < K[0].h ? saat + 24 : saat; let i = 1; while (i < K.length - 1 && K[i].h < h) i++; const a = K[i - 1], b = K[i]; let k = clamp((h - a.h) / (b.h - a.h)); k = k * k * (3 - 2 * k);
    const hv = hava(); yag = zor == null ? hv.yagmur : cikti.zorYagmur || 0; ruz = hv.ruzgar + yag * .5; const y = yag * .75, mix = (x, p, q) => x.copy(p).lerp(q, k);
    U.uSv.value.copy(a.w).lerp(b.w, k); const d = dir.copy(a.d).lerp(b.d, k).normalize(); U.uGd.value.copy(d); const gc = a.gk + (b.gk - a.gk) * k; mix(U.uGc.value, a.g, b.g).multiplyScalar(gc * (1 - y * .72) * 1.12); mix(U.uGk.value, a.k, b.k).multiplyScalar(1.06 + y * .2); mix(U.uYr.value, a.y, b.y);
    mix(U.uUf.value, a.u, b.u); mix(U.uUg.value, a.ug, b.ug); mix(U.uOrt.value, a.o, b.o); mix(U.uUst.value, a.t, b.t); mix(U.uBlt.value, a.b, b.b); mix(U.uBlg.value, a.bg, b.bg); if (y > 0) { const gri = tmp.copy(U.uUf.value); const l = gri.r * .3 + gri.g * .59 + gri.b * .11; gri.setRGB(l * .86, l * .93, l * 1.02); for (const q of [U.uUf, U.uUg, U.uOrt, U.uUst, U.uBlt, U.uBlg]) q.value.lerp(gri, y * .72); }
    U.uGece.value = Math.max(a.n + (b.n - a.n) * k, y * .25); { const l = clamp((h - 16.7) / 1.7); U.uLam.value = Math.max(U.uGece.value, h < 21 ? .58 * l * l * (3 - 2 * l) : 0); } U.uYil.value = a.yl + (b.yl - a.yl) * k; U.uAy.value.w = U.uYil.value; U.uSis.value = (a.s + (b.s - a.s) * k) * (1 + y * .9); U.uYag.value = yag; U.uRuz.value.w = ruz;
    composer.bloom = a.e + (b.e - a.e) * k;  cikti.gece = U.uGece.value;
  }
  const cikti = {
    gunes, gokI, lamba, atla, guncel, zorYagmur: 0, gece: 0, get saat() { return saat % 24; }, get evre() { return EVRE(saat); }, get yagmur() { return yag; }, get ruzgar() { return ruz; }, get gun() { return hava().gun; }, get t0() { return t0; },
    /** Test ve fotoğraf için saati bu telefonda sabitle (null: serbest) */ sabitle(h, yagmur = 0) { zor = h == null ? null : h; cikti.zorYagmur = yagmur; guncel(); },
    /** Karakterlerin ışığı: gölgedelerse güneşleri kısılır. golgeP: 0..1 güneş görünürlüğü */
    kare(dt, p, gorunur) {
      if ((sec -= dt) < 0) { sec = .1; const s = kayit.al('gun', null)?.t0; if (s && s !== t0) t0 = s; guncel(); }
      gunes.follow(p); gunes.color.copy(U.uGc.value); gunes.intensity = 3.0 * gorunur; gokI.color.copy(U.uGk.value); gokI.groundColor.copy(U.uYr.value); gokI.intensity = 3.3; U.uGp.value.set(1 / gunes.shadow.mapSize.x, 1, 0, 0);
    },
  };
  gunes.follow = p => { const s = 15 / gunes.shadow.mapSize.x, d = U.uGd.value; gunes.target.position.set(Math.round(p.x / s) * s, p.y + .5, Math.round(p.z / s) * s); gunes.position.copy(gunes.target.position).addScaledVector(d, 18); gunes.target.updateMatrixWorld(); };
  if (t0) guncel(); else atla(17.6); kayit.dinle('gun', v => { if (v?.t0) { t0 = v.t0; guncel(); } }); return cikti;
}
