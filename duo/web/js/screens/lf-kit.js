// “Hayat” ekranlarının (Dünyamız, Sesli Sohbet, Anılar, Ayarlar) ortak parçaları.
import { h, clamp, dayKey, daysBetween, rng } from '../core/util.js';
import { icon, ov } from '../core/ui.js';
import { local, blobs } from '../core/store.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';

let cssP;
/** life.css'i bir kez ekler; ekran çizilmeden önce beklenir */
export function css() { return cssP ||= new Promise(res => { const l = h('link', { rel: 'stylesheet', href: 'css/life.css' }); l.onload = l.onerror = () => res(); document.head.append(l); setTimeout(res, 1500); }); }
export const calm = () => !!local.get('calm') || matchMedia('(prefers-reduced-motion:reduce)').matches;
export const lowGfx = () => local.get('quality', 'auto') === 'dusuk' || (local.get('quality', 'auto') === 'auto' && (navigator.hardwareConcurrency || 4) <= 2);
export const A = p => 'assets/life/' + p;

/** Alt gezinme çubuğu (menü ajanının modülü); yoksa sade bir geri düğmesi. */
export async function addDock(el, id, app) {
  try { const m = await import('./sh-dock.js'); el.append(m.dock(id, app)); }
  catch (e) { console.warn('dock', e); el.style.setProperty('--dock-h', '76px'); el.append(h('div.lf-back', h('button.btn.ghost', { onclick: () => app.back() }, icon('chevron-left'), 'Geri'))); }
}

/** Yaşayan gece göğü. scroll verilirse yıldızlar kaydırmayla derinlik kazanır. Döner: durdur() */
export function sky(el, { scroll, tint = ['#1c4f86', '#7a2f78'], seed = 7, aurora = true, shoot = true } = {}) {
  const cv = h('canvas.lf-sky'), bg = h('canvas.lf-sky'), g = cv.getContext('2d'), R = rng('sky' + seed); el.prepend(bg, cv);
  let W = 0, H = 0, D = 1, q2 = 1, raf, last = 0, dead, met = null, nextMet = 3 + R() * 5;
  const tw = Array.from({ length: 30 }, () => ({ x: R(), y: R() * 1.25, r: .35 + R() * R() * 1.15, p: R() * 7, s: .5 + R() * 1.4, z: .06 + R() * .16, c: R() < .2 ? '#ffd9a8' : R() < .4 ? '#a9e6ff' : R() < .5 ? '#ffc2de' : '#fff' }));
  const glow = c => { const s = document.createElement('canvas'); s.width = s.height = 32; const x = s.getContext('2d'), q = x.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(.16, c); q.addColorStop(.4, c + '55'); q.addColorStop(1, c + '00'); x.fillStyle = q; x.fillRect(0, 0, 32, 32); return s; };
  const spr = {}; for (const s of tw) spr[s.c === '#fff' ? s.c = '#ffffff' : s.c] ||= glow(s.c);
  function paint() {
    const w = el.clientWidth, hh = el.clientHeight; if (!w || !hh || (w === W && hh <= H)) return; D = Math.min(1.75, devicePixelRatio || 1); q2 = Math.min(1.25, D); W = w; H = hh; cv.width = W * q2; cv.height = H * q2; for (const c of [bg, cv]) { c.style.width = W + 'px'; c.style.height = H + 'px'; }
    bg.width = W * D; bg.height = H * D; const b = bg.getContext('2d'); b.scale(D, D);
    const v = b.createLinearGradient(0, 0, 0, H); v.addColorStop(0, '#070c24'); v.addColorStop(.5, '#121a45'); v.addColorStop(1, '#26164a'); b.fillStyle = v; b.fillRect(0, 0, W, H);
    b.globalCompositeOperation = 'lighter';
    for (const [x, y, r, c, a] of [[.1, .2, .75, tint[0], .5], [.95, .45, .8, tint[1], .42], [.3, .85, .8, '#3a2a8a', .4]]) { const q = b.createRadialGradient(x * W, y * H, 0, x * W, y * H, r * W); q.addColorStop(0, c); q.addColorStop(1, 'transparent'); b.globalAlpha = a; b.fillStyle = q; b.fillRect(0, 0, W, H); }
    if (aurora) { b.globalAlpha = .3; b.filter = 'blur(38px)'; const q = b.createLinearGradient(W * .3, 0, W, 0); q.addColorStop(0, 'transparent'); q.addColorStop(.5, '#1f7f86'); q.addColorStop(1, '#5a3f9c'); b.strokeStyle = q; b.lineWidth = 60; b.beginPath(); b.moveTo(W * .25, H * .34); b.bezierCurveTo(W * .6, H * .3, W * .7, H * .12, W * 1.1, H * .14); b.stroke(); b.lineWidth = 26; b.beginPath(); b.moveTo(W * .45, H * .3); b.bezierCurveTo(W * .7, H * .27, W * .8, H * .05, W * 1.1, H * .05); b.stroke(); b.filter = 'none'; }
    b.fillStyle = '#fff'; const r = rng('dust' + seed); for (let i = 0; i < W * H / 2300; i++) { b.globalAlpha = .12 + r() * .5; const s = .35 + r() * .65; b.beginPath(); b.arc(r() * W, r() * H, s, 0, 7); b.fill(); }
    b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1; draw(0);
  }
  function draw(t) {
    if (!W) return; g.setTransform(q2, 0, 0, q2, 0, 0); g.clearRect(0, 0, W, H); const sc = scroll?.scrollTop || 0; g.globalCompositeOperation = 'lighter';
    for (const s of tw) { let y = (s.y * H - sc * s.z) % (H * 1.25); if (y < -20) y += H * 1.25; const a = .45 + .55 * Math.sin(t * s.s + s.p), z = s.r * (7 + 4 * a); g.globalAlpha = .15 + .6 * Math.max(0, a); g.drawImage(spr[s.c], s.x * W - z / 2, y - z / 2, z, z); }
    if (met) { const k = met.k, x = met.x + k * 210, y = met.y + k * 96; const q = g.createLinearGradient(x, y, x - 90, y - 41); q.addColorStop(0, '#fff'); q.addColorStop(1, 'transparent'); g.globalAlpha = Math.sin(Math.PI * Math.min(1, k)); g.strokeStyle = q; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 90, y - 41); g.stroke(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  const still = calm(), gap = lowGfx() ? 66 : 32;
  const step = t => { if (dead) return; raf = requestAnimationFrame(step); if (t - last < gap || document.hidden) return; const dt = Math.min(.1, (t - last) / 1000); last = t; if (shoot) { if (met) { met.k += dt * 1.3; if (met.k >= 1) met = null; } else if ((nextMet -= dt) < 0) { nextMet = 6 + Math.random() * 10; met = { x: Math.random() * W * .6, y: 30 + Math.random() * H * .3, k: 0 }; } } draw(t / 1000); };
  const ro = new ResizeObserver(paint); ro.observe(el); paint();
  if (still) scroll?.addEventListener('scroll', () => draw(1), { passive: true }); else raf = requestAnimationFrame(step);
  return () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); };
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
/** Kare kırpılmış profil fotoğrafı */
export async function squareShot(file, size = 384) { const { url } = await shrink(file, 1024, .92), im = await loadImg(url), s = Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = c.height = size; c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) * .35, s, s, 0, 0, size, size); return c.toDataURL('image/jpeg', .86); }
export const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('görsel açılamadı')); i.src = src; });
export function pickFile(accept) { return new Promise(res => { const i = h('input', { type: 'file', accept, style: { display: 'none' } }); let done; const end = f => { if (done) return; done = true; i.remove(); res(f); }; i.onchange = () => end(i.files[0] || null); i.addEventListener('cancel', () => end(null)); document.body.append(i); i.click(); }); }
/** Uzun adlar kesilmesin: genişliğe sığan yazı boyu */
export const fit = (t, base, w, min = 13) => Math.max(min, Math.min(base, w / ([...t].length * .57))) + 'px';
