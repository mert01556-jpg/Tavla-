// Rüya Adası: çiftin ortak evi. Kalıcı her şey ortak kasada (store) durur; canlı imleç ve konumlar ctx.state ile akar.
import { THREE, createStage } from '../../shared/gfx3d.js';
import { loadChibi } from '../../shared/chibi.js';
import { h, clamp, damp, dayKey } from '../../core/util.js';
import { store as S } from '../../core/store.js';
import { layout, itemById } from '../../shared/items.js';
import { loadPack, createMaterials, mergeGeo } from './pack.js';
import { createWorld, STAGES, stageOf } from './world.js';
import { createBuilder, SWING } from './builder.js';
import { createActors } from './actors.js';
import { createLife, CHEST } from './life.js';
import { createHud } from './hud.js';
import { css } from './thumbs.js';
import { toast } from '../../core/ui.js';
import { gameById } from '../registry.js';
import { pName, pEk } from '../../screens/sh-lib.js';
import { upcoming } from '../../screens/lf-dates.js';
import { extras, weatherOf } from './special.js';

const V = THREE.Vector3, GAMES_LV = (g) => () => globalThis.__duo.app.go('levels', { game: g });
function create(ctx) {
  css(); const role = ctx.role, other = ctx.partnerRole; let stage, world, fill, P, M, B, A, L, hud, ready = false, dead = false, started = false; const off = [], v = new V(), v2 = new V();
  const router = () => globalThis.__duo?.app, leaveTo = f => { ctx.quit(); f(); };

  // ───────── kamera ─────────
  const HERO = { f: [0, 1.86, -1.0], d: 7.5, yaw: 0, p: -.012, up: 0 }; const cam = { mode: 'hero', yaw: 0, p: 0, d: 0, f: new V(...HERO.f), y0: 0, uy: 0, up: 0, ud: 1, pan: new V(0, 0, -.6), C: { f: new V(...HERO.f), d: HERO.d, yaw: 0, p: HERO.p } };
  /** Yürürken kamera ile karakter arasına yüksek bir eşya girerse yaklaş */
  function clearD(f, yaw, p, d) {
    const ux = Math.sin(yaw), uz = Math.cos(yaw), cp = Math.cos(p), sp = Math.sin(p); let best = d;
    for (const o of B.items.values()) { const hh = (o.p.h || 0) * o.k + o.y; if (hh < 1.35 || o.d.walk || o.d.flat || o.d.cat === 'dost') continue; const b = o.p.bx, r = (b ? Math.max(b[0], b[1]) : Math.min(o.p.r || .4, 1.3)) * o.k * .9, dx = o.x - f.x, dz = o.z - f.z, t = dx * ux + dz * uz; if (t <= 0 || dx * dx + dz * dz < r * r) continue; const q = r * r - (dx * dx + dz * dz - t * t); if (q <= 0) continue; const e = (t - Math.sqrt(q)) / cp; if (e < best && f.y + sp * e < hh + .2) best = e - .25; }
    return Math.max(Math.min(2.3, d), best);
  }
  function camTick(dt) {
    const C = cam.C; let f, d, yaw, p, k = 3.2; if (cam.mode === 'edit') { f = v.set(cam.pan.x, 0, cam.pan.z + 1.9); d = 13 * cam.ud; p = 1.0; yaw = cam.uy; k = 6; } else if (cam.mode === 'cine') { const o = cam.item; const y = o.r; f = v.set(o.x + Math.sin(y) * .02, o.y + 1.36 * o.k, o.z + Math.cos(y) * .02); const w = stage.width / stage.height; d = (2.75 * o.k / 2 * 1.10) / (Math.tan(THREE.MathUtils.degToRad(19))) * (w > .7 ? 1.2 : 1); p = .02; yaw = y; k = 4; }
    else if (cam.mode === 'walk') { A.me.ch.group.getWorldPosition(v); v.y += 1.25; f = v; d = 6.6 * cam.ud; p = .30 + cam.up; yaw = cam.uy; d = clearD(f, yaw, clamp(p, -.03, 1.2), d); k = 5; } else if (cam.mode === 'chest') { f = v.set(CHEST[0], CHEST[1] + .34, CHEST[2]); d = 3.5; p = .30; yaw = -.16; k = 3.6; } else { f = v.set(...HERO.f); f.x += Math.sin(stage.time * .11) * .06; d = HERO.d * cam.ud; p = HERO.p + cam.up; yaw = cam.uy + Math.sin(stage.time * .13) * .008; if (cam.up > .02) f.y -= cam.up * 2.2; }
    p = clamp(p, -.03, 1.2); const e = 1 - Math.exp(-k * dt); C.f.lerp(f, e); C.d += (d - C.d) * e; C.p += (p - C.p) * e; C.yaw += Math.atan2(Math.sin(yaw - C.yaw), Math.cos(yaw - C.yaw)) * e; const cp = Math.cos(C.p), c = stage.camera; c.position.set(C.f.x + Math.sin(C.yaw) * cp * C.d, C.f.y + Math.sin(C.p) * C.d, C.f.z + Math.cos(C.yaw) * cp * C.d); const gy = world.height(c.position.x, c.position.z) + .55; if (c.position.y < gy) c.position.y = gy; c.lookAt(C.f); const uf = world.W.uFoc.value; if (cam.mode === 'hero') uf.set(0, 1, -1.05); else if (cam.mode === 'walk') uf.set(C.f.x, 1, C.f.z); else uf.y = -1; world.W.uFade.value = damp(world.W.uFade.value, cam.mode === 'edit' ? 1 : clamp((C.p - .20) * 5), 5, dt);
  }
  const setMode = m => { if (cam.mode === m) return; cam.mode = m; cam.ud = 1; cam.up = 0; if (m === 'edit' || m === 'hero') cam.uy = 0; };

  // ───────── kurulum ─────────
  const visits = () => { const D = new Map(); for (const e of S.list('isl/visit/')) { const [d, r] = e.id.split('/'); D.set(d, (D.get(d) || '') + r); } let n = 0; for (const r of D.values()) if (r.length > 1) n++; return n; }; // ikisinin de uğradığı günler
  let deb = 0, sky = null;
  const doSync = force => { const lv = S.level.level, R = STAGES[stageOf(lv)].r; if (R !== world.R) world.setR(R); if (B.sync(layout(S), lv, visits(), force)) A?.relayout(); };
  const later = () => { clearTimeout(deb); deb = setTimeout(() => !dead && doSync(), 70); };
  function applySky(now) { const m = S.get('isl/sky', 'auto'); if (m !== sky) { sky = m; world.setSky(ctx.params.sky || m, now); } }
  async function preload() {
    stage = createStage(ctx, { hfov: 38, bloom: .55, shadows: true, far: 320, maxDpr: 2 }); world = createWorld(stage, { R: STAGES[stageOf(S.level.level)].r, low: stage.quality.low });
    [P] = await Promise.all([loadPack(), loadChibi(), css()]); M = await createMaterials(stage, world.W); if (dead) return; world.env();
    const sw = new THREE.Group(), seat = new THREE.Group(); sw.position.set(SWING.x, SWING.y + 3.18, SWING.z); seat.position.y = -3.18; sw.add(seat); stage.scene.add(sw); const sG = new THREE.Mesh(mergeGeo([{ g: P.swing.s, m: new THREE.Matrix4() }]), M.solid), sL = new THREE.Mesh(mergeGeo([{ g: P.swing.l, m: new THREE.Matrix4() }]), M.leaf); for (const m of [sG, sL]) { m.scale.x = .86; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; seat.add(m); }
    fill = new THREE.DirectionalLight('#ffcfa6', 0); fill.position.set(.6, 2.2, 6); stage.scene.add(fill, fill.target); B = createBuilder(stage, world, P, M, { low: stage.quality.low }); const now = ctx.params.day ? new Date(ctx.params.day) : new Date(), sp = extras(P, stageOf(S.level.level), upcoming(), now); B.extra = [{ p: P.sandik, at: CHEST, g: false, n: 'Ortak sandık' }, ...sp.list]; seat.updateMatrix(); A = createActors(ctx, stage, world, B, S, seat); A.swingRoot = sw; L = createLife(ctx, stage, world, B, P, M, S, A);
    world.weather(weatherOf(now, dayKey(now), sp)); applySky(true); doSync(true); hud = createHud(ctx, act); A.sitNow(); visit(); for (let i = 0; i < 12; i++) { A.tick(.05, ctx.now(), false); } camTick(1); L.tick(.05, ctx.now(), 0); world.tick(.05); M.ms(stage); await stage.warm(); ready = true; for (let i = 0; i < 2; i++) stage.render(.016);
    off.push(S.on('change', k => { if (k.startsWith('isl/i/') || k.startsWith('isl/visit/')) later(); else if (k.startsWith('isl/look/')) A.refreshLook(); else if (k.startsWith('isl/sky')) applySky(); else if (k.startsWith('isl/ch/')) { chestGo(L.chest.check()); hud.draw(); } else if (k.startsWith('isl/wish/')) setTimeout(() => !dead && L.wishes.load(), 400); else if (k.startsWith('album/')) L.loadFilm(); else if (k.startsWith('g/race/skin')) L.skin(); else if (k.startsWith('isl/hug/')) hugNote(); else if (k === 'isl/music') music(); else if (/^(hearts|c\/|plays)/.test(k)) later(); }));
  }
  function visit() { const k = `isl/visit/${dayKey()}/${role}`; if (!S.get(k, 0)) S.set(k, 1); }
  const TRACKS = [['calm', 'Sakin Akşam'], ['dream', 'Rüya'], ['night', 'Gece Yürüyüşü'], ['sky', 'Gökyüzü'], ['adventure', 'Serüven']]; const track = () => S.get('isl/music', null) || (world.label === 'night' ? 'night' : 'calm'); const music = () => ctx.audio.music(track(), { vol: .55 });

  // ───────── etkileşimler ─────────
  let hugMine = 0, hugTheirs = null; const ME = () => A.me, near = (o, r = 1.2) => Math.hypot(ME().x - o.x, ME().z - o.z) < r;
  function hug() {
    if (A.hugging) return; const t = ctx.now(); if (!ctx.partnerHere) { const k = 'isl/hug/' + role; if (Date.now() - (S.get(k, 0) || 0) > 6e4) S.set(k, Date.now()); if (A.onSwing && A.pt.seat?.id === 'swing') { L.love(A.head(A.pt, v2), 12); A.me.ch.setEmotion('love', 3); A.pt.ch.setEmotion('happy', 3); } else A.go(A.pt.x + .72, A.pt.z + .1, () => { L.love(A.head(A.pt, v2), 14); A.me.ch.setEmotion('love', 3); }); ctx.audio.sfx('heart'); hud.hint(`${pName()} adaya geldiğinde sarıldığını görecek`); return; }
    hugMine = performance.now(); ctx.send('hug', { t, x: +ME().x.toFixed(2), z: +ME().z.toFixed(2) }); ctx.audio.sfx('heart'); L.love(A.head(ME(), v2), 5); if (!tryHug()) hud.hint(`${pEk('in')} sana dokunması bekleniyor`, 3200);
  }
  function tryHug() { if (!hugMine || !hugTheirs || Math.abs(hugMine - hugTheirs.at) > 8000) return false; if (!hugTheirs.go) ctx.send('hug', { go: 1, z: +ME().z.toFixed(2) }); const z = clamp((hugTheirs.z + ME().z) / 2, .55, 1.2), x = 0; hugMine = 0; hugTheirs = null; hud.home(); A.startHug(x, z); if (cam.mode !== 'edit') setMode('hero'); L.love(v2.set(x, 1.6, z), 26); ctx.after(900, () => L.love(v2.set(x, 1.7, z), 18)); ctx.audio.sfx('win', { vol: .5 }); ctx.haptic.ok?.(); if (ctx.isHost) S.inc('isl/hugs'); return true; }
  ctx.on('hug', o => { if (!o || !ready) return; o.at = performance.now(); if (o.go) { if (!A.hugging) { hugMine = o.at; hugTheirs = o; tryHug(); } return; } hugTheirs = o; if (tryHug()) return; ctx.audio.sfx('heart'); hud.info({ ic: 'heart', title: `${pName()} sarılmak istiyor`, text: 'Aynı anda dokunun, sarılın.', acts: [['Sarıl', 'heart', hug, 'primary']] }); ctx.after(8200, () => { if (hugTheirs === o) { hugTheirs = null; if (!hud.editing) hud.home(); } }); });
  function hugNote() { const t = S.get('isl/hug/' + other, 0), s = S.get('isl/hugseen/' + role, 0); if (t && t > s) { S.set('isl/hugseen/' + role, t); ctx.after(1600, () => { if (dead) return; toast(`${pName()} sen yokken sana sarıldı`, { ic: 'heart', ms: 4200 }); L.love(A.head(A.me, v2), 18); ctx.audio.sfx('heart'); }); } }
  ctx.on('act', n => { if (['wave', 'cheer', 'dance'].includes(n)) ctx.audio.sfx('pop', { vol: .5 }); if (n === 'dance' && A.me.act === 'dance') { L.love(A.head(A.me, v2), 10); hud.hint('Birlikte dans ediyorsunuz!'); } });
  const chestGo = r => { if (!r) return; hud.closeWait(); hud.draw(); if (hud.editing) return hud.chestDone(r); if (cam.mode === 'cine') closeCine(); const m = cam.mode; setMode('chest'); ctx.audio.sfx('door', { vol: .7 }); ctx.haptic.ok?.(); ctx.after(1500, () => { if (dead) return; if (cam.mode === 'chest') setMode(m === 'walk' && !A.onSwing ? 'walk' : 'hero'); hud.chestDone(r); }); };
  const act = { visits,
    chest() { if (L.chest.state === 'acildi') return hud.hint('Yeni sandık gece yarısından sonra gelir'); const r = L.chest.tap(); L.sparks.emit({ pos: L.chest.pos, count: 16, color: role === 'A' ? '#6fdcf5' : '#ff8fc4', speed: [.5, 1.6], size: [.06, .14], life: [.5, 1] }); if (r) chestGo(r); else if (L.chest.state !== 'acildi') { ctx.send('chest', 1); hud.chestWait(); } hud.draw(); },
    chestState: () => L.chest.state, chestMine: () => L.chest.mine, chestSolo() { chestGo(L.chest.solo()); }, placeGift() { const g = 'g-' + dayKey(); if (S.get('isl/i/' + g, null)?.t) { act.edit(true); act.takeOut(g); } },
    dock(id) { if (id === 'ada') { if (hud.editing) act.edit(false); setMode('hero'); hud.home(); if (!A.onSwing) A.sitSwing(); return; } if (id === 'duzen') return act.edit(!hud.editing); const R = router(); if (!R) return ctx.quit(); leaveTo(() => id === 'oyun' ? R.go('home', {}, { root: true }) : R.go(id === 'ses' ? 'voice' : 'album')); },
    quick(id) { if (id === 'wish') return hud.wish(); if (A.hugging) return; const sat = A.onSwing; A.act(id, id === 'dance' ? 7 : 2.4); ctx.send('act', id); if (sat) setMode('hero'); if (id === 'dance') ctx.audio.chime(3); }, wishes: () => L.wishes.list, wishGo(t) { L.wishes.make(t); ctx.audio.sfx('magic'); ctx.haptic.ok?.(); A.act('cheer', 2); setMode('hero'); hud.hint('Dileğin göğe yükseliyor'); },
    shop(cat) { leaveTo(() => router()?.go('shop', cat ? { cat, from: 'island' } : { from: 'island' })); },
    edit(on) { if (on === hud.editing) return; if (!on) deselect(); hud.edit(on); setMode(on ? 'edit' : 'hero'); if (on) { cam.pan.set(0, 0, -.2); if (!S.get('isl/tut', 0)) { S.set('isl/tut', 1); hud.hint('Taşımak istediğin eşyaya dokun, sürükle ve bırak', 5200); } } else if (!A.onSwing && !A.me.seat && !A.me.tgt) A.sitSwing(); },
    takeOut(id) { const r = layout(S).find(i => i.id === id); if (!r) return; deselect(); const c = freeSpot(r); selectItem({ ...r, ...c, fresh: true }); commit(); }, rotate(d) { if (!sel) return; sel.r = (snap ? Math.round(sel.r / (Math.PI / 8)) : sel.r / (Math.PI / 8)) * (Math.PI / 8) + d * Math.PI / 8; touchSel(); commit(); ctx.audio.sfx('tick'); }, snap() { snap = !snap; ctx.audio.sfx('tick'); touchSel(); hud.drawEd(); }, snapOn: () => snap, stash() { if (!sel) return; const { id, t } = sel; B.release(id); sel = null; hud.select(null); S.set('isl/i/' + id, { t }); ctx.audio.sfx('back'); }, drop() { const bad = sel?.bad, back = sel?.ok; deselect(); ctx.audio.sfx(bad ? 'back' : 'ok'); if (bad) hud.hint(back ? 'Oraya sığmadı, eski yerine döndü' : 'Oraya sığmadı, çantana döndü', 2600); },
  };
  // eşyaya dokunma
  const say = o => ({ th: o.d.m, title: o.d.name, text: o.d.d });
  function useItem(o) {
    const d = o.d, mv = ['Taşı', 'move', () => { act.edit(true); selectItem(o); }]; ctx.audio.sfx('pop'); ctx.haptic.tap(); const goNear = f => { const a = Math.atan2(ME().x - o.x, ME().z - o.z), r = (o.p.r || .5) * o.k + .55; A.go(o.x + Math.sin(a) * r, o.z + Math.cos(a) * r, f); if (cam.mode !== 'walk') { cam.uy = 0; setMode('walk'); } };
    if (d.act === 'sit') { hud.home(); if (!A.sitItem(o, ME())) return hud.info({ ...say(o), text: 'Burada boş yer kalmadı.', acts: [mv] }); cam.uy = clamp(o.r, -1, 1) * (Math.abs(o.r) > 2 ? 0 : 1); setMode('walk'); return hud.info({ ...say(o), acts: [mv] }); }
    if (d.act === 'cinema') { goNear(); return hud.info({ ...say(o), acts: [['Filmi izle', 'clapperboard', () => cinema(o), 'primary'], mv] }); }
    if (d.act === 'wish') return hud.info({ ...say(o), acts: [['Dilek tut', 'sparkles', () => hud.wish(), 'gold'], mv] });
    if (d.act === 'music') return hud.info({ ...say(o), text: 'Çalan: ' + (TRACKS.find(t => t[0] === track())?.[1] || 'Sakin Akşam'), acts: [['Değiştir', 'shuffle', () => { const i = TRACKS.findIndex(t => t[0] === track()); S.set('isl/music', TRACKS[(i + 1) % TRACKS.length][0]); L.sparks.emit({ pos: v2.set(o.x, o.y + 1.2, o.z), count: 14, colors: ['#6fdcf5', '#ff8fc4', '#ffd27a'], speed: [.4, 1.2], size: [.06, .13], life: [.8, 1.6], gravity: -.4 }); useItem(o); }, 'cyan'], ['Ritim oyunu', 'music', () => leaveTo(GAMES_LV('beat')), 'primary'], mv] });
    if (d.act === 'game') { const g = gameById(d.game); goNear(); return hud.info({ ...say(o), acts: [[g?.title || 'Oyna', 'play', () => leaveTo(GAMES_LV(d.game)), 'primary'], mv] }); }
    goNear(); hud.info({ ...say(o), acts: [mv] });
  }
  let closeCine = () => {};
  function cinema(o) { hud.home(); setMode('cine'); cam.item = o; closeCine = () => { closeCine = () => {}; L.onSlide = null; L.cine(null); hud.cine(false); setMode(A.onSwing ? 'hero' : 'walk'); hud.home(); }; const el = hud.cine(true, { go: d => L.cine(d), close: () => closeCine() }); const set = s => s && el.set(s.empty ? 'Perde sizi bekliyor' : s.title, s.empty ? 'Albümünüze fotoğraf ekledikçe film uzar.' : `${L.film.indexOf(s) + 1} / ${L.film.length}`); L.onSlide = set; set(L.slide); }

  // ───────── düzenleme ─────────
  let sel = null, snap = true, pcur = null; const SN = .25;
  function freeSpot(r) { const t = { ...r, r: r.r || 0 }, tall = B.sizeOf(r.t) > 1.7, side = cam.pan.x >= 0 ? 1 : -1; for (let k = 0; k < 90; k++) { const a = k * 2.4, d = .25 + Math.sqrt(k) * .42, x = Math.round(((tall ? side * 4 : cam.pan.x) + Math.cos(a) * d) / SN) * SN, z = Math.round(((tall ? 1 : cam.pan.z + 1.6) + Math.sin(a) * d) / SN) * SN; if (tall && Math.abs(x) < 2.6 && z > -2) continue; t.x = x; t.z = z; if (!B.why(t)) return { x, z, r: t.r }; } return { x: 0, z: 3.4, r: 0 }; }
  const heldByOther = id => ctx.partnerHere && pcur?.id === id;
  function selectItem(o) { if (heldByOther(o.id)) { toast(`${pName()} şu an bunu taşıyor`, { ic: 'hand' }); return false; } deselect(); sel = { id: o.id, t: o.t, x: o.x, z: o.z, r: o.r || 0, ok: o.fresh ? null : { x: o.x, z: o.z, r: o.r || 0 } }; touchSel(); ctx.audio.sfx('pop'); ctx.haptic.tap(); return true; }
  function touchSel() { if (!sel) return; if (snap) { sel.x = Math.round(sel.x / SN) * SN; sel.z = Math.round(sel.z / SN) * SN; } const bad = B.hold(sel.id, sel, role === 'A' ? '#6fdcf5' : '#ff8fc4'); if (bad !== sel.bad || !sel.shown) { sel.shown = 1; sel.bad = bad; hud.select({ name: itemById(sel.t).name, bad }); } }
  function commit() { if (!sel || sel.bad) return; const o = sel.ok; if (o && o.x === sel.x && o.z === sel.z && o.r === sel.r) return; sel.ok = { x: +sel.x.toFixed(3), z: +sel.z.toFixed(3), r: +sel.r.toFixed(4) }; S.set('isl/i/' + sel.id, { t: sel.t, ...sel.ok }); }
  function deselect() { if (!sel) return; const s = sel; sel = null; if (s.bad && !s.ok) S.set('isl/i/' + s.id, { t: s.t }); B.release(s.id); hud.select(null); doSync(); }
  // partnerin imleci
  const cur = h('div.ada-cur', { class: other }, h('i'), h('span', pName())); cur.hidden = true; const curP = new V(); ctx.root.append(cur);
  ctx.onState('c', o => { if (!ready) return; const was = pcur; pcur = o && o.on ? { ...o, at: performance.now() } : null; if (was?.id && was.id !== pcur?.id && was.id !== sel?.id) { B.release(was.id); doSync(); } if (pcur?.id && itemById(pcur.t)) { if (sel?.id === pcur.id) { if (other === 'A') { sel = null; hud.select(null); } else return; } B.hold(pcur.id, { id: pcur.id, t: pcur.t, x: pcur.x, z: pcur.z, r: pcur.r }, other === 'A' ? '#6fdcf5' : '#ff8fc4'); } });
  const dropCur = () => { if (pcur?.id && pcur.id !== sel?.id) { B.release(pcur.id); pcur = null; doSync(); } pcur = null; };

  // ───────── dokunma ─────────
  const pts = new Map(); let g = null; const el = ctx.root;
  const ground = (x, y, out) => { const p = stage.pickPlane(x, y, 0, out); if (!p) return null; const q = B.groundY(p.x, p.z); return stage.pickPlane(x, y, q, out); };
  function down(e) { if (!ready || !started || e.target !== stage.canvas) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { stage.canvas.setPointerCapture(e.pointerId); } catch {} if (pts.size === 2) { const [a, b] = [...pts.values()]; if (g?.drag && sel) commit(); g = { pinch: Math.hypot(a.x - b.x, a.y - b.y), ud: cam.ud }; return; } if (pts.size > 2) return; g = { x: e.clientX, y: e.clientY, uy: cam.uy, up: cam.up, t: performance.now(), px: cam.pan.x, pz: cam.pan.z }; if (hud.editing) { let hit = null; if (sel && !B.held.has(sel.id)) touchSel(); if (sel) { const q = B.held.get(sel.id); stage.toScreen(v.set(q.g.position.x, q.g.position.y + (q.o.p.h || .6) * q.o.k * .35, q.g.position.z), g); g.x = e.clientX; const o = stage.toScreen(v, {}); const rad = Math.max(44, (q.o.p.r || .5) * q.o.k * o.scale * .9); if (Math.hypot(o.x + rect().left - e.clientX, o.y + rect().top - e.clientY) < rad) hit = sel; } g.x = e.clientX; g.y = e.clientY; if (hit) { g.drag = 1; const w = ground(e.clientX, e.clientY, v2); g.ox = sel.x - w.x; g.oz = sel.z - w.z; } else { const pk = B.pickItem(e.clientX, e.clientY), pet = L.pets.pick(e.clientX - rect().left, e.clientY - rect().top); g.item = pet ? B.items.get(pet.id) : pk?.o; } } }
  const rect = () => stage.canvas.getBoundingClientRect();
  const panTo = (x, z) => { const L = world.R - 1.6; cam.pan.x = clamp(x, -L, L); cam.pan.z = clamp(z, -L - 1.2, L - 2.6); };
  /** Eşya kenara sürüklenince görüntü de kayar: uzak köşeye tek harekette taşınır */
  function edgePan(dt) { if (!g?.drag || !sel || cam.mode !== 'edit' || g.cx == null) return; const r = rect(), x = g.cx - r.left, y = g.cy - r.top, bot = r.height - hud.edH, px = x < 46 ? x / 46 - 1 : x > r.width - 46 ? 1 - (r.width - x) / 46 : 0, py = y < 84 ? y / 84 - 1 : y > bot - 34 ? Math.min(1, (y - bot + 34) / 60) : 0; if (!px && !py) return; const s = 5.2 * cam.ud * dt; panTo(cam.pan.x + px * s, cam.pan.z + py * s); const w = ground(g.cx, g.cy, v2); if (w) { sel.x = clamp(w.x + g.ox, -15, 15); sel.z = clamp(w.z + g.oz, -16, 14); touchSel(); } }
  function move(e) {
    const p = pts.get(e.pointerId); if (!p || !g) return; p.x = e.clientX; p.y = e.clientY; if (g.pinch) { if (pts.size < 2) return; const [a, b] = [...pts.values()]; cam.ud = clamp(g.ud * g.pinch / Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), .55, cam.mode === 'edit' ? 1.45 : 1.3); return; } const dx = e.clientX - g.x, dy = e.clientY - g.y; if (!g.mv && Math.hypot(dx, dy) < 9) return;
    if (!g.mv) { g.mv = 1; if (g.item && hud.editing) { if (selectItem(g.item)) { g.drag = 1; const w = ground(g.x, g.y, v2); g.ox = sel.x - w.x; g.oz = sel.z - w.z; } } } if (g.drag && sel) { g.cx = e.clientX; g.cy = e.clientY; const w = ground(e.clientX, e.clientY, v2); if (w) { sel.x = clamp(w.x + g.ox, -15, 15); sel.z = clamp(w.z + g.oz, -16, 14); touchSel(); } return; }
    if (cam.mode === 'edit') { const s = cam.C.d / stage.height * .75; panTo(g.px - dx * s, g.pz - dy * s * 1.2); } else if (cam.mode !== 'cine') { cam.uy = g.uy - dx * .0062; if (cam.mode === 'hero') cam.uy = clamp(cam.uy, -1.15, 1.15); cam.up = clamp(g.up + dy * .0045, cam.mode === 'hero' ? 0 : -.22, .75); }
  }
  function up(e) { if (!pts.delete(e.pointerId) || !g) return; const q = g; if (pts.size) { if (q.pinch) g = { x: 0, y: 0, dead: 1, mv: 1, uy: cam.uy, up: cam.up, px: cam.pan.x, pz: cam.pan.z }; const r = [...pts.values()][0]; g.x = r.x; g.y = r.y; return; } g = null; if (q.pinch || q.dead) return; if (q.drag) { commit(); if (sel && !sel.bad) { ctx.audio.sfx('ok', { vol: .6 }); ctx.haptic.tap(); } else if (sel) ctx.audio.sfx('bad', { vol: .4 }); return; } if (q.mv || e.type === 'pointercancel') return; tap(q.x, q.y, q); }
  function tap(x, y, q) {
    if (hud.editing) { if (q.item) return void selectItem(q.item); if (sel) deselect(); return; } if (cam.mode === 'cine') return; const r = rect(), lx = x - r.left, ly = y - r.top; const w = L.wishes.pick(lx, ly); if (w) { ctx.audio.sfx('crystal'); return void hud.info({ ic: 'sparkles', title: `“${w.t}”`, text: `${w.by} diledi` }); }
    const a = A.pickPlayer(x, y), it = B.pickItem(x, y); if (a && (!it || a.d < it.d + .4)) { if (a.a === A.pt) return hug(); ctx.audio.sfx('pop'); A.me.ch.setEmotion('laugh', 1.6); if (!A.me.seat) A.act('jump', 1); return; }
    const o = {}; stage.toScreen(L.chest.pos, o); if (Math.hypot(o.x - lx, o.y - ly) < Math.max(30, .5 * o.scale)) return act.chest(); const pet = L.pets.pick(lx, ly); if (pet) { L.pets.pet(pet); return void hud.hint(`${pet.name} ${itemById(B.items.get(pet.id)?.t)?.say || 'mutlu'}`, 2200); }
    stage.toScreen(v.set(SWING.x, SWING.y + .2, SWING.z), o); if (Math.abs(o.x - lx) < .85 * o.scale && Math.abs(o.y - ly) < .45 * o.scale && !A.onSwing) { hud.home(); A.sitSwing(); setMode('hero'); return; }
    if (it && !it.o.d.flat) return useItem(it.o); const p = ground(x, y, v2); if (!p || world.inland(p.x, p.z) < .4 || p.distanceTo(stage.camera.position) > 34) { if (hud.root.classList.contains('info')) hud.home(); return; } if (hud.root.classList.contains('info')) hud.home(); if (cam.mode === 'hero') { cam.mode = 'walk'; cam.ud = 1; cam.up = 0; } A.go(p.x, p.z); L.sparks.emit({ pos: v.set(p.x, p.y + .05, p.z), count: 7, color: role === 'A' ? '#6fdcf5' : '#ff8fc4', speed: [.3, .8], size: [.04, .09], life: [.3, .6] }); ctx.audio.sfx('tick', { vol: .5 });
  }

  // ───────── döngü ─────────
  const tagP = h('div.ada-tag', { class: other }, h('i'), h('span', pName())), po = {}; ctx.root.append(tagP); let minT = 0, camW = 0, tagW = 0;
  // Kameranın dibindeki karakter görüntüyü kapatmasın
  function nearHide() { const c = stage.camera.position, w = cam.mode === 'walk'; for (const a of [A.me, A.pt]) { const d = Math.hypot(a.x - c.x, a.z - c.z), was = a.ch.group.visible, lim = w ? (a === A.me ? 0 : 1.5) : cam.mode === 'edit' ? 0 : 3.4; a.ch.group.visible = A.hugging || d > lim + (was ? 0 : .3); } }
  function frame(dt) {
    if (!ready || dead) return; const now = ctx.now(), here = ctx.partnerHere; A.tick(dt, now, here); L.tick(dt, now, stage.time); B.tick(dt, stage.time); world.tick(dt); edgePan(dt); nearHide(); fill.intensity = damp(fill.intensity, { night: .5, dawn: .8, day: .25, sunset: .95 }[world.label] ?? .6, 3, dt); fill.color.set(world.night ? '#ffc79a' : '#ffd2ac'); camTick(dt); if (cam.mode === 'walk' && !A.me.tgt && !A.me.seat && !hud.root.classList.contains('info') && !g) { if ((camW += dt) > 26) { camW = 0; A.sitSwing(); setMode('hero'); } } else camW = 0; if (cam.mode === 'walk' && A.onSwing) setMode('hero');
    if (A.swingRoot) { A.swingRoot.rotation.x = A.swingRoot.children[0].rotation.x; A.swingRoot.children[0].rotation.x = 0; }
    if (here && hud.editing) ctx.state('c', sel ? { on: 1, x: +sel.x.toFixed(2), z: +sel.z.toFixed(2), r: +sel.r.toFixed(2), id: sel.id, t: sel.t } : { on: 1, x: +cam.pan.x.toFixed(1), z: +cam.pan.z.toFixed(1) }); else if (here && frame.ed) ctx.state('c', { on: 0 }); frame.ed = hud.editing;
    if (pcur && here) { curP.x = damp(curP.x, pcur.x, 10, dt); curP.z = damp(curP.z, pcur.z, 10, dt); curP.y = B.groundY(curP.x, curP.z) + (pcur.id ? 1 : .1); stage.toScreen(curP, po); cur.hidden = po.behind; cur.style.transform = `translate(${po.x.toFixed(1)}px,${po.y.toFixed(1)}px)`; } else cur.hidden = true;
    A.head(A.pt, v); v.y += .10; stage.toScreen(v, po); const showT = !A.hugging && A.pt.ch.group.visible && cam.mode !== 'cine' && cam.mode !== 'chest' && !hud.editing && !po.behind && po.x > -12 && po.x < stage.width + 12; if (tagP.hidden === showT) { tagP.hidden = !showT; tagW = 0; } if (showT && !tagW) tagW = tagP.offsetWidth / 2 + 8; if (showT) tagP.style.transform = `translate(-50%,-100%) translate(${clamp(po.x, tagW, stage.width - tagW).toFixed(1)}px,${Math.max(110, po.y).toFixed(1)}px)`; if (tagP.dataset.h !== String(here)) { tagP.dataset.h = String(here); tagP.classList.toggle('away', !here); tagW = 0; }
    if ((minT += dt) > 60) { minT = 0; visit(); hud.draw(); } M.ms(stage); stage.render(dt);
  }
  /** Android geri tuşu önce adadaki açık katmanı kapatır, sonra çıkar */
  function backHook(n = 0) { const c = router()?.cur; if (dead) return; if (c?.name !== 'game' || !c.onBack) { if (n < 20) setTimeout(() => backHook(n + 1), 200); return; } const old = c.onBack; c.onBack = () => { if (!dead) { if (hud.closeQuick()) return; if (sel) return void act.drop(); if (hud.editing) return void act.edit(false); if (cam.mode === 'cine') return void closeCine(); if (hud.root.classList.contains('info')) return void hud.home(); } return old(); }; }
  return {
    preload, start() {
      backHook(); started = true; A.swing = 1; music(); for (const [ev, f] of [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]]) ctx.listen(el, ev, f); ctx.loop(frame, { always: true }); hugNote(); const r = L.chest.check(); if (r) ctx.after(1500, () => chestGo(r)); hud.draw();
      ctx.on('#here', () => { toast(`${pName()} adaya geldi`, { ic: 'heart' }); ctx.audio.sfx('magic', { vol: .6 }); L.love(A.head(A.pt, v2), 10); hud.draw(); const q = L.chest.check(); if (q) chestGo(q); }); ctx.on('#left', () => { A.left(); dropCur(); toast(`${pName()} adadan ayrıldı, köşesinde dinleniyor`, { ic: 'moon' }); }); ctx.on('chest', () => { ctx.audio.sfx('tick'); L.sparks.emit({ pos: L.chest.pos, count: 16, color: other === 'A' ? '#6fdcf5' : '#ff8fc4', speed: [.5, 1.6], size: [.06, .14], life: [.5, 1] }); hud.draw(); });
      if (ctx.params.place && layout(S).some(i => i.id === ctx.params.place)) ctx.after(500, () => { act.edit(true); act.takeOut(ctx.params.place); }); else if (!S.get('isl/hello/' + role, 0)) { S.set('isl/hello/' + role, 1); ctx.after(1200, () => hud.hint('Yürümek için yere, sarılmak için partnerine dokun', 6000)); }
    },
    pause() {}, resume() { if (ready) music(); }, destroy() { dead = true; if (sel) { const s = sel; sel = null; if (s.bad && !s.ok) S.set('isl/i/' + s.id, { t: s.t }); } clearTimeout(deb); off.forEach(f => f()); hud?.destroy(); L?.dispose(); A?.dispose(); B?.dispose(); M?.dispose(); world?.dispose(); },
    test: { act, get B() { return B; }, get A() { return A; }, get L() { return L; }, get world() { return world; }, get hud() { return hud; }, get stage() { return stage; }, cam, get sel() { return sel; }, get pcur() { return pcur; }, setMode, selectItem: id => selectItem(B.items.get(id)), dragTo(x, z) { sel.x = x; sel.z = z; touchSel(); }, commit, hug, tap: (x, y) => tap(x, y, {}), hold: () => [...B.held.keys()], autoplay() {} },
  };
}
export default { create, createBot: () => ({ start() {}, destroy() {} }) };
