// Profil ve tarih girişleri: ad + avatar seçici, fotoğraf kırpma, gün/ay/yıl tekerleği. (Karşılama ve ayarlar kullanır.)
import { h, dayKey, daysBetween, clamp, fmt, uid } from '../core/util.js';
import { icon, btn, sheet, avatar, AVATARS, toast } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';
import { local, blobs, store } from '../core/store.js';
import { session } from '../core/session.js';

const AN = { can: 'Can', elif: 'Elif', deniz: 'Deniz', mira: 'Mira', kedi: 'Kedi', tilki: 'Tilki', panda: 'Panda', tavsan: 'Tavşan' };
/** 8 hazır avatar + kendi fotoğrafın. onPick(avatar) */
export function avatarPicker(value, onPick, hue) {
  const el = h('div.avp'), file = h('input', { type: 'file', accept: 'image/*', hidden: true });
  file.onchange = async () => { const f = file.files[0]; file.value = ''; if (!f) return; const d = await cropPhoto(f); if (!d) return; const id = 'av' + uid(8); await blobs.put(id, d); pick('blob:' + id); };
  const pick = a => { value = a; audio.sfx('pop'); haptic.tap(); draw(); onPick(a); };
  const draw = () => el.replaceChildren(...AVATARS.map(a => h('button.avp-b', { class: a === value ? 'on' : '', 'aria-label': AN[a], 'aria-pressed': a === value, onclick: () => pick(a) }, avatar({ name: AN[a], avatar: a, hue }, 62))),
    h('button.avp-b.cam', { class: String(value).startsWith('blob:') ? 'on' : '', 'aria-label': 'Kendi fotoğrafını seç', onclick: () => { audio.sfx('tap'); file.click(); } }, String(value).startsWith('blob:') ? avatar({ name: '', avatar: value, hue }, 62) : h('span.avp-c', icon('camera', 24)), h('small', 'Fotoğraf')), file);
  draw(); return el;
}
export function saveProfile(name, av) { local.set('name', name.trim().slice(0, 16)); local.set('avatar', av); session.updateProfile(); }

/** Fotoğrafı daire içine sığdır: sürükle + yakınlaştır → 256 px dataURL */
export async function cropPhoto(file) {
  const url = URL.createObjectURL(file), img = new Image(); img.src = url; try { await img.decode(); } catch { URL.revokeObjectURL(url); toast('Bu resim açılamadı, başka birini dene', { ic: 'triangle-alert' }); return null; }
  return new Promise(res => {
    const D = 260, base = D / Math.min(img.naturalWidth, img.naturalHeight); let z = 1, x = 0, y = img.naturalHeight > img.naturalWidth ? (img.naturalHeight * base - D) * .2 : 0, out = null;
    const im = h('img', { src: url, alt: '', draggable: false }), rng = h('input.rng', { type: 'range', min: 1, max: 3, step: .01, value: 1, 'aria-label': 'Yakınlaştır' });
    const put = () => { const s = base * z, mx = Math.max(0, (img.naturalWidth * s - D) / 2), my = Math.max(0, (img.naturalHeight * s - D) / 2); x = clamp(x, -mx, mx); y = clamp(y, -my, my); im.style.cssText = `width:${img.naturalWidth * s}px;height:${img.naturalHeight * s}px;transform:translate(calc(-50% + ${x}px),calc(-50% + ${y}px))`; };
    const box = h('div.crop', im), P = new Map(); let pd = 0;
    box.onpointerdown = e => { box.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); pd = 0; };
    box.onpointermove = e => { const o = P.get(e.pointerId); if (!o) return; if (P.size === 1) { x += e.clientX - o[0]; y += e.clientY - o[1]; } P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) { z = clamp(z * d / pd, 1, 3); rng.value = z; } pd = d; } put(); };
    box.onpointerup = box.onpointercancel = e => { P.delete(e.pointerId); pd = 0; }; rng.oninput = () => { z = +rng.value; put(); }; put();
    sheet((el, close) => [h('h3.center', 'Fotoğrafını yerleştir'), h('p.dim.center', 'Sürükleyerek ortala, iki parmakla yakınlaştır.'), box, h('div.row', icon('minus', 18), rng, icon('plus', 18)), btn('Bunu kullan', () => { const c = document.createElement('canvas'); c.width = c.height = 256; const k = 256 / D, s = base * z * k, w = img.naturalWidth * s, hh = img.naturalHeight * s; c.getContext('2d').drawImage(img, 128 - w / 2 + x * k, 128 - hh / 2 + y * k, w, hh); out = c.toDataURL('image/jpeg', .86); close(); }, { cls: 'primary block', ic: 'check' })], { mid: true, onClose: () => { URL.revokeObjectURL(url); res(out); } });
  });
}

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], RH = 46;
/** Üç tekerlekli tarih seçici. {el, value} — value: 'YYYY-MM-DD' */
export function dateWheel(value, onChange) {
  const now = new Date(), Y0 = now.getFullYear() - 60, v = (value || dayKey(now)).split('-').map(Number), S = { d: v[2] - 1, m: v[1] - 1, y: v[0] - Y0 };
  const wheel = (k, items, w) => { const el = h('div.whl.scroll', { style: { flex: w }, tabIndex: 0 }); let tm; const fill = it => el.replaceChildren(h('i'), ...it.map((t, i) => h('button', { onclick: () => el.scrollTo({ top: i * RH, behavior: 'smooth' }) }, t)), h('i')); fill(items);
    const mark = () => [...el.querySelectorAll('button')].forEach((b, i) => b.classList.toggle('on', i === S[k]));
    el.addEventListener('scroll', () => { const i = clamp(Math.round(el.scrollTop / RH), 0, el.children.length - 3); if (i !== S[k]) { S[k] = i; audio.sfx('tick', { vol: .4 }); haptic(5); mark(); } clearTimeout(tm); tm = setTimeout(sync, 130); }, { passive: true }); return { el, fill, mark, go: () => { el.scrollTop = S[k] * RH; mark(); }, n: () => el.children.length - 2 }; };
  const D = wheel('d', Array.from({ length: 31 }, (_, i) => String(i + 1)), 1), M = wheel('m', MONTHS, 1.7), Y = wheel('y', Array.from({ length: 61 }, (_, i) => String(Y0 + i)), 1.2);
  const val = () => { const p = n => String(n).padStart(2, '0'); return `${Y0 + S.y}-${p(S.m + 1)}-${p(S.d + 1)}`; };
  const sync = () => { const days = new Date(Y0 + S.y, S.m + 1, 0).getDate(); if (D.n() !== days) { S.d = Math.min(S.d, days - 1); D.fill(Array.from({ length: days }, (_, i) => String(i + 1))); D.go(); } if (val() > dayKey()) { const t = dayKey().split('-').map(Number); S.y = t[0] - Y0; S.m = t[1] - 1; S.d = t[2] - 1; D.go(); M.go(); Y.go(); } onChange?.(val()); };
  const el = h('div.whls', D.el, M.el, Y.el); requestAnimationFrame(() => { D.go(); M.go(); Y.go(); }); return { el, get value() { return val(); } };
}
export const togetherText = v => { const n = daysBetween(v, dayKey()) + 1; return n <= 1 ? 'Bugün ilk gününüz!' : `Bugün birlikteliğinizin ${fmt(n)}. günü`; };
export function sinceSheet(done) { let w; const t = h('p.gold.center.since-t'); return sheet((el, close) => { w = dateWheel(store.get('since'), v => t.textContent = togetherText(v)); t.textContent = togetherText(w.value); return [h('h3.center', 'Birlikteliğinizin ilk günü'), h('p.dim.center', 'Gün sayacı ve yıl dönümü sürprizleri için.'), w.el, t, btn('Kaydet', () => { store.set('since', w.value); audio.sfx('ok'); close(); done?.(); }, { cls: 'primary block', ic: 'check' })]; }); }
