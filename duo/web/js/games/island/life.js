// Adanın gündelik hayatı: ortak sandık, dilek fenerleri, sinema perdesi, evcil dostlar, araba.
import { THREE, createParticles } from '../../shared/gfx3d.js';
import { rng, dayKey, hash, clamp, uid } from '../../core/util.js';
import { coupleSeed } from '../../core/session.js';
import { streak } from '../../core/progress.js';
import { blobs } from '../../core/store.js';
import { ITEMS, itemById, layout, carShared } from '../../shared/items.js';
import { loadCar, createCar } from '../race/carmodel.js';
import { sadele } from './ayrinti.js';
import { geoOf, mergeGeo } from './pack.js';
import { DECK_Y } from './builder.js';
import { createPet } from './pets.js';

const V = THREE.Vector3, v = new V(); export const CHEST = [1.02, DECK_Y, 1.18, -.42, .66];
export function createLife(ctx, stage, world, B, P, M, S, actors) {
  const { scene } = stage, low = stage.quality.low, on = new Set(), role = ctx.role, other = ctx.partnerRole;
  const hearts = createParticles(stage, { max: 120, map: 'heart', additive: false, intensity: 1 }), sparks = createParticles(stage, { max: 260, map: 'spark' }), notes = createParticles(stage, { max: 40, map: 'glow', intensity: 1.3 });
  const love = (p, n = 9) => hearts.emit({ pos: p, count: n, colors: ['#ff7fae', '#ffb0cc', '#ff5f95', '#ffd27a'], speed: [.35, .95], dir: [0, 1, 0], spread: .7, size: [.09, .19], life: [1, 1.9], gravity: -.25, drag: 1.2, spin: .4, grow: .7, jitter: .25 });

  // ── sandık ──
  const lid = new THREE.Mesh(geoOf(P.sandik.s, 1), M.solid), lp = new THREE.Group(); { const b = P.sandik.bones[1]; lid.geometry.setAttribute('position', lid.geometry.attributes.position.clone()); lid.geometry.translate(-b[0], -b[1], -b[2]); lid.castShadow = true; lp.position.set(...b); const g = new THREE.Group(); g.position.set(CHEST[0], CHEST[1], CHEST[2]); g.rotation.y = CHEST[3]; g.scale.setScalar(CHEST[4]); lp.add(lid); g.add(lp); scene.add(g); } const chestPos = new V(CHEST[0], CHEST[1] + .4, CHEST[2]); let open = 0, openT = 0, bob = 0;
  const day = () => dayKey(), key = r => `isl/ch/${day()}/${r}`, total = () => 120 + Math.min(10, streak().n) * 8;
  function giftOf() { const r = rng('hediye' + coupleSeed() + day()), L = ITEMS.filter(i => i.price >= 60 && i.price <= 260 && i.lv <= S.level.level + 1 && i.cat !== 'dost'), own = new Set(layout(S).map(i => i.t)), N = L.filter(i => !own.has(i.id)); return r.pick(N.length > 3 ? N : L); }
  const chest = {
    pos: chestPos, total, /** 'hazir' | 'cagri' (partner dokundu) | 'bekliyor' (ben dokundum) | 'acildi' */
    get state() { const m = S.get(key(role), null), t = S.get(key(other), null); if (m && m.s !== 'tap') return 'acildi'; if (m) return 'bekliyor'; return t && t.s !== 'solo' ? 'cagri' : 'hazir'; },
    get mine() { return S.get(key(role), null); },
    tap() { if (S.get(key(role), null)) return chest.check(); S.set(key(role), { s: 'tap', at: Date.now() }); lp.rotation.x = -.12; ctx.audio.sfx('tick'); return chest.check(); },
    check() { const m = S.get(key(role), null), t = S.get(key(other), null); if (m?.s !== 'tap' || !t) return null; return t.s === 'solo' ? claim(false) : claim(true); },
    solo() { if (S.get(key(role), null)?.s !== 'tap') return null; return chest.check() || claim(false); },
    show(sec = 6) { open = 1; openT = sec; sparks.emit({ pos: chestPos, count: 46, colors: ['#ffd27a', '#fff3cf', '#ff8fc4', '#6fdcf5'], speed: [1, 3], dir: [0, 1, 0], spread: .55, size: [.06, .17], life: [.7, 1.6], gravity: 2 }); love(chestPos, 12); },
  };
  function claim(duo) { const T = total(), n = Math.round(T / (duo ? 2 : 4)); let gift = null; S.set(key(role), { s: duo ? 'done' : 'solo', n, at: Date.now() }); S.earn(n); S.inc(`day/${day()}/hearts`, n); if (duo) { const k = 'isl/i/g-' + day(), ex = S.get(k, null); gift = ex ? itemById(ex.t) : giftOf(); if (gift && !ex) S.set(k, { t: gift.id }); } chest.show(); return { duo, n, T, gift }; }

  // ── dilek fenerleri ──
  const N = 16, lg = mergeGeo([{ g: P.dilek.s, m: new THREE.Matrix4() }]), lanterns = new THREE.InstancedMesh(lg, M.solid, N); lanterns.frustumCulled = false; lanterns.count = 0; scene.add(lanterns);
  let W = []; const lm = new THREE.Matrix4(), lq = new THREE.Quaternion(), le = new THREE.Euler();
  const spot = id => { const r = rng(id); return { x: (r() - .5) * 15, y: 5.6 + r() * 4.5, z: -11 - r() * 9, p: r() * 6.28 }; };
  function loadWishes() { const L = S.list('isl/wish/').sort((a, b) => b.v.at - a.v.at).slice(0, N); const old = new Map(W.map(w => [w.id, w])); W = L.map(e => old.get(e.id) || { id: e.id, ...e.v, ...{ s: spot(e.id) }, up: null }); lanterns.count = W.length; }
  function launchWish(id, from) { loadWishes(); const w = W.find(q => q.id === id); if (w) { w.up = { t: 0, x: from.x, y: from.y, z: from.z }; sparks.emit({ pos: from, count: 18, color: '#ffd27a', speed: [.4, 1.4], size: [.05, .12], life: [.6, 1.2], gravity: -.4 }); } }
  const wishes = { get list() { return W; }, launch: launchWish, load: loadWishes, make(text) { const id = uid(8); S.set('isl/wish/' + id, { t: text, by: ctx.me.name, r: role, at: Date.now() }); const p = actors.head(actors.me, new V()); launchWish(id, p); ctx.send('wish', { id, p: [p.x, p.y, p.z] }); return id; },
    pick(x, y) { const o = {}; let best = null, bd = 34; for (const w of W) if (w.at3) { stage.toScreen(w.at3, o); const d = Math.hypot(o.x - x, o.y - y); if (!o.behind && d < bd) { bd = d; best = w; } } return best; } };
  ctx.on('wish', o => { if (o?.id && Array.isArray(o.p)) { launchWish(o.id, new V(...o.p)); ctx.audio.sfx('magic', { vol: .7 }); } });

  // ── sinema ──
  const cv = document.createElement('canvas'); cv.width = 768; cv.height = 452; const cx = cv.getContext('2d'), ct = new THREE.CanvasTexture(cv); ct.colorSpace = THREE.SRGBColorSpace; ct.generateMipmaps = false; ct.minFilter = THREE.LinearFilter; const scrM = new THREE.MeshBasicMaterial({ map: ct }); let film = [], shown = null, cur = null, prev = null, fade = 1, pics = new Map(), slide = null, manual = null;
  const loadPic = async s => { if (!pics.has(s.id)) { pics.set(s.id, null); try { const src = s.photo ? await blobs.get(s.photo) : s.art; if (!src) { pics.delete(s.id); s.bad = 1; return null; } const im = new Image(); im.src = src; await im.decode(); pics.set(s.id, im); if (pics.size > 8) for (const k of pics.keys()) { if (k !== s.id && k !== cur?.id && k !== prev?.id) { pics.delete(k); break; } } } catch { s.bad = 1; pics.delete(s.id); return null; } } return pics.get(s.id); };
  function loadFilm() { film = S.list('album/').filter(e => e.v.photo).map(e => ({ id: e.id, photo: e.v.photo, title: e.v.title || 'Bir anımız', day: e.v.day, at: e.v.at || e.t })).sort((a, b) => a.at - b.at).slice(-40); film = film.filter(f => !f.bad); if (!film.length) film = [['island', 'Filminiz burada başlayacak'], ['race', 'Birlikte bir yolculuk'], ['stars', 'Aynı gökyüzü altında'], ['worlds', 'Başka dünyalarda']].map(([g, t]) => ({ id: 'art-' + g, art: `assets/art/worlds/${g}.webp`, title: t, empty: 1 })); }
  function frame(im, s, a, zoom) { const W0 = cv.width, H0 = cv.height; cx.globalAlpha = a; cx.fillStyle = '#0d0a1a'; cx.fillRect(0, 0, W0, H0); if (im) { const k = Math.max(W0 / im.width, H0 / im.height) * zoom, w = im.width * k, hh = im.height * k; if (im.height > im.width * 1.05) { cx.filter = 'blur(14px) brightness(.55)'; cx.drawImage(im, (W0 - w) / 2, (H0 - hh) / 2, w, hh); cx.filter = 'none'; const k2 = Math.min(W0 / im.width, H0 / im.height) * zoom; cx.drawImage(im, (W0 - im.width * k2) / 2, (H0 - im.height * k2) / 2, im.width * k2, im.height * k2); } else cx.drawImage(im, (W0 - w) / 2, (H0 - hh) * .42, w, hh); } const g = cx.createLinearGradient(0, H0 * .68, 0, H0); g.addColorStop(0, 'rgba(10,6,24,0)'); g.addColorStop(1, 'rgba(10,6,24,.82)'); cx.fillStyle = g; cx.fillRect(0, H0 * .68, W0, H0 * .32); cx.fillStyle = '#fff6ea'; cx.textAlign = 'center'; let fs = 40; cx.font = `700 ${fs}px "Baloo 2"`; while (cx.measureText(s.title).width > W0 - 70 && fs > 20) cx.font = `700 ${--fs}px "Baloo 2"`; cx.fillText(s.title, W0 / 2, H0 - 34); cx.globalAlpha = 1; }
  let drawT = 0; function filmTick(dt, now) {
    if (!film.length) loadFilm(); const i = manual != null ? ((manual % film.length) + film.length) % film.length : Math.floor(now / 7000) % film.length, s = film[i]; if (s !== slide) { slide = s; loadPic(s).then(im => { if (slide !== s) return; if (!im) { film = film.filter(f => !f.bad); if (!film.length) loadFilm(); return; } prev = cur; cur = s; fade = 0; }); const n = film[(i + 1) % film.length]; if (n) loadPic(n); }
    if ((drawT -= dt) > 0 || !cur) return; drawT = fade < 1 ? .05 : .4; fade = Math.min(1, fade + .07); const z = 1.02 + (now % 7000) / 7000 * .05; if (fade < 1 && prev && pics.get(prev.id)) frame(pics.get(prev.id), prev, 1, 1.07); frame(pics.get(cur.id), cur, prev ? fade : 1, z); ct.needsUpdate = true; api.onSlide?.(cur, film);
  }

  // ── nesnelere bağlı canlı parçalar ──
  let carGeo = null, carNode = null; loadCar().then(g => { carGeo = g; for (const o of B.items.values()) if (o.d.m === 'araba') B.refreshDyn(o.id); }).catch(() => {});
  B.onDyn = (o, n) => {
    if (o.d.cat === 'dost') { const pet = createPet(o, P, M, env); scene.add(pet.g); n.pet = pet; n.g.add(new THREE.Object3D()); on.add(pet); n.off = () => { on.delete(pet); scene.remove(pet.g); pet.dispose(); }; }
    if (o.p.scr) { const [w, h0, y0] = o.p.scr, m = new THREE.Mesh(new THREE.PlaneGeometry(w, h0), scrM); m.position.set(0, y0 + h0 / 2, .012); n.g.add(m); scrM.color.setScalar(1.05); }
    if (o.p.car && carGeo) { const c = createCar(carGeo, carShared(S), '#ffb870'); c.group.scale.setScalar(.47); c.group.position.set(...o.p.car); c.group.rotation.y = 2.5; c.update(0, {}); c.group.traverse(m => { if (m.isMesh) { m.castShadow = true; m.geometry = m.geometry.clone(); m.frustumCulled = true; sadele(m, [.008, .022, .05], 3).catch(() => {}); } }); n.g.add(c.group); carNode = c; n.fx.push(dt => { const y = c.group.visible = stage.camera.position.lengthSq() < 1700; if (y) c.update(dt * .3, {}); }); }
  };
  const env = { groundY: B.groundY, inland: world.inland, obstacles: () => B.obstacles, players: () => [actors.me, actors.pt], fx(k, p) { v.copy(p); v.y += .5; if (k === 'z') notes.emit({ pos: v, count: 1, color: '#bcd0ff', speed: [.15, .3], dir: [.3, 1, 0], spread: .3, size: [.05, .09], life: [1.6, 2.4], drag: .4 }); else { notes.emit({ pos: v, count: 3, colors: ['#ffd27a', '#8fe2f8'], speed: [.2, .5], dir: [0, 1, 0], spread: .5, size: [.05, .09], life: [1, 1.6], drag: .5 }); if (Math.hypot(actors.me.x - p.x, actors.me.z - p.z) < 5) voice('bird', .10); } } };
  function voice(k, vol = .3) { const T = (f, d, t = 'sine', a = .01, w = 0, vv = 1) => ctx.after(w * 1000, () => ctx.audio.tone({ freq: f, type: t, dur: d, vol: vol * vv, attack: a, release: d * .7 })); if (k === 'bird') { T(2300, .07); T(2750, .06, 'sine', .01, .10); T(2500, .10, 'sine', .01, .19); } else if (k === 'cat') { T(520, .10, 'triangle', .03); T(690, .16, 'triangle', .02, .09); T(560, .14, 'triangle', .02, .23); } else if (k === 'dog') { T(300, .07, 'sawtooth', .005, 0, .45); T(330, .08, 'sawtooth', .005, .20, .45); } else if (k === 'duck') { T(410, .08, 'sawtooth', .01, 0, .35); T(380, .10, 'sawtooth', .01, .16, .35); } else if (k === 'bun') { T(980, .05); T(1180, .05, 'sine', .01, .09); } else { T(240, .16, 'sine', .04); T(300, .20, 'sine', .04, .16); } }
  const pets = { get all() { return [...on]; }, pet(p, quiet) { p.pet(); love(p.pos, 7); voice(p.kind, quiet ? .15 : .3); if (!quiet) { ctx.haptic.tap(); ctx.send('pet', p.id); } }, pick(x, y) { const o = {}; let best = null, bd = 40; for (const p of on) { v.copy(p.pos); v.y += p.height * .5; stage.toScreen(v, o); const d = Math.hypot(o.x - x, o.y - y), r = Math.max(26, p.height * o.scale * .62); if (!o.behind && d < r && d < bd) { bd = d; best = p; } } return best; } };
  ctx.on('pet', id => { for (const p of on) if (p.id === id) pets.pet(p, true); });

  const api = {
    chest, wishes, pets, love, sparks, hearts, voice, loadFilm, get film() { return film; }, get slide() { return cur; }, cine(d) { if (d == null) { manual = null; return; } const n = film.length; manual = ((manual ?? film.indexOf(cur)) + d + n) % n; }, onSlide: null,
    skin() { carNode?.mat.setSkin(carShared(S)); },
    tick(dt, now, t) {
      if (openT > 0 && (openT -= dt) <= 0) open = chest.state === 'acildi' ? .32 : 0; const st = chest.state; if (openT <= 0) open = st === 'acildi' ? .28 : 0; bob += dt; const wob = st === 'cagri' || st === 'hazir' ? Math.max(0, Math.sin(bob * 1.9)) ** 14 * -.10 : 0; lp.rotation.x += ((-open * 1.75 + wob) - lp.rotation.x) * (1 - Math.exp(-7 * dt)); if (st !== 'acildi' && Math.random() < dt * 1.6) sparks.emit({ pos: chestPos, count: 1, color: '#ffd27a', speed: [.1, .3], dir: [0, 1, 0], size: [.05, .10], life: [.8, 1.5], gravity: -.2, jitter: .5 });
      for (const p of on) p.update(dt, now); for (let i = 0; i < W.length; i++) { const w = W[i], s = w.s, a = w.at3 ||= new V(), bx = s.x + Math.sin(t * .11 + s.p) * .9, by = s.y + Math.sin(t * .23 + s.p * 2) * .35, bz = s.z; if (w.up) { w.up.t += dt / 11; const k = clamp(w.up.t), e = k * k * (3 - 2 * k), y = 1 - (1 - k) ** 1.6; a.set(w.up.x + (bx - w.up.x) * e + Math.sin(t * .9) * .25 * (1 - k) * k * 4, w.up.y + (by - w.up.y) * y, w.up.z + (bz - w.up.z) * e); if (k >= 1) w.up = null; } else a.set(bx, by, bz); lm.compose(a, lq.setFromEuler(le.set(Math.sin(t * .6 + s.p) * .06, t * .1 + s.p, Math.cos(t * .5 + s.p) * .06)), v.setScalar(w.up ? .8 + .2 * w.up.t : 1)); lanterns.setMatrixAt(i, lm); } if (W.length) lanterns.instanceMatrix.needsUpdate = true;
      filmTick(dt, now);
    },
    dispose() { for (const p of on) p.dispose(); ct.dispose(); },
  };
  loadWishes(); loadFilm(); void low; void hash; void itemById; return api;
}
