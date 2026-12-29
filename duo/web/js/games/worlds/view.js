// Görüntü: tek sahne, iki karakter, yankılar, ikizler, kamera, partnerin hâlesi (öteki boyut), parçacıklar, final.
import { THREE, createStage, createParticles, dust, glowSprite, blobShadow, loadTexture } from '../../shared/gfx3d.js';
import { loadChibi, createChibi } from '../../shared/chibi.js';
import { lookFor } from '../../shared/looks.js';
import { lookOf } from '../../shared/items.js';
import { store } from '../../core/store.js';
import { rng, clamp, smooth } from '../../core/util.js';
import { loadKit } from './kit.js';
import { C } from './mat.js';
import { LOOKS } from './looks.js';
import { Scene, lensRing, HUE } from './scene.js';
const dress = (r, avatar, kind) => store.get('isl/look/' + r) ? lookOf(store, r, avatar) : lookFor(kind, 'gezgin'); // mağazadan giyinildiyse o kıyafet
const KIND = { can: 'boy', deniz: 'boy', elif: 'girl', mira: 'girl' }, CS = .84, opp = r => r === 'A' ? 'B' : 'A', damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

export async function createView(ctx, L, world) {
  const me = ctx.role, you = opp(me), HF = 33, stage = createStage(ctx, { hfov: HF, bloom: .5, shadows: true, tone: 'soft', saturation: 1.08, contrast: .10, vignette: .25, far: 170 }), { scene, camera, quality } = stage, look = LOOKS[world]; camera.near = 4; camera.updateProjectionMatrix();
  const [kit, tex] = await Promise.all([loadKit(), loadTexture(new URL('../../../assets/games/worlds/detail.webp', import.meta.url).href, { srgb: false, repeat: 1 }), loadChibi()]);
  const lens = { value: new THREE.Vector4(0, 0, 0, 0) }, push = new THREE.Vector3(99, 0, 99), S = await new Scene({ stage, L, look, kit, tex, lens, me, world, rng: rng(ctx.level * 131 + 7), push }).build(), U = S.U;
  const sd = S.look2[me].sunDir, sun = stage.sun({ pos: new THREE.Vector3(...sd).normalize().multiplyScalar(18).toArray(), size: 9, color: '#fff', intensity: 1, map: 1536, bias: -.0008, normalBias: .03 }), ring = lensRing(stage, U);
  const P = createParticles(stage, { max: 420, map: 'spark' }), G = createParticles(stage, { max: 200, map: 'glow' }), Sm = createParticles(stage, { max: 120, map: 'smoke', additive: false }), Hs = createParticles(stage, { max: 60, map: 'heart' }), motes = dust(stage, { count: Math.round(60 * quality.detail), box: [12, 16, 6], size: .055, colors: look[me].dust, intensity: me === 'A' ? 1.1 : 1.7 });
  // ---------- karakterler ----------
  const DAY = { A: ['#03318c', '#0b8df0', '#c4f4ff'], B: ['#7a0c56', '#ff2aa6', '#ffd6ee'] };
  const holo = (ch, r) => { const m = ch.material; if (me === 'A') { m.fragmentShader = m.fragmentShader.replace('float a=.46+', 'float a=.93+').replace('c2*smoothstep(.62,.98,f)*1.0', 'c2*smoothstep(.55,.95,f)*.45'); ['c0', 'c1', 'c2'].forEach((k, i) => m.uniforms[k].value.set(DAY[r][i])); } else m.fragmentShader = m.fragmentShader.replace('float a=.46+', 'float a=.66+'); m.uniforms.uVis = { value: 1 }; m.fragmentShader = m.fragmentShader.replace('uniform float uGlow;', 'uniform float uGlow,uVis;').replace('vec4(c*uGlow,a)', 'vec4(c*uGlow,a*uVis)'); };
  const make = r => { const kind = KIND[ctx.players[r].avatar] || (r === 'A' ? 'boy' : 'girl'), ch = createChibi({ ...dress(r, ctx.players[r].avatar, kind), holo: r === 'A' ? 'cyan' : 'pink' }); ch.group.scale.setScalar(CS); holo(ch, r); scene.add(ch.group); ch.group.traverse(o => { if (o.isSkinnedMesh && o.material.colorWrite === false) Object.assign(o.material, { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 6 }); }); return ch; };
  const act = {}; for (const r of [me, you]) { const ch = make(r), g = glowSprite({ color: HUE[r], size: 1.9, opacity: .3 }), sh = blobShadow({ size: .85, opacity: r === me ? .5 : .32 }); scene.add(g, sh); act[r] = { ch, g, sh, p: new THREE.Vector3(), f: 1, a: 1, st: '', k: 1, sq: 0, trail: 0, hold: 0 }; }
  const ghosts = {}; if (L.echo || L.mirror.length) for (const r of [me, you]) { const list = []; if (L.echo) list.push('echo'); if (L.mirror.length) list.push('twin'); for (const k of list) { const ch = make(r); ch.group.visible = false; ch.material.uniforms.uGlow.value = .6; ghosts[k + r] = { ch, k: 0, f: 1, a: 1, x: 0, r, kind: k, st: '' }; } }
  // ---------- atış yayı ----------
  const dots = Array.from({ length: 13 }, (_, i) => { const s = glowSprite({ color: '#ffe0a0', size: .34 - i * .012, opacity: .9 }); s.visible = false; s.renderOrder = 25; scene.add(s); return s; });
  // ---------- kamera ----------
  const cam = { x: 0, y: 0, d: 17, first: true, intro: 0, look: 0, sh: 0, fin: 0, nx: 0, ny: 0, nt: 0 }, V = new THREE.Vector3(), O = {};
  function camera_(dt, w, inp) {
    const a = act[me].p, b = act[you].p, k = cam.first ? 99 : 1; cam.look = damp(cam.look, clamp((w.c.vx || 0) * .32, -1.8, 1.8), 1.8, dt); let x = a.x + cam.look, y = a.y + .9, d = 16.2; const dx = b.x - a.x, dy = b.y - a.y, far = Math.max(Math.abs(dx) * 1.0, Math.abs(dy) * .52); if (w.p.on && far < 15) { const q = clamp((far - 3.6) / 7); d += q * 5.6; x += clamp(dx, -9, 9) * .3 * clamp(far / 3); y += clamp(dy, -8, 8) * .3; }
    if (cam.nt > 0) { cam.nt -= dt; const q = smooth(clamp(cam.nt * 2)); x += (cam.nx - x) * q * .7; y += (cam.ny - y) * q * .7; } if (L.boss && w.S('bs') && w.S('bs')[0] < L.boss.hits.length) { d = Math.max(d, 19.6); x += ((L.boss.x0 + L.boss.x1) / 2 - x) * .25; y += (L.boss.floor + 4 - y) * .55; } for (const c of L.chase) if (w.chaseAt(c, w.t) !== null) { d = Math.max(d, 19.5); if (c.dir === 'up') y += 1.6; else x += 1.1; }
    d += cam.intro * 9; const vw = d * Math.tan(THREE.MathUtils.degToRad(HF / 2)), lim = vw - 3.2; if (L.W > lim * 2 + 1) x = clamp(x, lim, L.W - lim); else x = L.W / 2 + (x - L.W / 2) * .35; y = Math.max(y, 2.4);
    cam.x = damp(cam.x, x, 4.2 * k, dt); cam.y = damp(cam.y, y, (a.y < cam.y - 2 ? 6 : 3.2) * k, dt); cam.d = damp(cam.d, d, 2.2 * k, dt); cam.first = false; let X = cam.x, Y = cam.y, D = cam.d; if (cam.fin > 0) { const f = cam.fin; X += (fin.c.x - X) * f; Y += (fin.c.y + 1.1 - Y) * f; D += (9.2 - D) * f; }
    const lift = D * .125, low = D * (.075 - .05 * cam.fin); camera.position.set(X + Math.sin(stage.time * .13) * .1, Y - low + lift, D); camera.lookAt(X, Y - low, 0);
  }
  // ---------- hâle ----------
  const Z = { mode: 'split', s: .5, r: 0, big: 0 };
  function lensT(dt, w) {
    const W = stage.width, H = stage.height, k = stage.composer.w / W, o = lens.value; ring.material.uniforms.uS.value = Math.max(.8, k); let vis = true;
    if (Z.mode === 'split') { const side = me === 'A' ? 1 : -1, X = side > 0 ? Z.s : 1 - Z.s, R = 30 * W; o.set((X * W + side * R) * k, H * .5 * k, R * k, 0); vis = Z.s < 1.05; if (!vis) o.z = 0; ring.material.uniforms.uK.value = vis ? 1 : 0; }
    else { const p = act[you].p; stage.toScreen(V.set(p.x, p.y + .55, 0), O); const px = O.scale, inn = w.p.on && O.x > -80 && O.x < W + 80 && O.y > -80 && O.y < H + 80, near = Math.hypot(act[me].p.x - p.x, act[me].p.y - p.y), g = inn ? px * (1.35 + .5 * smooth(clamp((near - 1) / 3)) + Z.big * 2.2) : 0; Z.big = damp(Z.big, 0, .8, dt); Z.r = damp(Z.r, g, 6, dt); vis = Z.r > 4; o.set(O.x * k, (H - O.y) * k, vis ? Z.r * k : 0, 3.2 * k); ring.material.uniforms.uK.value = clamp(Z.r / 60) * .75; }
    ring.visible = vis;
  }
  // ---------- beden ----------
  const land = (x, y) => { for (let q = Math.floor(y + .05); q >= Math.max(-1, y - 7); q--) { if (q < 0) break; const c = L.t[q * L.W + clamp(Math.floor(x), 0, L.W - 1)]; if (c && c !== 7 && c !== 8 && c !== 9 && c !== 10) return q + 1; } return -99; };
  function body(r, s, dt, w) {
    const a = act[r], ch = a.ch, dead = s.mode === 'dead', held = s.mode === 'held'; if (!fin.on) a.p.set(s.x, s.y, 0); if (Math.abs(s.vx) > .4 && !held) a.f = Math.sign(s.vx); else a.f = s.f || a.f; a.a = damp(a.a, a.f, 14, dt); const air = !s.g && !held; const st = dead ? 'dead' : held ? 'held' : air ? s.vy > .5 ? 'up' : 'fall' : Math.abs(s.vx) > .6 ? 'run' : 'idle';
    if (!fin.on) { if (st !== a.st) { if (st === 'up') { if (a.st !== 'fall' || s.vy > 5) { ch.play('jump', { height: 0, restart: true, speed: .9 }); if (a.st !== 'held') a.sq = .28; } } else if (st === 'held') { ch.play('sit', { fade: .12 }); ch.setEmotion('happy', 1.5); } else if (st === 'dead') { ch.setEmotion('surprised', 1); } else if (st === 'fall') { if (a.st !== 'up') ch.play('jump', { height: 0, restart: true, speed: .7 }); } else { if (a.st === 'fall' || a.st === 'up') { a.sq = -.26; if (r === me || Math.abs(a.p.x - act[me].p.x) < 9) puff(a.p, 5); } } a.st = st; }
      if (a.hold > 0) a.hold -= dt; else if (st === 'run') ch.play('run', { speed: Math.abs(s.vx) / CS }); else if (st === 'idle') ch.play('idle'); }
    const load = s.hold; if (load && !fin.on) { V.set(a.p.x - .3, a.p.y + 1.22, .12); ch.reach('L', V.clone()); V.x += .6; ch.reach('R', V.clone()); a.load = 1; } else if (a.load) { a.load = 0; ch.reach('L', null); ch.reach('R', null); }
    a.k = damp(a.k, dead ? 0 : 1, dead ? 9 : 10, dt); a.sq = damp(a.sq, 0, 9, dt); const g = ch.group; g.visible = a.k > .04; g.position.copy(a.p); g.position.z = r === me ? .06 : -.02; g.rotation.y = fin.on ? a.fa : a.a * 1.18; const q = 1 + a.sq + (air ? clamp(s.vy * .008, -.05, .09) : 0); g.scale.set(CS * a.k / Math.sqrt(q), CS * q * (.4 + .6 * a.k), CS * a.k / Math.sqrt(q)); ch.material.uniforms.uGlow.value = (r === me ? 1.14 : 1) * (.2 + .8 * a.k); ch.update(dt);
    const gy = s.g ? a.p.y : land(a.p.x, a.p.y), hgt = a.p.y - gy; a.sh.visible = gy > -50 && !dead && hgt < 6 && !held; a.sh.position.set(a.p.x, gy + .02, .05); a.sh.scale.setScalar(clamp(1 - hgt * .12, .35, 1)); a.g.position.set(a.p.x, a.p.y + .55, -.15); a.g.material.opacity = .34 * a.k; if (a.gw > 0) { a.gw -= dt; a.g.material.opacity += a.gw; }
    if (st === 'run' && s.g && (a.trail -= dt) < 0) { a.trail = .16; puff(a.p, 1, .6); } if (s.flew && air && Math.random() < dt * 30) G.emit({ pos: V.set(a.p.x, a.p.y + .5, 0), count: 1, color: HUE[r], speed: [0, .3], size: [.25, .5], life: [.3, .6], drag: 2, jitter: .15 });
  }
  function ghost(dt, w, t) {
    for (const k in ghosts) { const q = ghosts[k], own = q.r === me; let s = null; if (q.kind === 'echo') { const e = w.echoAt(own ? w.hist : w.phist, t); if (e) s = [e[0], e[1], e[2]]; } else { const c = own ? w.c : w.p, m = (own ? c.mode === 'ok' : w.p.on) && w.twin(c); if (m) s = [m[0], m[1], c.g]; } const g = q.ch.group; q.k = damp(q.k, s ? 1 : 0, 6, dt); g.visible = q.k > .03; if (!g.visible) { q.px = null; continue; } if (s) { const vx = q.px == null ? 0 : (s[0] - q.px) / Math.max(.001, dt), dy = q.py == null ? 0 : s[1] - q.py; q.px = s[0]; q.py = s[1]; q.v = damp(q.v || 0, vx, 12, dt); if (Math.abs(q.v) > .5) q.f = Math.sign(q.v); q.a = damp(q.a, q.f, 12, dt); if (!s[2]) { if (q.st !== 'j') { q.st = 'j'; q.ch.play('jump', { height: 0, restart: true, speed: .9 }); } } else if (Math.abs(q.v) > .6) { q.st = 'r'; q.ch.play('run', { speed: Math.abs(q.v) / CS }); } else { q.st = 'i'; q.ch.play('idle'); } g.position.set(s[0], s[1], -.12); g.rotation.y = q.a * 1.18; } q.ch.material.uniforms.uGlow.value = (.62 + .14 * Math.sin(stage.time * 5)) * q.k; q.ch.material.uniforms.uVis.value = .62 * q.k; q.ch.update(dt); }
  }
  // ---------- final: iki dünya tek dünya olur ----------
  const fin = { on: 0, t: 0, g: 0, c: new THREE.Vector3() }, GOLD = C('#ffe0a0'), dGlow = glowSprite({ color: '#ffd27a', size: 7, opacity: 0, intensity: 1 }), dRing = new THREE.Mesh(new THREE.TorusGeometry(1.35, .03, 8, 72), new THREE.MeshBasicMaterial({ color: C('#ffd27a').multiplyScalar(1.7), transparent: true, opacity: 0, depthWrite: false })); dGlow.visible = dRing.visible = false; scene.add(dGlow, dRing);
  const heart = (p, n = 14) => Hs.emit({ pos: p, count: n, colors: ['#ff8fc4', '#ffb3d9', '#8fe9ff', '#ffd27a'], speed: [.6, 1.8], dir: [0, 1, 0], spread: .8, size: [.14, .3], life: [1, 2], gravity: -.4, drag: 1.4, grow: .6 });
  function finale(dt) {
    fin.t += dt; const t = fin.t, a = act.A, b = act.B, c = fin.c, up = smooth(clamp(t / 1.2)), k = smooth(clamp((t - 1.3) / .85)); cam.fin = smooth(clamp(t / 1.5)); Z.mode = 'split'; Z.s = .5 + (1 - smooth(clamp((t - .1) / 1.1))) * .6;
    for (const [q, s] of [[a, -1], [b, 1]]) { q.p.set(c.x + s * (1.05 - .85 * k), c.y, .4); if (up < 1) { q.p.lerpVectors(q.from, q.p, up); q.p.y += Math.sin(up * Math.PI) * .9; } q.fa = -s * Math.PI / 2 * .92; }
    if (!fin.w && t > 1.25) { fin.w = 1; a.ch.play('walk', { speed: .9 }); b.ch.play('walk', { speed: .9 }); } if (t > 2.1 && !fin.h) { fin.h = 1; a.ch.play('hug'); b.ch.play('hug'); V.copy(c).setY(c.y + 1); P.success(V, 1.8); heart(V); dRing.visible = dGlow.visible = true; }
    if (fin.h) { const g = 1 - Math.exp(-3 * dt); fin.g += (1 - fin.g) * g; ring.material.uniforms.uA.value.lerp(GOLD, g); ring.material.uniforms.uB.value.lerp(GOLD, g); dRing.position.set(c.x, c.y + .9, -.3); dRing.rotation.z = t; dRing.scale.setScalar(.8 + .25 * fin.g); dRing.material.opacity = fin.g * .75; dGlow.position.set(c.x, c.y + .9, -.6); dGlow.material.opacity = fin.g * .34; if (Math.random() < dt * 6) heart(V.copy(c).setY(c.y + 1.1), 1); }
  }
  const puff = (p, n = 6, s = 1) => Sm.emit({ pos: p, count: n, color: me === 'A' ? '#d8cbb0' : '#8a86b8', speed: [.3 * s, .9 * s], dir: [0, .4, 0], spread: 1, size: [.16 * s, .34 * s], life: [.3, .6], drag: 2.5, jitter: .2, grow: 1.8 });
  const peer = { x: 0, y: 0, vx: 0, vy: 0, f: 1, g: true, mode: 'ok', hold: null };
  const api = {
    stage, S, act, cam, Z, P, G, heart, puff, ghosts, lensOf: lens,
    /** w: World, t: ortak saat, aim: taşıma sırasında nişan [x,y] */
    frame(dt, w, t, aim) {
      if (fin.on) finale(dt); const c = w.c, p = w.p; body(me, c, dt, w); Object.assign(peer, { x: p.x, y: p.y, vx: p.vx, vy: p.vy, f: p.f, g: p.g || !!(p.mode === 'held'), mode: p.on ? p.mode : 'dead', hold: p.hold }); body(you, peer, dt, w); ghost(dt, w, t); push.set(c.x, 0, c.y); const near = fin.on ? 1 : smooth(clamp((Math.hypot(p.x - c.x, p.y - c.y) - .2) / .7)); act[you].ch.material.uniforms.uVis.value = .45 + .55 * near;
      camera_(dt, w); S.update(dt, t, w, camera); sun.follow(V.set(cam.x, cam.y, 0)); motes.position.set(cam.x, cam.y - 2, 0); lensT(dt, w); const ar = aim && c.hold && c.mode === 'ok' ? w.arc(aim, c.hold === 'P') : null; dots.forEach((s, i) => { s.visible = !!ar; if (!ar) return; const u = .07 + i * .058, dn = aim[1] < -.5; s.position.set(c.x + (dn ? c.f * .85 * Math.min(1, i / 4) : c.f * .25 + ar[0] * u), c.y + (dn ? 1.3 - i * .1 : 1.55 + ar[1] * u - 14 * u * u), .3); s.material.opacity = .95 - i * .055; }); stage.render(dt);
    },
    screen(p, dy = .6) { return stage.toScreen(V.set(p.x, p.y + dy, 0), O); },
    /** Ekran noktası → oyun düzlemi */ world(x, y) { V.set(x / stage.width * 2 - 1, 1 - y / stage.height * 2, .5).unproject(camera); const c = camera.position, k = c.z / Math.max(.001, c.z - V.z); return [c.x + (V.x - c.x) * k, c.y + (V.y - c.y) * k]; },
    /** Uzaktaki bir olayı kısa süre göster */ glimpse(x, y, sec = 1.2) { const a = act[me].p; if (Math.hypot(x - a.x, (y - a.y) * .6) < 5) return; cam.nx = a.x + clamp(x - a.x, -7, 7); cam.ny = a.y + clamp(y - a.y, -5, 5); cam.nt = sec; },
    burst(x, y, col, n = 18, o = {}) { P.emit({ pos: V.set(x, y, .2), count: n, color: col, speed: [.6, 2.8], size: [.07, .2], life: [.4, .9], gravity: 1.8, drag: 1.8, jitter: .2, ...o }); }, puffAt(x, y, n = 6, s = 1) { puff(V.set(x, y, .3), n, s); }, glowAt(x, y, col, n = 6, o = {}) { G.emit({ pos: V.set(x, y, .2), count: n, color: col, speed: [.2, .9], size: [.25, .6], life: [.4, .9], drag: 2, jitter: .4, ...o }); },
    /** Ölüm: beden ışığa dağılır */ pop(r, why) { const p = act[r].p; P.emit({ pos: V.set(p.x, p.y + .5, .2), count: 44, colors: [HUE[r], '#ffffff', why === 'T' ? '#b8ff5a' : why === 'S' ? '#ff5cb8' : why === 'laser' ? '#ffd27a' : HUE[r]], speed: [1.2, 5], size: [.08, .26], life: [.5, 1.1], gravity: 3, drag: 1.6, jitter: .25 }); G.emit({ pos: V, count: 7, color: HUE[r], speed: [.3, 1.4], size: [.5, 1.2], life: [.25, .55], drag: 2, jitter: .2 }); if (r === me) stage.shake(.55, .35); },
    spawn(r) { const p = act[r].p; G.emit({ pos: V.set(p.x, p.y + .5, .2), count: 10, color: HUE[r], speed: [.2, .9], size: [.3, .8], life: [.4, .8], drag: 2, jitter: .3 }); act[r].gw = .7; Z.big = r === you ? 0 : Z.big; }, cheer(r, n = 'cheer', s = 1) { act[r].hold = s; act[r].ch.play(n, { restart: true }); }, emo(r, e, s = 2) { act[r].ch.setEmotion(e, s); },
    split(k) { Z.mode = 'split'; Z.s = .5 + .65 * k; }, unsplit() { Z.mode = 'lens'; Z.r = 0; }, reveal() { Z.big = 1; },
    finale(c) { fin.on = 1; fin.t = 0; fin.c.copy(c); for (const r of 'AB') { const x = act[r]; x.hold = 99; x.k = Math.max(x.k, .5); x.from = x.p.clone(); x.fa = x.a * 1.18; x.ch.play('jump', { height: 0, restart: true }); x.ch.setEmotion('love'); } }, get finOn() { return fin.on; },
    async warm() { const vis = []; scene.traverse(o => { if (!o.visible) { vis.push(o); o.visible = true; } }); camera.position.set(8, 6, 18); camera.lookAt(8, 4, 0); await stage.warm(); vis.forEach(o => { o.visible = false; }); },
    dispose() { for (const r in act) act[r].ch.dispose(); for (const k in ghosts) ghosts[k].ch.dispose(); stage.dispose(); },
  }; return api;
}
