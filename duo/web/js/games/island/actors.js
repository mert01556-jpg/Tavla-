// İkimiz: yürüyen, oturan, el sallayan, dans eden, sarılan iki chibi. Partner uzaktayken kendi köşesinde dinlenir.
import { THREE, dampAngle } from '../../shared/gfx3d.js';
import { createChibi, pair } from '../../shared/chibi.js';
import { lookOf } from '../../shared/items.js';
import { damp, clamp } from '../../core/util.js';
import { SWING } from './builder.js';
import { TREE } from './world.js';
import { geoOf } from './pack.js';

export const CK = 1.32, SEAT = .30; const V = THREE.Vector3, v = new V(), v3 = new V(), WALK = 1.9, RUN = 4.1;
/** carp: yürünebilir dünya (carp.js). aletler: {ad: model} elde tutulan aletler, M: malzemeler */
export function createActors(ctx, stage, world, B, S, swing, carp, { aletler, M }) {
  const { scene } = stage, roles = ['A', 'B'], other = ctx.partnerRole, by = {}; let pairOff = null, pairKey = '', hug = null, swingT = 0;
  const av = r => (r === ctx.role ? ctx.me : ctx.partner)?.avatar;
  for (const r of roles) { const ch = createChibi({ ...lookOf(S, r, av(r)), receiveShadow: true }); ch.group.scale.setScalar(CK); scene.add(ch.group); by[r] = { role: r, ch, x: r === 'A' ? -.5 : .5, z: .6, y: 0, yaw: 0, tgt: null, seat: null, then: null, act: null, until: 0, mv: 0, stuck: 0, sig: '' }; }
  const me = by[ctx.role], pt = by[other]; const lookSig = r => JSON.stringify(lookOf(S, r, av(r)));
  const swingSeat = i => ({ id: 'swing', i, yaw: 0 }); const taken = (s, me_) => { const o = me_ === me ? pt : me; return o.seat && o.seat.id === s.id && o.seat.i === s.i; };
  function resolve(a) { const q = a === me ? pt : me; if (a === me && !q.seat && !hug && Math.abs((q.y || 0) - (a.y || 0)) < 1) { const dx = a.x - q.x, dz = a.z - q.z, d = Math.hypot(dx, dz); if (d < .6) { const k = d > 1e-3 ? (.6 - d) / d : 0; const p = { x: a.x + (k ? dx * k : .6), z: a.z + dz * k }; if (carp.zemin(p.x, p.z, a.y) != null) { a.x = p.x; a.z = p.z; } } } carp.it(a, a.y || 0); }
  function detach(a) { if (pairOff) { pairOff(); pairOff = null; pairKey = ''; } if (a.ch.group.parent !== scene) { a.ch.group.getWorldPosition(v); scene.add(a.ch.group); const sw = a.seat?.id === 'swing'; a.x = sw ? (a.seat.i ? .52 : -.52) : v.x; a.z = v.z + (sw ? .45 : .35); } else if (a.seat) { a.x = a.seat.x + Math.sin(a.seat.yaw) * .4; a.z = a.seat.z + Math.cos(a.seat.yaw) * .4; } a.seat = null; a.yaw = a.ch.group.rotation.y; a.y = carp.zemin(a.x, a.z) ?? 0; }
  function go(a, x, z, then) { if (hug && a === me) return; if (a.seat) detach(a); a.act = null; a.tgt = { x, z }; a.path = carp.yol(a.x, a.z, x, z); if (!a.path.length) { a.tgt = null; a.path = null; a.then = null; then?.(); return; } a.kos = Math.hypot(x - a.x, z - a.z) > 5.5; a.then = then || null; a.stuck = 0; a.best = 1e9; }
  function sit(a, s) { a.tgt = a.then = null; a.act = null; a.seat = s; if (s.id === 'swing') swing.add(a.ch.group); a.ch.play('sit', { seat: SEAT, fade: .3 }); if (a === me) ctx.audio.sfx('pop', { vol: .5 }); }
  function act(a, n, sec) { if (a.seat) detach(a); a.tgt = null; a.act = n; a.until = performance.now() + sec * 1000; a.ch.play(n, { fade: .2 }); }
  function step(a, dt) { // yürüyüş
    const t = a.path?.[0] || a.tgt, last = !a.path || a.path.length < 2, dx = t.x - a.x, dz = t.z - a.z, d = Math.hypot(dx, dz); if (d < (last ? .10 : .16)) { if (last) return arrive(a); a.path.shift(); a.best = 1e9; return step(a, dt); }
    const ux = dx / d, uz = dz / d, sp = a.kos ? RUN * .82 : WALK, st = Math.min(d, sp * dt), px = a.x, pz = a.z; carp.yuru(a, ux * st, uz * st); a.yaw = dampAngle(a.yaw, Math.atan2(a.x - px || ux, a.z - pz || uz), 9, dt); if (d < a.best - .03) { a.best = d; a.stuck = 0; } else if ((a.stuck += dt) > .7) { if (last) return arrive(a); a.path.shift(); a.best = 1e9; a.stuck = 0; } a.ch.play(a.kos ? 'run' : 'walk', { speed: sp / CK }); a.mv = 1;
  }
  // — kumanda kolu —
  let joy = null; function surus(dt) { if (hug || (me.is && me.is.kilit)) return; const m = Math.min(1, Math.hypot(joy.x, joy.z)); if (m < .12) { if (me.surer) { me.surer = false; if (!me.act) me.ch.play('idle'); } return; } if (me.seat) detach(me); me.tgt = me.path = me.then = null; if (me.act) { me.act = null; } const sp = m < .55 ? WALK * (.6 + m * .7) : RUN * (.62 + m * .38), ux = joy.x / Math.hypot(joy.x, joy.z), uz = joy.z / Math.hypot(joy.x, joy.z), px = me.x, pz = me.z; const ok = carp.yuru(me, ux * sp * dt, uz * sp * dt); resolve(me); me.yaw = dampAngle(me.yaw, Math.atan2(ux, uz), 11, dt); me.surer = true; me.mv = 1; const ger = Math.hypot(me.x - px, me.z - pz) / Math.max(dt, .001); me.ch.play(ger > 2.4 ? 'run' : 'walk', { speed: Math.max(1, ok ? ger : sp * .5) / CK }); }
  // — elde alet —
  const AG = {}; function aletMesh(n) { if (!AG[n]) { const m = AG[n] = new THREE.Mesh(geoOf(aletler[n].s), M.solid); m.castShadow = true; m.frustumCulled = false; } return AG[n].clone(); }
  /** a karakteri n aletini kullanır. o: {sure, vur(), bitti(), dok:'savur'|'dok'} */
  function alet(a, n, o = {}) { birak(a); const w = a.is = { n, t: 0, sure: o.sure || .52, dok: n === 'sulama', o, m: n ? aletMesh(n) : null, kilit: o.kilit ?? true }; if (w.m) { w.m.scale.setScalar(CK * 1.12); scene.add(w.m); } a.tgt = a.path = null; a.act = null; a.ch.play('idle', { fade: .1 }); a.ch.reach('R', () => w.el || (w.el = elHedef(a, w))); return w; }
  const elHedef = (a, w) => { const k = Math.min(1, w.t / w.sure), s = Math.sin(a.yaw), c = Math.cos(a.yaw); let f, h; if (w.dok) { f = .42; h = .98; } else if (!w.n) { const q = Math.sin(k * Math.PI); f = .30 + q * .22; h = .95 - q * .5; } else { const e = k < .45 ? k / .45 : 1 - (k - .45) / .55; f = .32 + .20 * (1 - e); h = .80 + .72 * (k < .45 ? e : e * e); w.aci = k < .45 ? 1.0 + e * 1.0 : 2.0 - (1 - e * e) * 2.25; } return v3.set(a.x + s * f * CK - c * .16, a.y + h * CK, a.z + c * f * CK + s * .16).clone(); };
  function birak(a) { const w = a.is; if (!w) return; a.is = null; w.m && scene.remove(w.m); a.ch.reach('R', null); }
  function isTick(a, dt) { const w = a.is; if (!w) return; w.t += dt; w.el = elHedef(a, w); if (!w.vurdu && w.t > w.sure * (w.dok ? .3 : .62)) { w.vurdu = 1; w.o.vur?.(); } if (w.m) { const hb = a.ch.bone('handR'); if (hb) hb.getWorldPosition(w.m.position); const ac = w.dok ? (Math.min(1, w.t / .22) * .75) : (w.aci ?? 1); w.m.rotation.set(0, 0, 0); w.m.rotation.order = 'YXZ'; if (w.dok) { w.m.rotation.y = a.yaw - Math.PI / 2; w.m.rotation.z = -ac * (w.t < w.sure * .8 ? 1 : Math.max(0, (w.sure - w.t) / (w.sure * .2))); } else { w.m.rotation.y = a.yaw - Math.PI / 2; w.m.rotation.z = ac - Math.PI / 2; } } if (w.t >= w.sure) { const f = w.o.bitti; birak(a); f?.(); } }

  function arrive(a) { const f = a.then; a.tgt = a.path = a.then = null; a.ch.play('idle'); a.gy = undefined; f?.(); }
  // — sarılma —
  function startHug(x, z) { for (const a of roles) { if (by[a].seat) detach(by[a]); by[a].tgt = by[a].act = null; } hug = { end: performance.now() + 4600, x, z }; if (pairOff) pairOff(); pairOff = pair(by.A.ch, by.B.ch, 'hug', { pos: new V(x, B.groundY(x, z), z), gap: .43 }); pairKey = 'hug'; by.A.x = x - .3; by.B.x = x + .3; by.A.z = by.B.z = z; by.A.yaw = by.B.yaw = 0; }
  // — uzaktaki partnerin kendi hâli —
  let awaySeg = -1; function away(now) {
    const s = Math.floor(now / 42000); if (s === awaySeg && !(me.seat?.id === 'swing' && pt.seat?.id !== 'swing' && !pt.tgt)) return; awaySeg = s; const i = other === 'A' ? 0 : 1, sw = swingSeat(i);
    if (me.seat?.id === 'swing' || s % 3 !== 2 || !B.items.size) { if (pt.seat?.id === 'swing') return; if (pt.tgt) return; return go(pt, (i ? .45 : -.45), -.5, () => !taken(sw, pt) && sit(pt, sw)); }
    const L = []; for (const o of B.items.values()) if (o.d.act === 'sit') L.push(...B.seats(o)); const free = L.filter(q => !taken(q, pt) && !(Math.abs(q.x) < 1.7 && q.z > 1.6)); if (free.length) { const q = free[s % free.length]; go(pt, q.x + Math.sin(q.yaw) * .5, q.z + Math.cos(q.yaw) * .5, () => !taken(q, pt) && sit(pt, q)); }
  }
  let rx = null; ctx.onState('p', o => { rx = o; }); ctx.on('alet', o => { if (o && !pt.seat && (!o.n || aletler[o.n])) { pt.yaw = o.r ?? pt.yaw; alet(pt, o.n, { sure: o.s, vur: () => api.partnerVurdu?.(o) }); } });
  const place = a => { // chibi grubunu duruma göre yerleştir
    const g = a.ch.group; if (hug) return; if (a.seat) { if (a.seat.id === 'swing') { if (pairKey !== 'swing') { g.position.set(a.seat.i ? .24 : -.24, .1 - SEAT * CK, .02); g.rotation.set(0, 0, 0); } } else if (!pairKey.startsWith(a.seat.id)) { g.position.set(a.seat.x, a.seat.y - SEAT * CK, a.seat.z); g.rotation.set(0, a.seat.yaw, 0); } a.x = a.seat.id === 'swing' ? (a.seat.i ? .3 : -.3) : a.seat.x; a.z = a.seat.id === 'swing' ? -1.0 : a.seat.z; a.y = 0; a.gy = 0; return; }
    const y = a.gy = carp.zemin(a.x, a.z, a === pt && rx?.y != null ? rx.y + .3 : (a.gy ?? a.y ?? 0) + .05) ?? a.y ?? 0; a.y = damp(a.y ?? y, y, a.y > y + .5 ? 7 : 16, .03); if (Math.abs(a.y - y) < .004 || Math.abs(a.y - y) > 6) a.y = y; g.position.set(a.x, a.y, a.z); g.rotation.set(0, a.yaw, 0);
  };
  function pairing() { // yan yana oturunca sarıl
    if (hug) return; const a = by.A.seat, b = by.B.seat, k = a && b && a.id === b.id && a.i !== b.i ? a.id : ''; if (k === pairKey) return; if (pairOff) { pairOff(); pairOff = null; for (const r of roles) if (by[r].seat) by[r].ch.play('sit', { seat: SEAT }); } pairKey = k; if (!k) return;
    if (k === 'swing') { pairOff = pair(by.A.ch, by.B.ch, 'sit', { pos: new V(0, .1 - SEAT * CK, .02), seat: SEAT, gap: .48 }); return; }
    const w = Math.hypot(a.x - b.x, a.z - b.z); if (w > .62 || Math.abs(a.y - b.y) > .08) return; const c = Math.cos(a.yaw), s = Math.sin(a.yaw), lx = q => q.x * c - q.z * s; const [L, R] = lx(a) < lx(b) ? [by.A, by.B] : [by.B, by.A]; pairKey = k; pairOff = pair(L.ch, R.ch, 'sit', { pos: new V((a.x + b.x) / 2, a.y - SEAT * CK, (a.z + b.z) / 2), yaw: a.yaw, seat: SEAT, gap: Math.min(w, .46) }); if (L !== by.A) for (const r of roles) by[r].ch.setEmotion('happy', 1.5);
  }
  const api = {
    by, me, pt, get hugging() { return !!hug; }, get onSwing() { return me.seat?.id === 'swing'; }, go: (x, z, f) => go(me, x, z, f), set joy(o) { joy = o; if (!o && me.surer) { me.surer = false; me.ch.play('idle'); } }, get joy() { return joy; }, alet: (n, o) => { ctx.send('alet', { n, r: +me.yaw.toFixed(2), s: o?.sure, h: o?.h }); return alet(me, n, o); }, birak: () => birak(me), partnerVurdu: null, isinla(x, z, yaw) { if (me.seat) detach(me); me.tgt = me.path = me.then = me.act = null; me.x = x; me.z = z; me.gy = undefined; me.y = carp.zemin(x, z) ?? 0; me.gy = me.y; if (yaw != null) me.yaw = yaw; me.ch.play('idle'); }, startHug, detach: () => me.seat && detach(me),
    act(n, sec = 3) { act(me, n, sec); me.n = (me.n || 0) + 1; }, partnerAct(n, sec = 3) { act(pt, n, sec); },
    sitSwing() { let s = swingSeat(ctx.role === 'A' ? 0 : 1); if (taken(s, me)) s = swingSeat(1 - s.i); if (taken(s, me)) return; go(me, s.i ? .45 : -.45, -.5, () => sit(me, s)); }, sitNow() { me.x = ctx.role === 'A' ? -.4 : .4; sit(me, swingSeat(ctx.role === 'A' ? 0 : 1)); },
    sitItem(o, near) { const L = B.seats(o).filter(s => !taken(s, me)); if (!L.length) return false; L.sort((a, b) => Math.hypot(a.x - near.x, a.z - near.z) - Math.hypot(b.x - near.x, b.z - near.z)); const s = L[0]; go(me, s.x + Math.sin(s.yaw) * .5, s.z + Math.cos(s.yaw) * .5, () => { if (!taken(s, me) && B.items.has(o.id)) sit(me, s); }); return true; },
    /** Yerleşim değişince: kalkmış mobilyada oturan kalmasın */ relayout() { for (const a of [me, pt]) { if (a.seat && a.seat.id !== 'swing') { const o = B.items.get(a.seat.id), s = o && !B.held.has(o.id) && B.seats(o)[a.seat.i]; if (!s) { detach(a); a.ch.play('idle'); } else if (s.x !== a.seat.x || s.z !== a.seat.z || s.yaw !== a.seat.yaw) { Object.assign(a.seat, s); if (pairKey === s.id) pairKey = '?'; } } if (!a.seat && Math.hypot(a.x, a.z) < 16) resolve(a); } },
    refreshLook() { for (const r of roles) { const s = lookSig(r), a = by[r]; if (a.sig === s) continue; const first = !a.sig; a.sig = s; if (first) continue; const l = JSON.parse(s); if (l.kind !== a.ch.kind) { const old = a.ch, nw = createChibi({ ...l, receiveShadow: true }); nw.group.scale.setScalar(CK); old.group.parent.add(nw.group); nw.group.position.copy(old.group.position); nw.group.rotation.copy(old.group.rotation); if (pairOff) { pairOff(); pairOff = null; pairKey = '?'; } old.dispose(); a.ch = nw; if (a.seat) nw.play('sit', { seat: SEAT }); } else a.ch.setOutfit(l); } },
    pickPlayer(cx, cy) { const r = stage.ray(cx, cy); let best = null, bd = 1e9; for (const a of [me, pt]) { const h = []; a.ch.mesh?.raycast(r, h); if (h[0] && h[0].distance < bd) { bd = h[0].distance; best = a; } } return best && { a: best, d: bd }; },
    head(a, out) { return a.ch.headTop(out); },
    tick(dt, now, here) {
      const pn = performance.now(); swingT += dt; const sw = me.seat?.id === 'swing' || pt.seat?.id === 'swing' ? 1 : .35; swing.rotation.x = Math.sin(swingT * 1.35) * .030 * sw;
      if (hug && pn > hug.end) { hug = null; pairOff?.(); pairOff = null; pairKey = ''; for (const r of roles) { by[r].ch.play('idle'); by[r].ch.setEmotion('happy', 2); } }
      for (const a of [me, pt]) { a.mv = 0; if (hug) continue; if (a.act && pn > a.until) { a.act = null; a.ch.play('idle'); } }
      if (!hug) {
        isTick(me, dt); isTick(pt, dt); if (joy) surus(dt); if (me.tgt) step(me, dt);
        if (here && rx) { // partner canlı
          const o = rx, s = o.s ? (o.s[0] === 'swing' ? swingSeat(o.s[1]) : (() => { const it = B.items.get(o.s[0]); return it ? B.seats(it)[o.s[1]] : null; })()) : null;
          if (s) { if (!pt.seat || pt.seat.id !== s.id || pt.seat.i !== s.i) { if (pt.seat) detach(pt); sit(pt, s); } } else { if (pt.seat) { detach(pt); pt.x = o.x; pt.z = o.z; } const d = Math.hypot(o.x - pt.x, o.z - pt.z); if (d > 6) { pt.x = o.x; pt.z = o.z; } if (d > .05) { const sp = Math.max(WALK, d * 5), k = Math.min(d, sp * dt), ux = (o.x - pt.x) / d, uz = (o.z - pt.z) / d; pt.x += ux * k; pt.z += uz * k; pt.yaw = dampAngle(pt.yaw, Math.atan2(ux, uz), 9, dt); pt.mv = 1; pt.act = null; pt.ch.play(sp > 2.6 ? 'run' : 'walk', { speed: Math.min(sp, RUN) / CK }); } else { pt.yaw = dampAngle(pt.yaw, o.r, 6, dt); if (pt.ch.anim === 'walk' || pt.ch.anim === 'run') pt.ch.play('idle'); if (o.a && o.n !== pt.n) { pt.n = o.n; act(pt, o.a, 3.2); } } }
        } else { away(now); if (pt.tgt) step(pt, dt); }
        ctx.state('p', { x: +me.x.toFixed(2), z: +me.z.toFixed(2), y: +(me.y || 0).toFixed(2), r: +me.yaw.toFixed(2), s: me.seat ? [me.seat.id, me.seat.i] : 0, a: me.act || 0, n: me.n || 0 });
      } else ctx.state('p', { x: +me.x.toFixed(2), z: +me.z.toFixed(2), r: 0, s: 0, a: 0, n: me.n || 0 });
      pairing(); place(me); place(pt); const near = Math.hypot(me.x - pt.x, me.z - pt.z) < 3.4 && !hug && pairKey === ''; me.ch.setLook(near ? pt.ch.bone('head') : null); pt.ch.setLook(near ? me.ch.bone('head') : null); if (!here && pt.seat && !pairKey && pt.ch.emotion === 'neutral') pt.ch.setEmotion('calm', 6); me.ch.update(dt); pt.ch.update(dt);
    },
    left() { rx = null; birak(pt); if (Math.hypot(pt.x, pt.z) > 9) { if (pt.seat) detach(pt); pt.x = other === 'A' ? -.45 : .45; pt.z = -.4; pt.gy = pt.y = 0; awaySeg = -1; } }, dispose() { me.ch.dispose(); pt.ch.dispose(); },
  };
  for (const r of roles) by[r].sig = lookSig(r); { const i = other === 'A' ? 0 : 1; sit(pt, swingSeat(i)); } void TREE; void SWING; return api;
}
