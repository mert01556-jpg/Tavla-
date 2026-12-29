// "Bizim Takımyıldızımız": kuralsız, süresiz serbest gök. Boş göğe birlikte bir şekil çizilir, ad verilir, göğe asılır.
import { h, rng, clamp } from '../../core/util.js';
import { Emitter } from '../../core/util.js';
import { btn } from '../../core/ui.js';
import { Scene, now } from './scene.js';
import { HUE, GOLD, sprites, glowLine, rgba } from './gfx.js';
import { other } from './setup.js';

export class FreeModel extends Emitter {
  constructor(ctx) {
    super(); this.ctx = ctx; this.free = true; this.role = ctx.role; this.peer = other(ctx.role); this.auth = ctx.solo ? !ctx.isBot : ctx.isHost; this.d = null; this.pd = null; const r = rng(ctx.seed + ':gok'); this.stars = [];
    for (let t = 0; this.stars.length < 40 && t < 4000; t++) { const x = r.range(-.98, .98), y = r.range(-1.2, 1.2); if (x > .58 && y < -.72) continue; if (this.stars.every(s => Math.hypot(s.x - x, s.y - y) > .27)) this.stars.push({ i: this.stars.length, x, y, m: 1 + r() ** .6 * 4, ci: r.int(0, 4), o: '*' }); }
    this._lines(); this.offs = [ctx.shared.on('*', (k, v, rem) => { if (k.endsWith('.l')) { const n = this.lines.length; this._lines(); if (this.lines.length > n) this.emit('line', v[v.length - 1], k[0]); } this.emit('change', k, rem); }), ctx.onState('f', o => this.pd = o && o.s >= 0 ? o : null)];
  }
  arr(k) { return this.ctx.shared.get(k) || []; }
  _lines() { const l = []; for (const r of ['A', 'B']) for (const [a, b, t] of this.arr(r + '.l')) if (!l.some(q => q.a === Math.min(a, b) && q.b === Math.max(a, b))) l.push({ i: l.length, a: Math.min(a, b), b: Math.max(a, b), by: r, t, q: 0 }); this.lines = l; }
  linked(i) { return this.lines.some(l => l.a === i || l.b === i); }
  pick(x, y, r = .2) { let b = -1, d = r; for (const s of this.stars) { const q = Math.hypot(s.x - x, s.y - y); if (q < d) { d = q; b = s.i; } } return b; }
  down(x, y) { const s = this.pick(x, y); if (s < 0) return false; this.d = { s, x, y, m: -1 }; this.emit('grab', s); return true; }
  move(x, y) { const d = this.d; if (!d) return; d.x = x; d.y = y; const m = this.pick(x, y, .14), j = m === d.s ? -1 : m; if (j !== d.m) { d.m = j; if (j >= 0) this.emit('magnet', j); } }
  up() { const d = this.d; this.d = null; if (!d || d.m < 0) return false; const a = Math.min(d.s, d.m), b = Math.max(d.s, d.m), l = this.arr(this.role + '.l'); if (this.lines.some(q => q.a === a && q.b === b)) { this.emit('soft', 'done'); return false; } if (l.length >= 40) { this.emit('soft', 'full'); return false; } this.ctx.shared.set(this.role + '.l', [...l, [d.s, d.m, +this.ctx.time().toFixed(2)]]); return true; }
  cancel() { this.d = null; }
  undo() { const l = this.arr(this.role + '.l'); if (!l.length) return false; this.ctx.shared.set(this.role + '.l', l.slice(0, -1)); return true; }
  update() { const d = this.d; this.ctx.state('f', d ? { s: d.s, x: +d.x.toFixed(2), y: +d.y.toFixed(2) } : { s: -1, x: 0, y: 0 }); }
  get key() { return this.lines.map(l => l.a + '-' + l.b).sort().join(','); }
  get name() { const S = this.ctx.shared, a = S.get('A.n'), b = S.get('B.n'), n = !a ? b : !b ? a : a.t >= b.t ? a : b; return (n?.v || '').trim(); }
  setName(v) { this.ctx.shared.set(this.role + '.n', { v: v.slice(0, 24), t: this.ctx.now() }); }
  ok(r) { return !!this.key && this.ctx.shared.get(r + '.ok') === this.key; }
  get agreed() { return this.lines.length >= 3 && !!this.name && this.ok('A') && this.ok('B'); }
  destroy() { this.offs.forEach(f => f()); }
}

export class FreeView extends Scene {
  constructor(ctx, m) {
    super(ctx, m, { theme: 'kalp', title: 'Bizim Takımyıldızımız', sub: 'İstediğiniz yıldızları bağlayın', bottom: 176 }); const e = this.el, S = ctx.shared, P = this.pname; this.saved = false; e.msg = h('p.sf-msg', { role: 'status' });
    e.name = h('input.input.sf-name', { maxLength: 24, placeholder: 'Takımyıldızınızın adı', 'aria-label': 'Takımyıldızınızın adı' }); e.undo = btn('Geri al', () => { m.undo() || this.say('Geri alınacak çizgin yok.'); }, { cls: 'ghost sm', ic: 'undo-2' }); e.save = btn('Göğe as', () => this.save(), { cls: 'gold sm grow', ic: 'sparkles' });
    this.mount(h('div.sf-hud', h('div.sf-top', h('div.sf-ttl', e.h2, e.sub)), h('div.sf-bot.free', e.msg, e.name, h('div.sf-tools', e.undo, e.save))));
    const sync = () => { if (this.saved) return; if (document.activeElement !== e.name) e.name.value = m.name; const me = m.ok(m.role), pr = m.ok(m.peer); e.save.querySelector('span').textContent = me ? `${P} bekleniyor…` : pr ? `${P} hazır, göğe as!` : 'Göğe as'; e.save.classList.toggle('waiting', pr && !me); e.undo.disabled = !m.arr(m.role + '.l').length; }; m.on('change', sync); sync();
    ctx.listen(e.name, 'input', () => m.setName(e.name.value)); ctx.listen(e.name, 'keydown', ev => ev.key === 'Enter' && e.name.blur()); ctx.listen(e.name, 'focus', () => this.host.classList.add('typing')); ctx.listen(e.name, 'blur', () => { this.host.classList.remove('typing'); sync(); });
    const L = (k, f) => ctx.listen(this.cv, k, f); let id = null; L('pointerdown', ev => { ev.preventDefault(); document.activeElement?.blur?.(); if (!ctx.running || this.saved || id !== null) return; const p = this.unit(ev); if (m.down(p.x, p.y)) { id = ev.pointerId; try { this.cv.setPointerCapture(id); } catch {} ctx.haptic(8); } }); L('pointermove', ev => { if (ev.pointerId !== id) return; const p = this.unit(ev); m.move(p.x, p.y); }); L('pointerup', ev => { if (ev.pointerId === id) { id = null; m.up(); } }); L('pointercancel', ev => { if (ev.pointerId === id) { id = null; m.cancel(); } });
    const a = ctx.audio; m.on('grab', s => a.tone?.({ freq: 392 * 2 ** ((s % 8) / 12), type: 'sine', dur: .25, vol: .12 })); m.on('magnet', () => { ctx.haptic(8); a.sfx('tick', { vol: .35 }); }); m.on('soft', k => this.say(k === 'done' ? 'Bu iki yıldız zaten bağlı.' : 'Bir göğe kişi başı kırk çizgi sığıyor.')); m.on('line', (l, by) => { if (!l) return; const p = this.P[l[1]]; a.sfx('star', { vol: .7 }); a.chime?.(m.lines.length % 9 + 2); by === this.role ? ctx.haptic.ok() : ctx.haptic(8); this.wave(p.x, p.y, HUE[by], 1); for (let i = 0; i < 12; i++) this.puff(p.x, p.y, 'dot' + by, .4); });
  }
  save() { const m = this.m, S = this.ctx.shared; if (m.lines.length < 3) return this.say('En az üç çizgi çekin ki gökte bir şekil olsun.'); if (!m.name) { this.say('Önce takımyıldızınıza bir ad verin.'); return this.el.name.focus(); } S.set(m.role + '.ok', m.ok(m.role) ? 0 : m.key); this.ctx.audio.sfx('ok'); }
  hung() { const e = this.el; this.saved = true; this.ctx.audio.sfx('win'); this.ctx.haptic.big(); for (let i = 0; i < 90; i++) this.puff(Math.random() * 2 - 1, Math.random() * 2.2 - 1.1, 'dotG', .5, 2); e.save.querySelector('span').textContent = 'Göğe asıldı'; e.save.disabled = e.undo.disabled = e.name.disabled = true; this.say(`${this.m.name} artık gökte!`, 5000); }
  fig() { const m = this.m; return { p: m.stars.map(s => [s.x, s.y]), m: m.stars.map(s => m.linked(s.i) ? s.m : 6.4), c: m.stars.map(s => 'BAGKM'[s.ci]).join(''), e: m.lines.map(l => [l.a, l.b]) }; }
  frame(dt) {
    const m = this.m, x = this.begin(dt, Math.sin(this.t * .05) * 4), T = this.T; this.hint(m.lines.length ? `${m.lines.length} çizgi. Bitince bir ad verip göğe asın.` : 'Bir yıldıza bas, başka bir yıldıza kadar sürükle.'); for (const s of m.stars) { const p = this.P[s.i]; p.x = s.x; p.y = s.y; p.sx = this.X(s.x); p.sy = this.Y(s.y); }
    this.dust(x, T); for (const l of m.lines) { const a = this.P[l.a], b = this.P[l.b]; glowLine(x, a.sx, a.sy, b.sx, b.sy, this.saved ? GOLD : HUE[l.by], 2.4 * this.kS); }
    const D = (d, hue, al) => { const a = this.P[d.s]; if (!a) return; const t = d.m >= 0 ? this.P[d.m] : { sx: this.X(d.x), sy: this.Y(d.y) }; x.globalAlpha = al; glowLine(x, a.sx, a.sy, t.sx, t.sy, hue, 2.2); x.drawImage(sprites()[hue === HUE.A ? 'dotA' : 'dotB'], t.sx - 16, t.sy - 16, 32, 32); x.globalAlpha = 1; if (d.m >= 0) { x.strokeStyle = rgba(GOLD, .9); x.lineWidth = 2.4; x.beginPath(); x.arc(t.sx, t.sy, 18 + 2 * Math.sin(T * 8), 0, 7); x.stroke(); } }; if (m.pd) D(m.pd, HUE[m.peer], .7); if (m.d) D(m.d, HUE[m.role], 1);
    for (const s of m.stars) { const on = m.linked(s.i); this.star(x, s, this.P[s.i], T, (on ? 1 : .78) * clamp(this.w * 2), { plain: true, lit: on }); } this.effects(x, T, dt); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  }
}

/** Serbest gökte otomatik oyuncu: birkaç çizgi çeker, ad verir, onaylar */
export class FreeAuto {
  constructor(m, ctx, { n = 4, name, pace = 1 } = {}) { this.m = m; this.ctx = ctx; this.n = n; this.name = name; this.pace = pace; this.w = 1; this.r = rng(ctx.seed + ':' + m.role); }
  stop() { this.m.cancel(); this.j = null; }
  tick(dt) {
    const m = this.m; if (this.j) { const j = this.j; j.u = Math.min(1, j.u + dt * 1.4 / this.pace); m.move(j.a.x + (j.b.x - j.a.x) * j.u, j.a.y + (j.b.y - j.a.y) * j.u); if (j.u >= 1) { m.up(); this.j = null; this.w = .5 * this.pace; } return; } if ((this.w -= dt) > 0) return; this.w = .5;
    if (m.arr(m.role + '.l').length < this.n) { const on = m.stars.filter(s => m.linked(s.i)), a = this.r.pick(on.length ? on : m.stars.filter(s => Math.hypot(s.x, s.y) < .6)), b = m.stars.filter(s => s !== a && !m.lines.some(l => (l.a === a.i && l.b === s.i) || (l.b === a.i && l.a === s.i))).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[this.r.int(0, 2)]; m.down(a.x, a.y); this.j = { a, b, u: 0 }; return; }
    if (this.name && !m.name) m.setName(this.name); if (m.name && m.lines.length >= 3 && !m.ok(m.role) && (this.name || m.ok(m.peer))) this.ctx.shared.set(m.role + '.ok', m.key);
  }
}

/** Serbest gök oyunu (index.js seçer) */
export function createFree(ctx) {
  const m = new FreeModel(ctx), v = new FreeView(ctx, m); let auto, fin = false, music = false;
  async function hang() {
    fin = true; v.hung(); if (!m.auth) return; const name = m.name, id = ctx.seed.toString(36), list = ctx.progress.get('ours', []), mine = m.lines.map(l => [l.a, l.b, l.by === 'A' ? 0 : 1]);
    if (!list.some(o => o.id === id)) { const used = [...new Set(mine.flatMap(l => [l[0], l[1]]))]; ctx.progress.set('ours', [{ id, name, at: Date.now(), s: used.map(i => { const s = m.stars[i]; return [+s.x.toFixed(2), +s.y.toFixed(2), +s.m.toFixed(1), s.ci]; }), e: mine.map(l => [used.indexOf(l[0]), used.indexOf(l[1]), l[2]]) }, ...list].slice(0, 40)); }
    try { ctx.memory({ title: name, text: 'Bizim takımyıldızımız', image: await v.snapshot(name, `${ctx.me.name} ve ${ctx.partner.name}`, v.fig()), key: 'gok-' + id }); } catch (e) { console.warn(e); }
    ctx.after(2600, () => ctx.finish({ win: true, stars: 3, score: 300 + m.lines.length * 40, sync: 100, stats: [{ label: 'Çizgi', value: String(m.lines.length) }, { label: 'Yıldız', value: String(m.stars.filter(s => m.linked(s.i)).length) }], title: name, text: 'Atlasınızda, “Bizim Göğümüz” sayfasında sizi bekliyor.' }));
  }
  ctx.loop(dt => { dt = Math.min(dt, .1); if (ctx.running) { auto?.tick(dt); m.update(); if (!fin && m.agreed) hang(); } v.frame(dt); }, { always: true });
  return { model: m, view: v, preload: () => v.preload(), start() { if (!music) { music = true; ctx.audio.music?.('sky', { vol: .62 }); } }, pause(why) { auto?.stop(); m.cancel(); if (why === 'end') v.hud.style.visibility = 'hidden'; }, resume() {}, destroy() { m.destroy(); v.destroy(); }, test: { autoplay(on = true) { auto?.stop(); auto = on ? new FreeAuto(m, ctx, { n: 4, name: m.role === 'A' ? 'Bizim Yıldızımız' : '' }) : null; } } };
}
export function freeBot(ctx) { const m = new FreeModel(ctx), auto = new FreeAuto(m, ctx, { n: 3, pace: 1.8 }); let on = false; ctx.loop(dt => { if (!on || !ctx.running) return; auto.tick(Math.min(dt, .1)); m.update(); }); return { model: m, start() { on = true; }, pause() { auto.stop(); }, resume() {}, destroy() { on = false; m.destroy(); } }; }
