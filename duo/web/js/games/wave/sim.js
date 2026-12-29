// Kurucunun yürüttüğü oyun kuralları. Saf hesap: DOM/ağ yok, Node'da da çalışır (docs/oyunlar/wave.md).
import { clamp, damp } from '../../core/util.js';
import { drift, wind, lanes, reach } from './script.js';

export const NEAR = 4.8;      // duraklara bu kadar metre kala dururuz
export const SPARK = 8;       // “Son kıvılcım” süresi (sn)
export const G_TOL = .068, R_TOL = .085;
const blankSt = () => ({ h: 0, i: 0, f: 0, m: 0, w: 0, u: 0 });
export function freshState(L) { return { d: 0, L: 100, by: .5, v: 0, g: 0, gt: 0, ft: 0, n: '0'.repeat(L.notes.length), r: '0'.repeat(L.rocks.length), si: 0, st: blankSt(), at: 0, rv: 0, sp: 0, sk: 0, gr: 0, hits: 0, ch: 0, mc: 0, sc: 0, end: 0, t: 0 }; }
const put = (s, i, c) => s.slice(0, i) + c + s.slice(i + 1);

export class Sim {
  constructor(L, S) { this.L = L; this.S = S || freshState(L); this.ev = []; this.off = 0; this.lastLane = -1; this.laneT = 0; }
  emit(k, o) { this.ev.push({ k, ...o }); }
  heal(x) { this.S.L = clamp(this.S.L + x * this.L.heal, 0, 100); }
  hurt(x) { this.S.L = clamp(this.S.L - x * this.L.drain, 0, 100); }
  /** a,b: {p,a} ham perde ve güç; t: ortak oyun saati */
  step(dt, t, a, b) {
    const S = this.S, L = this.L; if (S.end || dt <= 0) return; S.t = t;
    const ea = clamp(a.p + wind(L, S.d, t, 'A', a.a)), eb = clamp(b.p + wind(L, S.d, t, 'B', b.a)), diff = Math.abs(ea - eb), mean = (ea + eb) / 2, amp = (a.a + b.a) / 2; this.amp = amp;
    const was = S.g; S.g = diff < L.tol * (was ? 1.12 : 1) ? 1 : 0; if (S.g && !was) this.emit('sync'); this.off = S.g || S.gr > 0 ? 0 : this.off + dt; if (S.gr > 0) S.gr -= dt;
    S.by = damp(S.by, mean, 9, dt);
    if (S.sp > 0) return this.spark(dt);
    const stop = L.stops[S.si], lim = stop ? stop.x - NEAR : L.goal;
    if (stop && S.d >= lim - .02) { if (!S.at) { S.at = 1; S.st = blankSt(); this.emit('stop', { i: S.si }); } S.v = 0; S.st.w += dt; this.atStop(stop, dt, t, a, b, ea, eb, diff, mean); }
    else this.fly(dt, t, lim, diff, amp, stop);
    if (S.L <= 0 && !S.end) { if (S.rv < L.lives) { S.rv++; S.sp = SPARK; S.sk = 0; S.v = 0; this.emit('spark'); } else this.over(false); }
  }
  fly(dt, t, lim, diff, amp, stop) {
    const S = this.S, L = this.L; if (L.n === 1 && !S.gt && !S.g) { S.v = 0; this.off = 0; return; } // ilk buluşma: kuş iki sesi bekler, ışık harcanmaz
    if (stop?.k === 'gate' && stop.iv && lim - S.d < L.V * 1.3) S.gr = Math.max(S.gr, .2); const want = L.V * (S.g || S.gr > 0 ? 1 : .48), brake = stop ? Math.max(.7, (lim - S.d) * 2.4) : 99;
    S.v = Math.min(damp(S.v, want, S.g ? 4 : 2.2, dt), brake); const d0 = S.d; S.d = Math.min(lim, d0 + S.v * dt); if (S.g || S.gr <= 0) { S.ft += dt; if (S.g) S.gt += dt; }
    if (S.g) this.heal(dt * .9); else if (this.off > .7) this.hurt(dt * (1.8 + Math.min(.5, diff) * 7)); if (amp > .62) this.hurt(dt * (amp - .62) * 2.4);
    for (let i = this.ni ?? 0; i < L.notes.length; i++) { const n = L.notes[i]; if (n.x > S.d) break; if (n.x < d0 - .001 && S.n[i] !== '0') { this.ni = i; continue; } if (S.n[i] !== '0') continue;
      const y = n.y + drift(n, t), ok = Math.abs(S.by - y) < reach(L, n.shy ? .5 : amp) && (!n.shy || amp < .42); S.n = put(S.n, i, ok ? '1' : '2');
      if (ok) { S.ch++; S.mc = Math.max(S.mc, S.ch); S.sc += 40 + Math.min(10, S.ch) * 4; this.heal(1.6); this.emit('note', { i, c: S.ch }); } else { S.ch = 0; this.emit('miss', { i, s: n.shy && amp >= .42 ? 1 : 0 }); } }
    for (let i = this.ri ?? 0; i < L.rocks.length; i++) { const r = L.rocks[i]; if (r.x > S.d) break; if (S.r[i] !== '0') { this.ri = i; continue; }
      const o = drift(r, t), hit = S.by < r.lo + o - .015 || S.by > r.hi + o + .015; S.r = put(S.r, i, hit ? '2' : '1'); if (hit) { S.hits++; S.ch = 0; this.hurt(13); S.v *= .35; this.emit('hit', { i }); } else { S.sc += 15; this.emit('pass', { i }); } }
    if (!stop && S.d >= L.goal - .01) this.over(true);
  }
  atStop(s, dt, t, a, b, ea, eb, diff, mean) {
    const S = this.S, st = S.st, L = this.L, hold = (ok, T, o = .5) => { st.h = clamp(st.h + (ok ? dt / T : -dt * o)); return st.h >= 1; };
    if (st.w > (s.k === 'echo' ? 14 : 8)) this.hurt(dt * (.85 + Math.max(0, st.w - 25) * .05));
    if (s.k === 'gate') { const A = Math.abs(ea - s.a) < G_TOL, B = Math.abs(eb - s.b) < G_TOL; st.u = (A ? 1 : 0) | (B ? 2 : 0); if (hold(A && B, L.holdT)) this.pass(s, 7, 120); }
    else if (s.k === 'reso' || s.k === 'heart') { const y = s.y + drift(s, t), A = Math.abs(ea - y) < R_TOL, B = Math.abs(eb - y) < R_TOL; st.u = (A ? 1 : 0) | (B ? 2 : 0); if (hold(A && B, 2, .22)) this.pass(s, s.k === 'heart' ? 14 : 8, s.k === 'heart' ? 250 : 150); }
    else if (s.k === 'pow') { const ok = x => s.loud ? x.a > .7 : x.a < .3, A = ok(a), B = ok(b); st.u = (A ? 1 : 0) | (B ? 2 : 0); if (hold(A && B && diff < L.tol * 1.35, 1.1)) this.pass(s, 7, 120); }
    else if (s.k === 'echo') this.echo(s, dt, ea, eb);
  }
  /** st.f: 0 önce söyleyen, 1 tekrar eden · st.i sıradaki nota · st.m yanlış sayısı */
  echo(s, dt, ea, eb) {
    const st = this.S.st, near = p => { for (let i = 0; i < 5; i++) if (Math.abs(p - lanes[i]) < .082) return i; return -1; };
    if (!s.lead && st.f === 0) { const T = .85, i0 = st.i; st.u += dt; st.i = Math.min(s.seq.length, Math.floor(Math.max(0, st.u - .8) / T)); if (st.i !== i0 || (st.u - dt < .8 && st.u >= .8)) { if (st.i < s.seq.length) this.emit('sing', { l: s.seq[st.i], i: st.i }); } if (st.i >= s.seq.length && st.u > .8 + T * s.seq.length) { st.f = 1; st.i = st.r || 0; st.h = 0; st.u = 0; st.w = 0; this.emit('turn', {}); } return; }
    const who = s.lead ? (st.f === 0 ? s.lead : s.lead === 'A' ? 'B' : 'A') : 'AB', want = s.seq[st.i], lA = near(ea), lB = near(eb), lane = who === 'A' ? lA : who === 'B' ? lB : lA === lB ? lA : -1;
    if (lane === this.lastLane) this.laneT += dt; else { this.lastLane = lane; this.laneT = 0; this.bad = false; }
    st.q = lane === want ? clamp(this.laneT / .42) : 0; st.u += dt;
    if (lane === want && this.laneT > .42) { this.emit('sung', { l: lane, i: st.i, who }); st.i++; st.u = 0; this.laneT = -.05; if (st.i >= s.seq.length) { if (s.lead && st.f === 0) { st.f = 1; st.i = 0; st.w = 0; this.emit('turn', {}); } else this.pass(s, 8, 160); } }
    else if (lane >= 0 && lane !== want && this.laneT > .95 && !this.bad && st.f === 1 && st.i + st.m > -1) { this.bad = true; if (!(st.i > 0 && lane === s.seq[st.i - 1])) { st.m++; this.hurt(1.5); this.emit('wrong', { l: lane }); } }
    if (!s.lead && st.f === 1 && st.u > 9) { st.f = 0; st.r = 0; st.i = 0; st.u = 0; st.w = 0; this.emit('again', {}); }
  }
  pass(s, h, sc) { const S = this.S; this.heal(h); S.sc += sc; S.si++; S.at = 0; S.gr = 1.6; S.st = blankSt(); this.lastLane = -1; this.emit('open', { i: s.i, kind: s.k }); }
  spark(dt) { const S = this.S; S.v = 0; S.sp = Math.max(0, S.sp - dt); S.sk = clamp(S.sk + (S.g ? dt / 1.3 : -dt * .4)); if (S.sk >= 1) { S.sp = 0; S.L = 45; this.emit('revive'); } else if (S.sp <= 0) this.over(false); }
  over(win) { const S = this.S; S.end = win ? 1 : 2; S.v = 0; if (win) S.sc += Math.round(S.L * 3 + this.sync() * 10 + this.L.goal); else S.sc += Math.round(S.d); this.emit(win ? 'win' : 'lose'); }
  sync() { return this.S.ft > 1 ? Math.round(this.S.gt / this.S.ft * 100) : 100; }
}
export const syncPct = S => S.ft > 1 ? Math.round(S.gt / S.ft * 100) : 100;
export const noteCount = S => { let c = 0; for (const x of S.n) if (x === '1') c++; return c; };
export function result(L, S) {
  const n = noteCount(S), N = L.notes.length, sy = syncPct(S), win = S.end === 1;
  return { win, stars: win ? 1 + (n >= L.want ? 1 : 0) + (sy >= L.sync ? 1 : 0) : 0, score: S.sc, sync: sy, notes: n, total: N };
}
/** Yankı bölümünde ipucu gösterilsin mi (yanlış yapıldı ya da uzun beklendi) */
export const echoHint = st => st.f === 1 && (st.m >= 2 || st.u > 5);
