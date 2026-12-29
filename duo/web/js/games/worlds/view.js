// İki boyutlu dünyanın çizimi: iki Dim, karakterler, kamera, yarık (mercek), efektler, final.
import { THREE, createStage, createParticles, dust, glowSprite, blobShadow, loadTexture } from '../../shared/gfx3d.js';
import { loadChibi, createChibi } from '../../shared/chibi.js';
import { lookFor } from '../../shared/looks.js';
import { lookOf } from '../../shared/items.js';
import { store } from '../../core/store.js';
const dress = (r, avatar, kind) => store.get('isl/look/' + r) ? lookOf(store, r, avatar) : lookFor(kind, 'gezgin'); // mağazadan giyinildiyse o kıyafet
import { rng, clamp, smooth } from '../../core/util.js';
import { SOLID, DIRS, other } from './logic.js';
import { busyCells } from './terrain.js';
import { loadKit } from './kit.js';
import { lensRing, LENS, C } from './mat.js';
import { LOOKS } from './looks.js';
import { Dim } from './scene.js';
import { dropIcons } from './icons.js';
const KIND = { can: 'boy', deniz: 'boy', elif: 'girl', mira: 'girl' }, HUE = { A: '#6fe4ff', B: '#ff8fd2' }, CS = .94;
/** Taş döşenecek hücreler: başlangıçtan geçide ve düzeneklere giden en kısa yollar */
function paths(L, d, busy) { const D = L.dims[d], W = L.W, ok = c => c >= 0 && c < L.N && (D.h[c] >= 0 || busy.has(c)) && !(D.ch[c] && L.objs[D.ch[c]].t === 'block'), prev = new Map([[L.start[d], -1]]), q = [L.start[d]], out = new Set(); for (let i = 0; i < q.length; i++) { const c = q[i], o = D.ch[c] && L.objs[D.ch[c]]; if (o && SOLID.has(o.t)) continue; for (const [dx, dy] of DIRS) for (const k of [1, 2]) { const x = c % W + dx * k, y = (c / W | 0) + dy * k, n = y * W + x; if (x < 0 || y < 0 || x >= W || y >= L.H || !ok(n) || prev.has(n)) continue; if (k === 2 && ok((y - dy) * W + x - dx)) continue; prev.set(n, c); q.push(n); } } for (const c of q) { const o = D.ch[c] && L.objs[D.ch[c]]; if (!o || o.t === 'block') continue; for (let p = c; p >= 0; p = prev.get(p)) if (D.h[p] >= 0) out.add(p); } return out; }

export async function createView(ctx, L, sim, { world }) {
  const me = ctx.role, you = other(me), stage = createStage(ctx, { hfov: 37, bloom: .5, shadows: true, tone: 'soft', saturation: 1.08, contrast: .10, vignette: .25, far: 150 }), { scene, camera, quality } = stage, R = rng(ctx.level * 977 + 13), look = LOOKS[world];
  const [kit, tex] = await Promise.all([loadKit(), loadTexture(new URL('../../../assets/games/worlds/detail.webp', import.meta.url).href, { srgb: false, repeat: 1 }), loadChibi()]);
  const lens = { value: new THREE.Vector4(0, 0, 0, 0) }, push = new THREE.Vector3(99, 0, 99), D = {};
  for (const d of [me, you]) { const busy = busyCells(L, d); D[d] = await new Dim({ stage, L, d, kit, tex, lens, look: look[d], own: d === me, rng: rng(ctx.level * 131 + (d === 'A' ? 1 : 2)), path: paths(L, d, busy), world, push: d === me ? push : new THREE.Vector3(99, 0, 99) }).build(); await new Promise(r => setTimeout(r)); }
  const own = D[me], oth = D[you], patch = o => o.traverse(m => { const t = m.material; if (!t || t.uniforms || t.userData.lens) return; t.userData.lens = 1; oth.group.getObjectById(m.id) ? oth.lensHide(m) : own.lensHide(m); }); patch(own.group); patch(oth.group);
  if (own.starsM) { const m = own.starsM.material; Object.assign(m.uniforms, { uLens: lens, uSide: own.U.uSide, uT: own.U.uT }); m.fragmentShader = m.fragmentShader.replace('void main(){', 'uniform float uT; ' + LENS + ' void main(){ lens();'); }
  const sun = stage.sun({ pos: new THREE.Vector3(...look[me].sunDir).normalize().multiplyScalar(16).toArray(), size: 8.5, color: '#fff', intensity: 1, map: 1536, bias: -.0008, normalBias: .03 }); const ring = lensRing(stage, own.U);
  const P = createParticles(stage, { max: 420, map: 'spark' }), G = createParticles(stage, { max: 160, map: 'glow' }), S = createParticles(stage, { max: 120, map: 'smoke', additive: false }), motes = dust(stage, { count: Math.round(70 * quality.detail), box: [13, 7, 15], size: .055, colors: look[me].dust, intensity: me === 'A' ? 1.1 : 1.7 });
  // ---------- karakterler ----------
  // Gündüz boyutunda hologram zeminde erimesin: daha dolgun gövde, daha doygun renk
  const DAY = { A: ['#063f96', '#12a6f0', '#dcfbff'], B: ['#86105f', '#ff3db0', '#ffe2f4'] }, body3 = (ch, r) => { const m = ch.material; if (me === 'A') { m.fragmentShader = m.fragmentShader.replace('float a=.46+', 'float a=.80+').replace('c2*smoothstep(.62,.98,f)*1.0', 'c2*smoothstep(.55,.95,f)*1.5'); ['c0', 'c1', 'c2'].forEach((k, i) => m.uniforms[k].value.set(DAY[r][i])); } else m.fragmentShader = m.fragmentShader.replace('float a=.46+', 'float a=.56+'); m.uniforms.uVis = { value: 1 }; m.fragmentShader = m.fragmentShader.replace('uniform float uGlow;', 'uniform float uGlow,uVis;').replace('vec4(c*uGlow,a)', 'vec4(c*uGlow,a*uVis)'); };
  const act = {}; for (const r of [me, you]) { const kind = KIND[ctx.players[r].avatar] || (r === 'A' ? 'boy' : 'girl'), ch = createChibi({ ...dress(r, ctx.players[r].avatar, kind), holo: r === 'A' ? 'cyan' : 'pink' }); ch.group.scale.setScalar(CS); body3(ch, r); scene.add(ch.group); const g = glowSprite({ color: HUE[r], size: 1.7, opacity: .26 }), sh = blobShadow({ size: .95, opacity: r === me ? .5 : .3 }), halo = new THREE.Mesh(new THREE.RingGeometry(.33, .38, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: C(HUE[r]).multiplyScalar(1.6), transparent: true, opacity: .75, depthWrite: false })); halo.renderOrder = 6; scene.add(g, sh, halo); act[r] = { ch, g, sh, halo, p: new THREE.Vector3(), f: Math.PI, v: 0, st: 'on', y0: 0, k: 1, hand: new THREE.Vector3() }; }
  const echoes = {}; if (Object.values(L.objs).some(o => o.t === 'echo')) for (const r of 'AB') { const kind = KIND[ctx.players[r].avatar] || (r === 'A' ? 'boy' : 'girl'), ch = createChibi({ ...dress(r, ctx.players[r].avatar, kind), holo: r === 'A' ? 'cyan' : 'pink' }); ch.group.scale.setScalar(CS); ch.material.uniforms.uGlow.value = .55; ch.group.visible = false; scene.add(ch.group); echoes[r] = { ch, k: 0, cell: 0 }; }
  // ---------- ipucu feneri ----------
  const beacon = new THREE.Group(), bm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: own.U.uT, uK: { value: 0 }, uA: { value: C('#ffd27a') } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform vec3 uA; uniform float uT,uK; void main(){ float y=1.-u.y; float r=smoothstep(.85,1.,sin((u.y*4.-uT*.9)*6.283)); gl_FragColor=vec4(uA*(y*y*.7+r*y*.7)*uK,1.); }' }); beacon.add(new THREE.Mesh(new THREE.CylinderGeometry(.46, .52, 2.4, 32, 1, true).translate(0, 1.2, 0), bm)); beacon.children[0].renderOrder = 12; beacon.visible = false; scene.add(beacon); let bk = 0, bt = 0;
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(.16, .3, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: C('#ffd27a').multiplyScalar(1.5), transparent: true })); beacon.add(arrow);
  // ---------- kamera ----------
  const cam = { p: new THREE.Vector3(), l: new THREE.Vector3(), t: new THREE.Vector3(), first: true, n: new THREE.Vector3(), nt: 0, intro: 1, wide: 0, fin: 0, peek: 0 }, V = new THREE.Vector3(), V2 = new THREE.Vector3(), mid = new THREE.Vector3(0, 0, 0);
  const at = (c, d = me) => { const q = sim.center(c, d); return new THREE.Vector3(q.x, q.y, q.z); };
  function camera_(dt) {
    const b = act[me].p, k = cam.first ? 1 : 1 - Math.exp(-5 * dt); V.copy(b); if (cam.nt > 0) { cam.nt -= dt; V2.copy(cam.n).sub(V).setY(0); const l = V2.length(); if (l > .01) V.addScaledVector(V2, Math.min(.42, 1.9 / l) * clamp(cam.nt / .5)); }
    // Yarık partnere açıldıysa ve duruyorsan kamera ona doğru süzülür
    cam.peek += ((Z.on && Z.user && !Z.drag && act[me].v < .3 ? 1 : 0) - cam.peek) * (1 - Math.exp(-4 * dt)); if (cam.peek > .01) V.lerp(act[you].p, cam.peek * .82); V.x = clamp(V.x * .86, -L.W * .42, L.W * .42); cam.t.lerp(V, k); const w = cam.intro, f = cam.fin;
    const dist = 1 + w * .75 + cam.wide * .35, h = 5.35 * dist, z = 6.3 * dist; V.copy(cam.t); if (w > 0) V.lerp(mid, w * .8); if (f > 0) V.lerp(fin.c, f); cam.first = false;
    camera.position.set(V.x * 1 + Math.sin(stage.time * .13) * .08 + w * .8 * (me === 'A' ? 1 : -1), V.y + THREE.MathUtils.lerp(h, 2.15, f), V.z + THREE.MathUtils.lerp(z, 5.9, f)); V2.set(V.x, V.y + THREE.MathUtils.lerp(.35 - w * 1.4, .72, f), V.z - THREE.MathUtils.lerp(3.35 - w * 1.2, 0, f)); camera.lookAt(V2);
  }
  // ---------- yarık ----------
  const Z = { mode: 'split', x: .5, y: .42, r: 0, on: false, t: 0, tx: 0, ty: 0, hold: 0, sx: .5, goal: 1.15, want: null };
  function lensT(dt) {
    const W = stage.width, H = stage.height, k = stage.composer.w / W, o = lens.value; let vis = true; ring.material.uniforms.uS.value = Math.max(.8, k);
    if (Z.mode === 'split') { const s = Z.sx, side = me === 'A' ? 1 : -1, X = side > 0 ? s : 1 - s, Rr = 30 * W; o.set((X * W + side * Rr) * k, H * .5 * k, Rr * k, 0); vis = s < 1.05; ring.material.uniforms.uK.value = vis ? 1 : 0; if (!vis) o.z = 0; }
    else { if (Z.hold > 0) { Z.hold -= dt; if (Z.hold <= 0 && !Z.user) Z.on = false; } if (Z.want && !Z.drag) { stage.toScreen(Z.want(), V2o); if (!V2o.behind) { Z.tx = clamp(V2o.x, W * .22, W * .78); Z.ty = clamp(V2o.y, H * .30, H * .64); } } const g = Z.on ? Z.user ? Math.min(W * .42, 190) : Math.min(W * .36, 160) : 0; Z.r += (g - Z.r) * (1 - Math.exp(-(Z.on ? 7 : 9) * dt)); Z.x += (Z.tx - Z.x) * (1 - Math.exp(-9 * dt)); Z.y += (Z.ty - Z.y) * (1 - Math.exp(-9 * dt)); vis = Z.r > 3; o.set(Z.x * k, (H - Z.y) * k, vis ? Z.r * k : 0, 4.5 * k); ring.material.uniforms.uK.value = clamp(Z.r / 40); }
    if (oth.group.visible !== vis) oth.show(vis); ring.visible = vis;
  } const V2o = {};
  const fin = { on: 0, t: 0, g: 0, c: new THREE.Vector3() };
  // ---------- kare ----------
  function body(r, s, dt, solid) {
    const a = act[r], ch = a.ch, fall = s.st === 'fall', sp = s.st === 'spawn'; a.v = s.v; if (!fin.on) { a.p.set(s.x, s.y, s.z); a.f += Math.atan2(Math.sin(s.f - a.f), Math.cos(s.f - a.f)) * (1 - Math.exp(-14 * dt)); }
    if (!fin.on) { if (s.st === 'hop' && a.st !== 'hop') ch.play('jump', { height: 0, restart: true }); else if (fall && a.st !== 'fall') { ch.play('wave', { emotion: false }); ch.setEmotion('surprised', 1.2); } else if (s.st !== 'hop' && !fall && !a.hold) { if (s.v > 1.7) { ch.play('run', { speed: s.v / CS }); } else if (s.v > .25) ch.play('walk', { speed: s.v / CS }); else ch.play('idle'); } a.st = s.st; }
    if (a.hold > 0) a.hold -= dt; else a.hold = 0; a.k += ((sp || fall ? 0 : 1) - a.k) * (1 - Math.exp(-(fall ? 3 : 7) * dt)); if (sp && s.age > .25) a.k = clamp((s.age - .25) / .5); const g = ch.group; g.position.copy(a.p); g.rotation.y = a.f; g.scale.set(CS * (.35 + .65 * a.k), CS * (1.5 - .5 * a.k), CS * (.35 + .65 * a.k)); ch.material.uniforms.uGlow.value = (r === me ? 1.12 : .95) * (.15 + .85 * a.k); g.visible = a.k > .04; ch.update(dt);
    const gy = solid; a.sh.position.set(a.p.x, gy + .02, a.p.z); a.sh.visible = gy > -5 && !fall; a.halo.position.set(a.p.x, gy + .035, a.p.z); a.halo.visible = a.sh.visible; a.halo.scale.setScalar(1 + Math.sin(stage.time * 3) * .05); a.g.position.set(a.p.x, a.p.y + .7, a.p.z); a.g.material.opacity = .24 * a.k; a.hand.set(a.p.x, a.p.y + 1.72, a.p.z);
  }
  /** Partner üst üste gelince saydamlaşır: kendi karakterin hep seçilir */
  function ghost() {
    const a = act[you], b = act[me], q = fin.on ? 1 : smooth(clamp((Math.hypot(a.p.x - b.p.x, a.p.z - b.p.z, (a.p.y - b.p.y) * .5) - .35) / .85)), k = .16 + .84 * q; near = q; a.ch.material.uniforms.uVis.value = k; a.halo.material.opacity = .75 * q; a.g.material.opacity *= q; a.sh.material.opacity = .3 * q; for (const m of a.ch.group.children) if (m.material && m.material.colorWrite === false) m.visible = q > .6;
  }
  let near = 1;
  const hands = { A: act.A.hand, B: act.B.hand };
  function frame(dt, meS, youS) {
    const t = stage.time; if (fin.on) finale(dt); const gy = meS.st === 'hop' || meS.st === 'fall' ? Math.min(meS.y, act[me].sh.position.y - .02) : meS.y; body(me, meS, dt, gy); body(you, youS, dt, youS.st === 'hop' ? act[you].sh.position.y - .02 : youS.y);
    for (const r in echoes) { const e = echoes[r], ch = sim.S.e[r], c = ch ? L.objs[ch].cells[r][0] : -1; e.k += ((c >= 0 ? 1 : 0) - e.k) * (1 - Math.exp(-6 * dt)); if (c >= 0 && e.cell !== c) { e.cell = c; e.k = 0; const q = at(c, r); e.ch.group.position.copy(q); e.ch.group.rotation.y = act[r].f; } e.ch.group.visible = e.k > .03; if (e.ch.group.visible) { e.ch.group.scale.set(CS * e.k, CS, CS * e.k); e.ch.material.uniforms.uGlow.value = .5 + .14 * Math.sin(t * 5); e.ch.update(dt * .4); } }
    ghost(); push.set(act[me].p.x, act[me].p.z, act[me].p.y); own.U.uWho.value.set(act[me].p.x, act[me].p.y + .7, act[me].p.z, fin.on || cam.intro > .3 ? 0 : 1); oth.U.uWho.value.copy(own.U.uWho.value); own.update(dt, t, sim, hands); oth.update(dt, t, sim, hands); camera_(dt); sun.follow(cam.t); motes.position.set(cam.t.x, cam.t.y, cam.t.z - 1.5); lensT(dt);
    bt -= dt; bk += ((bt > 0 ? 1 : 0) - bk) * (1 - Math.exp(-5 * dt)); beacon.visible = bk > .02; bm.uniforms.uK.value = bk; arrow.position.y = 2.15 + Math.sin(t * 4) * .1; arrow.rotation.y = t * 2; arrow.material.opacity = bk;
    stage.render(dt);
  }
  // ---------- final: iki dünya tek dünya olur ----------
  /* İkisi de geçitten süzülüp gökyüzündeki ortak taşa çıkar: duvar, ağaç, kapı araya giremez; taşın yarısı gündüz, yarısı gece */
  const deck = [own, oth].map(d => { const m = d.part('platp', { cast: false }); m.visible = false; m.scale.set(1.75, 1.1, 1.75); return m; }), dGlow = glowSprite({ color: '#ffd27a', size: 6.5, opacity: 0, intensity: 1 }), dRing = new THREE.Mesh(new THREE.TorusGeometry(1.5, .03, 8, 72).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: C('#ffd27a').multiplyScalar(1.7), transparent: true, opacity: 0, depthWrite: false })), GOLD = C('#ffe0a0'); dGlow.visible = dRing.visible = false; scene.add(dGlow, dRing);
  function finale(dt) {
    fin.t += dt; const t = fin.t, a = act.A, b = act.B, c = fin.c, up = smooth(clamp(t / 1.5)), k = smooth(clamp((t - 1.5) / .95)); cam.fin = smooth(clamp(t / 1.7)); Z.sx = .5 + (1 - smooth(clamp(t / 1.2))) * .6;
    for (const [q, s] of [[a, -1], [b, 1]]) { q.p.set(c.x + s * (1.02 - .81 * k), c.y, c.z); if (up < 1) { q.p.lerpVectors(q.from, q.p, up); q.p.y += Math.sin(up * Math.PI) * 1.1; } q.f = -s * Math.PI / 2; q.halo.visible = false; }
    deck.forEach(m => { m.position.set(c.x, c.y - .02 - (1 - up) * 1.6 + Math.sin(t * 1.5) * .0, c.z); }); dRing.position.set(c.x, c.y - .16, c.z); dGlow.position.set(c.x, c.y + .8, c.z - .6);
    if (up < 1 && Math.random() < dt * 26) { G.emit({ pos: a.p, count: 1, color: HUE.A, speed: [.1, .5], size: [.2, .5], life: [.4, .9], drag: 2, jitter: .3 }); G.emit({ pos: b.p, count: 1, color: HUE.B, speed: [.1, .5], size: [.2, .5], life: [.4, .9], drag: 2, jitter: .3 }); }
    if (!fin.w && t > 1.45) { fin.w = 1; a.ch.play('walk', { speed: .9 }); b.ch.play('walk', { speed: .9 }); }
    if (t > 2.4 && !fin.h) { fin.h = 1; a.ch.play('hug'); b.ch.play('hug'); V.copy(c).setY(c.y + 1); P.success(V, 1.8); heart(V); dRing.visible = dGlow.visible = true; }
    if (fin.h) { const g = 1 - Math.exp(-3 * dt); fin.g += (1 - fin.g) * g; ring.material.uniforms.uA.value.lerp(GOLD, g); ring.material.uniforms.uB.value.lerp(GOLD, g); dRing.material.opacity = fin.g * (.8 + .2 * Math.sin(t * 3)); dGlow.material.opacity = fin.g * .34; if (Math.random() < dt * 6) heart(V.copy(c).setY(c.y + 1.1), 1); }
  }
  const Hs = createParticles(stage, { max: 60, map: 'heart' }); const heart = (p, n = 14) => Hs.emit({ pos: p, count: n, colors: ['#ff8fc4', '#ffb3d9', '#8fe9ff', '#ffd27a'], speed: [.6, 1.8], dir: [0, 1, 0], spread: .8, size: [.14, .3], life: [1, 2], gravity: -.4, drag: 1.4, grow: .6 });
  const api = {
    stage, D, act, sim, Z, cam, own, oth, frame, at, P, echoes,
    /** Bölünmüş ekranı kendi boyutuna kaydır: k 0 (ortada) → 1 (yalnız kendi dünyam) */ split(k) { Z.mode = 'split'; Z.sx = .5 + .65 * k; }, unsplit() { Z.mode = 'lens'; Z.r = 0; Z.on = false; Z.x = Z.tx = stage.width / 2; Z.y = Z.ty = stage.height * .42; },
    toggleLens(where) { Z.user = Z.on = !(Z.on && Z.user); Z.hold = 0; Z.drag = false; if (Z.on) { Z.want = where; Z.big = 0; } return Z.on; }, moveLens(x, y) { if (!Z.on) return false; Z.drag = true; Z.user = true; Z.tx = x; Z.ty = Math.max(90, y - 30); return true; }, closeLens() { Z.on = Z.user = false; }, get lensOn() { return Z.on; }, get near() { return near; },
    /** Öteki boyutta olan bir şeyi kısa süre göster */ glimpse(c, d, sec = 2) { const p = at(c, d); p.y += .4; if (d !== me && !(Z.on && Z.user)) { Z.on = true; Z.user = false; Z.drag = false; Z.hold = sec; Z.want = () => p; } cam.n.copy(p); cam.nt = Math.max(cam.nt, sec); },
    beacon(c, d, sec = 6, col) { const q = at(c, d); beacon.position.copy(q); bt = sec; bm.uniforms.uA.value.set(col || HUE[d]); if (d !== me) api.glimpse(c, d, Math.min(sec, 3)); }, beaconOff() { bt = 0; },
    reach(r, c, d) { const p = at(c, d); p.y += .9; const ch = act[r].ch; ch.reach('R', p); ctx.after(420, () => ch.reach('R', null)); }, cheer(r, n = 'cheer', s = 1.2) { act[r].hold = s; act[r].ch.play(n); },
    burst(p, col, n = 18, o = {}) { P.emit({ pos: p, count: n, color: col, speed: [.6, 2.6], size: [.07, .2], life: [.4, .9], gravity: 1.4, drag: 1.8, jitter: .25, ...o }); }, glow(p, col, n = 6, o = {}) { G.emit({ pos: p, count: n, color: col, speed: [.2, .8], size: [.25, .6], life: [.4, .9], drag: 2, jitter: .5, ...o }); }, puff(p, n = 6) { S.emit({ pos: p, count: n, color: me === 'A' ? '#d8cbb0' : '#8a86b8', speed: [.3, .9], dir: [0, .4, 0], spread: 1, size: [.18, .36], life: [.35, .7], drag: 2.5, jitter: .25, grow: 1.8 }); },
    finale(c) { const q = at(c, me); fin.on = 1; fin.t = 0; fin.c.set(q.x, q.y + 5.4, q.z + 1.2); Z.mode = 'split'; beacon.visible = false; oth.show(true); deck.forEach(m => { m.visible = true; }); for (const r of 'AB') { const x = act[r]; x.hold = 99; x.k = 1; x.from = x.p.clone(); x.ch.play('jump', { height: 0, restart: true }); x.ch.setEmotion('love'); } },
    async warm() { const m = Z.mode; Z.mode = 'split'; Z.sx = .5; for (const r in echoes) echoes[r].ch.group.visible = true; beacon.visible = true; const vis = []; scene.traverse(o => { if (!o.visible) { vis.push(o); o.visible = true; } }); await stage.warm(); vis.forEach(o => { o.visible = false; }); Z.mode = m; },
    dispose() { fin.on = 0; for (const r in act) act[r].ch.dispose(); for (const r in echoes) echoes[r].ch.dispose(); stage.dispose(); dropIcons(); },
  }; return api;
}
