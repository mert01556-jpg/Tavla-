// Otomatik sürücü: tek kişilik modda rakip, testlerde iki taraf. İnsan gibi yalnız direksiyon, nitro ve tuzak düğmesini kullanır.
import { clamp } from '../../core/util.js';
import { VEH } from './gen.js';
import { HALF, laneX } from './track.js';
const XS = Array.from({ length: 15 }, (_, i) => -6.3 + i * .9);
export const LEVELS = { kolay: { skill: .24, aggr: .2, react: .4, drift: .04, nitro: .14, cut: .1, dal: 1 }, orta: { skill: .76, aggr: .6, react: .17, drift: .65, nitro: .8, cut: .5, dal: .25 }, zor: { skill: .97, aggr: 1, react: .08, drift: 1, nitro: 1, cut: .9 } };
/** core.auto = autopilot(core, 'kolay'|'orta'|'zor') */
export function autopilot(core, level = 'orta') {
  const K = LEVELS[level] || LEVELS.orta, cost = new Float64Array(XS.length); let next = 0, goal = core.me.x, useT = 0, nitT = 0, cut = null, take = false, err = 0, startT = Math.random() < K.skill * .7 ? -.2 + Math.random() * .15 : 9, dw = 0, dalT = core.t + 6;
  return dt => {
    const m = core.me, p = core.pt, I = core.input, T = core.track, t = core.t, D = core.D, v = Math.max(18, m.v); I.down = true; I.brake = 0; void startT;
    const auth = (8.6 + m.v * .112) * D.auth, k0 = T.kAt(m.s), out = k0 * m.v * m.v * D.out * (m.dr ? .72 : 1), ka = T.kAt(m.s + v * .45), kb = T.kAt(m.s + v * 1.1);
    if (K.dal && t > dalT) { dalT = t + 7 - K.dal * 4 + Math.random() * 4; if (Math.random() < K.dal && t > next - 1) next = t + .7 + Math.random() * .7; } // acemi arada yola değil manzaraya bakar
    if (t >= next) {
      next = t + K.react + Math.random() * .08; err = (Math.random() - .5) * (1 - K.skill) * 5; const inside = clamp((ka * .6 + kb * .4) * 420, -4.6, 4.6) * K.skill;
      for (let i = 0; i < XS.length; i++) cost[i] = Math.abs(XS[i] - inside) * .42 + Math.abs(XS[i] - m.x) * .34 + (Math.abs(XS[i]) > 5.8 ? 1.2 : 0);
      const add = (x, w, c) => { for (let i = 0; i < XS.length; i++) { const d = Math.abs(XS[i] - x); if (d < w) cost[i] += c; else if (d < w + .7) cost[i] += c * .22; } }, want = (x, w, c) => { for (let i = 0; i < XS.length; i++) cost[i] += c * Math.min(1, Math.abs(XS[i] - x) / w); };
      const IT = core.items; let n = core.next; while (n > 0 && IT[n - 1].s > m.s - 1) n--; let ramp = null, seen = 0; for (; n < IT.length && IT[n].s < m.s + v * 2.3; n++) { const o = IT[n], d = o.s - m.s, q = 1 - d / (v * 2.5); if ((core.back.get(o.id) || 0) > t + d / v || o.cut) continue; if (o.t === 'b') { if (!(ramp && o.s - ramp.s < 60)) add(o.x, o.w + 1.2, 34 * q + 6); } else if (o.t === 'r') { ramp = o; if (Math.abs(o.x - m.x) < 5 && K.skill > .5) want(o.x, 4, 9 * q); } else if (o.t === 'p') add(o.x, 2.1, 5 * q); else if (o.t === 'k' && !m.item && seen < 3) { seen++; if (Math.abs(o.x - m.x) < 4.5) want(o.x, 2.4, 5 * q); } else if (o.t === 'n' && !o.y) want(o.x, 4, 1.7 * q * K.skill); else if (o.t === 'pad') want(o.x, 5, 4.4 * q * K.skill); }
      for (const o of core.oils) { const d = o.s - m.s; if (d > 0 && d < v * 1.4 && t - o.t < 26 && Math.random() < .5 + K.skill * .5) add(o.x, 2.4, 20 * (1 - d / (v * 1.6))); }
      const tl = core.tl || []; for (let i = 0; i < tl.length; i += 3) { const o = tl[i], V = VEH[o.kind], d = tl[i + 1] - m.s; if (d < -V.l - 3 || d > v * (.7 + K.skill)) continue; add(tl[i + 2], V.w + 1.35, 30 * (1 - Math.max(0, d) / (v * 1.9)) + 6); }
      const ds = p.s - m.s; if (!p.fin && Math.abs(ds) < 3.8 && K.aggr > Math.random() * 1.3 && p.ghost < 1) want(p.x + Math.sign(p.x - m.x) * .6, 3, 13 * K.aggr); else if (ds > 5 && ds < 40) want(p.x, 3, 5 * K.aggr); else if (Math.abs(ds) < 6) add(p.x, 2, 5 * (1 - K.aggr));
      if (core.cop && Math.abs(core.cop.s - m.s) < 9) add(core.cop.x, 2.4, 8);
      let b = 0; for (let i = 1; i < XS.length; i++) if (cost[i] < cost[b]) b = i; goal = XS[b] + err * .3;
      const c = T.cutAt(m.s + v * 1.1); if (c !== cut) { cut = c; take = !!c && Math.random() < K.cut; } if (cut && take) { const e = T.cutX(cut, m.s + v * .32); if (m.s > cut.a - 70 && m.s < cut.b) goal = m.cut || m.s > cut.a - 10 ? e : cut.side * 5.4; }
      // nitro: düzlükte ya da gerideyken; virajda tutumlu
      const str = Math.abs(ka) + Math.abs(kb) < .009, near = core.len - m.s < 420; if (!m.nit && m.n > (near ? .08 : .45 - K.nitro * .12) && (str || near || m.cut) && Math.random() < K.nitro * .35) nitT = t + .7 + Math.random() * 1.4 * K.nitro; I.nitro = t < nitT && Math.abs(ka) * v * v * D.out < auth * 1.05;
      if (m.item) { useT ||= t + .5 + Math.random() * (3.2 - K.skill * 2); if (t > useT) { const k = m.item, d = p.s - m.s; let ok = k === 'kalkan' ? Math.abs(d) < 26 || t > useT + 6 : k === 'yag' ? d < -6 && d > -90 || t > useT + 9 : k === 'cengel' ? d > 14 && d < 180 : k === 'emp' ? Math.abs(d) < 220 : true; if (ok && core.use()) useT = 0; } } else useT = 0;
    }
    // --- direksiyon
    const lim = m.cut || cut && take && m.s > cut.a - 12 ? 40 : HALF - .5, g = clamp(goal, -lim, lim), vw = clamp((g - m.x) * 2.7 - m.vx * .12, -auth * 1.2, auth * 1.2); let st = (vw + out) / auth;
    const need = Math.abs(ka) * v * v / 24, d = Math.sign(ka) || 1; if (!m.dr) { if (K.drift && need > .62 && Math.abs(kb) > .0035 && Math.sign(kb) === d && Math.random() < K.drift && !m.air && m.x * d > -6.6 && m.x * d < 5.2) { dw += dt; st = d; } else dw = 0; if (dw > .5) dw = 0; } else { const e = (vw + out) / auth * m.dr; st = m.dr * clamp((e - .12) / 1.16 * 1.5 - .5, -.4, 1); if (Math.abs(ka) * v * v / 24 < .22 || Math.sign(ka) !== m.dr) { I.down = false; st = 0; } }
    if (D.out * Math.abs(ka) * v * v > auth * 1.12 && !m.dr && K.skill > .5) I.brake = .6; I.steer = clamp(st, -1, 1); if (!m.dr && Math.abs(I.steer) > .84 && need < .4) I.steer = Math.sign(I.steer) * .84; void laneX;
  };
}
