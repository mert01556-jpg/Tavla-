// Oynayan akıl: bot ve otomatik test aynı beyni kullanır. İnsan gibi: geç görür, biraz ıskalar, eli belli hızda gider, ara sıra şımarır.
import { step, HW, HL, RP, RM, HZ, WALL_Y } from './engine.js';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, HOME = -80;
/** delay görme+tepki (sn), v el hızı, acc ivme, err nişan hatası (birim), agg hücum isteği, bank banttan şut oranı, seek tahminde sekme sayısı */
export const SKILL = {
  kolay: { delay: .34, v: 150, acc: 700, err: 17, agg: .4, bank: .12, look: .42, swing: 150, wob: 6 },
  orta: { delay: .245, v: 245, acc: 1500, err: 9, agg: .7, bank: .32, look: .6, swing: 260, wob: 4.4 },
  zor: { delay: .19, v: 350, acc: 2500, err: 6, agg: .88, bank: .48, look: .85, swing: 380, wob: 3.1 },
};
/** view(): {pucks:[{x,y,vx,vy,w,id}], me:{x,y,r}, foe:{x,y}, field, r} — ben alttayım. think(dt) → {x,y} raketin gitmek istediği yer */
export function createBrain(skill = 'orta', rnd = Math.random) {
  const K = SKILL[skill] || SKILL.orta, past = []; let t = 0, pos = null, vx = 0, vy = 0, mode = 'guard', until = 0, aim = null, noise = 0, nT = 0, rest = 0, mood = rnd(), seenId = null;
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) / .75;
  function predict(p, f, T) { const s = { x: p.x, y: p.y, vx: p.vx, vy: p.vy, w: p.w || 0 }; let n = Math.min(HZ * T | 0, 420), i = 0; const out = { s, t: T, cross: null }; for (; i < n; i++) { const y0 = s.y; if (step(s, f) === 4) { out.goal = s.goal; break; } if (y0 > HOME + 12 && s.y <= HOME + 12 && !out.cross) out.cross = { x: s.x, t: i / HZ }; } out.t = i / HZ; return out; }
  return {
    skill, reset() { mode = 'guard'; until = 0; past.length = 0; },
    think(dt, v) {
      t += dt; const me = v.me; if (!pos) pos = { x: me.x, y: me.y }; past.push({ t, p: v.pucks.map(p => ({ ...p })), fx: v.foe.x }); while (past.length > 2 && past[1].t <= t - K.delay) past.shift(); const seen = past[0], age = t - seen.t;
      if (t > nT) { nT = t + .5 + rnd() * .7; noise = gauss() * K.wob; }
      // en tehlikeli disk: bana gelen ve en yakın olan
      let best = null, bs = -1e9; for (const q of seen.p) { const now = v.pucks.find(z => z.id === q.id); if (!now) continue; const s = -q.y * .6 - q.vy * .8 + (q.y < 0 ? 40 : 0) + (q.id === seenId ? 12 : 0); if (s > bs) { bs = s; best = q; } }
      let tx = noise * .6, ty = HOME, sp = K.v * .55;
      if (best) {
        seenId = best.id; const f = v.field, ex = predict(best, f, Math.min(age, K.look)), p = ex.s, spd = Math.hypot(p.vx, p.vy), R = (me.r || RM) + RP, mineHalf = p.y < RP * .8, soon = predict(p, f, K.look);
        if (mode === 'strike' && t < until && mineHalf) { const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1; tx = p.x + aim.dx * 14 + dx / d * 4; ty = p.y + aim.dy * 14 + dy / d * 4; sp = K.swing; if (dy < 2) mode = 'guard'; }
        else {
          if (mode === 'strike') { mode = 'guard'; rest = t + .12 + rnd() * (skill === 'kolay' ? .5 : .22); }
          const danger = p.vy < -70 && (soon.cross || soon.goal === -1);
          if (danger) { const cx = soon.cross ? soon.cross.x : soon.s.x; tx = clamp(cx + noise * (1 + spd / 260), -40, 40); ty = HOME + (p.vy < -240 ? -6 : 0); sp = K.v; mode = 'guard'; if (soon.cross && soon.cross.t < .1 + 9 / K.swing && spd < 260 && mood < K.agg) { ty += 18; sp = K.swing; } }
          else if (mineHalf && spd < 210 && t > rest) {
            // hücum: diskin arkasına geç, sonra vur
            if (me.y > p.y - 3 || (p.y < -HL + R + 4)) { const sd = Math.abs(p.x) > 30 ? -Math.sign(p.x) : (me.x >= p.x ? 1 : -1); const behind = p.y < -HL + R + 4; if (behind) { tx = p.x + sd * -(R - 3) * (Math.abs(p.x) > 30 ? -1 : 1); ty = p.y + 2; sp = K.v * .8; if (Math.abs(me.y - p.y) < 6) { tx = p.x; sp = K.swing * .6; } } else { tx = p.x + sd * (R + 5); ty = p.y - R; sp = K.v * .9; } }
            else {
              if (mode !== 'wind' || !aim) { mode = 'wind'; until = t + .1 + rnd() * (skill === 'zor' ? .12 : skill === 'orta' ? .3 : .55); mood = rnd(); const gx = (v.foe.x > 0 ? -1 : 1) * (rnd() < .8 ? 1 : -1) * 15 + gauss() * K.err, bank = rnd() < K.bank ? (rnd() < .5 ? -1 : 1) : 0; aim = { gx, bank }; }
              const wx = aim.bank ? aim.bank * 2 * (HW - RP) - aim.gx : aim.gx, dx = wx - p.x, dy = HL + 4 - p.y, d = Math.hypot(dx, dy); aim.dx = dx / d; aim.dy = dy / d; const back = R + (skill === 'kolay' ? 4 : 8); tx = p.x + p.vx * .06 - aim.dx * back; ty = p.y + p.vy * .06 - aim.dy * back; sp = K.v;
              if (t > until && Math.hypot(me.x - tx, me.y - ty) < 9) { mode = 'strike'; until = t + .32; }
              if (t > until + 1.2) { mode = 'strike'; until = t + .3; }
            }
          } else { mode = 'guard'; const k = p.y > 0 ? .34 : .6; tx = clamp(p.x * k + noise, -26, 26); ty = HOME + (skill === 'zor' && p.y > 40 ? 14 : 4) + Math.min(10, Math.max(0, -p.vy * .02)); sp = K.v * .6; if (f.w0) ty = -WALL_Y + 16; }
        }
      }
      // el: ivmeli, sınırlı hızda
      const dx = tx - pos.x, dy = ty - pos.y, d = Math.hypot(dx, dy), want = Math.min(sp, d * 16), wx = d ? dx / d * want : 0, wy = d ? dy / d * want : 0, ax = wx - vx, ay = wy - vy, al = Math.hypot(ax, ay), am = K.acc * dt * (mode === 'strike' ? 2.2 : 1), k = al > am ? am / al : 1; vx += ax * k; vy += ay * k; pos.x += vx * dt; pos.y += vy * dt;
      if (Math.hypot(pos.x - me.x, pos.y - me.y) > 26) { pos.x = me.x; pos.y = me.y; } return pos;
    },
  };
}
