// Otomatik oyuncu: tek kişilik modda partner, testlerde iki taraf. Yalnız kendi rolünün gördüğü ve ağdan gelen bilgiyi kullanır.
import { clamp } from '../../core/util.js';
import { trafficS, trafficX, VEH } from './gen.js';
import { dronePos } from './core.js';
import { laneX } from './track.js';
const XS = Array.from({ length: 13 }, (_, i) => -6 + i), Q = { s: 0, x: 0 };
/** core.auto = autopilot(core, {skill 0..1, lead: nitroyu kendisi başlatır mı}) */
export function autopilot(core, { skill = .9, lead = true } = {}) {
  let next = 0, goal = core.me.x, tapT = 0, callT = 0, lane = null, seen = 0; const cost = new Float64Array(XS.length), role = core.role, other = core.other;
  core.on('tap', who => { if (who === other && core.ready) tapT = (core.tap[other]?.at ?? core.t) + .12 + Math.random() * .22; });
  core.on('call', () => { const c = core.call; lane = c.x ?? clamp(core.xT + c.d * 3.3, -4.95, 4.95); seen = core.t; });
  return dt => {
    const m = core.me, t = core.t, p = core.pt; if (tapT && t >= tapT) { const q = tapT; tapT = 0; core.nitro(Math.max(q, t - 1.2)); } else if (lead && core.ready && !tapT && !core.tap[role] && (core._rt = (core._rt || 0) + dt) > 1.6) { core._rt = 0; tapT = t; }
    // partnerimin görmediği engeller: ona yol söyle
    const mi = core.sec('mirror', p.s + 40) || core.sec('mirror', p.s); if (mi && t > callT) { const q = mi.safe.find(z => z.s > p.s + 3); if (q && q.s - p.s < 100) { callT = t + .45; const x = q[other], d = x - p.x; core.sendCall(Math.abs(d) < 1.2 ? 0 : Math.sign(d), x); } }
    if (t < next) return void (Math.abs(goal - core.xT) > .02 && (core.xT += clamp(goal - core.xT, -16 * dt, 16 * dt))); next = t + .1 + (1 - skill) * .15;
    const v = Math.max(20, m.v), R = core.R; for (let i = 0; i < XS.length; i++) cost[i] = Math.abs(XS[i] - m.x) * .16 + Math.abs(XS[i] - goal) * .1 + (Math.abs(XS[i]) > 5.6 ? .5 : 0);
    const add = (x, w, c, soft = 0) => { for (let i = 0; i < XS.length; i++) { const d = Math.abs(XS[i] - x); if (d < w) cost[i] += c; else if (soft && d < w + soft) cost[i] += c * .25; } }, want = (x, w, c) => { for (let i = 0; i < XS.length; i++) cost[i] += c * Math.min(1, Math.abs(XS[i] - x) / w); };
    let hN = 0; const I = core.items; let i = core.next; while (i > 0 && I[i - 1].s > m.s - 2) i--; let gate = false, ramp = null;
    for (; i < I.length && I[i].s < m.s + v * 2.4; i++) { const o = I[i], d = o.s - m.s, near = 1 - d / (v * 2.6); if (core.done.has(o.id)) continue;
      if (o.t === 'b') { if (!(ramp && o.s - ramp.s < 52 && o.s > ramp.s)) add(o.x, o.w + 1.15, 30 * near + 6, .5); } else if (o.t === 'r') { ramp = o; want(o.x, 4, 26 * near); } else if (o.t === 'o') add(o.x, 2.1, 14 * near); else if (o.t === 'p') add(o.x, 2, 3 * near); else if (o.t === 'm') add(o.x, 2.2, 22 * near, .4);
      else if (o.t === 'g' && !gate) { gate = true; want(role === 'A' ? o.xa : o.xb, 5, 16 * near + 2); } else if (o.t === 'pad' && o.c === role) want(o.x, 5, 2.4 * near); else if (o.t === 'h' && (o.c === role || o.c === 'G' && hN < 4) && d > 4 && hN < 5) { hN++; const px = o.c === 'G' && Math.abs(p.x - o.x) < 1.6 && Math.abs(p.s - m.s) < 14; want(o.x, 5, (px ? .3 : 3.2) * near / Math.sqrt(hN)); } }
    const near = core.L.goal.k === 'n'; for (const o of core.traffic) { if (o.s > m.s + 330) break; const s = trafficS(o, R), V = VEH[o.kind], d = s - m.s; if (d < -V.l - 3 || d > v * 1.5 + V.l) continue; const te = clamp(d / (v * .58), 0, 1.6), x = trafficX(o, R + v * te); add(x, V.w + 1.2, 26 * (1 - Math.max(0, d) / (v * 1.7)) + 5, near ? 0 : .5); if (near && d > 0 && d < v) { const sd = Math.sign(m.x - x) || 1, nx = x + sd * (V.w + 1.6); if (Math.abs(nx) < 6.4) want(nx, 3, 6); } }
    void 0; const sp = core.L.secs.find(q => q.t === 'split' && q.b > m.s && q.a - 155 < m.s); if (sp) { const sd = sp.side * (role === 'A' ? 1 : -1); for (let i = 0; i < XS.length; i++) if (XS[i] * sd < 1.6) cost[i] += 60; }
    const dr = core.sec('drone'); if (dr) for (let k = 0; k < dr.n; k++) { for (const f of [0, .35, .7]) { dronePos(dr, k, t + f, R + v * f, Q); if (Math.abs(Q.s - (m.s + v * f)) < 5.5) add(Q.x, 2.7, 9 * (1 - f * .6), .6); } }
    if (core.sec('mirror', m.s) || core.sec('mirror', m.s + 60)) { if (lane != null && t - seen < 3) want(lane, 3, 24); } else lane = null;
    if (Math.abs(p.s - m.s) < 9) add(p.x, 2.35, 7, .3); let b = 0; for (let i = 1; i < XS.length; i++) if (cost[i] < cost[b]) b = i; goal = XS[b]; if (skill < .95 && Math.random() > skill) goal = clamp(goal + (Math.random() - .5) * 1.4, -6, 6);
    core.input.brake = p.s < m.s - (core.input.brake ? 9 : 17) && !m.fin && m.v > 25; void laneX;
  };
}
