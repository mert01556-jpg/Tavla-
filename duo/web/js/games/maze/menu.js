// Kelime Labirenti giriş ekranı: “Birlikte” biyom haritası ve “Yarış” meydanı.
import { h, fmt } from '../../core/util.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { local } from '../../core/store.js';
import { chapters, COUNT } from './levels.js';
import { faceOff, durum, botPicker } from '../../screens/sh-duel.js';
import { POW, powIcon } from './guc.js';

const A = n => 'assets/games/maze/' + n, flat = chapters.flatMap((c, ci) => c.levels.map((l, i) => ({ ...l, ci, i })));
export function render(el, api) {
  if (!document.querySelector('link[data-maze]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { maze: 1 } }));
  const { ui: { icon, btn, stars, toast }, store, session } = api, open = n => api.unlocked(n), T = () => api.totalStars, next = () => (flat.findIndex((l, i) => !api.stars(i + 1) && open(i + 1)) + 1) || (flat.findIndex((l, i) => api.stars(i + 1) < 3 && open(i + 1)) + 1) || 1;
  let tab = local.get('mz.tab') === 'yaris' ? 'yaris' : 'bir', sel = next(), picked = false, tm, tur = [1, 3, 5].includes(store.get('setup/maze-yaris')) ? store.get('setup/maze-yaris') : 3, bot = local.get('botZor', 'orta');
  const seg = h('div.mm-seg', { role: 'tablist' }), body = h('div.mm-body'), foot = h('div.mm-foot'), root = h('div.mm', seg, body, foot); el.append(root);
  const drawSeg = () => { seg.style.setProperty('--i', tab === 'bir' ? 0 : 1); seg.replaceChildren(h('i'), ...[['bir', 'heart-handshake', 'Birlikte'], ['yaris', 'swords', 'Yarış']].map(([k, ic, t]) => h('button', { role: 'tab', 'aria-selected': tab === k, class: tab === k ? 'on' : '', onclick: () => { if (tab === k) return; audio.sfx('swoosh', { vol: .6 }); haptic.tap(); const d = k === 'yaris' ? 1 : -1; tab = k; local.set('mz.tab', k); seg.style.setProperty('--i', d > 0 ? 1 : 0); drawSeg(); draw(d); } }, icon(ic, 20), t))); };

  // ---------- birlikte: biyomlar ----------
  function biyom(c, ci) {
    const first = chapters.slice(0, ci).reduce((s, x) => s + x.levels.length, 0) + 1, need = c.needStars || 0, lock = !globalThis.__unlock && need > T(), got = c.levels.reduce((s, _, i) => s + api.stars(first + i), 0);
    const node = (l, i) => { const n = first + i, st = api.stars(n), o = open(n); return h('button.mm-n', { class: [st ? 'done' : o ? 'open' : 'lk', n === sel ? 'sel' : '', i === 9 ? 'son' : ''].join(' '), dataset: { n }, 'aria-label': `Bölüm ${n}: ${l.title}${o ? `, ${st} yıldız` : ', kilitli'}`, onclick: e => tap(n, o, e.currentTarget) }, h('span', o || st ? h('b', n) : icon('lock', 19)), st ? stars(st, 3, 14) : h('i.mm-0')); };
    return h('section.mm-b', { class: lock ? 'kapali' : '', style: { '--cc': c.color }, dataset: { c: ci } }, h('div.mm-h', { style: { backgroundImage: `url(${A(`b-${c.bio}.webp`)})` } }, h('div', h('h3', c.title), h('p', c.sub)), h('span.mm-s', icon(lock ? 'lock' : 'star', 15), lock ? fmt(need) : `${got}/${c.levels.length * 3}`)), lock ? h('p.mm-l', `${fmt(need)} yıldızla açılır. ${fmt(need - T())} yıldız daha toplayın.`) : h('div.mm-g', c.levels.map(node)));
  }
  const tap = (n, o, node) => { haptic.tap(); if (!o) { audio.sfx('bad', { vol: .5 }); node.animate([{ translate: '0' }, { translate: '-5px' }, { translate: '5px' }, { translate: '0' }], 240); return toast(`Önce ${n - 1}. bölümü geçin`, { ic: 'lock' }); } if (n === sel && picked) { audio.sfx('go'); return api.launch(n); } audio.sfx('pop'); sel = n; picked = true; body.querySelector('.mm-n.sel')?.classList.remove('sel'); node.classList.add('sel'); drawFoot(); };
  function bir() { body.replaceChildren(h('div.mm-sc.scroll', chapters.map(biyom))); requestAnimationFrame(() => { const sc = body.firstChild, n = sc?.querySelector?.(`[data-n="${sel}"]`); if (n) { const b = n.closest('.mm-b'); sc.scrollTop = Math.max(0, b.offsetTop - 6, n.offsetTop + n.offsetHeight + b.offsetTop - sc.clientHeight + 20); } }); }
  // ---------- yarış ----------
  function yaris() {
    const secim = h('div.mm-tur', [[1, 'Tek tur', '1 dakika'], [3, '3 tur', '2 alan kazanır'], [5, '5 tur', '3 alan kazanır']].map(([v, t, d]) => h('button', { class: v === tur ? 'on' : '', 'aria-pressed': v === tur, onclick: () => { tur = v; store.set('setup/maze-yaris', v); audio.sfx('pop'); haptic.tap(); draw(0); } }, h('b', t), h('span', d))));
    body.replaceChildren(h('div.mm-sc.scroll.mm-y', h('div.mm-vs', faceOff('maze')), h('p.mm-d', durum('maze')), h('h4', 'Kaç tur?'), secim, h('h4', 'Nasıl oynanır?'), h('p.mm-k', 'Aynı labirent, iki ayrı kelime. Harflerini sırayla topla, altın kalbe önce sen var. Sandıklardaki güçlerle birbirinizi kızdırın.'), h('div.mm-pw', Object.entries({ buz: 'Rakibin donar', sis: 'Gözü boyanır', kanat: 'Sen uçarsın', hirsiz: 'Harfi çalınır', kapan: 'Yoluna tuzak kur' }).map(([k, d]) => h('div', { style: { '--pc': POW[k].c } }, powIcon(k, 26), h('div', h('b', POW[k].ad), h('span', d))))), session.online ? null : [h('h4', 'Botla ısınma'), h('div.mm-bot', botPicker(b => { bot = b; body.querySelectorAll('.du-bot').forEach((e, i) => e.classList.toggle('son', ['kolay', 'orta', 'zor'][i] === b)); }))]));
  }
  function drawFoot() {
    if (tab === 'yaris') return foot.replaceChildren(btn(session.online ? 'Meydan oku!' : 'Yarışı başlat', () => api.launch(0, session.online ? { yaris: tur } : { yaris: tur, bot }), { cls: 'primary block big', ic: 'swords', sfx: 'go' }));
    const l = flat[sel - 1], st = api.stars(sel), b = api.best(sel); foot.replaceChildren(h('div.lv-ci', h('div.grow', h('h3', `${sel}. ${l.title}`), h('p.dim', st ? `${l.tag} • Rekor ${fmt(b)}` : l.tag)), stars(st, 3, 25)), btn(st ? 'Yeniden oyna' : 'Başla', () => api.launch(sel), { cls: 'primary block big', ic: 'play', sfx: 'go' }));
  }
  function draw(d) { root.classList.toggle('y', tab === 'yaris'); const y = body.firstChild?.scrollTop; tab === 'bir' ? bir() : yaris(); if (!d && tab === 'yaris' && y) body.firstChild.scrollTop = y; drawFoot(); if (d) { const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; for (const e of [body, foot]) e.animate([{ transform: `translateX(${calm ? 0 : d * 60}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.3,1)' }); } }
  drawSeg(); draw(0); void COUNT;
  const re = () => { tm ||= setTimeout(() => { tm = 0; if (!root.isConnected) return; if (!picked) sel = next(); const y = body.firstChild?.scrollTop; draw(0); if (y) requestAnimationFrame(() => body.firstChild && (body.firstChild.scrollTop = y)); }, 250); }, off = [store.on('change', k => { if (/(^|\/)(s|b|vw|vlog)(\/|$)/.test(k || '')) re(); }), session.on('status', re)];
  return () => { off.forEach(f => f?.()); clearTimeout(tm); root.remove(); };
}
