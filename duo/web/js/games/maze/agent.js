// Otomatik oyuncu. pair: iki telefon da aynı ortak planı izler. bot: önce insana yardım eder, sonra kendi harflerine gider, gerektiğinde ipucu bırakır.
import { apply, clone } from './model.js';
import { P } from './dims.js';

export class Agent {
  constructor(core, planner, { bot = false, onIdea } = {}) { this.c = core; this.pl = planner; this.bot = bot; this.on = true; this.key = ''; this.busy = false; this.wait = 0; this.think = 0; this.next = null; this.stuck = 0; this.idle = 0; this.onIdea = onIdea; this.last = ''; }
  sig() { const S = this.c.S; return [S.A, S.B, S.n.A, S.n.B, S.lv, S.sl].join('|'); }
  /** Partnerin (px,pz) konumu hayalet için gerekir */
  update(dt, px, pz) {
    const c = this.c; if (!this.on || c.end) return; const you = c.S[c.you]; if (this.py !== you) { this.py = you; this.idle = 0; } else this.idle += dt;
    if (c.M.L.gh && c.cd <= 0) for (let i = 0; i < c.M.L.gh.length; i++) { const g = c.ghost(i), [ax, az] = c.xz(g.a); if (!g.frozen && Math.hypot(ax - px, az - pz) < P * 1.7) { c.shine(px, pz); break; } }
    if (c.moving || c.q.length || c.stun > 0) return; if ((this.think -= dt) > 0) return; const k = this.sig(); if (k !== this.key) { this.key = k; this.next = undefined; this.stuck = 0; } this.stuck += dt;
    if (this.next === undefined && !this.busy) { this.busy = true; this.decide(k).then(m => { this.busy = false; if (this.sig() === k) this.next = m; }, () => this.busy = false); return; }
    if (!this.next) { if (this.stuck > (this.bot ? 9 : 5)) { this.stuck = 0; this.next = undefined; this.shake = !this.shake; } return; }
    const m = this.next; if (m.pull !== undefined) { c.pull(); this.next = undefined; this.key = ''; this.think = this.bot ? .7 : .15; return; }
    const n = c.M.step(c.me, c.S[c.me], m.d, c.S); if (n < 0) return; // köprü/ kapı henüz kapalı: bekle
    if (c.M.L.gh && c.immune <= 0) { const [x, z] = c.xz(n); for (let i = 0; i < c.M.L.gh.length; i++) { const g = c.ghost(i), [ax, az] = c.xz(g.a), [bx, bz] = c.xz(g.b); if (!g.frozen && Math.min(Math.hypot(ax - x, az - z), Math.hypot(bx - x, bz - z)) < P * .9 && (this.wait += dt) < 9) return; } this.wait = 0; }
    c.go([m.d]); this.next = undefined; this.key = ''; this.think = this.bot ? .06 + (Math.random() < .12 ? .5 : 0) : 0;
  }
  /** Benim ilk hamlem öne alınabilir mi? (partnerin ondan önceki hamleleriyle yer değiştirince sonuç aynı mı) */
  early(plan, S) { const me = this.c.me, i = plan.findIndex(m => m.r === me); if (i < 0) return null; if (!i) return plan[0]; const M = this.c.M, a = clone(S), b = clone(S); a.linger = b.linger = a.bridge = b.bridge = null; for (let k = 0; k <= i; k++) if (!apply(M, a, plan[k])) return null; if (!apply(M, b, plan[i])) return null; for (let k = 0; k < i; k++) if (!apply(M, b, plan[k])) return null; return M.enc(a) === M.enc(b) ? plan[i] : null; }
  async decide() {
    const { c, pl } = this, S = clone(c.S), you = c.you, me = c.me; S.linger = S.bridge = null; if (S.n[me] >= (me === 'A' ? c.M.KA : c.M.KB) && c.complete) { const p = await pl.ask(S); return p && this.early(p, S); }
    if (!this.bot) { const p = await pl.ask(S, this.shake ? { want: me } : {}); return p && this.early(p, S); }
    // insanın sıradaki harfi için bana ihtiyaç var mı?
    const KY = you === 'A' ? c.M.KA : c.M.KB, KM = me === 'A' ? c.M.KA : c.M.KB; let ph = null; if (S.n[you] < KY) { ph = await pl.ask(S, { want: you }); const mine = ph?.findIndex(m => m.r === me); if (mine >= 0) { const e = this.early(ph, S); this.idea(ph, S); if (e) return e; if (this.idle < 14) return null; } }
    if (S.n[me] < KM) { const own = await pl.ask(S, { want: me, frozen: you }); if (own?.length) { if (ph && this.idle < 22) { const T = clone(S); T.linger = T.bridge = null; if (apply(c.M, T, own[0]) && !ph.filter(m => m.r === you).every(m => apply(c.M, T, m))) { this.idea(ph, S); return null; } } return own[0]; } const p = await pl.ask(S, { want: me }); if (p) { this.idea(p, S); return this.early(p, S); } } return null;
  }
  /** Partnerden beklenen iş: ilk hamle dizisinin vardığı düzenek */
  idea(plan, S) { const you = this.c.you, M = this.c.M; let to = -1, pull = false; for (const m of plan) { if (m.r !== you) { if (to >= 0 && M.pla[to] >= 0) break; continue; } if (m.pull !== undefined) { pull = true; break; } to = m.to; } if (to < 0 && !pull) return; if (pull && to < 0) to = S[you]; const k = to + ':' + S.n.A + ':' + S.n.B; if (k !== this.last && this.idle > 7) { this.last = k; this.onIdea?.(to, pull); } }
}
