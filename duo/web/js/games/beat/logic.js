// Bir oyuncunun nota mantığı: değerlendirme, puan, enerji. Çizimden ve ağdan bağımsız; insan, otomatik oyuncu ve bot aynı sınıfı kullanır.
export const DUO = 1, PASS = 2, SLIDE = 4, HOLD = 8;
export const PENDING = 0, HIT = 1, MISS = 2, HOLDING = 3, BROKEN = 4, SKIP = 5;
export const Q = { miss: 0, good: 1, great: 2, perfect: 3 };
export const WINDOWS = [[.058, .100, .150], [.050, .088, .130], [.044, .078, .115]];
const PTS = [0, .5, .8, 1], EN = [0, .5, 1.5, 2.4], REL = .30; // REL: tutarken parmak kısa süre kopabilir

/** Ham harita (ms, tamsayı) → tipli diziler. list: [{raw, at, from, to}] parçalar (maratonda birden çok) */
export function buildNotes(parts) {
  const all = []; for (const p of parts) for (const n of p.raw) if (n[0] >= p.from && n[0] < p.to) all.push([n, p]);
  const N = all.length, o = { n: N, t: new Float64Array(N), c: new Uint8Array(N), f: new Uint8Array(N), d: new Float32Array(N), path: new Array(N).fill(null), seg: new Uint8Array(N), lv: new Uint8Array(N) };
  all.forEach(([n, p], i) => {
    o.t[i] = p.at + (n[0] - p.from) / 1000; o.c[i] = n[1]; o.f[i] = n[2]; o.seg[i] = p.k || 0; o.lv[i] = p.diff;
    if (n[2] & (SLIDE | HOLD)) o.d[i] = Math.min(n[3], p.to - n[0]) / 1000;
    if (n[2] & SLIDE) { const a = [0, n[1]]; for (let k = 4; k < n.length; k += 2) a.push(n[k] / 1000, n[k + 1]); o.path[i] = Float32Array.from(a); }
  });
  // altın notaların sırası: aynı anda basılan akorlar tek altın sayılır
  o.duo = []; o.duoOf = new Int16Array(N).fill(-1); let last = -9;
  for (let i = 0; i < N; i++) if (o.f[i] & DUO) { if (o.t[i] - last > .02) { o.duo.push(i); last = o.t[i]; } o.duoOf[i] = o.duo.length - 1; }
  o.end = N ? o.t[N - 1] + o.d[N - 1] : 0; o.maxPts = 0; for (let i = 0; i < N; i++) o.maxPts += o.d[i] ? 1.5 : 1;
  return o;
}
/** Kaydırma notasının t anındaki sütunu (kesirli) */
export function pathCol(notes, i, t) {
  const p = notes.path[i]; if (!p) return notes.c[i]; const x = t - notes.t[i]; if (x <= 0) return p[1];
  for (let k = 2; k < p.length; k += 2) if (x <= p[k]) { const a = p[k - 2], u = (x - a) / (p[k] - a); return p[k - 1] + (p[k + 1] - p[k - 1]) * u; } return p[p.length - 1];
}

export class Player {
  /** ev: {hit(i,q,off,boost), miss(i), end(i,ok), low(bool)} */
  constructor(notes, ev) {
    this.N = notes; this.ev = ev; const n = notes.n; this.st = new Uint8Array(n); this.q = new Uint8Array(n); this.off = new Float32Array(n); this.fin = new Int32Array(n).fill(-1); this.rel = new Float32Array(n);
    this.cur = 0; this.sc = 0; this.pts = 0; this.combo = 0; this.max = 0; this.en = 100; this.low = false; this.cnt = [0, 0, 0, 0]; this.dn = {}; this.grace = -9; this.missCost = 8; this.auto = false; this.mul = 1; this.tight = 1;
    this.fcol = new Float32Array(24).fill(-9); // parmak → sütun
    this.boost = null; // (i) => partner pası tam vurdu mu
  }
  win(i, k) { return WINDOWS[this.N.lv[i]][k] * this.tight; }
  /** Parmak bastı: x kesirli sütun (0..cols), t şarkı zamanı. Vurulan notayı ya da -1 döner */
  press(x, t, finger = 0) {
    const N = this.N, col = Math.floor(x); this.fcol[finger] = x; let best = -1, bd = 9;
    for (let i = this.cur; i < N.n && N.t[i] - t < .2; i++) {
      const s = this.st[i];
      if (s === HOLDING && this.fin[i] < 0 && Math.abs(pathCol(N, i, t) + .5 - x) < .95) { this.fin[i] = finger; return i; } // tutuşu yeniden yakala
      if (s !== PENDING) continue; const e = Math.abs(t - N.t[i]); if (e > this.win(i, 2)) continue;
      const dc = N.c[i] === col ? 0 : Math.abs(N.c[i] + .5 - x) < .78 ? .06 : 9; // sınıra yakın dokunuşu affet
      if (e + dc < bd - 1e-6) { bd = e + dc; best = i; }
    }
    if (best < 0) return -1; const off = t - N.t[best], e = Math.abs(off); this._hit(best, e <= this.win(best, 0) ? 3 : e <= this.win(best, 1) ? 2 : 1, off, finger); return best;
  }
  move(x, finger) { this.fcol[finger] = x; }
  release(t, finger) { this.fcol[finger] = -9; for (let i = this.cur; i < this.N.n && this.N.t[i] - t < .3; i++) if (this.st[i] === HOLDING && this.fin[i] === finger) { this.fin[i] = -1; this.rel[i] = t; } }
  _hit(i, q, off, finger) {
    const N = this.N, b = (N.f[i] & PASS) && this.boost?.(i) ? 1 : 0; this.q[i] = q; this.off[i] = off; this.cnt[q]++; this.combo++; if (this.combo > this.max) this.max = this.combo;
    this.pts += PTS[q]; this.sc += Math.round((100 * PTS[q] * (1 + Math.min(1, this.combo / 100)) * (b ? 1.5 : 1) * this.mul) / 10) * 10 * (this.low ? .5 : 1);
    this.gain(EN[q] * (this.low ? .5 : 1) + b * 2); if (N.duoOf[i] >= 0 && N.duo[N.duoOf[i]] === i) this.dn[N.duoOf[i]] = Math.round(off * 1000);
    if (N.d[i]) { this.st[i] = HOLDING; this.fin[i] = finger; this.rel[i] = 0; } else this.st[i] = HIT; this.ev.hit?.(i, q, off, b);
  }
  gain(v) { this.en = Math.max(0, Math.min(100, this.en + v)); if (!this.low && this.en <= 0) { this.low = true; this.ev.low?.(true); } else if (this.low && this.en >= 35) { this.low = false; this.ev.low?.(false); } }
  /** Partnerin iyi vuruşu beni iyileştirir */
  heal(q) { if (q >= 2) this.gain(this.low ? (q === 3 ? 3.2 : 2) : (q === 3 ? .7 : .3)); }
  update(t) {
    const N = this.N;
    for (let i = this.cur; i < N.n && N.t[i] < t + .05; i++) {
      const s = this.st[i];
      if (s === PENDING) { if (t > N.t[i] + this.win(i, 2) + .012) { if (N.t[i] < this.grace) { this.st[i] = SKIP; this.pts += .8; } else { this.st[i] = MISS; this.cnt[0]++; this.combo = 0; this.gain(-this.missCost); this.ev.miss?.(i); } } }
      else if (s === HOLDING) {
        const end = N.t[i] + N.d[i]; let ok = this.auto || this.fin[i] >= 0 && (!N.path[i] ? true : Math.abs(this.fcol[this.fin[i]] - .5 - pathCol(N, i, t)) < 1.05);
        if (ok) this.rel[i] = 0; else if (!this.rel[i]) this.rel[i] = t;
        if (t >= end - .16 && (ok || t - this.rel[i] < REL)) { if (t >= end - .02 || !ok) { this.st[i] = HIT; this.pts += .5; this.sc += 100 * this.mul; this.gain(1.5); this.ev.end?.(i, true); } }
        else if (!ok && t - this.rel[i] > REL) { this.st[i] = BROKEN; this.combo = 0; this.gain(-this.missCost * .4); this.ev.end?.(i, false); }
      }
    }
    while (this.cur < N.n && this.st[this.cur] !== PENDING && this.st[this.cur] !== HOLDING) this.cur++;
  }
  get held() { for (let i = this.cur; i < this.N.n && i < this.cur + 6; i++) if (this.st[i] === HOLDING) return i; return -1; }
  // --- kalıcı durum (yeniden açılınca devam) ---
  pack() { let r = ''; for (let i = this.cur; i < Math.min(this.N.n, this.cur + 10); i++) r += this.st[i]; const dn = {}, k = Object.keys(this.dn); for (const x of k.slice(-10)) dn[x] = this.dn[x]; return { cu: this.cur, r, sc: this.sc, pt: +this.pts.toFixed(2), cb: this.combo, mx: this.max, en: Math.round(this.en), lo: this.low ? 1 : 0, n: this.cnt.slice(), dn }; }
  /** t: devam zamanı. Son kayıttan sonraki, kaydı olmayan notalar cezasız atlanır. */
  unpack(s, t) {
    if (!s) { return; } this.cur = Math.min(s.cu, this.N.n); for (let i = 0; i < this.cur; i++) this.st[i] = SKIP; for (let k = 0; k < s.r.length; k++) { const v = +s.r[k]; this.st[this.cur + k] = v === HOLDING ? HIT : v; }
    this.sc = s.sc; this.pts = s.pt; this.combo = s.cb; this.max = s.mx; this.en = s.en; this.low = !!s.lo; this.cnt = s.n.slice(); this.dn = { ...s.dn };
    for (let i = this.cur; i < this.N.n && this.N.t[i] < t + .1; i++) if (this.st[i] === PENDING) { this.st[i] = SKIP; this.pts += .8; } this.update(t); }
}

/** İki dokunuş arasındaki fark (ms) → senkron yüzdesi */
export const syncOf = (a, b) => Math.round(100 * (1 - Math.max(0, Math.min(1, (Math.abs(a - b) - 15) / 235))));
export const duoBonus = s => s >= 85 ? 1500 : s >= 50 ? 800 : 300;

/** Otomatik oyuncu: skill {sd: sn, miss: 0..1, drop: 0..1}. Zamanı kareye değil notaya göre verir; düşük fps'de de doğru çalar. */
export class AutoPlayer {
  constructor(p, rnd, skill) { this.p = p; this.r = rnd; this.k = skill; this.plan = new Float32Array(p.N.n).fill(NaN); this.i = p.cur; p.auto = true; }
  gauss() { return Math.sqrt(-2 * Math.log(1 - this.r() * .9999)) * Math.cos(6.2832 * this.r()); }
  tick(t) {
    const p = this.p, N = p.N; if (this.i < p.cur) this.i = p.cur;
    for (let i = this.i; i < N.n && N.t[i] < t + .16; i++) {
      if (p.st[i] !== PENDING) continue;
      if (Number.isNaN(this.plan[i])) { const same = i && Math.abs(N.t[i] - N.t[i - 1]) < .01; this.plan[i] = same ? this.plan[i - 1] : this.r() < this.k.miss * (N.f[i] & DUO ? .3 : 1) ? 9 : Math.max(-.1, Math.min(.1, this.gauss() * this.k.sd)); }
      if (this.plan[i] < 9 && t >= N.t[i] + this.plan[i]) { const e = Math.abs(this.plan[i]); p._hit(i, e <= p.win(i, 0) ? 3 : e <= p.win(i, 1) ? 2 : 1, this.plan[i], 0); }
    }
  }
}
