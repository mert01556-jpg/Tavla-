// “Hayat” ekranlarının (Dünyamız, Sesli Sohbet, Anılar, Ayarlar) ortak parçaları.
import { h, clamp, dayKey, daysBetween } from '../core/util.js';
import { icon, ov } from '../core/ui.js';
import { local, blobs } from '../core/store.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';

let cssP;
/** life.css'i bir kez ekler; ekran çizilmeden önce beklenir */
export function css() { return cssP ||= new Promise(res => { const l = h('link', { rel: 'stylesheet', href: 'css/life.css' }); l.onload = l.onerror = () => res(); document.head.append(l); setTimeout(res, 1500); }); }
const RM = matchMedia('(prefers-reduced-motion:reduce)'); export const calm = () => !!local.get('calm') || RM.matches;
export const lowGfx = () => local.get('quality', 'auto') === 'dusuk' || (local.get('quality', 'auto') === 'auto' && (navigator.hardwareConcurrency || 4) <= 2);
export const A = p => 'assets/life/' + p;

/** Alt gezinme çubuğu (menü ajanının modülü); yoksa sade bir geri düğmesi. */
export async function addDock(el, id, app) {
  try { const m = await import('./sh-dock.js'); el.append(m.dock(id, app)); }
  catch (e) { console.warn('dock', e); el.style.setProperty('--dock-h', '76px'); el.append(h('div.lf-back', h('button.btn.ghost', { onclick: () => app.back() }, icon('chevron-left'), 'Geri'))); }
}


/** Bir noktadan altın/renkli kalp ve kıvılcım patlaması */
export function burst(x, y, { n = 26, colors = ['#ffd27a', '#fff3cf', '#ff8fc4', '#6fdcf5'], power = 1 } = {}) {
  if (calm()) n = 6; const box = ov().getBoundingClientRect(), wrap = h('div.lf-burst', { style: { left: x - box.left + 'px', top: y - box.top + 'px' } });
  for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n + Math.random() * .5, d = (50 + Math.random() * 95) * power, p = h(i % 4 ? 'i' : 'i.hrt', { style: { '--c': colors[i % colors.length], '--x': Math.cos(a) * d + 'px', '--y': Math.sin(a) * d - 26 + 'px', '--s': .5 + Math.random() * .9, animationDelay: Math.random() * .08 + 's' } }); wrap.append(p); }
  ov().append(wrap); setTimeout(() => wrap.remove(), 1300);
}
export const burstAt = (el, o) => { const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, o); };

// ---------- tarih ----------
export const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
export const p2 = n => String(n).padStart(2, '0');
export const mk = (y, m, d) => { const last = new Date(y, m + 1, 0).getDate(), x = new Date(y, m, Math.min(d, last), 12); return dayKey(x); };
export const parts = day => { const [y, m, d] = day.split('-').map(Number); return [y, m - 1, d]; };
export const dateTR = (day, { year = true, wd } = {}) => { const [y, m, d] = parts(day); return `${d} ${AY[m]}${year ? ' ' + y : ''}${wd ? ' ' + GUN[new Date(y, m, d).getDay()] : ''}`; };
export const clock = t => { const d = new Date(t); return p2(d.getHours()) + ':' + p2(d.getMinutes()); };
export const relDay = day => { const n = daysBetween(day, dayKey()); return n === 0 ? 'Bugün' : n === 1 ? 'Dün' : dateTR(day, { year: day.slice(0, 4) !== dayKey().slice(0, 4) }); };

/** Gün/ay/yıl makarası. value 'YYYY-AA-GG'. {min,max: yıl; future:false → bugünden sonrası seçilemez} Döner: {el, get value} */
export function wheel(value, { min = 1950, max = new Date().getFullYear() + 5, future = true, onChange } = {}) {
  const today = dayKey(), RH = 44; let [y, m, d] = parts(value || today); if (!future) max = Math.min(max, new Date().getFullYear());
  const col = (labels, sel, set, cls) => {
    const el = h('div.lfw-c', { class: cls, tabIndex: 0, role: 'listbox' }); let cur = sel, lock = true, tm;
    const fill = ls => { el.replaceChildren(h('div.lfw-p'), ...ls.map((t, i) => h('div.lfw-i', { onclick: () => el.scrollTo({ top: i * RH, behavior: 'smooth' }) }, t)), h('div.lfw-p')); };
    const mark = () => { const k = el.scrollTop / RH; for (let i = Math.max(0, Math.round(k) - 4); i < Math.min(el.children.length - 2, Math.round(k) + 5); i++) { const q = i - k, c = el.children[i + 1]; c.style.transform = `perspective(300px) rotateX(${clamp(-q * 20, -70, 70)}deg) scale(${1 - Math.min(.25, Math.abs(q) * .07)})`; c.style.opacity = clamp(1 - Math.abs(q) * .34, .08, 1); } };
    el.addEventListener('scroll', () => { mark(); const i = clamp(Math.round(el.scrollTop / RH), 0, el.children.length - 3); if (i !== cur && !lock) { cur = i; audio.sfx('tick', { vol: .4 }); haptic(6); set(i); } clearTimeout(tm); tm = setTimeout(() => set(cur), 90); }, { passive: true });
    fill(labels); requestAnimationFrame(() => { el.scrollTop = cur * RH; mark(); setTimeout(() => lock = false, 60); });
    return { el, to(i) { cur = i; el.scrollTo({ top: i * RH, behavior: 'smooth' }); }, fill(ls, i) { if (ls.length === el.children.length - 2) return; const top = el.scrollTop; fill(ls); cur = Math.min(cur, ls.length - 1); el.scrollTop = Math.min(top, (ls.length - 1) * RH); mark(); } };
  };
  const days = () => Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => String(i + 1)), api = { get value() { return mk(y, m, d); } };
  const upd = () => { cd.fill(days()); d = Math.min(d, new Date(y, m + 1, 0).getDate()); if (!future && api.value > today) { [y, m, d] = parts(today); cd.to(d - 1); cm.to(m); cy.to(y - min); } onChange?.(api.value); };
  const cd = col(days(), d - 1, i => { d = i + 1; upd(); }, 'd'), cm = col(AY, m, i => { m = i; upd(); }, 'm'), cy = col(Array.from({ length: max - min + 1 }, (_, i) => String(min + i)), clamp(y - min, 0, max - min), i => { y = min + i; upd(); }, 'y');
  api.el = h('div.lfw', cd.el, cm.el, cy.el, h('div.lfw-sel')); return api;
}
/** Basılı tutma bir sayfa açıp kapattıysa, parmak kalkınca doğan “hayalet dokunuş” yeni gelen düğmeye basmasın */
export function eatClick() {
  const off = () => { for (const [t, f] of L) removeEventListener(t, f, true); }, up = () => setTimeout(off, 350), L = [['click', e => { e.stopPropagation(); e.preventDefault(); off(); }], ['pointerup', up], ['pointercancel', up], ['pointerdown', off]];
  for (const [t, f] of L) addEventListener(t, f, true);
}
/** Yalnız imza değişince yeniden çizer (parmak düğmenin üstündeyken içeriği değiştirmemek için) */
export const memo = (el, sig, f) => { if (el._sig === sig) return false; el._sig = sig; f(); return true; };
/** Çocukları en az değişiklikle verilen sıraya getirir; çalan ses, animasyon ve kaydırma yerinde kalır */
export function patch(box, nodes) { const keep = new Set(nodes); for (const c of [...box.childNodes]) if (!keep.has(c)) c.remove(); let at = box.firstChild; for (const n of nodes) { if (n === at) at = at.nextSibling; else box.insertBefore(n, at); } }
/** Basılı tutunca dolan onay düğmesi */
export function holdBtn(label, fn, { ms = 1400, cls = '' } = {}) {
  let t; const b = h('button.btn.hold', { class: cls, style: { '--hold': ms + 'ms' } }, h('i'), h('span', label)); const down = e => { e.preventDefault(); b.classList.add('dn'); haptic(20); t = setTimeout(() => { b.classList.remove('dn'); haptic.big(); eatClick(); fn(); }, ms); }, up = () => { clearTimeout(t); b.classList.remove('dn'); };
  b.addEventListener('pointerdown', down); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(e, up); return b;
}
/** Kaydırıcı: iki renk altında buluşur */
export function slider(v, onInput, { label, onEnd } = {}) { const i = h('input.lf-range', { type: 'range', min: 0, max: 100, value: Math.round(v * 100), 'aria-label': label, style: { '--v': v } }); i.addEventListener('input', () => { i.style.setProperty('--v', i.value / 100); onInput(i.value / 100); }); if (onEnd) i.addEventListener('change', () => onEnd(i.value / 100)); return i; }
export function toggle(v, fn, label) { const b = h('button.lf-tog', { role: 'switch', 'aria-checked': String(!!v), 'aria-label': label, onclick: e => { e.stopPropagation(); v = !v; b.setAttribute('aria-checked', String(v)); audio.sfx('tap'); haptic.tap(); fn(v); } }, h('i')); return b; }

// ---------- medya ----------
/** Dosyayı küçültüp JPEG dataURL'e çevirir */
export async function shrink(file, max = 1280, q = .84) {
  let bmp; try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { bmp = await new Promise((ok, no) => { const i = new Image(), u = URL.createObjectURL(file); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => { URL.revokeObjectURL(u); no(new Error('okunamadı')); }; i.src = u; }); }
  const w = bmp.width || bmp.naturalWidth, H = bmp.height || bmp.naturalHeight, k = Math.min(1, max / Math.max(w, H)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(H * k)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(bmp, 0, 0, c.width, c.height); bmp.close?.();
  let s; do { s = c.toDataURL('image/jpeg', q); q -= .12; } while (s.length > 1.6e6 && q > .3); return { url: s, w: c.width, h: c.height };
}
/** Büyük veriyi bellekte tutma: diske yazıldıysa Map'ten düşür (yüzlerce fotoğraf telefonu şişirmesin) */
export const unmem = async id => { if (await blobs._db()) blobs.mem.delete(id); };
const TH = new Map(); let thq = Promise.resolve();
/** Kart boyu küçük resim (blob: adresi). Sırayla üretilir; en eski 120'den fazlası bırakılır */
export function thumb(id, size = 460) {
  if (TH.has(id)) return TH.get(id);
  const p = thq = thq.then(async () => {
    const v = await blobs.get(id); if (!v) { TH.delete(id); return null; } const src = await (await fetch(v)).blob(); let im; try { im = await createImageBitmap(src); } catch { im = await loadImg(v); }
    const k = Math.min(1, size / Math.min(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, im.width * k | 0); c.height = Math.max(1, im.height * k | 0); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); im.close?.();
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .82)); return URL.createObjectURL(b);
  }).catch(() => { TH.delete(id); return blobs.get(id); });
  TH.set(id, p); if (TH.size > 120) { const [k, o] = TH.entries().next().value; TH.delete(k); o.then(u => u?.startsWith('blob:') && setTimeout(() => URL.revokeObjectURL(u), 4000)); } return p;
}
export const dropThumb = id => { const o = TH.get(id); TH.delete(id); o?.then(u => u?.startsWith('blob:') && URL.revokeObjectURL(u)); };
/** Başka deftere geçildi: önceki kişinin küçük resimleri bırakılır */
export const dropThumbs = () => { for (const id of [...TH.keys()]) dropThumb(id); };
/** Kare kırpılmış profil fotoğrafı */
export async function squareShot(file, size = 384) { const { url } = await shrink(file, 1024, .92), im = await loadImg(url), s = Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = c.height = size; c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) * .35, s, s, 0, 0, size, size); return c.toDataURL('image/jpeg', .86); }
export const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('görsel açılamadı')); i.src = src; });
export function pickFile(accept) { return new Promise(res => { const i = h('input', { type: 'file', accept, style: { display: 'none' } }); let done; const end = f => { if (done) return; done = true; i.remove(); res(f); }; i.onchange = () => end(i.files[0] || null); i.addEventListener('cancel', () => end(null)); document.body.append(i); i.click(); }); }
/** Uzun adlar kesilmesin: genişliğe sığan yazı boyu */
export const fit = (t, base, w, min = 13) => Math.max(min, Math.min(base, w / ([...t].length * .57))) + 'px';
