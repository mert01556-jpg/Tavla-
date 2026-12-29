// İki oyuncunun ortak düeti: kendi eli + partnerin ağdan gelen eli, ikili dokunuş, coşku, kazanma/kaybetme kararı.
import { Player, PENDING, HIT, MISS, HOLDING, BROKEN, SKIP, DUO, PASS, syncOf, duoBonus } from './logic.js';
export const CHARGE = 5, FEVER_BEATS = 16;

/** Partnerin bizdeki görüntüsü */
class Remote {
  constructor(N) { this.N = N; const n = N.n; this.st = new Uint8Array(n); this.q = new Uint8Array(n); this.fin = null; this.cur = 0; this.sc = 0; this.pts = 0; this.combo = 0; this.max = 0; this.en = 100; this.low = false; this.cnt = [0, 0, 0, 0]; this.dn = {}; this.at = -9; }
  apply(i, q, off, t) {
    const N = this.N; if (i < 0 || i >= N.n) return; this.at = t; if (q === 4) { if (this.st[i] !== BROKEN) this.st[i] = HIT; return; } if (q === 5) { this.st[i] = BROKEN; this.combo = 0; return; }
    if (q === 0) { this.st[i] = MISS; this.combo = 0; return; } this.st[i] = N.d[i] && t < N.t[i] + N.d[i] ? HOLDING : HIT; this.q[i] = q; this.combo++; if (N.duoOf[i] >= 0 && N.duo[N.duoOf[i]] === i) this.dn[N.duoOf[i]] = off;
  }
  adopt(s) { if (!s) return; for (let i = this.cur; i < Math.min(s.cu, this.N.n); i++) if (this.st[i] === PENDING || this.st[i] === HOLDING) this.st[i] = SKIP; this.sc = s.sc; this.pts = s.pt; this.max = s.mx; this.en = s.en; this.low = !!s.lo; this.cnt = s.n; for (const k in s.dn) this.dn[k] ??= s.dn[k]; }
  update(t) { const N = this.N; while (this.cur < N.n && (N.t[this.cur] + N.d[this.cur] < t - .7)) { if (this.st[this.cur] === HOLDING) this.st[this.cur] = HIT; this.cur++; } }
}

export class Duet {
  /** N: {A,B} notalar · ui: geri çağrılar · o: {spb(t), missCost} */
  constructor(ctx, N, ui, o) {
    this.ctx = ctx; this.ui = ui; this.o = o; this.role = ctx.role; this.other = ctx.role === 'A' ? 'B' : 'A'; this.judge = ctx.solo ? !ctx.isBot : ctx.isHost; this.t = 0; this.joint = 0; this.jmax = 0; this.out = []; this.dirty = false; this.saveIn = .5; this.flushIn = 0; this.lowT = 0; this.over = false; this.brk = -9;
    this.me = new Player(N[this.role], { hit: (i, q, off, b) => { this._q(i, q, Math.round(off * 1000)); this._joint(1, N[this.role].t[i]); ui.hit?.(i, q, off, b); }, miss: i => { this._q(i, 0, 0); this._joint(0, N[this.role].t[i]); ui.miss?.(i); }, end: (i, ok) => { this._q(i, ok ? 4 : 5, 0); if (!ok) this._joint(0, N[this.role].t[i]); ui.end?.(i, ok); }, low: v => { this.dirty = true; this.saveIn = 0; ui.low?.(v); } });
    this.him = new Remote(N[this.other]); this.me.missCost = o.missCost; this.links = { A: passLinks(N.A, N.B), B: passLinks(N.B, N.A) }; this.me.boost = i => this.boosted(this.role, i);
    this.nDuo = Math.min(N.A.duo.length, N.B.duo.length); this.duoT = Array.from({ length: this.nDuo }, (_, k) => N.A.t[N.A.duo[k]]); this.seen = new Uint8Array(this.nDuo); this.D = { k: 0, n: 0, sum: 0, bo: 0, ch: 0 }; this.fv = null; this.sh = ctx.shared;
    this.maxPts = N.A.maxPts + N.B.maxPts; this.N = N;
    ctx.on('h', m => { if (!Array.isArray(m)) return; for (let k = 0; k + 2 < m.length; k += 3) this._remote(m[k], m[k + 1], m[k + 2]); });
    ctx.shared.on(this.other + '.s', s => this.him.adopt(s)); ctx.shared.on('D', (d, rem) => { if (!this.judge && d) this.D = d; }); ctx.shared.on('fv', f => { if (f && (!this.fv || f[0] > this.fv[0])) { this.fv = f; ui.fever?.(f); } });
  }
  /** Yeniden açılınca ortak sözlükten devam */
  restore(t) { const s = this.sh; this.t = t; this.me.unpack(s.get(this.role + '.s'), t); if (!s.get(this.role + '.s') && t > 1) { this.me.unpack({ cu: 0, r: '', sc: 0, pt: 0, cb: 0, mx: 0, en: 100, lo: 0, n: [0, 0, 0, 0], dn: {} }, t); } this.him.adopt(s.get(this.other + '.s')); this.him.update(t); const d = s.get('D'); if (d) this.D = { ...d }; this.fv = s.get('fv') || null; for (let k = 0; k < this.nDuo; k++) if (this.duoT[k] < t - .2) this.seen[k] = 1; const j = s.get('J'); if (j) { this.joint = j[0]; this.jmax = j[1]; } }
  boosted(r, i) { const j = this.links[r][i]; if (j < 0) return false; const p = r === this.role ? this.him : this.me; return p.q[j] >= 2; }
  _q(i, q, off) { this.out.push(i, q, off); this.dirty = true; if (this.out.length > 30) this._flush(); }
  _flush() { if (this.out.length) { this.ctx.send('h', this.out); this.out = []; } }
  /** Ortak seri notaların zamanına göre sayılır: haberler hangi sırayla gelirse gelsin iki telefonda aynı sayı çıkar. nt: notanın zamanı */
  _joint(v, nt) {
    if (v) { if (nt <= this.brk) return; this.joint++; if (this.joint > this.jmax) this.jmax = this.joint; if (this.joint % 25 === 0) this.ui.streak?.(this.joint); return; }
    if (nt <= this.brk) return; const was = this.joint; this.brk = nt; this.joint = this._since(this.me, this.N[this.role], nt) + this._since(this.him, this.N[this.other], nt); if (was >= 10 && this.joint < was) this.ui.broke?.(was);
  }
  _since(p, N, nt) { let c = 0; for (let i = Math.max(0, p.cur - 8); i < N.n && N.t[i] < this.t + .25; i++) if (N.t[i] > nt && (p.st[i] === HIT || p.st[i] === HOLDING)) c++; return c; }
  _remote(i, q, off) { const nt = this.N[this.other].t[i]; if (nt === undefined) return; this.him.apply(i, q, off, this.t); if (q === 0 || q === 5) this._joint(0, nt); else if (q < 4) { this._joint(1, nt); this.me.heal(q); this.dirty = true; } this.ui.remote?.(i, q); }
  save() { this._flush(); this.dirty = false; this.saveIn = .7; this.sh.set(this.role + '.s', this.me.pack()); if (this.judge) this.sh.set('J', [this.joint, this.jmax]); }
  get fever() { const f = this.fv; return !!f && this.t >= f[0] && this.t < f[1]; }
  get score() { return Math.round((this.me.sc + this.him.sc + this.D.bo) / 10) * 10; }
  get sync() { return this.D.n ? Math.round(this.D.sum / this.D.n) : -1; }
  get ratio() { return this.maxPts ? (this.me.pts + this.him.pts) / this.maxPts : 0; }
  update(t, dt) {
    this.t = t; const me = this.me; me.mul = this.fever ? 2 : 1; if (this.o.decay) { const d = this.o.decay(t); if (d) { me.gain(-d * dt); } } me.update(t); this.him.update(t); this._duo(t);
    this.flushIn -= dt; if (this.flushIn <= 0) { this.flushIn = .05; this._flush(); } this.saveIn -= dt; if (this.dirty && this.saveIn <= 0) this.save();
    if (this.judge && !this.over) { const both = me.low && this.him.low; this.lowT = both ? this.lowT + dt : 0; if (this.lowT > .7) { this.over = true; this.save(); this.ui.over?.(false); } else if (t >= this.o.end) { this.over = true; this.save(); this.ui.over?.(true); } }
  }
  _duo(t) {
    const m = this.me.dn, h = this.him.dn; let k = 0; while (k < this.nDuo && this.seen[k]) k++; this.duoCur = k;
    for (; k < this.nDuo && this.duoT[k] < t + .25; k++) if (!this.seen[k] && m[k] !== undefined && h[k] !== undefined) { this.seen[k] = 1; const s = syncOf(m[k], h[k]); this.ui.duo?.(k, s, duoBonus(s), Math.abs(m[k] - h[k])); } else if (!this.seen[k] && t > this.duoT[k] + 1.2) { this.seen[k] = 1; this.ui.duo?.(k, -1, 0, 0); }
    if (!this.judge) return; const D = this.D;
    while (D.k < this.nDuo && this.duoT[D.k] < t) { const a = m[D.k], b = h[D.k]; if (a === undefined || b === undefined) { const N = this.N, sm = this.me.st[N[this.role].duo[D.k]], sh = this.him.st[N[this.other].duo[D.k]]; if ((sm === PENDING || sh === PENDING) && t < this.duoT[D.k] + 8) break; /* partnerin haberi gelene dek bekle: bağlantı takılması altını yakmasın */ if (sm !== SKIP && sh !== SKIP) D.n++; D.k++; // yeniden açılışta atlanan altınlar ortalamayı bozmaz
        this.sh.set('D', { ...D }); continue; }
      const s = syncOf(a, b); D.n++; D.sum += s; D.bo += duoBonus(s) * (this.fever ? 2 : 1); if (s >= 60 && !this.fever) D.ch++; D.k++;
      if (D.ch >= CHARGE) { D.ch = 0; const st = t + .35; this.sh.set('fv', [st, st + FEVER_BEATS * this.o.spb(t)]); } this.sh.set('D', { ...D }); }
  }
}
/** Pas notası → partnerin ondan hemen önceki notası */
function passLinks(N, M) { const o = new Int16Array(N.n).fill(-1); let j = 0; for (let i = 0; i < N.n; i++) { while (j < M.n && M.t[j] < N.t[i] - .04) j++; if (N.f[i] & PASS) o[i] = j - 1; } return o; }
