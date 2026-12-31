// Sırlar Defteri kurulum ekranı: masadaki ortak defter, deste yelpazesi, derinlik ve oturum seçimi.
import { h, clamp, damp, fmt } from '../../core/util.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { local } from '../../core/store.js';
import { DECKS as HEPSI, SIRA, LEN, LENNAME, DEPTH, DEPTHSUB, levelOf as lvOf } from './levels.js';
import { deckCount } from './cards.js';
import { pages, capsules, capReady, seenCount } from './diary.js';
import { A, css } from './kit.js';
import { openBook } from './book.js';
const MIN = ['10 dk', '15 dk', '25 dk'], DECKS = SIRA.map(i => HEPSI[i]), levelOf = (d, p, l) => lvOf(SIRA[d], p, l); // yelpazedeki sıra ile bölüm numarası ayrı

export function render(el, api) {
  css(); const { ui, store } = api, { icon, btn, stars, toast } = ui; let S = { d: 0, p: 1, l: 0, near: false, ...local.get('sd.sel2', {}) }, pos = S.d, tgt = S.d, vel = 0, raf, dead, book, tm, last = performance.now();
  const T = () => api.totalStars, open = d => globalThis.__unlock === true || DECKS[d].need <= T(), deckStars = d => { let s = 0; for (let p = 1; p <= 3; p++) for (let l = 0; l < 3; l++) s += api.stars(levelOf(d, p, l)); return s; }, deep = (d, p) => globalThis.__unlock === true || p === 1 || deckStars(d) >= (p === 2 ? 3 : 8) || api.stars(levelOf(d, p, 0) - 1) > 0;
  const save = () => local.set('sd.sel2', S), fl = (x, y, s) => h('div.sd-fl', { style: { left: x * 100 + '%', top: y * 100 + '%', transform: `scale(${s})`, '--h': 1 } }, h('i.g'), h('i.o'), h('i.m'), h('i.c'));
  const hero = h('div.sdm-hero'), info = h('div.sdm-info'), fan = h('div.sdm-fan'), opts = h('div.sdm-opts'), foot = h('div.sdm-foot'), root = h('div.sdm', h('div.sdm-bg', h('div.sdm-im', h('img', { src: A('hero.webp'), alt: '' }), fl(.1127, .1501, .92), fl(.0373, .3488, .8))), h('div.sdm-sc', hero, fan, info, opts), foot); el.append(root);

  // ---------- defter ----------
  function openDiary(at) { if (book) return; audio.sfx('page'); haptic.tap(); const prevBack = api.app?.cur?.onBack; book = openBook(api, at, () => { book = null; if (api.app?.cur) api.app.cur.onBack = prevBack; drawHero(); }); if (api.app?.cur) api.app.cur.onBack = () => book?.back(); }
  function drawHero() {
    const n = pages().length, c = capsules(), rd = c.filter(capReady).length; hero.replaceChildren(h('button.sdm-bk', { onclick: () => openDiary(), 'aria-label': 'Ortak defteri aç' }), h('div.sdm-ht', h('h3', 'Ortak defteriniz'), h('p', n ? `${fmt(n)} sayfa anı${c.length ? `, ${fmt(c.length)} kapsül` : ''}` : c.length ? `${fmt(c.length)} mühürlü kapsül` : 'İlk sayfası sizi bekliyor'), rd ? h('button.sdm-op.vk', { onclick: () => openDiary('cap') }, icon('lock-open', 18), rd === 1 ? 'Kapsül hazır!' : `${rd} kapsül hazır!`) : h('button.sdm-op', { onclick: () => openDiary() }, icon('book-open', 18), 'Defteri aç')));
  }
  // ---------- deste yelpazesi ----------
  const cards = DECKS.map((d, i) => { const c = h('button.sdm-c', { 'aria-label': d.name, style: { backgroundImage: `url(${A(`back-${d.art}.webp`)})` } }); fan.append(c); return c; });
  const drawLocks = () => cards.forEach((c, i) => { const o = open(i); if (c.dataset.o === String(o)) return; c.dataset.o = o; c.classList.toggle('lk', !o); c.replaceChildren(...(o ? [] : [h('span', icon('lock', 26), h('b', DECKS[i].need), icon('star', 18))])); });
  function place() { const w = fan.clientWidth || 360, ch = fan.clientHeight || 220; cards.forEach((c, i) => { const d = i - pos, a = Math.abs(d); if (a > 3.4) { c.style.visibility = 'hidden'; return; } c.style.visibility = ''; const s = 1 - Math.min(.42, a * .17); c.style.transform = `translate(-50%,-50%) translate(${(Math.sign(d) * Math.min(a, 1) * w * .27 + Math.sign(d) * Math.max(0, a - 1) * w * .16).toFixed(1)}px,${(a * a * 5 + (a < .5 ? 0 : 4)).toFixed(1)}px) rotate(${(d * 7).toFixed(2)}deg) scale(${s.toFixed(3)})`; c.style.zIndex = 20 - Math.round(a * 4); c.style.filter = a > .5 ? `brightness(${(1 - Math.min(.5, a * .2)).toFixed(2)})` : ''; }); void ch; }
  const step = t => { if (dead) return; raf = requestAnimationFrame(step); const dt = Math.min(.05, (t - last) / 1000); last = t; if (drag) return; if (Math.abs(tgt - pos) + Math.abs(vel) < .002) { if (pos !== tgt) { pos = tgt; place(); } return; } vel += ((tgt - pos) * 130 - vel * 17) * dt; pos += vel * dt; place(); };
  let drag = null; fan.addEventListener('pointerdown', e => { if (drag) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, p: pos, lx: e.clientX, t: performance.now(), v: 0, mv: false, tg: e.target.closest('.sdm-c') }; });
  const mv = e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x; if (!drag.mv && Math.abs(dx) < 7) return; if (!drag.mv) { drag.mv = true; try { fan.setPointerCapture(drag.id); } catch {} } const t = performance.now(), w = fan.clientWidth * .3; drag.v = drag.v * .5 + (e.clientX - drag.lx) / Math.max(4, t - drag.t) * 1000 / w * .5; drag.lx = e.clientX; drag.t = t; const o = Math.round(pos); pos = clamp(drag.p - dx / w, -.35, DECKS.length - .65); if (Math.round(pos) !== o) { haptic(7); audio.sfx('tick', { vol: .5 }); sel(Math.round(pos), true); } place(); };
  const up = e => { if (!drag || e.pointerId !== drag.id) return; const g = drag; drag = null; last = performance.now(); if (!g.mv) { const i = cards.indexOf(g.tg); if (i >= 0 && e.type === 'pointerup') { if (i !== S.d) { audio.sfx('page', { vol: .7 }); haptic.tap(); sel(i); } } return; } const n = performance.now() - g.t < 80 ? clamp(Math.round(pos - g.v * .16), 0, DECKS.length - 1) : clamp(Math.round(pos), 0, DECKS.length - 1); vel = clamp(-g.v, -12, 12); sel(n); };
  fan.addEventListener('pointermove', mv); fan.addEventListener('pointerup', up); fan.addEventListener('pointercancel', up);
  function sel(i, soft) { i = clamp(i, 0, DECKS.length - 1); if (!soft) tgt = i; if (S.d === i && info.firstChild) return; S.d = i; if (!deep(i, S.p)) S.p = 1; save(); drawInfo(); }

  // ---------- seçimler ----------
  const seg = (items, on, f, cls = '') => h('div.sdm-sg', { class: cls }, items.map((x, i) => h('button', { class: (on === i ? 'on' : '') + (x.lk ? ' lk' : ''), 'aria-pressed': on === i, onclick: () => { haptic.tap(); if (x.lk) { audio.sfx('bad', { vol: .5 }); return toast(x.lk, { ic: 'lock' }); } audio.sfx('pop'); f(i); } }, x.kids)));
  function drawInfo() {
    const d = DECKS[S.d], o = open(S.d), n = levelOf(S.d, S.p, S.l), seen = Math.min(seenCount(d.id), deckCount(d.id)); root.style.setProperty('--dc', d.color);
    info.replaceChildren(d.dc ? h('span.sdm-dc', icon('flame', 15), 'Doğruluk mu, cesaret mi?') : '', h('h3', d.name), h('p', d.sub), h('small', o ? `${deckCount(d.id)} kart${seen ? `, ${seen} tanesini açtınız` : ''}` : `${d.need - T()} yıldız daha toplayınca açılır`));
    opts.replaceChildren(...(o ? [seg(DEPTH.map((t, i) => ({ lk: deep(S.d, i + 1) ? '' : `Bu destede ${i === 1 ? 3 : 8} yıldız toplayınca açılır`, kids: [h('span.fl', deep(S.d, i + 1) ? Array.from({ length: i + 1 }, () => icon('flame', 17)) : icon('lock', 16)), h('b', t)] })), S.p - 1, i => { S.p = i + 1; save(); drawInfo(); }), h('p.sdm-h', DEPTHSUB[S.p - 1]),
      seg(LEN.map((k, i) => ({ kids: [h('b', `${k} kart`), h('span', MIN[i]), stars(api.stars(levelOf(S.d, S.p, i)), 3, 14)] })), S.l, i => { S.l = i; save(); drawInfo(); }, 'sln'), seg([{ kids: [icon('smartphone', 18), h('b', 'Uzaktayız')] }, { kids: [icon('users', 18), h('b', 'Yan yanayız')] }], S.near ? 1 : 0, i => { S.near = !!i; save(); drawInfo(); }, 'snr'), ceSatir(d)] : [h('p.sdm-gate', icon('star', 20), `Desteler toplam yıldızınızla açılır. Şu an ${T()} yıldızınız var, ${d.name} için ${d.need} gerekiyor.`)]));
    const b = api.best(n); foot.replaceChildren(btn(o ? LENNAME[S.l] + (b ? '' : ' başlasın') : 'Henüz kilitli', () => api.launch(n, { near: S.near }), { cls: 'sd-b red block', ic: o ? 'play' : 'lock', sfx: 'go', disabled: !o }));
  }
  /** Çark kuralı ve aranızdaki cesaret sayısı */
  function ceSatir(d) { const c = store.get('g/secrets/cesur', null), s = api.session, ad = r => (s.side === r ? s.me?.name : s.partner?.name) || (r === 'A' ? 'Sen' : 'Partnerin'); return h('div.sdm-cs', h('p', icon('refresh-cw', 17), 'eg'.includes(d.id) ? 'Bu destede ceza yok, pas geçmek serbest.' : 'Pas geçen ceza çarkını çevirir!'), c && (c.A || c.B) ? h('p.ce', icon('award', 17), `Günün cesuru: ${ad('A')} ${c.A || 0}, ${ad('B')} ${c.B || 0}`) : null); }
  drawHero(); drawLocks(); drawInfo(); requestAnimationFrame(() => place()); const ro = new ResizeObserver(place); ro.observe(fan); raf = requestAnimationFrame(step); void damp;
  const off = store.on('change', () => { tm ||= setTimeout(() => { tm = 0; if (dead) return; drawHero(); drawLocks(); drawInfo(); }, 250); });
  return () => { dead = true; off(); ro.disconnect(); clearTimeout(tm); cancelAnimationFrame(raf); book?.close(true); root.remove(); };
}
