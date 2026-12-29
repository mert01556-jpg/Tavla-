// İyi bir oyuncu gibi davranan otomatik oyuncu: test ve tek kişilik modda partner. Yalnız kendi rolünün gördüklerini kullanır.
import { clamp } from '../../core/util.js';
import { drift, wind, zoneAt, lanes } from './script.js';
import { NEAR } from './sim.js';
export class AutoPlayer {
  /** skill 1 = keskin, .6 = insansı */
  constructor(L, role, { skill = 1, rnd = Math.random } = {}) { this.L = L; this.role = role; this.k = skill; this.rnd = rnd; this.p = .5; this.a = .5; this.think = 0; this.t0 = null; this.jit = 0; this.jt = 0; }
  sees(o) { return !o.see || o.see === this.role; }
  /** S: ortak durum, P: partnerin son {p,a}, hint: partnerin yönlendirmesi {d:-1|0|1} */
  update(dt, t, S, P, hint, me) {
    const L = this.L, R = this.role; if (me) { this.p = me.p; this.a = me.a; } let y = null, a = .5, sp = 1.35; const pp = P?.p ?? .5, stop = L.stops[S.si], near = stop && S.d > stop.x - NEAR - L.V * 1.1;
    if (S.sp > 0) y = R === 'A' ? .5 : pp;
    else if (near) {
      if (stop.k === 'gate') { const tgt = R === 'A' ? stop.a : stop.b; if (!stop.cross) y = tgt; else if (S.at && hint) { y = this.p + hint.d * .2; sp = .3 * Math.max(.4, Math.min(1, hint.m ?? 1)); } else y = S.at ? this.p : .5; }
      else if (stop.k === 'reso' || stop.k === 'heart') y = stop.y + drift(stop, t + .1);
      else if (stop.k === 'pow') { a = stop.loud ? .92 : .1; y = R === 'A' ? .5 : pp; }
      else if (stop.k === 'echo') { const st = S.at ? S.st : { f: 0, i: 0 }, mine = stop.lead ? (st.f === 0) === (stop.lead === R) : st.f === 1; y = mine ? lanes[stop.seq[Math.min(st.i, stop.seq.length - 1)]] : this.p; }
    } else {
      const d = S.d + L.V * .16; let prev = null, next = null; for (const o of L.notes) { if (!this.sees(o)) continue; if (o.x < d) prev = o; else { next = o; break; } } let blind = false; if (next) for (const o of L.notes) if (!this.sees(o) && o.x > S.d - .5 && o.x < next.x) { blind = true; break; }
      if (blind) y = pp; else if (next) { const yn = next.y + drift(next, t + Math.max(0, (next.x - S.d) / L.V)), yp = prev && next.x - prev.x < 26 ? prev.y : S.by, u = prev ? clamp((d - prev.x) / Math.max(.1, next.x - prev.x)) : 1, e = clamp(u * 1.55); y = yp + (yn - yp) * (e * e * (3 - 2 * e)); } else y = stop ? S.by : pp;
      const ds = S.d + 1; if (zoneAt(L, 'shy', ds)) a = .16; else if (zoneAt(L, 'wind', ds)) a = .72; else if (zoneAt(L, 'dark', ds)) a = .64;
      if (blind) sp = 1.8;
    }
    this.jt -= dt; if (this.jt <= 0) { this.jt = .4 + this.rnd() * .5; this.jit = (this.rnd() - .5) * .07 * (1.3 - this.k); }
    const w = wind(L, S.d, t, R, this.a), goal = clamp(y + (this.jt >= 0 ? this.jit : 0) - (near && stop?.k === 'gate' && stop.cross ? 0 : w), 0, 1), mx = sp * dt; this.p = clamp(this.p + clamp((goal - this.p) * Math.min(1, dt * 11), -mx, mx)); this.a = clamp(this.a + clamp(a - this.a, -1.4 * dt, 1.4 * dt)); return { p: this.p, a: this.a };
  }
  /** Çapraz kapıda: partnerin çizgisini gören taraf yön söyler */
  hintFor(S, P, t) { const s = this.L.stops[S.si]; if (!S.at || !s?.cross || !P) return null; const y = this.role === 'A' ? s.b : s.a, e = y - P.p; return { d: Math.abs(e) < .035 ? 0 : Math.sign(e), m: clamp(Math.abs(e) * 5, .15, 1) }; }
}
