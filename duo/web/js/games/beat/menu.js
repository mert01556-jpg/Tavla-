// Şarkı seçme ekranı: plak kapakları, zorluk, yıldızlar, ön dinleme, çalma ayarları.
import { h, fmt, mmss } from '../../core/util.js';
import { icon, btn, stars, sheet, toast } from '../../core/ui.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { local } from '../../core/store.js';
import { runtime } from '../../core/runtime.js';
import { SONGS, ALBUMS, DIFFS, COVER, MARATHON, AUTHOR, ASSET, LEVELS, levelOf, marathonLevel } from './songs.js';
import { settingsSheet } from './calib.js';
import { NEW } from './levels.js';
const MAR = { title: 'Kalp Maratonu', real: '14 şarkılık potpuri', mood: 'Kalbiniz dayandığı kadar', c: ['#ffd27a', '#ff8fc4'], album: 4 }, MNEED = [12, 40, 70];

export function render(el, api) {
  if (!document.getElementById('beat-css')) document.head.append(h('link', { id: 'beat-css', rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href }));
  const all = [...SONGS, MAR], lvl = (i, d) => i === MARATHON ? marathonLevel(d) : levelOf(i, d), st = (i, d) => api.stars(lvl(i, d)), total = () => LEVELS.reduce((s, _, k) => s + api.stars(k + 1), 0);
  const open = (i, d) => { if (api.unlocked(lvl(i, d)) || st(i, d)) return true; if (i === MARATHON) return total() >= MNEED[d]; return d === 0 ? i === 0 || st(i - 1, 0) > 0 : st(i, d - 1) > 0; };
  const why = (i, d) => i === MARATHON ? `${MNEED[d]} yıldızla açılır (sizde ${total()})` : d === 0 ? `Önce “${SONGS[i - 1].title}” şarkısını bitirin` : `Önce ${DIFFS[d - 1]} seviyesini bitirin`;
  let sel = Math.min(all.length - 1, local.get('beat.sel', -1)), diff = local.get('beat.diff', 0), swap = false, dead = false, tm, playing = -1, launched = false;
  if (sel < 0) { sel = 0; } if (!open(sel, 0)) sel = 0; if (!open(sel, diff)) diff = [2, 1, 0].find(d => open(sel, d)) ?? 0;
  const cards = all.map((s, i) => h('button.bm-card', { 'aria-label': s.title, onclick: () => i === sel ? preview(true) : goTo(i) }, h('div.bm-vinyl', h('i', { style: { backgroundImage: `url(${COVER(i)})` } })), h('div.bm-cover', { style: { backgroundImage: `url(${COVER(i)})` } }, h('span.bm-lock', icon('lock', 26)))));
  const rail = h('div.bm-rail', h('i.bm-pad'), cards, h('i.bm-pad')), alb = h('div.bm-alb'), ttl = h('h3'), real = h('p.bm-real'), meta = h('div.bm-meta'), ds = h('div.bm-diffs'), play = h('div.bm-play'), glow = h('div.bm-glow');
  const dur = h('div.bm-info', alb, ttl, real, meta), wave = h('div.bm-wave', { 'aria-hidden': 'true' }, Array.from({ length: 48 }, () => h('i'))), root = h('div.bm', glow, rail, wave, dur, ds, play); el.append(root);
  const tint = () => { const s = all[sel]; root.style.setProperty('--m1', s.c[0]); root.style.setProperty('--m2', s.c[1]); };
  const waves = new Map(); async function drawWave() { const i = sel === MARATHON ? 13 : sel; let v = waves.get(i); if (!v) try { const j = await (await fetch(ASSET + 'charts/' + SONGS[i].id + '.json')).json(); waves.set(i, v = [...j.wave].map(c => parseInt(c, 36) / 35)); } catch { return; } if (dead || (sel === MARATHON ? 13 : sel) !== i) return; [...wave.children].forEach((b, k) => { const a = v[Math.floor(k * 1.5)], c = v[Math.min(71, Math.floor(k * 1.5) + 1)]; b.style.height = 10 + 90 * Math.max(a, c) ** 2.2 + '%'; }); }
  let wt = setInterval(() => { const p = audio.playing, s = SONGS[sel === MARATHON ? 13 : sel], on = p && playing === sel && String(p.name).includes('/' + s.id + '.'), n = on ? p.time / s.dur * 48 : -1; [...wave.children].forEach((b, k) => b.classList.toggle('on', k <= n)); }, 250);
  function draw() {
    const s = all[sel], mar = sel === MARATHON; tint(); const nw = !st(sel, diff) && NEW[lvl(sel, diff)]; alb.replaceChildren(mar ? 'Sonsuz mod' : `${s.album + 1}. albüm • ${ALBUMS[s.album].title}`, nw && !mar ? h('b.bm-new', nw) : ''); ttl.textContent = s.title; real.textContent = mar ? s.real : `“${s.real}” — ${AUTHOR}`;
    meta.replaceChildren(...(mar ? [chip('flame', s.mood)] : [chip('activity', s.bpm + ' BPM'), chip('clock', mmss(s.dur)), chip('music', s.mood)]));
    ds.replaceChildren(...DIFFS.map((n, d) => { const o = open(sel, d), b = api.best(lvl(sel, d)); return h('button.bm-d', { class: [d === diff ? 'on' : '', o ? '' : 'lock'].join(' '), 'aria-label': `${n}${o ? `, ${st(sel, d)} yıldız` : ', kilitli'}`, onclick: e => { if (!o) { audio.sfx('bad', { vol: .4 }); toast(why(sel, d), { ic: 'lock' }); return; } diff = d; audio.sfx('pop'); haptic.tap(); draw(); } }, h('b', n), o ? stars(st(sel, d), 3, 17) : icon('lock', 17), h('small', o ? b ? fmt(b) : 'Yeni' : 'Kilitli')); }));
    const ok = open(sel, diff); play.replaceChildren(btn('', () => settingsSheet(() => draw()), { cls: 'ghost bm-ic', ic: 'sliders-horizontal', aria: 'Çalma ayarları' }), btn(ok ? api.solo ? 'Çal' : 'Birlikte çal' : 'Kilitli', () => { if (!ok) return toast(why(sel, diff), { ic: 'lock' }); launched = true; local.set('beat.diff', diff); api.launch(lvl(sel, diff), swap ? { swap: true } : {}); setTimeout(() => launched = false, 2500); }, { cls: 'primary grow', ic: ok ? 'play' : 'lock', sfx: ok ? 'go' : 'bad' }), btn('', () => { swap = !swap; toast(swap ? 'Partisyonlar değişti: herkes diğerinin notalarını çalacak' : 'Herkes kendi partisyonunda', { ic: 'shuffle' }); draw(); }, { cls: 'ghost bm-ic' + (swap ? ' on' : ''), ic: 'shuffle', aria: 'Partisyonları değiştir' }));
    cards.forEach((c, i) => { c.classList.toggle('sel', i === sel); c.classList.toggle('locked', !open(i, 0)); }); spin();
  }
  const chip = (ic, t) => h('span', icon(ic, 15), t), spin = () => cards.forEach((c, i) => c.classList.toggle('spin', i === playing));
  function preview(now) { clearTimeout(tm); tm = setTimeout(() => { if (dead || runtime.active) return; const i = sel === MARATHON ? 13 : sel; playing = sel; spin(); audio.music(ASSET + 'songs/' + SONGS[i].id + '.mp3', { vol: .85, fade: .7, loop: true }); }, now ? 0 : 520); }
  // --- plak rafı ---
  let raf, step = 1; const pos = () => rail.scrollLeft / step, goTo = (i, sm = true) => rail.scrollTo({ left: i * step, behavior: sm ? 'smooth' : 'instant' });
  const place = () => { raf = 0; const p = pos(); for (let i = 0; i < cards.length; i++) { const d = i - p, a = Math.min(2.2, Math.abs(d)); cards[i].style.setProperty('--d', Math.max(-2.2, Math.min(2.2, d)).toFixed(3)); cards[i].style.setProperty('--a', a.toFixed(3)); cards[i].style.zIndex = 20 - Math.round(a * 4); } const n = Math.max(0, Math.min(all.length - 1, Math.round(p))); if (n !== sel) { sel = n; drawWave(); haptic(6); local.set('beat.sel', sel); if (!open(sel, diff)) diff = [2, 1, 0].find(d => d <= diff && open(sel, d)) ?? 0; dur.animate([{ opacity: .2, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }); draw(); preview(); } };
  rail.addEventListener('scroll', () => raf ||= requestAnimationFrame(place), { passive: true });
  const fit = () => { const w = rail.clientWidth; if (!w) return; const H = root.clientHeight, c = Math.min(272, w * .67, Math.max(150, H - 412)); root.style.setProperty('--c', c + 'px'); root.style.setProperty('--pad', (w - c * .74) / 2 + 'px'); step = c * .74; goTo(sel, false); place(); };
  const ro = new ResizeObserver(fit); ro.observe(root); const un = api.store?.on('change', k => { if (/s\/beat\//.test(String(k))) draw(); }); draw(); drawWave(); fit(); preview();
  return () => { dead = true; clearTimeout(tm); clearInterval(wt); ro.disconnect(); un?.(); if (!launched && !runtime.active) audio.music('menu', { vol: .7 }); };
}
