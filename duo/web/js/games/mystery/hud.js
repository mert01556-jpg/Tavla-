// Ortak arayüz: üst levha, ipucu, telgraf, kartlar, konuşma.
import { h, mmss } from '../../core/util.js';
import { btn, avatar } from '../../core/ui.js';
import { icon } from './ic.js';
export const SPR = n => new URL(`../../../assets/games/mystery/s/${n}.webp`, import.meta.url).href;
export function makeHud(X) {
  const { ctx, K, S, names } = X, { audio, haptic } = ctx, tm = h('b.tm', '--:--'), pips = h('div.pips', K.st.map(() => h('i'))), who = h('div.who'), task = h('div.task', h('b', 'Görev: '), K.task + '.');
  const hd = h('div.hd', who, h('div.tl', h('span', 'Kalan süre'), tm, pips), task), hint = h('button.hint', { 'aria-label': 'İpucu', onclick: () => askHint() }, h('span.hb', icon('lightbulb', 18)), h('span.ht')), slips = h('div.slips', { 'aria-live': 'polite' }), layer = h('div.cards'), root = h('div.hud', hd, hint, slips); let hk = '', cur = null;
  function askHint() { const i = X.cur, l = X.lvl(i); audio.sfx('tap'); if (i >= K.st.length) return; if (l >= 3) { hint.classList.remove('po'); void hint.offsetWidth; hint.classList.add('po'); return; } const free = X.hints() === 0; card({ cls: 'mini', ic: 'lightbulb', title: 'Yeni ipucu', text: [free ? 'İlk ipucu yıldızlarını etkilemez.' : `${X.hints()} ipucu kullandınız. Fazlası yıldız sayısını düşürebilir.`], btns: [['Vazgeç', null, 'ghost'], ['İpucunu aç', () => { X.useHint(i); audio.sfx('magic'); haptic.ok(); }, 'gold']] }); }
  /** Ortada açılan kart. btns: [metin, fn, sınıf] */
  function card({ cls = '', spr, ic, title, sub, text = [], btns, body, onClose }) { cur?.close(); let done; const c = { close() { if (done) return; done = true; el.classList.add('bye'); setTimeout(() => el.remove(), 180); if (cur === c) cur = null; onClose?.(); } }, box = h('div.card', { class: cls, role: 'dialog' }, spr && h('div.cs', h('img', { src: SPR(spr), alt: '' })), ic && h('div.ci', icon(ic, 26)), sub && h('div.csu', sub), title && h('h3', title), h('div.ct', text.map(t => h('p', t)), body), h('div.cb', (btns || [['Tamam']]).map(([t, f, k]) => btn(t, () => { c.close(); f?.(); }, { cls: k || 'gold' })))), el = h('div.cw', box); el.addEventListener('pointerdown', e => e.stopPropagation()); layer.append(el); return cur = c; }
  function slip(text, { from, ic: n, ms = 6500, cls = '', tap } = {}) { const el = h('button.slip', { class: cls, onclick: () => { el.remove(); tap?.(); } }, from ? avatar(ctx.players[from], 30) : h('span.si', icon(n || 'info', 18)), h('span', text)); slips.append(el); while (slips.children.length > (X.kind === 'inv' && !root.classList.contains('slim') ? 2 : 1)) slips.firstChild.remove(); setTimeout(() => { el.classList.add('bye'); setTimeout(() => el.remove(), 260); }, ms); return el; }
  const H = {
    root, hint, hd, layer, card, slip, trim() { while (slips.children.length > 1) slips.firstChild.remove(); }, get open() { return !!cur; }, get cur() { return cur; }, close: () => cur?.close(),
    who() { const i = Math.min(X.cur, K.st.length - 1), inv = K.who(i); who.replaceChildren(...['A', 'B'].map(r => h('span', { class: r }, h('b', names[r]), ' ', r === inv ? 'Araştırmacı' : 'Arşivci'))); },
    refresh() { const i = X.cur, P = K.st[i]; H.who();[...pips.children].forEach((e, j) => { e.className = j < i ? 'on' : j === i ? 'cur' : ''; }); if (!P) { hint.hidden = true; return; } const l = X.lvl(i), k = X.kind === 'inv' ? 0 : 1, t = l ? P.hints[l - 1][k] : X.base(k), key = i + ':' + l + t; hint.hidden = false; if (key !== hk) { hk = key; hint.lastChild.textContent = t; hint.classList.remove('po'); void hint.offsetWidth; hint.classList.add('po'); } hint.dataset.l = l; },
    time(l) { const t = mmss(Math.max(0, Math.ceil(l))); if (tm.textContent !== t) { tm.textContent = t; tm.classList.toggle('low', l < 60); if (l < 11 && l > 0) audio.sfx('tick'); } },
  };
  return H;
}
/** Konuşma sayfası: kayıtlar + hazır cümleler + telgraf */
export function talkCard(X, H, quick) {
  const { ctx, names } = X, log = h('div.log'), fill = () => { const L = X.log(); log.replaceChildren(...(L.length ? L.slice(-30).map(n => h('div.lg', { class: n.r }, h('b', names[n.r]), h('span', n.t))) : [h('p.dim', `${names[X.other]} ile konuştuklarınız burada birikir.`)])); log.scrollTop = 1e6; };
  const inp = h('input.ti', { type: 'text', maxLength: 90, placeholder: 'Telgraf yaz…', 'aria-label': 'Telgraf yaz', enterKeyHint: 'send', autocomplete: 'off' }), send = () => { const v = inp.value.trim(); if (!v) return; X.note({ q: 'txt', t: v }); inp.value = ''; ctx.audio.sfx('swoosh'); fill(); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') send(); }); const q = h('div.qk'), put = () => q.replaceChildren(...quick().map(x => h('button.qb', { class: x.done ? 'done' : '', onclick: () => { ctx.audio.sfx('tap'); X.note({ q: x.q, t: x.s }); fill(); put(); if (x.close !== false && !ctx.solo) c.close(); } }, icon(x.ic || 'message-circle', 16), h('span', x.s)))); put(); fill(); const off = [X.S.on('n.' + X.other, () => { fill(); put(); })];
  const c = H.card({ cls: 'talk', title: `${names[X.other]} ile konuş`, body: [log, q, h('div.tr', inp, h('button.btn.gold.sm', { 'aria-label': 'Gönder', onclick: send }, icon('send', 18)))], btns: [['Kapat', null, 'ghost']], onClose: () => off.forEach(f => f?.()) }); requestAnimationFrame(() => { log.scrollTop = 1e6; }); return c;
}
