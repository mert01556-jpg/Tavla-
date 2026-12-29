// İkimiz: yürüyen, oturan, el sallayan, dans eden, sarılan iki chibi. Partner uzaktayken kendi köşesinde dinlenir.
import { route } from './path.js';
import { THREE, dampAngle } from '../../shared/gfx3d.js';
import { createChibi, pair } from '../../shared/chibi.js';
import { lookOf } from '../../shared/items.js';
import { damp, clamp } from '../../core/util.js';
import { SWING } from './builder.js';
import { TREE } from './world.js';

export const CK = 1.32, SEAT = .30; const V = THREE.Vector3, v = new V(), WALK = 1.9;
export function createActors(ctx, stage, world, B, S, swing) {
  const { scene } = stage, roles = ['A', 'B'], other = ctx.partnerRole, by = {}; let pairOff = null, pairKey = '', hug = null, swingT = 0;
  const av = r => (r === ctx.role ? ctx.me : ctx.partner)?.avatar;
  for (const r of roles) { const ch = createChibi({ ...lookOf(S, r, av(r)), receiveShadow: true }); ch.group.scale.setScalar(CK); scene.add(ch.group); by[r] = { role: r, ch, x: r === 'A' ? -.5 : .5, z: .6, y: 0, yaw: 0, tgt: null, seat: null, then: null, act: null, until: 0, mv: 0, stuck: 0, sig: '' }; }
  const me = by[ctx.role], pt = by[other]; const lookSig = r => JSON.stringify(lookOf(S, r, av(r)));
  const swingSeat = i => ({ id: 'swing', i, yaw: 0 }); const taken = (s, me_) => { const o = me_ === me ? pt : me; return o.seat && o.seat.id === s.id && o.seat.i === s.i; };
  function resolve(a) { const q = a === me ? pt : me; if (a === me && !q.seat && !hug) { const dx = a.x - q.x, dz = a.z - q.z, d = Math.hypot(dx, dz); if (d < .68) { const k = d > 1e-3 ? (.68 - d) / d : 0; a.x += k ? dx * k : .68; a.z += dz * k; } } for (const o of B.obstacles) { const dx = a.x - o[0], dz = a.z - o[1], d = Math.hypot(dx, dz), R = o[2] + .24; if (d < R && d > 1e-4) { a.x = o[0] + dx / d * R; a.z = o[1] + dz / d * R; } } if (!a.seat && Math.abs(a.x) < 1.15 && Math.abs(a.z + 1.05) < .46) a.z = a.z > -1.05 ? -.59 : -1.51; const n = world.inland(a.x, a.z); if (n < .85) { const dx = a.x, dz = a.z + 1.2, d = Math.hypot(dx, dz) || 1; a.x -= dx / d * (.85 - n); a.z -= dz / d * (.85 - n); } }
  function detach(a) { if (pairOff) { pairOff(); pairOff = null; pairKey = ''; } if (a.ch.group.parent !== scene) { a.ch.group.getWorldPosition(v); scene.add(a.ch.group); const sw = a.seat?.id === 'swing'; a.x = sw ? (a.seat.i ? .52 : -.52) : v.x; a.z = v.z + (sw ? .45 : .35); } else if (a.seat) { a.x = a.seat.x + Math.sin(a.seat.yaw) * .4; a.z = a.seat.z + Math.cos(a.seat.yaw) * .4; } a.seat = null; a.yaw = a.ch.group.rotation.y; }
  function go(a, x, z, then) { if (hug && a === me) return; if (a.seat) detach(a); a.act = null; a.tgt = { x, z }; a.path = route(a.x, a.z, x, z, free); a.then = then || null; a.stuck = 0; a.best = 1e9; }
  function sit(a, s) { a.tgt = a.then = null; a.act = null; a.seat = s; if (s.id === 'swing') swing.add(a.ch.group); a.ch.play('sit', { seat: SEAT, fade: .3 }); if (a === me) ctx.audio.sfx('pop', { vol: .5 }); }
  function act(a, n, sec) { if (a.seat) detach(a); a.tgt = null; a.act = n; a.until = performance.now() + sec * 1000; a.ch.play(n, { fade: .2 }); }
  const free = (x, z) => { if (Math.abs(x) < 1.2 && Math.abs(z + 1.05) < .5) return false; for (const o of B.obstacles) { const dx = x - o[0], dz = z - o[1], R = o[2] + .27; if (dx * dx + dz * dz < R * R) return false; } return world.inland(x, z) > .8; };
  function step(a, dt) { // yürüyüş
    const t = a.path?.[0] || a.tgt, last = !a.path || a.path.length < 2, dx = t.x - a.x, dz = t.z - a.z, d = Math.hypot(dx, dz); if (d < (last ? .10 : .16)) { if (last) return arrive(a); a.path.shift(); a.best = 1e9; return step(a, dt); }
    const ux = dx / d, uz = dz / d, st = Math.min(d, WALK * dt), px = a.x, pz = a.z; a.x += ux * st; a.z += uz * st; resolve(a); a.yaw = dampAngle(a.yaw, Math.atan2(a.x - px || ux, a.z - pz || uz), 9, dt); if (d < a.best - .03) { a.best = d; a.stuck = 0; } else if ((a.stuck += dt) > .7) { if (last) return arrive(a); a.path.shift(); a.best = 1e9; a.stuck = 0; } a.ch.play('walk', { speed: WALK / CK }); a.mv = 1;
  }
  function arrive(a) { const f = a.then; a.tgt = a.path = a.then = null; a.ch.play('idle'); f?.(); }
  // — sarılma —
  function startHug(x, z) { for (const a of roles) { if (by[a].seat) detach(by[a]); by[a].tgt = by[a].act = null; } hug = { end: performance.now() + 4600, x, z }; if (pairOff) pairOff(); pairOff = pair(by.A.ch, by.B.ch, 'hug', { pos: new V(x, B.groundY(x, z), z), gap: .43 }); pairKey = 'hug'; by.A.x = x - .3; by.B.x = x + .3; by.A.z = by.B.z = z; by.A.yaw = by.B.yaw = 0; }
  // — uzaktaki partnerin kendi hâli —
  let awaySeg = -1; function away(now) {
    const s = Math.floor(now / 42000); if (s === awaySeg && !(me.seat?.id === 'swing' && pt.seat?.id !== 'swing' && !pt.tgt)) return; awaySeg = s; const i = other === 'A' ? 0 : 1, sw = swingSeat(i);
    if (me.seat?.id === 'swing' || s % 3 !== 2 || !B.items.size) { if (pt.seat?.id === 'swing') return; if (pt.tgt) return; return go(pt, (i ? .45 : -.45), -.5, () => !taken(sw, pt) && sit(pt, sw)); }
    const L = []; for (const o of B.items.values()) if (o.d.act === 'sit') L.push(...B.seats(o)); const free = L.filter(q => !taken(q, pt) && !(Math.abs(q.x) < 1.7 && q.z > 1.6)); if (free.length) { const q = free[s % free.length]; go(pt, q.x + Math.sin(q.yaw) * .5, q.z + Math.cos(q.yaw) * .5, () => !taken(q, pt) && sit(pt, q)); }
  }
  let rx = null; ctx.onState('p', o => { rx = o; });
  const place = a => { // chibi grubunu duruma göre yerleştir
    const g = a.ch.group; if (hug) return; if (a.seat) { if (a.seat.id === 'swing') { if (pairKey !== 'swing') { g.position.set(a.seat.i ? .24 : -.24, .1 - SEAT * CK, .02); g.rotation.set(0, 0, 0); } } else if (!pairKey.startsWith(a.seat.id)) { g.position.set(a.seat.x, a.seat.y - SEAT * CK, a.seat.z); g.rotation.set(0, a.seat.yaw, 0); } a.x = a.seat.id === 'swing' ? (a.seat.i ? .3 : -.3) : a.seat.x; a.z = a.seat.id === 'swing' ? -1.0 : a.seat.z; a.y = 0; return; }
    const y = B.groundY(a.x, a.z); a.y = a.mv ? damp(a.y || y, y, 12, .03) : y; if (Math.abs(a.y - y) > .4) a.y = y; g.position.set(a.x, a.y, a.z); g.rotation.set(0, a.yaw, 0);
  };
  function pairing() { // yan yana oturunca sarıl
    if (hug) return; const a = by.A.seat, b = by.B.seat, k = a && b && a.id === b.id && a.i !== b.i ? a.id : ''; if (k === pairKey) return; if (pairOff) { pairOff(); pairOff = null; for (const r of roles) if (by[r].seat) by[r].ch.play('sit', { seat: SEAT }); } pairKey = k; if (!k) return;
    if (k === 'swing') { pairOff = pair(by.A.ch, by.B.ch, 'sit', { pos: new V(0, .1 - SEAT * CK, .02), seat: SEAT, gap: .48 }); return; }
    const w = Math.hypot(a.x - b.x, a.z - b.z); if (w > .62 || Math.abs(a.y - b.y) > .08) return; const c = Math.cos(a.yaw), s = Math.sin(a.yaw), lx = q => q.x * c - q.z * s; const [L, R] = lx(a) < lx(b) ? [by.A, by.B] : [by.B, by.A]; pairKey = k; pairOff = pair(L.ch, R.ch, 'sit', { pos: new V((a.x + b.x) / 2, a.y - SEAT * CK, (a.z + b.z) / 2), yaw: a.yaw, seat: SEAT, gap: Math.min(w, .46) }); if (L !== by.A) for (const r of roles) by[r].ch.setEmotion('happy', 1.5);
  }
  const api = {
    by, me, pt, get hugging() { return !!hug; }, get onSwing() { return me.seat?.id === 'swing'; }, go: (x, z, f) => go(me, x, z, f), startHug, detach: () => me.seat && detach(me),
    act(n, sec = 3) { act(me, n, sec); me.n = (me.n || 0) + 1; }, partnerAct(n, sec = 3) { act(pt, n, sec); },
    sitSwing() { let s = swingSeat(ctx.role === 'A' ? 0 : 1); if (taken(s, me)) s = swingSeat(1 - s.i); if (taken(s, me)) return; go(me, s.i ? .45 : -.45, -.5, () => sit(me, s)); }, sitNow() { me.x = ctx.role === 'A' ? -.4 : .4; sit(me, swingSeat(ctx.role === 'A' ? 0 : 1)); },
    sitItem(o, near) { const L = B.seats(o).filter(s => !taken(s, me)); if (!L.length) return false; L.sort((a, b) => Math.hypot(a.x - near.x, a.z - near.z) - Math.hypot(b.x - near.x, b.z - near.z)); const s = L[0]; go(me, s.x + Math.sin(s.yaw) * .5, s.z + Math.cos(s.yaw) * .5, () => { if (!taken(s, me) && B.items.has(o.id)) sit(me, s); }); return true; },
    /** Yerleşim değişince: kalkmış mobilyada oturan kalmasın */ relayout() { for (const a of [me, pt]) { if (a.seat && a.seat.id !== 'swing') { const o = B.items.get(a.seat.id), s = o && !B.held.has(o.id) && B.seats(o)[a.seat.i]; if (!s) { detach(a); a.ch.play('idle'); } else if (s.x !== a.seat.x || s.z !== a.seat.z || s.yaw !== a.seat.yaw) { Object.assign(a.seat, s); if (pairKey === s.id) pairKey = '?'; } } if (!a.seat) resolve(a); } },
    refreshLook() { for (const r of roles) { const s = lookSig(r), a = by[r]; if (a.sig === s) continue; const first = !a.sig; a.sig = s; if (first) continue; const l = JSON.parse(s); if (l.kind !== a.ch.kind) { const old = a.ch, nw = createChibi({ ...l, receiveShadow: true }); nw.group.scale.setScalar(CK); old.group.parent.add(nw.group); nw.group.position.copy(old.group.position); nw.group.rotation.copy(old.group.rotation); if (pairOff) { pairOff(); pairOff = null; pairKey = '?'; } old.dispose(); a.ch = nw; if (a.seat) nw.play('sit', { seat: SEAT }); } else a.ch.setOutfit(l); } },
    pickPlayer(cx, cy) { const r = stage.ray(cx, cy); let best = null, bd = 1e9; for (const a of [me, pt]) { const h = []; a.ch.mesh?.raycast(r, h); if (h[0] && h[0].distance < bd) { bd = h[0].distance; best = a; } } return best && { a: best, d: bd }; },
    head(a, out) { return a.ch.headTop(out); },
    tick(dt, now, here) {
      const pn = performance.now(); swingT += dt; const sw = me.seat?.id === 'swing' || pt.seat?.id === 'swing' ? 1 : .35; swing.rotation.x = Math.sin(swingT * 1.35) * .030 * sw;
      if (hug && pn > hug.end) { hug = null; pairOff?.(); pairOff = null; pairKey = ''; for (const r of roles) { by[r].ch.play('idle'); by[r].ch.setEmotion('happy', 2); } }
      for (const a of [me, pt]) { a.mv = 0; if (hug) continue; if (a.act && pn > a.until) { a.act = null; a.ch.play('idle'); } }
      if (!hug) {
        if (me.tgt) step(me, dt);
        if (here && rx) { // partner canlı
          const o = rx, s = o.s ? (o.s[0] === 'swing' ? swingSeat(o.s[1]) : (() => { const it = B.items.get(o.s[0]); return it ? B.seats(it)[o.s[1]] : null; })()) : null;
          if (s) { if (!pt.seat || pt.seat.id !== s.id || pt.seat.i !== s.i) { if (pt.seat) detach(pt); sit(pt, s); } } else { if (pt.seat) { detach(pt); pt.x = o.x; pt.z = o.z; } const d = Math.hypot(o.x - pt.x, o.z - pt.z); if (d > 3) { pt.x = o.x; pt.z = o.z; } if (d > .05) { const k = Math.min(d, Math.max(WALK, d * 3.4) * dt), ux = (o.x - pt.x) / d, uz = (o.z - pt.z) / d; pt.x += ux * k; pt.z += uz * k; pt.yaw = dampAngle(pt.yaw, Math.atan2(ux, uz), 9, dt); pt.mv = 1; pt.act = null; pt.ch.play('walk', { speed: WALK / CK }); } else { pt.yaw = dampAngle(pt.yaw, o.r, 6, dt); if (pt.ch.anim === 'walk') pt.ch.play('idle'); if (o.a && o.n !== pt.n) { pt.n = o.n; act(pt, o.a, 3.2); } } }
        } else { away(now); if (pt.tgt) step(pt, dt); }
        ctx.state('p', { x: +me.x.toFixed(2), z: +me.z.toFixed(2), r: +me.yaw.toFixed(2), s: me.seat ? [me.seat.id, me.seat.i] : 0, a: me.act || 0, n: me.n || 0 });
      } else ctx.state('p', { x: +me.x.toFixed(2), z: +me.z.toFixed(2), r: 0, s: 0, a: 0, n: me.n || 0 });
      pairing(); place(me); place(pt); const near = Math.hypot(me.x - pt.x, me.z - pt.z) < 3.4 && !hug && pairKey === ''; me.ch.setLook(near ? pt.ch.bone('head') : null); pt.ch.setLook(near ? me.ch.bone('head') : null); if (!here && pt.seat && !pairKey && pt.ch.emotion === 'neutral') pt.ch.setEmotion('calm', 6); me.ch.update(dt); pt.ch.update(dt);
    },
    left() { rx = null; }, dispose() { me.ch.dispose(); pt.ch.dispose(); },
  };
  for (const r of roles) by[r].sig = lookSig(r); { const i = other === 'A' ? 0 : 1; sit(pt, swingSeat(i)); } void TREE; void SWING; return api;
}
