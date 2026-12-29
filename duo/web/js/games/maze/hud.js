// Arayüz: başlık, olay kartı, altıgen kelime zinciri, yol gösterici satır, alt çubuk. Yazı parçaları: düz metin | ['A'|'B'|'G', metin] (renkli) | {k:işaretNo}
import { h, mmss, trUpper } from '../../core/util.js';
import { icon, avatar } from '../../core/ui.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { glyphTex, KEYS, KEYCOL } from './stone.js';

const NS = 'http://www.w3.org/2000/svg', svg = (t, a, ...k) => { const e = document.createElementNS(NS, t); for (const x in a) e.setAttribute(x, a[x]); e.append(...k); return e; }, HEX = (x, y, r) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 3 * i - Math.PI / 2; return (x + Math.cos(a) * r).toFixed(1) + ',' + (y + Math.sin(a) * r).toFixed(1); }).join(' ');
const keyUrl = new Map(), keyImg = k => { if (!keyUrl.has(k)) { const s = glyphTex(KEYS[k % 6], { frame: 1 }).image, c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.drawImage(s, 0, 0, 64, 64); g.globalCompositeOperation = 'source-in'; g.fillStyle = KEYCOL[k % 6]; g.fillRect(0, 0, 64, 64); keyUrl.set(k, c.toDataURL()); } return h('img.mz-key', { src: keyUrl.get(k), alt: 'işaret' }); };
const rich = parts => parts.map(p => typeof p === 'string' ? p : Array.isArray(p) ? h('b', { class: 'c' + p[0] }, p[1]) : 'k' in p ? keyImg(p.k) : p);
const fit = (el, maxPx, minPx) => { let s = maxPx; el.style.fontSize = s + 'px'; while (s > minPx && el.scrollWidth > el.clientWidth + 1) el.style.fontSize = (s -= .5) + 'px'; };

export function createHud(ctx, { word, info, me, onHint, onMap, onGuide, onShine, hasGhost }) {
  const pl = ctx.players, you = ctx.partnerRole, n = word.L.length, title = h('div.mz-ti', h('b.cA', pl.A.name), h('i', ' & '), h('b.cB', pl.B.name), ' ', h('span', `• Bölüm ${ctx.level}: ${info.lv.title}`)), time = h('b'), tw = h('div.mz-tm', h('span', 'Kalan Süre: '), time), wv = h('b.mz-w'), ww = h('div.mz-wd', h('span', word.hidden ? 'Gizli Kelime:' : 'Ortak Kelime:'), wv), top = h('div.mz-top', title, tw, ww);
  const card = h('div.mz-card', { role: 'status' }), guide = h('div.mz-guide'), gt = h('div.mz-gt'); guide.append(gt);
  // zincir
  const chain = h('div.mz-chain'), names = h('div.mz-nm', h('span.cA', pl.A.name), h('span.cB', pl.B.name)); let hexes = [], shown = -1;
  function drawChain() { const W = ctx.root.clientWidth || 390, small = ctx.root.clientHeight < 700, step = Math.min(small ? 44 : 50, (W - 22) / n), r = Math.min(small ? 20 : 24, step * .485), H = r * 2 + 12, x0 = W / 2 - step * (n - 1) / 2, y = H / 2, s = svg('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H }); hexes = word.L.map((l, i) => { const x = x0 + i * step, g = svg('g', { class: 'hx ' + l.r }); if (i) s.append(svg('line', { x1: x - step + r * .87, x2: x - r * .87, y1: y, y2: y, class: 'ln ' + (word.L[i - 1].r === l.r ? l.r : 'G') })); const t = svg('text', { x, y: y + r * .36, 'font-size': (r * 1.08).toFixed(1) }, l.ch); g.append(svg('polygon', { points: HEX(x, y, r) }), t); s.append(g); return { g, t, x, y, l, st: '' }; }); chain.replaceChildren(names, s); shown = -1; // ad, oyuncunun ilk hecesinin üstünde durur
    const mid = ['A', 'B'].map(q => { const i = word.L.findIndex(l => l.r === q); let j = i; while (word.L[j + 1]?.r === q) j++; return x0 + (i + j) / 2 * step; }), gap = Math.abs(mid[0] - mid[1]); [...names.children].forEach((e, i) => { const room = Math.max(44, Math.min(gap / 2 + (mid[i] < mid[1 - i] ? mid[i] - 8 : W - mid[i] - 8), 2 * (mid[i] < mid[1 - i] ? mid[i] - 8 : W - mid[i] - 8), 190)); e.style.width = ''; e.style.maxWidth = room + 'px'; fit(e, 15.5, 9); const w = Math.min(room, e.offsetWidth), lo = mid[i] < mid[1 - i], c = lo ? Math.min(mid[i], (mid[0] + mid[1]) / 2 - w / 2 - 4) : Math.max(mid[i], (mid[0] + mid[1]) / 2 + w / 2 + 4); e.style.left = Math.max(8, Math.min(W - w - 8, c - w / 2)) + 'px'; }); }
  // alt çubuk
  const tiles = h('div.mz-tl'), hint = h('button.mz-hint', { onclick: () => { audio.sfx('tap'); haptic.tap(); onHint(); } }, icon('lightbulb', 24), h('span', 'Eşine İpucu Ver')), ring = svg('circle', { cx: 26, cy: 26, r: 22, class: 'r', pathLength: 100 }), cx = h('b', 'x1'), combo = h('div.mz-cb', svg('svg', { viewBox: '0 0 52 52' }, svg('circle', { cx: 26, cy: 26, r: 22, class: 'b' }), ring), h('div', cx, h('span', 'Kombo'))), bar = h('div.mz-bar', tiles, hint, combo);
  const fl = (ic, f, aria, cls = '', sub) => h('button.mz-fb', { class: cls, 'aria-label': aria, onclick: () => { audio.sfx('tap'); haptic.tap(); f(); } }, icon(ic, 23), sub && h('small', sub)); const mapB = fl('map', onMap, 'Haritanın tamamı'), guideB = fl('wand-sparkles', onGuide, 'Yol göster', '', '−10 sn'), shineB = hasGhost && fl('flashlight', onShine, 'Işık tut', 'big', 'Işık tut'), side = h('div.mz-side', guideB, mapB), left = h('div.mz-left', shineB);
  const bottom = h('div.mz-bot', chain, guide, bar), mode = h('div.mz-mode', icon('footprints', 22), h('span', 'Parlayan ayak izini bırakacağın yere dokun'), h('button', { onclick: () => onHint(true), 'aria-label': 'Vazgeç' }, icon('x', 20))), edge = h('div.mz-edge', h('i'), avatar(pl[you], 34)), goalT = h('b'), goalE = h('div.mz-edge.goal', { class: 'c' + me }, h('i'), goalT), big = h('div.mz-big'), vig = h('div.mz-vig');
  const ui = h('div.mz-ui', vig, top, card, left, side, goalE, edge, bottom, mode, big); ctx.root.append(ui); drawChain(); fit(title, 15.5, 11.5);
  let cardT = 0, gkey = '', last = {}, tileKey = '';
  const api = {
    ui, side,
    layout() { drawChain(); fit(title, 15.5, 11.5); ui.style.setProperty('--th', top.offsetHeight + 'px'); tileKey = ''; last.w = ''; },
    get top() { return top.offsetHeight + 4; }, get bottom() { return bottom.offsetHeight; },
    /** Olay kartı: iki satıra kadar */
    say(lines, { ms = 3600, tone = '' } = {}) { card.replaceChildren(...lines.map(l => h('p', ...rich(l)))); card.className = 'mz-card on ' + tone; cardT = ms; },
    guide(lines, key = JSON.stringify(lines)) { if (key === gkey) return; gkey = key; gt.replaceChildren(...lines.map(l => h('p', ...rich(l)))); gt.classList.remove('in'); void gt.offsetWidth; gt.classList.add('in'); const b = bottom.offsetHeight; if (b !== this.bh) ui.style.setProperty('--bh', (this.bh = b) + 'px'); },
    tick(dt, S, { left: tl, frac, combo: cb, comboK, danger, cd }) {
      if (cardT > 0 && (cardT -= dt * 1000) <= 0) card.classList.remove('on'); const m = mmss(tl); if (m !== last.m) { time.textContent = last.m = m; tw.classList.toggle('red', danger); vig.style.opacity = danger ? 1 : 0; } void frac;
      const w = word.L.map(l => (l.k < S.n[l.r] || !word.hidden) ? l.ch : '•').join(''); if (w !== last.w) { wv.textContent = last.w = w; fit(ww, 15.5, 11); } const sum = S.n.A * 20 + S.n.B; if (sum !== shown) { shown = sum; hexes.forEach(x => { const on = x.l.k < S.n[x.l.r], nx = x.l.k === S.n[x.l.r], st = on ? 'on' : nx ? 'nx' : ''; x.t.textContent = on || !word.hidden ? x.l.ch : '?'; if (st !== x.st) { x.st = st; x.g.setAttribute('class', 'hx ' + x.l.r + ' ' + st); } }); }
      const mine = word.L.filter(l => l.r === me), k = Math.min(S.n[me], Math.max(0, mine.length - 1)), a = Math.max(0, Math.min(k - 1, mine.length - 4)), tk = me + S.n[me]; if (tk !== tileKey) { tileKey = tk; tiles.replaceChildren(...mine.slice(a, a + 4).map((l, i) => h('i', { class: 'c' + me + (l.k < S.n[me] ? ' on' : l.k === S.n[me] ? ' nx' : '') }, l.k < S.n[me] || !word.hidden ? l.ch : '?'))); }
      if (cb !== last.cb) { cx.textContent = 'x' + (last.cb = cb); combo.classList.toggle('hot', cb > 1); } ring.style.strokeDashoffset = 100 - 100 * comboK; ring.style.opacity = comboK > .01 ? 1 : 0; if (shineB) { shineB.disabled = cd > 0; shineB.style.setProperty('--cd', Math.min(1, cd / 7).toFixed(2)); } },
    /** Harf 3B konumdan zincirdeki yerine uçar */
    fly(p, r, k) { const x = hexes.find(q => q.l.r === r && q.l.k === k); if (!x) return; const b = chain.lastChild.getBoundingClientRect(), o = ctx.root.getBoundingClientRect(), el = h('div.mz-fly', { class: 'c' + r }, x.l.ch); ctx.root.append(el); const tx = b.left - o.left + x.x, ty = b.top - o.top + x.y; el.animate([{ transform: `translate(${p.x}px,${p.y}px) scale(.8)`, opacity: 0 }, { transform: `translate(${p.x}px,${p.y - 46}px) scale(1.7)`, opacity: 1, offset: .3, easing: 'cubic-bezier(.5,0,.3,1)' }, { transform: `translate(${tx}px,${ty}px) scale(.9)`, opacity: 1 }], { duration: 850, easing: 'ease-out' }).onfinish = () => { el.remove(); x.g.classList.add('pop'); setTimeout(() => x.g.classList.remove('pop'), 500); }; },
    /** Hece tamam: altıgenleri altın dalgayla yanar */
    syl(s) { let i = 0; for (const x of hexes) if (x.l.s === s) { const g = x.g, d = 650 + i++ * 90; setTimeout(() => { g.classList.add('gold'); setTimeout(() => g.classList.remove('gold'), 900); }, d); } },
    hintMode(on) { ui.classList.toggle('hinting', on); hint.classList.toggle('on', on); }, mapMode(on) { mapB.classList.toggle('on', on); },
    /** Ekran dışındaki partner göstergesi */
    edge(p) { edge.classList.toggle('on', !!p); if (p) edge.style.transform = `translate(${p.x}px,${p.y}px)`, edge.firstChild.style.transform = `rotate(${p.a}rad)`; },
    /** Ekran dışındaki sıradaki harfim (kelime bitince altın kalp) */
    goal(p, ch) { goalE.classList.toggle('on', !!p); if (!p) return; if (goalT.textContent !== ch) { goalT.textContent = ch; goalE.classList.toggle('au', ch === '♥'); } goalE.style.transform = `translate(${p.x}px,${p.y}px)`; goalE.firstChild.style.transform = `rotate(${p.a}rad)`; },
    finale() { big.replaceChildren(h('div.mz-bw', ...[...word.w].map((c, i) => h('span', { style: { '--i': i, fontSize: Math.min(64, (ctx.root.clientWidth - 40) / word.L.length * 1.45) + 'px' } }, c))), h('p', word.clue)); ui.classList.add('fin'); },
  };
  return api;
}
export { trUpper };
