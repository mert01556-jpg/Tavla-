p='actors.js'; s=open(p).read()
def R(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
R("import { route } from './path.js';\n","")
R("import { TREE } from './world.js';","import { TREE } from './world.js';\nimport { geoOf } from './pack.js';")
R("v = new V(), WALK = 1.9;","v = new V(), v3 = new V(), WALK = 1.9, RUN = 4.1;")
R("export function createActors(ctx, stage, world, B, S, swing) {","/** carp: yürünebilir dünya (carp.js). aletler: {ad: model} elde tutulan aletler, M: malzemeler */\nexport function createActors(ctx, stage, world, B, S, swing, carp, { aletler, M }) {")
i=s.index("  function resolve(a) {"); j=s.index("  function detach(a) {")
s=s[:i]+"""  function resolve(a) { const q = a === me ? pt : me; if (a === me && !q.seat && !hug && Math.abs((q.y || 0) - (a.y || 0)) < 1) { const dx = a.x - q.x, dz = a.z - q.z, d = Math.hypot(dx, dz); if (d < .6) { const k = d > 1e-3 ? (.6 - d) / d : 0; const p = { x: a.x + (k ? dx * k : .6), z: a.z + dz * k }; if (carp.zemin(p.x, p.z, a.y) != null) { a.x = p.x; a.z = p.z; } } } carp.it(a, a.y || 0); }
"""+s[j:]
R("a.path = route(a.x, a.z, x, z, free);","a.path = carp.yol(a.x, a.z, x, z); if (!a.path.length) { a.tgt = null; a.path = null; a.then = null; then?.(); return; } a.kos = Math.hypot(x - a.x, z - a.z) > 5.5;")
R("a.yaw = a.ch.group.rotation.y; }\n  function go","a.yaw = a.ch.group.rotation.y; a.y = carp.zemin(a.x, a.z) ?? 0; }\n  function go")
i=s.index("  const free = (x, z)"); j=s.index("  function step(a, dt)"); s=s[:i]+s[j:]
R("st = Math.min(d, WALK * dt), px = a.x, pz = a.z; a.x += ux * st; a.z += uz * st; resolve(a); a.yaw","sp = a.kos ? RUN * .82 : WALK, st = Math.min(d, sp * dt), px = a.x, pz = a.z; carp.yuru(a, ux * st, uz * st); a.yaw")
R("a.ch.play('walk', { speed: WALK / CK }); a.mv = 1;\n  }","a.ch.play(a.kos ? 'run' : 'walk', { speed: sp / CK }); a.mv = 1;\n  }\n"+"""  // — kumanda kolu —
  let joy = null; function surus(dt) { if (hug || (me.is && me.is.kilit)) return; const m = Math.min(1, Math.hypot(joy.x, joy.z)); if (m < .12) { if (me.surer) { me.surer = false; if (!me.act) me.ch.play('idle'); } return; } if (me.seat) detach(me); me.tgt = me.path = me.then = null; if (me.act) { me.act = null; } const sp = m < .55 ? WALK * (.6 + m * .7) : RUN * (.62 + m * .38), ux = joy.x / Math.hypot(joy.x, joy.z), uz = joy.z / Math.hypot(joy.x, joy.z), px = me.x, pz = me.z; const ok = carp.yuru(me, ux * sp * dt, uz * sp * dt); resolve(me); me.yaw = dampAngle(me.yaw, Math.atan2(ux, uz), 11, dt); me.surer = true; me.mv = 1; const ger = Math.hypot(me.x - px, me.z - pz) / Math.max(dt, .001); me.ch.play(ger > 2.4 ? 'run' : 'walk', { speed: Math.max(1, ok ? ger : sp * .5) / CK }); }
  // — elde alet —
  const AG = {}; function aletMesh(n) { if (!AG[n]) { const m = AG[n] = new THREE.Mesh(geoOf(aletler[n].s), M.solid); m.castShadow = true; m.frustumCulled = false; } return AG[n].clone(); }
  /** a karakteri n aletini kullanır. o: {sure, vur(), bitti(), dok:'savur'|'dok'} */
  function alet(a, n, o = {}) { birak(a); const w = a.is = { n, t: 0, sure: o.sure || .52, dok: n === 'sulama', o, m: n ? aletMesh(n) : null, kilit: o.kilit ?? true }; if (w.m) { w.m.scale.setScalar(CK * 1.12); scene.add(w.m); } a.tgt = a.path = null; a.act = null; a.ch.play('idle', { fade: .1 }); a.ch.reach('R', () => w.el || (w.el = elHedef(a, w))); return w; }
  const elHedef = (a, w) => { const k = Math.min(1, w.t / w.sure), s = Math.sin(a.yaw), c = Math.cos(a.yaw); let f, h; if (w.dok) { f = .42; h = .98; } else if (!w.n) { const q = Math.sin(k * Math.PI); f = .30 + q * .22; h = .95 - q * .5; } else { const e = k < .45 ? k / .45 : 1 - (k - .45) / .55; f = .32 + .20 * (1 - e); h = .80 + .72 * (k < .45 ? e : e * e); w.aci = k < .45 ? 1.0 + e * 1.0 : 2.0 - (1 - e * e) * 2.25; } return v3.set(a.x + s * f * CK - c * .16, a.y + h * CK, a.z + c * f * CK + s * .16).clone(); };
  function birak(a) { const w = a.is; if (!w) return; a.is = null; w.m && scene.remove(w.m); a.ch.reach('R', null); }
  function isTick(a, dt) { const w = a.is; if (!w) return; w.t += dt; w.el = elHedef(a, w); if (!w.vurdu && w.t > w.sure * (w.dok ? .3 : .62)) { w.vurdu = 1; w.o.vur?.(); } if (w.m) { const hb = a.ch.bone('handR'); if (hb) hb.getWorldPosition(w.m.position); const ac = w.dok ? (Math.min(1, w.t / .22) * .75) : (w.aci ?? 1); w.m.rotation.set(0, 0, 0); w.m.rotation.order = 'YXZ'; if (w.dok) { w.m.rotation.y = a.yaw - Math.PI / 2; w.m.rotation.z = -ac * (w.t < w.sure * .8 ? 1 : Math.max(0, (w.sure - w.t) / (w.sure * .2))); } else { w.m.rotation.y = a.yaw - Math.PI / 2; w.m.rotation.z = ac - Math.PI / 2; } } if (w.t >= w.sure) { const f = w.o.bitti; birak(a); f?.(); } }
""")
R("  let rx = null; ctx.onState('p', o => { rx = o; });","  let rx = null; ctx.onState('p', o => { rx = o; }); ctx.on('alet', o => { if (o && !pt.seat && (!o.n || aletler[o.n])) { pt.yaw = o.r ?? pt.yaw; alet(pt, o.n, { sure: o.s, vur: () => api.partnerVurdu?.(o) }); } });")
R("const y = B.groundY(a.x, a.z); a.y = a.mv ? damp(a.y || y, y, 12, .03) : y; if (Math.abs(a.y - y) > .4) a.y = y; g.position.set","const y = a.gy = carp.zemin(a.x, a.z, a === pt && rx?.y != null ? rx.y + .3 : (a.gy ?? a.y ?? 0) + .05) ?? a.y ?? 0; a.y = damp(a.y ?? y, y, a.y > y + .5 ? 7 : 16, .03); if (Math.abs(a.y - y) < .004 || Math.abs(a.y - y) > 6) a.y = y; g.position.set")
R("go: (x, z, f) => go(me, x, z, f),","go: (x, z, f) => go(me, x, z, f), set joy(o) { joy = o; if (!o && me.surer) { me.surer = false; me.ch.play('idle'); } }, get joy() { return joy; }, alet: (n, o) => { ctx.send('alet', { n, r: +me.yaw.toFixed(2), s: o?.sure, h: o?.h }); return alet(me, n, o); }, birak: () => birak(me), partnerVurdu: null, isinla(x, z, yaw) { if (me.seat) detach(me); me.tgt = me.path = me.then = me.act = null; me.x = x; me.z = z; me.gy = undefined; me.y = carp.zemin(x, z) ?? 0; me.gy = me.y; if (yaw != null) me.yaw = yaw; me.ch.play('idle'); },")
R("if (!a.seat) resolve(a); } },","if (!a.seat && Math.hypot(a.x, a.z) < 16) resolve(a); } },")
R("        if (me.tgt) step(me, dt);","        isTick(me, dt); isTick(pt, dt); if (joy) surus(dt); if (me.tgt) step(me, dt);")
R("const d = Math.hypot(o.x - pt.x, o.z - pt.z); if (d > 3) {","const d = Math.hypot(o.x - pt.x, o.z - pt.z); if (d > 6) {")
R("const k = Math.min(d, Math.max(WALK, d * 3.4) * dt), ux","const sp = Math.max(WALK, d * 5), k = Math.min(d, sp * dt), ux")
R("pt.ch.play('walk', { speed: WALK / CK }); } else {","pt.ch.play(sp > 2.6 ? 'run' : 'walk', { speed: Math.min(sp, RUN) / CK }); } else {")
R("if (pt.ch.anim === 'walk') pt.ch.play('idle');","if (pt.ch.anim === 'walk' || pt.ch.anim === 'run') pt.ch.play('idle');")
R("r: +me.yaw.toFixed(2), s: me.seat ?","y: +(me.y || 0).toFixed(2), r: +me.yaw.toFixed(2), s: me.seat ?")
R("left() { rx = null; },","left() { rx = null; birak(pt); if (Math.hypot(pt.x, pt.z) > 9) { if (pt.seat) detach(pt); pt.x = other === 'A' ? -.45 : .45; pt.z = -.4; pt.gy = pt.y = 0; awaySeg = -1; } },")
R("a.y = 0; return; }","a.y = 0; a.gy = 0; return; }")
s=s.replace("a.ch.play('idle'); f?.(); }","a.ch.play('idle'); a.gy = undefined; f?.(); }",1)
open(p,'w').write(s)
