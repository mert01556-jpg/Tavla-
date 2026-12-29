// Otomatik oyuncu: bölümün önerilen yolunu izler, birkaç hamle ilerisini dener, çarpmayanı seçer. Bot ve sınav bunu kullanır; yalnız kendi kuşunun bildiklerini bilir.
import { bird, copy, step, hit, pos, surgeX, H, R, SOLID } from './world.js';
const hyp = Math.hypot;
export class Auto {
  /** skill: 0..1 (tepki gecikmesi ve şaşma payı) */
  constructor(core, skill = 1, rnd = Math.random) { this.c = core; this.s = skill; this.rnd = rnd; this.t = 0; this.b = bird(core.role); this.o = bird(core.pr); this.W = { ...core.W, wind: core.W.wind }; this.q = []; this.off = 0; this.offT = 0; this.di = 0; this.goal = null; }
  target(x, lt) {
    const c = this.c, L = c.L, me = c.me, o = c.peer; if (!c.vs && o.limp && !me.limp) return o.y + o.vy * .12 + (o.y < 90 ? 20 : -8); let y = L.path(x, c.role === 'A' ? 'a' : 'b');
    if (c.vs && this.goal) { const e = this.goal, dx = e.x - (c.cam + me.x); if (dx < -10 || c.got.has(e.id)) this.goal = null; else if (dx < 230) y = y + (e.y - y) * .85; }
    void lt; return y + this.off;
  }
  pick() { const c = this.c, x = c.cam + c.me.x; let best = null, bs = 1e9; for (const e of c.near) { if ((e.k !== 'orb' && e.k !== 'pw') || c.got.has(e.id)) continue; const dx = e.x - x; if (dx < 40 || dx > 330) continue; const s = dx * .6 + Math.abs(e.y - c.me.y) * .9 - (e.big ? 160 : 0) - (e.k === 'pw' ? 120 : 0); if (s < bs) { bs = s; best = e; } } this.goal = best; }
  /** İleri dene: ilk `f` saniye zorla (hold), sonra yolu izle → bedel */
  roll(f, hold) {
    const c = this.c, L = c.L, b = copy(this.b, c.me), o = copy(this.o, c.peer), W = this.W, h = .045, N = 20; let cost = 0; W.near = c.near; W.slip = c.slip; W.ice = c.W.ice; W.k = c.W.k; W.rest = c.W.rest;
    for (let i = 0; i < N; i++) { const lt = c.lt + h * i, cam = L.tr.X(lt), v = L.tr.V(lt); W.lt = lt; W.cam = cam; const x = cam + b.x; if (h * i < f) b.hold = hold; else b.hold = b.y + b.vy * .2 > this.target(x + v * .2, lt); step(b, o, h, W); if (b.vy > -40 && b.y > H - 90) for (const e of c.near) if (e.k === 'pad' && Math.abs(e.x - x) < 60) { b.vy = -690; break; } o.vy *= .94; o.y += o.vy * h; o.x += o.vx * h; const lx = L.tr.X(lt + h) + b.x; if (!b.limp) for (const e of c.near) { if (!SOLID.has(e.k) || Math.abs(e.x - lx) > 260 && e.k !== 'lane' && e.k !== 'bat') continue; if (hit(e, lx, b.y, R + 7, lt + h, c.st, c.role)) { cost += 1000 * (1.3 - i / N); if (cost > 2600) return cost; break; } } cost += Math.abs(b.y - this.target(lx, lt)) * .05; }
    return cost;
  }
  tick() {
    const c = this.c, t = c.time, me = c.me; if (!c.run || c.over) return; const lag = this.s >= 1 ? .03 : .06 + .13 * (1 - this.s);
    while (this.q.length && this.q[0][0] <= t) { const q = this.q.shift(); if (q[1] === 'd') c.dash(); else c.press(q[1]); } if (t < this.t) return; this.t = t + (this.s >= 1 ? .04 : .07);
    if (t > this.offT) { this.offT = t + .5 + this.rnd(); this.off = (this.rnd() - .5) * 2 * (1 - this.s) * 60; } const put = v => this.q.push([t + lag, v]);
    if (c.lt - c.lt0 < .25) return; if (me.limp) { if (!c.vs && this.rnd() < .25) { put(true); put(false); } return; }
    if (c.vs && (!this.goal || this.rnd() < .06)) this.pick(); const cam = c.cam, x = cam + me.x, D = c.L.dash; while (this.di < D.length && D[this.di].x < x - 60) this.di++; if (this.di && D[this.di - 1]?.x > x + 400) this.di = 0; let dash = false; const d = D[this.di], rdy = c.lt > me.cd;
    if (rdy) { if (d && x + 14 >= d.x && d.w.includes(c.role) && !(d.sling && c.st.brk.size && 0)) dash = true; for (const e of c.near) { if (e.k === 'wall' && !c.st.brk.has(e.id)) { const q = e.x - x; if (q > 0 && q < (e.big ? 120 : 100)) dash = true; } else if (e.k === 'surge') { const p = pos(e, c.lt + .3); if (p.on && surgeX(e, c.lt + .3) > me.x - 62) dash = true; } } if (!c.vs && c.peer.limp && hyp(c.peer.x - me.x, c.peer.y - me.y) > 80 && this.rnd() < .4) dash = true; if (c.hot && c.lt % 3 < .3) dash = true; if (c.vs && c.W.k && !c.peer.limp && hyp(c.peer.x - me.x - 60, c.peer.y - me.y) < 50 && this.rnd() < .10 + .16 * this.s) dash = true; if (me.x < -120 && !c.W.ice) dash = true; }
    if (dash && d && x + 14 >= d.x) this.di++; if (dash) { put('d'); } if (c.W.ice === c.role) return;
    let bh = null, bc = this.roll(0, true); if (bc > 500) for (const [f, h] of [[.1, true], [.1, false], [.22, true], [.22, false], [.4, true], [.4, false], [.62, true], [.62, false]]) { const q = this.roll(f, h); if (q < bc) { bc = q; bh = h; } }
    if (bh === null) { const v = c.L.tr.V(c.lt); bh = me.y + me.vy * .2 > this.target(x + v * .2, c.lt); } if (bh !== this.h) { this.h = bh; put(bh); } else if (bh !== me.hold && !this.q.length) put(bh);
  }
  reset() { this.di = 0; this.q.length = 0; this.h = undefined; }
}
