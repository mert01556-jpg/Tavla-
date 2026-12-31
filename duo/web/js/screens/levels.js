// Bölüm haritası: dünyanın içinden kıvrılan ışık yolu. Oyunun kendi kurulum ekranı (renderMenu) varsa onu gösterir.
import { h, fmt, clamp } from '../core/util.js';
import { icon, btn, ibtn, stars, avatar, toast } from '../core/ui.js';
import * as ui from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';
import { store } from '../core/store.js';
import { session } from '../core/session.js';
import { starsOf, bestOf, totalStars } from '../core/progress.js';
import { gameById } from '../games/registry.js';
import { Sky } from './sh-sky.js';
import { loadLevels, isUnlocked, nextLevel, launch, worldArt, connState } from './sh-lib.js';
import { pairOrder } from './sh-couple.js';
import { duelScreen, tauntBtn } from './sh-duel.js';

const RH = 104;
export async function mount(el, p, app) {
  const game = p.game, g = gameById(game); if (!g || g.hub) { app.go('home', {}, { root: true }); return; }
  audio.music?.('menu', { vol: .7 }); el.style.setProperty('--c1', g.c1); el.style.setProperty('--c2', g.c2);
  const sky = new Sky(el, g), tot = h('span.lv-tot'), body = h('div.lv-b'), off = []; let custom, ro, tm;
  el.append(h('div.topbar.lv-top', ibtn('chevron-left', () => app.back(), { aria: 'Geri', sfx: 'back' }), h('div.grow', h('h2', g.title), h('p.dim', g.sub)), tot), body);
  let live = true; const done = () => { live = false; off.forEach(f => f()); ro?.disconnect(); clearTimeout(tm); try { custom?.(); } catch (e) { console.error(e); } sky.destroy(); };
  const L = await loadLevels(game); if (!live || !el.isConnected) { sky.destroy(); return; }
  if (L.setup || (g.vs && !L.renderMenu)) { tot.replaceWith(tauntBtn()); off.push(duelScreen(el, body, g, L, app)); return done; }
  const drawTot = () => { const s = totalStars(game), i = icon('star', 18); i.classList.add('fillh'); tot.replaceChildren(i, h('b', fmt(s)), L.total ? `/${fmt(L.total * 3)}` : ''); }; drawTot();
  if (L.renderMenu) {
    const api = { launch: (level = 1, params = {}) => launch(game, level, params), stars: l => starsOf(game, l), best: l => bestOf(game, l), get totalStars() { return totalStars(game); }, unlocked: n => isUnlocked(game, L, n), get solo() { return !session.online; }, session, store, ui, app, onCleanup: f => off.push(f) };
    const c = h('div.lv-custom'); body.append(c); const r = L.renderMenu(c, api); custom = typeof r === 'function' ? r : r?.destroy?.bind(r); off.push(store.on('change', drawTot)); return done;
  }
  // --- harita ---
  let picked = !!p.level && isUnlocked(game, L, p.level), sel = picked ? p.level : nextLevel(game, L), W = 0; const map = h('div.lv-map'), scroll = h('div.scroll.lv-sc', h('div.lv-hero', worldArt(game)), map), card = h('div.lv-card'); body.append(scroll, card);
  const xOf = n => .5 + .27 * Math.sin(n * .95 - .5);
  const draw = () => {
    const nx = nextLevel(game, L), T = totalStars(game); drawTot(); map.replaceChildren(...L.chapters.map((c, ci) => {
      const ls = L.flat.filter(l => l.ch === ci), lock = !globalThis.__unlock && (c.needStars || 0) > T, got = ls.reduce((s, l) => s + starsOf(game, l.n), 0), H = ls.length * RH, pt = i => [xOf(ls[i].n) * W, i * RH + RH / 2];
      const seg = (i, o) => { const [a, b] = pt(i), [x, y] = pt(i + 1), m = (b + y) / 2; return `M${a} ${b}C${a + o} ${m} ${x + o} ${m} ${x} ${y}`; }; let gold = '', A = '', B = '';
      for (let i = 0; i < ls.length - 1; i++) if (starsOf(game, ls[i].n)) gold += seg(i, 0); else { A += seg(i, 12); B += seg(i, -12); }
      return h('section.lv-ch', { class: lock ? 'locked' : '', style: { '--cc': c.color || g.c1 } },
        h('div.lv-h', h('span.lv-no', lock ? icon('lock', 20) : ci + 1), h('div.grow', h('h3', c.title), c.sub && h('p', c.sub)), lock ? null : h('span.lv-cs', `${got}/${ls.length * 3}`, (() => { const s = icon('star', 15); s.classList.add('fillh'); return s; })())),
        lock && h('p.lv-gate', icon('lock', 16), `Bu kısım ${fmt(c.needStars)} yıldızla açılır. ${fmt(c.needStars - T)} yıldız daha toplayın.`),
        h('div.lv-p', { style: { height: H + 'px' } }, h('div.lv-svg', { html: `<svg width="${W}" height="${H}" fill="none" stroke-linecap="round"><path d="${A}" stroke="#6fdcf5" stroke-width="2" opacity=".5"/><path d="${B}" stroke="#ff8fc4" stroke-width="2" opacity=".5"/><path d="${gold}" stroke="#ffd27a" stroke-width="13" opacity=".16"/><path d="${gold}" stroke="#ffd98c" stroke-width="4"/></svg>` }),
          ls.map((l, i) => { const st = starsOf(game, l.n), open = isUnlocked(game, L, l.n), [x, y] = pt(i), right = x < W / 2;
            return h('button.lv-n', { class: [st ? 'done' : open ? 'open' : 'lock', l.n === nx && !st ? 'next' : '', l.n === sel ? 'sel' : ''].join(' '), dataset: { n: l.n }, style: { left: x + 'px', top: y + 'px' }, 'aria-label': `Bölüm ${l.n}: ${l.title}${open ? `, ${st} yıldız` : ', kilitli'}`, onclick: e => tap(l, open, e.currentTarget) },
              h('span.lv-o', open || st ? h('b', l.n) : icon('lock', 22)), st ? stars(st, 3, 17) : null, l.n === nx && !st && h('span.lv-us', pairOrder().slice(0, session.partner ? 2 : 1).map(q => avatar(q, 28))),
              h('span.lv-t', { class: right ? 'r' : 'l', style: { width: (right ? W - x : x) - 54 + 'px' } }, h('b', l.title), l.tag && h('i', l.tag))); }))); }));
  };
  const drawCard = () => { const l = L.flat[sel - 1]; if (!l) return; const st = starsOf(game, l.n), b = bestOf(game, l.n), sy = store.getMax(`y/${game}/${l.n}`), c = connState();
    card.replaceChildren(h('div.lv-ci', h('div.grow', h('small', { class: c.tone }, h('i'), c.tone === 'on' ? c.short : session.paired ? 'Partnerin çevrimdışı' : 'Partner bağlı değil'), h('h3', `${l.n}. ${l.title}`), h('p.dim', st ? `Rekor ${fmt(b)}${sy ? ` • Uyum %${sy}` : ''}` : l.tag || l.chapter.title)), stars(st, 3, 25)), btn(st ? 'Yeniden oyna' : 'Başla', () => launch(game, sel), { cls: 'primary block big', ic: 'play', sfx: 'go' })); };
  const tap = (l, open, node) => { haptic.tap(); if (!open) { audio.sfx('bad', { vol: .5 }); node.classList.remove('no'); void node.offsetWidth; node.classList.add('no'); const need = l.chapter.needStars || 0, T = totalStars(game); toast(need > T ? `Bu kısım için ${need - T} yıldız daha gerekiyor` : `Önce ${l.n - 1}. bölümü geçin`, { ic: 'lock' }); return; }
    if (sel === l.n) { audio.sfx('go'); return launch(game, sel); } audio.sfx('pop'); sel = l.n; picked = true; map.querySelector('.sel')?.classList.remove('sel'); node.classList.add('sel'); drawCard(); };
  scroll.addEventListener('scroll', () => { sky.scroll = scroll.scrollTop / 900; }, { passive: true });
  const focus = smooth => { const n = map.querySelector(`[data-n="${sel}"]`); if (n) { const y = n.getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop - scroll.clientHeight * .5; scroll.scrollTo({ top: Math.max(0, y), behavior: smooth ? 'smooth' : 'instant' }); } };
  ro = new ResizeObserver(() => { const w = scroll.clientWidth; if (!w || w === W) return; W = w; draw(); drawCard(); focus(); }); ro.observe(scroll);
  off.push(store.on('change', k => { if (!/(^|\^|\/)[sby]\//.test(k)) return; tm ||= setTimeout(() => { tm = 0; if (!picked) sel = nextLevel(game, L); draw(); drawCard(); }, 200); }), session.on('status', drawCard), session.on('partner', () => { draw(); drawCard(); }));
  return done;
}
