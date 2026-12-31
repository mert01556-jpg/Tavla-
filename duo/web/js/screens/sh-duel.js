// “Meydan”: kapışma oyunlarının kurulum ekranı. Dünya görseli, aranızdaki hesap, seçenekler, meydan okuma.
import { h, fmt } from '../core/util.js';
import { icon, btn, ibtn, avatar, sheet } from '../core/ui.js';
import * as ui from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';
import { store, local } from '../core/store.js';
import { session } from '../core/session.js';
import { runtime } from '../core/runtime.js';
import { series, recentDuels } from '../core/progress.js';
import { launch, worldArt, connState, fitName, pName } from './sh-lib.js';
import { cagir, cagirYazisi } from './sh-bildirim.js';
import { pairOrder } from './sh-couple.js';
import { openTaunts } from '../shared/atisma.js';

// ---------- seçenekler: oyun başına ortak kayıtta hatırlanır ----------
export function setupParams(game, setup) { const s = store.get('setup/' + game, {}) || {}, o = {}; for (const k in s) o[k] = s[k]; for (const op of setup?.options || []) if (!op.items.some(i => i.v === o[op.key])) o[op.key] = op.def ?? op.items[0]?.v; return o; }
/** Seçilen kuralların kısa özeti: ['3 el', 'Orta'] */
export const setupChips = (setup, params) => (setup?.options || []).map(o => ({ ic: o.items.find(i => i.v === params?.[o.key])?.ic, t: o.items.find(i => i.v === params?.[o.key])?.t })).filter(x => x.t);

export const BOTLAR = [{ v: 'kolay', t: 'Acemi', d: 'Yeni öğreniyor' }, { v: 'orta', t: 'Usta', d: 'İyi oynar' }, { v: 'zor', t: 'Canavar', d: 'Acımaz' }];
/** Botun zorluğunu sor: → 'kolay' | 'orta' | 'zor' | null */
export const botPicker = fn => { const son = local.get('botZor', 'orta'); return h('div.du-bots', BOTLAR.map((b, i) => h('button.du-bot', { class: 'z' + (i + 1) + (b.v === son ? ' son' : ''), onclick: () => { audio.sfx('pop'); haptic.tap(); local.set('botZor', b.v); fn(b.v); } }, botYuz(i), h('b', b.t), h('small', b.d)))); };
const botYuz = i => h('span.du-bf', { html: `<svg viewBox="0 0 64 64"><defs><linearGradient id="bf${i}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${['#a7f0c4', '#8fdcff', '#ff9a8a'][i]}"/><stop offset="1" stop-color="${['#3fae78', '#2f86cf', '#b8324f'][i]}"/></linearGradient></defs>${i === 2 ? '<path d="M14 22L8 7L24 15ZM50 22L56 7L40 15Z" fill="#7a1f3a"/>' : `<path d="M32 16V8" stroke="${['#3fae78', '#2f86cf'][i]}" stroke-width="3.5" stroke-linecap="round"/><circle cx="32" cy="7" r="4" fill="#ffd27a"/>`}<rect x="9" y="15" width="46" height="40" rx="15" fill="url(#bf${i})"/><rect x="15" y="23" width="34" height="21" rx="10" fill="#0e1540"/>${[`<circle cx="25" cy="33" r="4" fill="#c9ffe0"/><circle cx="39" cy="33" r="4" fill="#c9ffe0"/><path d="M28 48.5h8" stroke="#0e1540" stroke-width="2.6" stroke-linecap="round"/>`, `<path d="M21 34q4-6 8 0M35 34q4-6 8 0" stroke="#bdf0ff" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M27 48q5 4 10 0" stroke="#0e1540" stroke-width="2.6" fill="none" stroke-linecap="round"/>`, `<path d="M20 29l9 4.5v3h-9zM44 29l-9 4.5v3h9z" fill="#ffd27a"/><path d="M24 48l3 3 3-3 3 3 3-3 3 3 3-3" stroke="#3b0a1c" stroke-width="2.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`][i]}</svg>` });

/** Aranızdaki duruma göre kışkırtıcı cümle */
export function durum(game) {
  const s = series(game), l = recentDuels().filter(x => x.g === game), me = session.side, ot = pName(), n = s.A + s.B + s.draw; if (!n) return 'İlk kapışma. Kazanan bunu yıllarca anlatır.';
  const w = l[0]?.w; let k = 0; while (w && l[k]?.w === w) k++; if (k >= 3) return w === me ? `Üst üste ${k} galibiyet. Tahtını koru!` : `${ot} üst üste ${k} kez kazandı. Buna bir dur de!`;
  const f = s[me] - s[me === 'A' ? 'B' : 'A']; if (!f) return 'Eşitsiniz. Bu maç dengeyi bozar.'; if (f === 1) return 'Kıl payı öndesin. Farkı aç!'; if (f === -1) return 'Bir galibiyet uzaktasın. Yakala!'; return f > 0 ? `${fmt(f)} maç öndesin. Rahatlama sakın.` : `${fmt(-f)} maç geridesin. Dönüş hikâyesi başlasın.`;
}

/** Karşı karşıya kartı: iki oyuncu, galibiyetler, son maçlar */
export function faceOff(game) {
  const s = series(game), [a, b] = pairOrder(), last = recentDuels().filter(x => x.g === game).slice(0, 6).reverse(), lead = s.A > s.B ? 'A' : s.B > s.A ? 'B' : null, W = innerWidth * .33;
  const side = (p, r) => h('div.du-p', { class: r + (lead === r ? ' lead' : '') }, h('span.du-av', avatar({ ...p, hue: r === 'A' ? 'cyan' : 'pink' }, 78), lead === r && h('i.du-tac', { html: TAC })), h('b', { style: fitName(p.name, W, 18) }, p.name === '?' ? 'Partnerin' : p.name), h('strong', fmt(s[r])));
  return h('div.du-vs', h('i.du-l'), h('i.du-r'), side(a, 'A'), h('div.du-m', h('span.du-x', { html: SIMSEK }), h('small', 'Galibiyet')), side(b, 'B'), last.length ? h('div.du-son', h('small', 'Son maçlar'), last.map((x, i) => h('i', { class: (x.w || 'D') + (i === last.length - 1 ? ' yeni' : ''), 'aria-label': x.w ? `${(x.w === 'A' ? a : b).name} kazandı` : 'Berabere' }, x.p && (x.p.A || x.p.B) ? `${x.p.A}–${x.p.B}` : x.w ? icon('crown', 14) : '='))) : null);
}
export const TAC = '<svg viewBox="0 0 48 34"><defs><linearGradient id="tacg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".55" stop-color="#ffc64f"/><stop offset="1" stop-color="#d98320"/></linearGradient></defs><path d="M5 29L2 9l12 9L24 3l10 15 12-9-3 20Z" fill="url(#tacg)" stroke="#8a4a10" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 26.5h36" stroke="#fff3c9" stroke-width="2" opacity=".8"/><circle cx="24" cy="21" r="3.4" fill="#ff7fb4" stroke="#8a4a10" stroke-width=".8"/><circle cx="12" cy="23" r="2.2" fill="#6fdcf5"/><circle cx="36" cy="23" r="2.2" fill="#6fdcf5"/><circle cx="24" cy="3.6" r="2.8" fill="#fff0b8"/><circle cx="2.6" cy="9" r="2.4" fill="#fff0b8"/><circle cx="45.4" cy="9" r="2.4" fill="#fff0b8"/></svg>';
export const SIMSEK = '<svg viewBox="0 0 64 72"><defs><linearGradient id="sims" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#ffc64f"/><stop offset="1" stop-color="#ef8a2b"/></linearGradient></defs><path d="M40 2L10 40h17L20 70 54 28H36Z" fill="url(#sims)" stroke="#1a123f" stroke-width="4" stroke-linejoin="round" paint-order="stroke"/></svg>';

/** Seçenek: kayan başparmaklı bölmeli düğme. Döner: {el, set} */
function secenek(op, val, onPick) {
  const d = h('p.du-d'), bar = h('div.du-seg', { role: 'radiogroup', 'aria-label': op.label, style: { '--n': op.items.length } }, h('i.du-th'), op.items.map((it, i) => h('button', { role: 'radio', class: it.ic ? 'iki' : '', dataset: { i }, onclick: () => { if (it.v === cur) return; audio.sfx('tick'); haptic.tap(); set(it.v); onPick(it.v); } }, it.ic && icon(it.ic, 20), h('span', it.t)))); let cur;
  const set = v => { cur = v; const i = Math.max(0, op.items.findIndex(x => x.v === v)); bar.style.setProperty('--i', i); bar.querySelectorAll('button').forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-checked', j === i); }); d.textContent = op.items[i]?.d || ''; d.hidden = !op.items.some(x => x.d); }; set(val);
  return { el: h('section.du-op', h('div.du-ol', h('h4', op.label), d), bar), set };
}

/** levels.js çağırır. Döner: temizleme fonksiyonu */
export function duelScreen(el, body, g, L, app) {
  const game = g.id, setup = L.setup || {}, off = []; let P = setupParams(game, setup), ops = new Map(), exOff;
  const save = () => store.set('setup/' + game, P), api = { get params() { return P; }, set(k, v) { P = { ...P, [k]: v }; save(); ops.get(k)?.set(v); }, store, session, ui, launch: (x = {}) => launch(game, 0, { ...P, ...x }), app, onCleanup: f => off.push(f) };
  const face = h('div.du-fc'), line = h('p.du-ln'), extra = h('div.du-ex'), foot = h('div.du-ft'), sc = h('div.scroll.du-sc', h('div.du-hero', h('i.du-isi'), worldArt(game)), face, line, h('div.du-ops', (setup.options || []).map(o => { const x = secenek(o, P[o.key], v => api.set(o.key, v)); ops.set(o.key, x); return x.el; })), extra); body.append(sc, foot); el.classList.add('du');
  const draw = () => { face.replaceChildren(faceOff(game)); line.textContent = durum(game); };
  const botla = () => sheet((s, close) => [h('h3', 'Rakibini seç'), h('p.dim', 'Bota karşı kazandıkların aranızdaki skora yazılmaz; ısınmak için birebir.'), botPicker(v => { close(); runtime.play(game, 0, { ...P, bot: v }, { solo: true, role: session.side }); })], { cls: 'du-bs' });
  const drawFoot = () => { const c = connState(), on = session.online; foot.className = 'du-ft ' + (on ? 'on' : 'off'); foot.replaceChildren(h('small.du-st', { class: c.tone }, h('i'), on ? c.long : session.paired ? c.short : 'İki telefonu eşleştirin, kapışma başlasın'),
    on ? h('div.row', btn('Meydan oku', () => launch(game, 0, P), { cls: 'primary block big', ic: 'swords', sfx: 'go' }), ibtn('bot', botla, { aria: 'Botla ısın', cls: 'du-bi' }))
      : h('div.row', session.paired ? btn((session.partner?.name || '').length > 8 ? 'Partnerini çağır' : cagirYazisi(), () => cagir({ game, level: 0, params: P }), { cls: 'primary grow', ic: 'bell' }) : btn('Partnerini bağla', () => app.go('connect', { game }), { cls: 'primary grow', ic: 'link' }), btn('Botla oyna', botla, { cls: 'cyan grow', ic: 'bot' }))); };
  draw(); drawFoot(); if (setup.extra) try { const r = setup.extra(extra, api); exOff = typeof r === 'function' ? r : r?.destroy?.bind(r); } catch (e) { console.error(e); }
  let tm; const later = () => { tm ||= setTimeout(() => { tm = 0; draw(); drawFoot(); }, 120); };
  off.push(store.on('change', k => /vw\/|vlog|^\*$/.test(k) && later()), store.on('setup/' + game, (v, remote) => { if (!remote) return; P = setupParams(game, setup); for (const [k, o] of ops) o.set(P[k]); }), session.on('status', later), session.on('partner', later), session.on('blob', later));
  return () => { clearTimeout(tm); off.forEach(f => f()); try { exOff?.(); } catch (e) { console.error(e); } };
}
export const tauntBtn = () => ibtn('flame', () => openTaunts(), { aria: 'Atışma ayarları' });
