// Sonuç ekranı: yıldızlar tek tek iner, uyum halkası iki renkten altına birleşir, kalpler uçar.
import { h, fmt, sleep, rng } from '../core/util.js';
import { icon, btn, avatar } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';
import { store } from '../core/store.js';
import { session } from '../core/session.js';
import { runtime } from '../core/runtime.js';
import { totalStars } from '../core/progress.js';
import { burst } from './sh-sky.js';
import { createAtisma } from '../shared/atisma.js';
import { loadLevels, isUnlocked, countUp, heartIcon, worldArt, pName, adiyla } from './sh-lib.js';

const WIN = { 3: ['Kusursuz uyum!', 'Tek kalp gibiydiniz!', 'İşte bu!'], 2: ['Harikasınız!', 'Çok iyiydiniz!', 'Ne güzel oynadınız!'], 1: ['Başardınız!', 'Birlikte geçtiniz!', 'Oldu işte!'], 0: ['Başardınız!'] };
const LOSE = [['Az kaldı!', 'Bir nefes alın. Yolu artık biliyorsunuz, bu sefer olacak.'], ['Olsun, birlikteyiz', 'En iyi ekipler birkaç denemede ısınır.'], ['Bir daha deneyelim mi?', 'Şimdi nerede zorlandığınızı biliyorsunuz.'], ['Neredeyse oluyordu', 'Kısa bir “hazır mısın?” bazen her şeyi değiştirir.']];

/** Yüzeyleri ışık alan altın yıldız */
const STAR = (() => { const P = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 4.75 : 10; return [(12 + Math.cos(a) * q).toFixed(2), (12.7 + Math.sin(a) * q).toFixed(2)]; }); const tone = ['#ffe9ae', '#ffc65a', '#f6a93a', '#e98f2c', '#f3a236', '#d97f26', '#ffc65a', '#e98f2c', '#fff4cf', '#ffdb8a'];
  return `<g stroke-linejoin="round"><path d="M${P.join('L')}Z" fill="#ffc862" stroke="#fff3cd" stroke-width="2.5"/><path d="M${P.join('L')}Z" fill="#ffc862" stroke="#e9952f" stroke-width="1"/>${P.map((p, i) => `<path d="M12 12.7L${p}L${P[(i + 1) % 10]}Z" fill="${tone[i]}" stroke="${tone[i]}" stroke-width=".25"/>`).join('')}<path d="M8.4 8.2L10.9 4.6" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".85"/></g>`; })();
const goldStar = () => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${STAR}</svg>`; return t.content.firstChild; };

/** Döner: {el, stop} */
export function resultView(d, r, rw, again) {
  const pick = rng(d.seed + 'res'), win = r.win, [lt, lx] = pick.pick(LOSE), title = r.title || (win ? pick.pick(WIN[r.stars] || WIN[1]) : lt), text = r.text || (win ? '' : lx), lv = store.level, up = lv.level > rw.levelBefore; let dead = false, L;
  const st = h('div.rs-st', [0, 1, 2].map(i => h('span', { class: 's' + i }, icon('star'), goldStar()))), R = 52, half = Math.PI * R;
  const arc = (c, cls, rev) => `<path class="${cls}" d="M64 ${64 + R}A${R} ${R} 0 0 ${rev ? 0 : 1} 64 ${64 - R}" stroke="${c}" stroke-dasharray="${half} 400" stroke-dashoffset="${half}"/>`;
  const num = h('b', '%0'), ring = h('div.rs-ring', { html: `<svg viewBox="0 0 128 128" fill="none" stroke-width="10" stroke-linecap="round"><circle cx="64" cy="64" r="${R}" stroke="rgba(150,165,235,.16)"/>${arc('#6fdcf5', 'a')}${arc('#ff8fc4', 'b', 1)}${arc('#ffd27a', 'g a')}${arc('#ffd27a', 'g b', 1)}</svg>` }, h('div', num, h('span', 'Uyum')), h('span.rs-av.l', avatar(d.ctx.players.A, 34)), h('span.rs-av.r', avatar(d.ctx.players.B, 34)));
  const score = h('b', '0'), rec = rw.record && rw.prevStars > 0 && h('span.rs-rec', icon('crown', 16), 'Yeni rekor'), stats = h('div.rs-stats', { class: r.stats.length === 4 ? 'dort' : '' }, r.stats.map(s => h('div', h('span', s.label), h('b', String(s.value)))));
  const bal = h('b', fmt(store.hearts)), chip = h('div.hm-chip.hrt.rs-bal', heartIcon(19), bal), got = h('div.rs-got', heartIcon(24), h('b', '+' + fmt(rw.hearts)), h('span', d.solo ? 'yarım puan (botla)' : rw.first ? 'ilk geçiş bonusuyla' : 'sevgi puanı'));
  const bol = h('small', `Bölüm ${d.level}`), note = h('p.rs-note'), acts = h('div.rs-act'), lvl = h('div.rs-up', { hidden: true }, icon('gem', 22), h('span', 'Ortak seviye ', h('b', lv.level)));
  const el = h('div.rs-ekran', { class: (win ? 'win' : 'lose') + (r.stats.length ? ' dense' : '') }, win && h('div.rs-rays', h('i')), h('div.rs-top', lvl, chip), h('div.rs-body', !d.meta.hub && h('div.rs-art', worldArt(d.game)), h('h1', title), text && h('p.rs-tx', text), win && st, h('div.rs-mid', ring, h('div.rs-sc', h('span', 'Skor'), score, rec, d.level && !d.meta.hub ? bol : null)), r.stats.length ? stats : null, got), note, acts);
  const acting = () => { if (dead) return; const n = d.level + 1, bu = L?.flat[d.level - 1], son = L?.flat[n - 1], nx = win && d.level > 0 && !d.meta.hub && !adiyla(bu) && !adiyla(son) && son; if (adiyla(bu)) bol.textContent = bu.title; const open = nx && isUnlocked(d.game, L, n), need = nx && !open ? (nx.chapter.needStars || 0) - totalStars(d.game) : 0;
    note.textContent = d.peerLeft ? `${pName()} menüye döndü. Devam edersen onu yeniden çağırırsın.` : need > 0 ? `Sonraki kısım için ${need} yıldız daha toplayın.` : ''; note.hidden = !note.textContent;
    const rp = btn(win ? 'Tekrar' : 'Yeniden deneyelim', () => again(d.level), { cls: win && open ? 'ghost grow' : 'primary block big', ic: 'rotate-ccw' }), mn = btn('Menü', () => runtime.leave(), { cls: win && open ? 'ghost grow' : 'ghost block', ic: 'map', sfx: 'back' });
    acts.replaceChildren(...(open ? [btn('Sonraki bölüm', () => again(n), { cls: 'primary block big', ic: 'arrow-right', sfx: 'go' }), h('div.row', rp, mn)] : [rp, mn])); };
  // Sığmazsa kademeli küçül, en sonda kaydır
  const bd = el.querySelector('.rs-body'), ada = el.querySelector('.rs-art'), sigdir = () => { ada?.classList.remove('az'); boy(); ada?.classList.toggle('az', ada.offsetHeight < 80); /* küçücük kalan ada yerine boşluk */ }, boy = () => { el.classList.remove('s1', 's2'); bd.classList.remove('kay'); for (const k of ['s1', 's2']) { if (bd.scrollHeight <= bd.clientHeight + 1) return; el.classList.add(k); } son(); }, son = () => bd.classList.toggle('kay', bd.scrollHeight > bd.clientHeight + 1 && bd.scrollTop + bd.clientHeight < bd.scrollHeight - 6), ro = new ResizeObserver(sigdir); ro.observe(bd); bd.addEventListener('scroll', son, { passive: true });
  const at = createAtisma(d.ctx, { host: el, cevapsiz: true }); acts.before(at.kalici(win ? 'takim' : 'olmadi', 'ben'));
  acting(); loadLevels(d.game).then(x => { L = x; acting(); }); const offS = store.on('change', () => { clearTimeout(offS.t); offS.t = setTimeout(acting, 120); }), offR = runtime.on('ready', acting);
  const pos = (n, dx = .5, dy = .5) => { const a = n.getBoundingClientRect(), b = el.getBoundingClientRect(); return [a.left - b.left + a.width * dx, a.top - b.top + a.height * dy]; };
  (async () => {
    audio.sfx(win ? 'win' : 'lose'); if (win) haptic.big(); await sleep(420); if (dead) return;
    if (win) for (let i = 0; i < r.stars; i++) { st.children[i].classList.add('on'); await sleep(230); if (dead) return; audio.sfx('star', { pitch: 1 + i * .12 }); haptic(18 + i * 8); burst(el, ...pos(st.children[i]), { n: 20 + i * 14, v: 200 + i * 60 }); await sleep(210); if (dead) return; }
    if (win && r.stars === 3) { const W = el.clientWidth, H = el.clientHeight; audio.sfx('collect', { vol: .6 }); burst(el, -6, H * .62, { n: 46, v: 620, dir: -1.05, spread: .7, g: 420, life: 2 }); burst(el, W + 6, H * .62, { n: 46, v: 620, dir: -2.09, spread: .7, g: 420, life: 2 }); }
    const k = r.sync / 100; ring.querySelectorAll('path').forEach(p => { p.style.strokeDashoffset = half * (1 - k); }); countUp(num, r.sync, { ms: 1050, f: v => '%' + Math.round(v), tick: q => audio.sfx('tick', { vol: .35, pitch: .8 + q * .8 }) }); countUp(score, r.score, { ms: 1050 });
    await sleep(1120); if (dead) return; if (r.sync >= 70) { ring.classList.add('gold'); audio.sfx('magic'); haptic.ok(); burst(el, ...pos(ring), { n: 26, v: 190, colors: ['#ffd27a', '#fff3d0'] }); } rec && rec.classList.add('on');
    await sleep(260); if (dead) return; got.classList.add('on'); await sleep(320); if (dead) return;
    const end = store.hearts, from = Math.max(0, end - rw.hearts), [x0, y0] = pos(got, .2), [x1, y1] = pos(chip, .2); bal.textContent = fmt(from); chip.classList.add('on');
    for (let i = 0; i < 8; i++) { const f = h('i.rs-fly', heartIcon(20)); el.append(f); const c = (Math.random() - .5) * 150; f.animate([{ transform: `translate(${x0}px,${y0}px) scale(.4)`, opacity: 0 }, { transform: `translate(${x0 + c}px,${y0 - 60 - Math.random() * 40}px) scale(1.15)`, opacity: 1, offset: .35 }, { transform: `translate(${x1}px,${y1}px) scale(.6)`, opacity: .9 }], { duration: 760, delay: i * 65, easing: 'cubic-bezier(.4,0,.5,1)', fill: 'both' }).onfinish = () => { f.remove(); if (dead) return; audio.sfx('coin', { vol: .45, pitch: 1 + i * .05 }); bal.textContent = fmt(from + (end - from) * (i + 1) / 8); if (i === 7) { bal.textContent = fmt(store.hearts); chip.classList.add('bump'); } }; }
    await sleep(1450); if (dead) return; if (up || store.level.level > rw.levelBefore) { lvl.querySelector('b').textContent = store.level.level; lvl.hidden = false; audio.sfx('unlock'); haptic.big(); burst(el, ...pos(lvl), { n: 40, v: 260 }); }
  })();
  return { el, stop() { dead = true; ro.disconnect(); at.destroy(); offS(); offR(); clearTimeout(offS.t); } };
}
