// Ortak arayüz parçaları. Görünüm css/app.css içinde.
import { h, trUpper } from './util.js';
import { ICONS } from './icons.js';
import { audio } from './audio.js';
import { haptic } from './native.js';
import { blobs } from './store.js';

export function icon(name, size) { const t = document.createElement('template'); t.innerHTML = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`; const s = t.content.firstChild; if (size) s.style.width = s.style.height = typeof size === 'number' ? size + 'px' : size; return s; }
/** btn('Oyna', fn, {cls:'primary block', ic:'play'}) — ses + titreşim dahil */
export function btn(label, fn, { cls = '', ic, disabled, sfx = 'tap', aria } = {}) { return h('button.btn', { class: cls, disabled, 'aria-label': aria, onclick: e => { audio.sfx(sfx); haptic.tap(); fn?.(e); } }, ic && icon(ic), label && h('span', label)); }
export function ibtn(ic, fn, { cls = '', aria = ic, sfx = 'tap' } = {}) { return h('button.ibtn', { class: cls, 'aria-label': aria, onclick: e => { audio.sfx(sfx); haptic.tap(); fn?.(e); } }, icon(ic, 22)); }
export const ov = () => document.getElementById('ov');
let box;
export function toast(text, { ic, ms = 2600, color } = {}) { if (!box?.isConnected) ov().append(box = h('div.toasts')); const t = h('div.toast', { role: 'status' }, ic && icon(ic), h('span', text)); if (color) t.style.color = color; box.append(t); while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => { t.classList.add('bye'); setTimeout(() => t.remove(), 260); }, ms); }
const stack = [];
/** Alttan açılan sayfa. build(el, close) → içerik. {mid:true} ortada; {lock:true} dışına basınca kapanmaz; onBack: geri tuşu kapatmak yerine bunu çağırır. Döner: {close, el} */
export function sheet(build, { mid, lock, onClose, onBack, cls = '' } = {}) {
  const el = h('div.sheet', { role: 'dialog', class: cls }), sc = h('div.scrim', { class: mid ? 'mid' : '' }, el); let done;
  const api = { el, lock, onBack, close(v) { if (done) return; done = true; stack.splice(stack.indexOf(api), 1); sc.classList.add('bye'); setTimeout(() => sc.remove(), 150); onClose?.(v); } };
  sc.addEventListener('click', e => { if (e.target === sc && !api.lock) api.close(); }); const c = build(el, api.close); if (c) el.append(...[].concat(c)); stack.push(api); ov().append(sc); return api;
}
export const topSheet = () => stack[stack.length - 1];
export const closeSheets = () => { for (const s of [...stack]) s.close(); };
export function confirmBox(title, text, { yes = 'Evet', no = 'Vazgeç', danger } = {}) { return new Promise(res => { let v = false; sheet((el, close) => [h('h3', title), text && h('p.dim', text), h('div.row', { style: { marginTop: '18px' } }, btn(no, () => close(), { cls: 'ghost grow' }), btn(yes, () => { v = true; close(); }, { cls: (danger ? 'primary' : 'cyan') + ' grow' }))], { mid: true, onClose: () => res(v) }); }); }
export function stars(n, of = 3, size = 18) { return h('span.stars', { 'aria-label': n + ' yıldız' }, Array.from({ length: of }, (_, i) => { const s = icon('star', size); if (i < n) s.classList.add('on'); return s; })); }
export const AVATARS = ['can', 'elif', 'deniz', 'mira', 'kedi', 'tilki', 'panda', 'tavsan'];
/** Profil resmi. p = {name, avatar, hue} ; avatar: hazır ad veya 'blob:<id>' */
export function avatar(p, size = 44) { const el = h('div.avatar', { style: { '--s': size + 'px', '--ring': p?.hue === 'pink' ? 'var(--pink)' : 'var(--cyan)' } }); const a = p?.avatar; if (p?.bot) { el.classList.add('bot'); el.append(icon('bot', Math.round(size * .6))); } else if (typeof a === 'string' && a.startsWith('blob:')) blobs.get(a.slice(5)).then(v => v ? el.style.backgroundImage = `url(${v})` : el.textContent = (p.name || '?')[0]); else if (AVATARS.includes(a)) el.style.backgroundImage = `url(assets/art/avatars/${a}.webp)`; else el.textContent = trUpper((p?.name || '?')[0]); return el; }
export const REACTIONS = ['❤️', '🥰', '😂', '😮', '👏', '🔥', '😘', '😭'];
export function floatEmoji(e, side) { const el = h('div.react', { style: { left: (side === 'left' ? 8 + Math.random() * 22 : side === 'right' ? 66 + Math.random() * 22 : 20 + Math.random() * 56) + '%', bottom: '16%', '--dx': (Math.random() * 90 - 45) + 'px', '--rz': (Math.random() * 40 - 20) + 'deg' } }, e); ov().append(el); setTimeout(() => el.remove(), 2400); }
