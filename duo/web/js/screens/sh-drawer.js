// Yan menü: soldan yaylanarak açılır, arkadaki dünya geriye çekilir. Oyunlar alt alta yatay afiş şeritleri olarak kıvrımından açılır.
// drawer.open() / close() / grab() → drag(dx, y) → release(v)   (parmakla çekme: core/app.js; v: px/sn)
import { h, clamp, fmt } from '../core/util.js';
import { icon, ibtn, avatar, toast } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';
import { store, local, defterler } from '../core/store.js';
import { session } from '../core/session.js';
import { voice } from '../core/voice.js';
import { app } from '../core/app.js';
import { GAMES, KINDS, gameById } from '../games/registry.js';
import { totalStars, series } from '../core/progress.js';
import { spring, still, play, calm, trail } from './sh-move.js';
import { openIsland } from './sh-dock.js';
import { skyCore } from './sh-sky.js';
import { bannerArt, worldArt, quickPlay, connState, loadLevels, recents, favs, GICON, pName } from './sh-lib.js';
import { pairOrder, coupleName, connSheet, duelScore, shortName } from './sh-couple.js';
import { VAKITLER, vakitte, vakitYazisi } from './sh-vakit.js';
import { runtime } from '../core/runtime.js';

const root = () => document.getElementById('app'), $ = id => document.getElementById(id);
/** Aramada büyük/küçük harf ve Türkçe işaretler fark etmesin */
const plain = s => s.toLocaleLowerCase('tr').replace(/[ıİ]/g, 'i').normalize('NFD').replace(/[\u0300-\u036f’'. ]/g, '');
const TABS = [{ id: '', title: 'Hepsi' }, ...KINDS], MORE = { race: 'araba yarış', golf: 'mini golf top delik sopa değirmen', tavla: 'zar', hockey: 'hokey', words: 'kelime harf', pisti: 'kart iskambil', yedili: 'kart iskambil yedi pis yedili tek uno renk sayı', pool: 'top bilardo', okey: 'taş istaka', penalty: 'futbol top kale', wheel: 'çark', four: 'connect bağla', battle: 'gemi savaş', quiz: 'soru bilgi', draw: 'resim çizim', names: 'hayvan bitki', tassur: 'taş sayı okey zincir sütun it', xox: 'üç taş çarpı yuvarlak tic tac kaybolan sos', sonkat: 'otel asansör sigorta blöf gerilim hayatta kalma', detective: 'gizem katil polis', worlds: 'platform', birds: 'kuş uçuş', telepathy: 'soru tanıma', secrets: 'doğruluk cesaret', island: 'ada ev tarla balık köpek bahçe' };
const hay = Object.fromEntries(GAMES.map(g => [g.id, plain([g.title, g.sub, KINDS.find(k => k.id === g.kind).title, MORE[g.id]].join(' '))]));

let el, P, dim, lens, sc, list, bar, W = 0, x = still(0), open = false, off = [], unlayer, kind = '', q = '', dragY = 0, live = false, vakit = '';

// ---------- hareket: tek yay, dört katman ----------
const pP = v => ({ transform: `translate3d(${((v - 1) * W).toFixed(1)}px,0,0)` });
const pD = v => ({ opacity: clamp(v).toFixed(3) });
/** Arkadaki dünya sağa ve geriye çekilir; gökyüzü yerinde kalır */
const pV = v => { const a = clamp(v, 0, 1.12); return { translate: `${(a * W * .3).toFixed(1)}px 0px`, scale: (1 - a * .1).toFixed(4) }; };
/** Kenardaki ışık merceği: hız ve çekme arttıkça şişer */
const pL = (v, s = 0, pull = 0) => ({ transform: `translate3d(0,${dragY.toFixed(0)}px,0) scaleX(${clamp(Math.abs(s) * .11 + pull, .02, 1.15).toFixed(3)})` });
const world = () => [$('view'), $('dock')];
function put(v, pull) { x = still(v); for (const [e, p] of [[P, pP(v)], [dim, pD(v)], [lens, pL(v, 0, pull)], ...world().map(e => [e, pV(v)])]) { e._mv?.cancel(); e._mv = null; Object.assign(e.style, p); } }
function run(to, v = 0) {
  const from = x.now(), sp = x = spring(from, to, { v, w: to ? 15 : 17, z: to ? .74 : 1 }); open = !!to; root().classList.toggle('dr-on', open); live = true;
  if (calm()) { put(to); P.animate([{ opacity: to ? 0 : 1 }, { opacity: to ? 1 : 0 }], 140); return to ? null : rest(); }
  const c = skyCore(); c.gx += (to - from) * -.25; for (const e of world()) play(e, sp, pV); play(dim, sp, pD); play(lens, sp, pL); play(P, sp, pP).then(ok => { if (ok && !to && x === sp) rest(); });
}
/** Kapanınca izi kalmasın: arkadaki katmanlar eski hâline, menü görünmez */
function rest() { live = false; el.classList.remove('vis', 'opened'); for (const e of world()) { e._mv = null; e.style.translate = e.style.scale = ''; } off.forEach(f => f()); off = []; }
function show() {
  build(); W = P.offsetWidth; if (!el.classList.contains('vis')) { q = ''; bar.inp.value = ''; el.classList.add('vis'); drawAll(); sc.scrollTop = 0; el.classList.remove('opened'); void el.offsetWidth; const gec = setTimeout(refresh, 700); off.push(() => clearTimeout(gec)); // görünen şeritler hemen, gerisi açılış hareketi bitince tazelenir
    let tm; const later = () => { surum++; tm ||= setTimeout(() => { tm = 0; refresh(); }, 160); }; off.push(store.on('change', later), session.on('status', later), session.on('partner', later), session.on('blob', later), voice.on('change', later), () => clearTimeout(tm)); }
  el.classList.add('opened'); unlayer ||= app.layer({ close, back: close });
}
function close(v = 0) { if (!el || !live && !open) return; bar.inp.blur(); unlayer?.(); unlayer = null; if (open) audio.sfx('swoosh', { vol: .5, pitch: .85 }); run(0, typeof v === 'number' ? v : 0); }

export const drawer = {
  get on() { return open; },
  open(v = 0) { show(); dragY = 0; run(1, v); }, close,
  grab() { show(); live = true; root().classList.add('dr-on'); audio.sfx('whoosh', { vol: .5 }); haptic(8); },
  drag(dx, y) { const v = Math.max(0, dx) / W, r = root().getBoundingClientRect(); dragY = y - r.top - r.height / 2; put(v > 1 ? 1 + (v - 1) / (1 + (v - 1) * 9) : v, .3 + .55 * Math.sin(Math.PI * clamp(v))); },
  release(v) { const u = v / W, at = x.now(), go = u > 1.1 || at > .38 && u > -1.1; if (go) { haptic.tap(); run(1, clamp(u, -8, 8)); } else close(clamp(u, -8, 8)); },
};

// ---------- kurulum ----------
function build() {
  if (el) return;
  const inp = h('input', { type: 'text', inputMode: 'search', placeholder: 'Oyun ara', 'aria-label': 'Oyun ara', autocomplete: 'off', spellcheck: false, enterKeyHint: 'search', maxLength: 24, oninput: () => { q = plain(inp.value); clr.hidden = !inp.value; drawList(false); }, onkeydown: e => e.key === 'Enter' && inp.blur() }), clr = h('button.dw-x', { 'aria-label': 'Aramayı temizle', hidden: true, onclick: () => { inp.value = ''; q = ''; clr.hidden = true; drawList(false); audio.sfx('tick'); } }, icon('x', 17));
  const ink = h('i.dw-ink'), tabs = TABS.map((t, i) => h('button', { onclick: () => { const tum = !t.id && vakit; if (kind === t.id && !q && !tum) return sc.scrollTo({ top: 0, behavior: 'smooth' }); kind = t.id; if (tum) { vakit = ''; bar.vakIsaret(); } audio.sfx('pop'); haptic.tap(); inp.value = q = ''; clr.hidden = true; mark(); sc.scrollTop = Math.min(sc.scrollTop, bar.el.offsetTop); drawList(true); } }, t.icon && icon(t.icon, 16), h('span', t.title)));
  const mark = () => { const i = TABS.findIndex(t => t.id === kind); tabs.forEach((b, j) => { b.classList.toggle('on', i === j); b.setAttribute('aria-pressed', i === j); }); const b = tabs[i]; ink.style.transform = `translateX(${b.offsetLeft}px)`; ink.style.width = b.offsetWidth + 'px'; };
  bar = { inp, mark, el: h('div.dw-bar', h('label.dw-q', icon('search', 19), inp, clr), h('div.dw-tabs', { role: 'group', 'aria-label': 'Oyun türü' }, ink, tabs)) };
  list = h('div.dw-list'); const head = h('div.dw-head'), room = h('div.dw-room');
  const spin = h('button.dw-rl', { onclick: () => { audio.sfx('go'); haptic.ok(); const k = kind; close(); import('./sh-rulet.js').then(m => m.openRulet({ kind: k })); } }, h('span.dw-rl-w', { html: wheelSvg() }), h('span.grow', h('b', 'Bu akşam ', h('span', 'ne oynasak?')), h('small', 'Çevirin, kararı yıldızlar versin')));
  const vk = VAKITLER.map(v => h('button', { 'aria-pressed': false, onclick: () => { vakit = vakit === v.id ? '' : v.id; audio.sfx('pop'); haptic.tap(); vakIsaret(); drawList(true); } }, icon(v.icon, 16), h('span', v.title))), vakIsaret = () => vk.forEach((b, i) => { const on = VAKITLER[i].id === vakit; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  bar.vk = h('div.dw-vk', { role: 'group', 'aria-label': 'Ne kadar vaktiniz var?' }, vk); bar.vakIsaret = vakIsaret; sc = h('div.scroll.dw-sc', head, h('div.dw-duo', spin, room), bar.el, bar.vk, list);
  const link = (ic, t, fn, aria = t) => h('button', { 'aria-label': aria, onclick: () => { audio.sfx('tap'); haptic.tap(); fn(); } }, h('i', icon(ic, 21)), h('span', t));
  const tab = n => () => app.cur?.name === n ? close() : app.go(n, {}, { tab: true });
  const foot = h('div.dw-ft', link('globe', 'Dünyamız', tab('world')), link('mic', 'Sohbet', tab('voice'), 'Sesli Sohbet'), link('images', 'Anılar', tab('album')), link('tree-palm', 'Adamız', () => { close(); openIsland(); }), link('shopping-bag', 'Mağaza', () => app.go('shop').catch(() => toast('Mağaza açılamadı, bir daha dener misin?', { ic: 'shopping-bag' }))), link('settings', 'Ayarlar', () => app.go('settings')));
  lens = h('div.dw-lens', { html: '<svg viewBox="0 0 60 600" preserveAspectRatio="none"><defs><linearGradient id="dwl" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#6fdcf5"/><stop offset=".5" stop-color="#ffd27a"/><stop offset="1" stop-color="#ff8fc4"/></linearGradient></defs><path d="M0 0C0 150 58 200 58 300S0 450 0 600Z" fill="#1b2458"/><path d="M0 0C0 150 58 200 58 300S0 450 0 600" fill="none" stroke="url(#dwl)" stroke-width="2.4" vector-effect="non-scaling-stroke"/></svg>' });
  P = h('aside.dw-p', { role: 'dialog', 'aria-label': 'Yan menü' }, h('i.dw-bg'), h('i.dw-edge'), h('div.dw-lw', lens), sc, foot); dim = h('div.dw-dim', { onclick: () => close() }); el = h('div.dw', { id: 'drawer' }, dim, P); root().append(el); W = P.offsetWidth;
  Object.assign(bar, { head, room }); swipeClose(); sc.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(parallax); }, { passive: true });
  addEventListener('resize', () => { if (!open) return; W = P.offsetWidth; put(1); mark(); });
}
const SOFA = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3"/><path d="M2 13a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v4a1.500 1.500 0 0 1-1.500 1.500h-17A1.500 1.500 0 0 1 2 17zM12 5v10M5 18.500V20M19 18.500V20"/></svg>';
const wheelSvg = () => { const C = ['#6fdcf5', '#ff8fc4', '#ffd27a', '#8f8cff', '#6fdc9e', '#ff9a7a', '#5fb4ff', '#ff7fb4']; let s = ''; C.forEach((c, i) => { const a = i * Math.PI / 4, b = a + Math.PI / 4, p = t => `${(24 + 20 * Math.cos(t)).toFixed(1)} ${(24 + 20 * Math.sin(t)).toFixed(1)}`; s += `<path d="M24 24L${p(a)}A20 20 0 0 1 ${p(b)}Z" fill="${c}"/>`; }); return `<svg class="dw-wh" viewBox="0 0 48 48">${s}<circle cx="24" cy="24" r="20" fill="none" stroke="#fff3d0" stroke-width="2.4"/></svg><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="6.500" fill="#2a1650" stroke="#fff3d0" stroke-width="2"/><path d="M24 9l-4.500-7h9z" fill="#fff3d0" stroke="#2a1650" stroke-width="1.500" stroke-linejoin="round"/></svg>`; };

// ---------- içerik ----------
function drawHead() {
  const c = connState(), [a, b] = pairOrder(), full = coupleName(), nm = full.length > 21 && session.partner ? `${shortName(a.name)} & ${shortName(b.name)}` : full;
  bar.head.replaceChildren(h('button.dw-who', { onclick: () => { audio.sfx('tap'); haptic.tap(); session.paired || session.online ? connSheet(app) : app.go('connect'); } }, h('span.dw-av', { class: c.tone }, avatar({ ...a, hue: 'cyan' }, 48), avatar({ ...b, hue: 'pink' }, 48)), h('span.grow', h('b', { style: { fontSize: Math.max(13, Math.min(20, (app.boyut().w - 210) / (nm.length * .565))).toFixed(1) + 'px' } }, nm), h('small', { class: c.tone }, h('i'), session.online ? `${pName()} burada` : c.short))), ibtn('x', () => close(), { aria: 'Yan menüyü kapat', sfx: 'tick' }));
  const on = voice.room, sw = h('button.dw-rm', { role: 'switch', 'aria-checked': on, class: on ? 'on' : '', onclick: () => { audio.sfx('pop'); haptic.tap(); const v = !voice.room; voice.setRoom(v); toast(v ? 'Aynı odadasınız: sesli sohbet sustu' : 'Uzaktasınız: sesiniz yine açık', { ic: v ? 'mic-off' : 'mic' }); drawHead(); } }, h('span.dw-ri', { html: SOFA }), h('span.dw-sw', h('i')), h('b', 'Yan yanayız')); bar.room.replaceChildren(...(session.paired ? [sw] : []));
}
const status = g => { if (vakit) return h('span', icon('timer', 15), vakitYazisi(vakit, g.id)); if (g.vs) { const s = series(g.id); return s.A + s.B + s.draw ? duelScore(s) : h('span', 'İlk kapışma bekliyor'); } if (g.hub) return h('span', icon('sparkles', 15), 'Seviye ' + store.level.level); const n = totalStars(g.id), st = icon('star', 15), t = h('em'); st.classList.add('fillh'); const e = h('span.dw-st', st, h('b', fmt(n)), t); loadLevels(g.id).then(L => { if (L.total) t.textContent = ' / ' + fmt(L.total * 3); else if (!n) t.textContent = ' yıldız'; }); return e; };
/** Bir oyun şeridi. Dokun: oyunun ekranı • basılı tut ya da ▶: hemen başla */
function strip(g, i) {
  const st = h('div.dw-s'), heart = h('button.dw-h', { onclick: e => { e.stopPropagation(); const on = favs.toggle(g.id); surum++; audio.sfx(on ? 'heart' : 'tick'); haptic.tap(); heart.classList.remove('pop'); void heart.offsetWidth; if (on) heart.classList.add('pop'); redraw(); if (!q) syncFavs(); } }), redraw = () => { const m = favs.has(g.id), t = favs.theirs().includes(g.id); heart.className = 'dw-h' + (m ? ' me' : '') + (t ? ' ot' : '') + (heart.classList.contains('pop') ? ' pop' : ''); heart.replaceChildren(icon('heart', 21)); heart.setAttribute('aria-label', m ? `${g.title} favorilerden çıkar` : `${g.title} favorilere ekle`); heart.setAttribute('aria-pressed', m); st.replaceChildren(status(g)); row.imza = surum + vakit; };
  const start = () => { audio.sfx('go'); haptic.ok(); const v = vakit; close(); g.hub ? openIsland() : quickPlay(g.id, v); }, go = () => { audio.sfx('tap'); haptic.tap(); if (g.hub) { close(); return openIsland(); } local.set('homeWorld', g.id); local.set('homeKind', ''); app.go('levels', { game: g.id }); };
  const pl = h('button.dw-pl', { 'aria-label': `${g.title}: hemen oyna`, onclick: e => { e.stopPropagation(); start(); } }, h('i.dw-ho'), icon(g.vs ? 'swords' : 'play', 20)), art = bannerArt(g.id, i > 6), row = h('div.dw-g', { role: 'button', tabIndex: 0, 'aria-label': `${g.title}, ${g.sub}`, dataset: { game: g.id }, style: { '--i': i, '--c1': g.c1, '--c2': g.c2, '--s0': g.sky[0], '--s1': g.sky[1] } }, art, h('i.dw-sh'), h('div.dw-t', h('b', { class: g.title.length > 14 ? 's' : '' }, g.title), h('small', g.sub), st), heart, pl);
  let t = 0, held = 0, x0, y0; const cancel = () => { clearTimeout(t); t = 0; row.classList.remove('hold'); };
  row.addEventListener('pointerdown', e => { if (e.target.closest('button') || e.button) return; x0 = e.clientX; y0 = e.clientY; held = 0; clearTimeout(t); t = setTimeout(() => { row.classList.add('hold'); t = setTimeout(() => { held = 1; cancel(); start(); }, 430); }, 160); });
  row.addEventListener('pointermove', e => { if (t && Math.hypot(e.clientX - x0, e.clientY - y0) > 9) cancel(); }); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) row.addEventListener(k, cancel);
  row.addEventListener('contextmenu', e => e.preventDefault()); row.addEventListener('click', () => { if (held || swiped()) { held = 0; return; } go(); }); row.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target === row) go(); });
  row.redraw = () => { if (row.imza !== surum + vakit) redraw(); }; redraw(); return row;
}
/** Şeritler bir kez kurulur, süzgeç ve arama yalnız yerlerini değiştirir. yer: aynı oyun favorilerde ve kendi bölümünde ayrı durur */
const seritler = new Map(); let surum = 0; store.on('change', () => { surum++; }); defterler.on('ac', () => { surum++; });
function serit(g, i, yer = '') { const k = yer + g.id; let r = seritler.get(k); if (!r) seritler.set(k, r = strip(g, i)); r.style.setProperty('--i', i); if (i < 7) r.redraw(); return r; }
/** Son oynananlar: küçük adalar yan yana */
function recentRow() { const ids = recents().slice(0, 4); if (!ids.length) return null; return h('section.dw-re', h('h4', icon('clock', 16), 'Son oynananlar'), h('div', ids.map((id, i) => h('button', { style: { '--i': i, '--c1': gameById(id).c1 }, 'aria-label': `${gameById(id).title}: yeniden oyna`, onclick: () => { audio.sfx('go'); haptic.ok(); close(); id === 'island' ? openIsland() : quickPlay(id); } }, worldArt(id, { small: true }), h('span', gameById(id).title))))); }
const sec = (id, ic, t, sub, games, from) => h('section.dw-sec', { dataset: { sec: id } }, h('h4', icon(ic, 17), t, h('small', sub)), games.map((g, i) => serit(g, from + i, id === 'fav' ? 'f' : '')));
const favGames = () => { const a = favs.mine(), b = favs.theirs(); return GAMES.filter(g => a.includes(g.id) || b.includes(g.id)).sort((x, y) => (a.includes(y.id) + b.includes(y.id)) - (a.includes(x.id) + b.includes(x.id))); };
function drawList(fold) {
  let out = [], n = 0; bar.vk.hidden = !!q; if (fold) { list.classList.remove('fold'); void list.offsetWidth; } list.classList.toggle('fold', fold && !calm());
  if (q) { const r = GAMES.filter(g => hay[g.id].includes(q)).sort((a, b) => plain(b.title).startsWith(q) - plain(a.title).startsWith(q)); out = r.length ? [h('section.dw-sec', r.map((g, i) => serit(g, i)))] : [h('div.dw-no', icon('telescope', 40), h('b', 'Böyle bir ada bulamadık'), h('p', 'Adını başka türlü yazmayı dener misin?'))]; }
  else if (vakit) { const v = VAKITLER.find(x => x.id === vakit), l = GAMES.filter(g => (!kind || g.kind === kind) && vakitte(vakit, g.id)); out = l.length ? [sec('vakit', v.icon, v.bas, v.sub, l, 0)] : [h('div.dw-no', icon('timer', 40), h('b', 'Bu vakte uyan yok'), h('p', '“Hepsi”ne dokunup öteki oyunlara da bakın.'))]; }
  else { if (!kind) { const f = favGames(), r = recentRow(); if (r) out.push(r); if (f.length) { out.push(sec('fav', 'heart', 'Favoriler', '', f, 0)); n += f.length; } } for (const k of KINDS) if (!kind || k.id === kind) { const l = GAMES.filter(g => g.kind === k.id); out.push(sec(k.id, k.icon, k.title, k.sub, l, n)); n += l.length; } }
  list.replaceChildren(...out); rows = [...list.querySelectorAll('.dw-g')]; tops = null; if (fold) { clearTimeout(foldT); foldT = setTimeout(() => list.classList.remove('fold'), 1700); } parallax(); kalanlar(0);
}
let foldT, tz = 0;
/** Görünen ilk şeritler hemen, geri kalanı sonraki karelerde altışar altışar tazelenir: süzgeç değişince alttaki şeritlerde eski yazı kalmasın */
function kalanlar(i) { cancelAnimationFrame(tz); if (i < rows.length) tz = requestAnimationFrame(() => { for (const r of rows.slice(i, i + 6)) r.redraw(); kalanlar(i + 6); }); }
/** Favori değişince yalnız o bölüm yenilenir; bakılan şerit yerinde kalır */
function syncFavs() { const old = list.querySelector('[data-sec=fav]'), f = kind || vakit ? [] : favGames(), h0 = list.offsetHeight, nx = f.length ? sec('fav', 'heart', 'Favoriler', '', f, 0) : null; if (old) nx ? old.replaceWith(nx) : old.remove(); else if (nx) list.querySelector('.dw-sec')?.before(nx); sc.scrollTop += list.offsetHeight - h0; rows = [...list.querySelectorAll('.dw-g')]; tops = null; refresh(); parallax(); }
function refresh() { drawHead(); for (const r of rows) r.redraw(); }
function drawAll() { drawHead(); drawList(true); bar.mark(); }
/** Arama çubuğunun yapışmadan önceki yeri */
const stick = () => { const s = bar.el.previousElementSibling; return s.offsetTop + s.offsetHeight + 6; };
// hafif paralaks: afişler kaydırdıkça çerçevesinin içinde gecikir
let rows = [], tops, raf = 0;
function parallax() { raf = 0; bar.el.classList.toggle('stuck', bar.el.offsetTop > stick() + 1); if (calm() || !rows.length) return; const H = sc.clientHeight; if (!H) return; const y = sc.scrollTop; if (!tops) { const o = sc.getBoundingClientRect().top - y; tops = rows.map(r => r.getBoundingClientRect().top - o); } for (let i = 0; i < rows.length; i++) { const d = (tops[i] + 52 - y) / H - .5; if (d < -.8 || d > .8) continue; rows[i].firstChild.style.transform = `translate3d(0,${(-d * 22).toFixed(1)}px,0)`; } }

// ---------- sola kaydırarak kapatma ----------
let G = null, eat = 0; const swiped = () => performance.now() - eat < 320;
function swipeClose() {
  el.addEventListener('pointerdown', e => { if (G && e.isPrimary) up({ type: 'pointercancel', pointerId: G.id, timeStamp: e.timeStamp }); if (!G && e.isPrimary && !e.target.closest('input')) G = { id: e.pointerId, x: e.clientX, y: e.clientY, s: trail(e.timeStamp) }; });
  el.addEventListener('pointermove', e => { if (!G || G.id !== e.pointerId) return; let dx = e.clientX - G.x; const dy = e.clientY - G.y; if (!G.on) { if (Math.hypot(dx, dy) < 11) return; if (dx > 0 || Math.abs(dx) < Math.abs(dy) * 1.3) { G = null; return; } G.on = true; G.x -= 11; dx += 11; G.b = x.now(); try { el.setPointerCapture(G.id); } catch {} }
    G.s.add(e.timeStamp, dx); const r = root().getBoundingClientRect(), v = G.b + dx / W; dragY = e.clientY - r.top - r.height / 2; put(clamp(v > 1 ? 1 + (v - 1) * .2 : v, 0, 1.1), .3 * Math.sin(Math.PI * clamp(v))); });
  const up = e => { if (!G || G.id !== e.pointerId) return; const g = G; G = null; if (!g.on) return; eat = performance.now(); drawer.release(e.type === 'pointercancel' ? 0 : g.s.speed(e.timeStamp) * 1000); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}
// ilk açılış beklemesin: kabuk boştayken kurulur
// (parça parça: iskelet, sonra ikişer şerit, en son dizilir; hiçbir parça kareyi geçmez. Oyun açılırsa bekler)
const isler = [() => root() && build(), () => drawHead(), ...Array.from({ length: Math.ceil(GAMES.length / 2) }, (_, i) => () => GAMES.slice(i * 2, i * 2 + 2).forEach((g, j) => serit(g, i * 2 + j))), () => { if (!el.classList.contains('vis')) { drawList(false); bar.mark(); } }];
const bosta = globalThis.requestIdleCallback || (f => setTimeout(f, 60)); (function sirayla() { bosta(d => { if (runtime.active) return void setTimeout(sirayla, 3000); do isler.shift()(); while (isler.length && d?.timeRemaining() > 9); if (isler.length) sirayla(); }); })();
