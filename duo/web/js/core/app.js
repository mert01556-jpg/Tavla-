// Ekran yönlendirici. Ekran modülü: js/screens/<ad>.js → export function mount(el, params, app) { …; return () => temizle; }
// Eski ekran, yenisi çizilip hazır olana dek yerinde kalır; arkada tek ve sürekli bir gökyüzü (#sky), altta tek bir gezinme çubuğu (#dock) vardır.
// Geçişler: sekmeler yan yana kayar (parmakla da çekilir, yarıda yön değiştirebilir); itilen ekran dokunulan yerden büyür; oyuna girerken adasına yaklaşılır.
import { h, clamp, sustur } from './util.js';
import { closeSheets, topSheet, confirmBox, toast } from './ui.js';
import { audio } from './audio.js';
import { exitApp, haptic } from './native.js';
import { runtime } from './runtime.js';
import { session } from './session.js';
import { surumUyari } from './surum.js';
import { gameById } from '../games/registry.js';
import './yarim.js';
import { dockBar, tabOf, openIsland, TABS } from '../screens/sh-dock.js';
import { skyCore, skyFocus } from '../screens/sh-sky.js';
import { spring, still, play, stop, freeze, tween, calm, wait, trail } from '../screens/sh-move.js';

const MODS = new Map(), view = () => document.getElementById('view'), root = () => document.getElementById('app');
// Uygulamanın ve sahnenin ölçüsü: hareket sırasında sorulursa bütün sayfa yeniden hesaplanır; onun yerine yalnız değişince ölçülür
const olcu = { w: 0, h: 0, l: 0, t: 0, vw: 0 }, olc = () => { const r = root()?.getBoundingClientRect(); if (r?.width) Object.assign(olcu, { w: r.width, h: r.height, l: r.left, t: r.top, vw: view().clientWidth }); };
{ const ro = new ResizeObserver(olc); ro.observe(root()); ro.observe(view()); addEventListener('resize', olc); }
const en = () => olcu.vw || view().clientWidth, kutu = () => { if (!olcu.w) olc(); return olcu; };
const load = async n => { let m = MODS.get(n); if (!m) MODS.set(n, m = await import(`../screens/${n}.js`)); return m; };
const isTab = n => { const i = tabOf(n); return i >= 0 && i < 4; }, SIDE = new Set(['settings']), DEPTH = { game: 1.5, levels: .7, shop: .5, settings: .25, connect: .45, welcome: .3 };
/** Ekranın ilk karesi hazır mı: görünen görseller çözülsün, iki kare geçsin (sınırlı bekler) */
const painted = async (el, ms) => { const alt = kutu().t + olcu.h, im = [...el.querySelectorAll('img')].filter(i => i.loading !== 'lazy' && i.src && i.getBoundingClientRect().top < alt).slice(0, 14); await Promise.race([Promise.all(im.map(i => i.decode().catch(() => {}))), wait(ms)]); await Promise.race([new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f))), wait(120)]); };

// ---------- sekmelerin yan yana duruşu ----------
const pose = d => { const W = en(), a = Math.min(1.1, Math.abs(d)); return { transform: `translate3d(${(d * W * 1.05).toFixed(1)}px,0,0) perspective(900px) translateZ(${(-a * 110).toFixed(1)}px) rotateY(${(-d * 13).toFixed(2)}deg)`, opacity: +(1 - a * .22).toFixed(3) }; };
/** Ekran içi derinlik: öndeki katmanlar biraz geriden gelir */
const DEEP = { home: [['.hm-art', .34], ['.hm-top', .1]], world: [['.wd-hero', .26], ['.wd-top', .1]], quests: [['.wd-hero', .26]], voice: [['.vc-stage', .24], ['.vc-comp', .1]], album: [['.ab-body', .16], ['.ab-fab', .3]] };
/** Geri dönünce kalınan yer: ekranın kaymış listeleri (sırası + yeri) */
const yerler = el => [...el.querySelectorAll('.scroll')].map((e, i) => [i, e.scrollTop]).filter(x => x[1] > 0);
/** İçerik geç dolabilir: yer bulunana dek kısa süre izlenir, kullanıcı dokunursa bırakılır */
const yerineKoy = (cur, yer) => { let birak = false; const son = performance.now() + 1600, dur = () => { birak = true; }; cur.el.addEventListener('pointerdown', dur, { once: true, passive: true, capture: true }); const koy = () => { if (birak || cur.dead) return; const l = cur.el.querySelectorAll('.scroll'); let eksik = false; for (const [i, y] of yer) { const e = l[i]; if (!e) { eksik = true; continue; } if (Math.abs(e.scrollTop - y) > 1) e.scrollTop = y; if (Math.abs(e.scrollTop - y) > 1) eksik = true; } if (eksik && performance.now() < son) requestAnimationFrame(koy); }; koy(); };
const layersOf = c => c._deep?.length ? c._deep : c._deep = (DEEP[c.name] || []).flatMap(([s, k]) => [...c.el.querySelectorAll(s)].filter(e => e.offsetParent !== null).slice(0, 3).map(e => [e, k]));

export const app = {
  cur: null, stack: [], layers: [], cam: still(0), _live: new Set(), _pt: null,

  /** go('home'), go('levels', {game:'race'}, {replace:true, root:true}) */
  async go(name, params = {}, { replace, root: isRoot, pop, tab, yer } = {}) {
    const token = this._tk = {}; closeSheets(); this.closeLayers(); this._dragEnd?.(); boot(); const bar = dockBar(this), ti = isTab(name) ? tabOf(name) : -1; if (ti >= 0 && isTab(this.cur?.name)) bar.aim(ti);
    const busy = setTimeout(() => this._tk === token && root().classList.add('busy'), 280), quiet = () => { clearTimeout(busy); if (this._tk === token) root().classList.remove('busy'); };
    let mod = MODS.get(name); if (!mod) try { mod = await load(name); } catch (e) { quiet(); if (this._tk === token && isTab(this.cur?.name)) bar.aim(tabOf(this.cur.name)); throw e; } if (this._tk !== token) return quiet();
    const old = this.cur, both = old && ti >= 0 && isTab(old.name);
    if (isRoot) this.stack = []; else if (old && !replace && old.name !== 'game') { if (both || tab) this.stack = name === 'home' ? [] : [{ name: 'home', params: {} }]; else this.stack.push({ name: old.name, params: old.params, yer: yerler(old.el) }); }
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur?.();
    this._retire(old, name); const cur = this._mount(name, params, mod); cur.origin = pop ? old?.origin : this._point();
    let err; try { await Promise.race([cur.job, wait(450)]); if (yer?.length && !cur.dead) yerineKoy(cur, yer); if (!cur.dead) await painted(cur.el, both ? 110 : 170); } catch (e) { err = e; }
    quiet(); if (cur.dead) { this._drop(cur); return cur.job; }
    if (err) { console.error(err); if (name !== 'home') { toast('Bu ekran açılamadı', { ic: 'triangle-alert' }); this.go('home', {}, { root: true }); } else this._show(cur, 'fade'); throw err; }
    this._show(cur, calm() ? 'fade' : both ? 'slide' : name === 'game' ? 'enter' : old?.name === 'game' ? 'leave' : !old ? 'first' : pop || (ti >= 0 && !isTab(old.name)) ? 'pop' : 'push', old); preload(); return cur.job;
  },

  /** Ekranı görünmeden kur */
  _mount(name, params, mod, peek) {
    const el = h('div.screen', { dataset: { screen: name, pending: 1 } }); el.style.opacity = '.001'; el.style.pointerEvents = 'none'; view().append(el);
    const cur = { name, params, el, tab: isTab(name) ? tabOf(name) : -1, slot: 0 }, was = this.cur; this.cur = cur;
    try { cur.job = Promise.resolve(mod.mount(el, params, this)); } catch (e) { cur.job = Promise.reject(e); }
    if (peek) this.cur = was; cur.job = cur.job.then(un => { cur.un = un || null; if (cur.gone) this._un(cur); }); cur.job.catch(() => {}); return cur;
  },
  _un(c) { const f = c.un; c.un = null; try { f?.(); } catch (e) { console.error(e); } },
  /** Ekran artık etkin değil ama görüntüsü geçiş bitene dek canlı kalır; temizliği kalkarken yapılır (oyun çerçevesi ve aynı ekranın yenisi: hemen) */
  _retire(c, next) { if (!c || c.dead) return; c.dead = true; c.el.style.pointerEvents = 'none'; if (c.name === 'game' || c.name === next) { c.gone = true; this._un(c); } },
  _drop(c) { this._live.delete(c); c.dead = true; stop(c.el); if (!c.gone) { c.gone = true; this._un(c); } sustur(c.el); c.el.remove(); },
  /** Uygulamanın ölçüsü {w, h, l, t} — sayfayı yeniden hesaplatmadan */ boyut: () => kutu(),
  _point() { const p = this._pt, r = kutu(); return p && performance.now() - p.t < 1200 ? [p.x - r.l, p.y - r.t] : [r.w / 2, r.h * .45]; },

  _show(cur, kind, old) {
    const el = cur.el, outs = [...this._live].filter(c => c !== cur), core = skyCore(), bar = dockBar(this); for (const o of outs) if (!o.shown) { this._drop(o); } this._live.add(cur); cur.shown = true; document.body.dataset.screen = cur.name; delete el.dataset.pending; el.style.pointerEvents = ''; this._fly?.();
    skyFocus(el); core.hold(false); if (cur.name === 'game') setTimeout(() => app.cur === cur && core.hold(true), 900); /* hazırlık ekranı göğü örter: oyun yüklenirken boşuna çizilmesin */ core.gz = DEPTH[cur.name] || 0; bar.show(cur.tab >= 0); if (cur.tab >= 0) bar.aim(cur.tab); const live = outs.filter(o => o.shown);
    if (kind === 'slide') return this._slide(cur, old);
    this.cam = still(0); cur.slot = 0; this._base = core.gx; for (const o of [cur, ...live]) for (const [e] of layersOf(o)) { e._pv?.cancel(); e._pv = null; }
    if (kind === 'first' || kind === 'fade') { stop(el); el.style.transform = ''; tween(el, { opacity: 1 }, { from: { opacity: .001 }, ms: kind === 'first' ? 420 : 150 }).then(ok => ok && (el.style.opacity = '')); for (const o of live) { freeze(o.el); tween(o.el, { opacity: 0 }, { ms: 170 }).then(ok => ok && this._drop(o)); } return; }
    const W = kutu().w, prev = live[live.length - 1], back = kind === 'pop' || kind === 'leave', side = !back && SIDE.has(cur.name) || kind === 'pop' && SIDE.has(prev?.name);
    const [ox, oy] = kind === 'pop' ? prev?.origin || cur.origin : cur.origin, art = this._flyArt(prev, cur, kind), at = art ? art.map(v => v.toFixed(0) + 'px').join(' ') : `${ox}px ${oy}px`;
    el.style.zIndex = back ? 0 : 2; for (const o of live) { freeze(o.el); o.el.style.zIndex = 1; }
    const id = 'none', out = (o, to, k) => tween(o.el, to, k).then(ok => ok && this._drop(o)), inn = (from, k) => { el.style.transformOrigin = side ? '' : at; return tween(el, { transform: id, opacity: 1 }, { from, ...k }).then(ok => { if (!ok) return; for (const p of ['transform', 'opacity', 'transformOrigin', 'zIndex']) el.style[p] = ''; }); };
    for (const o of live) if (o.el.style.transform === '' || o.el.style.transform === 'none') o.el.style.transformOrigin = side ? '' : at;
    if (side && !back) { inn({ transform: `translate3d(${W}px,0,0) scale(.94)`, opacity: .4 }, { ms: 440 }); for (const o of live) out(o, { transform: `translate3d(${-W}px,0,0) scale(.94)`, opacity: .4 }, { ms: 440 }); }
    else if (side) { inn({ transform: `translate3d(${-W}px,0,0) scale(.94)`, opacity: .4 }, { ms: 420 }); for (const o of live) out(o, { transform: `translate3d(${W}px,0,0) scale(.94)`, opacity: .4 }, { ms: 420 }); }
    else if (kind === 'enter') { inn({ transform: 'scale(1.16)', opacity: 0 }, { ms: 400, delay: art ? 170 : 40, ease: 'cubic-bezier(.3,.7,.3,1)' }); for (const o of live) out(o, { transform: 'scale(1.75)', opacity: 0 }, { ms: 430, ease: 'cubic-bezier(.5,0,.6,1)' }); }
    else if (kind === 'leave') { inn({ transform: 'scale(1.42)', opacity: 0 }, { ms: 520, delay: 40, ease: 'cubic-bezier(.2,.75,.2,1)' }); for (const o of live) out(o, { opacity: 0 }, { ms: 240 }); }
    else if (kind === 'pop') { inn({ transform: 'scale(1.16)', opacity: 0 }, { ms: 420 }); for (const o of live) out(o, { transform: 'scale(.8)', opacity: 0 }, { ms: 190 }); }
    else { inn({ transform: 'scale(.8)', opacity: 0 }, { ms: 400, delay: 50 }); for (const o of live) out(o, { transform: 'scale(1.18)', opacity: 0 }, { ms: 260 }); }
  },

  /** Ortak görsel: oyunun adası iki ekranda da varsa birinden öbürüne süzülür. Döner: yakınlaşma merkezi */
  _flyArt(a, b, kind) {
    if (!a || root().classList.contains('dr-on')) return null; const R = root().getBoundingClientRect(), find = c => { let best, big = 90; for (const e of c.el.querySelectorAll('.w-art[data-art]')) { const r = e.getBoundingClientRect(), s = Math.min(r.width, r.height); if (s > big && r.right > R.left + 40 && r.left < R.right - 40 && r.bottom > R.top + 30 && r.top < R.bottom - 40 && getComputedStyle(e).visibility !== 'hidden') { big = s; best = { e, id: e.dataset.art, s, x: r.left + r.width / 2 - R.left, y: r.top + r.height / 2 - R.top }; } } return best; };
    const q = find(b), p = find(a) || (kind === 'leave' && q ? { s: R.width * 1.9, x: R.width / 2, y: R.height * .45, id: q.id } : null); if (!q) return p ? [p.x, p.y] : null; if (!p || p.id !== q.id) return [q.x, q.y];
    const src = q.e.querySelector('img'); if (!src) return [q.x, q.y]; const f = h('div.fly', { style: { left: q.x - q.s / 2 + 'px', top: q.y - q.s / 2 + 'px', width: q.s + 'px', height: q.s + 'px' } }, h('img', { src: src.currentSrc || src.src, alt: '' })); view().after(f);
    const k = p.s / q.s, from = `translate3d(${p.x - q.x}px,${p.y - q.y}px,0) scale(${k})`, mid = kind === 'enter' ? { transform: `translate3d(${(R.width / 2 - q.x) * .7}px,${(R.height * .42 - q.y) * .5}px,0) scale(${Math.max(k, 1) * 1.5})`, offset: .46, easing: 'cubic-bezier(.4,0,.2,1)' } : null, ms = kind === 'enter' ? 620 : kind === 'leave' ? 540 : 430;
    const done = () => { if (this._fly !== done) return; this._fly = null; an.cancel(); f.remove(); q.e.style.visibility = ''; if (p.e) p.e.style.visibility = ''; }; q.e.style.visibility = 'hidden'; if (p.e) p.e.style.visibility = 'hidden';
    const an = f.animate([{ transform: from, opacity: p.e ? 1 : 0, easing: 'cubic-bezier(.3,.1,.3,1)' }, ...(p.e ? [] : [{ opacity: 1, offset: .2 }]), mid, { transform: 'none', opacity: 1 }].filter(Boolean), { duration: ms, easing: mid ? 'linear' : 'cubic-bezier(.2,.8,.2,1)' }); this._fly = done; an.finished.then(done, () => {}); return [q.x, q.y];
  },

  // ---------- sekme kaydırma ----------
  _slide(cur, old) {
    const live = [...this._live].filter(c => c !== cur && c.shown), same = live.find(c => c.name === cur.name); let v = this.cam.speed(), c = this.cam.now();
    if (same) { cur.slot = same.slot; this._drop(same); } else { const dir = Math.sign(cur.tab - (old?.tab ?? 0)) || 1; cur.slot = (old?.slot || 0) + dir; const q = live.find(o => o.slot === cur.slot); if (q) { q.el.style.zIndex = -1; q.fade = 1; } }
    this._run(cur, c, v);
  },
  /** Kamerayı cur'ün yuvasına götür; geçiş bitince öbürleri toplanır */
  _run(cur, c, v) {
    const sp = this.cam = spring(c, cur.slot, { v, w: 13.5 }), core = skyCore(), live = [...this._live].filter(x => x.shown); core.gx = (this._base || 0) + cur.slot;
    for (const o of live) { o.el.style.zIndex ||= ''; const p = o.fade ? (x, _) => ({ ...pose(o.slot - x), opacity: +(pose(o.slot - x).opacity * clamp(1 - Math.abs(x - c) * 3)).toFixed(3) }) : x => pose(o.slot - x), r = play(o.el, sp, p); this._deep(o, sp); if (o === cur) r.then(ok => { if (ok && this.cam === sp) this._settle(cur); }); }
  },
  _deep(o, sp) { for (const [e, k] of layersOf(o)) { e._pv?.cancel(); const W = en(), n = Math.max(2, Math.ceil(sp.dur * 30)), f = x => ({ translate: `${((o.slot - x) * W * k).toFixed(1)}px 0px` }); e._pv = e.animate(Array.from({ length: n + 1 }, (_, i) => f(i === n ? sp.to : sp.at(sp.dur * i / n))), { duration: sp.dur * 1000 }); } },
  _settle(cur) { for (const o of [...this._live]) if (o !== cur) this._drop(o); this._base = (this._base || 0) + cur.slot; cur.slot = 0; this.cam = still(0); stop(cur.el); for (const p of ['transform', 'opacity', 'zIndex']) cur.el.style[p] = ''; for (const [e] of layersOf(cur)) { e._pv?.cancel(); e.style.translate = ''; } },

  // ---------- katmanlar (yan menü, rulet): geri tuşu önce onları kapatır ----------
  layer(o) { this.layers.push(o); return () => { const i = this.layers.indexOf(o); if (i >= 0) this.layers.splice(i, 1); }; },
  closeLayers() { for (const l of [...this.layers]) l.close(); },
  /** Yan menü */
  drawer: async open => { const m = await import('../screens/sh-drawer.js'); return open === false ? m.drawer.close() : m.drawer.open(); },

  /** Geri: açık sayfa → katman → ekranın kendi onBack'i → yığın → çıkış */
  async back() {
    const s = topSheet(); if (s) { s.onBack ? s.onBack() : !s.lock && s.close(); return; }
    const l = this.layers[this.layers.length - 1]; if (l) return void (l.back ? l.back() : l.close());
    if (this.cur?.onBack && this.cur.onBack() !== false) return; const p = this.stack.pop();
    if (p) { const st = this.stack.slice(), j = this.go(p.name, p.params, { replace: true, pop: true, yer: p.yer }); this.stack = st; await j; return; }
    if (!['home', 'welcome'].includes(this.cur?.name)) return this.go('home', {}, { root: true, pop: true });
    if (await confirmBox('Çıkmak istiyor musunuz?', this.cur?.name === 'welcome' ? 'Dilediğin an geri dön, burada olacağız.' : 'Partnerin seni bekliyor olabilir.', { yes: 'Çık', no: 'Kal' })) exitApp();
  },
};

// ---------- parmakla sekme değiştirme ----------
let booted;
function boot() {
  if (booted) return; booted = true; skyCore(); dockBar(app); const V = view(); let G = null, eat = 0;
  addEventListener('pointerdown', e => { app._pt = { x: e.clientX, y: e.clientY, t: performance.now() }; }, { capture: true, passive: true });
  /** Bu öğe yatay hareketi kendisi kullanıyorsa sekme kaydırma karışmaz */
  const own = t => { for (let n = t; n && n !== V; n = n.parentElement) { if (n.matches?.('input,textarea,canvas,[data-noswipe],.vc-send,.lfw,.lf-tog,.av')) return !n.matches('canvas') || !n.closest('.vc-stage,.wd-orb'); if (n.scrollWidth > n.clientWidth + 4) { const c = getComputedStyle(n); if (c.touchAction !== 'pan-y' && /auto|scroll/.test(c.overflowX)) return true; } } return false; };
  const drawer = () => MODS.get('sh-drawer')?.drawer;
  V.addEventListener('pointerdown', e => { if (G && e.isPrimary) up({ type: 'pointercancel', pointerId: G.id, timeStamp: e.timeStamp }); /* bırakma olayı kaybolmuş eski dokunuş */ if (G || !e.isPrimary || (e.pointerType === 'mouse' && e.button) || app.cur?.tab < 0 || !app.cur || app.layers.length || topSheet()) return; const x = e.clientX - kutu().l; G = { id: e.pointerId, x: e.clientX, y: e.clientY, edge: x < 28, own: own(e.target), at: e.timeStamp, s: null }; });
  const begin = (e, dx) => {
    const cur = app.cur, dir = dx < 0 ? 1 : -1; G.x -= dir * 11; G.dir = dir; G.s = trail(G.at); if (dir < 0 && (G.edge || cur.tab === 0)) { const d = drawer(); if (!d) { app.drawer(); return false; } G.dr = d; d.grab(); return true; }
    if (G.own) return false; const n = cur.tab + dir, t = TABS[n]; if (!t) return false; G.from = cur; const t0 = (app.cam.now() - cur.slot) * dir; G.x += t0 * dir * en(); for (const o of app._live) stop(o.el); app._dragEnd = () => finish(false, 0);
    if (t.id !== 'island') { const m = MODS.get(t.id); if (!m) { load(t.id).catch(() => {}); G.hard = true; } else { const nb = G.nb = app._mount(t.id, {}, m, true); nb.slot = cur.slot + dir; const q = [...app._live].find(o => o.slot === nb.slot); if (q) app._drop(q); app._live.add(nb); nb.shown = true; } }
    G.t = t0; G.s = trail(G.at, t0); put(); return true;
  };
  const put = () => { const { from, dir } = G, t = G.t || 0; app.cam = still(from.slot + dir * t); for (const o of app._live) { Object.assign(o.el.style, pose(o.slot - app.cam.to)); for (const [e, k] of layersOf(o)) { e._pv?.cancel(); e.style.translate = `${((o.slot - app.cam.to) * en() * k).toFixed(1)}px 0px`; } } dockBar(app).drag(from.tab + dir * t); const s = skyCore(); s.gx = s.x = (app._base || 0) + app.cam.to; };
  const finish = (go, v) => { const g = G; G = null; app._dragEnd = null; if (!g?.from) return; const { from, nb, dir } = g, clear = c => { for (const [e] of layersOf(c)) e.style.translate = ''; }; if (go && nb) { app._tk = {}; app._retire(from); app.cur = nb; document.body.dataset.screen = nb.name; app.stack = nb.name === 'home' ? [] : [{ name: 'home', params: {} }]; delete nb.el.dataset.pending; nb.el.style.pointerEvents = ''; skyFocus(nb.el); audio.sfx('swoosh', { vol: .7 }); haptic(8); preload(); } else { if (nb) app._retire(nb); if (go && TABS[from.tab + dir]?.id === 'island') { audio.sfx('swoosh'); openIsland(); } }
    const to = app.cur; for (const o of app._live) clear(o); dockBar(app).aim(to.tab, v * dir); app._run(to, app.cam.to, v * dir); };
  V.addEventListener('pointermove', e => { if (!G || e.pointerId !== G.id) return; let dx = e.clientX - G.x; const dy = e.clientY - G.y;
    if (!G.on) { if (Math.hypot(dx, dy) < 11) return; if (Math.abs(dx) < Math.abs(dy) * 1.25 || calm() && !G.edge && dx < 0 || !begin(e, dx)) { G = null; return; } G.on = true; try { V.setPointerCapture(G.id); } catch {} dx = e.clientX - G.x; }
    if (G.dr) { G.s.add(e.timeStamp, dx); G.dr.drag(dx, e.clientY); return; }
    const W = en(); let t = -dx * G.dir / W; if (t < 0) t = [...app._live].some(o => o.slot === G.from.slot - G.dir) ? Math.max(-1, t) : t / (1 - t * 5); else if (!G.nb) t = t / (1 + t * 3); else if (t > 1) t = 1; G.t = t; G.s.add(e.timeStamp, t); put(); });
  const up = e => { if (!G || e.pointerId !== G.id) return; const g = G; if (!g.on) { G = null; return; } eat = performance.now(); const v = g.s.speed(e.timeStamp) * 1000; if (g.dr) { G = null; g.dr.release(v); return; }
    const t = g.t || 0; finish(e.type !== 'pointercancel' && (g.nb ? t > .3 && v > -.5 || v > .9 && t > .03 : t > .17), clamp(v, -7, 7)); };
  V.addEventListener('pointerup', up); V.addEventListener('pointercancel', up);
  V.addEventListener('click', e => { if (performance.now() - eat < 320) { e.stopPropagation(); e.preventDefault(); } }, true);
}

// ---------- ön yükleme: sekmeler arasında bekleme olmasın ----------
let warmed; const idle = f => (globalThis.requestIdleCallback || (g => setTimeout(g, 200)))(f, { timeout: 1500 });
function preload() { if (warmed || app.cur?.name === 'game') return; warmed = true; const q = ['home', 'world', 'levels', 'game', 'voice', 'album', 'sh-drawer', 'sh-rulet', 'settings', 'connect']; const next = () => { const n = q.shift(); if (n) idle(() => load(n).catch(e => console.warn('ön yükleme', n, e.message)).finally(next)); }; setTimeout(next, 200); }

// ---------- oyun ile kabuk arası ----------
runtime.on('phase', p => {
  const c = app.cur; if (p === 'play') { setTimeout(() => { if (runtime.phase === 'play' && app.cur?.name === 'game') skyCore().run(false); }, 700); return; }
  if (p !== 'idle' || c?.name !== 'game') return; // oyun sahnesi aynı karede kalkar: yerine gökyüzü ve oyunun adası gelir, boş kare olmaz
  skyCore().hold(false); skyCore().run(true); if (!c.el.querySelector('.rd:not(.bye)')) c.el.querySelector('.gm-host')?.append(h('div.gm-cover', h('div.w-art', { dataset: { art: last } }, h('img', { src: `assets/art/worlds/${last}.webp`, alt: '', onerror: e => e.target.remove() }))));
});
let last = '';
globalThis.__back = () => { app.back(); return true; };
runtime.on('enter', d => { last = d.game; return app.go('game', {}, {}); });
// Eski sürümde kalan telefon, artık olmayan bir oyuna çağırabilir (ya da yarım kalmış birini sürdürmek ister): boşuna beklemesin
for (const t of ['g:invite', 'g:rejoin']) session.onMsg(t, x => { if (!x?.id || gameById(x.game)) return; session.send('g:quit', { id: x.id }); if (!surumUyari()) toast(`${session.partner?.name || 'Partnerin'} artık DUO’da olmayan bir oyun açtı. Telefonundaki DUO güncellenince oyunlarınız aynı olur.`, { ic: 'info', ms: 4600 }); });
