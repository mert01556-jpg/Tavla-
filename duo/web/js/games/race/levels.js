// Gece Sürüşü kurulumu: yarış seçenekleri, pist seçimi (harita kartları) ve garaj girişi.
import { h, clamp } from '../../core/util.js';
import { icon } from '../../core/ui.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { TRACKS, trackById } from './data.js';
import { miniSvg } from './harita.js';
import { SKINS, skinOf, owns } from './skins.js';
import { swatch, openGarage, menuCss } from './garaj.js';

export const setup = {
  options: [
    { key: 'zorluk', label: 'Zorluk', def: 'orta', items: [{ v: 'kolay', t: 'Kolay', d: 'Seyrek trafik, virajda sana yardım' }, { v: 'orta', t: 'Orta', d: 'Trafik sıklaşır, polis lideri kovalar' }, { v: 'zor', t: 'Zor', d: 'Çok hızlı, ters yönden gelen var' }] },
    { key: 'tur', label: 'Kaç yarış?', def: 3, items: [{ v: 1, t: 'Tek yarış', ic: 'zap' }, { v: 3, t: '3 yarış', ic: 'trophy', d: 'İki yarış alan kazanır' }] },
    { key: 'silah', label: 'Tuzaklar', def: 'var', items: [{ v: 'var', t: 'Tuzaklı', ic: 'gift', d: 'EMP, yağ, kalkan, çengel, öpücük sisi' }, { v: 'yok', t: 'Tuzaksız', ic: 'car', d: 'Yalnız sürüş, çarpışma ve nitro' }] },
  ],
  extra(el, api) {
    menuCss(); const { store, session } = api, get = (k, d) => store.get('g/race/' + k, d), role = session.side === 'B' ? 'B' : 'A', off = []; let dead = false;
    const mss = t => `${t / 60 | 0}:${(t % 60).toFixed(2).padStart(5, '0').replace('.', ',')}`, me = session.me?.name || 'Sen', pn = session.partner?.name;
    // --- pistler
    const rail = h('div.rp-r', { role: 'radiogroup', 'aria-label': 'Pist' }), note = h('p.du-d'), cards = [], pick = id => { if ((api.params.pist || 'rastgele') === id) return; audio.sfx('pop'); haptic.tap(); api.set('pist', id); mark(true); };
    const kart = t => { const cv = h('canvas'), c = h('button.rp-c', { role: 'radio', dataset: { id: t.id }, style: { '--t': t.renk }, onclick: () => pick(t.id) }, cv, h('span.mp', { html: miniSvg(t.id, t.renk, 150, 92) }), t.rain ? h('span.yg', 'Yağmurlu') : null, h('b', t.ad), h('small', t.sub), h('em')); c._t = t; return c; };
    const ras = h('button.rp-c.rs', { role: 'radio', dataset: { id: 'rastgele' }, style: { '--t': '#ffd27a' }, onclick: () => pick('rastgele') }, h('span.mp', icon('shuffle', 46)), h('b', 'Karışık'), h('small', 'Her yarış başka pistte'), h('em', 'Kimse ezber yapamaz')); cards.push(ras, ...TRACKS.map(kart)); rail.append(...cards);
    const mark = smooth => { const id = trackById(api.params.pist) ? api.params.pist : 'rastgele', t = trackById(id); for (const c of cards) { const on = c.dataset.id === id; c.classList.toggle('on', on); c.setAttribute('aria-checked', on); if (on) requestAnimationFrame(() => rail.scrollTo({ left: c.offsetLeft - (rail.clientWidth - c.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'instant' })); if (c._t) { const z = api.params.zorluk || 'orta', a = ['A', 'B'].map(r => [r, get(`iyi/${c._t.id}/${z}/${r}`, 0)]).filter(x => x[1]).sort((x, y) => x[1] - y[1])[0]; c.lastChild.textContent = a ? `${a[0] === role ? me : pn || 'Partnerin'} ${mss(a[1])}` : 'Rekor sizi bekliyor'; } } note.textContent = t ? (t.closed ? `${t.laps} turluk pist. Her yarışta trafik ve kutular değişir` : 'Tek yön sprint. Her yarışta trafik ve kutular değişir') : 'Pist sırasını kader seçer'; };
    // --- garaj
    const gz = h('i.rp-sw'), gn = h('b'), gs = h('small'), gar = h('button.rp-g', { onclick: () => { audio.sfx('door', { vol: .6 }); haptic.tap(); openGarage(api, paint); } }, gz, h('span', gn, gs), icon('chevron-right', 24)), paint = () => { if (dead) return; const s = skinOf(get, role), n = SKINS.filter(k => owns(get, k.id)).length; Object.assign(gz.style, swatch(s)); gn.textContent = 'Garaj'; gs.textContent = `${s.name} boyayla sürüyorsun, ${n}/${SKINS.length} boya sende`; };
    el.append(h('section.du-op', h('div.du-ol', h('h4', 'Pist'), note), rail), gar); mark(false); paint(); off.push(store.on('change', () => { clearTimeout(tm); tm = setTimeout(() => { if (!dead) { paint(); mark0(); } }, 200); })); let tm, zl = api.params.zorluk; const mark0 = () => { if (zl !== api.params.zorluk) { zl = api.params.zorluk; } mark(true); };
    // --- kart görselleri: oyunun kendi gece ufku
    (async () => { const { LOOK, panorama } = await import('./world.js'); const done = new Map(); for (const c of cards) { if (dead) return; const t = c._t; if (!t) continue; let img = done.get(t.look); if (!img) { const x = panorama(LOOK[t.look], 'kart' + t.look, 1024); img = x.image; x.dispose(); done.set(t.look, img); } const cv = c.querySelector('canvas'), D = 2, W = 172, H = 112, L = LOOK[t.look]; cv.width = W * D; cv.height = H * D; const g = cv.getContext('2d'); g.scale(D, D); const s = g.createLinearGradient(0, 0, 0, H); [...L.sky].slice(1).reverse().forEach(([y, k]) => s.addColorStop(clamp(1 - y * 1.1), k)); g.fillStyle = s; g.fillRect(0, 0, W, H); const k = .42, iw = 1024 * k, ih = img.height * k * 1; g.drawImage(img, -((TRACKS.indexOf(t) * 97) % Math.max(1, iw - W)), H * .86 - ih * .7, iw, ih); const f = g.createLinearGradient(0, H * .3, 0, H); f.addColorStop(0, 'rgba(8,11,34,.05)'); f.addColorStop(1, 'rgba(10,14,42,.95)'); g.fillStyle = f; g.fillRect(0, 0, W, H); cv.classList.add('on'); await new Promise(r => setTimeout(r, 30)); } })().catch(e => console.warn(e));
    return () => { dead = true; clearTimeout(tm); off.forEach(f => f?.()); };
  },
};
