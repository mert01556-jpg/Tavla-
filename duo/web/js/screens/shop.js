// Mağaza: adanın gece pazarı. Tezgâh tezgâh gezilir; tek para sevgi puanıdır ve ikisinin ortak kesesinden çıkar.
// Satın alınan ada eşyası isl/i/<uid>, kıyafet isl/own/<id>, araba boyası g/race/own/<id> anahtarına yazılır (iki telefonda birleşir).
import { h, uid } from '../core/util.js';
import { btn, ibtn, sheet, icon, toast, confirmBox } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';
import { store as S } from '../core/store.js';
import { session } from '../core/session.js';
import { runtime } from '../core/runtime.js';
import { heartIcon, pName, countUp } from './sh-lib.js';
import { CATS as ECATS, ITEMS as EITEMS, WEAR, CARSKINS, wearOwned, carOwned, carOf, carShared, lookData, lookOf, layout, itemById } from '../shared/items.js';
import { portraits } from '../shared/chibi.js';
import { thumb, css } from '../games/island/thumbs.js';
import { aic } from '../games/island/icons.js';
import { gameById } from '../games/registry.js';
import { ACATS, AITEMS, akic, aresim, asay, aal, ayer, aad } from './shop-ada.js';
// Yeni ada açıksa ada tezgâhları ev kataloğundan gelir; kıyafet ve araba tezgâhları aynı kalır
const YENI = gameById('island')?.kaynak === 'ada', CATS = YENI ? [...ACATS, ...ECATS.filter(c => c.id === 'kiyafet' || c.id === 'araba')] : ECATS, ITEMS = YENI ? AITEMS : EITEMS, kic = (c, s) => c.sim ? akic(c, s) : aic(c.ic, s);

const nf = n => Math.round(n).toLocaleString('tr-TR'), SLOTS = [['outfit', 'Kombin'], ['acc', 'Aksesuar'], ['hairStyle', 'Saç modeli'], ['hair', 'Saç rengi']], shots = new Map();
const role = () => session.side || 'A', av = () => session.me?.avatar;
const carArt = (id, w = 104) => { const i = CARSKINS.findIndex(c => c.id === id); return h('i.sp-car', { 'aria-hidden': 'true', style: { width: w + 'px', height: w * .6 + 'px', backgroundPosition: `${i % 4 / 3 * 100}% ${Math.floor(i / 4) / 2 * 100}%` } }); };
const kindOf = x => x.slot ? 'wear' : x.cat === 'araba' ? 'car' : 'item', key = x => kindOf(x) + ':' + x.id;
const overOf = x => ({ [x.slot]: x.slot === 'hair' ? x.color : x.ref });
const has = (x, L) => kindOf(x) === 'wear' ? wearOwned(S, x) : kindOf(x) === 'car' ? carOwned(S, x.id) : x.yeni ? asay(S, x.id) : (L || layout(S)).filter(i => i.t === x.id).length;
const worn = x => { if (kindOf(x) === 'car') return carOf(S, role()).id === x.id; if (kindOf(x) !== 'wear') return false; const d = lookData(S, role(), av()), l = lookOf(S, role(), av()); return x.slot === 'outfit' ? d.outfit === x.ref : x.slot === 'acc' ? d.acc === x.ref : (l[x.slot] === (x.slot === 'hair' ? x.color : x.ref)); };
function wear(x) { if (kindOf(x) === 'car') { S.set('g/race/skin' + role(), x.id); return; } const k = 'isl/look/' + role(), v = { ...(S.get(k, null) || {}) }, on = worn(x); if (x.slot === 'acc') v.acc = on ? '' : x.ref; else Object.assign(v, overOf(x)); S.set(k, v); }

export async function mount(el, params, app) {
  await css(); el.classList.add('sp'); let dead = false, slot = 'outfit'; const off = [], mine = lookData(S, role(), av()).kind, fromIsland = params?.from === 'island' || params?.isl;
  const purse = h('b', nf(S.hearts)), hc = h('div.sp-purse', { 'aria-label': 'Ortak sevgi puanınız' }, heartIcon(20), purse), back = () => fromIsland ? toIsland() : app.back(); let shown = S.hearts;
  const sc = h('div.scroll.fill.sp-sc'), rail = h('div.sp-rail.scroll', { role: 'tablist' }), street = h('div.sp-st'), stalls = new Map();
  const hero = h('header.sp-hero', h('img', { src: 'assets/games/island/pazar.webp', alt: '' }), h('div.sp-tt', h('h2', 'Mağaza'), h('p', 'Gece pazarı')));
  el.append(sc, h('div.sp-top', ibtn('chevron-left', back, { aria: 'Geri', sfx: 'back' }), h('span.grow'), hc)); sc.append(hero, rail, street);
  function toIsland(p = {}) { return runtime.play('island', 1, p, { role: role() }).catch(() => app.go('world')); }

  // ── tezgâhlar ──
  const listOf = c => c.id === 'kiyafet' ? WEAR.filter(w => w.kind === mine && w.slot === slot) : c.id === 'araba' ? CARSKINS : ITEMS.filter(i => i.cat === c.id);
  const art = (x, s) => { const k = kindOf(x); if (x.yeni) return aresim(x.id, Math.min(s, 150)); if (k === 'item') return thumb(x.m, s); if (k === 'car') return carArt(x.id, s * 1.3); if (x.slot === 'hair') return h('i.sp-hair', { style: { width: s * .62 + 'px', height: s * .62 + 'px', '--c': x.color } }); const i = h('i.sp-man', { class: x.slot === 'outfit' ? '' : 'bust', 'data-w': x.id, style: { width: s + 'px', height: s * (x.slot === 'outfit' ? 1.3 : 1.05) + 'px' } }); const u = shots.get(x.id + sig); if (u) i.style.backgroundImage = `url(${u})`; else i.classList.add('bekle'); return i; };
  let sig = ''; const setSig = () => { const l = lookOf(S, role(), av()); sig = '|' + [l.hair, l.hairStyle, l.skin].join(); };
  function card(x, L, lv) {
    const n = has(x, L), on = worn(x), lock = !n && x.lv > lv; const st = on ? h('span.sp-s.on', aic('check', 15), kindOf(x) === 'car' ? 'Kullanılıyor' : 'Üzerinde') : lock ? h('span.sp-s.lk', aic('lock', 14), 'Seviye ' + x.lv) : n && kindOf(x) !== 'item' ? h('span.sp-s.ok', 'Sizin') : n && !x.price ? h('span.sp-s.ok', 'Adanızda') : x.price ? h('span.sp-p', heartIcon(15), nf(x.price)) : h('span.sp-s.ok', 'Armağan');
    return h('button.sp-c', { class: (lock ? 'lock ' : '') + (on ? 'on' : ''), 'data-k': key(x), 'aria-label': `${x.name}, ${x.price} sevgi puanı`, onclick: () => { audio.sfx('pop'); haptic.tap(); open(x); } }, art(x, 84), h('b', x.name), st, kindOf(x) === 'item' && n > 0 && h('em', { 'aria-label': n + ' adet sizde' }, n));
  }
  function fill(c) { const s = stalls.get(c.id); if (!s.live) return; const L = layout(S), lv = S.level.level; s.shelf.replaceChildren(...listOf(c).map(x => card(x, L, lv))); s.shelf.classList.toggle('two', c.id === 'araba'); if (c.id === 'kiyafet') { s.tabs.replaceChildren(...SLOTS.map(([id, t]) => h('button', { class: id === slot ? 'on' : '', onclick: () => { slot = id; audio.sfx('tick'); fill(c); } }, t))); dress(); } }
  let dressing = null; async function dress() { // kıyafet küçük resimleri gerçek karakterle, bir kez üretilir
    setSig(); const want = WEAR.filter(w => w.kind === mine && w.slot === slot && w.slot !== 'hair' && !shots.has(w.id + sig)); if (!want.length || dressing) return; const my = sig, full = slot === 'outfit'; dressing = 1;
    try { for (let i = 0; i < want.length && !dead; i += 4) { const g = want.slice(i, i + 4), u = await portraits(g.map(w => ({ ...lookOf(S, role(), av(), { ...(w.slot === 'outfit' ? { acc: '' } : {}), ...overOf(w) }), frame: full ? '' : 'bust' })), full ? { w: 200, h: 260 } : { w: 200, h: 210 }); g.forEach((w, j) => { shots.set(w.id + my, u[j]); for (const n of el.querySelectorAll(`[data-w="${w.id}"]`)) { n.style.backgroundImage = `url(${u[j]})`; n.classList.remove('bekle'); } }); await new Promise(r => setTimeout(r, 30)); } } catch (e) { console.warn('terzi', e); } dressing = null; if (!dead && WEAR.some(w => w.kind === mine && w.slot === slot && w.slot !== 'hair' && !shots.has(w.id + sig))) dress();
  }
  for (const c of CATS) {
    const shelf = h('div.sp-g'), tabs = c.id === 'kiyafet' && h('div.sp-tabs'), sec = h('section.sp-stall', { 'data-c': c.id, style: { '--c': c.c } }, h('div.sp-aw', h('i')), h('div.sp-sign', kic(c, 20), h('b', c.stall), h('span', c.name)), tabs, shelf, h('div.sp-ct')); stalls.set(c.id, { sec, shelf, tabs, live: false }); street.append(sec);
    rail.append(h('button', { role: 'tab', 'data-c': c.id, style: { '--c': c.c }, onclick: () => { audio.sfx('swoosh'); haptic.tap(); go(c.id); } }, kic(c, 21), h('span', c.name)));
  }
  const est = c => { const n = listOf(c).length; return Math.ceil(n / (c.id === 'araba' ? 2 : 3)) * 148; }; for (const c of CATS) stalls.get(c.id).shelf.style.minHeight = est(c) + 'px';
  const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const c = CATS.find(q => q.id === e.target.dataset.c), s = stalls.get(c.id); s.live = true; s.shelf.style.minHeight = ''; fill(c); io.unobserve(e.target); } }, { root: sc, rootMargin: '500px' }); for (const s of stalls.values()) io.observe(s.sec); off.push(() => io.disconnect());
  const go = (id, smooth = true) => { const all = [...stalls.values()], t = stalls.get(id); for (const s of all) { if (!s.live) { s.live = true; s.shelf.style.minHeight = ''; fill(CATS.find(c => c.id === s.sec.dataset.c)); io.unobserve(s.sec); } if (s === t) break; } sc.scrollTo({ top: t.sec.offsetTop - rail.offsetHeight - 58, behavior: smooth ? 'smooth' : 'auto' }); };
  let cur = ''; const spy = () => { const y = sc.scrollTop + rail.offsetHeight + 120; let id = CATS[0].id; for (const [k, s] of stalls) if (s.sec.offsetTop <= y) id = k; if (sc.scrollTop + sc.clientHeight > sc.scrollHeight - 4) id = CATS.at(-1).id; el.classList.toggle('sc', sc.scrollTop > 120); if (id === cur) return; cur = id; for (const b of rail.children) { const on = b.dataset.c === id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); if (on) rail.scrollTo({ left: b.offsetLeft - rail.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); } }; sc.addEventListener('scroll', spy, { passive: true });

  // ── eşya sayfası: canlı 3B döner kaide ──
  function open(x) {
    const k = kindOf(x), stand = h('div.sp-stand'), txt = h('div.sp-txt'), act = h('div.sp-act'); let pv = null, closed = false, bought = false, sh = null; const close = () => sh?.close(); sh = sheet((e, cl) => { e.append(h('div.sp-turn', { style: { '--c': CATS.find(c => c.id === x.cat).c } }, h('i.sp-lt'), stand), txt, act, ibtn('x', cl, { aria: 'Kapat', cls: 'sp-x', sfx: 'back' })); }, { cls: 'ada-sheet sp-sh', onClose: () => { closed = true; pv?.dispose(); openNow = null; } });
    stand.append(art(x, 190)); (x.yeni ? Promise.resolve(null) : preview(stand, x)).then(p => { if (closed) return p?.dispose(); pv = p; }).catch(e => console.warn('önizleme', e));
    function draw() { const fresh = bought && !worn(x);
      const n = has(x), lv = S.level.level, lock = !n && x.lv > lv, on = worn(x), bal = S.hearts, left = bal - x.price, g = x.game && gameById(x.game); const chips = []; if (g) chips.push(h('span.chip', icon('play', 15), `${g.title} kapısı`)); if (x.act === 'sit') chips.push(h('span.chip', aic('armchair', 15), 'Oturulur')); if (x.act === 'pet') chips.push(h('span.chip', aic('paw-print', 15), 'Sevilir')); if (x.act === 'wish') chips.push(h('span.chip', icon('sparkles', 15), 'Dilek tutulur')); if (x.act === 'music') chips.push(h('span.chip', icon('music', 15), 'Müzik çalar')); if (x.act === 'cinema') chips.push(h('span.chip', aic('clapperboard', 15), 'Albümünüzü oynatır')); if (k === 'item' && n) chips.push(h('span.chip', aic('package', 15), `${n} adet sizde`)); if (k === 'wear' && x.price) chips.push(h('span.chip', aic('shirt', 15), 'Adada ve oyunlarda giyilir'));
      txt.replaceChildren(h('h3', x.name), h('p.dim', k === 'car' ? 'Yarışta ve adadaki arabanızda bu boya parlar.' : k === 'wear' ? { outfit: 'Tepeden tırnağa yeni bir hava.', acc: 'Küçük bir dokunuş, büyük bir fark.', hairStyle: 'Yeni saç, yeni enerji.', hair: 'Rengini değiştir, bakışlar dönsün.' }[x.slot] : x.d), h('div.sp-chips', chips));
      const buyB = () => btn([], () => buy(), { cls: 'primary block' }), B = []; const canWear = k !== 'item' && n;
      if (fresh || (k === 'item' && n && x.one)) { B.push(btn(k === 'item' ? 'Adaya yerleştir' : k === 'car' ? 'Arabana sür' : 'Giy', () => k === 'item' ? place() : (wear(x), audio.sfx('magic'), draw()), { cls: 'primary block', ic: k === 'item' ? 'move' : 'check' })); if (fresh) B.push(btn(k === 'item' ? 'Çantada kalsın' : 'Sonra', close, { cls: 'ghost block' })); }
      else if (canWear) B.push(on && x.slot !== 'acc' ? h('div.sp-on', aic('check', 20), k === 'car' ? 'Arabanda bu boya var' : 'Şu an üzerinde') : btn(on ? 'Çıkar' : k === 'car' ? 'Arabana sür' : 'Giy', () => { wear(x); audio.sfx('magic'); haptic.ok?.(); draw(); }, { cls: (on ? 'ghost' : 'primary') + ' block', ic: on ? 'x' : 'check' }));
      else if (lock) B.push(h('div.sp-lock', aic('lock', 22), h('div', h('b', `Ortak seviye ${x.lv} olduğunuzda açılır`), h('div.bar', h('i', { style: { width: lv / x.lv * 100 + '%' } })), h('span', `Şu an seviye ${lv}. Birlikte oynadıkça yükselir.`))));
      else { const b = buyB(); b.replaceChildren(h('span', left >= 0 ? 'Satın al' : 'Puanınız yetmiyor'), h('span.sp-pr', heartIcon(19), nf(x.price))); b.disabled = left < 0; B.push(b, h('p.sp-bal', left >= 0 ? `Ortak keseniz: ${nf(bal)}, sonrasında ${nf(left)} kalır` : `${nf(-left)} puan daha gerekiyor. Birkaç oyun yeter!`)); if (k === 'item' && n) B.push(btn('Sizdekini yerleştir', () => place(), { cls: 'ghost block', ic: 'move' })); }
      act.replaceChildren(...B);
    }
    let busy = false; async function buy() {
      if (busy) return; busy = true; const ok = await confirmBox(`${x.name} sizin olsun mu?`, `Ortak kesenizden ${nf(x.price)} sevgi puanı çıkacak. Geriye ${nf(S.hearts - x.price)} kalır.`, { yes: 'Alalım', no: 'Vazgeç' }); busy = false; if (!ok) return; if ((k !== 'item' && has(x)) || (k === 'item' && x.one && has(x))) { toast('Bu zaten sizin', { ic: 'check' }); return draw(); }
      if (!S.spend(x.price)) { toast('Kesenizde yeterli puan kalmadı', { ic: 'heart' }); return draw(); } if (k === 'item') { last = uid(); x.yeni ? aal(S, x.id, last) : S.set('isl/i/' + last, { t: x.id, by: role() }); if (x.yeni) last = 'h' + last; } else S.set(k === 'car' ? 'g/race/own/' + x.id : 'isl/own/' + x.id, 1); audio.sfx('unlock'); audio.chime(4); haptic.ok?.(); stand.parentNode.classList.add('got'); toast(`${x.name} artık sizin`, { ic: 'heart' }); bought = true; draw();
    }
    let last = null; function place() { const id = last || (x.yeni ? ayer(S, x.id) : 0) || layout(S).find(i => i.t === x.id && i.inv)?.id || layout(S).find(i => i.t === x.id)?.id; if (!id) return; close(); toIsland({ place: id }); }
    openNow = { draw, x }; draw();
  }
  let openNow = null;

  // ── senkron ──
  let deb; off.push(S.on('change', (k, v, remote) => {
    if (remote && k.startsWith('ada/esya/h') && v?.t && v.x == null && !told.has(k)) { told.add(k); const n = aad(v.t); if (n && YENI) toast(`${pName()} adanıza “${n}” aldı`, { ic: 'heart' }); } if (remote && k.startsWith('isl/i/') && v?.t && v.by && v.by !== role() && v.x == null) { const it = itemById(v.t); if (it && !told.has(k)) { told.add(k); toast(`${pName()} adanıza “${it.name}” aldı`, { ic: 'heart' }); } } if (!/^(isl\/|ada\/esya\/|g\/race\/|hearts|spent|c\/)/.test(k)) return; clearTimeout(deb); deb = setTimeout(() => { if (dead) return; if (S.hearts !== shown) { countUp(purse, S.hearts, { from: shown, ms: 700 }); shown = S.hearts; } setSig(); for (const c of CATS) fill(c); openNow?.draw(); }, 90);
  })); const told = new Set();
  audio.music('night', { vol: .5 }); setSig(); const cat = params?.cat && stalls.has(params.cat) ? params.cat : null; requestAnimationFrame(() => { if (dead) return; if (cat) go(cat, false); spy(); }); if (params?.item) { const x = [...ITEMS, ...WEAR, ...CARSKINS].find(i => i.id === params.item); if (x) open(x); }
  app.cur.onBack = () => { if (!fromIsland) return false; toIsland(); return true; };
  return () => { dead = true; clearTimeout(deb); off.forEach(f => f()); };
}

/** Döner kaidede canlı model. Yüklenene dek küçük resim görünür. */
async function preview(root, x) {
  const [{ THREE, createStage }, { loadPack, createMaterials, mergeGeo }, { createWorld }] = await Promise.all([import('../shared/gfx3d.js'), import('../games/island/pack.js'), import('../games/island/world.js')]); if (!root.isConnected) return; const k = kindOf(x), box = h('div.sp-3d'); root.append(box);
  const stage = createStage({ root: box }, { fov: 26, alpha: true, vignette: 0, bloom: .16, shadows: true, far: 300 }), W = createWorld(stage), o = new THREE.Group(), kill = []; const world = [...stage.scene.children]; W.env(); W.setSky('sunset', true); W.setGround([]); for (const c of stage.scene.children) if (!c.isLight && !(c.isObject3D && c.children.some(q => q.isLight))) c.visible = false; stage.scene.background = null; W.hemi.intensity = 1.5; W.key.intensity = 2.2; stage.scene.add(o);
  const pl = new THREE.Mesh(new THREE.CircleGeometry(30, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .24, color: '#1a0a2a' })); pl.receiveShadow = true; stage.scene.add(pl); let ch = null, car = null, li = [], raf = 0, dead = false, ang = -.45, vel = 0, drag = null;
  if (k === 'item') { const P = await loadPack(), M = await createMaterials(stage, W.W), it = P[x.m], m = new THREE.Matrix4(); kill.push(() => M.dispose()); if (it.s) { const q = new THREE.Mesh(mergeGeo([{ g: it.s, m }]), M.solid); q.castShadow = q.receiveShadow = true; o.add(q); } if (it.l) { const q = new THREE.Mesh(mergeGeo([{ g: it.l, m }]), M.leaf); q.castShadow = true; q.customDepthMaterial = M.leafDepth; o.add(q); } li = it.lights || []; if (x.id === 'araba') { const R = await import('../games/race/carmodel.js'); car = R.createCar(await R.loadCar(), carShared(S), '#ffb870'); car.group.scale.setScalar(.47); car.group.position.y = .045; car.group.rotation.y = 2.5; o.add(car.group); } }
  else if (k === 'car') { const R = await import('../games/race/carmodel.js'); car = R.createCar(await R.loadCar(), x, x.glow || '#ffb870'); car.group.rotation.y = 2.75; o.add(car.group); }
  else { const C = await import('../shared/chibi.js'); const l = lookOf(S, session.side || 'A', session.me?.avatar, overOf(x)); await C.loadChibi([l.kind]); ch = C.createChibi(l); ch.play('idle', { fade: 0 }); ch.setEmotion('happy', 60); ch.update(.05); o.add(ch.group); ang = .2; kill.push(() => ch.dispose()); }
  o.updateMatrixWorld(true); const bb = new THREE.Box3(); if (ch) bb.set(new THREE.Vector3(-.5, 0, -.4), new THREE.Vector3(.5, 1.62, .4)); else bb.setFromObject(o); const c = bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3()), v = new THREE.Vector3();
  const frame = () => { const as = Math.max(1, box.clientWidth / Math.max(1, box.clientHeight)), R = Math.max(s.y * .62, Math.hypot(s.x, s.z) * .54 / as) * 1.06, d = R / Math.tan(13 * Math.PI / 180), e = ch ? .06 : .30; stage.camera.position.set(0, c.y + d * e, d * Math.sqrt(1 - e * e)); stage.camera.lookAt(0, c.y, 0); }; o.children.forEach(q => { q.position.x -= c.x; q.position.z -= c.z; }); stage.onResize(frame);
  const dn = e => { drag = { x: e.clientX, a: ang }; stage.canvas.setPointerCapture?.(e.pointerId); }, mv = e => { if (!drag) return; const n = drag.a + (e.clientX - drag.x) * .012; vel = (n - ang) * 20; ang = n; }, up = () => { drag = null; }; box.addEventListener('pointerdown', dn); box.addEventListener('pointermove', mv); box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  let lt = performance.now(); const loop = t => { if (dead) return; raf = requestAnimationFrame(loop); const dt = Math.min(.05, (t - lt) / 1000); lt = t; if (!drag) { vel *= Math.exp(-3 * dt); ang += (vel + (ch ? 0 : .38)) * dt; if (ch) ang += (Math.sin(t / 1600) * .42 - ang) * Math.min(1, dt * 1.1); } o.rotation.y = ang; o.updateMatrixWorld(true); W.setLights(li.map(q => { v.set(q[0] - c.x, q[1], q[2] - c.z).applyMatrix4(o.matrixWorld); return { p: v.toArray(), i: q[3], size: q[4], color: q[5] }; })); ch?.update(dt); car?.update(dt, {}); W.tick(dt); W.W.uLampK.value = .6; stage.render(dt); };
  await stage.warm(); if (!root.isConnected) dead = true; else { root.classList.add('live'); raf = requestAnimationFrame(loop); } return { dispose() { if (dead && !raf) return; dead = true; cancelAnimationFrame(raf); kill.forEach(f => f()); W.dispose(); stage.dispose?.(); } };
}
