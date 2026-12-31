// Çizim motoru. Kâğıt birimi 1000×1100; iki telefonda da aynı 800×880 piksellik tuvale çizilir ki kova ikisinde de aynı yeri doldursun.
// İşlem (op): { k:'kalem'|'firca'|'neon'|'sprey'|'silgi', c:renk no, s:boy 0-2, z:tohum, p:'paketli noktalar' } · { k:'kova', c, p } · { k:'geri' } · { k:'sil' }
export const W = 1000, H = 1100, OLC = .8, PW = W * OLC, PH = H * OLC;
export const RENK = ['#262a4d', '#ffffff', '#9aa3bf', '#ee3f4d', '#ff8b2b', '#ffd233', '#7fd34f', '#1fa067', '#25c5cd', '#2f7cf0', '#8350e6', '#ff70b4', '#8c5534', '#f8c49b'];
export const RENK_AD = ['Mürekkep', 'Beyaz', 'Gri', 'Kırmızı', 'Turuncu', 'Sarı', 'Açık yeşil', 'Yeşil', 'Turkuaz', 'Mavi', 'Mor', 'Pembe', 'Kahverengi', 'Ten rengi'];
export const ALET = ['kalem', 'firca', 'neon', 'sprey', 'kova', 'silgi'];
export const ALET_AD = { kalem: 'Kalem', firca: 'Fırça', neon: 'Neon', sprey: 'Sprey', kova: 'Boya kovası', silgi: 'Silgi' };
export const BOY = { kalem: [7, 14, 28], firca: [16, 32, 66], neon: [8, 14, 25], sprey: [30, 56, 104], silgi: [34, 66, 130], kova: [0, 0, 0] };
export const KAGIT = [{ v: 'resim', t: 'Resim', z: '#fdf8ec' }, { v: 'kareli', t: 'Kareli', z: '#fbfcff' }, { v: 'gece', t: 'Gece', z: '#1b2150' }, { v: 'kraft', t: 'Kraft', z: '#d8b184' }, { v: 'gul', t: 'Pembe', z: '#ffe3ee' }];
export const koyuMu = k => k === 'gece';
export const renkCoz = (c, kagit) => c === 0 && koyuMu(kagit) ? '#ffe9bd' : RENK[c] || RENK[0];

// ---------- noktaları paketle: x 2, y 2, kalınlık 1 karakter ----------
const A64 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', T64 = Object.fromEntries([...A64].map((c, i) => [c, i]));
const lim = (v, a, b) => v < a ? a : v > b ? b : v;
const iki = v => { v = lim(Math.round((v + 11) * 3.6), 0, 4095); return A64[v >> 6] + A64[v & 63]; };
/** nokta: [x, y, k] ; k kalınlık çarpanı .3–1.5 */
export const paket = ps => { let s = ''; for (const p of ps) s += iki(p[0]) + iki(p[1]) + A64[lim(Math.round((p[2] ?? 1) * 40), 0, 63)]; return s; };
export const ac = s => { const o = []; for (let i = 0; i + 4 < s.length; i += 5) o.push([(T64[s[i]] * 64 + T64[s[i + 1]]) / 3.6 - 11, (T64[s[i + 2]] * 64 + T64[s[i + 3]]) / 3.6 - 11, T64[s[i + 4]] / 40]); return o; };
/** Nokta sayısını azalt (Douglas-Peucker); tekrar gösterimi ve albüm için */
export function sadelestir(ps, tol = 1.6) {
  if (ps.length < 4) return ps; const tut = new Uint8Array(ps.length); tut[0] = tut[ps.length - 1] = 1; const y = [[0, ps.length - 1]];
  while (y.length) { const [a, b] = y.pop(); let e = 0, k = -1; const [x0, y0, w0] = ps[a], [x1, y1, w1] = ps[b], dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1e-6, L2 = l * l; for (let i = a + 1; i < b; i++) { const t = lim(((ps[i][0] - x0) * dx + (ps[i][1] - y0) * dy) / L2, 0, 1), d = Math.hypot(ps[i][0] - x0 - dx * t, ps[i][1] - y0 - dy * t) + Math.abs(ps[i][2] - (w0 + (w1 - w0) * t)) * 6; if (d > e) { e = d; k = i; } } if (e > tol || b - a > 26) { if (k < 0) k = (a + b) >> 1; tut[k] = 1; if (k - a > 1) y.push([a, k]); if (b - k > 1) y.push([k, b]); } }
  return ps.filter((_, i) => tut[i]);
}
const tohum = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));

// ---------- doku: kurşun kalem greni ve fırça kılı ----------
const desen = new Map();
function dokuAl(g, tur, renk) {
  const key = tur + renk; let p = desen.get(key);
  if (!p) { const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), R = tohum(tur === 'kalem' ? 7 : 19), [r, gg, b] = rgb(renk), al = new Float32Array(n * n);
    for (let i = 0; i < n * n; i++) al[i] = R();
    for (let y = 0; y < n; y++) for (let k = 0; k < n; k++) { const i = y * n + k, q = i * 4, yan = al[y * n + (k + 1) % n], alt = al[((y + 1) % n) * n + k]; let a = 1, d = 0; if (tur === 'kalem') a = .66 + .34 * Math.min(1, (al[i] + yan + alt) / 1.7); else d = ((al[(y * n) + (k >> 3)] + yan * .5) - .75) * 22; im.data[q] = lim(r + d, 0, 255); im.data[q + 1] = lim(gg + d, 0, 255); im.data[q + 2] = lim(b + d, 0, 255); im.data[q + 3] = a * 255; }
    x.putImageData(im, 0, 0); p = g.createPattern(c, 'repeat'); desen.set(key, p); }
  return p;
}

// ---------- tek çizginin ilerleyen çizimi ----------
/** Bir çizgiyi parça parça basar; canlı akış, geri sarma ve hızlı tekrar aynı kodu kullanır. */
export class Cizgi {
  constructor(op, kagit, pts) { this.op = op; this.pts = pts || (op.p ? ac(op.p) : []); this.renk = renkCoz(op.c, kagit); this.b = (BOY[op.k] || BOY.kalem)[op.s ?? 1]; this.i = 0; this.R = tohum(op.z || 1); this.kalan = 0; }
  get canli() { return this.op.k !== 'silgi'; }
  /** n: şimdiye kadar gelen nokta sayısı; son: çizgi bitti mi. Döner: tuval temizlenip baştan mı çizilmeli (neon) */
  ilerle(g, son, n = this.pts.length) {
    const { op, pts } = this; n = Math.min(n, pts.length); if (!n) return; g.save(); g.scale(OLC, OLC); g.lineCap = g.lineJoin = 'round';
    if (op.k === 'neon') { this.neon(g, n); g.restore(); return; }
    if (op.k === 'sprey') { g.fillStyle = this.renk; if (!this.i) { this.puskur(g, pts[0][0], pts[0][1], 1.6); this.i = 1; } for (; this.i < n; this.i++) this.sprey(g, pts[this.i - 1], pts[this.i]); g.restore(); return; }
    if (op.k === 'silgi') { g.globalCompositeOperation = 'destination-out'; g.strokeStyle = g.fillStyle = '#000'; } else g.strokeStyle = g.fillStyle = dokuAl(g, op.k, this.renk);
    if (!this.i) { const p = pts[0]; g.beginPath(); g.arc(p[0], p[1], this.b * p[2] * .5, 0, 7); g.fill(); this.i = 1; }
    const uc = son ? n : n - 1; for (; this.i < uc; this.i++) this.parca(g, this.i);
    g.restore();
  }
  parca(g, i) { // i-1 → i arası, Catmull-Rom
    const p = this.pts, b = p[i - 1], c = p[i], a = p[i - 2] || b, d = p[i + 1] || c, L = Math.hypot(c[0] - b[0], c[1] - b[1]), n = Math.max(1, Math.min(24, Math.ceil(L / 9))); let x = b[0], y = b[1];
    for (let k = 1; k <= n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, X = .5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3), Y = .5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3); g.lineWidth = this.b * (b[2] + (c[2] - b[2]) * t); g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); x = X; y = Y; }
  }
  neon(g, n) {
    const p = this.pts, yol = new Path2D(); yol.moveTo(p[0][0], p[0][1]); if (n < 2) yol.lineTo(p[0][0] + .1, p[0][1]); else { for (let i = 1; i < n - 1; i++) yol.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); yol.lineTo(p[n - 1][0], p[n - 1][1]); }
    g.strokeStyle = this.renk; for (const [k, a] of [[4.2, .1], [3, .14], [2.1, .24], [1.25, 1]]) { g.lineWidth = this.b * k; g.globalAlpha = a; g.stroke(yol); } const [r, gg, b] = rgb(this.renk); g.globalAlpha = 1; g.strokeStyle = `rgb(${[r, gg, b].map(v => Math.round(v + (255 - v) * .82))})`; g.lineWidth = this.b * .5; g.stroke(yol);
  }
  puskur(g, x, y, k = 1) { const r = this.b, n = Math.round((9 + r * .26) * k); for (let i = 0; i < n; i++) { const a = this.R() * 6.2832, q = Math.pow(this.R(), .8) * r * (this.R() < .12 ? 1.25 : .92), z = 1.3 + this.R() * (2 + r * .022); g.globalAlpha = .45 + this.R() * .55; g.fillRect(x + Math.cos(a) * q - z / 2, y + Math.sin(a) * q - z / 2, z, z); } g.globalAlpha = 1; }
  sprey(g, a, b) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); let d = this.kalan; const adim = 5 + this.b * .06; for (; d < L; d += adim) this.puskur(g, a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L); this.kalan = d - L; }
}

// ---------- kova ----------
let bel = null; // yeniden kullanılan ara tamponlar: her dökmede 3,5 MB çöp doğmasın
const tampon = () => bel ||= Array.from({ length: 5 }, () => new Uint8Array(PW * PH));
/** İkili maskeyi (0/1) iki piksel genişlet: m → q, ara: o; yalnız y0..y1 satırları doğrudur. Dört pikseli bir arada işler; genişlik 4'ün katı (PW = 800). */
function sis(m, q, o, h, y0 = 0, y1 = h - 1) {
  const n = PW >> 2, M = new Uint32Array(m.buffer), Q = new Uint32Array(q.buffer), O = new Uint32Array(o.buffer), a0 = Math.max(0, y0 - 2), a1 = Math.min(h - 1, y1 + 2);
  for (let y = a0, i = a0 * n; y <= a1; y++) { let p = 0, v = M[i]; for (let x = 1; x < n; x++, i++) { const s = M[i + 1]; O[i] = (v | s | p) === 0 ? 0 : v | v << 8 | v << 16 | v >>> 8 | v >>> 16 | p >>> 24 | p >>> 16 | s << 24 | s << 16; p = v; v = s; } O[i++] = v | v << 8 | v << 16 | v >>> 8 | v >>> 16 | p >>> 24 | p >>> 16; }
  for (let y = y0, i = y0 * n; y <= y1; y++) { const a = y > 0 ? n : 0, b = y > 1 ? 2 * n : a, c = y < h - 1 ? n : 0, d = y < h - 2 ? 2 * n : c; for (let x = 0; x < n; x++, i++) Q[i] = O[i] | O[i - a] | O[i - b] | O[i + c] | O[i + d]; }
}
export function kovaDok(g, px, py, renk) {
  const w = PW, h = PH, N = w * h, X = lim(Math.round(px * OLC), 0, w - 1), Y = lim(Math.round(py * OLC), 0, h - 1), im = g.getImageData(0, 0, w, h), d = im.data, u = new Uint32Array(d.buffer), us = u[Y * w + X], sr = us & 255, sg = us >>> 8 & 255, sb = us >>> 16 & 255, [r, gg, b] = rgb(renk), [engel, sisli, ara, dol, gen] = tampon();
  if (us >>> 24 < 90) for (let i = 0; i < N; i++) engel[i] = u[i] >>> 24 >= 90 ? 1 : 0; else for (let i = 0; i < N; i++) { const v = u[i]; engel[i] = v === us ? 0 : v >>> 24 < 90 || Math.abs((v & 255) - sr) + Math.abs((v >>> 8 & 255) - sg) + Math.abs((v >>> 16 & 255) - sb) > 84 ? 1 : 0; }
  // küçük boşluklardan sızmasın: engeli iki piksel kalınlaştır; tohum engelin içinde kalırsa olduğu gibi doldur
  let e = sisli, pay = 4; sis(engel, sisli, ara, h); if (e[Y * w + X]) { e = engel; pay = 2; }
  // dolan piksel e içinde de işaretlenir (2): sorgu tek diziden; engel sonda ayrıca okunduğu için o durumda kopya kullanılır
  if (e === engel) { ara.set(engel); e = ara; } dol.fill(0); const yig = [X, Y]; let say = 0, ya = Y, yb = Y, xa = X, xb = X;
  while (yig.length) { const y = yig.pop(); let x = yig.pop(); const t = y * w; if (e[t + x]) continue; while (x > 0 && !e[t + x - 1]) x--; let ust = false, alt = false; const x0 = x, yu = y > 0, yd = y < h - 1; for (let q = t + x; x < w && !e[q]; x++, q++) { if (yu) { const v = !e[q - w]; if (v && !ust) yig.push(x, y - 1); ust = v; } if (yd) { const v = !e[q + w]; if (v && !alt) yig.push(x, y + 1); alt = v; } } e.fill(2, t + x0, t + x); dol.fill(1, t + x0, t + x); say += x - x0; if (y < ya) ya = y; if (y > yb) yb = y; if (x0 < xa) xa = x0; if (x - 1 > xb) xb = x - 1; }
  if (say < 3) return false; ya = Math.max(0, ya - pay); yb = Math.min(h - 1, yb + pay); xa = Math.max(0, xa - pay); xb = Math.min(w - 1, xb + pay); if (pay > 2) { sis(dol, sisli, ara, h, Math.max(0, ya - 2), Math.min(h - 1, yb + 2)); sis(sisli, gen, ara, h, ya, yb); } else sis(dol, gen, ara, h, ya, yb); const tam = (255 << 24 | b << 16 | gg << 8 | r) >>> 0;
  for (let y = ya; y <= yb; y++) for (let i = y * w + xa, s = y * w + xb; i <= s; i++) if (gen[i]) { if (dol[i] || !engel[i]) u[i] = tam; else { const k = i * 4, a = d[k + 3] / 255; if (a < 1) { d[k] = d[k] * a + r * (1 - a); d[k + 1] = d[k + 1] * a + gg * (1 - a); d[k + 2] = d[k + 2] * a + b * (1 - a); d[k + 3] = 255; } } }
  g.putImageData(im, 0, 0, xa, ya, xb - xa + 1, yb - ya + 1); return true;
}

/** İşlem dizisinden görünen işlemler: geri alınanlar ve silinmeden öncekiler ayıklanır */
export function etkin(ops) { let y = []; const yig = []; for (const o of ops) { if (!o) continue; if (o.k === 'geri') { if (yig.length && !y.length) y = yig.pop(); else y.pop(); } else if (o.k === 'sil') { if (y.length) yig.push(y); y = []; } else y.push(o); } return y; }
export function opCiz(g, op, kagit) { if (op.k === 'kova') { const p = ac(op.p)[0]; if (p) kovaDok(g, p[0], p[1], renkCoz(op.c, kagit)); } else new Cizgi(op, kagit).ilerle(g, true); }

// ---------- yüzey: bitmiş çizgiler (taban) + süren çizgi (canlı) ----------
const tuvalYap = (oku) => { const c = document.createElement('canvas'); c.width = PW; c.height = PH; return [c, c.getContext('2d', oku ? { willReadFrequently: true } : undefined)]; };
export class Yuzey {
  constructor() { [this.taban, this.g] = tuvalYap(true); [this.ust, this.gu] = tuvalYap(); this.ops = []; this.gor = []; this.kagit = 'resim'; this.foto = []; this.c = null; }
  kur(ops, kagit) { this.ops = [...ops]; if (kagit) this.kagit = kagit; this.gor = etkin(this.ops); this.foto = []; this.bastan(); this.birak(); }
  kagitDegis(k) { if (k !== this.kagit) { this.kagit = k; this.foto = []; this.bastan(); } }
  bastan() { // en yakın anlık görüntüden sürdür
    let f = null; for (const q of this.foto) if (q.n <= this.gor.length && q.son === this.gor[q.n - 1]) f = q; this.foto = f ? this.foto.slice(0, this.foto.indexOf(f) + 1) : []; this.g.clearRect(0, 0, PW, PH); if (f) this.g.drawImage(f.c, 0, 0); for (let i = f ? f.n : 0; i < this.gor.length; i++) this.bas(i); }
  bas(i) { opCiz(this.g, this.gor[i], this.kagit); this.cek(i + 1); }
  cek(n) { if (n % 8) return; const q = this.foto.length >= 3 ? this.foto.shift() : { }; if (!q.c) [q.c, q.g] = tuvalYap(); q.g.clearRect(0, 0, PW, PH); q.g.drawImage(this.taban, 0, 0); q.n = n; q.son = this.gor[n - 1]; this.foto.push(q); }
  /** Yeni işlem. canliydi: bu çizgi zaten ekranda aktı */
  ekle(op) { this.ops.push(op); if (op.k === 'geri' || op.k === 'sil') { this.gor = etkin(this.ops); this.bastan(); } else { this.gor.push(op); if (op.k === 'silgi' && this.c?.op.z === op.z && this.c.i >= this.c.pts.length) this.cek(this.gor.length); else this.bas(this.gor.length - 1); } this.birak(); }
  baslat(op) { this.birak(); this.c = new Cizgi({ ...op }, this.kagit, []); return this.c; }
  nokta(p) { this.c?.pts.push(p); }
  ilerle(n, son) { const c = this.c; if (!c) return; if (c.op.k === 'neon') this.gu.clearRect(0, 0, PW, PH); c.ilerle(c.canli ? this.gu : this.g, son, n); }
  /** Tuvalleri hemen boşalt; WebView çöp toplayıcısını beklemesin */
  yokEt() { this.c = null; for (const c of [this.taban, this.ust, ...this.foto.map(f => f.c)]) c.width = c.height = 0; this.foto = []; this.ops = []; this.gor = []; }
  birak() { if (this.c) { this.c = null; } this.gu.clearRect(0, 0, PW, PH); }
}

// ---------- hızlı tekrar ----------
/** Zaman atlamalı gösterim: kur(ops, kagit) → oynat(0..1) */
export class Tekrar {
  constructor(ops, kagit) { this.kagit = kagit; [this.c, this.g] = tuvalYap(true); this.ops = ops; this.boy = ops.map(o => { if (o.k === 'kova') return 34; const p = ac(o.p); let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return 26 + Math.sqrt(l) * 6; }); this.top = this.boy.reduce((a, b) => a + b, 0) || 1; this.i = 0; this.gec = 0; this.uc = null; }
  yokEt() { this.c.width = this.c.height = 0; }
  oynat(t) { const h = t * this.top; while (this.i < this.ops.length && this.gec + this.boy[this.i] <= h) { const o = this.ops[this.i]; if (this.cz) { this.cz.ilerle(this.g, true); } else opCiz(this.g, o, this.kagit); this.gec += this.boy[this.i++]; this.cz = null; } const o = this.ops[this.i]; if (o && o.k !== 'kova' && o.k !== 'neon') { this.cz ||= new Cizgi(o, this.kagit); const n = Math.max(1, Math.floor(this.cz.pts.length * (h - this.gec) / this.boy[this.i])); this.cz.ilerle(this.g, false, n); this.uc = this.cz.pts[Math.min(n, this.cz.pts.length) - 1]; } return this.i >= this.ops.length; }
}

// ---------- kâğıtlar ----------
const kagitBel = new Map();
/** Oyundan çıkarken büyük tuvalleri bırak (kâğıt başına 2,8 MB) */
export function bellekBirak() { for (const c of kagitBel.values()) c.width = c.height = 0; kagitBel.clear(); desen.clear(); bel = null; }
export function kagitCiz(tema, w = PW, h = PH) {
  const key = tema + w; let c = kagitBel.get(key); if (c) return c; c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), R = tohum(tema.length * 31 + 5), zem = KAGIT.find(k => k.v === tema)?.z || '#fdf8ec', k = w / PW; g.fillStyle = zem; g.fillRect(0, 0, w, h);
  if (tema === 'kareli') { g.strokeStyle = 'rgba(88,140,230,.23)'; g.lineWidth = 1.2 * k; for (let i = 40 * k; i < w; i += 40 * k) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); } for (let i = 40 * k; i < h; i += 40 * k) { g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } g.strokeStyle = 'rgba(240,90,120,.4)'; g.beginPath(); g.moveTo(82 * k, 0); g.lineTo(82 * k, h); g.stroke(); }
  if (tema === 'gece') { const q = g.createRadialGradient(w * .5, h * .42, 0, w * .5, h * .5, h * .75); q.addColorStop(0, '#2a3274'); q.addColorStop(1, '#151a42'); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(220,228,255,${.14 + R() * .5})`; g.beginPath(); g.arc(R() * w, R() * h, (.5 + R() * 1.4) * k, 0, 7); g.fill(); } }
  if (tema === 'gul') { g.fillStyle = 'rgba(255,120,170,.13)'; for (let y = 0; y < 9; y++) for (let x = 0; x < 8; x++) { const X = (x + (y % 2 ? .75 : .25)) * w / 8, Y = (y + .5) * h / 9, s = 1.1 * k; g.beginPath(); g.moveTo(X, Y + 9 * s); g.bezierCurveTo(X - 15 * s, Y - 2 * s, X - 7 * s, Y - 12 * s, X, Y - 4 * s); g.bezierCurveTo(X + 7 * s, Y - 12 * s, X + 15 * s, Y - 2 * s, X, Y + 9 * s); g.fill(); } }
  // lif ve gren
  const koyu = koyuMu(tema), n = 160, t = document.createElement('canvas'); t.width = t.height = n; const x = t.getContext('2d'), im = x.createImageData(n, n), guc = tema === 'kraft' ? 26 : koyu ? 10 : 11; for (let i = 0; i < n * n; i++) { const v = R(); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v > .5 ? (koyu ? 130 : 255) : koyu ? 0 : tema === 'kraft' ? 60 : 90; im.data[i * 4 + 3] = Math.abs(v - .5) * 2 * guc; } x.putImageData(im, 0, 0); g.fillStyle = g.createPattern(t, 'repeat'); g.fillRect(0, 0, w, h);
  g.lineWidth = k; for (let i = 0; i < (tema === 'kraft' ? 260 : 110); i++) { const a = R() * 6.3, X = R() * w, Y = R() * h, l = (4 + R() * 16) * k; g.strokeStyle = koyu ? `rgba(180,195,255,${R() * .1})` : tema === 'kraft' ? `rgba(${R() > .5 ? '90,55,20' : '255,240,215'},${R() * .3})` : `rgba(150,120,70,${R() * .11})`; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + Math.cos(a) * l, Y + Math.sin(a) * l, X + Math.cos(a + .6) * l * 1.6, Y + Math.sin(a + .6) * l * 1.6); g.stroke(); }
  const v = g.createRadialGradient(w / 2, h * .45, h * .3, w / 2, h / 2, h * .78); v.addColorStop(0, 'rgba(255,255,255,.05)'); v.addColorStop(1, koyu ? 'rgba(0,0,20,.35)' : 'rgba(120,80,60,.12)'); g.fillStyle = v; g.fillRect(0, 0, w, h); kagitBel.set(key, c); return c;
}
/** Çizimin tamamını kâğıdıyla tek tuvale bas */
/** Bitmiş resim. Kâğıtlı tuval hemen döner, çizgiler 6 ms'lik dilimlerle dolar; c.bitti: Promise (hepsi çizilince) */
export function resim(ops, kagit, w = PW) {
  const h = Math.round(w * H / W), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(kagitCiz(kagit), 0, 0, w, h); const [t, tg] = tuvalYap(true);
  c.bitti = (async () => { let s = performance.now(); for (const o of ops) { if (performance.now() - s > 6) { await new Promise(r => setTimeout(r, 4)); s = performance.now(); } opCiz(tg, o, kagit); } g.drawImage(t, 0, 0, w, h); t.width = t.height = 0; return c; })(); return c;
}
